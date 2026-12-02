const SIMULATOR_MAP = {
  'backend:message-queue': 'kafka',
  'backend:kafka-rabbitmq-production': 'kafka',
  'backend:kafka-deep-dive-spring-kafka': 'kafka',
  'backend:rate-limiting': 'rate-limiter',
  'backend:notification-system-design': 'rate-limiter',
  'backend:consistent-hashing': 'consistent-hashing',
  'backend:sharding': 'consistent-hashing',
  'backend:sql': 'btree',
  'backend:postgresql-internals-tuning': 'btree',
  'backend:mysql-innodb-internals-tuning': 'btree',
}

export function getSimulatorType(topicKey) {
  return SIMULATOR_MAP[topicKey] || null
}
