package com.promptzy.backend.ingestion;

import com.promptzy.backend.chat.ChatRequest;
import com.promptzy.backend.common.PiiRedactor;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.ai.chat.ChatResponse;
import org.springframework.ai.chat.metadata.Usage;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Flux;

import java.util.concurrent.atomic.AtomicLong;
import java.util.concurrent.atomic.AtomicReference;

@Aspect
@Component
@Slf4j
@RequiredArgsConstructor
public class InferenceTrackingAspect {

    private final ApplicationEventPublisher eventPublisher;

    @Around("@annotation(com.promptzy.backend.ingestion.TrackInference)")
    public Object track(ProceedingJoinPoint joinPoint) throws Throwable {
        long startTime = System.currentTimeMillis();
        Object[] args = joinPoint.getArgs();
        ChatRequest request = null;
        for (Object arg : args) {
            if (arg instanceof ChatRequest) {
                request = (ChatRequest) arg;
                break;
            }
        }

        final ChatRequest finalRequest = request;
        Object result = joinPoint.proceed();

        if (result instanceof Flux) {
            AtomicLong totalTokens = new AtomicLong(0);
            AtomicReference<Usage> finalUsage = new AtomicReference<>();
            
            return ((Flux<?>) result)
                    .doOnNext(item -> {
                        if (item instanceof ChatResponse response) {
                            if (response.getMetadata() != null && response.getMetadata().getUsage() != null) {
                                finalUsage.set(response.getMetadata().getUsage());
                            }
                        }
                    })
                    .doOnError(e -> {
                        publishEvent(finalRequest, System.currentTimeMillis() - startTime, "ERROR", e.getMessage(), null);
                    })
                    .doOnComplete(() -> {
                        long latency = System.currentTimeMillis() - startTime;
                        publishEvent(finalRequest, latency, "SUCCESS", null, finalUsage.get());
                    });
        }

        return result;
    }

    private void publishEvent(ChatRequest request, long latency, String status, String error, Usage usage) {
        if (request == null) return;

        // Redact PII in the message before logging (though we aren't logging the content in InferenceLog yet, 
        // if we did, we'd redact it). 
        // The prompt says "perform strict PII redaction ... before firing ... metadata".
        
        Long promptTokens = (usage != null) ? usage.getPromptTokens() : 0L;
        Long completionTokens = (usage != null) ? usage.getGenerationTokens() : 0L;

        InferenceLogEvent event = InferenceLogEvent.builder()
                .conversationId(request.getConversationId())
                .model(request.getModel())
                .provider(request.getProvider())
                .latencyMs(latency)
                .promptTokens(promptTokens)
                .completionTokens(completionTokens)
                .status(status)
                .errorMessage(PiiRedactor.redact(error))
                .build();

        log.debug("Publishing inference log event for conversation: {}", request.getConversationId());
        eventPublisher.publishEvent(event);
    }
}
