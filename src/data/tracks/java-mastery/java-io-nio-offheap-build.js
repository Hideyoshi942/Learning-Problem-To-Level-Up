export default {
  slug: 'java-io-nio-offheap-build',
  order: 6,
  title: 'Java I/O, NIO.2, Direct ByteBuffer Off-Heap, Zero-Copy, HttpClient & Maven/Gradle/JPMS',
  emoji: '📦',
  description:
    'Làm chủ tầng I/O và Build Ecosystem của Java: BIO vs NIO vs NIO.2 (Path/Files, UTF-8 mặc định Java 18+), Heap vs Direct ByteBuffer Off-Heap, Zero-Copy transferTo() & Selector, java.net.http.HttpClient, Maven vs Gradle (BOM/Mediation) và JPMS.',
  project: {
    name: 'Zero-Copy File Gateway & Reproducible Build Setup',
    desc: 'Thiết kế truyền file lớn bằng FileChannel.transferTo(), gọi API với java.net.http.HttpClient và cấu hình Maven/Gradle BOM chuẩn.',
  },
  problems: [
    {
      icon: '💥',
      title: '`OutOfMemoryError: Direct buffer memory` dù JVM Heap vẫn còn dư 70%',
      desc: 'Netty/NIO cấp phát quá nhiều `ByteBuffer.allocateDirect()` vượt ngưỡng `-XX:MaxDirectMemorySize` mà không giải phóng kịp.',
    },
    {
      icon: '🔤',
      title: 'Lỗi font tiếng Việt khi đọc/ghi file trên Windows vs Linux (trước Java 18)',
      desc: 'Dùng `Files.readString(path)` hoặc `FileReader` không chỉ định `StandardCharsets.UTF_8` trên Java 8/11 làm lệch encoding giữa Windows (Cp1252) và Linux (UTF-8).',
    },
    {
      icon: '⚔️',
      title: 'Xung đột version thư viện (NoSuchMethodError) do Maven Nearest-Wins',
      desc: 'Hai thư viện kéo theo 2 phiên bản Guava/Jackson khác nhau; Maven chọn bản gần root hơn dù thiếu method mới.',
    },
  ],
  concepts: [
    {
      name: 'BIO vs NIO vs NIO.2 (Path, Files, UTF-8)',
      icon: '📁',
      explain:
        'BIO (`InputStream`/`Reader`) là stream-oriented và blocking. NIO (`Channel`/`Buffer`) là buffer-oriented hỗ trợ non-blocking. NIO.2 (`Path.of()`, `Files.readString()`) hiện đại và từ **Java 18+, UTF-8 là charset mặc định** trên mọi OS.',
      tip: 'Luôn dùng `BufferedInputStream`/`BufferedReader` hoặc `Files` thay vì đọc từng byte.',
      example: `String content = Files.readString(Path.of("config.json"), StandardCharsets.UTF_8);`,
    },
    {
      name: 'Heap ByteBuffer vs Direct Off-Heap Memory',
      icon: '🧠',
      explain:
        '`ByteBuffer.allocate()` nằm trên JVM Heap (chịu GC). `ByteBuffer.allocateDirect()` nằm ở **Off-Heap Native Memory** (tránh copy trung gian khi gọi OS syscall), giới hạn bởi `-XX:MaxDirectMemorySize`.',
      tip: 'Không tạo `allocateDirect()` liên tục cho buffer nhỏ; hãy pool lại (như Netty `PooledByteBufAllocator`).',
      example: `ByteBuffer direct = ByteBuffer.allocateDirect(64 * 1024);`,
    },
    {
      name: 'Zero-Copy (transferTo) & NIO Selector',
      icon: '⚡',
      explain:
        '`FileChannel.transferTo()` dùng syscall `sendfile` của OS để đẩy dữ liệu thẳng từ Page Cache sang Network NIC mà không copy qua JVM User Space (**Zero-Copy**). `Selector` cho phép 1 thread giám sát hàng nghìn SocketChannel (nền tảng của Netty/WebFlux).',
      tip: 'Dùng `transferTo()` khi phục vụ static file lớn hoặc media streaming.',
      example: `fileChannel.transferTo(0, fileChannel.size(), socketChannel);`,
    },
    {
      name: 'java.net.http.HttpClient (HTTP/2 & Async)',
      icon: '🌐',
      explain:
        'Từ Java 11, JDK tích hợp sẵn `HttpClient` hỗ trợ HTTP/1.1, HTTP/2 multiplexing, `sendAsync()` trả về `CompletableFuture`, và cấu hình `connectTimeout` + `request.timeout()` rõ ràng.',
      tip: 'Tái sử dụng một instance `HttpClient` duy nhất thay vì tạo mới mỗi request.',
      example: `var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();`,
    },
    {
      name: 'Maven vs Gradle: Mediation & BOM',
      icon: '🛠️',
      explain:
        'Khi trùng transitive dependency: **Maven** dùng *Nearest-Definition Wins* (gần root hơn thắng); **Gradle** mặc định chọn *Highest Version Wins*. Cả hai đều dùng **BOM (`<dependencyManagement>` / `platform()`)** để khóa version đồng bộ.',
      tip: 'Dùng `./mvnw` / `./gradlew` Wrapper và bật lockfiles để đảm bảo Reproducible Builds.',
      example: `// Gradle: implementation(platform("org.springframework.boot:spring-boot-dependencies:3.4.0"))`,
    },
    {
      name: 'JPMS (module-info.java & --add-opens)',
      icon: '🔐',
      explain:
        'Java Platform Module System (Java 9+) đóng gói chặt các package nội bộ của JDK (`sun.misc`, `java.base`). Các framework dùng deep reflection cũ đôi khi cần cờ JVM `--add-opens java.base/java.lang=ALL-UNNAMED`.',
      tip: 'Ưu tiên nâng cấp thư viện lên bản mới thay vì mở rộng `--add-opens` tràn lan.',
      example: `module com.app.orders { requires java.net.http; exports com.app.orders.api; }`,
    },
  ],
  diagram: {
    title: 'Standard I/O Copy vs Zero-Copy (transferTo)',
    caption: 'OS Page Cache -> NIC trực tiếp không đi qua JVM Heap',
    nodes: [
      { id: 'disk', label: 'Disk File', desc: 'Dữ liệu nguồn', layer: 'l1' },
      { id: 'pc', label: 'OS Page Cache', desc: 'Kernel space buffer', layer: 'l2' },
      { id: 'nic', label: 'Network Socket (NIC)', desc: 'Zero-Copy sendfile()', layer: 'l3' },
    ],
    flows: [
      ['disk', 'pc', 'DMA Read'],
      ['pc', 'nic', 'transferTo() (Bypass JVM)'],
    ],
  },
  demos: [
    {
      id: 'java-httpclient-demo',
      label: 'Java: java.net.http.HttpClient với Connect & Request Timeout',
      language: 'java',
      code: `import java.net.URI;
import java.net.http.*;
import java.time.Duration;

public class JdkHttpDemo {
    private static final HttpClient CLIENT = HttpClient.newBuilder()
        .connectTimeout(Duration.ofSeconds(2))
        .build();

    public static HttpRequest buildReq(String url) {
        return HttpRequest.newBuilder(URI.create(url))
            .timeout(Duration.ofSeconds(5))
            .GET()
            .build();
    }
}`,
    },
    {
      id: 'js-dep-mediation-sim',
      label: 'JS: Mô phỏng Maven (Nearest) vs Gradle (Highest) Dependency Mediation',
      language: 'javascript',
      code: `function resolveDep(candidates, strategy) {
  if (strategy === 'MAVEN_NEAREST') {
    return [...candidates].sort((a, b) => a.depth - b.depth)[0].version;
  }
  return [...candidates].sort((a, b) => b.major - a.major)[0].version;
}
const deps = [{ depth: 1, major: 1, version: '1.5' }, { depth: 2, major: 2, version: '2.1' }];
console.log('Maven:', resolveDep(deps, 'MAVEN_NEAREST'));
console.log('Gradle:', resolveDep(deps, 'GRADLE_HIGHEST'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'dependency-mediation-resolver',
      title: 'Maven Nearest vs Gradle Highest Dependency Resolver',
      task: 'Viết hàm resolveVersion(candidates, mode) nhận mảng `{ depth, version }` (version dạng số nguyên hoặc `"2.1"`) và `mode` là `"MAVEN"` (chọn `depth` nhỏ nhất; nếu bằng nhau chọn đầu tiên) hoặc `"GRADLE"` (chọn `version` cao nhất theo so sánh số học `parseFloat`).',
      fnName: 'resolveVersion',
      starterCode: `function resolveVersion(candidates, mode) {
  // TODO: giải quyết xung đột version theo MAVEN hoặc GRADLE
  return '';
}`,
      solution: `function resolveVersion(candidates, mode) {
  if (!candidates.length) return '';
  if (mode === 'MAVEN') {
    return [...candidates].sort((a, b) => a.depth - b.depth)[0].version;
  }
  return [...candidates].sort((a, b) => parseFloat(b.version) - parseFloat(a.version))[0].version;
}`,
      hint: 'Dùng `sort` theo `depth` tăng dần cho MAVEN và `parseFloat(version)` giảm dần cho GRADLE.',
      testCases: [
        { name: 'Maven picks nearest', args: [[{ depth: 1, version: '1.5' }, { depth: 2, version: '2.1' }], 'MAVEN'], expected: '1.5' },
        { name: 'Gradle picks highest', args: [[{ depth: 1, version: '1.5' }, { depth: 2, version: '2.1' }], 'GRADLE'], expected: '2.1' },
        { name: 'Empty returns empty', args: [[], 'MAVEN'], expected: '' },
      ],
      java: {
        starterCode: `import java.util.*;

public class DepResolver {
    public record Candidate(int depth, double version) {}
    public double resolve(List<Candidate> list, String mode) {
        return 0.0;
    }
}`,
        solution: `import java.util.*;

public class DepResolver {
    public record Candidate(int depth, double version) {}
    public double resolve(List<Candidate> list, String mode) {
        if (list.isEmpty()) return 0.0;
        if ("MAVEN".equals(mode)) {
            return list.stream().min(Comparator.comparingInt(Candidate::depth)).get().version();
        }
        return list.stream().max(Comparator.comparingDouble(Candidate::version)).get().version();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'comparingInt', label: 'So sánh depth cho Maven Nearest-Wins' },
            { pattern: 'comparingDouble', label: 'So sánh version cho Gradle Highest-Wins' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldResolveMavenVsGradle() {
    var r = new DepResolver();
    var list = List.of(new DepResolver.Candidate(1, 1.5), new DepResolver.Candidate(2, 2.1));
    assertEquals(1.5, r.resolve(list, "MAVEN"));
    assertEquals(2.1, r.resolve(list, "GRADLE"));
}`,
      },
    },
  ],
  caseStudy: {
    id: 'case-direct-buffer-oom',
    title: 'Sự cố OutOfMemoryError: Direct buffer memory trên Netty/NIO',
    scenario: 'Service API Gateway dùng Netty gặp lỗi `OutOfMemoryError: Direct buffer memory` sau 4 giờ chạy tải cao, dù JVM Heap chỉ dùng 35%.',
    context: ['Container RAM 2GB, `-Xmx1200m`', 'Không cấu hình `-XX:MaxDirectMemorySize`'],
    steps: [
      { title: 'Giải thích nguyên nhân', prompt: 'Vì sao Heap còn dư nhưng vẫn OOM Direct Buffer?', hint: 'Direct ByteBuffer nằm ở Off-Heap Native Memory.' },
      { title: 'Đề xuất khắc phục', prompt: 'Nêu 2 hành động cấu hình JVM/Netty để xử lý.', hint: '-XX:MaxDirectMemorySize & ByteBuf release/pooling.' },
    ],
    expertAnalysis: 'Direct ByteBuffer nằm ngoài Heap. Cần đặt `-XX:MaxDirectMemorySize=256m` rõ ràng, kiểm tra rò rỉ `ByteBuf.release()` trong Netty và đảm bảo tổng `Heap + Metaspace + Direct + ThreadStacks < Container Memory Limit`.',
    rubric: ['Phân biệt Heap vs Off-Heap Direct Memory', 'Đặt -XX:MaxDirectMemorySize', 'Kiểm tra leak ByteBuf'],
  },
  templates: [
    {
      id: 'java-offheap-build-flags',
      title: 'Template: Container JVM Off-Heap Flags & BOM Checklist',
      filename: 'java-offheap-build.md',
      content: `# Container JVM & Build Checklist
1. Memory: -XX:MaxRAMPercentage=75.0 -XX:MaxDirectMemorySize=256m -XX:MaxMetaspaceSize=256m
2. Encoding: -Dfile.encoding=UTF-8 (mặc định từ Java 18+)
3. Build: Luôn dùng ./mvnw hoặc ./gradlew Wrapper + BOM để khóa transitive versions.`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '🧠',
      title: 'Tính cả Off-Heap vào Container Memory Limit',
      body: 'Tổng RAM của JVM = Heap + Metaspace + DirectMemory + Thread Stacks + CodeCache. Đặt -Xmx quá sát RAM container sẽ bị Linux OOMKiller giết.',
    },
    {
      type: 'info',
      icon: '⚡',
      title: 'Zero-Copy với transferTo()',
      body: 'Dùng FileChannel.transferTo() để đẩy file thẳng từ OS Page Cache ra Socket mà không copy qua Heap.',
    },
  ],
  quiz: [
    {
      q: 'Lỗi `OutOfMemoryError: Direct buffer memory` xảy ra ở vùng nhớ nào?',
      options: [
        'Young Generation (Eden)',
        'Off-Heap Native Memory (Direct ByteBuffer)',
        'Thread Stack',
        'String Pool',
      ],
      answer: 1,
      explain:
        '`ByteBuffer.allocateDirect()` cấp phát ở Off-Heap Native Memory, giới hạn bởi `-XX:MaxDirectMemorySize`.',
    },
    {
      q: 'Cơ chế Zero-Copy (`FileChannel.transferTo()`) giúp tăng tốc truyền file bằng cách nào?',
      options: [
        'Nén file thành ZIP trước khi gửi',
        'Đẩy dữ liệu thẳng từ OS Page Cache sang Network NIC mà không copy qua JVM User Space',
        'Tăng tốc độ CPU',
        'Dùng `StringBuilder`',
      ],
      answer: 1,
      explain:
        'Giảm được số lần context switch và copy bộ nhớ giữa Kernel và User Space.',
    },
    {
      q: 'Khi có xung đột transitive dependency, Maven và Gradle mặc định chọn version theo quy tắc nào?',
      options: [
        'Cả hai đều chọn version cao nhất',
        'Maven chọn Nearest-Definition Wins (gần root hơn); Gradle chọn Highest Version Wins',
        'Maven chọn ngẫu nhiên',
        'Gradle luôn báo lỗi compile',
      ],
      answer: 1,
      explain:
        'Hiểu khác biệt này giúp tránh lỗi `NoSuchMethodError` khi quản lý dependency.',
    },
    {
      q: 'Từ phiên bản Java nào, `UTF-8` trở thành charset mặc định cho các API đọc/ghi file trên mọi hệ điều hành?',
      options: [
        'Java 8',
        'Java 11',
        'Java 18 (JEP 400)',
        'Java 25',
      ],
      answer: 2,
      explain:
        'JEP 400 (Java 18) chuẩn hóa UTF-8 làm default charset trên Windows, macOS và Linux.',
    },
    {
      q: 'Thành phần nào trong Java NIO cho phép một thread duy nhất giám sát hàng nghìn kết nối mạng non-blocking?',
      options: [
        'BufferedReader',
        'java.nio.channels.Selector',
        'FileInputStream',
        'StringTokenizer',
      ],
      answer: 1,
      explain:
        '`Selector` là nền tảng I/O multiplexing cho Netty và Spring WebFlux.',
    },
  ],
};
