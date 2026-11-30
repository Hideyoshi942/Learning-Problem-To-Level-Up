export default {
  slug: 'production-ai-architecture',
  order: 6,
  title: 'Production AI Architecture',
  emoji: '🏗️',
  description: 'Đưa AI từ bản demo lên production đòi hỏi khả năng chịu lỗi khi LLM provider sập, kiểm soát rate limit TPM/RPM, xử lý job dài bất đồng bộ và kiểm soát an toàn với Human-in-the-Loop.',
  project: 'Nền tảng Enterprise AI Gateway phục vụ nhiều team và nhiều nhà cung cấp LLM.',
  problems: [
    { icon: '🌩️', title: 'Provider sập hoặc 429 Rate Limit', desc: 'OpenAI/Anthropic gặp sự cố hoặc hết quota TPM khiến toàn bộ tính năng AI của sản phẩm đứng hình.' },
    { icon: '⏳', title: 'HTTP Timeout cho tác vụ dài', desc: 'Tác vụ phân tích tài liệu 50 trang mất 90 giây khiến API Gateway ngắt kết nối 504.' },
    { icon: '🚀', title: 'Đổi model mới gây lỗi âm thầm', desc: 'Nâng cấp model mới nhưng không biết nó chạy thế nào trên traffic thật trước khi mở 100%.' },
  ],
  diagram: `flowchart TD
  C[Client] --> G[AI Gateway]
  G --> RL[TPM/RPM Rate Limiter]
  RL --> CB{Circuit Breaker}
  CB -->|Closed| P1[Primary Provider]
  CB -->|Open / Fallback| P2[Fallback Provider]
  G -->|Long Job| Q[Async Queue + Worker]`,
  concepts: [
    {
      name: 'AI Gateway Pattern',
      icon: '🚪',
      explain: 'AI Gateway là lớp proxy trung tâm đứng giữa các ứng dụng và các LLM providers. Nó chuẩn hóa API format, quản lý API keys tập trung, ghi log telemetry, áp dụng guardrails và routing.',
      tip: 'Không bao giờ gọi trực tiếp API của từng provider rải rác khắp codebase; hãy đi qua một AI Gateway thống nhất.',
      example: '// App -> AI Gateway (/v1/chat/completions) -> [OpenAI | Anthropic | Vertex]',
    },
    {
      name: 'Multi-Provider Fallback & Circuit Breaker',
      icon: '🔌',
      explain: 'Circuit Breaker theo dõi tỷ lệ lỗi/timeout của provider chính. Khi vượt ngưỡng (ví dụ 5 lỗi liên tiếp), mạch chuyển sang OPEN và tự động fallback sang provider dự phòng trong một khoảng thời gian (cooldown) trước khi thử lại (HALF-OPEN).',
      tip: 'Đảm bảo prompt và schema output tương thích giữa Primary và Fallback provider.',
      example: '// Primary fails 3x -> Circuit OPEN -> Route to Fallback Provider',
    },
    {
      name: 'TPM / RPM Token Bucket Rate Limiting',
      icon: '🪣',
      explain: 'LLM API giới hạn cả RPM (Requests Per Minute) lẫn TPM (Tokens Per Minute). Thuật toán Token Bucket giúp làm mượt traffic, từ chối sớm hoặc xếp hàng trước khi bị provider trả về lỗi 429.',
      tip: 'Ước lượng input + max_tokens để trừ vào TPM bucket ngay trước khi gửi request.',
      example: '// Check bucket: if (tokensNeeded <= availableTokens) allow() else reject(429)',
    },
    {
      name: 'Async Queues for Long Jobs',
      icon: '📬',
      explain: 'Với các tác vụ nặng (tóm tắt PDF lớn, deep research agent mất > 15s), không giữ HTTP connection. Hãy đẩy job vào Queue (BullMQ/SQS), trả về jobId (202 Accepted) và cập nhật kết quả qua Webhook hoặc Polling.',
      tip: 'Luôn thiết kế job idempotent để khi worker retry không tạo dữ liệu trùng lặp.',
      example: '// POST /analyze -> 202 { jobId: "j_123" } -> Worker xử lý -> Webhook',
    },
    {
      name: 'Human-in-the-Loop (HITL)',
      icon: '🧑‍⚖️',
      explain: 'Với các hành động có rủi ro cao (chuyển tiền, gửi email cho khách hàng, xóa dữ liệu), Agent phải tạm dừng ở trạng thái pending_approval để con người duyệt trước khi thực thi.',
      tip: 'Hiển thị rõ ràng lý do, tham số và tác động của hành động để người duyệt quyết định trong 5 giây.',
      example: '// Agent proposes: refund($500) -> Status: AWAITING_APPROVAL -> Human clicks Approve',
    },
    {
      name: 'Shadow Deployment',
      icon: '👥',
      explain: 'Chạy song song model/prompt mới trên một phần traffic thật ở chế độ ngầm (không trả kết quả đó cho user) để so sánh latency, chi phí và chất lượng với bản đang chạy chính thức trước khi rollout.',
      tip: 'Kết hợp Shadow Deployment với LLM-as-a-Judge chạy bất đồng bộ để có số liệu so sánh khách quan.',
      example: '// User nhận response từ Model A; Model B chạy ngầm để log & eval',
    },
  ],
  demos: [
    {
      title: 'Circuit Breaker State Machine',
      description: 'Mô phỏng Circuit Breaker chuyển trạng thái CLOSED -> OPEN -> HALF_OPEN khi provider gặp sự cố.',
      code: `function createCircuitBreaker(failureThreshold = 2) {
  let state = 'CLOSED';
  let failures = 0;

  return {
    execute(primaryOk) {
      if (state === 'OPEN') {
        return { used: 'fallback', state };
      }
      if (primaryOk) {
        failures = 0;
        state = 'CLOSED';
        return { used: 'primary', state };
      }
      failures++;
      if (failures >= failureThreshold) state = 'OPEN';
      return { used: 'fallback', state, failures };
    },
    halfOpen() {
      state = 'HALF_OPEN';
    }
  };
}

const cb = createCircuitBreaker(2);
console.log(cb.execute(false));
console.log(cb.execute(false));
console.log(cb.execute(true)); // Vẫn dùng fallback vì đang OPEN
cb.halfOpen();
console.log(cb.execute(true)); // Phục hồi về CLOSED`,
    },
    {
      title: 'TPM Token Bucket Limiter',
      description: 'Kiểm tra hạn mức Token Per Minute (TPM) trước khi cho phép gọi LLM.',
      code: `function createTpmLimiter(capacity) {
  let tokens = capacity;
  return {
    consume(needed) {
      if (needed <= tokens) {
        tokens -= needed;
        return { allowed: true, remaining: tokens };
      }
      return { allowed: false, remaining: tokens };
    }
  };
}

const limiter = createTpmLimiter(5000);
console.log(limiter.consume(3000));
console.log(limiter.consume(2500));`,
    },
  ],
  challenge: {
    title: 'Thiết kế kiến trúc Production Enterprise AI Platform',
    description: 'Thiết kế hệ thống AI phục vụ 5 phòng ban nội bộ, yêu cầu: không downtime khi 1 provider lỗi, kiểm soát chi phí theo phòng ban, hỗ trợ tác vụ phân tích tài liệu mất 60 giây, và có bước duyệt trước khi gửi email tự động.',
    hints: [
      'Đặt AI Gateway làm điểm vào duy nhất để quản lý quota TPM/RPM theo từng phòng ban.',
      'Dùng Circuit Breaker + Fallback provider để đảm bảo high availability.',
      'Tác vụ 60s chạy qua Async Queue + Worker; gửi email dùng Human-in-the-Loop.',
    ],
  },
  quiz: [
    {
      question: 'Khi Circuit Breaker đang ở trạng thái OPEN, request mới sẽ được xử lý như thế nào?',
      options: [
        'Vẫn gửi thẳng tới Primary Provider như bình thường',
        'Đi thẳng sang Fallback Provider (hoặc trả lỗi nhanh) mà không gọi Primary Provider đang lỗi',
        'Tạm dừng toàn bộ server',
        'Xóa hết cache',
      ],
      correct: 1,
      explain: 'Trạng thái OPEN giúp ngắt kết nối tới provider đang lỗi, tránh chờ timeout và chuyển ngay sang fallback.',
    },
    {
      question: 'Tại sao Rate Limiter cho LLM cần kiểm soát cả RPM lẫn TPM?',
      options: [
        'Vì 1 request có thể chứa 100.000 tokens, vượt hạn mức TPM dù RPM rất thấp',
        'Vì RPM chỉ áp dụng cho ảnh',
        'Vì TPM chỉ tính cho output',
        'Không cần, chỉ cần RPM là đủ',
      ],
      correct: 0,
      explain: 'Các LLM provider giới hạn đồng thời số request/phút (RPM) và tổng token/phút (TPM).',
    },
    {
      question: 'Mục đích của Shadow Deployment trong hệ thống AI là gì?',
      options: [
        'Giấu chi phí API khỏi báo cáo',
        'Chạy ngầm model/prompt mới trên traffic thật để đo lường mà không ảnh hưởng đến trải nghiệm người dùng hiện tại',
        'Tắt toàn bộ logging',
        'Thay thế hoàn toàn unit test',
      ],
      correct: 1,
      explain: 'Shadow deployment giúp kiểm chứng chất lượng và độ trễ của phiên bản mới trên dữ liệu thật một cách an toàn.',
    },
    {
      question: 'Human-in-the-Loop (HITL) bắt buộc phải áp dụng khi nào?',
      options: [
        'Khi Agent thực hiện hành động có rủi ro cao hoặc không thể hoàn tác (chuyển tiền, xóa dữ liệu, gửi email hàng loạt)',
        'Khi người dùng hỏi thời tiết',
        'Khi tính cosine similarity',
        'Khi đọc tài liệu công khai',
      ],
      correct: 0,
      explain: 'HITL là lớp bảo vệ cuối cùng cho các thao tác nhạy cảm hoặc không thể undo.',
    },
  ],
};
