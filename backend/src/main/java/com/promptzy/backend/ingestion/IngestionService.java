package com.promptzy.backend.ingestion;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class IngestionService {

    private final InferenceLogRepository inferenceLogRepository;

    @Async
    @EventListener
    public void handleInferenceLogEvent(InferenceLogEvent event) {
        log.info("Received inference log event for conversation: {}. Persisting to DB...", event.getConversationId());

        InferenceLog logEntity = new InferenceLog();
        logEntity.setConversationId(event.getConversationId());
        logEntity.setMessageId(event.getMessageId());
        logEntity.setModel(event.getModel());
        logEntity.setProvider(event.getProvider());
        logEntity.setLatencyMs(event.getLatencyMs());
        logEntity.setPromptTokens(event.getPromptTokens());
        logEntity.setCompletionTokens(event.getCompletionTokens());
        logEntity.setStatus(event.getStatus());
        logEntity.setErrorMessage(event.getErrorMessage());

        inferenceLogRepository.save(logEntity);
        log.info("Successfully persisted inference log for conversation: {}", event.getConversationId());
    }
}
