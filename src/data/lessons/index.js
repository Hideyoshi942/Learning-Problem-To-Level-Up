const loadBackendData = () => import('./backend-data.js')
const loadBackendDistributed = () => import('./backend-distributed.js')
const loadJavaSpring = () => import('./java-spring.js')
const loadPlatformArchAi = () => import('./platform-arch-ai.js')
const loadBackendFoundations = () => import('./backend-foundations.js')
const loadBackendScaleMiddle = () => import('./backend-scale-middle.js')
const loadBackendScaleSenior = () => import('./backend-scale-senior.js')
const loadBackendResilienceInfra = () => import('./backend-resilience-infra.js')
const loadBackendJavaProtocols = () => import('./backend-java-protocols.js')
const loadSystemDesignPart1 = () => import('./system-design-part1.js')
const loadSystemDesignPart2 = () => import('./system-design-part2.js')
const loadSweCore = () => import('./swe-core.js')
const loadSweDsaSre = () => import('./swe-dsa-sre.js')
const loadSaPart1 = () => import('./solution-architect-part1.js')
const loadSaPart2 = () => import('./solution-architect-part2.js')
const loadPmPart1 = () => import('./product-management-part1.js')
const loadPmPart2 = () => import('./product-management-part2.js')
const loadAiEngPart1 = () => import('./ai-eng-part1.js')
const loadAiEngPart2 = () => import('./ai-eng-part2.js')
const loadAiSecPart1 = () => import('./ai-sec-part1.js')
const loadAiSecPart2 = () => import('./ai-sec-part2.js')
const loadBackendDeepWave4 = () => import('./backend-deep-wave4.js')
const loadSpringBootPart1 = () => import('./spring-boot-part1.js')
const loadSpringBootPart2 = () => import('./spring-boot-part2.js')
const loadJavaMastery = () => import('./java-mastery.js')
const loadKubernetesOpenshift = () => import('./kubernetes-openshift.js')

