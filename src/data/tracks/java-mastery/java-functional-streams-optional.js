export default {
  slug: 'java-functional-streams-optional',
  order: 3,
  title: 'Functional Java: Lambdas (invokedynamic), Stream API, Collectors & Optional Traps',
  emoji: '🌊',
  description:
    'Làm chủ lập trình hàm trong Java: Functional Interfaces & invokedynamic, Effectively Final, Stream Lazy Evaluation, map vs flatMap vs mapMulti, Collectors (toMap/groupingBy/teeing), bẫy Parallel Stream và Optional.orElse vs orElseGet.',
  project: {
    name: 'Zero-Allocation Stream Pipeline & Safe Optional Service',
    desc: 'Tối ưu pipeline tổng hợp dữ liệu bằng Collectors.groupingBy/teeing và sửa các bẫy Optional.orElse eager evaluation.',
  },
  problems: [
    {
      icon: '💣',
      title: '`Optional.orElse(createDefault())` luôn chạy hàm tốn kém kể cả khi giá trị KHÔNG null',
      desc: 'Gọi `opt.orElse(dbRepo.insertDefault())` khiến DB bị insert nhầm mỗi lần đọc vì tham số trong `orElse()` được đánh giá eager trước khi kiểm tra `Optional`.',
    },
    {
      icon: '💥',
      title: '`Collectors.toMap(k, v)` ném `IllegalStateException: Duplicate key` trên production',
      desc: 'Quên truyền merge function `(a, b) -> a` vào `Collectors.toMap()` khiến toàn bộ request sập khi dữ liệu có 2 bản ghi trùng key.',
    },
    {
      icon: '🐢',
      title: 'Dùng `parallelStream()` gọi REST/DB làm nghẽn toàn bộ `ForkJoinPool.commonPool()`',
      desc: 'Parallel Stream dùng chung `commonPool` (= CPU cores - 1) cho toàn bộ JVM; đưa blocking I/O vào sẽ làm starvation các tác vụ khác.',
    },
  ],
  concepts: [
    {
      name: 'Lambda, Method Reference & invokedynamic',
      icon: '⚡',
      explain:
        'Khác với Anonymous Class (tạo file `.class` riêng và luôn cấp phát instance mới), Lambda dùng bytecode `invokedynamic` (`LambdaMetafactory`) chỉ tạo đối tượng khi cần và tái sử dụng instance nếu không capture biến ngoài.',
      tip: 'Ưu tiên Method Reference (`Order::id`) khi chỉ gọi lại 1 method có sẵn.',
      example: `Function<Order, Long> getId = Order::id;`,
    },
    {
      name: 'Effectively Final & Capture Semantics',
      icon: '🔒',
      explain:
        'Biến local dùng bên trong Lambda phải là `final` hoặc *effectively final* (không bị gán lại giá trị) vì biến local nằm trên Stack của thread hiện tại và có thể biến mất trước khi Lambda chạy.',
      tip: 'Không dùng `int[] sum = {0}` để mutate trong `forEach`; hãy dùng `.mapToInt(...).sum()`.',
      example: `int total = orders.stream().mapToInt(Order::qty).sum();`,
    },
    {
      name: 'Stream Lazy Evaluation & Short-Circuiting',
      icon: '🦥',
      explain:
        'Intermediate operations (`filter`, `map`, `limit`) là **lazy**: không chạy gì cho đến khi gặp terminal operation (`toList`, `findFirst`, `count`). Nhờ vertical execution + short-circuiting (`findFirst`, `anyMatch`), Stream dừng ngay khi tìm thấy phần tử đầu tiên.',
      tip: 'Đặt `filter` trước `map` để giảm số phần tử phải biến đổi.',
      example: `orders.stream().filter(Order::isPaid).findFirst();`,
    },
    {
      name: 'map vs flatMap vs mapMulti & Collectors',
      icon: '🔧',
      explain:
        '`flatMap` trải phẳng `Stream<Stream<T>>` thành `Stream<T>`. Java 16+ thêm `mapMulti` tránh tạo nhiều Stream nhỏ khi 1 phần tử sinh 0..N phần tử. `Collectors.toMap(k, v, (a, b) -> a)` chống duplicate key; `Collectors.teeing` gộp 2 collector cùng lúc.',
      tip: 'Dùng `.toList()` (Java 16+) cho danh sách bất biến gọn hơn `.collect(Collectors.toList())`.',
      example: `Map<String, BigDecimal> bySku = items.stream()
  .collect(Collectors.toMap(Item::sku, Item::price, BigDecimal::add));`,
    },
    {
      name: 'Bẫy Parallel Stream & ForkJoinPool.commonPool',
      icon: '⚠️',
      explain:
        '`parallelStream()` chia nhỏ dữ liệu trên `ForkJoinPool.commonPool()`. Tuyệt đối không dùng cho tác vụ I/O blocking (DB/HTTP), không dùng với `LinkedList` (khó tách spliterator), và không mutate collection ngoài.',
      tip: 'Chỉ cân nhắc `parallelStream()` cho tác vụ CPU-bound thuần túy trên >= 100.000 phần tử trong `ArrayList`/array.',
      example: `// KHÔNG: urls.parallelStream().map(this::fetchHttp).toList();`,
    },
    {
      name: 'Optional Traps: orElse vs orElseGet',
      icon: '🎁',
      explain:
        '`orElse(val)` đánh giá `val` **ngay cả khi Optional có giá trị** (eager). `orElseGet(supplier)` chỉ chạy `supplier` khi Optional rỗng (lazy). Không dùng `Optional` làm field của Entity/DTO hay tham số của method.',
      tip: 'Dùng `orElse("default")` cho hằng số; dùng `orElseGet(() -> computeExpensive())` cho lời gọi hàm/DB.',
      example: `User u = userRepo.findById(id).orElseGet(() -> createGuestUser());`,
    },
  ],
  diagram: {
    title: 'Stream Lazy Vertical Pipeline',
    caption: 'Source -> filter -> map -> findFirst (Short-circuit dừng ngay khi khớp)',
    nodes: [
      { id: 'src', label: 'Collection / Spliterator', desc: 'Nguồn dữ liệu', layer: 'l1' },
      { id: 'f', label: 'filter() [Lazy]', desc: 'Lọc từng phần tử theo chiều dọc', layer: 'l2' },
      { id: 'm', label: 'map() [Lazy]', desc: 'Biến đổi phần tử qua filter', layer: 'l3' },
      { id: 'term', label: 'findFirst() / toList()', desc: 'Terminal op kích hoạt & short-circuit', layer: 'l4' },
    ],
    flows: [
      ['src', 'f', 'Pull 1 item'],
      ['f', 'm', 'If matched'],
      ['m', 'term', 'Stop on first match'],
    ],
  },
  demos: [
    {
      id: 'java-stream-optional-demo',
      label: 'Java: Collectors.toMap Merge & Optional.orElseGet',
      language: 'java',
      code: `import java.util.*;
import java.util.stream.Collectors;

public class StreamDemo {
    record Sale(String sku, int qty) {}

    public static void main(String[] args) {
        var sales = List.of(new Sale("A", 2), new Sale("A", 3), new Sale("B", 1));
        Map<String, Integer> totals = sales.stream()
            .collect(Collectors.toMap(Sale::sku, Sale::qty, Integer::sum));
        System.out.println(totals); // {A=5, B=1}
    }
}`,
    },
    {
      id: 'js-optional-eager-sim',
      label: 'JS: Mô phỏng Optional.orElse (Eager) vs orElseGet (Lazy)',
      language: 'javascript',
      code: `let dbCalls = 0;
const expensiveFallback = () => { dbCalls++; return 'DEFAULT'; };

function orElseEager(val, fallbackVal) { return val ?? fallbackVal; }
function orElseGetLazy(val, supplier) { return val ?? supplier(); }

orElseEager('FOUND', expensiveFallback());
console.log('After orElse (eager) dbCalls =', dbCalls);
orElseGetLazy('FOUND', expensiveFallback);
console.log('After orElseGet (lazy) dbCalls =', dbCalls);`,
    },
  ],
  exercises: [
    {
      id: 'fix-optional-orelse-eager',
      title: 'Sửa bẫy Optional.orElse() gọi hàm tốn kém không cần thiết',
      task: 'Sửa hàm getConfigOrFallback để dùng lazy supplier `fallbackFn()` chỉ khi `value` là null/undefined.',
      buggyCode: `let calls = 0;
function fallbackFn() { calls++; return 'DEFAULT'; }
function orElse(val, fallback) { return val !== null ? val : fallback; }
function getConfig(val) {
  // Bug: truyền kết quả gọi hàm thay vì truyền supplier
  return orElse(val, fallbackFn());
}
getConfig('PROD');
console.log('calls=' + calls);`,
      expectedOutput: 'calls=0',
      solution: `let calls = 0;
function fallbackFn() { calls++; return 'DEFAULT'; }
function orElseGet(val, supplier) { return val !== null ? val : supplier(); }
function getConfig(val) {
  return orElseGet(val, fallbackFn);
}
getConfig('PROD');
console.log('calls=' + calls);`,
      hint: 'Truyền function reference `fallbackFn` vào `orElseGet` thay vì `fallbackFn()`.',
      java: {
        buggyCode: `import java.util.Optional;

public class ProfileLoader {
    public String loadName(Optional<String> cached) {
        // Bug: orElse luôn gọi queryDbDefault() kể cả khi cached có giá trị
        return cached.orElse(queryDbDefault());
    }
    private String queryDbDefault() { return "Guest"; }
}`,
        solution: `import java.util.Optional;

public class ProfileLoader {
    public String loadName(Optional<String> cached) {
        return cached.orElseGet(this::queryDbDefault);
    }
    private String queryDbDefault() { return "Guest"; }
}`,
        checks: {
          mustContain: [
            { pattern: 'orElseGet\\(', label: 'Dùng orElseGet() với Supplier để đánh giá lazy' },
          ],
          mustNotContain: [
            { pattern: '\\.orElse\\(queryDbDefault', label: 'Không gọi hàm trực tiếp trong orElse()' },
          ],
        },
        junitTest: `@Test
void shouldUseOrElseGet() {
    assertEquals("Alice", new ProfileLoader().loadName(Optional.of("Alice")));
}`,
      },
    },
  ],
  codingChallenges: [
    {
      id: 'stream-tomap-merge-challenge',
      title: 'Aggregate Sales by SKU (Safe toMap Merge)',
      task: 'Viết hàm aggregateSales(items) nhận mảng `{ sku, qty }` (có thể trùng `sku`) và trả về object `{ [sku]: totalQty }` cộng dồn các `sku` trùng nhau.',
      fnName: 'aggregateSales',
      starterCode: `function aggregateSales(items) {
  // TODO: cộng dồn qty theo từng sku
  return {};
}`,
      solution: `function aggregateSales(items) {
  const out = {};
  for (const it of items) {
    out[it.sku] = (out[it.sku] || 0) + it.qty;
  }
  return out;
}`,
      hint: 'Khởi tạo `out[it.sku] = (out[it.sku] || 0) + it.qty`.',
      testCases: [
        { name: 'Merges duplicate SKUs', args: [[{ sku: 'A', qty: 2 }, { sku: 'A', qty: 3 }, { sku: 'B', qty: 1 }]], expected: { A: 5, B: 1 } },
        { name: 'Empty input', args: [[]], expected: {} },
        { name: 'Single item', args: [[{ sku: 'X', qty: 7 }]], expected: { X: 7 } },
      ],
      java: {
        starterCode: `import java.util.*;
import java.util.stream.Collectors;

public class SalesAggregator {
    public record Sale(String sku, int qty) {}
    public Map<String, Integer> aggregate(List<Sale> items) {
        return Map.of();
    }
}`,
        solution: `import java.util.*;
import java.util.stream.Collectors;

public class SalesAggregator {
    public record Sale(String sku, int qty) {}
    public Map<String, Integer> aggregate(List<Sale> items) {
        return items.stream()
            .collect(Collectors.toMap(Sale::sku, Sale::qty, Integer::sum));
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Collectors\\.toMap', label: 'Dùng Collectors.toMap với merge function' },
            { pattern: 'Integer::sum', label: 'Cộng dồn khi trùng key bằng Integer::sum' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldMergeDuplicateKeys() {
    var agg = new SalesAggregator();
    var res = agg.aggregate(List.of(new SalesAggregator.Sale("A", 2), new SalesAggregator.Sale("A", 3)));
    assertEquals(5, res.get("A"));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '💣',
      title: 'orElse() vs orElseGet()',
      body: 'Chỉ dùng orElse(constant) cho hằng số/biến có sẵn; mọi lời gọi hàm hoặc query DB phải dùng orElseGet(() -> ...).',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh Parallel Stream cho I/O',
      body: 'Parallel Stream dùng chung ForkJoinPool.commonPool(). Với HTTP/DB I/O, hãy dùng Virtual Threads hoặc custom Executor.',
    },
  ],
  quiz: [
    {
      q: 'Sự khác biệt quan trọng nhất giữa `Optional.orElse(fn())` và `Optional.orElseGet(() -> fn())` là gì?',
      options: [
        'Không có sự khác biệt',
        '`orElse(fn())` luôn gọi `fn()` ngay cả khi Optional có giá trị; `orElseGet()` chỉ gọi khi Optional rỗng',
        '`orElseGet()` trả về null',
        '`orElse()` chạy bất đồng bộ',
      ],
      answer: 1,
      explain:
        'Tham số của `orElse()` được evaluate trước khi truyền vào hàm.',
    },
    {
      q: 'Lỗi gì xảy ra nếu dùng `Collectors.toMap(Item::sku, Item::price)` khi danh sách có 2 `Item` trùng `sku`?',
      options: [
        'Tự động ghi đè giá trị cũ',
        'Ném `IllegalStateException: Duplicate key`',
        'Bỏ qua phần tử thứ 2',
        'Trả về Map rỗng',
      ],
      answer: 1,
      explain:
        'Phải truyền thêm merge function thứ 3 như `(a, b) -> a` hoặc `BigDecimal::add`.',
    },
    {
      q: 'Vì sao Lambda trong Java gọn và nhẹ hơn Anonymous Inner Class?',
      options: [
        'Vì Lambda không chạy trên JVM',
        'Vì Lambda dùng `invokedynamic` (`LambdaMetafactory`), không sinh file `.class` riêng và có thể tái sử dụng instance',
        'Vì Lambda không có kiểu trả về',
        'Vì Lambda bỏ qua type checking',
      ],
      answer: 1,
      explain:
        '`invokedynamic` trì hoãn việc liên kết sang runtime và tối ưu cấp phát bộ nhớ.',
    },
    {
      q: 'Điều gì xảy ra khi đặt `filter()` trước `map()` trong một Java Stream?',
      options: [
        'Chậm hơn vì chạy 2 vòng lặp riêng',
        'Nhanh hơn vì Stream chạy theo chiều dọc (vertical) và bỏ qua bước `map()` cho các phần tử không đạt `filter()`',
        'Không biên dịch được',
        'Làm mất thứ tự phần tử',
      ],
      answer: 1,
      explain:
        'Stream không tạo collection trung gian giữa `filter` và `map`.',
    },
    {
      q: 'Nơi nào KHÔNG nên sử dụng `Optional<T>` theo khuyến nghị của thiết kế Java?',
      options: [
        'Làm kiểu trả về (return type) của method tìm kiếm có thể không có kết quả',
        'Làm field của JPA Entity/DTO hoặc làm tham số (parameter) của method',
        'Kết hợp với `.map()` và `.orElseThrow()`',
        'Trong Repository `findById()`',
      ],
      answer: 1,
      explain:
        '`Optional` không `Serializable` và tạo thêm wrapper object nếu dùng làm field hoặc parameter.',
    },
  ],
};
