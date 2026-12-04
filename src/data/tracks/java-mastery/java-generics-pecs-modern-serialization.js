export default {
  slug: 'java-generics-pecs-modern-serialization',
  order: 4,
  title: 'Generics PECS, Wildcards, Serialization Security & Modern Java (17 → 21 → 25)',
  emoji: '🧬',
  description:
    'Nắm vững Generics nâng cao (Invariance, PECS ? extends vs ? super, Bridge Methods, @SafeVarargs), rủi ro RCE của Java Native Serialization và các tính năng Modern Java 17 → 21 → 25 (record, sealed, FFM/Panama, unnamed _).',
  project: {
    name: 'Type-Safe Generic Copier (PECS) & Safe JSON Contract',
    desc: 'Thiết kế API thư viện dùng Wildcards chuẩn PECS và thay thế Java Serializable bằng JSON/Protobuf an toàn.',
  },
  problems: [
    {
      icon: '🚫',
      title: 'Không thể truyền `List<Integer>` vào hàm nhận `List<Number>`',
      desc: 'Java Generics là **Invariant**: `List<Integer>` không phải subtype của `List<Number>`. Phải dùng `List<? extends Number>` để đọc.',
    },
    {
      icon: '💣',
      title: 'Lỗ hổng RCE nghiêm trọng từ `ObjectInputStream.readObject()`',
      desc: 'Deserialize dữ liệu từ mạng bằng Java Native `Serializable` cho phép attacker kích hoạt Gadget Chains thực thi mã từ xa (RCE).',
    },
    {
      icon: '⚠️',
      title: 'Heap Pollution khi dùng Generic Varargs (`T... items`)',
      desc: 'Java không cho tạo mảng `new T[]`, nên varargs generic tạo `Object[]` ngầm dễ gây `ClassCastException` nếu để lộ mảng ra ngoài.',
    },
  ],
  concepts: [
    {
      name: 'Invariance, Covariance & Contravariance',
      icon: '⚖️',
      explain:
        'Mảng trong Java là **Covariant** (`Integer[]` là subtype của `Number[]`, dễ gây `ArrayStoreException` lúc runtime). Generics là **Invariant** (`List<Integer>` KHÔNG phải `List<Number>`) để đảm bảo type-safe lúc biên dịch.',
      tip: 'Ưu tiên `List<T>` thay cho `T[]` khi thiết kế API generic.',
      example: `// List<Number> nums = new ArrayList<Integer>(); // Compile error!`,
    },
    {
      name: 'Nguyên tắc PECS (? extends vs ? super)',
      icon: '🔀',
      explain:
        '**PECS = Producer Extends, Consumer Super**. Nếu collection chỉ để **đọc ra** (Producer), dùng `? extends T`. Nếu collection chỉ để **ghi vào** (Consumer), dùng `? super T`. Ví dụ `Collections.copy(List<? super T> dest, List<? extends T> src)`.',
      tip: 'Nhớ mẹo: Get = `extends`, Put = `super`.',
      example: `public static <T> void copyAll(List<? extends T> src, List<? super T> dst) {
  for (T item : src) dst.add(item);
}`,
    },
    {
      name: 'Type Erasure, Bridge Methods & @SafeVarargs',
      icon: '🌉',
      explain:
        'Type Erasure xóa `T` thành `Object` (hoặc bound đầu tiên). Để giữ đa hình khi subclass implement `Comparable<String>`, compiler tự sinh **Bridge Method** `compareTo(Object)`. Dùng `@SafeVarargs` trên method `final`/`static` cam kết không ghi bậy vào mảng varargs.',
      tip: 'Không bao giờ trả về mảng varargs `T[]` ra ngoài hàm `@SafeVarargs`.',
      example: `@SafeVarargs public static <T> List<T> listOf(T... items) { return List.of(items); }`,
    },
    {
      name: 'Java Native Serialization RCE Risks',
      icon: '🛡️',
      explain:
        'Java `Serializable` (`ObjectInputStream`) chạy `readObject()` của các class trên classpath trước khi kiểm tra kiểu -> lỗ hổng Deserialization RCE kinh điển. Trên production, **cấm** dùng `ObjectInputStream` cho dữ liệu không tin cậy; hãy dùng JSON (Jackson), Protobuf hoặc Avro.',
      tip: 'Nếu buộc phải dùng `ObjectInputStream`, bắt buộc cấu hình `ObjectInputFilter` allowlist.',
      example: `// Ưu tiên: Jackson JSON / Protobuf thay cho java.io.Serializable`,
    },
    {
      name: 'Modern Java 17–21 (Record, Sealed, Pattern)',
      icon: '💎',
      explain:
        '`record` tạo data carrier bất biến. `sealed interface` + `permits` giới hạn các lớp con, cho phép `switch` pattern matching kiểm tra **exhaustiveness** (đủ mọi nhánh) ngay lúc biên dịch mà không cần `default`.',
      tip: 'Kết hợp `sealed interface` + `record` cho Result/Error ADT thay vì ném exception tràn lan.',
      example: `return switch (res) { case Ok(var v) -> v; case Err(var e) -> throw e; };`,
    },
    {
      name: 'Modern Java 21–25 (FFM/Panama & Unnamed _)',
      icon: '🚀',
      explain:
        'Java 22+ ổn định **Unnamed Variables (`_`)** cho biến không dùng (như `catch (Exception _)`), và **Foreign Function & Memory API (FFM / Project Panama)** thay thế JNI truyền thống để gọi thư viện C/C++ và quản lý off-heap memory an toàn, không crash JVM.',
      tip: 'Dùng FFM `Arena` + `MemorySegment` thay JNI cho tác vụ native/AI inference hiệu năng cao.',
      example: `try (Arena arena = Arena.ofConfined()) { MemorySegment seg = arena.allocate(1024); }`,
    },
  ],
  diagram: {
    title: 'PECS: Producer Extends, Consumer Super',
    caption: 'src (? extends T) -> đọc T -> ghi vào dst (? super T)',
    nodes: [
      { id: 'src', label: 'List<? extends T> src', desc: 'Producer: chỉ đọc ra T', layer: 'l1' },
      { id: 'op', label: 'copyAll(src, dst)', desc: 'Xử lý an toàn kiểu lúc compile', layer: 'l2' },
      { id: 'dst', label: 'List<? super T> dst', desc: 'Consumer: chỉ ghi vào T', layer: 'l3' },
    ],
    flows: [
      ['src', 'op', 'Read T'],
      ['op', 'dst', 'Write T'],
    ],
  },
  demos: [
    {
      id: 'java-pecs-demo',
      label: 'Java: PECS copyAll & Sealed Switch Exhaustiveness',
      language: 'java',
      code: `import java.util.*;

public class PecsDemo {
    public static <T> void copyAll(List<? extends T> src, List<? super T> dst) {
        for (T item : src) dst.add(item);
    }

    public static void main(String[] args) {
        List<Integer> ints = List.of(1, 2, 3);
        List<Number> nums = new ArrayList<>();
        copyAll(ints, nums);
        System.out.println(nums);
    }
}`,
    },
    {
      id: 'js-pecs-sim',
      label: 'JS: Mô phỏng Producer Read & Consumer Write',
      language: 'javascript',
      code: `function copyAll(src, dst, filterFn) {
  for (const item of src) {
    if (filterFn(item)) dst.push(item);
  }
  return dst;
}
console.log(JSON.stringify(copyAll([1, 2, 3, 4], [0], (x) => x % 2 === 0)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'generics-pecs-copy',
      title: 'PECS Generic Filter & Copy',
      task: 'Viết hàm copyMatching(src, dst, predicate) duyệt `src`, đẩy các phần tử thỏa mãn `predicate(item)` vào `dst`, và trả về `dst`.',
      fnName: 'copyMatching',
      starterCode: `function copyMatching(src, dst, predicate) {
  // TODO: đọc từ src (Producer) và ghi vào dst (Consumer)
  return dst;
}`,
      solution: `function copyMatching(src, dst, predicate) {
  for (const item of src) {
    if (predicate(item)) dst.push(item);
  }
  return dst;
}`,
      hint: 'Duyệt `src`, kiểm tra `predicate(item)` và `dst.push(item)`.',
      testCases: [
        { name: 'Copies matching items into dst', run: `copyMatching([1, 2, 3, 4], [10], (x) => x > 2)`, expected: [10, 3, 4] },
        { name: 'Empty src leaves dst unchanged', run: `copyMatching([], [5], () => true)`, expected: [5] },
        { name: 'None match', run: `copyMatching([1, 2], [], () => false)`, expected: [] },
      ],
      java: {
        starterCode: `import java.util.*;
import java.util.function.Predicate;

public class PecsCopier {
    public <T> void copyMatching(List<T> src, List<T> dst, Predicate<T> pred) {
        // TODO: dùng PECS wildcards ? extends T và ? super T
    }
}`,
        solution: `import java.util.*;
import java.util.function.Predicate;

public class PecsCopier {
    public <T> void copyMatching(List<? extends T> src, List<? super T> dst, Predicate<? super T> pred) {
        for (T item : src) {
            if (pred.test(item)) dst.add(item);
        }
    }
}`,
        checks: {
          mustContain: [
            { pattern: '\\? extends T', label: 'Dùng ? extends T cho Producer src' },
            { pattern: '\\? super T', label: 'Dùng ? super T cho Consumer dst' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldCopyIntegersIntoNumberList() {
    List<Number> dst = new ArrayList<>();
    new PecsCopier().copyMatching(List.of(1, 2, 3), dst, n -> n > 1);
    assertEquals(List.of(2, 3), dst);
}`,
      },
    },
  ],
  templates: [
    {
      id: 'java-pecs-serialization-checklist',
      title: 'Template: Generics PECS & Serialization Security Checklist',
      filename: 'java-pecs-security.md',
      content: `# PECS & Serialization Checklist
1. Producer (chỉ đọc): List<? extends T> | Consumer (chỉ ghi): List<? super T>.
2. Không dùng java.io.Serializable / ObjectInputStream cho payload từ mạng (dùng JSON/Protobuf).
3. Dùng sealed interface + record cho Domain Result ADT để switch kiểm tra đủ nhánh lúc compile.`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🔀',
      title: 'Mẹo nhớ PECS',
      body: 'Producer Extends (lấy dữ liệu ra), Consumer Super (đưa dữ liệu vào).',
    },
    {
      type: 'danger',
      icon: '🛡️',
      title: 'Tránh Java Native Serialization',
      body: 'ObjectInputStream.readObject() trên dữ liệu không tin cậy là nguyên nhân của nhiều lỗ hổng RCE nghiêm trọng.',
    },
  ],
  quiz: [
    {
      q: 'Theo nguyên tắc PECS, tham số `src` (chỉ đọc) và `dst` (chỉ ghi) trong `copy(src, dst)` nên khai báo thế nào?',
      options: [
        'List<T> src, List<T> dst',
        'List<? extends T> src, List<? super T> dst',
        'List<? super T> src, List<? extends T> dst',
        'List<Object> src, List<Object> dst',
      ],
      answer: 1,
      explain:
        'Producer Extends (`? extends T`), Consumer Super (`? super T`).',
    },
    {
      q: 'Vì sao `List<Integer>` KHÔNG phải là subtype của `List<Number>` trong Java?',
      options: [
        'Vì Integer không kế thừa Number',
        'Vì Java Generics là Invariant để ngăn việc nhét `Double` vào `List<Integer>` thông qua `List<Number>`',
        'Vì Type Erasure xóa mất List',
        'Vì List là interface',
      ],
      answer: 1,
      explain:
        'Invariance bảo vệ type-safety ngay lúc biên dịch.',
    },
    {
      q: 'Vì sao không nên dùng `ObjectInputStream.readObject()` để đọc dữ liệu từ client gửi lên?',
      options: [
        'Vì nó chậm hơn XML',
        'Vì kẻ tấn công có thể gửi Gadget Chain gây Remote Code Execution (RCE) ngay trong quá trình deserialize',
        'Vì không hỗ trợ String',
        'Vì chỉ chạy trên Windows',
      ],
      answer: 1,
      explain:
        'Java Native Serialization thực thi logic `readObject()` của các class trên classpath trước khi kiểm tra kiểu.',
    },
    {
      q: 'API nào từ Java 22+ thay thế JNI để gọi thư viện C/C++ và quản lý off-heap memory an toàn?',
      options: [
        'RMI',
        'Foreign Function & Memory API (FFM / Project Panama)',
        'Applet API',
        'CORBA',
      ],
      answer: 1,
      explain:
        'FFM API (`Arena`, `MemorySegment`, `Linker`) an toàn và nhanh hơn JNI truyền thống.',
    },
    {
      q: 'Lợi ích của `sealed interface` khi kết hợp với `switch` pattern matching trong Java 21 là gì?',
      options: [
        'Tự động lưu xuống database',
        'Compiler kiểm tra đủ tất cả các nhánh (exhaustiveness) mà không cần viết `default`',
        'Tự động tạo REST API',
        'Cho phép kế thừa đa lớp',
      ],
      answer: 1,
      explain:
        'Nếu sau này thêm một implementation mới vào `permits`, compiler sẽ báo lỗi ngay ở mọi `switch` chưa xử lý.',
    },
  ],
};
