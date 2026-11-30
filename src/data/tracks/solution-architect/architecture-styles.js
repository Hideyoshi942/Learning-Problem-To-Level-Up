export default {
  slug: 'architecture-styles',
  order: 1,
  emoji: '🏛️',
  title: 'Architecture Styles & Decision Framework',
  subtitle: 'Modular Monolith, Microservices, Event-Driven, Serverless, Hexagonal & Conway\'s Law',
  summary: 'Nắm vững các phong cách kiến trúc phổ biến, điểm mạnh/yếu và khung ra quyết định dựa trên quy mô team, độ phức tạp nghiệp vụ và NFR.',
  concepts: [
    {
      title: 'Modular Monolith',
      summary: 'Một khối triển khai duy nhất (single deployable unit) nhưng được chia thành các module độc lập với boundary rõ ràng, không gọi chéo internal state.',
      details: [
        'Tách module theo Bounded Context (DDD), giao tiếp qua public interface/facade hoặc in-process event bus.',
        'Mỗi module sở hữu schema/tables riêng, cấm JOIN trực tiếp sang bảng của module khác.',
        'Phù hợp cho 80% dự án giai đoạn đầu đến trung bình: deploy đơn giản, refactor nhanh, latency thấp (in-memory call), dễ tách thành microservice sau này nếu cần.'
      ]
    },
    {
      title: 'Microservices Architecture',
      summary: 'Hệ thống gồm các service nhỏ, tự chủ về dữ liệu và vòng đời triển khai (independent deployment), giao tiếp qua network (HTTP/gRPC/Broker).',
      details: [
        'Mỗi service sở hữu database riêng (Database-per-Service), tránh shared database coupling.',
        'Đánh đổi lớn: tăng độ phức tạp vận hành (distributed tracing, service discovery, eventual consistency, Saga pattern, network latency).',
        'Chỉ nên chọn khi có nhiều team độc lập (>20-30 engineers), yêu cầu scale độc lập theo từng domain, hoặc cần cô lập lỗi/bảo mật nghiêm ngặt.'
      ]
    },
    {
      title: 'Event-Driven Architecture (EDA)',
      summary: 'Các thành phần giao tiếp bất đồng bộ thông qua việc phát (produce) và lắng nghe (consume) các sự kiện (events) qua Message Broker (Kafka, RabbitMQ).',
      details: [
        'Giảm coupling (temporal & spatial decoupling): producer không cần biết consumer là ai hay có đang online không.',
        'Hỗ trợ fan-out, event sourcing, CQRS và xử lý spike traffic nhờ buffer queue.',
        'Thách thức: debugging khó, eventual consistency, duplicate message (cần idempotency), dead-letter queue (DLQ) và thứ tự sự kiện (ordering).'
      ]
    },
    {
      title: 'Serverless / FaaS',
      summary: 'Chạy logic theo từng function (AWS Lambda, Cloud Functions) được trigger bởi event/HTTP, tự động scale-to-zero và trả tiền theo lượt thực thi.',
      details: [
        'Tối ưu cho workload không đều (bursty traffic), cron jobs, webhook handlers, image/video processing.',
        'Hạn chế: Cold start latency, giới hạn thời gian chạy (timeout 15 phút), vendor lock-in và khó kiểm soát connection pool tới RDBMS.'
      ]
    },
    {
      title: 'Hexagonal / Clean Architecture',
      summary: 'Cô lập business logic (Domain/Core) ở trung tâm, tách biệt hoàn toàn khỏi hạ tầng bên ngoài (DB, HTTP, Queue) thông qua Ports & Adapters.',
      details: [
        'Dependency Inversion: Core định nghĩa Port (interface), tầng ngoài implement Adapter (PostgresRepo, RestController).',
        'Giúp unit test business logic không cần DB/network, dễ dàng thay đổi framework hoặc database mà không sửa core.'
      ]
    },
    {
      title: 'Conway\'s Law & Inverse Conway Maneuver',
      summary: 'Kiến trúc hệ thống luôn phản ánh cấu trúc giao tiếp của tổ chức tạo ra nó.',
      details: [
        'Nếu 1 team nhỏ làm Microservices, họ sẽ tạo ra "Distributed Monolith" đầy overhead.',
        'Inverse Conway Maneuver: chủ động tổ chức lại team theo Stream-aligned teams (Team Topologies) để kiến trúc phần mềm tự nhiên đi theo hướng module hóa.'
      ]
    }
  ],
  diagram: {
    title: 'Luồng kiến trúc Hybrid: Modular Monolith + Event-Driven + Hexagonal',
    nodes: [
      { id: 'client', label: 'Web / Mobile Client', desc: 'Gửi request HTTPS', layer: 'edge' },
      { id: 'gw', label: 'API Gateway', desc: 'Auth, Rate Limit, Routing', layer: 'edge' },
      { id: 'order', label: 'Order Module (Hexagonal)', desc: 'Core Domain + Ports/Adapters', layer: 'app' },
      { id: 'inv', label: 'Inventory Module', desc: 'Quản lý tồn kho độc lập', layer: 'app' },
      { id: 'bus', label: 'Event Bus / Kafka', desc: 'OrderCreated, StockReserved', layer: 'async' },
      { id: 'notify', label: 'Notification Worker (FaaS)', desc: 'Gửi Email/Push bất đồng bộ', layer: 'async' },
      { id: 'db', label: 'PostgreSQL (Schema per Module)', desc: 'order_schema & inventory_schema', layer: 'data' }
    ],
    flows: [
      ['client', 'gw', 'HTTPS / REST'],
      ['gw', 'order', 'Forward Request'],
      ['order', 'db', 'Persist Order (order_schema)'],
      ['order', 'bus', 'Publish OrderCreated'],
      ['bus', 'inv', 'Consume & Reserve Stock'],
      ['inv', 'db', 'Update Stock (inventory_schema)'],
      ['bus', 'notify', 'Trigger Serverless Function']
    ]
  },
  demos: [
    {
      title: 'Hexagonal Port & Adapter Pattern (Sync Simulation)',
      description: 'Minh họa cách Domain Service chỉ phụ thuộc vào Port interface, dễ dàng swap giữa InMemoryAdapter (test) và PostgresAdapter (prod).',
      code: `// Port interface (contract)
function createOrderService(orderRepo, eventBus) {
  return {
    placeOrder: function(userId, amount) {
      if (amount <= 0) throw new Error('Amount must be > 0');
      var order = { id: 'ORD-' + Math.floor(Math.random() * 1000), userId: userId, amount: amount, status: 'CREATED' };
      orderRepo.save(order);
      eventBus.publish('OrderCreated', order);
      return order;
    }
  };
}

// In-Memory Adapter (cho Unit Test cực nhanh)
var memoryStore = [];
var inMemoryRepo = { save: function(o) { memoryStore.push(o); } };
var consoleBus = { publish: function(evt, data) { console.log('[EVENT]', evt, JSON.stringify(data)); } };

var service = createOrderService(inMemoryRepo, consoleBus);
var result = service.placeOrder('user-42', 250000);
console.log('Saved in repo:', memoryStore.length, 'Order ID:', result.id);`
    },
    {
      title: 'Conway\'s Law Team-to-Service Ratio Calculator',
      description: 'Tính toán rủi ro vận hành khi số lượng Microservices vượt quá năng lực của số lượng team hiện có.',
      code: `function evaluateArchitectureFit(engineers, services, hasDedicatedPlatformTeam) {
  var engineersPerService = engineers / services;
  var risk = 'LOW';
  var recommendation = 'Healthy ratio';

  if (services > 1 && engineersPerService < 3) {
    risk = hasDedicatedPlatformTeam ? 'MEDIUM' : 'HIGH';
    recommendation = 'Qua it engineer tren moi service -> Can gop lai thanh Modular Monolith!';
  } else if (services === 1 && engineers > 40) {
    risk = 'MEDIUM';
    recommendation = 'Team lon, can dam bao ranh gioi Modular Monolith chat che hoac tach domain nong.';
  }

  return {
    engineers: engineers,
    services: services,
    ratio: engineersPerService.toFixed(1),
    risk: risk,
    recommendation: recommendation
  };
}

console.log('Startup (8 devs, 12 microservices):', evaluateArchitectureFit(8, 12, false));
console.log('Balanced (15 devs, 1 modular monolith):', evaluateArchitectureFit(15, 1, false));
console.log('Scale-up (60 devs, 10 services, Platform team):', evaluateArchitectureFit(60, 10, true));`
    }
  ],
  interactive: {
    type: 'recommender',
    title: 'Architecture Style Recommender',
    description: 'Chọn đặc điểm dự án để xem phong cách kiến trúc phù hợp nhất.',
    inputLabel: 'Quy mô team (số lượng dev)',
    inputType: 'number',
    inputPlaceholder: '8',
    run(value) {
      const n = Number(value)
      if (!n || n <= 0) return '⚠️ Nhập số lượng dev hợp lệ (VD: 8, 25, 60).'
      if (n <= 12) return `Team ${n} devs → Khuyến nghị: Modular Monolith. Tránh distributed overhead sớm, vẫn giữ boundary module rõ ràng.`
      if (n <= 35) return `Team ${n} devs → Khuyến nghị: Modular Monolith + tách 1-2 service hot-path (Event-Driven) ở các domain scale độc lập.`
      return `Team ${n} devs → Khuyến nghị: Microservices theo Bounded Context (Conway's Law) kèm API Gateway & Platform team.`
    },
    questions: [
      { id: 'teamSize', label: 'Quy mô team hiện tại', options: ['< 10 devs', '10 - 30 devs', '> 30 devs'] },
      { id: 'traffic', label: 'Tính chất traffic', options: ['Ổn định / Dự đoán được', 'Đột biến (Bursty / Event-based)', 'Throughput cực lớn'] },
      { id: 'ops', label: 'Năng lực DevOps / Platform', options: ['Cơ bản (PaaS / Managed)', 'Trung bình', 'Mạnh (K8s, Observability, SRE)'] }
    ]
  },
  caseStudy: {
    title: 'Startup Fintech: Từ Microservices quay về Modular Monolith',
    context: 'Một startup ví điện tử với 10 backend engineers xây dựng 14 microservices ngay từ ngày đầu. Sau 8 tháng, tốc độ ra tính năng giảm 60%, mỗi lần deploy cần phối hợp 4-5 service, và chi phí AWS NAT Gateway + EKS vượt ngân sách.',
    problem: 'Chi phí điều phối (distributed transactions, versioning API nội bộ, debug trace qua 14 service) lớn hơn nhiều so với giá trị mang lại ở quy mô 10 người.',
    solution: [
      'Gộp 11 service core (User, Wallet, Ledger, Transaction) vào 1 Modular Monolith viết bằng TypeScript/Go với schema tách biệt.',
      'Giữ lại 2 thành phần tách biệt thực sự cần scale/cô lập: Payment Gateway Adapter (PCI-DSS) và Notification Worker (Serverless).',
      'Kết quả: Giảm 55% chi phí cloud, thời gian onboarding dev mới từ 3 tuần xuống 4 ngày, deploy pipeline từ 40 phút xuống 6 phút.'
    ]
  },
  quiz: [
    {
      question: 'Đặc điểm nào sau đây là BẮT BUỘC của một Modular Monolith đúng chuẩn?',
      options: [
        'Mỗi module phải chạy trên một container riêng biệt',
        'Các module không được JOIN trực tiếp vào bảng database của module khác',
        'Phải sử dụng Kafka để giao tiếp giữa các module',
        'Không thể tách thành Microservices trong tương lai'
      ],
      answer: 1,
      explain: 'Modular Monolith chạy trong 1 process/deployable unit, nhưng giữ boundary chặt chẽ bằng cách cấm truy cập chéo DB schema/tables của module khác.'
    },
    {
      question: 'Theo Conway\'s Law, điều gì sẽ xảy ra nếu 1 team 6 người cố gắng xây dựng 10 Microservices?',
      options: [
        'Hệ thống sẽ tự động scale tốt hơn gấp 10 lần',
        'Dễ rơi vào bẫy Distributed Monolith với chi phí vận hành và coupling cao',
        'Tốc độ phát triển tính năng sẽ tăng nhanh chóng',
        'Không cần viết integration test nữa'
      ],
      answer: 1,
      explain: 'Khi số service vượt quá số lượng team có thể tự chủ, các service thường bị coupled chặt và tạo ra Distributed Monolith — có đủ nhược điểm của cả Monolith lẫn Microservices.'
    },
    {
      question: 'Lợi ích chính của Hexagonal (Ports & Adapters) Architecture là gì?',
      options: [
        'Loại bỏ hoàn toàn nhu cầu sử dụng database',
        'Tự động chuyển đổi code đồng bộ thành bất đồng bộ',
        'Cô lập business logic khỏi hạ tầng (DB, HTTP, UI) để dễ test và thay thế adapter',
        'Giảm số lượng file trong dự án xuống mức tối thiểu'
      ],
      answer: 2,
      explain: 'Hexagonal Architecture giúp Domain Core không phụ thuộc vào framework hay database cụ thể, mọi giao tiếp ra ngoài đều qua Ports & Adapters.'
    },
    {
      question: 'Serverless (FaaS) KHÔNG phù hợp nhất cho trường hợp nào sau đây?',
      options: [
        'Xử lý resize ảnh khi user upload lên S3',
        'Chạy cron job tổng hợp báo cáo 1 lần mỗi đêm',
        'Hệ thống low-latency (<10ms) yêu cầu giữ kết nối WebSocket liên tục',
        'Nhận webhook từ bên thứ 3 với traffic không đều'
      ],
      answer: 2,
      explain: 'FaaS có cold start, stateless và giới hạn thời gian thực thi, nên không phù hợp cho các tác vụ đòi hỏi ultra-low latency ổn định hoặc long-lived stateful connections.'
    }
  ]
};
