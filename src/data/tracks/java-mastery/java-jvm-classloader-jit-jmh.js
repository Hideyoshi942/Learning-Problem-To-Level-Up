export default {
  slug: 'java-jvm-classloader-jit-jmh',
  order: 5,
  title: 'JVM Internals: ClassLoader Delegation, JIT C1/C2, Escape Analysis, References & JMH',
  emoji: '⚙️',
  description:
    'Đi sâu vào bộ máy JVM: ClassLoader Parent Delegation, ClassNotFoundException vs NoClassDefFoundError, JIT Tiered Compilation (Interpreter -> C1 -> C2), Escape Analysis & Stack Allocation, Reference Types (Weak/Soft/Phantom/Cleaner) và JMH Microbenchmarking.',
  project: {
    name: 'JMH-Verified Zero-Escape Hot Path & Weak Cache',
    desc: 'Viết benchmark JMH đúng chuẩn (Warmup + Blackhole) và hiểu cách JIT Escape Analysis loại bỏ cấp phát Heap.',
  },
  problems: [
    {
      icon: '💥',
      title: 'Benchmark bằng `System.nanoTime()` trong vòng `for` cho kết quả sai lệch 100x',
      desc: 'Chưa qua JIT warmup và bị JIT Dead Code Elimination xóa mất phép tính vì kết quả không được `Blackhole.consume()`.',
    },
    {
      icon: '🧩',
      title: 'Nhầm lẫn `ClassNotFoundException` và `NoClassDefFoundError`',
      desc: 'Không phân biệt được lỗi nạp class động qua tên (`Class.forName`) với lỗi class có lúc compile nhưng thiếu JAR/lỗi static init lúc runtime.',
    },
    {
      icon: '🧠',
      title: 'ClassLoader Memory Leak khi redeploy hoặc tạo Dynamic Proxy quá nhiều',
      desc: 'ThreadLocal hoặc static registry giữ tham chiếu tới class do custom ClassLoader nạp khiến Metaspace không bao giờ được giải phóng.',
    },
  ],
  concepts: [
    {
      name: 'ClassLoader & Parent Delegation Model',
      icon: '🏛️',
      explain:
        'JVM có 3 ClassLoader chuẩn: **Bootstrap** (`java.base`), **Platform** (`java.sql`), **Application** (classpath). Theo **Parent Delegation**, khi nạp class, ClassLoader con luôn ủy quyền lên cha trước để tránh giả mạo `java.lang.String`.',
      tip: 'Tomcats/OSGi có thể đảo ngược delegation cho web app, nhưng mặc định JVM luôn đi từ trên xuống.',
      example: `// Bootstrap -> Platform -> Application ClassLoader`,
    },
    {
      name: 'ClassNotFoundException vs NoClassDefFoundError',
      icon: '🚨',
      explain:
        '`ClassNotFoundException` (Checked) xảy ra khi gọi `Class.forName("...")` nhưng không tìm thấy class. `NoClassDefFoundError` (Error) xảy ra khi class có mặt lúc biên dịch nhưng biến mất lúc chạy, hoặc `static {}` initializer ném lỗi ở lần nạp đầu tiên.',
      tip: 'Gặp `NoClassDefFoundError`, hãy kiểm tra lỗi `ExceptionInInitializerError` ngay phía trước trong log.',
      example: `// Class.forName("com.missing.Driver") -> ClassNotFoundException`,
    },
    {
      name: 'JIT Tiered Compilation (Interpreter -> C1 -> C2)',
      icon: '🔥',
      explain:
        'JVM ban đầu chạy bytecode bằng **Interpreter** và thu thập profiling. Method nóng (hot method) được **C1** biên dịch nhanh, rồi **C2** tối ưu sâu (Method Inlining, Loop Unrolling). Nếu giả định profiling sai, JIT thực hiện **Deoptimization** quay về Interpreter.',
      tip: 'Giữ method nhỏ gọn giúp C2 dễ thực hiện **Method Inlining**.',
      example: `// -XX:+TieredCompilation (mặc định bật trên HotSpot JVM)`,
    },
    {
      name: 'Escape Analysis & Scalar Replacement',
      icon: '💨',
      explain:
        'Nếu JIT C2 chứng minh một object mới tạo **không thoát (escape)** ra khỏi method hoặc thread, nó thực hiện **Scalar Replacement** (tách các field thành biến local trên Stack/Register thay vì cấp phát trên Heap) và **Lock Elision** (bỏ `synchronized` vô ích).',
      tip: 'Tạo DTO/Iterator ngắn hạn trong hot-path thường miễn phí nhờ Escape Analysis.',
      example: `record Point(int x, int y) {} // Có thể được scalar-replaced trên Stack`,
    },
    {
      name: 'Reference Types & Cleaner (thay finalize)',
      icon: '🧹',
      explain:
        '**Strong** (không bao giờ bị GC). **SoftReference** (chỉ thu hồi khi sắp OOM). **WeakReference** (thu hồi ngay ở kỳ GC tiếp theo — dùng trong `WeakHashMap`). **PhantomReference** + `java.lang.ref.Cleaner` thay thế `finalize()` (đã deprecated) để dọn tài nguyên native.',
      tip: 'Không bao giờ dùng `finalize()` vì làm chậm GC và có thể hồi sinh object.',
      example: `private static final Cleaner CLEANER = Cleaner.create();`,
    },
    {
      name: 'JMH Microbenchmarking (Warmup & Blackhole)',
      icon: '⏱️',
      explain:
        'Đo hiệu năng Java chính xác bắt buộc dùng **JMH** (`@Warmup`, `@Measurement`, `@Fork`, `Blackhole.consume(res)`). Không có `Blackhole` hoặc `return`, JIT sẽ xóa sạch code benchmark (Dead Code Elimination).',
      tip: 'Luôn chạy JMH trên máy rảnh và có ít nhất 3–5 warmup iterations.',
      example: `@Benchmark public void test(Blackhole bh) { bh.consume(compute()); }`,
    },
  ],
  diagram: {
    title: 'JVM JIT Tiered Compilation & Escape Analysis',
    caption: 'Bytecode -> Interpreter -> C1 -> C2 (Inlining + Escape Analysis) -> Native Code',
    nodes: [
      { id: 'int', label: 'Interpreter (Tier 0)', desc: 'Chạy ngay + thu thập profile', layer: 'l1' },
      { id: 'c1', label: 'C1 Compiler (Tier 1-3)', desc: 'Biên dịch nhanh', layer: 'l2' },
      { id: 'c2', label: 'C2 Compiler (Tier 4)', desc: 'Inlining + Escape Analysis', layer: 'l3' },
      { id: 'deopt', label: 'Deoptimization', desc: 'Quay về Interpreter nếu giả định sai', layer: 'l4' },
    ],
    flows: [
      ['int', 'c1', 'Hot method'],
      ['c1', 'c2', 'Very hot method'],
      ['c2', 'deopt', 'Uncommon trap'],
    ],
  },
  demos: [
    {
      id: 'java-jmh-cleaner-demo',
      label: 'Java: JMH Benchmark & Cleaner thay finalize()',
      language: 'java',
      code: `import java.lang.ref.Cleaner;

public class NativeResource implements AutoCloseable {
    private static final Cleaner CLEANER = Cleaner.create();
    private final Cleaner.Cleanable cleanable;

    public NativeResource() {
        this.cleanable = CLEANER.register(this, () -> System.out.println("Native freed"));
    }

    @Override
    public void close() {
        cleanable.clean();
    }
}`,
    },
    {
      id: 'js-jit-tier-sim',
      label: 'JS: Mô phỏng JIT Tiered Compilation & Escape Analysis',
      language: 'javascript',
      code: `function jitTier(invocations, escapesMethod) {
  const tier = invocations < 1500 ? 'INTERPRETER' : invocations < 10000 ? 'C1' : 'C2';
  const alloc = tier === 'C2' && !escapesMethod ? 'STACK_SCALAR_REPLACED' : 'HEAP';
  return { tier, alloc };
}
console.log(JSON.stringify(jitTier(500, false)));
console.log(JSON.stringify(jitTier(15000, false)));`,
    },
  ],
  interactive: {
    title: '🔥 Máy tính JIT Tiered Compilation & Escape Analysis',
    description: 'Nhập số lần gọi method và việc object có thoát khỏi method không để xem tầng JIT và nơi cấp phát.',
    inputLabel: 'Tham số (calls=...,escapes=...)',
    inputPlaceholder: 'calls=12000,escapes=false',
    run: (input) => {
      const m = Object.fromEntries(
        String(input).split(',').map((p) => p.trim().split('=')).filter((a) => a.length === 2)
      );
      const calls = Math.max(0, Number(m.calls) || 12000);
      const escapes = String(m.escapes) === 'true';
      const tier = calls < 1500 ? 'Tier 0 (Interpreter)' : calls < 10000 ? 'Tier 1-3 (C1)' : 'Tier 4 (C2)';
      const alloc = calls >= 10000 && !escapes ? 'Stack / Scalar Replacement (0 Heap GC!)' : 'Heap Allocation';
      return `${calls} calls, escapes=${escapes} -> ${tier} | Allocation: ${alloc}`;
    },
  },
  codingChallenges: [
    {
      id: 'classloader-parent-delegation',
      title: 'Simulate ClassLoader Parent Delegation',
      task: 'Viết hàm resolveClass(className, bootstrapSet, platformSet, appSet) mô phỏng Parent Delegation: kiểm tra lần lượt `bootstrapSet` -> `platformSet` -> `appSet`. Trả về `"BOOTSTRAP"|"PLATFORM"|"APP"|"ClassNotFoundException"`.',
      fnName: 'resolveClass',
      starterCode: `function resolveClass(className, bootstrapSet, platformSet, appSet) {
  // TODO: tìm từ trên xuống (Bootstrap -> Platform -> App)
  return 'ClassNotFoundException';
}`,
      solution: `function resolveClass(className, bootstrapSet, platformSet, appSet) {
  if (bootstrapSet.has(className)) return 'BOOTSTRAP';
  if (platformSet.has(className)) return 'PLATFORM';
  if (appSet.has(className)) return 'APP';
  return 'ClassNotFoundException';
}`,
      hint: 'Kiểm tra `bootstrapSet.has(className)` trước tiên.',
      testCases: [
        {
          name: 'Bootstrap wins even if app also has class',
          run: `resolveClass('java.lang.String', new Set(['java.lang.String']), new Set(), new Set(['java.lang.String']))`,
          expected: 'BOOTSTRAP',
        },
        {
          name: 'App resolves custom class',
          run: `resolveClass('com.app.Order', new Set(), new Set(), new Set(['com.app.Order']))`,
          expected: 'APP',
        },
        {
          name: 'Missing class throws',
          run: `resolveClass('com.missing.X', new Set(), new Set(), new Set())`,
          expected: 'ClassNotFoundException',
        },
      ],
      java: {
        starterCode: `import java.util.Set;

public class ParentDelegation {
    public String resolve(String name, Set<String> boot, Set<String> plat, Set<String> app) {
        return "ClassNotFoundException";
    }
}`,
        solution: `import java.util.Set;

public class ParentDelegation {
    public String resolve(String name, Set<String> boot, Set<String> plat, Set<String> app) {
        if (boot.contains(name)) return "BOOTSTRAP";
        if (plat.contains(name)) return "PLATFORM";
        if (app.contains(name)) return "APP";
        return "ClassNotFoundException";
    }
}`,
        checks: {
          mustContain: [
            { pattern: '"BOOTSTRAP"', label: 'Ưu tiên Bootstrap ClassLoader trước tiên' },
            { pattern: '"PLATFORM"', label: 'Kiểm tra Platform ClassLoader tiếp theo' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldDelegateToBootstrapFirst() {
    var pd = new ParentDelegation();
    assertEquals("BOOTSTRAP", pd.resolve("java.lang.String", Set.of("java.lang.String"), Set.of(), Set.of("java.lang.String")));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '⏱️',
      title: 'Luôn dùng JMH cho Microbenchmark',
      body: 'Đừng bao giờ tin kết quả đo hiệu năng bằng vòng lặp for + System.nanoTime() vì JIT Warmup và Dead Code Elimination.',
    },
    {
      type: 'success',
      icon: '🔗',
      title: 'Liên kết JVM/GC & Profiling',
      body: 'Xem thêm bài JVM, GC & Virtual Threads (Backend) và Performance Testing & JFR Profiling (SWE) để nắm trọn bộ JVM.',
    },
  ],
  quiz: [
    {
      q: 'Mục đích chính của mô hình Parent Delegation trong Java ClassLoader là gì?',
      options: [
        'Tăng tốc độ đọc ổ cứng',
        'Bảo vệ các class cốt lõi (như `java.lang.String`) không bị ghi đè/giả mạo bởi code ứng dụng',
        'Giảm kích thước file JAR',
        'Bắt buộc dùng Maven',
      ],
      answer: 1,
      explain:
        'ClassLoader con luôn hỏi cha trước, đảm bảo `java.lang.String` luôn do Bootstrap ClassLoader nạp.',
    },
    {
      q: 'Sự khác biệt giữa `ClassNotFoundException` và `NoClassDefFoundError` là gì?',
      options: [
        'Cả hai giống hệt nhau',
        '`ClassNotFoundException` xảy ra khi nạp động (`Class.forName`); `NoClassDefFoundError` xảy ra khi class có lúc compile nhưng thiếu lúc chạy hoặc lỗi `static {}`',
        '`NoClassDefFoundError` là Checked Exception',
        '`ClassNotFoundException` chỉ xảy ra ở Java 8',
      ],
      answer: 1,
      explain:
        '`NoClassDefFoundError` thường do thiếu dependency lúc runtime hoặc `ExceptionInInitializerError` trước đó.',
    },
    {
      q: 'JIT Escape Analysis giúp tối ưu bộ nhớ bằng cách nào?',
      options: [
        'Tăng `-Xmx` tự động',
        'Chuyển object không thoát khỏi method sang cấp phát trên Stack / Scalar Replacement, tránh tạo rác Heap',
        'Tắt Garbage Collector',
        'Nén Heap bằng ZGC',
      ],
      answer: 1,
      explain:
        'Scalar Replacement tách các field của object thành biến local trên Stack/Register.',
    },
    {
      q: 'Trong JMH Microbenchmark, `Blackhole.consume(value)` dùng để làm gì?',
      options: [
        'Xóa bộ nhớ Heap',
        'Ngăn JIT Compiler thực hiện Dead Code Elimination (xóa bỏ phép tính vì thấy kết quả không được dùng)',
        'Tăng số lượng CPU core',
        'Tắt C2 Compiler',
      ],
      answer: 1,
      explain:
        'Nếu kết quả không được trả về hoặc đưa vào `Blackhole`, JIT có thể bỏ qua toàn bộ phép tính.',
    },
    {
      q: 'Cơ chế nào được dùng từ Java 9+ để thay thế `Object.finalize()` khi dọn dẹp tài nguyên native?',
      options: [
        'System.gc()',
        'java.lang.ref.Cleaner',
        'Thread.stop()',
        'Runtime.halt()',
      ],
      answer: 1,
      explain:
        '`Cleaner` dùng `PhantomReference` an toàn và không làm chậm GC như `finalize()`.',
    },
  ],
};
