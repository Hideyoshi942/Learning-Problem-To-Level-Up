export default {
  slug: 'spring-ioc-aop-transactions',
  order: 40,
  title: 'Spring IoC, AOP Proxy & @Transactional Production Traps',
  emoji: '🌱',
  description:
    'Hiểu sâu Bean Lifecycle, cơ chế CGLIB Proxy và xử lý triệt để các bẫy kinh điển của @Transactional: self-invocation, checked exception rollbackFor, REQUIRES_NEW và giữ DB connection khi gọi HTTP.',
  project:
    'Xây dựng Order & Payment Service đảm bảo tính toàn vẹn giao dịch (ACID) và không bao giờ làm cạn DB Connection Pool.',
  problems: [
    {
      icon: '🕳️',
      title: '@Transactional bị bỏ qua âm thầm khi Self-Invocation',
      desc: 'Method A() trong cùng class gọi this.methodB() có gắn @Transactional(propagation = REQUIRES_NEW), nhưng Spring AOP proxy bị bypass hoàn toàn khiến transaction không được tạo mới.'
    },
    {
      icon: '💸',
      title: 'Checked Exception không tự động Rollback',
      desc: 'PaymentService ném ra PaymentGatewayException (extends Exception) sau khi đã trừ tiền trong DB, nhưng @Transactional mặc định chỉ rollback với RuntimeException/Error.'
    },
    {
      icon: '⏳',
      title: 'Giữ DB Connection suốt thời gian gọi External HTTP API',
      desc: 'Đặt lời gọi REST/gRPC tới đối tác bên trong @Transactional khiến HikariCP connection bị giữ 3-5 giây mỗi request, làm sập toàn bộ DB pool khi có spike traffic.'
    }
  ],
  concepts: [
    {
      name: 'Spring Bean Lifecycle',
      icon: '🔄',
      explain:
        'Instantiation -> Populate Properties -> BeanNameAware/ApplicationContextAware -> BeanPostProcessor.postProcessBeforeInitialization -> @PostConstruct / InitializingBean -> BeanPostProcessor.postProcessAfterInitialization (nơi AOP Proxy được bọc) -> Ready -> @PreDestroy.',
      tip: 'Không gọi logic phụ thuộc vào AOP (@Transactional, @Async, @Cacheable) bên trong @PostConstruct vì lúc đó proxy có thể chưa hoàn tất.',
      example:
        '@PostConstruct\npublic void initCache() {\n  // Chạy sau khi DI hoàn tất, trước khi bean sẵn sàng phục vụ\n}'
    },
    {
      name: 'CGLIB Proxy vs JDK Dynamic Proxy',
      icon: '🎭',
      explain:
        'Spring Boot mặc định dùng CGLIB (subclassing) để tạo proxy cho bean. Mọi lời gọi từ bên ngoài đi qua Proxy -> TransactionInterceptor -> Target Method. Nếu gọi nội bộ bằng this.method(), lời gọi đi thẳng vào target object, bỏ qua Proxy.',
      tip: 'Để tránh self-invocation, hãy tách method cần transaction riêng sang một @Service khác (khuyến nghị) hoặc inject chính bean đó qua ObjectProvider.',
      example:
        '// Đúng: tách sang OrderAuditService\nauditService.saveAuditLog(orderId);'
    },
    {
      name: '@Transactional & rollbackFor',
      icon: '↩️',
      explain:
        'Mặc định @Transactional chỉ rollback khi gặp Unchecked Exception (RuntimeException, Error). Nếu ném Checked Exception (extends Exception), transaction vẫn COMMIT bình thường trừ khi khai báo rollbackFor = Exception.class.',
      tip: 'Luôn cấu hình @Transactional(rollbackFor = Exception.class) cho các nghiệp vụ tài chính/đơn hàng quan trọng.',
      example:
        '@Transactional(rollbackFor = Exception.class)\npublic void placeOrder(OrderReq req) throws BusinessException { ... }'
    },
    {
      name: 'Propagation.REQUIRED vs REQUIRES_NEW',
      icon: '🔀',
      explain:
        'REQUIRED (mặc định) dùng lại transaction hiện có hoặc tạo mới nếu chưa có. REQUIRES_NEW luôn tạm dừng (suspend) transaction cha, mượn thêm 1 DB connection mới từ pool để chạy transaction con độc lập.',
      tip: 'Cẩn thận deadlock connection pool nếu dùng REQUIRES_NEW khi pool nhỏ (ví dụ HikariCP max=10 mà 10 thread đều giữ connection cha và chờ connection con).',
      example:
        '@Transactional(propagation = Propagation.REQUIRES_NEW)\npublic void recordPaymentAttempt(String txId) { ... }'
    },
    {
      name: 'Transaction Scope vs External I/O',
      icon: '🌐',
      explain:
        'Database transaction giữ một physical connection từ HikariCP suốt từ lúc bắt đầu đến khi commit/rollback. Tuyệt đối không gọi HTTP API, gửi email, hoặc xử lý file nặng bên trong @Transactional.',
      tip: 'Dùng TransactionTemplate để thu hẹp phạm vi transaction chỉ bọc quanh các thao tác DB, tách external HTTP call ra ngoài.',
      example:
        'var quote = externalClient.fetchQuote(req); // Ngoài TX\ntransactionTemplate.executeWithoutResult(status -> orderRepo.save(quote));'
    }
  ],
  demos: [
    {
      id: 'spring-tx-scope-demo',
      label: 'Java: Tách External HTTP Call khỏi TransactionTemplate',
      language: 'java',
      code: `import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

@Service
public class OrderCheckoutService {
    private final TransactionTemplate txTemplate;

    public OrderCheckoutService(TransactionTemplate txTemplate) {
        this.txTemplate = txTemplate;
    }

    public String checkout(String orderId) {
        // 1. Gọi External Payment API ngoài Transaction (không giữ DB connection)
        String paymentRef = "PAY-" + orderId;

        // 2. Chỉ mở DB Transaction cho bước ghi dữ liệu nhanh
        txTemplate.executeWithoutResult(status -> {
            // orderRepository.markPaid(orderId, paymentRef);
        });
        return paymentRef;
    }
}`
    },
    {
      id: 'js-proxy-self-invocation-sim',
      label: 'JS Simulation: AOP Proxy vs Self-Invocation',
      language: 'javascript',
      code: `function createTxProxy(target) {
  return {
    placeOrder() {
      console.log('[Proxy] Begin TX 1');
      // Self-invocation: gọi thẳng target.saveAudit() sẽ bỏ qua proxy!
      target.placeOrder();
      console.log('[Proxy] Commit TX 1');
    },
    saveAudit() {
      console.log('[Proxy] Begin REQUIRES_NEW TX 2');
      target.saveAudit();
      console.log('[Proxy] Commit TX 2');
    }
  };
}

const service = {
  placeOrder() {
    console.log('Executing placeOrder');
    this.saveAudit(); // Bypass proxy!
  },
  saveAudit() {
    console.log('Executing saveAudit');
  }
};

createTxProxy(service).placeOrder();`
    }
  ],
  exercises: [
    {
      id: 'fix-spring-tx',
      title: 'Sửa lỗi Self-Invocation & Checked Exception Rollback',
      buggyCode: `function processOrder(hasCheckedError) {
  const logs = [];
  // Lỗi 1: gọi nội bộ không qua proxy -> thiếu BEGIN_TX_2
  logs.push('BEGIN_TX_1');
  logs.push('SAVE_ORDER');
  if (hasCheckedError) {
    // Lỗi 2: checked exception không rollback nếu thiếu rollbackFor
    logs.push('COMMIT_TX_1');
  } else {
    logs.push('COMMIT_TX_1');
  }
  return logs.join(' -> ');
}
console.log(processOrder(true));`,
      expectedOutput: 'BEGIN_TX_1 -> SAVE_ORDER -> BEGIN_TX_2 -> SAVE_AUDIT -> COMMIT_TX_2 -> ROLLBACK_TX_1',
      solution: `function processOrder(hasCheckedError) {
  const logs = [];
  logs.push('BEGIN_TX_1');
  logs.push('SAVE_ORDER');
  // Gọi qua AuditService proxy (REQUIRES_NEW)
  logs.push('BEGIN_TX_2');
  logs.push('SAVE_AUDIT');
  logs.push('COMMIT_TX_2');
  if (hasCheckedError) {
    logs.push('ROLLBACK_TX_1');
  } else {
    logs.push('COMMIT_TX_1');
  }
  return logs.join(' -> ');
}
console.log(processOrder(true));`,
      hint: 'Đảm bảo AuditService được gọi qua proxy (tạo TX_2 độc lập) và TX_1 phải ROLLBACK khi gặp checked exception (nhờ rollbackFor = Exception.class).',
      java: {
        buggyCode: `@Service
public class OrderService {
    @Transactional
    public void placeOrder() throws Exception {
        saveOrder();
        this.saveAuditLog(); // Bug: self-invocation
        throw new Exception("Payment failed"); // Bug: checked exception not rolled back
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveAuditLog() { }
}`,
        solution: `@Service
public class OrderService {
    private final AuditService auditService;

    public OrderService(AuditService auditService) {
        this.auditService = auditService;
    }

    @Transactional(rollbackFor = Exception.class)
    public void placeOrder() throws Exception {
        saveOrder();
        auditService.saveAuditLog();
        throw new Exception("Payment failed");
    }

    private void saveOrder() { }
}`,
        checks: {
          mustContain: ['rollbackFor = Exception.class', 'auditService.saveAuditLog()'],
          mustNotContain: ['this.saveAuditLog()']
        },
        junitTest: `@Test
void shouldRollbackOnCheckedExceptionAndInvokeAuditViaProxy() {
    assertThrows(Exception.class, () -> orderService.placeOrder());
    verify(auditService).saveAuditLog();
}`
      }
    }
  ],
  quiz: [
    {
      q: 'Tại sao gọi this.methodB() bên trong cùng một Spring @Service lại làm @Transactional trên methodB() không có tác dụng?',
      options: [
        'Vì Spring không hỗ trợ 2 method @Transactional trong cùng 1 class',
        'Vì lời gọi this.methodB() đi thẳng vào target object, bỏ qua CGLIB/JDK Proxy',
        'Vì methodB() phải là static',
        'Vì JVM không cho phép nested transaction'
      ],
      answer: 1,
      explain:
        'Spring AOP hoạt động bằng cách bọc bean trong một Proxy. Gọi qua `this` sẽ bypass Proxy nên TransactionInterceptor không được kích hoạt.'
    },
    {
      q: 'Mặc định @Transactional sẽ rollback khi nào?',
      options: [
        'Khi ném bất kỳ Exception nào kể cả Checked Exception',
        'Chỉ khi ném RuntimeException (Unchecked) hoặc Error',
        'Chỉ khi gọi TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()',
        'Chỉ khi ném SQLException'
      ],
      answer: 1,
      explain:
        'Mặc định Spring chỉ rollback với Unchecked Exception (RuntimeException, Error). Muốn rollback với Checked Exception phải thêm `rollbackFor = Exception.class`.'
    },
    {
      q: 'Rủi ro lớn nhất khi lạm dụng Propagation.REQUIRES_NEW là gì?',
      options: [
        'Làm chậm CPU do tạo nhiều thread',
        'Gây cạn kiệt DB Connection Pool và deadlock vì mỗi thread giữ 2 connections cùng lúc',
        'Không thể dùng chung với Hibernate',
        'Làm mất dữ liệu trong Redis'
      ],
      answer: 1,
      explain:
        'REQUIRES_NEW tạm dừng transaction cha (vẫn giữ connection cha) và xin thêm 1 connection mới cho transaction con, dễ gây pool exhaustion.'
    },
    {
      q: 'Giải pháp nào tốt nhất để tránh giữ DB connection khi cần gọi External HTTP API trong luồng xử lý?',
      options: [
        'Tăng HikariCP maximum-pool-size lên 500',
        'Dùng @Transactional(timeout = 60)',
        'Tách External HTTP call ra ngoài @Transactional hoặc dùng TransactionTemplate chỉ bọc phần ghi DB',
        'Chuyển sang dùng MyISAM'
      ],
      answer: 2,
      explain:
        'Giữ transaction ngắn nhất có thể bằng cách thực hiện HTTP I/O bên ngoài transaction, chỉ mở transaction khi đọc/ghi DB.'
    }
  ]
};
