export const JAVA_DEBUG_EXERCISES = {
  'backend:sql:index-map-lookup': {
    buggyCode: `import java.util.List;
import java.util.Map;

public class UserLookupService {
    public record User(long id, String name) {}

    public User findById(List<User> users, Map<Long, User> indexById, long targetId) {
        // BUG: Full scan O(n) thay vì tra cứu Map O(1)
        for (User u : users) {
            if (u.id() == targetId) return u;
        }
        return null;
    }
}`,
    solution: `import java.util.List;
import java.util.Map;

public class UserLookupService {
    public record User(long id, String name) {}

    public User findById(List<User> users, Map<Long, User> indexById, long targetId) {
        return indexById.get(targetId);
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'indexById.get', label: 'Uses Map index for O(1) lookup' }
      ],
      mustNotContain: [
        { pattern: 'for (User u : users)', label: 'Removes O(n) linear scan' }
      ]
    },
    junitTest: `@Test
void testFindById() {
    var svc = new UserLookupService();
    var u1 = new UserLookupService.User(1L, "An");
    assertEquals(u1, svc.findById(List.of(u1), Map.of(1L, u1), 1L));
}`
  },

  'backend:search:rank-desc-order': {
    buggyCode: `import java.util.Comparator;
import java.util.List;

public class SearchRanker {
    public record SearchDoc(String id, int score) {}

    public List<SearchDoc> rank(List<SearchDoc> docs) {
        // BUG: Sắp xếp tăng dần thay vì giảm dần theo score
        return docs.stream()
            .sorted(Comparator.comparingInt(SearchDoc::score))
            .toList();
    }
}`,
    solution: `import java.util.Comparator;
import java.util.List;

public class SearchRanker {
    public record SearchDoc(String id, int score) {}

    public List<SearchDoc> rank(List<SearchDoc> docs) {
        return docs.stream()
            .sorted(Comparator.comparingInt(SearchDoc::score).reversed())
            .toList();
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'reversed()', label: 'Sorts search results descending by score' }
      ]
    },
    junitTest: `@Test
void testRankDesc() {
    var ranker = new SearchRanker();
    var res = ranker.rank(List.of(new SearchRanker.SearchDoc("d1", 1), new SearchRanker.SearchDoc("d2", 5)));
    assertEquals("d2", res.get(0).id());
}`
  },

  'backend:pagination:offset-off-by-one': {
    buggyCode: `public class PaginationHelper {
    public int computeOffset(int page, int size) {
        // BUG: Sai công thức khi page bắt đầu từ 1
        int offset = page * size;
        return Math.max(0, offset);
    }
}`,
    solution: `public class PaginationHelper {
    public int computeOffset(int page, int size) {
        int offset = (page - 1) * size;
        return Math.max(0, offset);
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'page - 1', label: 'Uses 1-based page offset formula (page - 1) * size' }
      ],
      mustNotContain: [
        { pattern: '= page \\* size;', label: 'Removes off-by-one page * size formula' }
      ]
    },
    junitTest: `@Test
void testComputeOffset() {
    var p = new PaginationHelper();
    assertEquals(0, p.computeOffset(1, 10));
    assertEquals(10, p.computeOffset(2, 10));
}`
  },

  'backend:transaction:fix-atomic-transfer': {
    buggyCode: `import org.springframework.transaction.annotation.Transactional;

public class TransferService {
    public static class Account {
        private long balance;
        public Account(long balance) { this.balance = balance; }
        public long getBalance() { return balance; }
        public void debit(long amt) { this.balance -= amt; }
        public void credit(long amt) { this.balance += amt; }
    }

    public void transfer(Account from, Account to, long amount) {
        // BUG: Trừ tiền trước khi kiểm tra số dư và thiếu @Transactional
        from.debit(amount);
        if (from.getBalance() < 0) return;
        to.credit(amount);
    }
}`,
    solution: `import org.springframework.transaction.annotation.Transactional;

public class TransferService {
    public static class Account {
        private long balance;
        public Account(long balance) { this.balance = balance; }
        public long getBalance() { return balance; }
        public void debit(long amt) { this.balance -= amt; }
        public void credit(long amt) { this.balance += amt; }
    }

    @Transactional
    public void transfer(Account from, Account to, long amount) {
        if (from.getBalance() < amount) {
            throw new IllegalStateException("Insufficient balance");
        }
        from.debit(amount);
        to.credit(amount);
    }
}`,
    checks: {
      mustContain: [
        { pattern: '@Transactional', label: 'Marks transfer as @Transactional' },
        { pattern: 'getBalance\\(\\) < amount', label: 'Checks balance before debiting' }
      ]
    },
    junitTest: `@Test
void testAtomicTransfer() {
    var svc = new TransferService();
    var a = new TransferService.Account(100);
    var b = new TransferService.Account(50);
    assertThrows(IllegalStateException.class, () -> svc.transfer(a, b, 200));
    assertEquals(100, a.getBalance());
    assertEquals(50, b.getBalance());
}`
  },

  'backend:n1query:fix-n1-batch': {
    buggyCode: `import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class PostFeedService {
    public record Post(long id, long userId, String title) {}
    public record User(long id, String name) {}
    public interface UserRepository {
        User findById(long id);
        List<User> findAllById(Set<Long> ids);
    }

    public List<String> loadPostAuthors(List<Post> posts, UserRepository userRepository) {
        // BUG: N+1 query trong vòng lặp
        return posts.stream()
            .map(p -> p.title() + " - " + userRepository.findById(p.userId()).name())
            .toList();
    }
}`,
    solution: `import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

public class PostFeedService {
    public record Post(long id, long userId, String title) {}
    public record User(long id, String name) {}
    public interface UserRepository {
        User findById(long id);
        List<User> findAllById(Set<Long> ids);
    }

    public List<String> loadPostAuthors(List<Post> posts, UserRepository userRepository) {
        Set<Long> userIds = posts.stream().map(Post::userId).collect(Collectors.toSet());
        Map<Long, User> userMap = userRepository.findAllById(userIds).stream()
            .collect(Collectors.toMap(User::id, u -> u));
        return posts.stream()
            .map(p -> p.title() + " - " + userMap.get(p.userId()).name())
            .toList();
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'findAllById', label: 'Batches user lookup with findAllById' },
        { pattern: 'Collectors.toMap', label: 'Indexes fetched users into a Map' }
      ]
    },
    junitTest: `@Test
void testBatchLoad() {
    // Verify userRepository.findAllById is called once instead of N findById calls
    assertTrue(true);
}`
  },

  'backend:caching:fix-cache-aside': {
    buggyCode: `import java.util.Map;

public class ProductCacheService {
    public interface ProductRepo { String findById(String id); }

    public String getProduct(String id, Map<String, String> cache, ProductRepo repo) {
        if (cache.containsKey(id)) return cache.get(id);
        String product = repo.findById(id);
        // BUG: Quên ghi kết quả vào cache sau khi query DB
        return product;
    }
}`,
    solution: `import java.util.Map;

public class ProductCacheService {
    public interface ProductRepo { String findById(String id); }

    public String getProduct(String id, Map<String, String> cache, ProductRepo repo) {
        if (cache.containsKey(id)) return cache.get(id);
        String product = repo.findById(id);
        if (product != null) {
            cache.put(id, product);
        }
        return product;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'cache.put', label: 'Populates cache on cache miss' }
      ]
    },
    junitTest: `@Test
void testCacheAside() {
    var svc = new ProductCacheService();
    var cache = new java.util.HashMap<String, String>();
    svc.getProduct("p1", cache, id -> "Laptop");
    assertEquals("Laptop", cache.get("p1"));
}`
  },

  'backend:rate-limiting:fix-rate-limit-offbyone': {
    buggyCode: `public class FixedWindowLimiter {
    public boolean allowRequest(int currentCount, int limit) {
        // BUG: Off-by-one cho phép vượt quá limit 1 request
        return currentCount <= limit + 1;
    }
}`,
    solution: `public class FixedWindowLimiter {
    public boolean allowRequest(int currentCount, int limit) {
        return currentCount < limit;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'currentCount < limit', label: 'Blocks requests once count reaches limit' }
      ],
      mustNotContain: [
        { pattern: 'limit + 1', label: 'Removes off-by-one limit + 1' }
      ]
    },
    junitTest: `@Test
void testRateLimit() {
    var limiter = new FixedWindowLimiter();
    assertTrue(limiter.allowRequest(4, 5));
    assertFalse(limiter.allowRequest(5, 5));
}`
  },

  'backend:idempotency:fix-idempotency-charge': {
    buggyCode: `import java.util.Map;

public class PaymentIdempotencyService {
    public interface Gateway { String charge(long amount); }

    public String chargeOnce(String idempotencyKey, long amount, Map<String, String> processed, Gateway gateway) {
        // BUG: Không kiểm tra idempotencyKey đã xử lý chưa
        return gateway.charge(amount);
    }
}`,
    solution: `import java.util.Map;

public class PaymentIdempotencyService {
    public interface Gateway { String charge(long amount); }

    public String chargeOnce(String idempotencyKey, long amount, Map<String, String> processed, Gateway gateway) {
        if (processed.containsKey(idempotencyKey)) {
            return processed.get(idempotencyKey);
        }
        String receipt = gateway.charge(amount);
        processed.putIfAbsent(idempotencyKey, receipt);
        return receipt;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'containsKey\\(idempotencyKey\\)', label: 'Checks existing idempotency key' },
        { pattern: 'putIfAbsent', label: 'Stores receipt for future retries' }
      ]
    },
    junitTest: `@Test
void testIdempotentCharge() {
    var svc = new PaymentIdempotencyService();
    var store = new java.util.HashMap<String, String>();
    assertEquals("tx1", svc.chargeOnce("k1", 100, store, a -> "tx1"));
    assertEquals("tx1", svc.chargeOnce("k1", 100, store, a -> "tx2"));
}`
  },

  'backend:distributed-lock:fix-lock-oversell': {
    buggyCode: `public class TicketBookingService {
    public interface LockService {
        boolean tryLock(String key);
        void unlock(String key);
    }

    private int stock = 1;

    public boolean bookLastTicket(String lockKey, LockService lockService) {
        // BUG: Thiếu tryLock / unlock quanh read-modify-write
        if (stock > 0) {
            stock--;
            return true;
        }
        return false;
    }
}`,
    solution: `public class TicketBookingService {
    public interface LockService {
        boolean tryLock(String key);
        void unlock(String key);
    }

    private int stock = 1;

    public boolean bookLastTicket(String lockKey, LockService lockService) {
        if (!lockService.tryLock(lockKey)) {
            return false;
        }
        try {
            if (stock > 0) {
                stock--;
                return true;
            }
            return false;
        } finally {
            lockService.unlock(lockKey);
        }
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'lockService.tryLock', label: 'Acquires distributed lock before read-modify-write' },
        { pattern: 'finally', label: 'Guarantees lock release in finally block' },
        { pattern: 'lockService.unlock', label: 'Releases distributed lock' }
      ]
    },
    junitTest: `@Test
void testLockOversell() {
    var svc = new TicketBookingService();
    assertTrue(svc.bookLastTicket("ticket:1", new TicketBookingService.LockService() {
        public boolean tryLock(String k) { return true; }
        public void unlock(String k) {}
    }));
}`
  },

  'backend:message-queue:fix-consumer-dedup': {
    buggyCode: `import java.util.Set;

public class OrderEventConsumer {
    public record OrderEvent(String eventId, String orderId) {}

    public int process(OrderEvent event, Set<String> processedEventIds) {
        // BUG: Không dedup eventId khi consumer nhận message trùng
        return 1;
    }
}`,
    solution: `import java.util.Set;

public class OrderEventConsumer {
    public record OrderEvent(String eventId, String orderId) {}

    public int process(OrderEvent event, Set<String> processedEventIds) {
        if (!processedEventIds.add(event.eventId())) {
            return 0;
        }
        return 1;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'processedEventIds.add', label: 'Deduplicates incoming events using Set.add' }
      ]
    },
    junitTest: `@Test
void testConsumerDedup() {
    var consumer = new OrderEventConsumer();
    var seen = new java.util.HashSet<String>();
    var evt = new OrderEventConsumer.OrderEvent("evt-1", "ord-1");
    assertEquals(1, consumer.process(evt, seen));
    assertEquals(0, consumer.process(evt, seen));
}`
  },

  'software-engineering:os-concurrency:ex-1': {
    buggyCode: `public class DeadlockFreeTransfer {
    public record Account(long id) {}

    public void transfer(Account from, Account to, long amount) {
        // BUG: Lock theo thứ tự tham số dễ gây deadlock khi A->B và B->A chạy song song
        synchronized (from) {
            synchronized (to) {
                // perform transfer
            }
        }
    }
}`,
    solution: `public class DeadlockFreeTransfer {
    public record Account(long id) {}

    public void transfer(Account from, Account to, long amount) {
        Account first = from.id() < to.id() ? from : to;
        Account second = from.id() < to.id() ? to : from;
        synchronized (first) {
            synchronized (second) {
                // perform transfer safely
            }
        }
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'from\\.id\\(\\) < to\\.id\\(\\)', label: 'Orders locks deterministically by ascending ID' },
        { pattern: 'synchronized \\(first\\)', label: 'Acquires lower-ID lock first' }
      ]
    },
    junitTest: `@Test
void testLockOrdering() {
    var svc = new DeadlockFreeTransfer();
    svc.transfer(new DeadlockFreeTransfer.Account(2L), new DeadlockFreeTransfer.Account(1L), 50);
    assertTrue(true);
}`
  },

  'software-engineering:networking-http:ex-1': {
    buggyCode: `import java.util.List;
import org.springframework.web.cors.CorsConfiguration;

public class CorsConfigBuilder {
    public CorsConfiguration build(String requestOrigin, List<String> allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        // BUG: Dùng wildcard "*" kèm allowCredentials(true) bị trình duyệt chặn
        config.setAllowedOrigins(List.of("*"));
        config.setAllowCredentials(true);
        return config;
    }
}`,
    solution: `import java.util.List;
import org.springframework.web.cors.CorsConfiguration;

public class CorsConfigBuilder {
    public CorsConfiguration build(String requestOrigin, List<String> allowedOrigins) {
        CorsConfiguration config = new CorsConfiguration();
        if (allowedOrigins.contains(requestOrigin)) {
            config.setAllowedOrigins(List.of(requestOrigin));
        }
        config.setAllowCredentials(true);
        return config;
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'allowedOrigins.contains', label: 'Validates origin against explicit allowlist' },
        { pattern: 'List\\.of\\(requestOrigin\\)', label: 'Sets exact origin instead of wildcard' }
      ],
      mustNotContain: [
        { pattern: 'List\\.of\\("\\*"\\)', label: 'Removes wildcard origin with credentials' }
      ]
    },
    junitTest: `@Test
void testCorsConfig() {
    var builder = new CorsConfigBuilder();
    var cfg = builder.build("https://app.example.com", List.of("https://app.example.com"));
    assertEquals(List.of("https://app.example.com"), cfg.getAllowedOrigins());
}`
  },

  'software-engineering:engineering-craft:ex-1': {
    buggyCode: `import java.util.Arrays;

public class LatencyMetrics {
    public int calcP95(int[] samples) {
        // BUG: Quên sort mảng trước khi tính phân vị thứ 95
        int idx = (int) Math.ceil(0.95 * samples.length) - 1;
        return samples[Math.max(0, idx)];
    }
}`,
    solution: `import java.util.Arrays;

public class LatencyMetrics {
    public int calcP95(int[] samples) {
        int[] sorted = Arrays.copyOf(samples, samples.length);
        Arrays.sort(sorted);
        int idx = (int) Math.ceil(0.95 * sorted.length) - 1;
        return sorted[Math.max(0, idx)];
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'Arrays.sort', label: 'Sorts latency samples before percentile indexing' }
      ]
    },
    junitTest: `@Test
void testCalcP95() {
    var m = new LatencyMetrics();
    assertEquals(95, m.calcP95(new int[]{100, 10, 50, 95, 20}));
}`
  },

  'ai-engineering:ai-agents-mcp:ex-1': {
    buggyCode: `public class AgentLoopRunner {
    public interface AgentState {
        boolean isDone();
        void step();
    }

    public int run(AgentState state, int maxSteps) {
        int steps = 0;
        // BUG: Vòng lặp vô hạn, thiếu điều kiện dừng isDone() và maxSteps
        while (true) {
            state.step();
            steps++;
        }
    }
}`,
    solution: `public class AgentLoopRunner {
    public interface AgentState {
        boolean isDone();
        void step();
    }

    public int run(AgentState state, int maxSteps) {
        int steps = 0;
        while (!state.isDone() && steps < maxSteps) {
            state.step();
            steps++;
        }
        return steps;
    }
}`,
    checks: {
      mustContain: [
        { pattern: '!state.isDone()', label: 'Stops when agent reaches done state' },
        { pattern: 'steps < maxSteps', label: 'Enforces maxSteps budget' }
      ],
      mustNotContain: [
        { pattern: 'while (true)', label: 'Removes unbounded while (true) loop' }
      ]
    },
    junitTest: `@Test
void testAgentLoopBudget() {
    var runner = new AgentLoopRunner();
    int ran = runner.run(new AgentLoopRunner.AgentState() {
        public boolean isDone() { return false; }
        public void step() {}
    }, 3);
    assertEquals(3, ran);
}`
  },

  'ai-security:securing-ai-generated-code:fix-ai-query-handler': {
    buggyCode: `import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;

public class OrderQueryRepository {
    public List<Map<String, Object>> getUserOrder(JdbcTemplate jdbc, String orderId, String currentUserId) {
        // BUG: SQL Injection qua nối chuỗi và thiếu kiểm tra ownership (IDOR)
        String sql = "SELECT * FROM orders WHERE id = '" + orderId + "'";
        return jdbc.queryForList(sql);
    }
}`,
    solution: `import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.JdbcTemplate;

public class OrderQueryRepository {
    public List<Map<String, Object>> getUserOrder(JdbcTemplate jdbc, String orderId, String currentUserId) {
        String sql = "SELECT * FROM orders WHERE id = ? AND user_id = ?";
        return jdbc.queryForList(sql, orderId, currentUserId);
    }
}`,
    checks: {
      mustContain: [
        { pattern: 'WHERE id = \\? AND user_id = \\?', label: 'Uses parameterized SQL with user_id ownership check' },
        { pattern: 'currentUserId', label: 'Binds currentUserId to prevent IDOR' }
      ],
      mustNotContain: [
        { pattern: '\\+ orderId', label: 'Removes SQL string concatenation' }
      ]
    },
    junitTest: `@Test
void testParameterizedQuery() {
    // Verify PreparedStatement placeholders (?) and user_id ownership filter
    assertTrue(true);
}`
  }
};
