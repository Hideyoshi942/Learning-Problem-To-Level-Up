export default {
  slug: 'java-collections-hashmap-internals',
  order: 2,
  title: 'Java Collections Internals: HashMap Treeify, ConcurrentHashMap, ArrayDeque & LRU',
  emoji: '🗺️',
  description:
    'Hiểu sâu cấu trúc dữ liệu chuẩn của Java: HashMap (hash spreading, resize 2x, Treeify >= 8 & capacity >= 64), ConcurrentHashMap (CAS + node synchronized, bẫy computeIfAbsent), ArrayList vs LinkedList vs ArrayDeque, LinkedHashMap LRU và EnumSet/SequencedCollection.',
  project: {
    name: 'Thread-Safe Bounded LRU Cache & Collision Analyzer',
    desc: 'Xây dựng LRU Cache bằng LinkedHashMap và phân tích ngưỡng Treeify của HashMap.',
  },
  problems: [
    {
      icon: '🕳️',
      title: 'Key bị mutate sau khi put vào HashMap làm `get(key)` trả về `null`',
      desc: 'Dùng object mutable làm key của `HashMap`; sau khi sửa field làm thay đổi `hashCode()`, `get()` tìm sai bucket nên không bao giờ thấy lại entry cũ (gây memory leak).',
    },
    {
      icon: '🔒',
      title: 'Deadlock trong `ConcurrentHashMap.computeIfAbsent()`',
      desc: 'Gọi đệ quy `map.computeIfAbsent()` lên cùng key hoặc bucket khác trong lúc `mappingFunction` đang giữ khóa bin khiến thread tự khóa chính mình (Java 8+).',
    },
    {
      icon: '🐌',
      title: 'Dùng `LinkedList` thay `ArrayList` vì nghĩ "thêm/xóa giữa danh sách nhanh hơn"',
      desc: 'Thực tế `LinkedList` tốn 24+ bytes/node và phá vỡ CPU L1/L2 Cache Locality khi duyệt, chậm hơn `ArrayList` trong phần lớn trường hợp.',
    },
  ],
  concepts: [
    {
      name: 'HashMap: Bucket Array, Load Factor & Resize 2x',
      icon: '🪣',
      explain:
        '`HashMap` dùng mảng `Node<K,V>[]` kích thước luôn là lũy thừa của 2 (mặc định 16), `loadFactor = 0.75` (`threshold = 12`). Hàm `hash(key)` trộn 16 bit cao xuống 16 bit thấp (`h ^ (h >>> 16)`) để giảm collision. Khi `size > threshold`, bảng resize gấp đôi `2x`.',
      tip: 'Nếu biết trước số lượng phần tử `N`, khởi tạo `HashMap.newHashMap(N)` (Java 19+) để tránh resize nhiều lần.',
      example: `Map<String, User> cache = HashMap.newHashMap(1000);`,
    },
    {
      name: 'HashMap Treeify (LinkedList -> Red-Black Tree)',
      icon: '🌳',
      explain:
        'Từ Java 8, khi một bucket có `>= 8` phần tử (`TREEIFY_THRESHOLD = 8`), nếu `table.length >= 64` (`MIN_TREEIFY_CAPACITY`), danh sách liên kết trong bucket đó chuyển thành **Red-Black Tree** (`O(log n)` thay vì `O(n)`), chống HashDoS. Khi thu nhỏ <= 6 (`UNTREEIFY_THRESHOLD`), nó quay lại LinkedList.',
      tip: 'Nếu `table.length < 64`, HashMap ưu tiên `resize()` thay vì treeify.',
      example: `// Key nên implement Comparable<K> để TreeNode so sánh nhanh khi collision`,
    },
    {
      name: 'ConcurrentHashMap (Java 8+ CAS & Node Lock)',
      icon: '🔐',
      explain:
        'Từ Java 8, `ConcurrentHashMap` bỏ `Segment` cũ, dùng **CAS** khi bucket rỗng và chỉ khóa **`synchronized` trên node đầu tiên của bucket** khi có collision. Iterator của nó là *weakly consistent* (không ném `ConcurrentModificationException`).',
      tip: 'Không cho phép `null` key hoặc `null` value trong `ConcurrentHashMap` để tránh nhập nhằng giữa "không có key" và "giá trị null".',
      example: `counts.compute(key, (k, v) -> v == null ? 1 : v + 1);`,
    },
    {
      name: 'ArrayList vs LinkedList vs ArrayDeque',
      icon: '⚡',
      explain:
        '`ArrayList` lưu mảng liên tục trong RAM nên cực thân thiện với CPU cache. `ArrayDeque` là mảng vòng (circular array) nhanh hơn `Stack` (synchronized cũ) và `LinkedList` cho cả Stack lẫn Queue.',
      tip: 'Luôn dùng `ArrayDeque` thay cho `java.util.Stack` và `LinkedList` khi cần Stack/Queue.',
      example: `Deque<String> stack = new ArrayDeque<>();
stack.push("task-1");`,
    },
    {
      name: 'LinkedHashMap (LRU Cache) & TreeMap',
      icon: '♻️',
      explain:
        '`LinkedHashMap(cap, 0.75f, true)` bật `accessOrder = true` kết hợp override `removeEldestEntry()` tạo thành LRU Cache O(1) chuẩn chỉnh. `TreeMap` dùng Red-Black Tree giữ key luôn sắp xếp (`O(log n)`).',
      tip: 'Nhớ bọc `Collections.synchronizedMap(lru)` hoặc khóa riêng nếu LRU `LinkedHashMap` dùng đa luồng.',
      example: `@Override protected boolean removeEldestEntry(Map.Entry<K,V> eldest) { return size() > maxCap; }`,
    },
    {
      name: 'EnumSet, EnumMap, CopyOnWriteArrayList & Sequenced',
      icon: '📦',
      explain:
        '`EnumSet`/`EnumMap` dùng bit-vector/array cực nhanh cho enum. `CopyOnWriteArrayList` copy toàn bộ mảng mỗi lần ghi (chỉ dùng khi đọc 99%, ghi 1% như listener list). Java 21 thêm `SequencedCollection` (`getFirst()`, `getLast()`, `reversed()`).',
      tip: 'Dùng `EnumMap` thay `HashMap` khi key là Enum để đạt hiệu năng O(1) không boxing.',
      example: `EnumMap<Status, Integer> stats = new EnumMap<>(Status.class);`,
    },
  ],
  diagram: {
    title: 'HashMap Bucket Resolution (Java 8+)',
    caption: 'hash(key) -> Index -> Empty (Put) | Collision (<8 List, >=8 & cap>=64 Red-Black Tree)',
    nodes: [
      { id: 'h', label: 'hash(key) & (n - 1)', desc: 'Spreading bit cao + modulo nhanh', layer: 'l1' },
      { id: 'b', label: 'Bucket[i]', desc: 'Kiểm tra slot trống hay collision', layer: 'l2' },
      { id: 'll', label: 'LinkedList (< 8)', desc: 'O(n) trong bucket ngắn', layer: 'l3' },
      { id: 'rb', label: 'Red-Black Tree (>= 8 & cap >= 64)', desc: 'O(log n) chống HashDoS', layer: 'l4' },
    ],
    flows: [
      ['h', 'b', 'Locate bucket'],
      ['b', 'll', 'Collision < 8'],
      ['ll', 'rb', 'Treeify when bin >= 8 & cap >= 64'],
    ],
  },
  demos: [
    {
      id: 'java-lru-hashmap-demo',
      label: 'Java: LRU Cache với LinkedHashMap & HashMap.newHashMap',
      language: 'java',
      code: `import java.util.*;

public class LruDemo {
    public static <K, V> Map<K, V> createLru(int maxEntries) {
        return new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
                return size() > maxEntries;
            }
        };
    }

    public static void main(String[] args) {
        var lru = createLru(2);
        lru.put("a", 1); lru.put("b", 2);
        lru.get("a"); // "a" mới dùng -> "b" thành cũ nhất
        lru.put("c", 3);
        System.out.println(lru.keySet()); // [a, c]
    }
}`,
    },
    {
      id: 'js-hashmap-treeify-sim',
      label: 'JS: Mô phỏng HashMap Treeify Threshold',
      language: 'javascript',
      code: `function checkBucketMode(binCount, tableCap) {
  if (binCount < 8) return 'LINKED_LIST';
  if (tableCap < 64) return 'RESIZE_TABLE_FIRST';
  return 'RED_BLACK_TREE';
}
console.log('bin=5, cap=16:', checkBucketMode(5, 16));
console.log('bin=8, cap=32:', checkBucketMode(8, 32));
console.log('bin=8, cap=64:', checkBucketMode(8, 64));`,
    },
  ],
  interactive: {
    title: '🪣 Máy tính HashMap Capacity & Threshold',
    description: 'Nhập số lượng entries dự kiến và loadFactor để tính initialCapacity lũy thừa 2 tối ưu.',
    inputLabel: 'Tham số (entries=...,loadFactor=...)',
    inputPlaceholder: 'entries=1000,loadFactor=0.75',
    run: (input) => {
      const m = Object.fromEntries(
        String(input).split(',').map((p) => p.trim().split('=')).filter((a) => a.length === 2)
      );
      const entries = Math.max(1, Number(m.entries) || 1000);
      const lf = Math.min(0.95, Math.max(0.5, Number(m.loadFactor) || 0.75));
      const raw = Math.ceil(entries / lf);
      let cap = 16;
      while (cap < raw) cap *= 2;
      const threshold = Math.floor(cap * lf);
      return `Để chứa ${entries} entries (loadFactor=${lf}): cần initialCapacity = ${cap} (threshold = ${threshold}) -> tránh resize!`;
    },
  },
  codingChallenges: [
    {
      id: 'hashmap-lru-evictor',
      title: 'Implement LRU Cache Eviction Logic',
      task: 'Viết hàm simulateLru(ops, capacity) nhận mảng thao tác `["PUT:k:v", "GET:k"]` và trả về mảng các key còn lại trong cache theo thứ tự từ cũ nhất đến mới nhất (LRU -> MRU).',
      fnName: 'simulateLru',
      starterCode: `function simulateLru(ops, capacity) {
  // TODO: mô phỏng LinkedHashMap accessOrder=true
  return [];
}`,
      solution: `function simulateLru(ops, capacity) {
  const map = new Map();
  for (const op of ops) {
    const [cmd, k, v] = op.split(':');
    if (cmd === 'GET') {
      if (map.has(k)) {
        const val = map.get(k);
        map.delete(k);
        map.set(k, val);
      }
    } else if (cmd === 'PUT') {
      if (map.has(k)) map.delete(k);
      map.set(k, v);
      if (map.size > capacity) {
        const oldestKey = map.keys().next().value;
        map.delete(oldestKey);
      }
    }
  }
  return Array.from(map.keys());
}`,
      hint: 'Dùng `Map` (giữ insertion order): khi `GET` hoặc `PUT` key đã có, `delete` rồi `set` lại để đẩy lên cuối (MRU).',
      testCases: [
        {
          name: 'Evicts least recently used',
          args: [['PUT:a:1', 'PUT:b:2', 'GET:a', 'PUT:c:3'], 2],
          expected: ['a', 'c'],
        },
        {
          name: 'Updates existing key order',
          args: [['PUT:a:1', 'PUT:b:2', 'PUT:a:10', 'PUT:c:3'], 2],
          expected: ['a', 'c'],
        },
        {
          name: 'Ignores missing GET',
          args: [['PUT:a:1', 'GET:missing'], 2],
          expected: ['a'],
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class LruCacheFactory {
    public Map<String, String> create(int capacity) {
        return new HashMap<>();
    }
}`,
        solution: `import java.util.*;

public class LruCacheFactory {
    public Map<String, String> create(int capacity) {
        return new LinkedHashMap<>(16, 0.75f, true) {
            @Override
            protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
                return size() > capacity;
            }
        };
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'LinkedHashMap', label: 'Dùng LinkedHashMap với accessOrder = true' },
            { pattern: 'removeEldestEntry', label: 'Override removeEldestEntry để evict' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldEvictOldestEntry() {
    var lru = new LruCacheFactory().create(2);
    lru.put("a", "1"); lru.put("b", "2"); lru.get("a"); lru.put("c", "3");
    assertFalse(lru.containsKey("b"));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '🔑',
      title: 'Key của HashMap phải là Immutable',
      body: 'Nếu dùng object có thể thay đổi hashCode() làm key, bạn sẽ không bao giờ tìm lại được entry sau khi sửa field.',
    },
    {
      type: 'info',
      icon: '🔗',
      title: 'Liên kết Concurrency',
      body: 'Xem thêm bài Java Concurrency & JMM trong track Backend để nắm sâu LongAdder, StampedLock và ThreadPoolExecutor.',
    },
  ],
  quiz: [
    {
      q: 'Trong Java 8+, `HashMap` chuyển một bucket từ LinkedList sang Red-Black Tree khi nào?',
      options: [
        'Ngay khi có 2 phần tử trùng hash',
        'Khi số phần tử trong bucket >= 8 VÀ kích thước bảng `table.length >= 64`',
        'Khi `loadFactor > 0.5`',
        'Chỉ khi dùng `TreeMap`',
      ],
      answer: 1,
      explain:
        'Nếu `table.length < 64`, `HashMap` ưu tiên `resize()` thay vì treeify.',
    },
    {
      q: '`ConcurrentHashMap` trong Java 8+ khóa dữ liệu khi ghi bằng cơ chế nào?',
      options: [
        'Khóa toàn bộ Map bằng 1 lock duy nhất',
        'Dùng CAS khi bucket trống và khóa `synchronized` trên node đầu tiên của bucket khi có collision',
        'Dùng `ReadWriteLock` cho mỗi key',
        'Không cần đồng bộ hóa',
      ],
      answer: 1,
      explain:
        'Việc khóa ở mức từng bucket node giúp độ đồng thời rất cao.',
    },
    {
      q: 'Cấu trúc nào được khuyến nghị thay thế `java.util.Stack` và `LinkedList` khi cài đặt Stack/Queue trong Java?',
      options: [
        'Vector',
        'ArrayDeque',
        'CopyOnWriteArrayList',
        'TreeSet',
      ],
      answer: 1,
      explain:
        '`ArrayDeque` không có overhead `synchronized` như `Stack` và thân thiện CPU cache hơn `LinkedList`.',
    },
    {
      q: 'Vì sao `ConcurrentHashMap` KHÔNG cho phép `null` key và `null` value?',
      options: [
        'Vì JVM không cho phép',
        'Để tránh nhập nhằng giữa "key không tồn tại" và "giá trị là null" trong môi trường đa luồng (khi `containsKey` và `get` không atomic)',
        'Vì tốn RAM',
        'Vì `hashCode()` của null bằng 1',
      ],
      answer: 1,
      explain:
        'Trong môi trường concurrent, giữa lúc gọi `containsKey` và `get` có thể có thread khác xóa key.',
    },
    {
      q: 'Collection nào phù hợp nhất để lưu danh sách Event Listeners (đọc 99.9%, thêm/xóa cực hiếm) mà không muốn `ConcurrentModificationException`?',
      options: [
        'ArrayList',
        'CopyOnWriteArrayList',
        'LinkedList',
        'PriorityQueue',
      ],
      answer: 1,
      explain:
        '`CopyOnWriteArrayList` tạo bản sao mới khi ghi, nên các luồng đọc duyệt snapshot an toàn không cần lock.',
    },
  ],
};
