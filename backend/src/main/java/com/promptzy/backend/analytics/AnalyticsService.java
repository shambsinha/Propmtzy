package com.promptzy.backend.analytics;

import com.promptzy.backend.ingestion.InferenceLog;
import com.promptzy.backend.ingestion.InferenceLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final InferenceLogRepository inferenceLogRepository;

    public Map<String, Object> getMetrics() {
        List<InferenceLog> logs = inferenceLogRepository.findAll();
        
        double avgLatency = logs.stream()
                .mapToLong(InferenceLog::getLatencyMs)
                .average()
                .orElse(0.0);
        
        long totalTokens = logs.stream()
                .mapToLong(l -> (l.getPromptTokens() != null ? l.getPromptTokens() : 0) + 
                               (l.getCompletionTokens() != null ? l.getCompletionTokens() : 0))
                .sum();

        long errorCount = logs.stream()
                .filter(l -> "ERROR".equals(l.getStatus()))
                .count();

        double errorRate = logs.isEmpty() ? 0.0 : (errorCount * 100.0 / logs.size());

        Map<String, Object> metrics = new HashMap<>();
        metrics.put("avgLatency", Math.round(avgLatency));
        metrics.put("throughput", logs.size());
        metrics.put("errorRate", Math.round(errorRate * 10.0) / 10.0);
        metrics.put("tokenUsage", totalTokens);
        
        return metrics;
    }
}
