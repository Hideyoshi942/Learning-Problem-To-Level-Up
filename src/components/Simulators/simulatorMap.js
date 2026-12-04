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
  'spring-boot:spring-core-ioc-container': 'spring-proxy',
  'spring-boot:spring-aop-proxies': 'spring-proxy',
  'spring-boot:spring-internals-source-deep-dive': 'spring-proxy',
  'spring-boot:spring-data-transactions-jpa': 'spring-jpa-tx',
  'spring-boot:spring-web-mvc-http-clients': 'spring-mvc-security',
  'spring-boot:spring-security-deep-dive': 'spring-mvc-security',
  'spring-boot:spring-async-messaging-caching': 'kafka',
  'spring-boot:spring-cloud-distributed': 'rate-limiter',
  'spring-boot:spring-senior-capstone': 'rate-limiter',
  'java-mastery:java-collections-hashmap-internals': 'java-internals',
  'java-mastery:java-functional-streams-optional': 'java-internals',
  'java-mastery:java-jvm-classloader-jit-jmh': 'java-internals',
}

export function getSimulatorType(topicKey) {
  return SIMULATOR_MAP[topicKey] || null
}
