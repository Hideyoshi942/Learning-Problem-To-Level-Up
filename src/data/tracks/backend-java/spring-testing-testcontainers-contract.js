export default {
  slug: 'spring-testing-testcontainers-contract',
  order: 54,
  title: 'Spring Testing, Testcontainers & Contract Testing',
  emoji: '🧪',
  description:
    'Xây dựng chiến lược kiểm thử production-grade với Test Pyramid (@WebMvcTest, @DataJpaTest, @SpringBootTest), Testcontainers (@ServiceConnection), WireMock, Contract Testing, Awaitility và cô lập Flaky Tests.',
  project: {
    name: 'Payment & Ledger Verification Suite',
    goal: 'Thiết kế bộ test đa tầng: slice test nhanh cho controller/JPA, integration test với Postgres/Kafka thật qua Testcontainers, và contract test chống lệch schema giữa các service.',
    milestones: [
      'Phân tách @WebMvcTest và @DataJpaTest để feedback loop dưới 3 giây',
      'Dùng @ServiceConnection chạy Postgres & Kafka container thật không cần config thủ công',
      'Mock HTTP downstream bằng WireMock và verify async event bằng Awaitility',
      'Áp dụng Consumer-Driven Contract Testing (Pact / Spring Cloud Contract)'
    ]
  },
  problems: [
    'Test chạy pass trên H2 in-memory nhưng lên production Postgres thì lỗi syntax JSONB/CTE',
    'Khởi động @SpringBootTest cho mọi unit test khiến CI pipeline mất 25 phút',
    'Async Kafka consumer test dùng Thread.sleep(2000) gây flaky trên CI khi máy chậm',
    'Service A đổi tên field JSON mà Service B không biết cho tới khi deploy lên staging'
  ],
  concepts: [
    {
      name: 'Spring Boot Test Pyramid',
      icon: '🔺',
      explain:
        'Test Pyramid chia test theo tốc độ và phạm vi: Unit test (JUnit + Mockito, không load Spring context), Slice test (@WebMvcTest chỉ load web layer/security/validation; @DataJpaTest chỉ load JPA/Entity/Repository), và Integration test (@SpringBootTest load toàn bộ context).',
      tip: 'Giữ tỷ lệ ~70% unit, ~20% slice, ~10% full @SpringBootTest để CI vừa nhanh vừa tin cậy.',
      example: `@WebMvcTest(OrderController.class)
class OrderControllerTest {
  @Autowired MockMvc mockMvc;
  @MockitoBean OrderService orderService;
}`
    },
    {
      name: 'Testcontainers & @ServiceConnection',
      icon: '🐳',
      explain:
        'Testcontainers khởi chạy Docker container thật (PostgreSQL, Kafka, Redis) trong quá trình test. Từ Spring Boot 3.1+, annotation @ServiceConnection tự động đọc port/credentials của container và inject vào Spring Environment, thay thế @DynamicPropertySource dài dòng.',
      tip: 'Dùng singleton container hoặc @TestConfiguration với @ServiceConnection để tái sử dụng container giữa các test class, tránh startup overhead.',
      example: `@Testcontainers
@SpringBootTest
class LedgerIntegrationTest {
  @Container
  @ServiceConnection
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");
}`
    },
    {
      name: 'WireMock cho HTTP Downstream',
      icon: '🔌',
      explain:
        'WireMock tạo HTTP server giả lập ngay trong quá trình test để mô phỏng API bên thứ 3 (payment gateway, fraud check). Bạn có thể test timeout, 503 retry, circuit breaker và verify request header/body chính xác.',
      tip: 'Luôn test cả happy path lẫn 5xx/timeout để đảm bảo RestClient/WebClient có timeout và fallback đúng.',
      example: `wireMock.stubFor(post("/v1/charge")
  .willReturn(aResponse().withStatus(503).withFixedDelay(500)));`
    },
    {
      name: 'Contract Testing (Pact / SCC)',
      icon: '📜',
      explain:
        'Contract Testing đảm bảo Producer (API provider) và Consumer (client) tuân thủ cùng một schema/contract. Consumer định nghĩa kỳ vọng (request/response), tạo file contract, và Producer chạy verify contract đó trong CI trước khi merge.',
      tip: 'Contract test không thay thế E2E test, nhưng phát hiện breaking change API ngay tại PR của Producer trong vài giây.',
      example: `// Pact consumer expectation
.willRespondWith()
.status(200)
.body(new PactDslJsonBody().stringType("status", "PAID"))`
    },
    {
      name: 'Awaitility cho Async Assertions',
      icon: '⏱️',
      explain:
        'Khi test Kafka consumer, @Async hoặc outbox worker, không bao giờ dùng Thread.sleep() vì vừa chậm vừa dễ flaky. Awaitility poll điều kiện theo chu kỳ (vd mỗi 100ms) cho tới khi đạt kỳ vọng hoặc hết timeout.',
      tip: 'Kết hợp await().atMost(5, SECONDS).pollInterval(100, MILLISECONDS).untilAsserted(...) để có stacktrace rõ ràng khi fail.',
      example: `await().atMost(Duration.ofSeconds(5)).untilAsserted(() -> {
  var tx = repo.findById(txId).orElseThrow();
  assertEquals("SETTLED", tx.getStatus());
});`
    },
    {
      name: 'Cô lập Flaky Test & Test Hygiene',
      icon: '🧼',
      explain:
        'Flaky test thường do dùng chung dữ liệu DB, phụ thuộc đồng hồ hệ thống (Instant.now()), hoặc thứ tự chạy test ngẫu nhiên. Cần inject Clock cố định, dọn sạch DB/Kafka topic giữa các test, và tránh @DirtiesContext trừ khi bắt buộc.',
      tip: '@DirtiesContext hủy toàn bộ Spring context và tạo lại từ đầu — lạm dụng nó sẽ làm suite chậm gấp nhiều lần.',
      example: `@BeforeEach
void cleanUp() {
  jdbcTemplate.execute("TRUNCATE TABLE orders, outbox_events CASCADE");
}`
    }
  ],
  demos: [
    {
      title: 'Spring Boot Testcontainers + Awaitility Integration Test',
      language: 'java',
      code: `import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import java.time.Duration;
import static org.awaitility.Awaitility.await;
import static org.junit.jupiter.api.Assertions.assertEquals;

@Testcontainers
@SpringBootTest
class OrderOutboxIntegrationTest {

  @Container
  @ServiceConnection
  static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

  @Autowired OrderRepository orderRepo;
  @Autowired OrderService orderService;

  @Test
  void shouldPersistAndSettleOrderAsynchronously() {
    String orderId = orderService.createOrder("user-42", 150_000L);

    await().atMost(Duration.ofSeconds(3))
      .pollInterval(Duration.ofMillis(100))
      .untilAsserted(() -> {
        Order saved = orderRepo.findById(orderId).orElseThrow();
        assertEquals("CONFIRMED", saved.getStatus());
      });
  }
}`
    },
    {
      title: 'Contract Schema Verifier Simulation (Pure JS)',
      language: 'javascript',
      code: `function verifyContract(contract, actualResponse) {
  const errors = [];
  if (actualResponse.status !== contract.expectedStatus) {
    errors.push("Status mismatch: expected " + contract.expectedStatus + ", got " + actualResponse.status);
  }
  for (const [field, expectedType] of Object.entries(contract.requiredFields)) {
    const val = actualResponse.body[field];
    if (val === undefined || val === null) {
      errors.push("Missing field: " + field);
    } else if (typeof val !== expectedType) {
      errors.push("Type mismatch for " + field + ": expected " + expectedType + ", got " + typeof val);
    }
  }
  return { valid: errors.length === 0, errors };
}

const pactContract = {
  expectedStatus: 200,
  requiredFields: { orderId: "string", amount: "number", status: "string" }
};

console.log("Valid producer:", verifyContract(pactContract, {
  status: 200,
  body: { orderId: "ord-1", amount: 500, status: "PAID" }
}));
console.log("Breaking change:", verifyContract(pactContract, {
  status: 200,
  body: { orderId: "ord-1", amount: "500" }
}));`
    }
  ],
  codingChallenges: [
    {
      id: 'contract-schema-verifier',
      title: 'Contract Schema Verifier',
      difficulty: 'Medium',
      description:
        'Viết hàm verifyContract(contract, response) kiểm tra response từ Producer có khớp với Contract của Consumer không: kiểm tra status code, kiểm tra tất cả field bắt buộc có tồn tại và đúng kiểu dữ liệu (string, number, boolean).',
      js: {
        starterCode: `function verifyContract(contract, response) {
  // contract: { status: number, fields: { [key]: 'string' | 'number' | 'boolean' } }
  // response: { status: number, body: Record<string, any> }
  // Trả về: { valid: boolean, errors: string[] }
}`,
        solution: `function verifyContract(contract, response) {
  const errors = [];
  if (response.status !== contract.status) {
    errors.push('status');
  }
  const body = response.body || {};
  for (const key of Object.keys(contract.fields)) {
    if (!(key in body) || body[key] === null || body[key] === undefined) {
      errors.push('missing:' + key);
    } else if (typeof body[key] !== contract.fields[key]) {
      errors.push('type:' + key);
    }
  }
  return { valid: errors.length === 0, errors };
}`,
        testCases: [
          {
            input: [
              { status: 200, fields: { id: 'string', total: 'number' } },
              { status: 200, body: { id: 'a1', total: 100 } }
            ],
            expected: { valid: true, errors: [] }
          },
          {
            input: [
              { status: 200, fields: { id: 'string', total: 'number' } },
              { status: 200, body: { id: 'a1', total: '100' } }
            ],
            expected: { valid: false, errors: ['type:total'] }
          },
          {
            input: [
              { status: 201, fields: { ok: 'boolean' } },
              { status: 200, body: {} }
            ],
            expected: { valid: false, errors: ['status', 'missing:ok'] }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class ContractVerifier {
  public static List<String> verify(int expectedStatus, Map<String, String> expectedFields,
                                    int actualStatus, Map<String, Object> body) {
    // Trả về danh sách lỗi: "status", "missing:<field>", "type:<field>"
    return List.of();
  }
}`,
        solution: `import java.util.*;

public class ContractVerifier {
  public static List<String> verify(int expectedStatus, Map<String, String> expectedFields,
                                    int actualStatus, Map<String, Object> body) {
    List<String> errors = new ArrayList<>();
    if (actualStatus != expectedStatus) {
      errors.add("status");
    }
    for (Map.Entry<String, String> entry : expectedFields.entrySet()) {
      String key = entry.getKey();
      String type = entry.getValue();
      Object val = body == null ? null : body.get(key);
      if (val == null) {
        errors.add("missing:" + key);
      } else if ("string".equals(type) && !(val instanceof String)) {
        errors.add("type:" + key);
      } else if ("number".equals(type) && !(val instanceof Number)) {
        errors.add("type:" + key);
      } else if ("boolean".equals(type) && !(val instanceof Boolean)) {
        errors.add("type:" + key);
      }
    }
    return errors;
  }
}`,
        checks: {
          mustContain: [
            { pattern: 'ContractVerifier', label: 'Khai báo class ContractVerifier' },
            { pattern: 'expectedFields', label: 'Duyệt expectedFields' },
            { pattern: 'instanceof', label: 'Kiểm tra kiểu dữ liệu runtime' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.Map;
import static org.junit.jupiter.api.Assertions.*;

class ContractVerifierTest {
  @Test
  void shouldDetectMissingAndTypeMismatch() {
    var errors = ContractVerifier.verify(
      200, Map.of("id", "string", "amount", "number"),
      200, Map.of("id", "ord-1", "amount", "not-a-number")
    );
    assertEquals(1, errors.size());
    assertTrue(errors.contains("type:amount"));
  }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Đừng dùng H2 để giả lập PostgreSQL trong Integration Test',
      body: 'H2 không hỗ trợ đầy đủ JSONB, advisory lock, partial index hay cú pháp ON CONFLICT của Postgres. Hãy dùng Testcontainers với image postgres:16-alpine để test sát production.'
    },
    {
      type: 'tip',
      icon: '💡',
      title: 'Tránh @DirtiesContext và Thread.sleep()',
      body: '@DirtiesContext làm mất cache Spring Context khiến bộ test chậm đi nhiều lần. Còn Thread.sleep() tạo ra flaky test — hãy thay bằng Awaitility.'
    }
  ],
  quiz: [
    {
      q: 'Annotation nào trong Spring Boot 3.1+ tự động cấu hình datasource/broker từ Testcontainers mà không cần @DynamicPropertySource?',
      options: ['@ServiceConnection', '@AutoConfigureTestDatabase', '@TestPropertySource', '@EnableTestcontainers'],
      answer: 0,
      explain: '@ServiceConnection tự động đọc thông tin kết nối từ container và đăng ký vào Spring context.'
    },
    {
      q: 'Slice test nào chỉ khởi tạo tầng Web (Controller, Filter, Jackson, Validation) mà không load toàn bộ Service/Repository?',
      options: ['@SpringBootTest', '@DataJpaTest', '@WebMvcTest', '@JdbcTest'],
      answer: 2,
      explain: '@WebMvcTest chỉ load web slice, giúp test controller cực nhanh với MockMvc.'
    },
    {
      q: 'Vì sao không nên dùng Thread.sleep() để test Kafka consumer hoặc @Async?',
      options: [
        'Thread.sleep() không chạy được trong JUnit 5',
        'Gây lãng phí thời gian khi chạy nhanh và dễ flaky khi CI chậm',
        'Thread.sleep() tự động rollback transaction',
        'JVM không cho phép sleep trong test thread'
      ],
      answer: 1,
      explain: 'Nên dùng Awaitility để poll điều kiện theo chu kỳ, vừa nhanh vừa ổn định.'
    },
    {
      q: 'Mục tiêu chính của Consumer-Driven Contract Testing (Pact / Spring Cloud Contract) là gì?',
      options: [
        'Thay thế hoàn toàn unit test',
        'Đo hiệu năng chịu tải của database',
        'Phát hiện breaking change API giữa Consumer và Producer trước khi deploy',
        'Tự động sinh Docker image cho microservice'
      ],
      answer: 2,
      explain: 'Contract Testing đảm bảo Producer không vô tình phá vỡ kỳ vọng schema của Consumer.'
    },
    {
      q: 'Lạm dụng @DirtiesContext trong bộ test sẽ gây ra hậu quả gì?',
      options: [
        'Spring Context bị hủy và tạo lại liên tục, làm test suite chậm nghiêm trọng',
        'Testcontainers không thể khởi động Docker',
        'Mockito không thể tạo mock bean',
        'H2 database bị khóa vĩnh viễn'
      ],
      answer: 0,
      explain: '@DirtiesContext vô hiệu hóa cơ chế cache ApplicationContext của Spring Test.'
    }
  ]
};