export const DEEP_LESSON_MAP = {
  // Wave 1 (20)
  'backend:sql': loadBackendData,
  'backend:transaction': loadBackendData,
  'backend:n1query': loadBackendData,
  'backend:postgresql-internals-tuning': loadBackendData,
  'backend:redis-internals-production': loadBackendData,

  'backend:caching': loadBackendDistributed,
  'backend:message-queue': loadBackendDistributed,
  'backend:kafka-rabbitmq-production': loadBackendDistributed,
  'backend:monitoring-alerting-opentelemetry': loadBackendDistributed,
  'backend:distributed-transaction': loadBackendDistributed,

  'backend:jvm-gc-virtual-threads': loadJavaSpring,
  'backend:spring-ioc-aop-transactions': loadJavaSpring,
  'backend:jpa-hibernate-performance': loadJavaSpring,
  'backend:spring-security-spring-ai': loadJavaSpring,
  'backend:spring-cloud-microservices-resilience': loadJavaSpring,

  'backend:load-balancing-reverse-proxy-dns': loadPlatformArchAi,
  'software-engineering:kubernetes-orchestration-production': loadPlatformArchAi,
  'solution-architect:domain-driven-design-ddd': loadPlatformArchAi,
  'ai-engineering:rag-retrieval': loadPlatformArchAi,
  'ai-security:prompt-injection-defense': loadPlatformArchAi,

  // Wave 2 (30)
  'backend:search': loadBackendFoundations,
  'backend:pagination': loadBackendFoundations,
  'backend:api-design': loadBackendFoundations,
  'backend:security': loadBackendFoundations,
  'backend:observability': loadBackendFoundations,
  'backend:testing': loadBackendFoundations,

  'backend:cicd-deploy': loadBackendScaleMiddle,
  'backend:rate-limiting': loadBackendScaleMiddle,
  'backend:idempotency': loadBackendScaleMiddle,
  'backend:distributed-lock': loadBackendScaleMiddle,
  'backend:event-driven': loadBackendScaleMiddle,
  'backend:event-sourcing': loadBackendScaleMiddle,

  'backend:cqrs': loadBackendScaleSenior,
  'backend:service-discovery': loadBackendScaleSenior,
  'backend:db-replication': loadBackendScaleSenior,
  'backend:sharding': loadBackendScaleSenior,
  'backend:consistent-hashing': loadBackendScaleSenior,
  'backend:leader-election': loadBackendScaleSenior,

  'backend:distributed-cache': loadBackendResilienceInfra,
  'backend:resilience': loadBackendResilienceInfra,
  'backend:consensus': loadBackendResilienceInfra,
  'backend:consistency-models': loadBackendResilienceInfra,
  'backend:nosql-olap-databases': loadBackendResilienceInfra,
  'backend:object-storage-cdn-media-pipeline': loadBackendResilienceInfra,

  'backend:batch-scheduling-workflow-engines': loadBackendJavaProtocols,
  'backend:spring-testing-testcontainers-contract': loadBackendJavaProtocols,
  'backend:reactive-webflux-vs-virtual-threads': loadBackendJavaProtocols,
  'backend:grpc-graphql-realtime-apis': loadBackendJavaProtocols,
  'backend:elasticsearch-search-internals': loadBackendJavaProtocols,
  'software-engineering:os-concurrency': loadBackendJavaProtocols,

  // Wave 3A (36)
  'backend:url-shortener': loadSystemDesignPart1,
  'backend:chat-system': loadSystemDesignPart1,
  'backend:news-feed': loadSystemDesignPart1,
  'backend:video-streaming': loadSystemDesignPart1,
  'backend:ride-hailing': loadSystemDesignPart1,

  'backend:payment-gateway': loadSystemDesignPart2,
  'backend:ticket-booking': loadSystemDesignPart2,
  'backend:search-engine': loadSystemDesignPart2,
  'backend:distributed-fs': loadSystemDesignPart2,
  'backend:recommendation': loadSystemDesignPart2,

  'software-engineering:networking-http': loadSweCore,
  'software-engineering:web-frontend-foundations': loadSweCore,
  'software-engineering:clean-code-patterns': loadSweCore,
  'software-engineering:engineering-craft': loadSweCore,
  'software-engineering:linux-docker-containers': loadSweCore,
  'software-engineering:database-schema-modeling': loadSweCore,
  'software-engineering:behavioral-star-communication': loadSweCore,
  'software-engineering:performance-testing-profiling': loadSweCore,

  'software-engineering:dsa-patterns': loadSweDsaSre,
  'software-engineering:dsa-arrays-hashing-two-pointers': loadSweDsaSre,
  'software-engineering:dsa-sliding-window-stack-bsearch': loadSweDsaSre,
  'software-engineering:dsa-trees-graphs-bfs-dfs': loadSweDsaSre,
  'software-engineering:dsa-heap-intervals-dp': loadSweDsaSre,
  'software-engineering:dsa-linkedlist-trie-backtracking-uf': loadSweDsaSre,
  'software-engineering:sre-incident-management-postmortem': loadSweDsaSre,

  'solution-architect:architecture-styles': loadSaPart1,
  'solution-architect:nfr-capacity-tradeoffs': loadSaPart1,
  'solution-architect:cloud-infra-architecture': loadSaPart1,
  'solution-architect:adr-rfc-tech-spec': loadSaPart1,
  'solution-architect:legacy-migration': loadSaPart1,
  'solution-architect:data-architecture-streaming': loadSaPart1,

  'solution-architect:multi-tenant-saas-architecture': loadSaPart2,
  'solution-architect:zero-trust-security-architecture': loadSaPart2,
  'solution-architect:api-gateway-bff-service-mesh': loadSaPart2,
  'solution-architect:disaster-recovery-chaos-engineering': loadSaPart2,
  'solution-architect:iac-terraform-gitops-devsecops': loadSaPart2,

  // Wave 3B (34)
  'product-management:product-discovery': loadPmPart1,
  'product-management:prd-prioritization': loadPmPart1,
  'product-management:product-metrics-ab-testing': loadPmPart1,
  'product-management:roadmapping-delivery': loadPmPart1,
  'product-management:stakeholder-tech-tradeoffs': loadPmPart1,
  'product-management:ai-product-management': loadPmPart1,

  'product-management:business-model-unit-economics': loadPmPart2,
  'product-management:growth-activation-retention': loadPmPart2,
  'product-management:ux-research-user-journey': loadPmPart2,
  'product-management:gtm-pricing-packaging': loadPmPart2,
  'product-management:product-strategy-moats-okrs': loadPmPart2,

  'ai-engineering:llm-context-engineering': loadAiEngPart1,
  'ai-engineering:ai-agents-mcp': loadAiEngPart1,
  'ai-engineering:ai-evals-observability': loadAiEngPart1,
  'ai-engineering:model-routing-cost-latency': loadAiEngPart1,
  'ai-engineering:production-ai-architecture': loadAiEngPart1,
  'ai-engineering:document-parsing-chunking-rag': loadAiEngPart1,

  'ai-engineering:finetuning-lora-serving': loadAiEngPart2,
  'ai-engineering:multimodal-voice-agents': loadAiEngPart2,
  'ai-engineering:durable-long-running-agents': loadAiEngPart2,
  'ai-engineering:agent-memory-graphrag': loadAiEngPart2,
  'ai-engineering:reasoning-models-prompt-caching': loadAiEngPart2,

  'ai-security:owasp-llm-agentic': loadAiSecPart1,
  'ai-security:data-privacy-pii-leakage': loadAiSecPart1,
  'ai-security:agentic-sandboxing-guardrails': loadAiSecPart1,
  'ai-security:ai-supply-chain-rag-security': loadAiSecPart1,
  'ai-security:securing-ai-generated-code': loadAiSecPart1,
  'ai-security:appsec-oauth-rbac-idor': loadAiSecPart1,

  'ai-security:ai-red-teaming-testing': loadAiSecPart2,
  'ai-security:ai-governance-compliance': loadAiSecPart2,
  'ai-security:deepfake-social-engineering-defense': loadAiSecPart2,
  'ai-security:secrets-pki-mtls-security': loadAiSecPart2,
  'ai-security:web-appsec-deep-dive': loadAiSecPart2,
  'ai-security:cloud-kubernetes-security': loadAiSecPart2,

  // Wave 4 (6)
  'backend:kafka-deep-dive-spring-kafka': loadBackendDeepWave4,
  'backend:rabbitmq-deep-dive-amqp': loadBackendDeepWave4,
  'backend:stream-processing-flink-kafka-streams': loadBackendDeepWave4,
  'backend:java-concurrency-jmm-deep-dive': loadBackendDeepWave4,
  'backend:mysql-innodb-internals-tuning': loadBackendDeepWave4,
  'backend:notification-system-design': loadBackendDeepWave4,

  // Spring Boot Mastery (16)
  'spring-boot:spring-java-platform-foundations': loadSpringBootPart1,
  'spring-boot:spring-core-ioc-container': loadSpringBootPart1,
  'spring-boot:spring-aop-proxies': loadSpringBootPart1,
  'spring-boot:spring-boot-mechanics': loadSpringBootPart1,
  'spring-boot:spring-web-mvc-http-clients': loadSpringBootPart1,
  'spring-boot:spring-data-transactions-jpa': loadSpringBootPart1,
  'spring-boot:spring-testing-mastery': loadSpringBootPart1,
  'spring-boot:spring-security-deep-dive': loadSpringBootPart1,

  'spring-boot:spring-async-messaging-caching': loadSpringBootPart2,
  'spring-boot:spring-production-observability': loadSpringBootPart2,
  'spring-boot:spring-reactive-webflux': loadSpringBootPart2,
  'spring-boot:spring-architecture-modulith': loadSpringBootPart2,
  'spring-boot:spring-cloud-distributed': loadSpringBootPart2,
  'spring-boot:spring-batch-graphql-ai': loadSpringBootPart2,
  'spring-boot:spring-internals-source-deep-dive': loadSpringBootPart2,
  'spring-boot:spring-senior-capstone': loadSpringBootPart2,

  // Java Core & JVM Internals (6)
  'java-mastery:java-core-string-bigdecimal-time': loadJavaMastery,
  'java-mastery:java-collections-hashmap-internals': loadJavaMastery,
  'java-mastery:java-functional-streams-optional': loadJavaMastery,
  'java-mastery:java-generics-pecs-modern-serialization': loadJavaMastery,
  'java-mastery:java-jvm-classloader-jit-jmh': loadJavaMastery,
  'java-mastery:java-io-nio-offheap-build': loadJavaMastery,

  // Kubernetes & OpenShift Mastery (18)
  'kubernetes-openshift:linux-container-foundations': loadKubernetesOpenshift,
  'kubernetes-openshift:docker-images-build-registry': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-architecture-core-objects': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-networking-service-ingress': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-config-storage-statefulset': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-scheduling-resources-autoscaling': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-helm-kustomize-gitops': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-security-rbac-observability': loadKubernetesOpenshift,
  'kubernetes-openshift:openshift-fundamentals-oc-route-s2i': loadKubernetesOpenshift,
  'kubernetes-openshift:openshift-scc-operators-pipelines': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-openshift-capstone-3tier': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-cluster-admin-etcd-pki': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-networking-cni-ebpf-ovn': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-operators-crd-kubebuilder': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-security-cks-selinux-falco': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-stateful-operators-dr-multicluster': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-high-scale-karpenter-gpu-tuning': loadKubernetesOpenshift,
  'kubernetes-openshift:k8s-openshift-master-capstone': loadKubernetesOpenshift,
}

const _lessonCache = new Map()

export function hasDeepLesson(trackId, slug) {
  return Boolean(DEEP_LESSON_MAP[`${trackId}:${slug}`])
}

export async function loadDeepLesson(trackId, slug) {
  const key = `${trackId}:${slug}`
  if (_lessonCache.has(key)) return _lessonCache.get(key)
  const loader = DEEP_LESSON_MAP[key]
  if (!loader) return null
  const mod = await loader()
  const lesson = mod.default?.[key] ?? null
  _lessonCache.set(key, lesson)
  return lesson
}
