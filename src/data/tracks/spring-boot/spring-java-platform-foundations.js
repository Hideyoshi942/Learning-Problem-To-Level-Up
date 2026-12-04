export default {
  slug: 'spring-java-platform-foundations',
  order: 0,
  title: 'Java Platform cho Spring: Reflection, Dynamic Proxy, Type Erasure, ThreadLocal & Virtual Threads',
  emoji: '☕',
  description:
    'Nền tảng Java cốt lõi để hiểu tận gốc Spring: Record/Sealed/Pattern Matching, Generics & Type Erasure (ParameterizedTypeReference), Annotations & Reflection, JDK Proxy vs ByteBuddy/CGLIB, ThreadLocal vs ScopedValue và Java 21 Virtual Threads.',
  project: {
    name: 'Mini Reflection DI & Dynamic Proxy Tracer',
    desc: 'Xây dựng bộ quét annotation bằng Reflection, bọc JDK Dynamic Proxy và truyền TraceId an toàn qua ThreadLocal / ScopedValue.',
  },
  problems: [
    {
      icon: '👻',
      title: 'Type Erasure làm mất kiểu Generic List<Order> lúc runtime',
      desc: 'RestClient hoặc Jackson không biết `List.class` chứa phần tử kiểu gì nếu không dùng `ParameterizedTypeReference<List<Order>>`.',
    },
    {
      icon: '🧵',
      title: 'ThreadLocal rò rỉ dữ liệu giữa các request trong Thread Pool',
      desc: 'Lưu UserContext vào `ThreadLocal` nhưng quên gọi `remove()` ở khối `finally`, khiến request sau đọc nhầm quyền của request trước.',
    },
    {
      icon: '📌',
      title: 'Virtual Thread bị Pinning khi gọi I/O bên trong `synchronized`',
      desc: 'Code cũ dùng `synchronized` bọc quanh lời gọi JDBC/HTTP làm Virtual Thread không thể unmount khỏi Carrier Thread trên Java 21.',
    },
  ],
  concepts: [
    {
      name: 'Record, Sealed & Pattern Matching',
      icon: '💎',
      explain:
        'Java 17–21 mang lại `record` (DTO/Config bất biến, tự sinh constructor/equals/hashCode), `sealed interface/class` (khóa tập hợp subtype cho domain modeling) và Pattern Matching cho `switch` giúp code Spring gọn và an toàn hơn.',
      tip: 'Ưu tiên `record` cho Request/Response DTO, `@ConfigurationProperties` và Domain Events.',
      example: `public sealed interface PaymentResult permits Paid, Failed {}
public record Paid(String txId) implements PaymentResult {}`,
    },
    {
      name: 'Generics & Type Erasure',
      icon: '🧬',
      explain:
        'Java xóa thông tin kiểu generic khi biên dịch (Type Erasure): `List<String>` và `List<Integer>` đều thành `List` lúc runtime. Spring giải quyết bằng `ParameterizedTypeReference<T>` (tạo anonymous subclass để giữ `ParameterizedType` trong bytecode).',
      tip: 'Dùng `new ParameterizedTypeReference<List<OrderDto>>() {}` khi gọi `RestClient.body(...)`.',
      example: `List<OrderDto> orders = restClient.get().uri("/orders")
  .retrieve().body(new ParameterizedTypeReference<>() {});`,
    },
    {
      name: 'Annotations & Reflection',
      icon: '🔍',
      explain:
        'Annotation chỉ có hiệu lực lúc runtime khi gắn `@Retention(RetentionPolicy.RUNTIME)`. Spring dùng Reflection (`Class.getDeclaredFields()`, `Method.invoke()`) lúc khởi động (hoặc AOT lúc build) để quét `@Component`, `@Autowired`, `@Transactional`.',
      tip: 'Hạn chế gọi Reflection trong hot-path mỗi request; hãy cache metadata hoặc dùng Spring AOT.',
      example: `@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
public @interface AuditLog {}`,
    },
    {
      name: 'JDK Dynamic Proxy vs ByteBuddy/CGLIB',
      icon: '🎭',
      explain:
        '`java.lang.reflect.Proxy.newProxyInstance()` chỉ bọc được interface. Để bọc concrete class không có interface, Spring dùng CGLIB (hoặc ByteBuddy trong Hibernate/Mockito) để sinh subclass bytecode lúc runtime.',
      tip: 'Cả hai đều không thể chặn lời gọi `this.method()` nội bộ.',
      example: `Object proxy = Proxy.newProxyInstance(loader, new Class[]{OrderApi.class}, handler);`,
    },
    {
      name: 'ThreadLocal & ScopedValue',
      icon: '🧵',
      explain:
        'Spring gắn `Connection` (`TransactionSynchronizationManager`) và `Authentication` (`SecurityContextHolder`) vào `ThreadLocal` của luồng hiện tại. Luôn phải `ThreadLocal.remove()` trong `finally` để tránh leak trên thread pool. Từ Java 21+, `ScopedValue` thay thế `ThreadLocal` cho Virtual Threads.',
      tip: 'Với hàng triệu Virtual Threads, tránh nhét object nặng vào `ThreadLocal`.',
      example: `try { CONTEXT.set(user); return next(); } finally { CONTEXT.remove(); }`,
    },
    {
      name: 'Java 21 Virtual Threads & Pinning',
      icon: '⚡',
      explain:
        'Virtual Thread là luồng nhẹ do JVM quản lý, tự động unmount khỏi OS Carrier Thread khi gặp blocking I/O. Tuy nhiên nếu block bên trong `synchronized` (Java < 24) hoặc JNI, nó bị ghim (pinned). Hãy dùng `ReentrantLock` thay cho `synchronized`.',
      tip: 'Bật `spring.threads.virtual.enabled=true` trên Spring Boot 3.2+ cho app I/O-bound.',
      example: `// Dùng ReentrantLock thay synchronized quanh I/O để tránh pinning`,
    },
  ],
  diagram: {
    title: 'Nền tảng Java bên dưới Spring Framework',
    caption: 'Reflection + Proxy + ThreadLocal + Virtual Threads',
    nodes: [
      { id: 'ann', label: 'Annotations + Reflection', desc: 'Quét @Service, @Bean, @Transactional', layer: 'l1' },
      { id: 'px', label: 'JDK / CGLIB Proxy', desc: 'Chặn lời gọi method từ bên ngoài', layer: 'l2' },
      { id: 'tl', label: 'ThreadLocal / ScopedValue', desc: 'Giữ TX Connection & SecurityContext', layer: 'l3' },
      { id: 'vt', label: 'Virtual Threads (Java 21)', desc: 'Unmount khi I/O, tránh synchronized', layer: 'l4' },
    ],
    flows: [
      ['ann', 'px', 'Metadata -> Wrap Proxy'],
      ['px', 'tl', 'Bind Context to Thread'],
      ['tl', 'vt', 'Scale Concurrent I/O'],
    ],
  },
  demos: [
    {
      id: 'java-jdk-proxy-demo',
      label: 'Java: JDK Dynamic Proxy + ThreadLocal Cleanup',
      language: 'java',
      code: `import java.lang.reflect.Proxy;

interface GreetingService { String greet(String name); }

public class ProxyDemo {
    private static final ThreadLocal<String> TRACE = new ThreadLocal<>();

    public static void main(String[] args) {
        GreetingService target = name -> "Hello " + name + " [" + TRACE.get() + "]";
        GreetingService proxy = (GreetingService) Proxy.newProxyInstance(
            GreetingService.class.getClassLoader(),
            new Class[]{GreetingService.class},
            (p, method, mArgs) -> {
                TRACE.set("tx-101");
                try { return method.invoke(target, mArgs); } finally { TRACE.remove(); }
            });
        System.out.println(proxy.greet("Spring"));
    }
}`,
    },
    {
      id: 'js-threadlocal-leak-sim',
      label: 'JS: Mô phỏng ThreadLocal Leak trên Thread Pool',
      language: 'javascript',
      code: `function runOnPool(requests, shouldCleanup) {
  let threadLocal = null;
  const results = [];
  for (const req of requests) {
    if (req.user) threadLocal = req.user;
    results.push(req.id + ':' + (threadLocal || 'ANON'));
    if (shouldCleanup) threadLocal = null;
  }
  return results;
}

console.log('No cleanup (LEAK):', runOnPool([{id:1, user:'alice'}, {id:2, user:null}], false));
console.log('With finally remove():', runOnPool([{id:1, user:'alice'}, {id:2, user:null}], true));`,
    },
  ],
  codingChallenges: [
    {
      id: 'threadlocal-pool-sanitizer',
      title: 'Chống ThreadLocal Leak trên Worker Pool',
      task: 'Viết hàm simulatePool(tasks) nhận mảng `{ user, throwError }`. Mỗi task chạy trên cùng 1 worker thread: nếu có `user` thì set vào context, ghi nhận user hiện tại, và BẮT BUỘC `remove()` trong `finally` kể cả khi `throwError === true`. Trả về mảng user quan sát được ở mỗi task.',
      fnName: 'simulatePool',
      starterCode: `function simulatePool(tasks) {
  let current = null;
  const seen = [];
  for (const t of tasks) {
    if (t.user) current = t.user;
    seen.push(current || 'ANON');
    // TODO: đảm bảo cleanup luôn chạy
  }
  return seen;
}`,
      solution: `function simulatePool(tasks) {
  let current = null;
  const seen = [];
  for (const t of tasks) {
    try {
      if (t.user) current = t.user;
      seen.push(current || 'ANON');
      if (t.throwError) throw new Error('boom');
    } catch {
      // handled
    } finally {
      current = null;
    }
  }
  return seen;
}`,
      hint: 'Dùng `try { ... } finally { current = null; }` để đảm bảo không rò rỉ sang task sau.',
      testCases: [
        {
          name: 'Cleans up even when task throws',
          args: [[{ user: 'alice', throwError: true }, { user: null, throwError: false }]],
          expected: ['alice', 'ANON'],
        },
        {
          name: 'Normal sequence',
          args: [[{ user: 'bob', throwError: false }, { user: 'carol', throwError: false }]],
          expected: ['bob', 'carol'],
        },
      ],
      java: {
        starterCode: `public class ThreadContextRunner {
    private static final ThreadLocal<String> CTX = new ThreadLocal<>();

    public String runWithContext(String user, Runnable action) {
        CTX.set(user);
        action.run();
        return CTX.get();
    }
}`,
        solution: `public class ThreadContextRunner {
    private static final ThreadLocal<String> CTX = new ThreadLocal<>();

    public String runWithContext(String user, Runnable action) {
        CTX.set(user);
        try {
            action.run();
            return CTX.get();
        } finally {
            CTX.remove();
        }
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'finally', label: 'Dùng khối finally để dọn dẹp ThreadLocal' },
            { pattern: 'CTX\\.remove\\(\\)', label: 'Gọi CTX.remove() tránh memory/data leak' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldAlwaysRemoveThreadLocal() {
    var runner = new ThreadContextRunner();
    assertThrows(RuntimeException.class, () -> runner.runWithContext("alice", () -> { throw new RuntimeException(); }));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Vì sao phải học m00 trước Spring',
      body: 'Mọi phép màu của Spring (@Autowired, @Transactional, @Async, RestClient generic) đều được xây trực tiếp trên Reflection, Dynamic Proxy, ParameterizedTypeReference và ThreadLocal.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Luôn dọn ThreadLocal trong finally',
      body: 'Trên Tomcat/Jetty thread pool, quên ThreadLocal.remove() sẽ gây rò rỉ dữ liệu giữa các user và memory leak ClassLoader.',
    },
  ],
  quiz: [
    {
      q: 'Spring dùng cơ chế nào để giữ thông tin kiểu Generic (như `List<OrderDto>`) vượt qua Type Erasure lúc runtime?',
      options: [
        'Reflection trên biến local',
        'ParameterizedTypeReference<T> (anonymous subclass)',
        'Serializable',
        'ThreadLocal',
      ],
      answer: 1,
      explain:
        'Tạo anonymous subclass `new ParameterizedTypeReference<List<OrderDto>>() {}` lưu giữ `ParameterizedType` trong metadata của class con.',
    },
    {
      q: 'Điều kiện bắt buộc để `java.lang.reflect.Proxy` (JDK Dynamic Proxy) tạo được proxy cho một bean là gì?',
      options: [
        'Class phải là `final`',
        'Target phải implement ít nhất một interface',
        'Class phải có `@Entity`',
        'Phải bật Virtual Threads',
      ],
      answer: 1,
      explain:
        'JDK Dynamic Proxy chỉ tạo proxy dựa trên interface; nếu không có interface phải dùng CGLIB/ByteBuddy.',
    },
    {
      q: 'Tại sao phải gọi `ThreadLocal.remove()` trong khối `finally` khi chạy trên Web Server Thread Pool?',
      options: [
        'Để tăng tốc độ CPU',
        'Vì thread được tái sử dụng cho request khác; không xóa sẽ gây rò rỉ dữ liệu giữa các user và memory leak',
        'Vì JVM bắt buộc phải gọi nếu không sẽ lỗi compile',
        'Để tắt Garbage Collector',
      ],
      answer: 1,
      explain:
        'Thread trong pool sống suốt vòng đời ứng dụng nên giá trị `ThreadLocal` còn sót sẽ bị request sau đọc nhầm.',
    },
    {
      q: 'Trên Java 21, điều gì gây ra hiện tượng Pinning làm giảm hiệu năng Virtual Threads?',
      options: [
        'Dùng `record`',
        'Thực hiện blocking I/O bên trong khối `synchronized` (nên thay bằng `ReentrantLock`)',
        'Dùng `List.of()`',
        'Dùng `Optional`',
      ],
      answer: 1,
      explain:
        'Khối `synchronized` (trên Java < 24) ghim Virtual Thread vào OS Carrier Thread khi gặp blocking I/O.',
    },
    {
      q: 'Retention policy nào bắt buộc phải có để Spring đọc được Annotation lúc runtime bằng Reflection?',
      options: [
        'RetentionPolicy.SOURCE',
        'RetentionPolicy.CLASS',
        'RetentionPolicy.RUNTIME',
        'RetentionPolicy.COMPILE',
      ],
      answer: 2,
      explain:
        'Chỉ `@Retention(RetentionPolicy.RUNTIME)` mới được giữ lại trong bytecode và đọc được qua Reflection lúc chạy.',
    },
  ],
};
