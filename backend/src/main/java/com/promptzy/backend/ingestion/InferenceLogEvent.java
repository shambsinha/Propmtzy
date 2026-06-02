package com.promptzy.backend.ingestion;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class InferenceLogEvent {
    private Long conversationId;
    private Long messageId;
    private String model;
    private String provider;
    private Long latencyMs;
    private Long promptTokens;
    private Long completionTokens;
    private String status;
    private String errorMessage;
}
