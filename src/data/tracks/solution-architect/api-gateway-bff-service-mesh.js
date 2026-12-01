export default {
  slug: 'api-gateway-bff-service-mesh',
  order: 9,
  emoji: '🕸️',
  title: 'API Gateway, BFF & Service Mesh',
  description: 'Phân biệt rạch ròi vai trò của API Gateway (North-South), BFF (Backend-for-Frontend) và Service Mesh (East-West); thiết kế Edge JWT/Rate-Limit offload và chọn gRPC vs REST.',
  project: 'Thiết kế tầng giao tiếp cho ứng dụng SuperApp (Mobile + Web): dùng API Gateway ở biên, BFF tối ưu payload cho Mobile, và Service Mesh + gRPC cho giao tiếp nội bộ.',
  problems: [
    'Đưa hết business logic (gộp dữ liệu 5 service, format UI) vào API Gateway biến Gateway thành một Monolith khổng lồ khó deploy.',
    'Mobile app phải gọi 8 API tuần tự mới render xong màn hình Home, gây tốn pin và chậm trên mạng 3G/4G.',
    'Mỗi microservice tự viết code retry, circuit breaker, mTLS, tracing bằng các ngôn ngữ khác nhau (Go, Java, Node) gây thiếu đồng nhất.'
  ],
  concepts: [
    {
      name: 'API Gateway (North-South Traffic)',
      icon: '🚪',
      explain: 'Điểm vào duy nhất cho traffic từ bên ngoài (Client -> Hệ thống). Chịu trách nhiệm: TLS termination, Routing, Rate Limiting, WAF, JWT Verification và Request Logging.',
      tip: 'Giữ API Gateway "dumb" về mặt nghiệp vụ: không nhúng business logic hay DB access vào Gateway.',
      example: 'Kong, AWS API Gateway, Envoy Gateway chặn request không có JWT hợp lệ trước khi chạm tới microservice.'
    },
    {
      name: 'BFF (Backend-for-Frontend)',
      icon: '📱',
      explain: 'Tầng backend chuyên biệt cho từng loại client (Mobile BFF, Web BFF). Gom nhiều lời gọi microservice nội bộ, lọc bỏ field thừa và format đúng cấu trúc UI cần.',
      tip: 'Đội Frontend/Mobile nên sở hữu BFF của chính họ để tự do thay đổi payload mà không phụ thuộc team Core Backend.',
      example: 'Mobile BFF gọi song song User, Orders, Loyalty rồi trả về đúng 1 JSON gọn nhẹ 4KB thay vì 120KB.'
    },
    {
      name: 'Service Mesh (East-West Traffic)',
      icon: '🕸️',
      explain: 'Hạ tầng giao tiếp giữa các service nội bộ (Service <-> Service) thông qua Sidecar Proxy (Envoy/Istio/Linkerd). Xử lý mTLS, Service Discovery, Retries, Circuit Breaking và Distributed Tracing.',
      tip: 'Chỉ dùng Service Mesh khi có nhiều microservice đa ngôn ngữ; với hệ thống nhỏ (< 10 services), thư viện chuẩn hóa có thể nhẹ hơn.',
      example: 'Istio tự động retry 2 lần với timeout 500ms và thu thập OpenTelemetry span mà code app không cần viết thêm dòng nào.'
    },
    {
      name: 'gRPC vs REST/JSON',
      icon: '⚡',
      explain: 'REST/JSON dễ đọc, thân thiện trình duyệt, phù hợp cho Public API. gRPC dùng HTTP/2 + Protobuf nhị phân, schema chặt chẽ, streaming 2 chiều, nhanh và nhẹ hơn nhiều cho nội bộ.',
      tip: 'Dùng REST/GraphQL ở biên (Client <-> Gateway/BFF) và gRPC cho giao tiếp East-West hiệu năng cao.',
      example: 'Payload Protobuf nhỏ hơn JSON 3-5 lần và parse nhanh hơn đáng kể ở throughput cao.'
    },
    {
      name: 'Edge Offloading (AuthN & Rate Limit)',
      icon: '🛡️',
      explain: 'Đẩy việc kiểm tra chữ ký JWT (JWKS caching) và Rate Limiting ra tầng Edge/Gateway để bảo vệ các service phía sau khỏi traffic rác hoặc DDoS.',
      tip: 'Gateway verify JWT xong chỉ cần forward internal header (như `X-User-Id`, `X-Tenant-Id`) hoặc signed internal token xuống dưới.',
      example: '10,000 req/s bị rate-limit ngay tại Gateway, backend không tốn 1% CPU nào.'
    }
  ],
  diagram: {
    title: 'Kiến trúc North-South (Gateway/BFF) & East-West (Service Mesh)',
    nodes: [
      { id: 'mobile', label: 'Mobile App', desc: 'REST / GraphQL', layer: 'edge' },
      { id: 'gw', label: 'API Gateway', desc: 'TLS, Rate Limit, JWT Verify', layer: 'edge' },
      { id: 'bff', label: 'Mobile BFF', desc: 'Aggregate & Shape Payload', layer: 'app' },
      { id: 'mesh', label: 'Service Mesh (Envoy)', desc: 'mTLS, Retry, Circuit Breaker', layer: 'async' },
      { id: 'svc1', label: 'Order Service', desc: 'gRPC Server', layer: 'app' },
      { id: 'svc2', label: 'Loyalty Service', desc: 'gRPC Server', layer: 'app' }
    ],
    flows: [
      ['mobile', 'gw', 'HTTPS'],
      ['gw', 'bff', 'Verified Request'],
      ['bff', 'mesh', 'gRPC Call'],
      ['mesh', 'svc1', 'mTLS + Retry'],
      ['mesh', 'svc2', 'mTLS + Tracing']
    ]
  },
  demos: [
    {
      title: 'BFF Parallel Aggregation với Timeout Guard',
      lang: 'javascript',
      code: `// Mô phỏng Mobile BFF gom dữ liệu song song từ nhiều service nội bộ
async function fetchWithFallback(fn, fallback) {
  try {
    return await fn();
  } catch {
    return fallback; // Graceful degradation nếu service phụ lỗi
  }
}

async function getMobileHome(userId) {
  const [user, orders, loyalty] = await Promise.all([
    fetchWithFallback(() => Promise.resolve({ id: userId, name: 'An' }), null),
    fetchWithFallback(() => Promise.resolve([{ id: 'O1', total: 200 }]), []),
    fetchWithFallback(() => Promise.reject(new Error('Loyalty timeout')), { points: 0, degraded: true })
  ]);

  return { userName: user?.name, recentOrders: orders, loyalty };
}

getMobileHome('u-42').then(res => console.log('BFF Payload:', res));`
    },
    {
      title: 'Edge JWT & Rate-Limit Middleware Simulator',
      lang: 'javascript',
      code: `function edgeGateway(req, { validTokens, quotaMap }) {
  if (!validTokens.has(req.token)) {
    return { status: 401, error: 'Unauthorized at Edge' };
  }
  const used = quotaMap.get(req.ip) || 0;
  if (used >= 2) {
    return { status: 429, error: 'Rate Limit Exceeded at Edge' };
  }
  quotaMap.set(req.ip, used + 1);
  return { status: 200, forwardedHeaders: { 'X-User-Id': validTokens.get(req.token) } };
}

const validTokens = new Map([['tok_abc', 'user_42']]);
const quotaMap = new Map();
console.log(edgeGateway({ token: 'bad', ip: '1.2.3.4' }, { validTokens, quotaMap }));
console.log(edgeGateway({ token: 'tok_abc', ip: '1.2.3.4' }, { validTokens, quotaMap }));
console.log(edgeGateway({ token: 'tok_abc', ip: '1.2.3.4' }, { validTokens, quotaMap }));
console.log(edgeGateway({ token: 'tok_abc', ip: '1.2.3.4' }, { validTokens, quotaMap }));`
    }
  ],
  challenge: {
    title: 'Tách Business Logic ra khỏi API Gateway quá tải',
    description: 'Hệ thống hiện tại nhồi toàn bộ logic gộp dữ liệu, format tiền tệ và kiểm tra tồn kho vào API Gateway (Kong Lua plugins), khiến mỗi lần sửa UI phải deploy lại Gateway.',
    steps: [
      'Xác định các chức năng thuần hạ tầng giữ lại ở API Gateway (TLS, Rate Limit, JWT, Routing).',
      'Thiết kế Mobile BFF và Web BFF tách biệt để xử lý aggregation và payload shaping.',
      'Chuyển giao tiếp từ BFF xuống Core Services sang gRPC thông qua Service Mesh (mTLS + Circuit Breaker).'
    ],
    rubric: [
      'Phân tách rõ North-South (Gateway) và East-West (Service Mesh).',
      'Đảm bảo BFF có Graceful Degradation khi 1 service phụ bị chậm/lỗi.',
      'Không để lộ internal gRPC endpoints trực tiếp ra Internet.'
    ]
  },
  quiz: [
    {
      q: 'Sự khác biệt chính giữa API Gateway và Service Mesh là gì?',
      options: [
        'API Gateway xử lý North-South traffic (từ client ngoài vào), Service Mesh xử lý East-West traffic (giữa các service nội bộ)',
        'API Gateway chỉ dùng cho REST, Service Mesh chỉ dùng cho GraphQL',
        'Service Mesh thay thế hoàn toàn Database',
        'Không có sự khác biệt, chúng là 2 tên gọi của cùng 1 công cụ'
      ],
      answer: 0,
      explain: 'API Gateway đứng ở biên hệ thống (North-South), còn Service Mesh quản lý giao tiếp nội bộ (East-West) qua sidecar proxy.'
    },
    {
      q: 'Khi nào nên sử dụng mô hình BFF (Backend-for-Frontend)?',
      options: [
        'Khi hệ thống chỉ có 1 database duy nhất',
        'Khi có nhiều loại client (Mobile, Web, TV) cần cấu trúc dữ liệu và tối ưu payload khác nhau',
        'Khi muốn thay thế hoàn toàn API Gateway',
        'Khi muốn client gọi thẳng vào Database'
      ],
      answer: 1,
      explain: 'BFF giúp mỗi client nhận đúng dữ liệu cần thiết trong 1-2 request thay vì over-fetching hoặc gọi quá nhiều API.'
    },
    {
      q: 'Tại sao gRPC thường được ưu tiên cho giao tiếp nội bộ (East-West) hơn REST/JSON?',
      options: [
        'Vì trình duyệt web hỗ trợ gRPC trực tiếp không cần proxy',
        'Vì gRPC dùng HTTP/2 + Protobuf nhị phân, payload nhỏ, parse nhanh và có contract chặt chẽ',
        'Vì gRPC không cần định nghĩa schema',
        'Vì gRPC tự động mã hóa dữ liệu trong database'
      ],
      answer: 1,
      explain: 'Protobuf nhị phân và HTTP/2 multiplexing giúp gRPC đạt hiệu năng cao và type-safe giữa các microservice.'
    },
    {
      q: 'Điều gì KHÔNG nên đặt trong API Gateway?',
      options: [
        'Rate Limiting',
        'JWT Signature Verification',
        'Business logic phức tạp và truy vấn trực tiếp nhiều bảng DB',
        'TLS Termination'
      ],
      answer: 2,
      explain: 'Nhúng business logic vào Gateway tạo ra điểm nghẽn (bottleneck) và coupling cao, khó scale và deploy độc lập.'
    }
  ]
};
