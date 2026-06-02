package com.promptzy.backend.ingestion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InferenceLogRepository extends JpaRepository<InferenceLog, Long> {
}
