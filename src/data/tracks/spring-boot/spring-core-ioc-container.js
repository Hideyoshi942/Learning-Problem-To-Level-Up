export default {
  slug: 'spring-core-ioc-container',
  order: 1,
  title: 'Spring Core Container: IoC, DI, Bean Lifecycle, Scopes & Events',
  emoji: '🌱',
  description:
    'Nắm vững IoC Container (BeanFactory vs ApplicationContext), cơ chế đăng ký Bean (@Component, @Bean, BeanRegistrar), @Configuration full vs lite mode, Bean Lifecycle, Circular Dependency, @Conditional và ApplicationEvent.',
  project: {
    name: 'Modular Plugin & Notification Registry Engine',
    desc: 'Xây dựng hệ thống đăng ký handler đa kênh dùng Constructor Injection, ObjectProvider, @ConditionalOnProperty và ApplicationEvent.',
  },
  problems: [
    {
      icon: '🔄',
      title: 'Circular Dependency làm sập ApplicationContext khi khởi động',
      desc: 'OrderService inject PaymentService và ngược lại qua Constructor Injection khiến Spring ném BeanCurrentlyInCreationException ngay lúc startup.',
    },
    {
      icon: '🧪',
      title: 'Inject Prototype Bean vào Singleton gây rò rỉ trạng thái',
      desc: 'RequestContextBean (@Scope("prototype")) được inject trực tiếp vào @Service singleton nên chỉ khởi tạo đúng 1 lần duy nhất, làm lẫn dữ liệu giữa các user.',
    },
    {
      icon: '⚡',
      title: 'Gọi @Bean method trong @Component (Lite Mode) tạo nhiều instance trùng',
      desc: 'Đặt @Bean bên trong @Component thay vì @Configuration(proxyBeanMethods = true) khiến mỗi lần gọi helper() tạo một object mới thay vì lấy singleton từ container.',
    },
  ],
  concepts: [
    {
      name: 'BeanFactory vs ApplicationContext',
      icon: '🏛️',
      explain:
        'BeanFactory (DefaultListableBeanFactory) là lõi IoC cơ bản chỉ lo tạo và nối bean (lazy). ApplicationContext kế thừa BeanFactory và bổ sung Environment/Profiles, MessageSource (i18n), ResourceLoader, ApplicationEventPublisher và tự động kích hoạt BeanPostProcessor khi refresh().',
      tip: 'Luôn dùng ApplicationContext; chỉ hiểu BeanFactory để nắm cơ chế lõi bên dưới.',
      example: `// ApplicationContext tự động đăng ký BeanPostProcessor & khởi tạo singleton
var ctx = SpringApplication.run(App.class, args);
OrderService svc = ctx.getBean(OrderService.class);`,
    },
    {
      name: '@Configuration: Full Mode vs Lite Mode',
      icon: '⚙️',
      explain:
        '@Configuration mặc định dùng proxyBeanMethods = true (Full Mode): Spring bọc class bằng CGLIB để chặn lời gọi giữa các @Bean method và trả về cùng một singleton instance. @Component chứa @Bean hoặc proxyBeanMethods = false là Lite Mode: gọi trực tiếp method sẽ tạo instance mới mỗi lần.',
      tip: 'Nếu các @Bean không gọi chéo nhau, đặt proxyBeanMethods = false để giảm chi phí CGLIB startup.',
      example: `@Configuration(proxyBeanMethods = false)
public class HttpConfig {
  @Bean RestClient restClient(RestClient.Builder b) { return b.build(); }
}`,
    },
    {
      name: 'Bean Lifecycle & BeanPostProcessor',
      icon: '🔁',
      explain:
        'Vòng đời Bean: Instantiate -> Populate Properties -> Aware interfaces -> BeanPostProcessor.postProcessBeforeInitialization -> @PostConstruct / InitializingBean -> BeanPostProcessor.postProcessAfterInitialization (nơi tạo AOP Proxy) -> Ready -> @PreDestroy.',
      tip: 'Không gọi method cần AOP (@Transactional, @Async) trong @PostConstruct vì proxy được bọc ở bước postProcessAfterInitialization.',
      example: `@PostConstruct
void warmUp() { /* Chạy sau DI, trước khi bean nhận traffic */ }`,
    },
    {
      name: 'Bean Scopes & Scoped Proxy',
      icon: '🎯',
      explain:
        'Singleton (1 instance/ApplicationContext) là mặc định. Prototype tạo mới mỗi lần getBean(). Request/Session/Application dành cho Web. Khi inject bean scope ngắn (request/prototype) vào singleton, phải dùng ObjectProvider<T> hoặc @Scope(proxyMode = ScopedProxyMode.TARGET_CLASS).',
      tip: 'Ưu tiên ObjectProvider<T>.getObject() để lấy instance mới rõ ràng, tránh proxy ẩn.',
      example: `private final ObjectProvider<CartSession> cartProvider;
public void addItem(Item i) { cartProvider.getObject().add(i); }`,
    },
    {
      name: 'Environment, @Profile & @Conditional',
      icon: '🎛️',
      explain:
        'Environment tổng hợp PropertySources (command-line, env vars, application.yml). @Profile và @Conditional (@ConditionalOnProperty, @ConditionalOnMissingBean) quyết định BeanDefinition nào được nạp vào container trước khi khởi tạo.',
      tip: 'Dùng @ConditionalOnMissingBean trong auto-configuration để user dễ dàng override bean mặc định.',
      example: `@Bean
@ConditionalOnMissingBean
Clock systemClock() { return Clock.systemUTC(); }`,
    },
    {
      name: 'ApplicationEvent & @EventListener',
      icon: '📣',
      explain:
        'ApplicationEventPublisher giúp decouple các module trong cùng process. Mặc định @EventListener chạy đồng bộ trong cùng thread của publisher; kết hợp @Async hoặc @TransactionalEventListener(phase = AFTER_COMMIT) để xử lý sau khi DB commit.',
      tip: 'Luôn ưu tiên @TransactionalEventListener(AFTER_COMMIT) cho tác vụ gửi email/event sau khi lưu DB.',
      example: `@TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
public void onOrderCreated(OrderCreatedEvent evt) { ... }`,
    },
    {
      name: 'Core APIs: SpEL, Resource & Conversion',
      icon: '🧰',
      explain:
        'Spring cung cấp `ResourceLoader` (`classpath:`, `file:`), `ConversionService` (chuyển đổi kiểu dữ liệu), `SpEL` (Spring Expression Language dùng trong `@Value` và `@PreAuthorize`), và `MessageSource` (i18n đa ngôn ngữ).',
      tip: 'Dùng `ConversionService` hoặc `Converter<S, T>` để tách logic parse kiểu dữ liệu khỏi Controller.',
      example: `@Value("#{systemProperties['user.region'] ?: 'VN'}") String region;`,
    },
    {
      name: 'BeanRegistrar (Spring 7) & JSpecify',
      icon: '🆕',
      explain:
        'Spring Framework 7 giới thiệu `BeanRegistrar` cho phép đăng ký bean theo chương trình gọn nhẹ hơn `ImportBeanDefinitionRegistrar` và hỗ trợ tốt AOT. Kết hợp `@NullMarked` của JSpecify để kiểm soát null-safety ở mức package.',
      tip: 'Ưu tiên JSpecify `@Nullable` / `@NullMarked` thay cho `org.springframework.lang.Nullable` cũ.',
      example: `// Spring 7: implements BeanRegistrar { public void register(BeanRegistry r, Environment env) { ... } }`,
    },
  ],
  diagram: {
    title: 'Spring IoC Container & Bean Lifecycle',
    caption: 'Từ BeanDefinition đến Singleton Ready & AOP Proxy',
    nodes: [
      { id: 'scan', label: 'Component Scan / @Bean', desc: 'Đọc metadata thành BeanDefinition', layer: 'input' },
      { id: 'bfpp', label: 'BeanFactoryPostProcessor', desc: 'Chỉnh sửa BeanDefinition trước khi tạo', layer: 'prep' },
      { id: 'create', label: 'Instantiate & DI', desc: 'Gọi constructor & inject dependencies', layer: 'build' },
      { id: 'bpp', label: 'BeanPostProcessor', desc: '@PostConstruct & bọc AOP Proxy', layer: 'init' },
      { id: 'ready', label: 'Singleton Pool Ready', desc: 'Bean sẵn sàng phục vụ & @PreDestroy', layer: 'out' },
    ],
    flows: [
      ['scan', 'bfpp', 'Load definitions'],
      ['bfpp', 'create', 'Instantiate'],
      ['create', 'bpp', 'Initialize & Proxy'],
      ['bpp', 'ready', 'Register in Context'],
    ],
  },
  demos: [
    {
      id: 'spring-ioc-provider-demo',
      label: 'Java: ObjectProvider & @ConditionalOnMissingBean',
      language: 'java',
      code: `import org.springframework.beans.factory.ObjectProvider;
import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.stereotype.Service;
import java.time.Clock;

@Configuration(proxyBeanMethods = false)
class CoreClockConfig {
    @Bean
    @ConditionalOnMissingBean
    Clock clock() {
        return Clock.systemUTC();
    }
}

@Service
class AuditService {
    private final ObjectProvider<RequestTrace> traceProvider;
    private final Clock clock;

    AuditService(ObjectProvider<RequestTrace> traceProvider, Clock clock) {
        this.traceProvider = traceProvider;
        this.clock = clock;
    }

    public String record(String action) {
        return traceProvider.getObject().id() + ":" + action + "@" + clock.instant();
    }
}
record RequestTrace(String id) {}`,
    },
    {
      id: 'js-ioc-container-sim',
      label: 'JS: Mô phỏng Mini IoC Container & Singleton vs Prototype',
      language: 'javascript',
      code: `class MiniContainer {
  constructor() {
    this.defs = new Map();
    this.singletons = new Map();
  }
  register(name, scope, factory) {
    this.defs.set(name, { scope, factory });
  }
  getBean(name) {
    const def = this.defs.get(name);
    if (!def) throw new Error('NoSuchBeanDefinition: ' + name);
    if (def.scope === 'singleton') {
      if (!this.singletons.has(name)) {
        this.singletons.set(name, def.factory(this));
      }
      return this.singletons.get(name);
    }
    return def.factory(this);
  }
}

let seq = 0;
const ctx = new MiniContainer();
ctx.register('clock', 'singleton', () => ({ id: ++seq }));
ctx.register('trace', 'prototype', () => ({ id: ++seq }));

console.log('singleton same:', ctx.getBean('clock') === ctx.getBean('clock'));
console.log('prototype same:', ctx.getBean('trace') === ctx.getBean('trace'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'mini-ioc-resolver',
      title: 'Mini IoC Bean Resolver & Cycle Detector',
      task: 'Viết hàm resolveBeanOrder(graph) nhận vào adjacency map { beanName: [deps...] } và trả về danh sách thứ tự khởi tạo hợp lệ (dependency đứng trước bean phụ thuộc). Nếu phát hiện circular dependency, ném Error("CircularDependency").',
      fnName: 'resolveBeanOrder',
      starterCode: `function resolveBeanOrder(graph) {
  // TODO: Topological sort phát hiện cycle
  return [];
}`,
      solution: `function resolveBeanOrder(graph) {
  const state = new Map(); // 0=unvisited, 1=visiting, 2=visited
  const order = [];
  function dfs(node) {
    const st = state.get(node) || 0;
    if (st === 1) throw new Error('CircularDependency');
    if (st === 2) return;
    state.set(node, 1);
    for (const dep of graph[node] || []) {
      dfs(dep);
    }
    state.set(node, 2);
    order.push(node);
  }
  for (const node of Object.keys(graph)) {
    dfs(node);
  }
  return order;
}`,
      hint: 'Dùng DFS 3 trạng thái (unvisited, visiting, visited). Nếu gặp node đang visiting nghĩa là có vòng lặp phụ thuộc.',
      testCases: [
        {
          name: 'Valid DAG order',
          args: [{ controller: ['service'], service: ['repo'], repo: [] }],
          expected: ['repo', 'service', 'controller'],
        },
        {
          name: 'Detects circular dependency',
          run: `(() => { try { resolveBeanOrder({ a: ['b'], b: ['a'] }); return 'NO_ERR'; } catch (e) { return e.message; } })()`,
          expected: 'CircularDependency',
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class BeanGraphResolver {
    public List<String> resolveOrder(Map<String, List<String>> graph) {
        // TODO: Topological sort và ném IllegalStateException nếu có cycle
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class BeanGraphResolver {
    public List<String> resolveOrder(Map<String, List<String>> graph) {
        Map<String, Integer> state = new HashMap<>();
        List<String> order = new ArrayList<>();
        for (String node : graph.keySet()) {
            dfs(node, graph, state, order);
        }
        return order;
    }

    private void dfs(String node, Map<String, List<String>> graph, Map<String, Integer> state, List<String> order) {
        int st = state.getOrDefault(node, 0);
        if (st == 1) throw new IllegalStateException("CircularDependency");
        if (st == 2) return;
        state.put(node, 1);
        for (String dep : graph.getOrDefault(node, List.of())) {
            dfs(dep, graph, state, order);
        }
        state.put(node, 2);
        order.add(node);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'IllegalStateException', label: 'Ném IllegalStateException khi phát hiện cycle' },
            { pattern: 'order\\.add', label: 'Thêm bean vào danh sách sau khi duyệt xong dependencies' },
          ],
          mustNotContain: [
            { pattern: 'return List\\.of\\(\\)', label: 'Không trả về List.of() rỗng' },
          ],
        },
        junitTest: `@Test
void shouldDetectCircularDependency() {
    var resolver = new BeanGraphResolver();
    assertThrows(IllegalStateException.class,
        () -> resolver.resolveOrder(Map.of("a", List.of("b"), "b", List.of("a"))));
}`,
      },
    },
  ],
  quiz: [
    {
      q: 'Điểm khác biệt chính của ApplicationContext so với BeanFactory là gì?',
      options: [
        'BeanFactory chỉ hỗ trợ XML, không hỗ trợ Java config',
        'ApplicationContext bổ sung Environment, Event, i18n, ResourceLoader và tự động kích hoạt BeanPostProcessor',
        'ApplicationContext chỉ tạo bean theo kiểu prototype',
        'BeanFactory không thể tạo singleton bean',
      ],
      answer: 1,
      explain:
        'ApplicationContext mở rộng BeanFactory với các tính năng enterprise (Events, i18n, Environment) và tự động đăng ký BeanPostProcessor khi refresh.',
    },
    {
      q: 'Khi inject một @Scope("prototype") bean vào một @Service singleton bằng Constructor Injection, điều gì xảy ra?',
      options: [
        'Spring tự tạo instance mới mỗi lần gọi method trên @Service',
        'Spring ném lỗi UnsatisfiedDependencyException',
        'Prototype bean chỉ được tạo đúng 1 lần lúc khởi tạo singleton',
        'Prototype bean tự chuyển thành request scope',
      ],
      answer: 2,
      explain:
        'Dependency của singleton chỉ được resolve 1 lần khi singleton khởi tạo. Muốn lấy instance mới mỗi lần, phải dùng ObjectProvider<T> hoặc ScopedProxyMode.',
    },
    {
      q: 'Trong @Configuration(proxyBeanMethods = false) (Lite Mode), chuyện gì xảy ra khi @Bean A gọi trực tiếp method @Bean B()?',
      options: [
        'CGLIB proxy chặn lại và trả về singleton B từ container',
        'Method B() chạy như hàm Java bình thường và tạo ra một instance mới mỗi lần gọi',
        'Spring ném BeanCreationException',
        'Spring tự động bật lại proxyBeanMethods = true',
      ],
      answer: 1,
      explain:
        'Ở Lite Mode không có CGLIB subclass proxy chặn lời gọi nội bộ, nên gọi B() trực tiếp sẽ tạo object mới thay vì lấy bean từ ApplicationContext.',
    },
    {
      q: 'Giai đoạn nào trong Bean Lifecycle là nơi Spring AOP bọc Proxy quanh target bean?',
      options: [
        'BeanFactoryPostProcessor.postProcessBeanFactory',
        'Constructor instantiation',
        'BeanPostProcessor.postProcessBeforeInitialization',
        'BeanPostProcessor.postProcessAfterInitialization',
      ],
      answer: 3,
      explain:
        'AbstractAutoProxyCreator là một BeanPostProcessor thực hiện bọc proxy ở bước postProcessAfterInitialization (sau khi @PostConstruct đã chạy).',
    },
    {
      q: 'Chuẩn annotation Null Safety được Spring Framework 7 khuyến nghị sử dụng là gì?',
      options: [
        'JSpecify (@NullMarked, @Nullable)',
        'javax.annotation.Nonnull',
        'Lombok @NonNull',
        'Không dùng annotation',
      ],
      answer: 0,
      explain:
        'Spring Framework 7 chuẩn hóa toàn bộ API theo JSpecify (`@NullMarked`, `@Nullable`).',
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '✅',
      title: 'Quy tắc vàng IoC',
      body: 'Luôn dùng Constructor Injection, đặt proxyBeanMethods = false khi các @Bean độc lập, và dùng ObjectProvider<T> thay vì inject trực tiếp Prototype vào Singleton.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận @PostConstruct',
      body: 'Không gọi @Transactional hay @Async bên trong @PostConstruct vì AOP Proxy được bọc ở bước postProcessAfterInitialization.',
    },
  ],
};
