export default {
  slug: 'spring-internals-source-deep-dive',
  order: 14,
  title: 'Spring Internals: refresh(), doCreateBean & 3-Level Cache, AutoProxyCreator, DispatcherServlet & AOT',
  emoji: '🔬',
  description:
    'Đọc sâu mã nguồn Spring Framework: AbstractApplicationContext.refresh(), DefaultSingletonBeanRegistry với 3-Level Cache (singletonObjects, earlySingletonObjects, singletonFactories), AbstractAutoProxyCreator, TransactionAspectSupport và AOT processing.',
  project: {
    name: 'Mini Spring Engine (IoC + 3-Level Cache + AOP Proxy)',
    desc: 'Mô phỏng lõi `doCreateBean` với 3-Level Cache và `AbstractAutoProxyCreator` để hiểu tận gốc cách Spring giải quyết circular dependency.',
  },
  problems: [
    {
      icon: '🔄',
      title: 'Không hiểu vì sao Setter/Field Injection giải quyết được Circular Dependency nhưng Constructor thì không',
      desc: 'Constructor Injection cần dependency ngay lúc `createBeanInstance()`, trước khi bean kịp đưa `ObjectFactory` vào cache tầng 3.',
    },
    {
      icon: '🎭',
      title: 'Bối rối khi debug stacktrace dài của Spring AOP & TransactionAspectSupport',
      desc: 'Không biết điểm đặt breakpoint trong `AbstractAutoProxyCreator.wrapIfNecessary()` hoặc `TransactionAspectSupport.invokeWithinTransaction()`.',
    },
    {
      icon: '⚡',
      title: 'Không nắm được AOT (Ahead-of-Time) thay thế Reflection lúc runtime như thế nào',
      desc: 'Spring AOT sinh sẵn code Java đăng ký BeanDefinition lúc build để giảm startup time và bộ nhớ.',
    },
  ],
  concepts: [
    {
      name: 'AbstractApplicationContext.refresh()',
      icon: '🔄',
      explain:
        'Hàm `refresh()` là trái tim khởi động Spring: `prepareRefresh()` -> `obtainFreshBeanFactory()` -> `invokeBeanFactoryPostProcessors()` -> `registerBeanPostProcessors()` -> `onRefresh()` (khởi động Tomcat) -> `finishBeanFactoryInitialization()` (tạo toàn bộ non-lazy singletons).',
      tip: 'Đặt breakpoint tại `refresh()` để theo dõi toàn bộ quá trình boot của một ứng dụng Spring.',
      example: `// Thứ tự vàng: BFPP -> Register BPP -> Instantiate Singletons`,
    },
    {
      name: 'doCreateBean() & 3-Level Cache',
      icon: '🗄️',
      explain:
        '`DefaultSingletonBeanRegistry` giữ 3 Map: (1) `singletonObjects` (bean hoàn chỉnh); (2) `earlySingletonObjects` (bean đang tạo dở đã qua factory); (3) `singletonFactories` (`ObjectFactory` tạo sớm proxy nếu có circular ref).',
      tip: 'Constructor injection không dùng được 3-Level Cache vì chưa tạo xong instance để đưa vào `singletonFactories`.',
      example: `// 1. createBeanInstance -> 2. addSingletonFactory -> 3. populateBean -> 4. initializeBean`,
    },
    {
      name: 'AbstractAutoProxyCreator',
      icon: '🎭',
      explain:
        'Là `SmartInstantiationAwareBeanPostProcessor`. Nó tìm tất cả `Advisor` khớp với bean hiện tại (`findEligibleAdvisors`) và gọi `wrapIfNecessary()` ở bước `postProcessAfterInitialization` (hoặc sớm hơn qua `getEarlyBeanReference` nếu có circular dependency).',
      tip: 'Nếu một bean bị proxy sớm bởi `getEarlyBeanReference`, `postProcessAfterInitialization` sẽ không bọc proxy lần 2.',
      example: `// Breakpoint: AbstractAutoProxyCreator.wrapIfNecessary(bean, beanName, cacheKey)`,
    },
    {
      name: 'TransactionAspectSupport.invokeWithinTransaction()',
      icon: '💳',
      explain:
        'Mọi `@Transactional` đều đi qua `TransactionInterceptor.invoke()` -> `invokeWithinTransaction()`: đọc `@Transactional` attribute -> `createTransactionIfNecessary()` -> `invocation.proceedWithInvocation()` -> `completeTransactionAfterThrowing()` hoặc `commitTransactionAfterReturning()`.',
      tip: 'Đây là nơi quyết định rollback hay commit dựa trên `RuleBasedTransactionAttribute.rollbackOn(ex)`.',
      example: `// Breakpoint: TransactionAspectSupport.invokeWithinTransaction()`,
    },
    {
      name: 'Spring AOT Processing',
      icon: '⚡',
      explain:
        'Thay vì quét classpath và đọc annotation bằng reflection lúc runtime, `BeanFactoryInitializationAotProcessor` chạy lúc build để sinh ra các class `*__BeanDefinitions` và `RuntimeHints` cho reflection/proxy.',
      tip: 'AOT là nền tảng cho cả GraalVM Native Image lẫn JVM CDS tối ưu.',
      example: `mvn -Pnative spring-boot:process-aot`,
    },
    {
      name: 'DispatcherServlet.doDispatch() & FilterChainProxy',
      icon: '🚦',
      explain:
        'Trong Spring Web & Security: `FilterChainProxy.doFilter()` chạy chuỗi `SecurityFilterChain` trước; sau đó `DispatcherServlet.doDispatch()` tìm `HandlerExecutionChain` (Handler + Interceptors), gọi `HandlerAdapter.handle()` và xử lý exception qua `HandlerExceptionResolver`.',
      tip: 'Đặt breakpoint tại `DispatcherServlet.doDispatch` để xem toàn bộ vòng đời xử lý 1 HTTP request.',
      example: `// Breakpoint: DispatcherServlet.doDispatch(request, response)`,
    },
    {
      name: 'Tự dựng Mini-Spring (IoC + AOP + TX)',
      icon: '🛠️',
      explain:
        'Ghép 4 cơ chế cốt lõi: (1) Map BeanDefinition + Reflection tạo bean; (2) 3-Level Cache giải quyết circular ref; (3) Proxy.newProxyInstance bọc Advisor; (4) ThreadLocal giữ DB Connection cho `@Transactional`.',
      tip: 'Tự viết một mini-container ~150 dòng là cách nhanh nhất để hết "sợ" mã nguồn Spring.',
      example: `// IoC Map -> BeanPostProcessor -> Dynamic Proxy -> ThreadLocal TX`,
    },
  ],
  diagram: {
    title: 'Spring 3-Level Cache trong doCreateBean()',
    caption: 'singletonObjects -> earlySingletonObjects -> singletonFactories',
    nodes: [
      { id: 'l1', label: 'L1: singletonObjects', desc: 'Bean đã khởi tạo hoàn chỉnh', layer: 'c1' },
      { id: 'l2', label: 'L2: earlySingletonObjects', desc: 'Bean tạo dở (đã resolve proxy)', layer: 'c2' },
      { id: 'l3', label: 'L3: singletonFactories', desc: 'ObjectFactory -> getEarlyBeanReference', layer: 'c3' },
      { id: 'init', label: 'initializeBean + BPP', desc: 'Hoàn tất & đẩy lên L1', layer: 'out' },
    ],
    flows: [
      ['l3', 'l2', 'Circular ref hits L3'],
      ['l2', 'init', 'Populate & Initialize'],
      ['init', 'l1', 'Promote to L1'],
    ],
  },
  demos: [
    {
      id: 'spring-internals-3level-demo',
      label: 'Java: Mô phỏng cấu trúc 3-Level Cache',
      language: 'java',
      code: `import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.Supplier;

public class ThreeLevelCache {
    private final Map<String, Object> singletonObjects = new ConcurrentHashMap<>();
    private final Map<String, Object> earlySingletonObjects = new ConcurrentHashMap<>();
    private final Map<String, Supplier<Object>> singletonFactories = new ConcurrentHashMap<>();

    public Object getSingleton(String name) {
        Object bean = singletonObjects.get(name);
        if (bean == null) {
            bean = earlySingletonObjects.get(name);
            if (bean == null && singletonFactories.containsKey(name)) {
                bean = singletonFactories.remove(name).get();
                earlySingletonObjects.put(name, bean);
            }
        }
        return bean;
    }
}`,
    },
    {
      id: 'js-3level-cache-sim',
      label: 'JS: Mô phỏng 3-Level Cache Lookup',
      language: 'javascript',
      code: `function lookup3Level(l1, l2, l3, name) {
  if (l1.has(name)) return { hit: 'L1', value: l1.get(name) };
  if (l2.has(name)) return { hit: 'L2', value: l2.get(name) };
  if (l3.has(name)) {
    const early = l3.get(name)();
    l3.delete(name);
    l2.set(name, early);
    return { hit: 'L3', value: early };
  }
  return { hit: 'MISS', value: null };
}

const l1 = new Map(), l2 = new Map(), l3 = new Map([['orderSvc', () => 'Proxy(OrderSvc)']]);
console.log(JSON.stringify(lookup3Level(l1, l2, l3, 'orderSvc')));
console.log(JSON.stringify(lookup3Level(l1, l2, l3, 'orderSvc')));`,
    },
  ],
  codingChallenges: [
    {
      id: 'three-level-cache-lookup',
      title: 'Implement Spring 3-Level Cache Lookup',
      task: 'Viết hàm getSingleton3Level(l1, l2, l3, name) kiểm tra lần lượt `l1` -> `l2` -> `l3`. Nếu hit `l3` (hàm factory), gọi hàm đó để lấy early bean, xóa khỏi `l3`, lưu vào `l2`, và trả về `{ level: "L1"|"L2"|"L3"|"MISS", bean }`.',
      fnName: 'getSingleton3Level',
      starterCode: `function getSingleton3Level(l1, l2, l3, name) {
  // TODO: tra cứu L1 -> L2 -> L3
  return { level: 'MISS', bean: null };
}`,
      solution: `function getSingleton3Level(l1, l2, l3, name) {
  if (l1.has(name)) return { level: 'L1', bean: l1.get(name) };
  if (l2.has(name)) return { level: 'L2', bean: l2.get(name) };
  if (l3.has(name)) {
    const bean = l3.get(name)();
    l3.delete(name);
    l2.set(name, bean);
    return { level: 'L3', bean };
  }
  return { level: 'MISS', bean: null };
}`,
      hint: 'Khi hit L3, nhớ di chuyển từ `l3` sang `l2` để không gọi factory nhiều lần.',
      testCases: [
        {
          name: 'L3 promotes to L2 on second lookup',
          run: `(() => { const l1=new Map(), l2=new Map(), l3=new Map([['a',()=>'A']]); const r1=getSingleton3Level(l1,l2,l3,'a'); const r2=getSingleton3Level(l1,l2,l3,'a'); return r1.level + '->' + r2.level; })()`,
          expected: 'L3->L2',
        },
        {
          name: 'L1 hit directly',
          run: `(() => { const l1=new Map([['b','B']]), l2=new Map(), l3=new Map(); return getSingleton3Level(l1,l2,l3,'b').level; })()`,
          expected: 'L1',
        },
        {
          name: 'Cache miss returns MISS',
          run: `(() => { const l1=new Map(), l2=new Map(), l3=new Map(); return getSingleton3Level(l1,l2,l3,'missing').level; })()`,
          expected: 'MISS',
        },
      ],
      java: {
        starterCode: `import java.util.*;
import java.util.function.Supplier;

public class SingletonCache {
    public record Hit(String level, Object bean) {}

    public Hit get(Map<String, Object> l1, Map<String, Object> l2, Map<String, Supplier<Object>> l3, String name) {
        return new Hit("MISS", null);
    }
}`,
        solution: `import java.util.*;
import java.util.function.Supplier;

public class SingletonCache {
    public record Hit(String level, Object bean) {}

    public Hit get(Map<String, Object> l1, Map<String, Object> l2, Map<String, Supplier<Object>> l3, String name) {
        if (l1.containsKey(name)) return new Hit("L1", l1.get(name));
        if (l2.containsKey(name)) return new Hit("L2", l2.get(name));
        if (l3.containsKey(name)) {
            Object b = l3.remove(name).get();
            l2.put(name, b);
            return new Hit("L3", b);
        }
        return new Hit("MISS", null);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'l3\\.remove', label: 'Xóa factory khỏi L3 và promote lên L2' },
            { pattern: 'l2\\.put', label: 'Lưu early bean vào L2' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldPromoteFromL3ToL2() {
    var cache = new SingletonCache();
    Map<String, Object> l1 = new HashMap<>(), l2 = new HashMap<>();
    Map<String, Supplier<Object>> l3 = new HashMap<>(Map.of("a", () -> "A"));
    assertEquals("L3", cache.get(l1, l2, l3, "a").level());
    assertEquals("L2", cache.get(l1, l2, l3, "a").level());
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🔬',
      title: '4 điểm đặt Breakpoint vàng',
      body: 'AbstractApplicationContext.refresh(), DefaultSingletonBeanRegistry.doCreateBean(), AbstractAutoProxyCreator.wrapIfNecessary(), và TransactionAspectSupport.invokeWithinTransaction().',
    },
    {
      type: 'success',
      icon: '⚡',
      title: 'AOT + CDS cho Production',
      body: 'Spring AOT sinh sẵn code đăng ký bean lúc build, kết hợp AppCDS giúp giảm mạnh thời gian khởi động.',
    },
  ],
  quiz: [
    {
      q: 'Trong 3-Level Cache của Spring (`DefaultSingletonBeanRegistry`), tầng thứ 3 (`singletonFactories`) lưu trữ gì?',
      options: [
        'Các bean đã hoàn thiện 100%',
        'Các `ObjectFactory` để tạo sớm bean (hoặc AOP proxy) khi có circular dependency',
        'Các file application.yml',
        'Các HTTP session',
      ],
      answer: 1,
      explain:
        '`singletonFactories` lưu `ObjectFactory` gọi `getEarlyBeanReference()` nhằm trả về đúng proxy nếu có phụ thuộc vòng.',
    },
    {
      q: 'Trong `AbstractApplicationContext.refresh()`, bước nào chịu trách nhiệm tạo toàn bộ non-lazy singleton beans?',
      options: [
        'prepareRefresh()',
        'invokeBeanFactoryPostProcessors()',
        'finishBeanFactoryInitialization()',
        'destroyBeans()',
      ],
      answer: 2,
      explain:
        '`finishBeanFactoryInitialization(beanFactory)` gọi `preInstantiateSingletons()` để khởi tạo toàn bộ singleton.',
    },
    {
      q: 'Class nào trong Spring chịu trách nhiệm thực thi logic commit/rollback của `@Transactional`?',
      options: [
        'DispatcherServlet',
        'TransactionAspectSupport (qua TransactionInterceptor)',
        'AutoConfigurationImportSelector',
        'FilterChainProxy',
      ],
      answer: 1,
      explain:
        '`TransactionInterceptor` gọi `TransactionAspectSupport.invokeWithinTransaction()`.',
    },
    {
      q: 'Spring AOT (Ahead-of-Time) giúp tối ưu ứng dụng bằng cách nào?',
      options: [
        'Tăng kích thước thread pool',
        'Sinh sẵn code đăng ký BeanDefinition và RuntimeHints lúc build để giảm reflection lúc runtime',
        'Chuyển Java thành JavaScript',
        'Tắt toàn bộ Spring Security',
      ],
      answer: 1,
      explain:
        'AOT phân tích ứng dụng lúc build để loại bỏ phần lớn reflection và classpath scanning khi khởi động.',
    },
    {
      q: 'Method nào trong `DispatcherServlet` là trung tâm điều phối HandlerMapping, Interceptor và HandlerAdapter cho mỗi HTTP request?',
      options: [
        'doDispatch()',
        'refresh()',
        'wrapIfNecessary()',
        'doCreateBean()',
      ],
      answer: 0,
      explain:
        '`DispatcherServlet.doDispatch(HttpServletRequest, HttpServletResponse)` điều phối toàn bộ luồng xử lý request trong Spring MVC.',
    },
  ],
};
