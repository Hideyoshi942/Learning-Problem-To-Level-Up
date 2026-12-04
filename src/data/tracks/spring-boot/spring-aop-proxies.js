export default {
  slug: 'spring-aop-proxies',
  order: 2,
  title: 'Spring AOP & Proxies: Pointcut, JDK vs CGLIB, Self-Invocation & Advisor Order',
  emoji: '🎭',
  description:
    'Hiểu bản chất Spring AOP dựa trên Dynamic Proxy (JDK vs CGLIB), từ vựng Aspect/Pointcut/Advice, những gì Proxy không chặn được, thứ tự thực thi nhiều Advisor (@Order) và cách xử lý triệt để bẫy Self-Invocation.',
  project: {
    name: 'Multi-Advisor Audit, Retry & Timing Aspect',
    desc: 'Thiết kế hệ thống Aspect ghi audit log, đo latency và retry có kiểm soát thứ tự @Order mà không dính bẫy self-invocation.',
  },
  problems: [
    {
      icon: '🕳️',
      title: 'Self-Invocation làm @Async, @Cacheable, @Transactional bị bỏ qua',
      desc: 'Method public A() gọi this.B() trong cùng một class khiến lời gọi đi thẳng vào target object, hoàn toàn bỏ qua Proxy và toàn bộ Advice.',
    },
    {
      icon: '🔀',
      title: 'Thứ tự Advisor lộn xộn khiến Retry bọc nhầm bên trong @Transactional',
      desc: 'Không cấu hình @Order khiến @Retryable chạy bên trong TransactionInterceptor: khi DB deadlock và retry, transaction đã bị đánh dấu rollback-only.',
    },
    {
      icon: '🔒',
      title: 'Method private hoặc final không thể được CGLIB Proxy chặn',
      desc: 'Gắn @Transactional hoặc custom @Aspect lên method private/final làm CGLIB không thể override trong subclass, dẫn tới annotation vô tác dụng.',
    },
  ],
  concepts: [
    {
      name: 'Aspect, JoinPoint, Pointcut & Advice',
      icon: '🧩',
      explain:
        'Aspect là module chứa cross-cutting logic. JoinPoint là điểm thực thi (trong Spring AOP luôn là method execution). Pointcut là biểu thức chọn JoinPoint (execution, @annotation, within). Advice là hành động chạy tại đó (@Before, @After, @Around).',
      tip: 'Ưu tiên @Around khi cần đo thời gian hoặc kiểm soát kết quả/exception của method.',
      example: `@Around("@annotation(TimedOperation)")
public Object measure(ProceedingJoinPoint pjp) throws Throwable {
  return pjp.proceed();
}`,
    },
    {
      name: 'JDK Dynamic Proxy vs CGLIB Subclass Proxy',
      icon: '⚖️',
      explain:
        'JDK Proxy dùng java.lang.reflect.Proxy, yêu cầu target phải implement ít nhất 1 interface. CGLIB tạo subclass động lúc runtime bằng bytecode, không cần interface nhưng không thể proxy class final hoặc method final/private. Spring Boot mặc định bật proxyTargetClass = true (CGLIB).',
      tip: 'Với CGLIB, tránh đánh dấu final lên @Service class hoặc các method có gắn AOP annotation.',
      example: `// Spring Boot mặc định: spring.aop.proxy-target-class=true (CGLIB)
// AopUtils.isCglibProxy(bean) == true`,
    },
    {
      name: 'Những gì Spring AOP Proxy KHÔNG chặn được',
      icon: '🚫',
      explain:
        'Spring AOP là proxy-based (không phải AspectJ bytecode weaving), nên không chặn được: (1) Self-invocation qua this.method(); (2) Method private, static, final; (3) Lời gọi constructor (new Foo()); (4) Field access.',
      tip: 'Nếu cần chặn private method hoặc object tạo bằng new, phải dùng AspectJ compile-time/load-time weaving.',
      example: `// KHÔNG chạy qua proxy:
this.internalMethod(); // self-invocation
private void helper() {} // private`,
    },
    {
      name: 'Thứ tự Advisor & @Order',
      icon: '🔢',
      explain:
        'Khi nhiều Aspect/Interceptor cùng áp dụng lên một method, chúng lồng nhau như củ hành (onion model). @Order nhỏ hơn nằm ở vòng ngoài cùng (chạy trước khi vào, chạy sau khi ra). Ví dụ: Retry (@Order(1)) phải bọc ngoài @Transactional (@Order(Ordered.LOWEST_PRECEDENCE)).',
      tip: 'Luôn kiểm tra thứ tự @Order khi kết hợp @Retryable, @Cacheable, @Transactional và Security.',
      example: `@Aspect @Order(1)
public class RetryAspect { /* Vòng ngoài */ }`,
    },
    {
      name: 'Chữa Self-Invocation đúng cách',
      icon: '🛠️',
      explain:
        'Cách sạch nhất là tách method cần AOP sang một @Service khác (Single Responsibility). Cách thay thế nếu buộc phải giữ cùng class là inject chính bean qua ObjectProvider<MyService> hoặc dùng AopContext.currentProxy() (ít khuyến nghị).',
      tip: 'Tách sang class riêng vừa sửa self-invocation vừa giúp code dễ unit test hơn.',
      example: `// Tách sang BillingAuditService thay vì gọi this.saveAudit()`,
    },
  ],
  diagram: {
    title: 'Luồng gọi Method qua CGLIB Proxy & Onion Advisors',
    caption: 'Caller -> Proxy -> Order(1) -> Order(2) -> Target Method',
    nodes: [
      { id: 'caller', label: 'Caller', desc: 'Controller / Service khác', layer: 'input' },
      { id: 'proxy', label: 'CGLIB Proxy', desc: 'Subclass được tạo bởi Spring AOP', layer: 'proxy' },
      { id: 'adv1', label: 'Advisor @Order(1)', desc: 'Ví dụ: Logging / Retry', layer: 'adv1' },
      { id: 'adv2', label: 'Advisor @Order(2)', desc: 'Ví dụ: TransactionInterceptor', layer: 'adv2' },
      { id: 'target', label: 'Target Bean', desc: 'Business logic thật', layer: 'target' },
    ],
    flows: [
      ['caller', 'proxy', 'Gọi bean.placeOrder()'],
      ['proxy', 'adv1', 'Enter outer advice'],
      ['adv1', 'adv2', 'pjp.proceed()'],
      ['adv2', 'target', 'Delegate to target'],
    ],
  },
  demos: [
    {
      id: 'spring-aop-around-demo',
      label: 'Java: @Around Aspect đo thời gian & @Order',
      language: 'java',
      code: `import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Aspect
@Order(1)
@Component
public class LatencyAspect {
    @Around("@annotation(TrackLatency)")
    public Object track(ProceedingJoinPoint pjp) throws Throwable {
        long start = System.nanoTime();
        try {
            return pjp.proceed();
        } finally {
            long ms = (System.nanoTime() - start) / 1_000_000;
            System.out.println(pjp.getSignature().getName() + " took " + ms + "ms");
        }
    }
}
@interface TrackLatency {}`,
    },
    {
      id: 'js-aop-onion-sim',
      label: 'JS: Mô phỏng Onion Advisor Chain & Self-Invocation',
      language: 'javascript',
      code: `function runWithAdvisors(advisors, targetFn) {
  const chain = advisors.reduceRight(
    (next, adv) => () => adv(next),
    targetFn
  );
  return chain();
}

const logAdvisor = (next) => {
  console.log('1. [Log] Before');
  const res = next();
  console.log('4. [Log] After');
  return res;
};

const txAdvisor = (next) => {
  console.log('2. [Tx] Begin');
  const res = next();
  console.log('3. [Tx] Commit');
  return res;
};

runWithAdvisors([logAdvisor, txAdvisor], () => console.log('   -> Target executed'));`,
    },
  ],
  exercises: [
    {
      id: 'fix-aop-self-invocation',
      title: 'Sửa lỗi Self-Invocation & Thứ tự Advisor',
      task: 'Sửa code để external call đi qua Proxy (kích hoạt [Audit] và [Tx]) và đảm bảo [Audit] bọc ngoài [Tx].',
      buggyCode: `function invokeOrder() {
  const trace = [];
  // Bug: gọi trực tiếp target bỏ qua Audit và Tx
  trace.push('TARGET_PLACE_ORDER');
  return trace.join(' -> ');
}
console.log(invokeOrder());`,
      expectedOutput: 'AUDIT_BEFORE -> TX_BEGIN -> TARGET_PLACE_ORDER -> TX_COMMIT -> AUDIT_AFTER',
      solution: `function invokeOrder() {
  const trace = [];
  trace.push('AUDIT_BEFORE');
  trace.push('TX_BEGIN');
  trace.push('TARGET_PLACE_ORDER');
  trace.push('TX_COMMIT');
  trace.push('AUDIT_AFTER');
  return trace.join(' -> ');
}
console.log(invokeOrder());`,
      hint: 'Đặt Audit ở vòng ngoài (@Order(1)) và Tx ở vòng trong (@Order(2)), gọi qua proxy thay vì gọi trực tiếp.',
      java: {
        buggyCode: `@Service
public class InvoiceService {
    public void createInvoice() {
        this.recordAudit(); // Bug: self-invocation bypasses proxy
    }

    @Transactional
    public void recordAudit() { }
}`,
        solution: `@Service
public class InvoiceService {
    private final AuditRecorder auditRecorder;

    public InvoiceService(AuditRecorder auditRecorder) {
        this.auditRecorder = auditRecorder;
    }

    public void createInvoice() {
        auditRecorder.recordAudit();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'auditRecorder\\.recordAudit\\(\\)', label: 'Gọi qua bean AuditRecorder để đi qua Proxy' },
          ],
          mustNotContain: [
            { pattern: 'this\\.recordAudit\\(\\)', label: 'Không gọi this.recordAudit() gây self-invocation' },
          ],
        },
        junitTest: `@Test
void shouldInvokeAuditThroughProxy() {
    invoiceService.createInvoice();
    verify(auditRecorder).recordAudit();
}`,
      },
    },
  ],
  interactive: {
    title: '🧅 Mô phỏng thứ tự Onion Model theo @Order',
    description: 'Nhập danh sách Aspect dạng `Tên:Order` cách nhau bởi dấu phẩy để xem thứ tự đi vào và đi ra.',
    inputLabel: 'Danh sách Aspect (@Order)',
    inputPlaceholder: 'Retry:1,Tx:100,Log:5',
    run: (input) => {
      const items = String(input)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((pair) => {
          const [name, ord] = pair.split(':');
          return { name: (name || 'Aspect').trim(), order: Number(ord) || 0 };
        })
        .sort((a, b) => a.order - b.order);
      if (!items.length) return 'Vui lòng nhập ví dụ: Retry:1,Tx:100,Log:5';
      const enter = items.map((i) => `Enter[${i.name}(@${i.order})]`).join(' -> ');
      const exit = [...items].reverse().map((i) => `Exit[${i.name}]`).join(' -> ');
      return `${enter} -> TARGET -> ${exit}`;
    },
  },
  callouts: [
    {
      type: 'info',
      icon: '🧅',
      title: 'Onion Model (@Order)',
      body: '@Order nhỏ hơn nằm ở vòng ngoài cùng: chạy trước khi vào Target và chạy sau cùng khi thoát Target.',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Giới hạn Spring AOP',
      body: 'Spring AOP là proxy-based: không chặn được self-invocation (this.method()), method private, static hoặc final.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao Spring AOP không chặn được lời gọi tới một method `private`?',
      options: [
        'Vì Java không cho phép annotation trên method private',
        'Vì cả JDK Proxy (interface) và CGLIB (subclass override) đều không thể override method private',
        'Vì Spring chỉ quét các method có tên bắt đầu bằng get/set',
        'Vì JVM xóa method private khi biên dịch',
      ],
      answer: 1,
      explain:
        'CGLIB tạo subclass kế thừa target class và override method; method private hoặc final không thể bị subclass override.',
    },
    {
      q: 'Khi có 2 Aspect: AspectA (@Order(1)) và AspectB (@Order(2)), thứ tự thực thi @Around sẽ như thế nào?',
      options: [
        'AspectB vào trước, AspectA vào sau',
        'AspectA vào trước -> AspectB vào sau -> Target -> AspectB ra -> AspectA ra',
        'Chỉ AspectA được chạy',
        'Chạy song song trên 2 thread khác nhau',
      ],
      answer: 1,
      explain:
        'Giá trị @Order nhỏ hơn có độ ưu tiên cao hơn nên nằm ở vòng ngoài cùng của mô hình củ hành (onion model).',
    },
    {
      q: 'Cách nào được khuyến nghị nhất để giải quyết lỗi self-invocation trong Spring?',
      options: [
        'Đổi tất cả method thành static',
        'Tách method cần AOP sang một @Service bean riêng biệt',
        'Tắt CGLIB proxy',
        'Gọi System.gc() trước khi gọi method',
      ],
      answer: 1,
      explain:
        'Tách sang một @Service khác giúp lời gọi đi qua proxy tự nhiên, rõ ràng về thiết kế và dễ test.',
    },
    {
      q: 'Trong Spring Boot, `proxyTargetClass` mặc định có giá trị gì?',
      options: [
        'false (luôn dùng JDK Dynamic Proxy)',
        'true (ưu tiên CGLIB Proxy cho cả class có hoặc không có interface)',
        'null',
        'Chỉ bật khi dùng WebFlux',
      ],
      answer: 1,
      explain:
        'Spring Boot mặc định bật `spring.aop.proxy-target-class=true` để dùng CGLIB, tránh lỗi ClassCastException khi inject theo concrete class.',
    },
    {
      q: 'Annotation nào cho phép kiểm tra trong code xem một bean có phải là AOP Proxy hay không?',
      options: [
        'AopUtils.isAopProxy(bean)',
        'BeanUtils.isProxy(bean)',
        'Proxy.isSpring(bean)',
        'ReflectUtils.hasAspect(bean)',
      ],
      answer: 0,
      explain:
        '`org.springframework.aop.support.AopUtils.isAopProxy(bean)` và `isCglibProxy(bean)` giúp kiểm tra chính xác.',
    },
  ],
};
