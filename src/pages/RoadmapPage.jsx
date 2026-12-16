import { Link } from 'react-router-dom'
import { getTopicsInStage, getTopicsInTrack } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import styles from './RoadmapPage.module.css'

const MAIN_LADDER = [
  {
    step: 1,
    title: 'Backend Junior',
    color: '#6378ff',
    trackId: 'backend',
    stageId: 'junior',
    desc: 'SQL, Search, Pagination, Transaction, N+1, API Design, Security, Observability, Testing, CI/CD.',
  },
  {
    step: 2,
    title: 'Backend Middle',
    color: '#f59e0b',
    trackId: 'backend',
    stageId: 'middle',
    desc: 'Caching, Rate Limiting, Idempotency, Distributed Lock, Message Queue, Saga, Event-Driven, CQRS.',
  },
  {
    step: 3,
    title: 'Backend Senior & Java/Spring Boot',
    color: '#ef4444',
    trackId: 'backend',
    stageId: null,
    desc: 'Replication, Sharding, Consistent Hashing, Consensus, Messaging/Monitoring/Infra & Java/Spring Boot Production.',
  },
  {
    step: 4,
    title: 'Software Engineer',
    color: '#10b981',
    trackId: 'software-engineering',
    stageId: null,
    desc: 'DSA Patterns, OS & Concurrency, Networking/HTTP, Kubernetes/Helm, Performance Profiling/JFR & Engineering Craft.',
  },
  {
    step: 5,
    title: 'Solution Architect',
    color: '#8b5cf6',
    trackId: 'solution-architect',
    stageId: null,
    desc: 'Architecture Styles, NFR & Trade-offs, Cloud/FinOps, Terraform/GitOps/DevSecOps, ADR/RFC & Legacy Migration.',
  },
  {
    step: 6,
    title: 'Product Manager',
    color: '#f59e0b',
    trackId: 'product-management',
    stageId: null,
    desc: 'Product Discovery, PRD & RICE, Metrics & A/B Testing, Roadmapping & Stakeholder Trade-offs.',
  },
]

const AI_MASTERY = [
  {
    title: 'Kubernetes & OpenShift Mastery',
    emoji: '☸️',
    color: '#0ea5e9',
    trackId: 'kubernetes-openshift',
    desc: '18 chuyên đề từ cơ bản đến Master: Linux/Docker, K8s Core/Networking/Storage/GitOps, OpenShift (Route/S2I/SCC/OLM/Tekton), etcd/PKI, eBPF/OVN/Mesh, Kubebuilder, SELinux/Falco, Velero DR & Karpenter/GPU.',
  },
  {
    title: 'Java Core & JVM Internals',
    emoji: '☕',
    color: '#f97316',
    trackId: 'java-mastery',
    desc: '6 chuyên đề Java từ Junior đến Senior: BigDecimal/java.time, HashMap Treeify, Streams/Optional, PECS/Modern Java, JIT/JMH & NIO.2/Off-Heap.',
  },
  {
    title: 'Spring Framework & Spring Boot',
    emoji: '🌱',
    color: '#6db33f',
    trackId: 'spring-boot',
    desc: '16 chuyên đề (00–15 Capstone) từ Java Platform & Spring Core đến Boot 3.4+/4, Data/JPA, Security 6/7, Observability, WebFlux, Modulith, Cloud & Internals.',
  },
  {
    title: 'AI Engineering',
    emoji: '🤖',
    color: '#06b6d4',
    trackId: 'ai-engineering',
    desc: 'Context Engineering, Hybrid RAG, Agents & MCP, Evals, Model Routing & Production AI.',
  },
  {
    title: 'AI Security & AppSec',
    emoji: '🛡️',
    color: '#f43f5e',
    trackId: 'ai-security',
    desc: 'OWASP LLM & Agentic Top 10, Prompt Injection Defense, PII/ACL, Secrets/PKI/mTLS, Sandboxing & Securing AI Code.',
  },
]

export default function RoadmapPage() {
  const { isTopicDone } = useLearningStore()

  const calcPct = (topics) => {
    if (!topics.length) return 0
    const done = topics.filter((t) => isTopicDone(t.trackId, t.slug)).length
    return Math.round((done / topics.length) * 100)
  }

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <h1>🗺️ Lộ Trình Nghề Nghiệp Toàn Diện</h1>
        <p>Trục chính từ Backend Junior → PM, kết hợp trục chuyên sâu Java Mastery, Spring Boot, AI Engineering &amp; AI Security.</p>
      </div>

      <div className={styles.timeline}>
        {MAIN_LADDER.map((m, i) => {
          const topics = m.stageId
            ? getTopicsInStage(m.trackId, m.stageId)
            : getTopicsInTrack(m.trackId)
          const pct = calcPct(topics)
          return (
            <div key={m.title} className={styles.phaseRow}>
              {i < MAIN_LADDER.length - 1 && <div className={styles.connector} style={{ background: m.color }} />}
              <div className={styles.phaseBadge} style={{ background: m.color }}>{m.step}</div>
              <div className={styles.phaseCard} style={{ '--phase-color': m.color }}>
                <div className={styles.phaseHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className={styles.phaseLabel} style={{ color: m.color }}>Chặng {m.step} · {topics.length} bài</span>
                    <h3 className={styles.phaseTitle}>{m.title}</h3>
                  </div>
                  <span style={{ fontWeight: 700, color: m.color }}>{pct}%</span>
                </div>
                <p style={{ fontSize: 13.5, color: 'var(--text-secondary)', margin: '8px 0 12px' }}>{m.desc}</p>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link to={`/track/${m.trackId}`} className={styles.chip} style={{ borderColor: m.color, color: m.color }}>
                    📖 Vào học →
                  </Link>
                  <Link to={`/interview?track=${m.trackId}`} className={styles.chip} style={{ borderColor: 'var(--border-strong)', color: 'var(--text-primary)' }}>
                    🎤 Luyện phỏng vấn
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      <div className={`${styles.goal} ${styles.goalLeft}`}>
        <h2>⚡ Trục Chuyên Sâu Song Song: K8s/OpenShift, Java, Spring Boot, AI &amp; Security</h2>
        <p>Trang bị năng lực làm chủ Kubernetes/OpenShift, hệ sinh thái Java/Spring Boot và xây dựng, bảo mật hệ thống AI ở mọi cấp độ.</p>
        <div className={styles.aiGrid}>
          {AI_MASTERY.map((ai) => {
            const topics = getTopicsInTrack(ai.trackId)
            const pct = calcPct(topics)
            return (
              <Link
                key={ai.trackId}
                to={`/track/${ai.trackId}`}
                style={{
                  background: 'var(--bg-card)',
                  border: `1px solid ${ai.color}`,
                  borderRadius: 10,
                  padding: 16,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700 }}>
                  <span>{ai.emoji} {ai.title}</span>
                  <span style={{ color: ai.color }}>{pct}%</span>
                </div>
                <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>{ai.desc}</p>
              </Link>
            )
          })}
        </div>
      </div>
    </div>
  )
}
