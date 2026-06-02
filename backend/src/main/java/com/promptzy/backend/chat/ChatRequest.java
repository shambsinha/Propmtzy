package com.promptzy.backend.chat;

import lombok.Data;

@Data
public class ChatRequest {
    private Long conversationId;
    private String message;
    private String provider; // e.g., "openai", "anthropic"
    private String model;
}
