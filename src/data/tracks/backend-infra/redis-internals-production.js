export default {
  slug: 'redis-internals-production',
  order: 45,
  title: 'Redis Internals & Production Patterns',
  emoji: '⚡',
  description: 'Hiểu sâu kiến trúc single-threaded Event Loop của Redis, cấu trúc dữ liệu production (ZSet/SkipList, HyperLogLog, Bitmaps, Streams), cơ chế Persistence (RDB/AOF), Eviction, BigKey/HotKey, Sentinel vs Cluster (16384 hash slots), Pipelining và Lua Scripts.',
  project: 'Xây dựng Distributed Rate Limiter & Leaderboard Engine chuẩn production dùng Spring Data Redis + Atomic Lua Script',
  problems: [
    'Tại sao Redis single-threaded nhưng xử lý được hàng trăm nghìn ops/giây, và khi nào nó bị nghẽn?',
    'Làm sao thiết kế Leaderboard, đếm Unique Users (DAU) với RAM tối thiểu, hay Event Stream nhẹ nhàng?',
    'Chọn RDB hay AOF, cấu hình appendfsync thế nào để cân bằng giữa độ bền dữ liệu và latency?',
    'Xử lý BigKey, HotKey, Cache Eviction và chọn Redis Sentinel hay Redis Cluster trong thực tế?'
  ],
  concepts: [
    {
      name: 'Single-threaded Event Loop & I/O Multiplexing',
      icon: '🔄',
      explain: 'Redis dùng một luồng chính (single-threaded) kết hợp I/O Multiplexing (epoll trên Linux, kqueue trên macOS) để lắng nghe hàng chục nghìn socket đồng thời mà không tốn chi phí context-switch hay lock. Từ Redis 6+, threaded I/O được thêm để đọc/ghi socket song song, nhưng việc thực thi command vẫn tuần tự trên 1 thread để đảm bảo tính atomic.',
      tip: 'Tránh các lệnh O(N) như KEYS *, FLUSHALL, hoặc HGETALL trên hash khổng lồ vì chúng block toàn bộ Event Loop.',
      example: 'Dùng SCAN 0 MATCH user:* COUNT 100 thay cho KEYS user:* để duyệt key theo từng batch nhỏ không gây nghẽn.'
    },
    {
      name: 'Production Data Structures (ZSet/SkipList, HyperLogLog, Bitmaps, Streams)',
      icon: '🧱',
      explain: 'Sorted Set (ZSet) kết hợp Hash Table + SkipList cho phép vừa lookup O(1) vừa range query O(log N) cho Leaderboard hoặc Delayed Queue. HyperLogLog ước lượng cardinality (VD: đếm DAU) với sai số ~0.81% chỉ tốn tối đa 12KB RAM. Bitmaps lưu trạng thái boolean theo bit (1 triệu user chỉ tốn ~125KB). Redis Streams hỗ trợ Consumer Group giống Kafka nhẹ.',
      tip: 'Dùng ZSet với score = timestamp (ms) để làm Delayed Retry Queue hoặc Sliding Window Rate Limiter.',
      example: 'PFADD dau:2026-12-01 user_101 user_102; PFCOUNT dau:2026-12-01'
    },
    {
      name: 'Persistence: RDB vs AOF & appendfsync',
      icon: '💾',
      explain: 'RDB (Redis Database) tạo snapshot nhị phân theo chu kỳ bằng fork() + Copy-on-Write (CoW), khởi động lại rất nhanh nhưng có thể mất dữ liệu giữa 2 lần snapshot. AOF (Append-Only File) ghi lại mọi lệnh ghi. AOF có 3 chế độ appendfsync: always (an toàn nhất, chậm), everysec (mặc định, mất tối đa 1s), no (để OS quyết định).',
      tip: 'Trong production thường bật cả RDB + AOF (mixed persistence: aof-use-rdb-preamble yes) để vừa an toàn vừa restart nhanh.',
      example: 'appendonly yes\nappendfsync everysec\naof-use-rdb-preamble yes'
    },
    {
      name: 'Eviction Policies & BigKey / HotKey Hazards',
      icon: '🧹',
      explain: 'Khi RAM chạm ngưỡng maxmemory, Redis áp dụng Eviction Policy: allkeys-lru (xóa key ít dùng gần đây nhất), volatile-lfu (xóa key có TTL ít tần suất dùng nhất), noeviction (trả lỗi OOM). BigKey (key > 10MB hoặc collection > 10.000 phần tử) gây nghẽn mạng và block khi DEL; HotKey (1 key nhận quá nhiều QPS) làm lệch tải 1 shard.',
      tip: 'Luôn dùng UNLINK thay vì DEL để xóa BigKey bất đồng bộ (lazy free) trên background thread.',
      example: 'maxmemory 4gb\nmaxmemory-policy allkeys-lru\nlazyfree-lazy-eviction yes'
    },
    {
      name: 'Redis Sentinel vs Redis Cluster (16384 Hash Slots)',
      icon: '🌐',
      explain: 'Redis Sentinel cung cấp High Availability (HA) cho mô hình Master-Replica: tự động phát hiện Master chết và bầu Replica mới lên làm Master, nhưng mọi dữ liệu vẫn nằm trên 1 node (không sharding). Redis Cluster chia dữ liệu thành 16.384 hash slots (CRC16(key) % 16384) phân tán qua nhiều Master nodes để scale ngang cả RAM lẫn throughput.',
      tip: 'Trong Redis Cluster, các lệnh multi-key (MGET, Lua script) bắt buộc các key phải nằm cùng 1 slot bằng Hash Tag {userId}.',
      example: 'SET user:{42}:profile "..."\nSET user:{42}:session "..." // Cả 2 cùng hash theo {42}'
    },
    {
      name: 'Pipelining & Atomic Lua Scripts',
      icon: '🚀',
      explain: 'Pipelining gom nhiều lệnh gửi qua mạng trong 1 RTT (Round-Trip Time) giúp tăng throughput gấp nhiều lần, nhưng không đảm bảo tính atomic nếu có client khác xen vào. Lua Script chạy trực tiếp bên trong Redis server, được thực thi nguyên khối (atomic) trên Event Loop mà không bị client khác chen ngang.',
      tip: 'Lua Script phải ngắn gọn và nhanh; nếu chạy quá 5s (lua-time-limit) sẽ block toàn bộ Redis.',
      example: 'EVAL "local c = redis.call(\'INCR\', KEYS[1]); if c == 1 then redis.call(\'EXPIRE\', KEYS[1], ARGV[1]) end; return c" 1 rate:ip1 60'
    }
  ],
  demos: [
    {
      title: 'Spring Data Redis + Atomic Lua Rate Limiter',
      language: 'java',
      code: `import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import java.util.Collections;

public class RedisRateLimiter {
    private static final String LUA_SCRIPT =
        "local current = redis.call('INCR', KEYS[1]) " +
        "if tonumber(current) == 1 then " +
        "  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1])) " +
        "end " +
        "return current";

    private final StringRedisTemplate redisTemplate;
    private final DefaultRedisScript<Long> script;

    public RedisRateLimiter(StringRedisTemplate redisTemplate) {
        this.redisTemplate = redisTemplate;
        this.script = new DefaultRedisScript<>(LUA_SCRIPT, Long.class);
    }

    public boolean allowRequest(String userId, int maxRequests, int windowSeconds) {
        String key = "rate_limit:" + userId;
        Long count = redisTemplate.execute(
            script,
            Collections.singletonList(key),
            String.valueOf(windowSeconds)
        );
        return count != null && count <= maxRequests;
    }
}`
    },
    {
      title: 'Mô phỏng LRU Cache Eviction & TTL Expiration',
      language: 'javascript',
      code: `function createMiniRedis(maxKeys) {
  const store = new Map();

  function set(key, value, ttlMs = null) {
    if (store.has(key)) store.delete(key);
    else if (store.size >= maxKeys) {
      const oldestKey = store.keys().next().value;
      store.delete(oldestKey);
      console.log("EVICT (LRU):", oldestKey);
    }
    const expiresAt = ttlMs ? Date.now() + ttlMs : null;
    store.set(key, { value, expiresAt });
  }

  function get(key) {
    const entry = store.get(key);
    if (!entry) return null;
    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      store.delete(key);
      return null;
    }
    store.delete(key);
    store.set(key, entry);
    return entry.value;
  }

  return { set, get, size: () => store.size };
}

const cache = createMiniRedis(2);
cache.set("k1", "A");
cache.set("k2", "B");
console.log("get k1:", cache.get("k1"));
cache.set("k3", "C");
console.log("get k2 (evicted):", cache.get("k2"));
console.log("get k3:", cache.get("k3"));`
    }
  ],
  codingChallenges: [
    {
      id: 'redis-ttl-eviction',
      title: 'Mini Redis Cache với TTL & LRU Eviction',
      task: 'Viết hàm simulateRedisCache(capacity, operations) nhận vào capacity (số key tối đa) và mảng operations dạng ["SET", key, val, ttl] hoặc ["GET", key, now] hoặc ["SET", key, val, ttl, now]. Hãy trả về mảng kết quả của các lệnh GET (trả về val nếu còn hạn, null nếu không tồn tại hoặc hết hạn). Khi đầy capacity, evict key ít được dùng gần đây nhất (LRU) theo đúng thứ tự truy cập.',
      fnName: 'simulateRedisCache',
      starterCode: `function simulateRedisCache(capacity, operations) {
  // TODO: Implement LRU + TTL cache simulation
  return [];
}`,
      solution: `function simulateRedisCache(capacity, operations) {
  const store = new Map();
  const results = [];

  for (const op of operations) {
    const cmd = op[0];
    if (cmd === 'SET') {
      const [, key, val, ttl, now = 0] = op;
      if (store.has(key)) {
        store.delete(key);
      } else if (store.size >= capacity) {
        const lruKey = store.keys().next().value;
        store.delete(lruKey);
      }
      const expiresAt = ttl > 0 ? now + ttl : Infinity;
      store.set(key, { val, expiresAt });
    } else if (cmd === 'GET') {
      const [, key, now = 0] = op;
      const entry = store.get(key);
      if (!entry || now >= entry.expiresAt) {
        if (entry) store.delete(key);
        results.push(null);
      } else {
        store.delete(key);
        store.set(key, entry);
        results.push(entry.val);
      }
    }
  }
  return results;
}`,
      hint: 'Dùng Map trong JS vì Map giữ nguyên thứ tự chèn. Khi GET hit hoặc SET update, xóa key rồi set lại để đẩy lên cuối Map. Key ở đầu Map (store.keys().next().value) chính là LRU.',
      testCases: [
        {
          name: 'LRU eviction cơ bản',
          args: [2, [['SET', 'a', 1, 0, 0], ['SET', 'b', 2, 0, 1], ['GET', 'a', 2], ['SET', 'c', 3, 0, 3], ['GET', 'b', 4], ['GET', 'c', 5]]],
          expected: [1, null, 3]
        },
        {
          name: 'TTL expiration trước khi GET',
          args: [2, [['SET', 'x', 10, 5, 0], ['GET', 'x', 3], ['GET', 'x', 5]]],
          expected: [10, null]
        },
        {
          name: 'Update key không làm tăng size',
          args: [1, [['SET', 'k', 1, 0, 0], ['SET', 'k', 2, 0, 1], ['GET', 'k', 2]]],
          expected: [2]
        }
      ],
      java: {
        starterCode: `import java.util.LinkedHashMap;
import java.util.Map;

public class MiniRedisLruCache {
    public MiniRedisLruCache(int capacity) {
        // TODO: Initialize LinkedHashMap with accessOrder = true
    }

    public void set(String key, String value) {
        // TODO
    }

    public String get(String key) {
        return null;
    }
}`,
        solution: `import java.util.LinkedHashMap;
import java.util.Map;

public class MiniRedisLruCache {
    private final int capacity;
    private final LinkedHashMap<String, String> store;

    public MiniRedisLruCache(int capacity) {
        this.capacity = capacity;
        this.store = new LinkedHashMap<>(capacity, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                return size() > MiniRedisLruCache.this.capacity;
            }
        };
    }

    public synchronized void set(String key, String value) {
        store.put(key, value);
    }

    public synchronized String get(String key) {
        return store.getOrDefault(key, null);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'LinkedHashMap', label: 'Sử dụng LinkedHashMap cho LRU' },
            { pattern: 'removeEldestEntry', label: 'Override removeEldestEntry để evict khi vượt capacity' },
            { pattern: 'getOrDefault', label: 'Trả về giá trị hoặc null trong get()' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class MiniRedisLruCacheTest {
    @Test
    void testLruEviction() {
        MiniRedisLruCache cache = new MiniRedisLruCache(2);
        cache.set("a", "1");
        cache.set("b", "2");
        assertEquals("1", cache.get("a"));
        cache.set("c", "3");
        assertNull(cache.get("b"));
        assertEquals("3", cache.get("c"));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cạm bẫy BigKey & Fork CoW',
      body: 'Khi Redis chạy RDB snapshot (BGSAVE), OS dùng Copy-on-Write. Nếu lượng ghi trong lúc BGSAVE lớn, RAM có thể tăng gấp đôi và gây OOM Killer. Luôn giữ RAM sử dụng dưới 50-60% tổng RAM vật lý.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Hash Tag trong Redis Cluster',
      body: 'Nếu dùng Lua Script hoặc MGET trên nhiều key trong Redis Cluster, hãy bọc phần chung trong dấu ngoặc nhọn, ví dụ {tenant:123}:config và {tenant:123}:quota để ép chúng vào cùng 1 hash slot.'
    }
  ],
  quiz: [
    {
      q: 'Tại sao lệnh KEYS * bị cấm trong môi trường Redis production?',
      options: [
        'Nó không trả về các key có TTL',
        'Nó duyệt toàn bộ keyspace O(N) và block single-threaded Event Loop',
        'Nó tự động xóa các key hết hạn gây spike CPU',
        'Nó chỉ hoạt động trên Redis Cluster'
      ],
      answer: 1,
      explain: 'KEYS * duyệt toàn bộ keyspace với độ phức tạp O(N), làm treo Event Loop và khiến mọi request khác bị timeout.'
    },
    {
      q: 'Cấu trúc dữ liệu nào của Redis phù hợp nhất để đếm số lượng người dùng truy cập duy nhất (DAU) với bộ nhớ cố định ~12KB?',
      options: [
        'Sorted Set (ZSet)',
        'Redis Streams',
        'HyperLogLog',
        'List'
      ],
      answer: 2,
      explain: 'HyperLogLog ước lượng cardinality với sai số ~0.81% và chỉ tốn tối đa 12KB RAM bất kể số lượng phần tử lên tới hàng tỷ.'
    },
    {
      q: 'Chế độ appendfsync nào của AOF là mặc định và cân bằng tốt nhất giữa hiệu năng và độ an toàn?',
      options: [
        'always',
        'everysec',
        'no',
        'rdb-only'
      ],
      answer: 1,
      explain: 'appendfsync everysec gọi fsync mỗi giây một lần trên background thread, giúp throughput cao và chỉ mất tối đa 1 giây dữ liệu nếu sập nguồn.'
    },
    {
      q: 'Redis Cluster chia toàn bộ keyspace thành bao nhiêu hash slots?',
      options: [
        '1024',
        '4096',
        '16384',
        '65536'
      ],
      answer: 2,
      explain: 'Redis Cluster sử dụng 16384 hash slots (CRC16(key) mod 16384).'
    },
    {
      q: 'Tại sao nên dùng Lua Script thay vì Pipelining khi cần kiểm tra rồi mới cập nhật giá trị (check-then-set)?',
      options: [
        'Lua Script nén dữ liệu tốt hơn Pipelining',
        'Lua Script chạy trên nhiều thread song song',
        'Lua Script thực thi atomic trên Event Loop, không bị client khác xen vào giữa chừng',
        'Pipelining không hỗ trợ lệnh INCR'
      ],
      answer: 2,
      explain: 'Pipelining chỉ giảm RTT mạng chứ không atomic; các lệnh từ client khác vẫn có thể chen vào giữa. Lua Script chạy nguyên khối (atomic).'
    }
  ]
};
