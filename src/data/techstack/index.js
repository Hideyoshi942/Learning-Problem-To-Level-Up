const BACKEND_CORE_SLUGS = new Set([
  'sql', 'search', 'pagination', 'transaction', 'n1query', 'api-design', 'security',
  'observability', 'testing', 'cicd-deploy', 'caching', 'rate-limiting', 'idempotency',
  'distributed-lock', 'message-queue', 'distributed-transaction', 'event-driven',
  'event-sourcing', 'cqrs', 'service-discovery', 'db-replication', 'sharding',
  'consistent-hashing', 'leader-election', 'distributed-cache', 'resilience',
  'consensus', 'consistency-models', 'url-shortener', 'chat-system',
])

const TECHSTACK_LOADERS = {
  'backend-core': () => import('./backend-core.js'),
  'backend-advanced': () => import('./backend-advanced.js'),
  'software-engineering': () => import('./software-engineering.js'),
  'solution-architect': () => import('./solution-architect.js'),
  'product-management': () => import('./product-management.js'),
  'ai-engineering': () => import('./ai-engineering.js'),
  'ai-security': () => import('./ai-security.js'),
  'spring-boot': () => import('./spring-boot.js'),
  'java-mastery': () => import('./java-mastery.js'),
  'kubernetes-openshift': () => import('./kubernetes-openshift.js'),
}

const _cache = new Map()

export async function loadTechStack(trackId, slug) {
  const bucket = trackId === 'backend'
    ? (BACKEND_CORE_SLUGS.has(slug) ? 'backend-core' : 'backend-advanced')
    : trackId
  const loader = TECHSTACK_LOADERS[bucket]
  if (!loader) return []
  let map = _cache.get(bucket)
  if (!map) {
    const mod = await loader()
    map = mod.default || {}
    _cache.set(bucket, map)
  }
  return map[`${trackId}:${slug}`] ?? []
}
