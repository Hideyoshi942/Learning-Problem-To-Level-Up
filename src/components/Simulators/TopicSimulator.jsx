import KafkaSimulator from './KafkaSimulator'
import RateLimiterSimulator from './RateLimiterSimulator'
import ConsistentHashingSimulator from './ConsistentHashingSimulator'
import BTreeIndexSimulator from './BTreeIndexSimulator'
import SpringProxyLifecycleSimulator from './SpringProxyLifecycleSimulator'
import SpringSecurityMvcSimulator from './SpringSecurityMvcSimulator'
import JpaTransactionSimulator from './JpaTransactionSimulator'
import JavaCoreInternalsSimulator from './JavaCoreInternalsSimulator'

export default function TopicSimulator({ type }) {
  if (type === 'kafka') return <KafkaSimulator />
  if (type === 'rate-limiter') return <RateLimiterSimulator />
  if (type === 'consistent-hashing') return <ConsistentHashingSimulator />
  if (type === 'btree') return <BTreeIndexSimulator />
  if (type === 'spring-proxy') return <SpringProxyLifecycleSimulator />
  if (type === 'spring-mvc-security') return <SpringSecurityMvcSimulator />
  if (type === 'spring-jpa-tx') return <JpaTransactionSimulator />
  if (type === 'java-internals') return <JavaCoreInternalsSimulator />
  return null
}
