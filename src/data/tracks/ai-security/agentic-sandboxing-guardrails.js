export default {
  slug: 'agentic-sandboxing-guardrails',
  order: 4,
  title: 'Agentic Sandboxing & Tool Guardrails',
  emoji: '🧰',
  description: 'Thiết kế sandbox, chính sách cấp quyền tối thiểu (Least Privilege) và Human-in-the-Loop cho AI Agent có khả năng gọi tool.',
  project: 'Coding & Operations AI Agent có thể chạy lệnh và gọi API nội bộ.',
  problems: [
    {
      icon: '💥',
      title: 'Unbounded Tool Execution',
      desc: 'Agent tự động chạy lệnh xóa file hoặc gọi API thay đổi dữ liệu production khi bị prompt injection.',
    },
    {
      icon: '🌐',
      title: 'SSRF qua Web Fetch Tool',
      desc: 'Agent có tool đọc URL bị lừa gọi vào `http://169.254.169.254/latest/meta-data/` để đánh cắp cloud credentials.',
    },
  ],
  concepts: [
    {
      name: 'Least Privilege for Tools',
      icon: '🔐',
      explain: 'Mỗi Agent chỉ được cấp đúng tập tool tối thiểu cần cho nhiệm vụ. Không dùng chung một token admin cho mọi tool.',
      tip: 'Cấp scoped token ngắn hạn (short-lived) cho từng phiên làm việc của Agent.',
      example: '// Agent hỗ trợ đọc tài liệu chỉ được cấp: ["searchDocs", "getTicket"]\n// Tuyệt đối không cấp: ["deleteUser", "runShell"]',
    },
    {
      name: 'Human-in-the-Loop (HITL) Approval Gates',
      icon: '✋',
      explain: 'Các hành động có rủi ro cao (gửi email hàng loạt, chuyển tiền, xóa dữ liệu, deploy) phải tạm dừng và chờ con người bấm Approve trước khi thực thi.',
      tip: 'Hiển thị rõ tool name và arguments cho người duyệt trước khi xác nhận.',
      example: '// Policy: { tool: "refundOrder", requireApproval: true, maxAutoAmount: 20 }',
    },
    {
      name: 'Egress & SSRF Controls',
      icon: '🌐',
      explain: 'Khi Agent có khả năng fetch URL hoặc gọi webhook, bắt buộc chặn dải IP nội bộ (127.0.0.1, 10.0.0.0/8, 169.254.169.254) và chỉ cho phép HTTPS tới domain nằm trong allowlist.',
      tip: 'Kiểm tra IP sau khi resolve DNS để tránh DNS rebinding attack.',
      example: '// Block private IPs & metadata endpoints:\n// 169.254.169.254, 127.0.0.1, localhost, 10.x.x.x',
    },
    {
      name: 'Ephemeral Sandboxes',
      icon: '📦',
      explain: 'Nếu Agent cần chạy code do AI sinh ra, phải chạy trong sandbox cô lập (microVM / container không có network, giới hạn CPU/RAM/timeout) và hủy ngay sau khi chạy xong.',
      tip: 'Không bao giờ chạy `eval()` hoặc `child_process` trực tiếp trên host server.',
      example: '// Sandbox config: { network: "none", memoryMb: 256, timeoutMs: 5000, readOnlyRoot: true }',
    },
    {
      name: 'Read-Only vs Mutating Tools',
      icon: '⚖️',
      explain: 'Phân loại rõ tool chỉ đọc (read-only) và tool thay đổi trạng thái (mutating). Read-only có thể chạy tự động; mutating cần rate limit, audit log và HITL.',
      tip: 'Đặt tên và metadata `sideEffect: "read" | "write"` cho mọi tool definition.',
      example: '// getOrder (read) -> auto\n// cancelOrder (write) -> requireApproval',
    },
    {
      name: 'Blast Radius Limits',
      icon: '🎯',
      explain: 'Giới hạn số lượng bản ghi tối đa, số tiền tối đa, hoặc số lần gọi tool trong 1 phiên để giảm thiệt hại nếu Agent bị chiếm quyền.',
      tip: 'Kết hợp circuit breaker: nếu Agent gọi lỗi hoặc bị từ chối quá 3 lần liên tiếp thì dừng phiên.',
      example: '// maxToolCallsPerTurn: 5, maxRowsAffected: 100',
    },
  ],
  demos: [
    {
      id: 'tool-policy-engine',
      label: '🧰 Demo 1: Tool Policy Engine',
      language: 'javascript',
      code: `// Policy Engine kiểm soát quyền gọi tool của AI Agent (100% sync)
const POLICY = {
  searchDocs: { allowed: true, requireApproval: false },
  fetchUrl: { allowed: true, requireApproval: false, blockPrivateIp: true },
  deleteRecord: { allowed: false, requireApproval: true },
  refundOrder: { allowed: true, requireApproval: true, maxAmount: 100 },
};

function checkToolCall(toolName, args) {
  const rule = POLICY[toolName];
  if (!rule || !rule.allowed) return { decision: 'DENY', reason: 'Tool khong duoc phep' };
  if (rule.blockPrivateIp && /127\\.0\\.0\\.1|169\\.254\\.169\\.254|localhost/i.test(args.url || '')) {
    return { decision: 'DENY', reason: 'Chan SSRF vao IP noi bo' };
  }
  if (rule.maxAmount && args.amount > rule.maxAmount) {
    return { decision: 'DENY', reason: 'Vuot han muc cho phep' };
  }
  if (rule.requireApproval) return { decision: 'REQUIRE_APPROVAL', reason: 'Can Human-in-the-Loop' };
  return { decision: 'ALLOW', reason: 'OK' };
}

console.log('1:', checkToolCall('searchDocs', { q: 'SLA' }));
console.log('2:', checkToolCall('fetchUrl', { url: 'http://169.254.169.254/latest' }));
console.log('3:', checkToolCall('refundOrder', { amount: 50 }));`,
    },
    {
      id: 'blast-radius-limiter',
      label: '🎯 Demo 2: Blast Radius & Circuit Breaker',
      language: 'javascript',
      code: `// Giới hạn số lần gọi tool trong một phiên Agent
function createSessionGuard(maxCalls) {
  let count = 0;
  return function nextCall(toolName) {
    count++;
    if (count > maxCalls) {
      return { ok: false, error: 'Circuit breaker: vuot qua ' + maxCalls + ' tool calls' };
    }
    return { ok: true, tool: toolName, callNumber: count };
  };
}

const guard = createSessionGuard(2);
console.log(guard('searchDocs'));
console.log(guard('getOrder'));
console.log(guard('getOrder'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'evaluate-tool-call',
      title: 'Viết hàm evaluateToolCall(toolName, args, policy)',
      description: 'Kiểm tra lời gọi tool dựa trên `policy[toolName]`: nếu không tồn tại hoặc `!rule.allowed` trả về `"DENY"`; nếu `rule.requireApproval` là `true` trả về `"REQUIRE_APPROVAL"`; ngược lại trả về `"ALLOW"`.',
      starterCode: `function evaluateToolCall(toolName, args, policy) {
  // TODO: trả về 'DENY', 'REQUIRE_APPROVAL', hoặc 'ALLOW'
  return 'DENY';
}`,
      solution: `function evaluateToolCall(toolName, args, policy) {
  const rule = policy && policy[toolName];
  if (!rule || !rule.allowed) {
    return 'DENY';
  }
  if (rule.requireApproval) {
    return 'REQUIRE_APPROVAL';
  }
  return 'ALLOW';
}`,
      testCases: [
        {
          input: ['deleteDb', {}, { deleteDb: { allowed: false, requireApproval: true } }],
          expected: 'DENY',
        },
        {
          input: ['sendEmail', { to: 'a@b.com' }, { sendEmail: { allowed: true, requireApproval: true } }],
          expected: 'REQUIRE_APPROVAL',
        },
        {
          input: ['readDocs', { q: 'hi' }, { readDocs: { allowed: true, requireApproval: false } }],
          expected: 'ALLOW',
        },
        {
          input: ['unknownTool', {}, {}],
          expected: 'DENY',
        },
      ],
    },
  ],
  templates: [
    {
      id: 'ai-threat-model-template',
      title: 'AI Agent Threat Model Template',
      filename: 'ai-threat-model.md',
      content: `# AI Agent Threat Model

## 1. System Overview
- **Agent Purpose:** [Mô tả nhiệm vụ]
- **Data Sources (RAG):** [Internal Docs / Public Web / User Uploads]
- **Connected Tools:** [Danh sách tool & phân loại Read / Write]

## 2. Trust Boundaries
- Untrusted Input: User prompt, external web pages, uploaded files.
- Privileged Boundary: Backend APIs, Vector DB, Tool Execution Engine.

## 3. Top Risks & Mitigations
| Risk | OWASP ID | Mitigation |
|------|----------|------------|
| Indirect Prompt Injection | LLM01 | Delimiters + Input/Output Classifier |
| Excessive Agency | LLM06 | Least Privilege + HITL Approval |
| Cross-Tenant Data Leak | LLM02 | Vector DB Pre-filter by tenantId |
| SSRF via Fetch Tool | - | Block private IP ranges + Domain Allowlist |
`,
    },
  ],
  quiz: [
    {
      question: 'Mục đích chính của Human-in-the-Loop (HITL) Approval Gate là gì?',
      options: [
        'Tăng tốc độ phản hồi của LLM',
        'Yêu cầu con người xác nhận trước khi Agent thực thi hành động có rủi ro cao',
        'Thay thế hoàn toàn authentication',
        'Giảm chi phí embedding',
      ],
      correct: 1,
      explain: 'HITL ngăn Agent tự ý thực hiện các thao tác nhạy cảm (xóa dữ liệu, chuyển tiền) mà chưa có sự đồng ý của con người.',
    },
    {
      question: 'Dải IP nào cần chặn đầu tiên để chống SSRF khi Agent có tool fetch URL?',
      options: [
        '8.8.8.8',
        '169.254.169.254 (Cloud Metadata) và 127.0.0.1 / 10.0.0.0/8',
        '1.1.1.1',
        'Mọi địa chỉ IPv6 công cộng',
      ],
      correct: 1,
      explain: '169.254.169.254 là cloud metadata endpoint chứa IAM credentials; 127.0.0.1 và 10.0.0.0/8 là mạng nội bộ.',
    },
    {
      question: 'Cách an toàn nhất để chạy code Python/JS do AI Agent sinh ra là gì?',
      options: [
        'Dùng eval() trực tiếp trên API server',
        'Chạy trong Ephemeral Sandbox (microVM/container cô lập, không network, có timeout)',
        'Lưu vào database rồi chạy bằng cronjob root',
        'Chỉ kiểm tra bằng regex trước khi chạy trên host',
      ],
      correct: 1,
      explain: 'Ephemeral sandbox cô lập hoàn toàn tiến trình thực thi, giới hạn tài nguyên và hủy ngay sau khi xong.',
    },
    {
      question: 'Blast Radius Limit giúp ích gì khi Agent gặp sự cố hoặc bị chiếm quyền?',
      options: [
        'Giới hạn số lượng tác động tối đa (số lần gọi, số bản ghi, số tiền) trong một phiên',
        'Tự động sửa lỗi code cho Agent',
        'Tăng số lượng token context window',
        'Xóa toàn bộ log để tiết kiệm ổ cứng',
      ],
      correct: 0,
      explain: 'Blast Radius Limit đảm bảo ngay cả khi Agent hoạt động sai lệch, thiệt hại vẫn bị giới hạn trong ngưỡng an toàn.',
    },
  ],
};
