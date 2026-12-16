export const TRACKS = [
  {
    id: 'backend',
    title: 'Backend Engineering',
    shortTitle: 'Backend',
    emoji: '⚙️',
    color: 'var(--track-backend-color, #6378ff)',
    roleLabel: 'Backend Engineer',
    description:
      'Lộ trình 61 bài toán kinh điển từ Junior đến Senior: SQL/MySQL/Postgres, Caching, Distributed Systems, Kafka/RabbitMQ/Flink, System Design & Java/Spring Boot Production.',
    stages: [
      {
        id: 'junior',
        title: 'Junior · Nền tảng & Production',
        levelTag: 'Junior',
        description: 'SQL, Search, Pagination, Transaction, N+1, API Design, Security, Observability, Testing, CI/CD.',
      },
      {
        id: 'middle',
        title: 'Middle · Scalability & Distributed',
        levelTag: 'Middle',
        description: 'Caching, Rate Limiting, Idempotency, Distributed Lock, Message Queue, Saga, Event-Driven, CQRS.',
      },
      {
        id: 'senior',
        title: 'Senior · High Scale & System Design',
        levelTag: 'Senior',
        description: 'Replication, Sharding, Consistent Hashing, Consensus, Resilience & 10 bài toán System Design thực chiến.',
      },
      {
        id: 'java-spring',
        title: '☕ Java & Spring Boot Production',
        levelTag: 'Middle',
        description: 'JVM/GC & Virtual Threads, Spring IoC/AOP & @Transactional, JPA/Hibernate Performance, Spring Security & Spring AI, Spring Cloud Resilience4j & Spring Batch/ShedLock.',
      },
      {
        id: 'infra-production',
        title: '🛠️ Messaging, Monitoring & Production Infra',
        levelTag: 'Senior',
        description: 'Kafka & RabbitMQ Production, Monitoring (Prometheus/Grafana/OTel), Redis Internals, PostgreSQL MVCC/Tuning, gRPC/GraphQL/SSE & Elasticsearch.',
      },
    ],
  },
  {
    id: 'software-engineering',
    title: 'Software Engineering',
    shortTitle: 'Software Eng',
    emoji: '💻',
    color: 'var(--track-se-color, #10b981)',
    roleLabel: 'Software Engineer',
    description:
      'Nền tảng kỹ thuật phần mềm vững chắc: DSA theo pattern, OS & Concurrency, Networking/HTTP, Clean Code, Engineering Craft & Web Foundations.',
    stages: [
      {
        id: 'foundations',
        title: 'Core CS & Systems',
        levelTag: 'Junior',
        description: 'OS & Concurrency, Networking & HTTP, Web/Frontend Foundations, Linux & Docker, Database Modeling.',
      },
      {
        id: 'dsa-mastery',
        title: '🧩 DSA Patterns & Coding Mastery',
        levelTag: 'Junior',
        description: 'Arrays/Hashing/Two Pointers, Sliding Window/Stack/Binary Search, Trees/Graphs BFS-DFS, Heap/Intervals/DP.',
      },
      {
        id: 'craft',
        title: 'Design & Engineering Craft',
        levelTag: 'Middle',
        description: 'Clean Code, SOLID & Design Patterns, Git/Debugging & Incident Root-Cause, Behavioral STAR.',
      },
    ],
  },
  {
    id: 'solution-architect',
    title: 'Solution Architecture',
    shortTitle: 'Architect',
    emoji: '🏛️',
    color: 'var(--track-sa-color, #8b5cf6)',
    roleLabel: 'Solution Architect',
    description:
      'Thiết kế kiến trúc hệ thống quy mô doanh nghiệp: Architecture Styles, NFR & Trade-offs, Cloud/FinOps, ADR/RFC & Legacy Migration.',
    stages: [
      {
        id: 'architecture-core',
        title: 'Architecture & NFRs',
        levelTag: 'Senior',
        description: 'Monolith vs Microservices, SLA/SLO/Capacity Planning, Cloud Multi-AZ/Region.',
      },
      {
        id: 'enterprise-evolution',
        title: 'Governance & Migration',
        levelTag: 'Senior',
        description: 'ADR/RFC Tech Spec, Strangler Fig & Zero-Downtime Migration.',
      },
    ],
  },
  {
    id: 'product-management',
    title: 'Product Management',
    shortTitle: 'Product Mgr',
    emoji: '🧭',
    color: 'var(--track-pm-color, #f59e0b)',
    roleLabel: 'Product Manager',
    description:
      'Tư duy sản phẩm cho kỹ sư & PM: Discovery, PRD & Prioritization (RICE), Metrics & A/B Testing, Roadmapping & Tech Trade-offs.',
    stages: [
      {
        id: 'product-core',
        title: 'Discovery & Metrics',
        levelTag: 'Middle',
        description: 'Opportunity Solution Tree, PRD, RICE, North Star Metric & A/B Testing.',
      },
      {
        id: 'delivery-leadership',
        title: 'Execution & Stakeholders',
        levelTag: 'Senior',
        description: 'Outcome Roadmapping, Launch Readiness, Build vs Buy & Tech Debt Negotiation.',
      },
    ],
  },
  {
    id: 'ai-engineering',
    title: 'AI Engineering',
    shortTitle: 'AI Eng',
    emoji: '🤖',
    color: 'var(--track-ai-color, #06b6d4)',
    roleLabel: 'AI Engineer',
    description:
      'Xây dựng hệ thống AI thực chiến: Context/Prompt Engineering, Hybrid RAG, Agents & MCP, Evals, Model Routing & Production AI.',
    stages: [
      {
        id: 'llm-rag',
        title: 'LLM & Retrieval',
        levelTag: 'Middle',
        description: 'Token budget, Structured Outputs, Chunking, Hybrid Search (BM25 + Vector + RRF).',
      },
      {
        id: 'agents-evals',
        title: 'Agents & Evaluation',
        levelTag: 'Middle',
        description: 'ReAct/MCP Tool Calling, Golden Sets, Precision/Recall & Groundedness.',
      },
      {
        id: 'production-ai',
        title: 'Production AI Scale',
        levelTag: 'Senior',
        description: 'Model Routing, Semantic Caching, Circuit Breaker, TPM Rate Limiting & Streaming.',
      },
    ],
  },
  {
    id: 'ai-security',
    title: 'AI Security & AppSec',
    shortTitle: 'AI Security',
    emoji: '🛡️',
    color: 'var(--track-aisec-color, #f43f5e)',
    roleLabel: 'AI Security Engineer',
    description:
      'Bảo mật ứng dụng kỷ nguyên AI: OWASP LLM & Agentic Top 10, Prompt Injection Defense, PII/Tenant Isolation, Tool Sandboxing & Securing AI-Generated Code.',
    stages: [
      {
        id: 'llm-threats',
        title: 'LLM Threats & Privacy',
        levelTag: 'Middle',
        description: 'OWASP LLM Top 10, Indirect Prompt Injection, PII Redaction & RAG ACL.',
      },
      {
        id: 'agentic-supply-chain',
        title: 'Agentic & Code Security',
        levelTag: 'Senior',
        description: 'Tool Policy/HITL Sandboxing, MCP/RAG Poisoning & Auditing AI-Generated Code.',
      },
    ],
  },
  {
    id: 'spring-boot',
    title: 'Spring Framework & Spring Boot',
    shortTitle: 'Spring Boot',
    emoji: '🌱',
    color: 'var(--track-spring-color, #6db33f)',
    roleLabel: 'Spring Boot Engineer',
    description:
      'Lộ trình 16 chuyên đề toàn diện từ Java Platform & Spring Framework Core (IoC, AOP, MVC) đến Spring Boot 3.4+/4, Data/JPA, Security 6/7, Async/Outbox, Observability, Reactive, Modulith, Cloud, Batch/GraphQL/AI, Internals & Senior Capstone.',
    stages: [
      {
        id: 'spring-core',
        title: 'Java Platform, Core Container, AOP, Boot & Web MVC',
        levelTag: 'Junior',
        description: 'Java Platform (Reflection, Proxy, ThreadLocal), IoC/DI, Bean Lifecycle, CGLIB Proxy, Auto-Configuration, @ConfigurationProperties, ProblemDetail & RestClient.',
      },
      {
        id: 'spring-data-security',
        title: 'Data Access, Testing & Security',
        levelTag: 'Middle',
        description: '@Transactional, JPA Locking/N+1, Flyway, Testcontainers @ServiceConnection, FilterChainProxy & IDOR Defense.',
      },
      {
        id: 'spring-async-production',
        title: 'Async, Messaging, Observability & Reactive',
        levelTag: 'Senior',
        description: 'ShedLock, Outbox Pattern, Actuator Probes, Micrometer OTel, HikariCP, Graceful Shutdown, WebFlux & Virtual Threads.',
      },
      {
        id: 'spring-ecosystem-internals',
        title: 'Architecture, Cloud, Ecosystem & Internals',
        levelTag: 'Senior',
        description: 'Spring Modulith, Spring Cloud & Saga, Spring Batch/GraphQL/AI, refresh(), 3-Level Cache, Spring AOT & Senior Flash-Sale Capstone.',
      },
    ],
  },
  {
    id: 'java-mastery',
    title: 'Java Core & JVM Internals',
    shortTitle: 'Java Mastery',
    emoji: '☕',
    color: 'var(--track-java-color, #f97316)',
    roleLabel: 'Java Engineer',
    description:
      'Lộ trình 6 chuyên đề Java toàn diện từ Junior đến Senior: String/BigDecimal/java.time, HashMap/ConcurrentHashMap Internals, Lambdas/Streams/Optional, Generics PECS & Modern Java (17->25), ClassLoader/JIT/JMH & NIO.2/Off-Heap/Build.',
    stages: [
      {
        id: 'java-core-std',
        title: 'Java Core, Collections, Functional & Generics',
        levelTag: 'Junior',
        description: 'Equality/BigDecimal/java.time, HashMap Treeify, ConcurrentHashMap, Streams/Optional Traps, PECS & Modern Java.',
      },
      {
        id: 'java-jvm-io-build',
        title: 'JVM Internals, NIO.2, Off-Heap & Build',
        levelTag: 'Senior',
        description: 'ClassLoader Delegation, JIT C1/C2 Escape Analysis, JMH, Direct ByteBuffer, Zero-Copy transferTo(), Maven/Gradle & JPMS.',
      },
    ],
  },
  {
    id: 'kubernetes-openshift',
    title: 'Kubernetes & OpenShift Mastery',
    shortTitle: 'K8s & OpenShift',
    emoji: '☸️',
    color: 'var(--track-k8s-color, #0ea5e9)',
    roleLabel: 'Platform / DevOps Engineer',
    description:
      'Lộ trình 18 chuyên đề từ cơ bản đến Master: Linux/Container, Dockerfile, K8s Core/Networking/Storage/Probes/GitOps, RBAC/Observability, OpenShift (Route/S2I/SCC/OLM/Tekton) & Mastery (etcd/PKI, eBPF/OVN, Kubebuilder, SELinux/Falco, Velero DR, Karpenter/GPU).',
    stages: [
      {
        id: 'k8s-foundations',
        title: 'Container & Kubernetes Foundations',
        levelTag: 'Junior',
        description: 'Linux Namespaces/Cgroups/OCI, Multi-stage Dockerfile, Control Plane, Reconciliation Loop, Pod & Deployment.',
      },
      {
        id: 'k8s-workloads-networking',
        title: 'Networking, Storage, Autoscaling & GitOps',
        levelTag: 'Middle',
        description: 'Service/CoreDNS/Ingress/NetworkPolicy, ConfigMap/Secret/PVC/StatefulSet, Probes/HPA/PDB/preStop, Helm/Kustomize/ArgoCD.',
      },
      {
        id: 'k8s-security-observability',
        title: 'Security, RBAC & Observability',
        levelTag: 'Senior',
        description: 'RBAC Least Privilege, Pod Security Restricted, Trivy/Kyverno, Prometheus/Loki/OTel & kubectl debug.',
      },
      {
        id: 'openshift-enterprise',
        title: 'OpenShift Enterprise & 3-Tier Capstone',
        levelTag: 'Senior',
        description: 'oc CLI, Project, Route TLS, S2I/ImageStream, SCC restricted-v2, OLM Operators, Tekton & Capstone 3 tầng.',
      },
      {
        id: 'k8s-openshift-mastery',
        title: 'Mastery · Cluster Internals, Operators, Security & Scale',
        levelTag: 'Senior',
        description: 'etcd/PKI & MCO Upgrades, CNI/eBPF/OVN/Mesh, Kubebuilder Operators/CEL, SELinux MCS/Falco, Velero/OADP DR, Karpenter/GPU & Master Capstone.',
      },
    ],
  },
]

export const TRACK_MAP = Object.fromEntries(TRACKS.map((t) => [t.id, t]))

export function getTrack(trackId) {
  return TRACK_MAP[trackId] ?? null
}
