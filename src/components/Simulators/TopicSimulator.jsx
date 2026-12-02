import KafkaSimulator from './KafkaSimulator'
import RateLimiterSimulator from './RateLimiterSimulator'
import ConsistentHashingSimulator from './ConsistentHashingSimulator'
import BTreeIndexSimulator from './BTreeIndexSimulator'

export default function TopicSimulator({ type }) {
  if (type === 'kafka') return <KafkaSimulator />
  if (type === 'rate-limiter') return <RateLimiterSimulator />
  if (type === 'consistent-hashing') return <ConsistentHashingSimulator />
  if (type === 'btree') return <BTreeIndexSimulator />
  return null
}
