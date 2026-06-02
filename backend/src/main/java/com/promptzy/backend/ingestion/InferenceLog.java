package com.promptzy.backend.ingestion;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "inference_logs")
@Getter
@Setter
@NoArgsConstructor
public class InferenceLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long conversationId;
    private Long messageId;

    private String model;
    private String provider;
    private Long latencyMs;

    private Long promptTokens;
    private Long completionTokens;

    private String status; // SUCCESS, ERROR
    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @CreationTimestamp
    private LocalDateTime createdAt;
}
