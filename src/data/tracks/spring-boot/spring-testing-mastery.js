export default {
  slug: 'spring-testing-mastery',
  order: 6,
  title: 'Spring Testing: Test Pyramid, Slice Tests, Context Caching, Testcontainers & ArchUnit',
  emoji: '🧪',
  description:
    'Xây dựng chiến lược test chuẩn cho Spring Boot: Unit Test (JUnit 5, AssertJ, Mockito), Slice Tests (@WebMvcTest, @DataJpaTest), @MockitoBean & Context Caching, Testcontainers (@ServiceConnection) thay thế H2, và ArchUnit.',
  project: {
    name: 'Fast & Reliable CI Test Suite with Testcontainers',
    desc: 'Thiết lập bộ test phân tầng với MockMvcTester, @DataJpaTest + @ServiceConnection Postgres thật và ArchUnit kiểm tra kiến trúc.',
  },
  problems: [
    {
      icon: '🎭',
      title: 'Dùng H2 in-memory để test nhưng lên Postgres production lại lỗi SQL',
      desc: 'H2 không hỗ trợ các cú pháp đặc thù của Postgres (JSONB, ON CONFLICT, CTE) hoặc khác hành vi locking, tạo cảm giác an toàn giả.',
    },
    {
      icon: '🐢',
      title: 'Lạm dụng @SpringBootTest + @MockitoBean làm CI chạy chậm hàng chục phút',
      desc: 'Mỗi test class khai báo @MockitoBean khác nhau phá vỡ Spring TestContext Cache, buộc khởi động lại toàn bộ ApplicationContext liên tục.',
    },
    {
      icon: '⚠️',
      title: 'Đặt @Transactional lên @SpringBootTest khi test HTTP endpoint',
      desc: 'Test chạy trong transaction bị rollback cuối test, nhưng request qua MockMvc/TestRestTemplate chạy ở thread khác nên không thấy dữ liệu chưa commit.',
    },
  ],
  concepts: [
    {
      name: 'Test Pyramid & Slice Tests',
      icon: '🔺',
      explain:
        'Ưu tiên Unit Test thuần Java (không nạp Spring, chạy < 10ms) cho domain logic. Dùng Slice Test (@WebMvcTest chỉ nạp Controller/Filter/Advice; @DataJpaTest chỉ nạp Repository/Entity) để test nhanh từng tầng trước khi dùng @SpringBootTest.',
      tip: 'Dùng `MockMvcTester` (Spring 6.2+) kết hợp AssertJ để viết assertion cho HTTP response ngắn gọn và type-safe.',
      example: `@WebMvcTest(OrderController.class)
class OrderControllerTest {
  @Autowired MockMvcTester mvc;
  @MockitoBean OrderService orderService;
}`,
    },
    {
      name: 'TestContext Caching & @MockitoBean',
      icon: '💾',
      explain:
        'Spring Test tự động cache ApplicationContext dựa trên key (cấu hình, profiles, @MockitoBean). Nếu thay đổi @MockitoBean hoặc @DirtiesContext ở mỗi class, cache bị miss và context phải khởi tạo lại từ đầu.',
      tip: 'Gom cấu hình @SpringBootTest + Testcontainers vào một abstract base class dùng chung để tối đa hóa cache hit.',
      example: `@SpringBootTest
@Import(TestcontainersConfig.class)
abstract class BaseIntegrationTest {}`,
    },
    {
      name: 'Testcontainers & @ServiceConnection',
      icon: '🐳',
      explain:
        'Spring Boot 3.1+ cung cấp `@ServiceConnection` gắn trực tiếp lên `@Bean PostgreSQLContainer<?>` để tự động inject JDBC URL, username, password mà không cần `@DynamicPropertySource`.',
      tip: 'Kết hợp Testcontainers với Flyway để kiểm chứng cả migration SQL lẫn query thật.',
      example: `@Bean
@ServiceConnection
PostgreSQLContainer<?> postgres() {
  return new PostgreSQLContainer<>("postgres:16-alpine");
}`,
    },
    {
      name: 'Cái bẫy @Transactional trên Integration Test',
      icon: '🕳️',
      explain:
        'Trong `@DataJpaTest`, `@Transactional` mặc định rollback sau mỗi test là hợp lý. Nhưng trong `@SpringBootTest(webEnvironment = RANDOM_PORT)`, server chạy ở thread riêng nên không thấy dữ liệu chưa commit từ test thread.',
      tip: 'Với end-to-end HTTP test, hãy commit dữ liệu thật và dọn dẹp bằng TRUNCATE hoặc tạo dữ liệu định danh riêng mỗi test.',
      example: `// Không gắn @Transactional lên @SpringBootTest(RANDOM_PORT)`,
    },
    {
      name: 'ArchUnit: Kiểm tra kiến trúc bằng Unit Test',
      icon: '📐',
      explain:
        'ArchUnit cho phép viết test JUnit kiểm tra quy tắc kiến trúc: ví dụ Controller không được gọi trực tiếp Repository, Domain không được phụ thuộc vào Infrastructure/Web.',
      tip: 'Chạy ArchUnit như unit test bình thường trong CI để ngăn vi phạm kiến trúc từ sớm.',
      example: `noClasses().that().resideInAPackage("..controller..")
  .should().dependOnClassesThat().resideInAPackage("..repository..");`,
    },
    {
      name: 'Testing Async (Awaitility), Clock & WireMock',
      icon: '⏱️',
      explain:
        'Không dùng `Thread.sleep()` trong test bất đồng bộ; hãy dùng **Awaitility** (`await().atMost(5, SECONDS).untilAsserted(...)`). Inject `Clock` để test logic thời gian/hết hạn xác định, và dùng **WireMock** giả lập HTTP partner.',
      tip: 'Cấu hình WireMock stub cả case timeout (fixedDelay) để test RestClient timeout.',
      example: `Awaitility.await().atMost(Duration.ofSeconds(3))
  .until(() -> outboxRepo.countSent() == 1);`,
    },
    {
      name: 'Mutation Thinking: Test phải có khả năng ĐỎ',
      icon: '🧬',
      explain:
        'Một test luôn XANH kể cả khi bạn xóa logic nghiệp vụ là test vô giá trị. Mutation thinking đòi hỏi: sửa thử code chính thành sai (ví dụ đổi `>=` thành `>`) và đảm bảo test phải ĐỎ.',
      tip: 'Tránh mock quá nhiều đến mức test chỉ kiểm tra lại chính mock setup của bạn.',
      example: `// Nếu xóa dòng check quyền mà test vẫn XANH -> test đó thiếu assertion`,
    },
  ],
  diagram: {
    title: 'Chiến lược Spring Testing Pyramid',
    caption: 'Unit Test (nhanh nhất) -> Slice Test -> Integration Test (Testcontainers)',
    nodes: [
      { id: 'unit', label: 'Unit Test (JUnit 5 + Mockito)', desc: 'Không nạp Spring, < 10ms/test', layer: 'l1' },
      { id: 'slice', label: 'Slice Test (@WebMvcTest / @DataJpaTest)', desc: 'Nạp 1 tầng duy nhất', layer: 'l2' },
      { id: 'int', label: '@SpringBootTest + @ServiceConnection', desc: 'Test với Postgres/Kafka thật', layer: 'l3' },
      { id: 'arch', label: 'ArchUnit', desc: 'Khóa ranh giới package trong CI', layer: 'l4' },
    ],
    flows: [
      ['unit', 'slice', 'Verify tầng Web/JPA'],
      ['slice', 'int', 'Verify end-to-end'],
      ['int', 'arch', 'Enforce architecture'],
    ],
  },
  demos: [
    {
      id: 'spring-testcontainers-demo',
      label: 'Java: @TestConfiguration với @ServiceConnection',
      language: 'java',
      code: `import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.context.annotation.Bean;
import org.testcontainers.containers.PostgreSQLContainer;

@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfiguration {
    @Bean
    @ServiceConnection
    PostgreSQLContainer<?> postgresContainer() {
        return new PostgreSQLContainer<>("postgres:16-alpine");
    }
}`,
    },
    {
      id: 'js-context-cache-sim',
      label: 'JS: Mô phỏng Spring TestContext Cache Key',
      language: 'javascript',
      code: `function runTestSuite(tests) {
  const cache = new Set();
  let boots = 0;
  for (const t of tests) {
    const key = JSON.stringify({ profiles: t.profiles, mocks: t.mocks });
    if (!cache.has(key)) {
      cache.add(key);
      boots++;
    }
  }
  return { totalTests: tests.length, contextBoots: boots };
}

console.log(JSON.stringify(runTestSuite([
  { profiles: ['test'], mocks: ['PaymentClient'] },
  { profiles: ['test'], mocks: ['PaymentClient'] },
  { profiles: ['test'], mocks: ['EmailClient'] },
])));`,
    },
  ],
  codingChallenges: [
    {
      id: 'test-context-cache-analyzer',
      title: 'Phân tích số lần khởi động lại Spring TestContext',
      task: 'Viết hàm countContextBoots(testClasses) nhận vào mảng `{ name, profiles, mockBeans, dirtyAfter }`. Hai test dùng chung context nếu `profiles` (sort) và `mockBeans` (sort) giống hệt nhau và chưa bị `dirtyAfter` xóa cache. Trả về số lần Spring phải boot ApplicationContext.',
      fnName: 'countContextBoots',
      starterCode: `function countContextBoots(testClasses) {
  // TODO: tính số lần context phải khởi động
  return 0;
}`,
      solution: `function countContextBoots(testClasses) {
  const cache = new Set();
  let boots = 0;
  for (const tc of testClasses) {
    const key = JSON.stringify({
      p: [...(tc.profiles || [])].sort(),
      m: [...(tc.mockBeans || [])].sort(),
    });
    if (!cache.has(key)) {
      cache.add(key);
      boots++;
    }
    if (tc.dirtyAfter) {
      cache.delete(key);
    }
  }
  return boots;
}`,
      hint: 'Dùng Set lưu cache key đã chuẩn hóa (sort arrays). Nếu `dirtyAfter` là true thì xóa key đó khỏi Set sau khi chạy.',
      testCases: [
        {
          name: 'Reuses context when config matches',
          args: [[
            { name: 'T1', profiles: ['test'], mockBeans: ['A'], dirtyAfter: false },
            { name: 'T2', profiles: ['test'], mockBeans: ['A'], dirtyAfter: false },
            { name: 'T3', profiles: ['test'], mockBeans: ['B'], dirtyAfter: false },
          ]],
          expected: 2,
        },
        {
          name: 'DirtiesContext forces reboot',
          args: [[
            { name: 'T1', profiles: ['test'], mockBeans: [], dirtyAfter: true },
            { name: 'T2', profiles: ['test'], mockBeans: [], dirtyAfter: false },
          ]],
          expected: 2,
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class TestContextCacheAnalyzer {
    public record TestSpec(List<String> profiles, List<String> mockBeans, boolean dirtyAfter) {}

    public int countBoots(List<TestSpec> tests) {
        return 0;
    }
}`,
        solution: `import java.util.*;

public class TestContextCacheAnalyzer {
    public record TestSpec(List<String> profiles, List<String> mockBeans, boolean dirtyAfter) {}

    public int countBoots(List<TestSpec> tests) {
        Set<String> cache = new HashSet<>();
        int boots = 0;
        for (TestSpec t : tests) {
            var p = new ArrayList<>(t.profiles()); Collections.sort(p);
            var m = new ArrayList<>(t.mockBeans()); Collections.sort(m);
            String key = p + "|" + m;
            if (cache.add(key)) boots++;
            if (t.dirtyAfter()) cache.remove(key);
        }
        return boots;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'cache\\.add', label: 'Kiểm tra cache hit/miss bằng Set' },
            { pattern: 'dirtyAfter', label: 'Xử lý @DirtiesContext xóa cache' },
          ],
          mustNotContain: [
            { pattern: 'return 0;', label: 'Không trả về 0 cố định' },
          ],
        },
        junitTest: `@Test
void shouldReuseCachedContext() {
    var analyzer = new TestContextCacheAnalyzer();
    int boots = analyzer.countBoots(List.of(
        new TestContextCacheAnalyzer.TestSpec(List.of("test"), List.of("A"), false),
        new TestContextCacheAnalyzer.TestSpec(List.of("test"), List.of("A"), false)
    ));
    assertEquals(1, boots);
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '🐳',
      title: 'Postgres thật thay cho H2',
      body: 'Dùng @ServiceConnection với Testcontainers để test đúng SQL, JSONB, locking và Flyway migration.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Giữ TestContext Cache',
      body: 'Tránh khai báo @MockitoBean khác nhau rải rác ở nhiều class hoặc lạm dụng @DirtiesContext làm chậm CI.',
    },
  ],
  quiz: [
    {
      q: 'Tại sao không nên dùng H2 in-memory database để test ứng dụng chạy PostgreSQL trên production?',
      options: [
        'H2 không chạy được với JUnit 5',
        'H2 khác biệt về cú pháp SQL, kiểu dữ liệu (JSONB) và cơ chế locking/isolation so với Postgres thật',
        'H2 bắt buộc phải cài Docker',
        'H2 không hỗ trợ JPA',
      ],
      answer: 1,
      explain:
        'Testcontainers + `@ServiceConnection` cho phép chạy Postgres thật trong Docker với cấu hình tự động, loại bỏ sai lệch môi trường.',
    },
    {
      q: 'Annotation nào trong Spring Boot 3.1+ tự động cấu hình DataSource/Redis/Kafka properties từ Testcontainers mà không cần `@DynamicPropertySource`?',
      options: [
        '@AutoConfigureTestDatabase',
        '@ServiceConnection',
        '@TestPropertySource',
        '@MockBean',
      ],
      answer: 1,
      explain:
        '`@ServiceConnection` tự động đọc thông tin kết nối từ container và đăng ký ConnectionDetails cho Spring Boot.',
    },
    {
      q: 'Điều gì làm giảm hiệu quả của Spring TestContext Caching?',
      options: [
        'Dùng chung một base class cấu hình',
        'Khai báo `@MockitoBean` hoặc `@DirtiesContext` khác nhau ở nhiều test class',
        'Dùng `@DataJpaTest`',
        'Dùng AssertJ',
      ],
      answer: 1,
      explain:
        'Mỗi tổ hợp `@MockitoBean` khác nhau tạo ra một cache key mới, buộc Spring phải boot lại ApplicationContext.',
    },
    {
      q: 'ArchUnit dùng để làm gì trong dự án Spring Boot?',
      options: [
        'Đo độ phủ code (code coverage)',
        'Kiểm tra tự động các quy tắc kiến trúc (dependency giữa các package/layer) dưới dạng unit test',
        'Tạo dữ liệu giả cho database',
        'Chạy load test HTTP',
      ],
      answer: 1,
      explain:
        'ArchUnit phân tích bytecode Java để đảm bảo các ràng buộc kiến trúc (như Controller không gọi thẳng Repository) không bị vi phạm.',
    },
    {
      q: 'Thư viện nào được khuyến nghị thay cho `Thread.sleep()` khi viết integration test cho tác vụ bất đồng bộ?',
      options: [
        'Awaitility',
        'Lombok',
        'MapStruct',
        'Flyway',
      ],
      answer: 0,
      explain:
        'Awaitility poll điều kiện liên tục với timeout tối đa, giúp test vừa nhanh vừa không bị flaky.',
    },
  ],
};
