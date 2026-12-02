export default {
  slug: 'domain-driven-design-ddd',
  order: 12,
  title: 'Domain-Driven Design (DDD): Strategic & Tactical',
  emoji: '🧭',
  description:
    'Thiết kế phần mềm bám sát nghiệp vụ với DDD: phân loại Subdomain, xây dựng Ubiquitous Language, chia tách Bounded Context, Context Mapping (ACL/OHS) và mô hình hóa Aggregate Root, Domain Events.',
  project: {
    title: 'Thiết kế Bounded Context & Order Aggregate cho nền tảng E-Commerce',
    description:
      'Phân rã hệ thống E-Commerce thành các Bounded Contexts (Order, Inventory, Billing), thiết kế Anti-Corruption Layer và cài đặt Order Aggregate Root đảm bảo invariant.'
  },
  problems: [
    'Codebase dùng chung một model "User" hay "Order" cho cả bán hàng, kho vận và kế toán dẫn đến class phình to hàng nghìn dòng, sửa chỗ này hỏng chỗ kia.',
    'Business và Dev nói hai ngôn ngữ khác nhau ("hủy đơn" vs "soft delete record"), gây hiểu nhầm logic nghiệp vụ nghiêm trọng.',
    'Thay đổi nhiều bảng/aggregate trong cùng một transaction gây deadlock và khó tách thành microservices về sau.'
  ],
  concepts: [
    {
      name: 'Subdomains & Ubiquitous Language',
      icon: '🗣️',
      explain:
        'Phân loại nghiệp vụ thành Core Domain (lợi thế cạnh tranh, tự xây dựng kỹ), Supporting Subdomain (hỗ trợ Core) và Generic Subdomain (phổ thông như Auth, Email — nên mua/dùng sẵn). Ubiquitous Language là ngôn ngữ chung thống nhất giữa Domain Expert và Developer, phản ánh thẳng vào tên class, method.',
      tip: 'Đừng dồn sức tối ưu kiến trúc phức tạp cho Generic Subdomain; hãy tập trung tinh hoa kỹ thuật vào Core Domain.',
      example:
        'Thay vì đặt tên hàm `updateStatus(3)`, hãy dùng đúng thuật ngữ nghiệp vụ `order.confirmShipment(trackingCode)`.'
    },
    {
      name: 'Bounded Context',
      icon: '📦',
      explain:
        'Ranh giới ngữ nghĩa rõ ràng nơi một mô hình nghiệp vụ (Domain Model) có ý nghĩa nhất quán. Cùng một khái niệm "Product" ở Catalog Context (mô tả, ảnh) sẽ khác hoàn toàn với "Product" ở Inventory Context (SKU, tồn kho) hay Shipping Context (khối lượng, kích thước).',
      tip: 'Mỗi Bounded Context nên có database schema riêng (hoặc ít nhất là bảng tách biệt) và không join trực tiếp sang bảng của context khác.',
      example:
        'Tách `SalesContext.Customer` (hạng thành viên, điểm thưởng) khỏi `BillingContext.Payer` (mã số thuế, phương thức thanh toán).'
    },
    {
      name: 'Context Mapping (ACL / OHS / Shared Kernel)',
      icon: '🗺️',
      explain:
        'Cách các Bounded Context giao tiếp với nhau: Anti-Corruption Layer (ACL) dịch dữ liệu từ hệ thống cũ/ngoài sang model sạch của mình; Open Host Service (OHS) cung cấp API chuẩn hóa cho nhiều bên gọi; Shared Kernel là phần model nhỏ dùng chung giữa hai team phối hợp chặt.',
      tip: 'Luôn dùng ACL khi tích hợp với legacy system hoặc third-party API để tránh "ô nhiễm" Domain Model nội bộ.',
      example:
        'PaymentContext viết `StripeAclAdapter` chuyển đổi webhook JSON phức tạp của Stripe thành `PaymentCapturedEvent` nội bộ.'
    },
    {
      name: 'Entity vs Value Object vs Aggregate Root',
      icon: '🧱',
      explain:
        'Entity có định danh (ID) duy nhất tồn tại xuyên suốt vòng đời (VD: Order). Value Object không có ID, bất biến (immutable) và so sánh bằng giá trị (VD: Money, Address). Aggregate Root là Entity cổng vào duy nhất bảo vệ tính toàn vẹn (invariants) cho cả cụm Entity/Value Object bên trong.',
      tip: 'Ưu tiên dùng Value Object bất biến cho các khái niệm như tiền tệ, khoảng ngày, địa chỉ để giảm bug side-effect.',
      example:
        'Không cho phép bên ngoài gọi `order.getItems().add(...)` trực tiếp; phải gọi `order.addItem(sku, qty, price)` để Order kiểm tra giới hạn đơn hàng.'
    },
    {
      name: 'Aggregate Rules (ID Reference & 1 Aggregate/TX)',
      icon: '🔒',
      explain:
        'Hai quy tắc vàng của Tactical DDD: (1) Aggregate chỉ tham chiếu Aggregate khác qua ID, không giữ object reference trực tiếp; (2) Mỗi transaction chỉ nên sửa đổi duy nhất một Aggregate Root, sự thay đổi liên Aggregate xử lý qua Eventual Consistency.',
      tip: 'Tuân thủ quy tắc 1 Aggregate/TX giúp tránh lock chéo trong database và giúp tách service sau này cực kỳ nhẹ nhàng.',
      example:
        'Khi `Order` được xác nhận trong TX1, nó phát event `OrderConfirmed`; `Inventory` lắng nghe event đó để trừ tồn kho ở TX2.'
    },
    {
      name: 'Domain Events & Hexagonal Architecture',
      icon: '🔌',
      explain:
        'Domain Event ghi nhận sự kiện nghiệp vụ đã xảy ra trong quá khứ (VD: `OrderPlaced`). Hexagonal Architecture (Ports & Adapters) đặt Domain ở trung tâm, tách biệt hoàn toàn khỏi framework, database hay HTTP controller thông qua các interface (Ports).',
      tip: 'Domain layer không được import bất kỳ thư viện ORM, HTTP hay framework nào — chỉ chứa pure business logic.',
      example:
        '`OrderRepository` là Port (interface) nằm ở Domain; `PostgresOrderRepository` là Adapter nằm ở Infrastructure.'
    }
  ],
  demos: [
    {
      title: 'Order Aggregate Root & Value Object (Java)',
      language: 'java',
      code: `import java.util.*;

public class DddOrderDemo {
    public record Money(long amount, String currency) {
        public Money {
            if (amount < 0) throw new IllegalArgumentException("Amount must be >= 0");
        }
        public Money add(Money other) {
            if (!currency.equals(other.currency)) throw new IllegalArgumentException("Currency mismatch");
            return new Money(amount + other.amount, currency);
        }
    }

    public static class Order {
        private final String id;
        private final List<Money> items = new ArrayList<>();
        private boolean confirmed = false;

        public Order(String id) { this.id = id; }

        public void addItem(Money price) {
            if (confirmed) throw new IllegalStateException("Cannot modify confirmed order");
            items.add(price);
        }

        public void confirm() {
            if (items.isEmpty()) throw new IllegalStateException("Cannot confirm empty order");
            this.confirmed = true;
        }

        public Money total() {
            return items.stream().reduce(new Money(0, "VND"), Money::add);
        }
    }

    public static void main(String[] args) {
        Order order = new Order("ORD-001");
        order.addItem(new Money(150000, "VND"));
        order.addItem(new Money(50000, "VND"));
        order.confirm();
        System.out.println("Order total: " + order.total().amount() + " " + order.total().currency());
    }
}`
    },
    {
      title: 'Order Aggregate & Domain Events (JavaScript)',
      language: 'javascript',
      code: `class Order {
  constructor(id) {
    this.id = id;
    this.items = [];
    this.status = 'DRAFT';
    this.events = [];
  }

  addItem(sku, qty, unitPrice) {
    if (this.status !== 'DRAFT') throw new Error('Order is locked');
    if (qty <= 0) throw new Error('Quantity must be positive');
    this.items.push({ sku, qty, unitPrice });
  }

  confirm() {
    if (this.items.length === 0) throw new Error('Cannot confirm empty order');
    this.status = 'CONFIRMED';
    this.events.push({ type: 'OrderConfirmed', orderId: this.id, total: this.total() });
  }

  total() {
    return this.items.reduce((sum, i) => sum + i.qty * i.unitPrice, 0);
  }
}

const order = new Order('ORD-99');
order.addItem('SKU-A', 2, 100);
order.confirm();
console.log({ status: order.status, total: order.total(), events: order.events });`
    }
  ],
  codingChallenges: [
    {
      id: 'ddd-order-aggregate',
      title: 'Cài đặt Order Aggregate Root bảo vệ Invariant',
      description:
        'Xây dựng hàm xử lý chuỗi lệnh trên Order Aggregate: chỉ cho phép thêm item khi status là DRAFT, tổng tiền không vượt quá maxLimit, và chỉ confirm được khi có ít nhất 1 item.',
      javascript: {
        starterCode: `function processOrderCommands(maxLimit, commands) {
  // commands: [{ type: 'ADD', sku, qty, price } | { type: 'CONFIRM' }]
  // Trả về: { status: 'DRAFT'|'CONFIRMED', total, itemCount, rejectedCount }
  
}`,
        solution: `function processOrderCommands(maxLimit, commands) {
  let status = 'DRAFT';
  let total = 0;
  let itemCount = 0;
  let rejectedCount = 0;

  for (const cmd of commands) {
    if (cmd.type === 'ADD') {
      const lineTotal = cmd.qty * cmd.price;
      if (status !== 'DRAFT' || cmd.qty <= 0 || total + lineTotal > maxLimit) {
        rejectedCount++;
      } else {
        total += lineTotal;
        itemCount++;
      }
    } else if (cmd.type === 'CONFIRM') {
      if (status !== 'DRAFT' || itemCount === 0) {
        rejectedCount++;
      } else {
        status = 'CONFIRMED';
      }
    }
  }
  return { status, total, itemCount, rejectedCount };
}`,
        testCases: [
          {
            input: [
              500,
              [
                { type: 'ADD', sku: 'A', qty: 2, price: 150 },
                { type: 'ADD', sku: 'B', qty: 3, price: 100 },
                { type: 'CONFIRM' },
                { type: 'ADD', sku: 'C', qty: 1, price: 50 }
              ]
            ],
            expected: { status: 'CONFIRMED', total: 300, itemCount: 1, rejectedCount: 2 }
          },
          {
            input: [100, [{ type: 'CONFIRM' }]],
            expected: { status: 'DRAFT', total: 0, itemCount: 0, rejectedCount: 1 }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class OrderAggregateProcessor {
    public record Command(String type, String sku, int qty, int price) {}
    public record Result(String status, int total, int itemCount, int rejectedCount) {}

    public static Result process(int maxLimit, List<Command> commands) {
        // TODO: Thực thi các invariant của Order Aggregate
        return new Result("DRAFT", 0, 0, 0);
    }
}`,
        solution: `import java.util.*;

public class OrderAggregateProcessor {
    public record Command(String type, String sku, int qty, int price) {}
    public record Result(String status, int total, int itemCount, int rejectedCount) {}

    public static Result process(int maxLimit, List<Command> commands) {
        String status = "DRAFT";
        int total = 0, itemCount = 0, rejected = 0;
        for (Command cmd : commands) {
            if ("ADD".equals(cmd.type())) {
                int line = cmd.qty() * cmd.price();
                if (!"DRAFT".equals(status) || cmd.qty() <= 0 || total + line > maxLimit) {
                    rejected++;
                } else {
                    total += line;
                    itemCount++;
                }
            } else if ("CONFIRM".equals(cmd.type())) {
                if (!"DRAFT".equals(status) || itemCount == 0) {
                    rejected++;
                } else {
                    status = "CONFIRMED";
                }
            }
        }
        return new Result(status, total, itemCount, rejected);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'process', label: 'Định nghĩa phương thức process' },
            { pattern: 'CONFIRMED', label: 'Xử lý trạng thái CONFIRMED' },
            { pattern: 'Result', label: 'Trả về đối tượng Result' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class OrderAggregateProcessorTest {
    @Test
    void testInvariants() {
        var cmds = List.of(
            new OrderAggregateProcessor.Command("ADD", "A", 2, 150),
            new OrderAggregateProcessor.Command("ADD", "B", 3, 100),
            new OrderAggregateProcessor.Command("CONFIRM", null, 0, 0),
            new OrderAggregateProcessor.Command("ADD", "C", 1, 50)
        );
        var res = OrderAggregateProcessor.process(500, cmds);
        assertEquals("CONFIRMED", res.status());
        assertEquals(300, res.total());
        assertEquals(1, res.itemCount());
        assertEquals(2, res.rejectedCount());
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'info',
      icon: 'ℹ️',
      title: 'DDD không đồng nghĩa với Microservices',
      body: 'Bạn hoàn toàn có thể áp dụng Strategic & Tactical DDD trong một Modular Monolith. Chia Bounded Context tốt trên monolith giúp tách microservices sau này dễ dàng hơn nhiều so với việc vội vã tách service khi chưa rõ ranh giới nghiệp vụ.'
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận với Anemic Domain Model',
      body: 'Nếu các Entity của bạn chỉ toàn getter/setter còn toàn bộ logic nghiệp vụ nằm hết ở Service layer, đó là Anemic Domain Model — dấu hiệu cho thấy bạn chưa tận dụng được sức mạnh đóng gói invariant của Aggregate.'
    }
  ],
  quiz: [
    {
      q: 'Đặc điểm nào sau đây đúng nhất với Value Object trong DDD?',
      options: [
        'Có định danh (ID) duy nhất và vòng đời thay đổi liên tục',
        'Bất biến (immutable), không có ID và được so sánh bằng giá trị thuộc tính',
        'Luôn phải lưu thành một bảng riêng trong cơ sở dữ liệu',
        'Chịu trách nhiệm gọi trực tiếp API của hệ thống bên ngoài'
      ],
      answer: 1,
      explain:
        'Value Object (như Money, DateRange, Address) không có identity riêng, bất biến và hai Value Object có cùng giá trị được coi là bằng nhau.'
    },
    {
      q: 'Anti-Corruption Layer (ACL) được sử dụng trong Context Mapping để làm gì?',
      options: [
        'Mã hóa mật khẩu người dùng trước khi lưu database',
        'Dịch và cô lập mô hình từ hệ thống cũ/bên thứ ba để không làm ô nhiễm Domain Model nội bộ',
        'Chia sẻ chung toàn bộ bảng database giữa hai team',
        'Tăng tốc độ truy vấn SQL bằng cách bỏ qua kiểm tra khóa ngoại'
      ],
      answer: 1,
      explain:
        'ACL đóng vai trò lớp phiên dịch ở biên Bounded Context, bảo vệ Domain Model sạch khỏi cấu trúc dữ liệu lộn xộn của legacy hoặc external API.'
    },
    {
      q: 'Theo quy tắc Tactical DDD, trong một database transaction thông thường bạn nên sửa đổi tối đa bao nhiêu Aggregate?',
      options: [
        'Càng nhiều càng tốt để đảm bảo đồng bộ tức thì',
        'Duy nhất 1 Aggregate Root; các Aggregate khác cập nhật qua Domain Events',
        'Tối đa 3 Aggregate nếu dùng chung database',
        'Không giới hạn miễn là có distributed lock'
      ],
      answer: 1,
      explain:
        'Sửa 1 Aggregate trên mỗi transaction giúp giảm lock contention và đảm bảo tính độc lập để có thể tách service.'
    },
    {
      q: 'Loại Subdomain nào nên được đầu tư đội ngũ kỹ sư giỏi nhất và tự xây dựng giải pháp tùy biến?',
      options: [
        'Generic Subdomain',
        'Supporting Subdomain',
        'Core Domain',
        'Infrastructure Subdomain'
      ],
      answer: 2,
      explain:
        'Core Domain là nơi tạo ra lợi thế cạnh tranh cốt lõi cho doanh nghiệp, xứng đáng nhận đầu tư kỹ thuật cao nhất.'
    },
    {
      q: 'Trong Hexagonal Architecture (Ports & Adapters), Domain Layer nên phụ thuộc vào tầng nào?',
      options: [
        'Phụ thuộc trực tiếp vào PostgreSQL và Spring/Express',
        'Không phụ thuộc vào framework hay infrastructure nào; chỉ định nghĩa Ports (interfaces)',
        'Phụ thuộc vào UI Controller',
        'Phụ thuộc trực tiếp vào SDK của bên thứ ba'
      ],
      answer: 1,
      explain:
        'Domain Layer nằm ở trung tâm, độc lập hoàn toàn với công nghệ bên ngoài; Infrastructure sẽ implement các Port do Domain định nghĩa.'
    }
  ]
};
