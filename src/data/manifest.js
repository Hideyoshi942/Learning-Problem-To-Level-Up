// Central manifest mapping all 120 topics & 6 interview banks to lazy dynamic imports.
// Keeping 38 existing Backend topics in src/data/level1..level7 preserves history.

export const TOPIC_MANIFEST = [
  // ================= BACKEND: JUNIOR (Level 1 + Level 6) =================
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 1, slug: 'sql', order: 1, loader: () => import('./level1/sql.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 1, slug: 'search', order: 2, loader: () => import('./level1/search.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 1, slug: 'pagination', order: 3, loader: () => import('./level1/pagination.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 1, slug: 'transaction', order: 4, loader: () => import('./level1/transaction.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 1, slug: 'n1query', order: 5, loader: () => import('./level1/n1query.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 6, slug: 'api-design', order: 6, loader: () => import('./level6/api-design.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 6, slug: 'security', order: 7, loader: () => import('./level6/security.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 6, slug: 'observability', order: 8, loader: () => import('./level6/observability.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 6, slug: 'testing', order: 9, loader: () => import('./level6/testing.js') },
  { trackId: 'backend', stageId: 'junior', levelTag: 'Junior', legacyLevelId: 6, slug: 'cicd-deploy', order: 10, loader: () => import('./level6/cicd-deploy.js') },

  // ================= BACKEND: MIDDLE (Level 2 + Level 3) =================
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 2, slug: 'caching', order: 11, loader: () => import('./level2/caching.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 2, slug: 'rate-limiting', order: 12, loader: () => import('./level2/rate-limiting.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 2, slug: 'idempotency', order: 13, loader: () => import('./level2/idempotency.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 2, slug: 'distributed-lock', order: 14, loader: () => import('./level2/distributed-lock.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 2, slug: 'message-queue', order: 15, loader: () => import('./level2/message-queue.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 3, slug: 'distributed-transaction', order: 16, loader: () => import('./level3/distributed-transaction.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 3, slug: 'event-driven', order: 17, loader: () => import('./level3/event-driven.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 3, slug: 'event-sourcing', order: 18, loader: () => import('./level3/event-sourcing.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 3, slug: 'cqrs', order: 19, loader: () => import('./level3/cqrs.js') },
  { trackId: 'backend', stageId: 'middle', levelTag: 'Middle', legacyLevelId: 3, slug: 'service-discovery', order: 20, loader: () => import('./level3/service-discovery.js') },

  // ================= BACKEND: SENIOR (Level 4 + Level 7 + Level 5) =================
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 4, slug: 'db-replication', order: 21, loader: () => import('./level4/db-replication.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 4, slug: 'sharding', order: 22, loader: () => import('./level4/sharding.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 4, slug: 'consistent-hashing', order: 23, loader: () => import('./level4/consistent-hashing.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 4, slug: 'leader-election', order: 24, loader: () => import('./level4/leader-election.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 4, slug: 'distributed-cache', order: 25, loader: () => import('./level4/distributed-cache.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 7, slug: 'resilience', order: 26, loader: () => import('./level7/resilience.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 7, slug: 'consensus', order: 27, loader: () => import('./level7/consensus.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 7, slug: 'consistency-models', order: 28, loader: () => import('./level7/consistency-models.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'url-shortener', order: 29, loader: () => import('./level5/url-shortener.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'chat-system', order: 30, loader: () => import('./level5/chat-system.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'news-feed', order: 31, loader: () => import('./level5/news-feed.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'video-streaming', order: 32, loader: () => import('./level5/video-streaming.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'ride-hailing', order: 33, loader: () => import('./level5/ride-hailing.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'payment-gateway', order: 34, loader: () => import('./level5/payment-gateway.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'ticket-booking', order: 35, loader: () => import('./level5/ticket-booking.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'search-engine', order: 36, loader: () => import('./level5/search-engine.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'distributed-fs', order: 37, loader: () => import('./level5/distributed-fs.js') },
  { trackId: 'backend', stageId: 'senior', levelTag: 'Senior', legacyLevelId: 5, slug: 'recommendation', order: 38, loader: () => import('./level5/recommendation.js') },

  // ================= BACKEND: JAVA & SPRING BOOT (6 topics) =================
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Middle', slug: 'jvm-gc-virtual-threads', order: 39, loader: () => import('./tracks/backend-java/jvm-gc-virtual-threads.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Middle', slug: 'spring-ioc-aop-transactions', order: 40, loader: () => import('./tracks/backend-java/spring-ioc-aop-transactions.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Middle', slug: 'jpa-hibernate-performance', order: 41, loader: () => import('./tracks/backend-java/jpa-hibernate-performance.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Senior', slug: 'spring-security-spring-ai', order: 42, loader: () => import('./tracks/backend-java/spring-security-spring-ai.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Senior', slug: 'spring-cloud-microservices-resilience', order: 49, loader: () => import('./tracks/backend-java/spring-cloud-microservices-resilience.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Senior', slug: 'batch-scheduling-workflow-engines', order: 50, loader: () => import('./tracks/backend-java/batch-scheduling-workflow-engines.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Senior', slug: 'spring-testing-testcontainers-contract', order: 54, loader: () => import('./tracks/backend-java/spring-testing-testcontainers-contract.js') },
  { trackId: 'backend', stageId: 'java-spring', levelTag: 'Senior', slug: 'reactive-webflux-vs-virtual-threads', order: 55, loader: () => import('./tracks/backend-java/reactive-webflux-vs-virtual-threads.js') },

  // ================= BACKEND: MESSAGING, MONITORING & INFRA (6 topics) =================
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'kafka-rabbitmq-production', order: 43, loader: () => import('./tracks/backend-infra/kafka-rabbitmq-production.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'monitoring-alerting-opentelemetry', order: 44, loader: () => import('./tracks/backend-infra/monitoring-alerting-opentelemetry.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'redis-internals-production', order: 45, loader: () => import('./tracks/backend-infra/redis-internals-production.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'postgresql-internals-tuning', order: 46, loader: () => import('./tracks/backend-infra/postgresql-internals-tuning.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'grpc-graphql-realtime-apis', order: 47, loader: () => import('./tracks/backend-infra/grpc-graphql-realtime-apis.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'elasticsearch-search-internals', order: 48, loader: () => import('./tracks/backend-infra/elasticsearch-search-internals.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'nosql-olap-databases', order: 51, loader: () => import('./tracks/backend-infra/nosql-olap-databases.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'object-storage-cdn-media-pipeline', order: 52, loader: () => import('./tracks/backend-infra/object-storage-cdn-media-pipeline.js') },
  { trackId: 'backend', stageId: 'infra-production', levelTag: 'Senior', slug: 'load-balancing-reverse-proxy-dns', order: 53, loader: () => import('./tracks/backend-infra/load-balancing-reverse-proxy-dns.js') },

  // ================= SOFTWARE ENGINEERING (13 topics) =================
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Junior', slug: 'dsa-patterns', order: 1, loader: () => import('./tracks/software-engineering/dsa-patterns.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Junior', slug: 'os-concurrency', order: 2, loader: () => import('./tracks/software-engineering/os-concurrency.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Junior', slug: 'networking-http', order: 3, loader: () => import('./tracks/software-engineering/networking-http.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Junior', slug: 'web-frontend-foundations', order: 4, loader: () => import('./tracks/software-engineering/web-frontend-foundations.js') },
  { trackId: 'software-engineering', stageId: 'craft', levelTag: 'Middle', slug: 'clean-code-patterns', order: 5, loader: () => import('./tracks/software-engineering/clean-code-patterns.js') },
  { trackId: 'software-engineering', stageId: 'craft', levelTag: 'Middle', slug: 'engineering-craft', order: 6, loader: () => import('./tracks/software-engineering/engineering-craft.js') },
  { trackId: 'software-engineering', stageId: 'dsa-mastery', levelTag: 'Junior', slug: 'dsa-arrays-hashing-two-pointers', order: 7, loader: () => import('./tracks/software-engineering/dsa-arrays-hashing-two-pointers.js') },
  { trackId: 'software-engineering', stageId: 'dsa-mastery', levelTag: 'Junior', slug: 'dsa-sliding-window-stack-bsearch', order: 8, loader: () => import('./tracks/software-engineering/dsa-sliding-window-stack-bsearch.js') },
  { trackId: 'software-engineering', stageId: 'dsa-mastery', levelTag: 'Middle', slug: 'dsa-trees-graphs-bfs-dfs', order: 9, loader: () => import('./tracks/software-engineering/dsa-trees-graphs-bfs-dfs.js') },
  { trackId: 'software-engineering', stageId: 'dsa-mastery', levelTag: 'Middle', slug: 'dsa-heap-intervals-dp', order: 10, loader: () => import('./tracks/software-engineering/dsa-heap-intervals-dp.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Junior', slug: 'linux-docker-containers', order: 11, loader: () => import('./tracks/software-engineering/linux-docker-containers.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Middle', slug: 'database-schema-modeling', order: 12, loader: () => import('./tracks/software-engineering/database-schema-modeling.js') },
  { trackId: 'software-engineering', stageId: 'craft', levelTag: 'Middle', slug: 'behavioral-star-communication', order: 13, loader: () => import('./tracks/software-engineering/behavioral-star-communication.js') },
  { trackId: 'software-engineering', stageId: 'foundations', levelTag: 'Senior', slug: 'kubernetes-orchestration-production', order: 14, loader: () => import('./tracks/software-engineering/kubernetes-orchestration-production.js') },
  { trackId: 'software-engineering', stageId: 'craft', levelTag: 'Senior', slug: 'performance-testing-profiling', order: 15, loader: () => import('./tracks/software-engineering/performance-testing-profiling.js') },
  { trackId: 'software-engineering', stageId: 'dsa-mastery', levelTag: 'Senior', slug: 'dsa-linkedlist-trie-backtracking-uf', order: 16, loader: () => import('./tracks/software-engineering/dsa-linkedlist-trie-backtracking-uf.js') },
  { trackId: 'software-engineering', stageId: 'craft', levelTag: 'Senior', slug: 'sre-incident-management-postmortem', order: 17, loader: () => import('./tracks/software-engineering/sre-incident-management-postmortem.js') },

  // ================= SOLUTION ARCHITECTURE (10 topics) =================
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'architecture-styles', order: 1, loader: () => import('./tracks/solution-architect/architecture-styles.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'nfr-capacity-tradeoffs', order: 2, loader: () => import('./tracks/solution-architect/nfr-capacity-tradeoffs.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'cloud-infra-architecture', order: 3, loader: () => import('./tracks/solution-architect/cloud-infra-architecture.js') },
  { trackId: 'solution-architect', stageId: 'enterprise-evolution', levelTag: 'Senior', slug: 'adr-rfc-tech-spec', order: 4, loader: () => import('./tracks/solution-architect/adr-rfc-tech-spec.js') },
  { trackId: 'solution-architect', stageId: 'enterprise-evolution', levelTag: 'Senior', slug: 'legacy-migration', order: 5, loader: () => import('./tracks/solution-architect/legacy-migration.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'data-architecture-streaming', order: 6, loader: () => import('./tracks/solution-architect/data-architecture-streaming.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'multi-tenant-saas-architecture', order: 7, loader: () => import('./tracks/solution-architect/multi-tenant-saas-architecture.js') },
  { trackId: 'solution-architect', stageId: 'enterprise-evolution', levelTag: 'Senior', slug: 'zero-trust-security-architecture', order: 8, loader: () => import('./tracks/solution-architect/zero-trust-security-architecture.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'api-gateway-bff-service-mesh', order: 9, loader: () => import('./tracks/solution-architect/api-gateway-bff-service-mesh.js') },
  { trackId: 'solution-architect', stageId: 'enterprise-evolution', levelTag: 'Senior', slug: 'disaster-recovery-chaos-engineering', order: 10, loader: () => import('./tracks/solution-architect/disaster-recovery-chaos-engineering.js') },
  { trackId: 'solution-architect', stageId: 'enterprise-evolution', levelTag: 'Senior', slug: 'iac-terraform-gitops-devsecops', order: 11, loader: () => import('./tracks/solution-architect/iac-terraform-gitops-devsecops.js') },
  { trackId: 'solution-architect', stageId: 'architecture-core', levelTag: 'Senior', slug: 'domain-driven-design-ddd', order: 12, loader: () => import('./tracks/solution-architect/domain-driven-design-ddd.js') },

  // ================= PRODUCT MANAGEMENT (9 topics) =================
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Middle', slug: 'product-discovery', order: 1, loader: () => import('./tracks/product-management/product-discovery.js') },
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Middle', slug: 'prd-prioritization', order: 2, loader: () => import('./tracks/product-management/prd-prioritization.js') },
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Middle', slug: 'product-metrics-ab-testing', order: 3, loader: () => import('./tracks/product-management/product-metrics-ab-testing.js') },
  { trackId: 'product-management', stageId: 'delivery-leadership', levelTag: 'Senior', slug: 'roadmapping-delivery', order: 4, loader: () => import('./tracks/product-management/roadmapping-delivery.js') },
  { trackId: 'product-management', stageId: 'delivery-leadership', levelTag: 'Senior', slug: 'stakeholder-tech-tradeoffs', order: 5, loader: () => import('./tracks/product-management/stakeholder-tech-tradeoffs.js') },
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Senior', slug: 'ai-product-management', order: 6, loader: () => import('./tracks/product-management/ai-product-management.js') },
  { trackId: 'product-management', stageId: 'delivery-leadership', levelTag: 'Senior', slug: 'business-model-unit-economics', order: 7, loader: () => import('./tracks/product-management/business-model-unit-economics.js') },
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Middle', slug: 'growth-activation-retention', order: 8, loader: () => import('./tracks/product-management/growth-activation-retention.js') },
  { trackId: 'product-management', stageId: 'product-core', levelTag: 'Middle', slug: 'ux-research-user-journey', order: 9, loader: () => import('./tracks/product-management/ux-research-user-journey.js') },
  { trackId: 'product-management', stageId: 'delivery-leadership', levelTag: 'Senior', slug: 'gtm-pricing-packaging', order: 10, loader: () => import('./tracks/product-management/gtm-pricing-packaging.js') },
  { trackId: 'product-management', stageId: 'delivery-leadership', levelTag: 'Senior', slug: 'product-strategy-moats-okrs', order: 11, loader: () => import('./tracks/product-management/product-strategy-moats-okrs.js') },

  // ================= AI ENGINEERING (10 topics) =================
  { trackId: 'ai-engineering', stageId: 'llm-rag', levelTag: 'Middle', slug: 'llm-context-engineering', order: 1, loader: () => import('./tracks/ai-engineering/llm-context-engineering.js') },
  { trackId: 'ai-engineering', stageId: 'llm-rag', levelTag: 'Middle', slug: 'rag-retrieval', order: 2, loader: () => import('./tracks/ai-engineering/rag-retrieval.js') },
  { trackId: 'ai-engineering', stageId: 'agents-evals', levelTag: 'Middle', slug: 'ai-agents-mcp', order: 3, loader: () => import('./tracks/ai-engineering/ai-agents-mcp.js') },
  { trackId: 'ai-engineering', stageId: 'agents-evals', levelTag: 'Middle', slug: 'ai-evals-observability', order: 4, loader: () => import('./tracks/ai-engineering/ai-evals-observability.js') },
  { trackId: 'ai-engineering', stageId: 'production-ai', levelTag: 'Senior', slug: 'model-routing-cost-latency', order: 5, loader: () => import('./tracks/ai-engineering/model-routing-cost-latency.js') },
  { trackId: 'ai-engineering', stageId: 'production-ai', levelTag: 'Senior', slug: 'production-ai-architecture', order: 6, loader: () => import('./tracks/ai-engineering/production-ai-architecture.js') },
  { trackId: 'ai-engineering', stageId: 'llm-rag', levelTag: 'Middle', slug: 'document-parsing-chunking-rag', order: 7, loader: () => import('./tracks/ai-engineering/document-parsing-chunking-rag.js') },
  { trackId: 'ai-engineering', stageId: 'production-ai', levelTag: 'Senior', slug: 'finetuning-lora-serving', order: 8, loader: () => import('./tracks/ai-engineering/finetuning-lora-serving.js') },
  { trackId: 'ai-engineering', stageId: 'agents-evals', levelTag: 'Senior', slug: 'multimodal-voice-agents', order: 9, loader: () => import('./tracks/ai-engineering/multimodal-voice-agents.js') },
  { trackId: 'ai-engineering', stageId: 'production-ai', levelTag: 'Senior', slug: 'durable-long-running-agents', order: 10, loader: () => import('./tracks/ai-engineering/durable-long-running-agents.js') },
  { trackId: 'ai-engineering', stageId: 'agents-evals', levelTag: 'Senior', slug: 'agent-memory-graphrag', order: 11, loader: () => import('./tracks/ai-engineering/agent-memory-graphrag.js') },
  { trackId: 'ai-engineering', stageId: 'production-ai', levelTag: 'Senior', slug: 'reasoning-models-prompt-caching', order: 12, loader: () => import('./tracks/ai-engineering/reasoning-models-prompt-caching.js') },

  // ================= AI SECURITY & APPSEC (10 topics) =================
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Middle', slug: 'owasp-llm-agentic', order: 1, loader: () => import('./tracks/ai-security/owasp-llm-agentic.js') },
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Middle', slug: 'prompt-injection-defense', order: 2, loader: () => import('./tracks/ai-security/prompt-injection-defense.js') },
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Middle', slug: 'data-privacy-pii-leakage', order: 3, loader: () => import('./tracks/ai-security/data-privacy-pii-leakage.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'agentic-sandboxing-guardrails', order: 4, loader: () => import('./tracks/ai-security/agentic-sandboxing-guardrails.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'ai-supply-chain-rag-security', order: 5, loader: () => import('./tracks/ai-security/ai-supply-chain-rag-security.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'securing-ai-generated-code', order: 6, loader: () => import('./tracks/ai-security/securing-ai-generated-code.js') },
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Middle', slug: 'appsec-oauth-rbac-idor', order: 7, loader: () => import('./tracks/ai-security/appsec-oauth-rbac-idor.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'ai-red-teaming-testing', order: 8, loader: () => import('./tracks/ai-security/ai-red-teaming-testing.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'ai-governance-compliance', order: 9, loader: () => import('./tracks/ai-security/ai-governance-compliance.js') },
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Middle', slug: 'deepfake-social-engineering-defense', order: 10, loader: () => import('./tracks/ai-security/deepfake-social-engineering-defense.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'secrets-pki-mtls-security', order: 11, loader: () => import('./tracks/ai-security/secrets-pki-mtls-security.js') },
  { trackId: 'ai-security', stageId: 'llm-threats', levelTag: 'Senior', slug: 'web-appsec-deep-dive', order: 12, loader: () => import('./tracks/ai-security/web-appsec-deep-dive.js') },
  { trackId: 'ai-security', stageId: 'agentic-supply-chain', levelTag: 'Senior', slug: 'cloud-kubernetes-security', order: 13, loader: () => import('./tracks/ai-security/cloud-kubernetes-security.js') },
]

export const INTERVIEW_MANIFEST = {
  backend: () => import('./interviews/backend.js'),
  'software-engineering': () => import('./interviews/software-engineering.js'),
  'solution-architect': () => import('./interviews/solution-architect.js'),
  'product-management': () => import('./interviews/product-management.js'),
  'ai-engineering': () => import('./interviews/ai-engineering.js'),
  'ai-security': () => import('./interviews/ai-security.js'),
}

export const LEGACY_TOPIC_LOOKUP = Object.fromEntries(
  TOPIC_MANIFEST.filter((t) => t.legacyLevelId != null).map((t) => [
    `${t.legacyLevelId}:${t.slug}`,
    { trackId: t.trackId, slug: t.slug },
  ])
)
