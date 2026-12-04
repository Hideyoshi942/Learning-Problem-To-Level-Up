export default {
  slug: 'spring-architecture-modulith',
  order: 11,
  title: 'Architecture with Spring: Hexagonal, Spring Modulith, ArchUnit, DDD & Modular Monolith',
  emoji: '🏛️',
  description:
    'Tổ chức kiến trúc ứng dụng Spring bền vững: Layered vs Hexagonal (Ports & Adapters) vs Package-by-Feature, Spring Modulith (@ApplicationModule, Event Publication Registry), ArchUnit và Modular Monolith trước khi tách Microservices.',
  project: {
    name: 'Spring Modulith E-Commerce Core',
    desc: 'Tách ứng dụng thành các module độc lập (orders, inventory, billing) giao tiếp qua Application Events và kiểm chứng ranh giới bằng ApplicationModules.verify().',
  },
  problems: [
    {
      icon: '🍝',
      title: 'Big Ball of Mud: Module A gọi thẳng vào Repository nội bộ của Module B',
      desc: 'Tổ chức package theo tầng kỹ thuật (`controller/`, `service/`, `repository/`) khiến mọi service chọc thẳng vào bảng DB của nhau, không thể tách rời.',
    },
    {
      icon: '🕸️',
      title: 'Tách Microservices quá sớm khi domain chưa rõ ràng',
      desc: 'Đội nhỏ 5 người tách thành 12 microservice gây bùng nổ độ phức tạp mạng, distributed transaction và vận hành.',
    },
    {
      icon: '💥',
      title: 'Mất event nội bộ giữa các module khi server restart',
      desc: 'Dùng ApplicationEventPublisher thông thường nhưng worker xử lý async chưa kịp chạy thì pod bị restart.',
    },
  ],
  concepts: [
    {
      name: 'Package-by-Feature vs Layered Architecture',
      icon: '📁',
      explain:
        'Layered (`controller`, `service`, `repository`) nhóm theo kỹ thuật nên các feature bị xé lẻ. Package-by-Feature (`order/`, `payment/`, `inventory/`) gom mọi thứ của 1 nghiệp vụ lại, giúp giới hạn phạm vi truy cập (package-private).',
      tip: 'Trong Spring, class không cần `public` nếu chỉ dùng nội bộ trong cùng package/module.',
      example: `com.app.orders/ (OrderService public, OrderRepository package-private)`,
    },
    {
      name: 'Hexagonal Architecture (Ports & Adapters)',
      icon: '⬡',
      explain:
        'Đặt Domain & Application Core ở trung tâm, không phụ thuộc Spring/JPA. Giao tiếp với bên ngoài qua Ports (Java interfaces) và Adapters (Web Controller, JPA Adapter, Kafka Adapter).',
      tip: 'Chỉ áp dụng Hexagonal thuần khiết cho core domain phức tạp; với CRUD đơn giản, giữ gọn nhẹ để tránh boilerplate.',
      example: `// Core định nghĩa PaymentPort; Infrastructure implement bằng StripePaymentAdapter`,
    },
    {
      name: 'Spring Modulith & ApplicationModules.verify()',
      icon: '🧱',
      explain:
        'Spring Modulith coi mỗi top-level package dưới main class là một Module. Các subpackage bên trong (như `internal/`) bị ẩn hoàn toàn. `ApplicationModules.of(App.class).verify()` kiểm tra không có phụ thuộc vòng và không vi phạm ranh giới.',
      tip: 'Dùng `@ApplicationModuleListener` để xử lý event giữa các module với Event Publication Registry lưu xuống DB.',
      example: `@Test
void verifyModularity() {
  ApplicationModules.of(ShopApplication.class).verify();
}`,
    },
    {
      name: 'DDD Tactical Patterns trong Spring',
      icon: '💎',
      explain:
        'Aggregate Root bảo vệ invariant nghiệp vụ và chỉ tham chiếu Aggregate khác qua ID (không giữ JPA `@ManyToOne` xuyên module). Domain Event ghi nhận sự kiện đã xảy ra.',
      tip: 'Aggregate nên nhỏ gọn để tránh contention lock khi nhiều người cùng sửa.',
      example: `// Order chỉ giữ customerId (UUID/Long) thay vì @ManyToOne Customer`,
    },
    {
      name: 'ArchUnit Rules trong CI',
      icon: '📐',
      explain:
        'ArchUnit kiểm tra các ràng buộc kiến trúc ở mức bytecode ngay trong unit test: cấm cyclic dependencies giữa các slice (`slices().matching("com.app.(*)..").should().beFreeOfCycles()`), cấm Controller gọi Repository.',
      tip: 'Kết hợp Spring Modulith `ApplicationModules.verify()` với ArchUnit để bảo vệ ranh giới lâu dài.',
      example: `slices().matching("com.app.(*)..").should().beFreeOfCycles();`,
    },
    {
      name: 'API Versioning & Contract Evolution',
      icon: '📜',
      explain:
        'Giữ backward compatibility cho API công khai bằng URI versioning (`/api/v1/...`), header versioning hoặc Expand-Contract schema evolution; tách DTO API khỏi Domain Entity để thay đổi nội bộ không làm gãy client.',
      tip: 'Luôn thêm field mới dạng optional trước khi xóa field cũ ở phiên bản sau.',
      example: `@RequestMapping("/api/v1/orders")`,
    },
  ],
  diagram: {
    title: 'Spring Modulith: Ranh giới Module & Event Publication',
    caption: 'Module A -> Domain Event (DB Outbox) -> Module B (@ApplicationModuleListener)',
    nodes: [
      { id: 'modA', label: 'Module Orders', desc: 'API công khai + internal/', layer: 'm1' },
      { id: 'reg', label: 'Event Publication Registry', desc: 'Lưu event bền vững trong DB', layer: 'db' },
      { id: 'modB', label: 'Module Inventory', desc: '@ApplicationModuleListener', layer: 'm2' },
      { id: 'arch', label: 'Modulith / ArchUnit Verify', desc: 'Chặn phụ thuộc chéo trái phép', layer: 'test' },
    ],
    flows: [
      ['modA', 'reg', 'Publish Domain Event'],
      ['reg', 'modB', 'Async @ApplicationModuleListener'],
      ['modA', 'arch', 'CI Boundary Check'],
    ],
  },
  demos: [
    {
      id: 'spring-modulith-demo',
      label: 'Java: @ApplicationModuleListener & Verify Test',
      language: 'java',
      code: `import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.stereotype.Component;

@Component
class InventoryEventListener {
    @ApplicationModuleListener
    void on(OrderPlacedEvent event) {
        // Tự động chạy @Async + @Transactional(REQUIRES_NEW) sau khi Order commit
        System.out.println("Reserving stock for order " + event.orderId());
    }
}
record OrderPlacedEvent(String orderId) {}`,
    },
    {
      id: 'js-module-boundary-sim',
      label: 'JS: Mô phỏng Kiểm tra Ranh giới Module',
      language: 'javascript',
      code: `function checkImports(edges) {
  const violations = [];
  for (const [from, to] of edges) {
    if (to.includes('.internal.') && from.split('.')[0] !== to.split('.')[0]) {
      violations.push(from + ' -> ' + to);
    }
  }
  return violations;
}
console.log(JSON.stringify(checkImports([
  ['orders.OrderService', 'inventory.InventoryApi'],
  ['orders.OrderService', 'inventory.internal.StockRepo'],
])));`,
    },
  ],
  codingChallenges: [
    {
      id: 'module-boundary-verifier',
      title: 'Spring Modulith Boundary Verifier',
      task: 'Viết hàm findBoundaryViolations(edges) nhận mảng các cạnh phụ thuộc `[fromClass, toClass]` (ví dụ `["orders.OrderSvc", "inventory.internal.StockRepo"]`). Trả về danh sách các cạnh vi phạm quy tắc: một module không được import class nằm trong `.internal.` của module khác.',
      fnName: 'findBoundaryViolations',
      starterCode: `function findBoundaryViolations(edges) {
  // TODO: trả về mảng chuỗi "from -> to" vi phạm ranh giới .internal.
  return [];
}`,
      solution: `function findBoundaryViolations(edges) {
  const out = [];
  for (const [from, to] of edges) {
    const fromMod = String(from).split('.')[0];
    const toMod = String(to).split('.')[0];
    if (String(to).includes('.internal.') && fromMod !== toMod) {
      out.push(from + ' -> ' + to);
    }
  }
  return out;
}`,
      hint: 'So sánh tên module đầu tiên (`split(".")[0]`) và kiểm tra `to.includes(".internal.")`.',
      testCases: [
        {
          name: 'Detects cross-module internal access',
          args: [[
            ['orders.OrderSvc', 'inventory.InventoryApi'],
            ['orders.OrderSvc', 'inventory.internal.StockRepo'],
          ]],
          expected: ['orders.OrderSvc -> inventory.internal.StockRepo'],
        },
        {
          name: 'Allows same-module internal access',
          args: [[['inventory.InventorySvc', 'inventory.internal.StockRepo']]],
          expected: [],
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class ModuleBoundaryVerifier {
    public List<String> findViolations(List<String[]> edges) {
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class ModuleBoundaryVerifier {
    public List<String> findViolations(List<String[]> edges) {
        List<String> out = new ArrayList<>();
        for (String[] e : edges) {
            String fromMod = e[0].split("\\\\.")[0];
            String toMod = e[1].split("\\\\.")[0];
            if (e[1].contains(".internal.") && !fromMod.equals(toMod)) {
                out.add(e[0] + " -> " + e[1]);
            }
        }
        return out;
    }
}`,
        checks: {
          mustContain: [
            { pattern: '\\.internal\\.', label: 'Kiểm tra truy cập vào package .internal.' },
            { pattern: '!fromMod\\.equals', label: 'So sánh khác module nguồn và đích' },
          ],
          mustNotContain: [],
        },
        junitTest: `@Test
void shouldFlagCrossModuleInternalAccess() {
    var v = new ModuleBoundaryVerifier();
    var res = v.findViolations(List.<String[]>of(new String[]{"orders.Svc", "inventory.internal.Repo"}));
    assertEquals(1, res.size());
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'success',
      icon: '🧱',
      title: 'Modular Monolith trước, Microservice sau',
      body: 'Dùng Spring Modulith + package-private + @ApplicationModuleListener để giữ ranh giới sạch với chi phí vận hành thấp.',
    },
    {
      type: 'info',
      icon: '📐',
      title: 'Khóa kiến trúc bằng CI Test',
      body: 'Chạy ApplicationModules.of(App.class).verify() và ArchUnit trong mỗi lần build CI.',
    },
  ],
  caseStudy: {
    id: 'case-modular-monolith',
    title: 'Chuyển đổi Layered Monolith sang Modular Monolith',
    scenario: 'Một ứng dụng Spring Boot 150k dòng code đang có 40% class nằm trong `service/` gọi chéo nhau, mỗi lần sửa Billing lại làm gãy Shipping.',
    context: ['1 DB PostgreSQL chung', 'Đội ngũ 8 backend engineers'],
    steps: [
      { title: 'Tái cấu trúc Package', prompt: 'Chia lại package theo domain module như thế nào?', hint: 'Package-by-feature + internal/' },
      { title: 'Tách giao tiếp', prompt: 'Thay thế lời gọi trực tiếp giữa Billing và Shipping bằng cơ chế gì?', hint: 'Spring Modulith @ApplicationModuleListener' },
    ],
    expertAnalysis: 'Gom code theo domain package (`orders`, `billing`, `shipping`), đưa repository vào `internal/`, giao tiếp qua public API interface hoặc `@ApplicationModuleListener`, và khóa ranh giới bằng `ApplicationModules.verify()`.',
    rubric: ['Package-by-feature rõ ràng', 'Không gọi chéo internal repository', 'Có test tự động khóa kiến trúc'],
  },
  challenge: {
    title: 'Thiết kế Modular Monolith sẵn sàng tách Microservices',
    brief: 'Thiết kế cấu trúc module cho hệ thống E-Commerce (Catalog, Cart, Order, Payment) trên Spring Modulith.',
    scale: ['500 RPS', '1 PostgreSQL cluster với schema riêng theo module'],
    requirements: ['Không join SQL xuyên module', 'Eventual consistency giữa Order và Payment'],
    steps: [
      { title: 'Định nghĩa ranh giới dữ liệu', prompt: 'Tách schema/table theo từng module.' },
      { title: 'Thiết kế Event Contract', prompt: 'Định nghĩa các Domain Event công khai.' },
    ],
    rubric: ['Tách biệt dữ liệu theo module', 'Dùng Event Publication Registry chống mất event'],
  },
  quiz: [
    {
      q: 'Trong Spring Modulith, các class nằm trong subpackage `internal` của một module có đặc điểm gì?',
      options: [
        'Tự động được expose thành REST API',
        'Bị ẩn khỏi các module khác; gọi từ ngoài vào sẽ fail `ApplicationModules.verify()`',
        'Không thể inject `@Service`',
        'Luôn chạy trên Redis',
      ],
      answer: 1,
      explain:
        'Spring Modulith đóng gói `internal` để ép các module chỉ giao tiếp qua public API hoặc Domain Events.',
    },
    {
      q: '`@ApplicationModuleListener` của Spring Modulith kết hợp sẵn những cơ chế nào?',
      options: [
        '@Async + @Transactional(REQUIRES_NEW) + @TransactionalEventListener(AFTER_COMMIT)',
        '@Scheduled + @Cacheable',
        '@RestController + @Valid',
        '@WebMvcTest + @MockBean',
      ],
      answer: 0,
      explain:
        'Nó chạy bất đồng bộ trong transaction mới sau khi transaction gốc commit, kèm Event Publication Registry.',
    },
    {
      q: 'Trong DDD, một Aggregate nên tham chiếu tới Aggregate khác bằng cách nào?',
      options: [
        'Dùng `@ManyToMany` eager fetch',
        'Chỉ lưu ID (Value Object) của Aggregate kia',
        'Kế thừa lẫn nhau',
        'Dùng biến static',
      ],
      answer: 1,
      explain:
        'Tham chiếu qua ID giúp giữ ranh giới transaction nhỏ gọn và dễ tách module/service về sau.',
    },
    {
      q: 'Khi nào nên chọn Modular Monolith trước khi tách Microservices?',
      options: [
        'Khi domain chưa ổn định, team nhỏ/vừa và muốn tránh chi phí mạng + distributed transactions',
        'Khi không biết dùng Docker',
        'Khi chỉ có 1 file HTML tĩnh',
        'Không bao giờ nên dùng Monolith',
      ],
      answer: 0,
      explain:
        'Modular Monolith cho tốc độ phát triển nhanh, refactor dễ và vẫn giữ ranh giới sạch để tách service khi cần.',
    },
    {
      q: 'Rule ArchUnit `slices().matching("com.app.(*)..").should().beFreeOfCycles()` dùng để kiểm tra điều gì?',
      options: [
        'Không có vòng lặp `for` vô hạn',
        'Không có phụ thuộc vòng (circular dependency) giữa các feature/domain module',
        'Không có query N+1',
        'Không có memory leak',
      ],
      answer: 1,
      explain:
        'Rule này đảm bảo đồ thị phụ thuộc giữa các package cấp module là DAG (không có vòng lặp).',
    },
  ],
};
