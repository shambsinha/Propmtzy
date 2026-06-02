package com.promptzy.backend.chat;

import com.promptzy.backend.ingestion.TrackInference;
import lombok.RequiredArgsConstructor;
import org.springframework.ai.chat.ChatResponse;
import org.springframework.ai.chat.StreamingChatClient;
import org.springframework.ai.chat.messages.AssistantMessage;
import org.springframework.ai.chat.messages.UserMessage;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import reactor.core.publisher.Flux;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final StreamingChatClient chatClient;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;

    @Transactional
    @TrackInference
    public Flux<ChatResponse> streamChat(ChatRequest request) {
        Conversation conversation;
        if (request.getConversationId() == null) {
            conversation = conversationRepository.save(new Conversation("New Chat"));
            request.setConversationId(conversation.getId());
        } else {
            conversation = conversationRepository.findById(request.getConversationId())
                    .orElseThrow(() -> new RuntimeException("Conversation not found"));
        }

        // Save user message
        Message userMsg = new Message(conversation, "user", request.getMessage());
        messageRepository.save(userMsg);

        // Prepare prompt with history
        List<Message> history = messageRepository.findByConversationIdOrderByTimestampAsc(conversation.getId());
        List<org.springframework.ai.chat.messages.Message> aiMessages = history.stream()
                .map(m -> {
                    if ("user".equalsIgnoreCase(m.getRole())) {
                        return new UserMessage(m.getContent());
                    } else {
                        return new AssistantMessage(m.getContent());
                    }
                })
                .collect(Collectors.toList());

        Prompt prompt = new Prompt(aiMessages, org.springframework.ai.openai.OpenAiChatOptions.builder()
                .withModel(request.getModel())
                .build());

        // Stream from AI
        StringBuilder assistantResponse = new StringBuilder();
        return chatClient.stream(prompt)
                .doOnNext(response -> {
                    if (response.getResult() != null && response.getResult().getOutput() != null) {
                        assistantResponse.append(response.getResult().getOutput().getContent());
                    }
                })
                .doOnComplete(() -> {
                    // Save assistant message when stream completes
                    if (assistantResponse.length() > 0) {
                        Message assistantMsg = new Message(conversation, "assistant", assistantResponse.toString());
                        messageRepository.save(assistantMsg);
                    }
                })
                .onErrorResume(e -> {
                    String detail = "";
                    if (e instanceof org.springframework.web.reactive.function.client.WebClientResponseException) {
                        detail = " - Body: " + ((org.springframework.web.reactive.function.client.WebClientResponseException)e).getResponseBodyAsString();
                    }
                    System.err.println("AI Provider Error: " + e.getMessage() + detail);
                    e.printStackTrace();
                    String errorMsg = "Error: " + e.getMessage() + (detail.isEmpty() ? "" : " (Check logs for details)");
                    if (e.getMessage().contains("429")) {
                        errorMsg = "OpenAI Quota Exceeded or Rate Limit Hit. Please check your billing/credits at platform.openai.com.";
                    }
                    return Flux.just(new ChatResponse(List.of(new org.springframework.ai.chat.Generation(errorMsg))));
                });
    }

    public List<Conversation> getConversations() {
        return conversationRepository.findAll();
    }

    public List<Message> getMessages(Long conversationId) {
        return messageRepository.findByConversationIdOrderByTimestampAsc(conversationId);
    }
}
