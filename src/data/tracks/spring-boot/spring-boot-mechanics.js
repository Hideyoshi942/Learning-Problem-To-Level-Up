export default {
  slug: 'spring-boot-mechanics',
  order: 3,
  title: 'Spring Boot Mechanics: Starters, Auto-Configuration, Externalized Config & Lifecycle',
  emoji: '🚀',
  description:
    'Hiểu cơ chế bên dưới @SpringBootApplication: Starter & BOM, AutoConfigurationImportSelector, ConditionEvaluationReport, @ConfigurationProperties với @Validated, SpringApplication lifecycle và Jackson 3 / Boot 4.',
  project: {
    name: 'Custom Spring Boot Starter & Type-Safe Config',
    desc: 'Thiết kế một custom Starter với AutoConfiguration, @ConditionalOnMissingBean và @ConfigurationProperties có validation.',
  },
  problems: [
    {
      icon: '🧩',
      title: 'Thêm dependency nhưng Auto-Configuration không chạy',
      desc: 'Quên khai báo file META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports khiến Boot không nạp class cấu hình.',
    },
    {
      icon: '💥',
      title: 'Dùng @Value rải rác gây lỗi runtime khi thiếu biến môi trường',
      desc: 'Khai báo @Value("${payment.timeout}") ở 10 nơi khác nhau, không có validation lúc startup nên chỉ phát hiện lỗi khi request đầu tiên chạy.',
    },
    {
      icon: '⚔️',
      title: 'Xung đột phiên bản thư viện (Dependency Hell)',
      desc: 'Tự khai báo version Jackson hoặc Netty lệch với BOM của Spring Boot gây NoSuchMethodError lúc chạy.',
    },
  ],
  concepts: [
    {
      name: '@SpringBootApplication & Auto-Configuration',
      icon: '✨',
      explain:
        '@SpringBootApplication gộp 3 annotation: @SpringBootConfiguration, @ComponentScan và @EnableAutoConfiguration. @EnableAutoConfiguration dùng AutoConfigurationImportSelector đọc danh sách class từ `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` và lọc qua các `@Conditional`.',
      tip: 'Chạy app với `--debug` hoặc xem actuator `/actuator/conditions` để biết chính xác vì sao một auto-config được bật hay bị loại.',
      example: `@AutoConfiguration
@ConditionalOnClass(DataSource.class)
public class CustomDbAutoConfig { ... }`,
    },
    {
      name: 'Starters & BOM (Bill of Materials)',
      icon: '📦',
      explain:
        'Starter (như `spring-boot-starter-web`) là POM/dependency tổng hợp không chứa code mà kéo theo các thư viện tương thích. `spring-boot-dependencies` BOM quản lý toàn bộ version chuẩn để tránh xung đột.',
      tip: 'Không tự ghi đè version của thư viện đã có trong Spring Boot BOM trừ khi thật sự cần thiết.',
      example: `// build.gradle / pom.xml chỉ cần khai báo starter, không cần ghi version`,
    },
    {
      name: '@ConfigurationProperties & @Validated',
      icon: '🛡️',
      explain:
        'Thay vì @Value rải rác, @ConfigurationProperties bind cả nhóm config vào Java record/class bất biến, hỗ trợ relaxed binding (APP_TIMEOUT -> app.timeout), metadata IDE autocomplete và @Validated (JSR-380) fail-fast ngay khi startup.',
      tip: 'Kết hợp @ConfigurationProperties với Java `record` để config hoàn toàn immutable.',
      example: `@Validated
@ConfigurationProperties(prefix = "payment")
public record PaymentProps(@NotBlank String baseUrl, @Min(100) int timeoutMs) {}`,
    },
    {
      name: 'Externalized Config & Thứ tự ưu tiên',
      icon: '📑',
      explain:
        'Spring Boot nạp config theo thứ tự ưu tiên từ cao xuống thấp: Command line args > Environment variables > `application-{profile}.yml` ngoài jar > `application.yml` ngoài jar > trong classpath.',
      tip: 'Trong Kubernetes/Docker, truyền secrets và config thay đổi theo môi trường qua Environment Variables hoặc mounted ConfigMap.',
      example: `SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/app`,
    },
    {
      name: 'SpringApplication Lifecycle & Runners',
      icon: '🏁',
      explain:
        'SpringApplication.run() tạo Environment -> in Banner -> tạo ApplicationContext -> prepareContext -> refreshContext -> gọi ApplicationRunner / CommandLineRunner -> phát ApplicationReadyEvent.',
      tip: 'Dùng ApplicationReadyEvent hoặc ApplicationRunner cho tác vụ chỉ chạy sau khi toàn bộ context đã sẵn sàng.',
      example: `@Bean
ApplicationRunner init(SeedService seed) { return args -> seed.run(); }`,
    },
    {
      name: 'Logging (SLF4J/Logback) & Structured Logs',
      icon: '📝',
      explain:
        'Spring Boot dùng SLF4J + Logback mặc định. Từ Spring Boot 3.4+, hỗ trợ sẵn Structured Logging (`logging.structured.format.console=ecs` hoặc `logstash`) xuất JSON trực tiếp kèm MDC (`traceId`, `spanId`) mà không cần thêm thư viện ngoài.',
      tip: 'Dùng JSON structured logging trên production để ELK/Grafana Loki index tự động.',
      example: `logging.structured.format.console: ecs`,
    },
    {
      name: 'Layered JAR, Buildpacks & DevTools',
      icon: '🐳',
      explain:
        'Spring Boot đóng gói Fat JAR theo các layer (`dependencies`, `spring-boot-loader`, `snapshot-dependencies`, `application`) để tối ưu Docker layer cache. `spring-boot:build-image` dùng Cloud Native Buildpacks tạo OCI image chuẩn không cần viết Dockerfile.',
      tip: 'Tách `dependencies` thành layer riêng giúp `docker push` chỉ đẩy vài trăm KB code app khi deploy.',
      example: `java -Djarmode=tools -jar app.jar extract --layers --destination extracted`,
    },
    {
      name: 'Jackson 3 trong Spring Boot 4',
      icon: '🔄',
      explain:
        'Spring Boot 4 nâng cấp lên Jackson 3 (`tools.jackson.*` thay cho `com.fasterxml.jackson.*`), mặc định bất biến tốt hơn cho `JsonMapper`, chuẩn hóa ISO-8601 date/time và tối ưu hiệu năng cho Java 21+ records.',
      tip: 'Dùng `JsonMapper.builder()` thay cho `new ObjectMapper()` khi tùy biến serializer.',
      example: `// Boot 4: tools.jackson.databind.json.JsonMapper`,
    },
  ],
  diagram: {
    title: 'Spring Boot Auto-Configuration Pipeline',
    caption: 'Đọc imports -> Đánh giá @Conditional -> Đăng ký Bean mặc định',
    nodes: [
      { id: 'boot', label: '@EnableAutoConfiguration', desc: 'Kích hoạt AutoConfigurationImportSelector', layer: 'input' },
      { id: 'imp', label: 'AutoConfiguration.imports', desc: 'Đọc danh sách candidate configs', layer: 'read' },
      { id: 'cond', label: '@Conditional Filtering', desc: 'OnClass, OnMissingBean, OnProperty', layer: 'filter' },
      { id: 'reg', label: 'Register Beans', desc: 'Nạp bean vào ApplicationContext', layer: 'out' },
    ],
    flows: [
      ['boot', 'imp', 'Load candidates'],
      ['imp', 'cond', 'Evaluate conditions'],
      ['cond', 'reg', 'Matched configs'],
    ],
  },
  demos: [
    {
      id: 'spring-boot-props-demo',
      label: 'Java: Immutable @ConfigurationProperties + @Validated',
      language: 'java',
      code: `import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

@Validated
@ConfigurationProperties(prefix = "gateway.http")
public record GatewayHttpProperties(
    @NotBlank String endpoint,
    @Min(100) int connectTimeoutMs,
    @Min(100) int readTimeoutMs
) {}`,
    },
    {
      id: 'js-config-precedence-sim',
      label: 'JS: Mô phỏng thứ tự ưu tiên Externalized Config',
      language: 'javascript',
      code: `function resolveConfig(layers) {
  // layers từ thấp đến cao: classpath -> external -> env -> cli
  return Object.assign({}, ...layers);
}

const resolved = resolveConfig([
  { port: 8080, env: 'default', timeout: 3000 },
  { env: 'prod', timeout: 5000 },
  { timeout: 1500 }, // env var override
  { port: 9090 }     // cli arg override
]);
console.log(JSON.stringify(resolved));`,
    },
  ],
  codingChallenges: [
    {
      id: 'auto-config-condition-evaluator',
      title: 'Spring Boot @Conditional Evaluator',
      task: 'Viết hàm selectAutoConfigs(candidates, classpathClasses, existingBeans) lọc các auto-config thỏa mãn: (1) mọi class trong `requiredClasses` đều có trong `classpathClasses`, và (2) `beanName` chưa tồn tại trong `existingBeans` (mô phỏng @ConditionalOnMissingBean). Trả về mảng tên config được nạp.',
      fnName: 'selectAutoConfigs',
      starterCode: `function selectAutoConfigs(candidates, classpathClasses, existingBeans) {
  // TODO: lọc theo requiredClasses và existingBeans
  return [];
}`,
      solution: `function selectAutoConfigs(candidates, classpathClasses, existingBeans) {
  const cp = new Set(classpathClasses);
  const beans = new Set(existingBeans);
  return candidates
    .filter((c) => (c.requiredClasses || []).every((cls) => cp.has(cls)) && !beans.has(c.beanName))
    .map((c) => c.name);
}`,
      hint: 'Dùng Set cho classpathClasses và existingBeans để tra cứu O(1).',
      testCases: [
        {
          name: 'Filters by class and missing bean',
          args: [
            [
              { name: 'RedisAutoConfig', requiredClasses: ['RedisClient'], beanName: 'redisTemplate' },
              { name: 'KafkaAutoConfig', requiredClasses: ['KafkaTemplate'], beanName: 'kafkaTemplate' },
              { name: 'JacksonAutoConfig', requiredClasses: ['ObjectMapper'], beanName: 'objectMapper' },
            ],
            ['RedisClient', 'ObjectMapper'],
            ['objectMapper'],
          ],
          expected: ['RedisAutoConfig'],
        },
        {
          name: 'Missing required class on classpath',
          args: [
            [{ name: 'KafkaAutoConfig', requiredClasses: ['KafkaTemplate'], beanName: 'kafkaTemplate' }],
            ['ObjectMapper'],
            [],
          ],
          expected: [],
        },
        {
          name: 'Multiple matching auto-configs',
          args: [
            [
              { name: 'A', requiredClasses: ['C1'], beanName: 'b1' },
              { name: 'B', requiredClasses: ['C2'], beanName: 'b2' },
            ],
            ['C1', 'C2'],
            [],
          ],
          expected: ['A', 'B'],
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class ConditionEvaluator {
    public record Candidate(String name, List<String> requiredClasses, String beanName) {}

    public List<String> selectAutoConfigs(List<Candidate> candidates, Set<String> classpath, Set<String> existingBeans) {
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class ConditionEvaluator {
    public record Candidate(String name, List<String> requiredClasses, String beanName) {}

    public List<String> selectAutoConfigs(List<Candidate> candidates, Set<String> classpath, Set<String> existingBeans) {
        return candidates.stream()
            .filter(c -> classpath.containsAll(c.requiredClasses()) && !existingBeans.contains(c.beanName()))
            .map(Candidate::name)
            .toList();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'containsAll', label: 'Kiểm tra đủ requiredClasses trên classpath' },
            { pattern: '!existingBeans\\.contains', label: 'Kiểm tra @ConditionalOnMissingBean' },
          ],
          mustNotContain: [
            { pattern: 'return List\\.of\\(\\)', label: 'Không trả về List.of() rỗng' },
          ],
        },
        junitTest: `@Test
void shouldMatchOnlyMissingBeanWithClassPresent() {
    var eval = new ConditionEvaluator();
    var res = eval.selectAutoConfigs(
        List.of(new ConditionEvaluator.Candidate("RedisAuto", List.of("RedisClient"), "redis")),
        Set.of("RedisClient"),
        Set.of());
    assertEquals(List.of("RedisAuto"), res);
}`,
      },
    },
  ],
  templates: [
    {
      id: 'spring-boot-prod-yaml-docker',
      title: 'Template: application-prod.yml + Dockerfile Layered JAR/CDS',
      filename: 'spring-boot-prod-template.md',
      content: `# application-prod.yml
server:
  shutdown: graceful
spring:
  threads.virtual.enabled: true
  lifecycle.timeout-per-shutdown-phase: 30s
  jpa.open-in-view: false
logging:
  structured.format.console: ecs

# Dockerfile (Layered JAR)
FROM eclipse-temurin:21-jre-alpine AS builder
WORKDIR /app
COPY target/app.jar app.jar
RUN java -Djarmode=tools -jar app.jar extract --layers --destination extracted

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /app/extracted/dependencies/ ./
COPY --from=builder /app/extracted/application/ ./
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-jar", "app.jar"]`,
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '🚀',
      title: 'Checklist khởi tạo dự án Spring Boot chuẩn',
      body: 'Dùng @ConfigurationProperties + @Validated trên Java record, tắt open-in-view, bật structured logging và đóng gói Layered JAR.',
    },
    {
      type: 'info',
      icon: '🔍',
      title: 'Debug Auto-Configuration',
      body: 'Khi nghi ngờ bean mặc định không được tạo, chạy với --debug để xem ConditionEvaluationReport.',
    },
  ],
  quiz: [
    {
      q: 'Từ Spring Boot 3+, danh sách Auto-Configuration class được khai báo ở file nào?',
      options: [
        'META-INF/spring.factories',
        'META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports',
        'src/main/resources/autoconfig.yml',
        'WEB-INF/web.xml',
      ],
      answer: 1,
      explain:
        'Spring Boot 3+ chuyển từ `spring.factories` sang `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports` để tối ưu nạp và hỗ trợ AOT.',
    },
    {
      q: 'Annotation nào cho phép ứng dụng vẫn dùng bean mặc định của Starter, nhưng tự nhường chỗ nếu developer tự khai báo bean cùng kiểu?',
      options: [
        '@Primary',
        '@ConditionalOnMissingBean',
        '@Lazy',
        '@DependsOn',
      ],
      answer: 1,
      explain:
        '@ConditionalOnMissingBean chỉ tạo bean mặc định khi trong ApplicationContext chưa có bean nào cùng tên/kiểu do user định nghĩa.',
    },
    {
      q: 'Lợi ích lớn nhất của @ConfigurationProperties + @Validated so với @Value là gì?',
      options: [
        'Không cần file application.yml',
        'Bind theo nhóm type-safe, hỗ trợ relaxed binding và fail-fast validation lúc startup',
        'Tự động mã hóa mật khẩu trong RAM',
        'Cho phép sửa config mà không cần restart',
      ],
      answer: 1,
      explain:
        '@ConfigurationProperties gom nhóm cấu hình thành object/record rõ ràng và @Validated giúp phát hiện config sai ngay khi khởi động.',
    },
    {
      q: 'Làm sao xem báo cáo chi tiết các Auto-Configuration đã bật hoặc bị loại khi khởi động Spring Boot?',
      options: [
        'Thêm cờ `--debug` hoặc `debug=true`',
        'Thêm cờ `--trace-sql`',
        'Xóa file pom.xml',
        'Bật `@Async` trên main class',
      ],
      answer: 0,
      explain:
        'Bật `--debug` in ra `ConditionEvaluationReport` (Positive matches và Negative matches).',
    },
    {
      q: 'Lợi ích chính của Layered JAR trong Docker khi deploy Spring Boot là gì?',
      options: [
        'Giảm kích thước code Java',
        'Tách dependencies ít thay đổi thành layer riêng để tận dụng Docker build cache',
        'Tự động chạy unit test',
        'Thay thế JVM',
      ],
      answer: 1,
      explain:
        'Layer `dependencies` được cache lại, nên mỗi lần sửa code app chỉ cần build/push layer `application` rất nhỏ.',
    },
  ],
};
