# Promptzy

**Promptzy** is a production-ready, enterprise-grade LLM inference logging and ingestion system. It provides a unified chat interface with multi-provider support (via Spring AI) and a high-performance analytics dashboard for monitoring LLM performance.

## Key Features

-   **Multi-Turn Streaming Chat:** Support for real-time responses with short-term context maintenance.
-   **Provider Toggling:** Easily switch between OpenAI and Anthropic (via Spring AI).
-   **Mid-Generation Cancellation:** Frontend support for cancelling active streams via `AbortController`.
-   **SDK Wrapper (`@TrackInference`):** A custom Spring AOP Aspect that intercepts LLM calls to capture:
    -   Precise latency measurement.
    -   Token usage parsing (Prompt & Completion).
    -   Error tracking and exception catching.
    -   **Strict PII Redaction:** Regex-based masking for emails, phone numbers, and IDs.
-   **Internal Event-Driven Architecture (EDA):** Uses Spring's `ApplicationEventPublisher` for asynchronous, non-blocking log ingestion.
-   **Analytics Dashboard:** Real-time metrics for average latency, throughput, and error rates with glassmorphism UI.
-   **One-Command Infrastructure:** Fully dockerized setup for MySQL, Backend, and Frontend.

## Architecture

Promptzy follows a **Modular Monolith** architecture:

1.  **Chat Module:** Handles user interactions, conversation history, and LLM communication.
2.  **Ingestion Module:** Contains the AOP Aspect and the `@EventListener` for processing and persisting inference logs.
3.  **Analytics Module:** Aggregates metrics from the `inference_logs` table for the dashboard.
4.  **Event Bus:** Decouples the Chat Module from the Ingestion Module using internal Spring Application Events. This simplifies infrastructure (no Kafka required) while maintaining a clean separation of concerns.

## Database Schema (MySQL)

-   **`conversations`**: Stores metadata about chat sessions.
-   **`messages`**: Stores individual turns in a conversation.
-   **`inference_logs`**: Stores telemetry for every LLM call, including tokens, latency, and status.

## Getting Started

### Prerequisites

-   Docker and Docker Compose
-   An OpenAI API Key (configured in `docker-compose.yml` or `.env`)

### Setup

1.  Clone the repository.
2.  Set your OpenAI API key in `docker-compose.yml`:
    ```yaml
    OPENAI_API_KEY: your_api_key_here
    ```
3.  Launch the entire stack:
    ```bash
    docker-compose up --build
    ```
4.  Access the application:
    -   **Frontend:** `http://localhost:5173`
    -   **Backend API:** `http://localhost:8080`

## Design Decisions & Tradeoffs

-   **Internal EDA vs. Kafka:** While Kafka offers massive scale, Spring's `ApplicationEventPublisher` was chosen for this modular monolith to minimize deployment complexity and infrastructure overhead. It still provides the necessary asynchronous decoupling to ensure that logging doesn't block the user's chat experience.
-   **Modular Monolith:** Packages are organized by feature to allow for easy extraction into microservices if the need for independent scaling arises in the future.
-   **Constructor Injection:** Strictly followed to ensure immutability and easier unit testing.

## Technologies Used

-   **Backend:** Java 21, Spring Boot 3.x, Spring AI, Spring Data JPA, Spring AOP.
-   **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts.
-   **Database:** MySQL 8.0.
-   **DevOps:** Docker, Docker Compose.
