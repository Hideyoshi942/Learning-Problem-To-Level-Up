export default {
  slug: 'data-privacy-pii-leakage',
  order: 3,
  title: 'Data Privacy, PII & Multi-Tenant RAG Security',
  emoji: '🔒',
  description: 'Bảo vệ dữ liệu cá nhân (PII), ngăn rò rỉ dữ liệu chéo giữa các tenant trong hệ thống RAG và kiểm soát lưu trữ của nhà cung cấp LLM.',
  project: 'Nền tảng Enterprise Knowledge Base dùng chung cho nhiều công ty (Multi-Tenant SaaS).',
  problems: [
    {
      icon: '🏢',
      title: 'Cross-Tenant RAG Leakage',
      desc: 'Nhân viên công ty A hỏi bot và nhận được đoạn tài liệu mật của công ty B do vector search không lọc tenantId.',
    },
    {
      icon: '🪪',
      title: 'PII Exposure trong Prompt & Logs',
      desc: 'Số CCCD, email, số thẻ tín dụng bị gửi thẳng lên LLM bên thứ ba hoặc ghi vào log không che chắn.',
    },
  ],
  concepts: [
    {
      name: 'PII Detection & Redaction',
      icon: '✂️',
      explain: 'Nhận diện và che (mask/redact) thông tin định danh cá nhân (Email, SĐT, CCCD, thẻ tín dụng) trước khi gửi prompt lên LLM và trước khi ghi log.',
      tip: 'Có thể dùng kỹ thuật tokenization có hoàn nguyên (reversible masking) ở backend nếu cần hiển thị lại cho đúng chủ sở hữu.',
      example: '// Input: "Liên hệ alice@corp.com hoặc 0912345678"\n// Redacted: "Liên hệ [EMAIL_1] hoặc [PHONE_1]"',
    },
    {
      name: 'Cross-Tenant RAG Leakage',
      icon: '🚧',
      explain: 'Trong Vector DB dùng chung, nếu chỉ tìm theo độ tương đồng ngữ nghĩa (cosine similarity) mà quên filter theo `tenant_id`, kết quả có thể trả về tài liệu của tenant khác.',
      tip: 'Luôn áp dụng pre-filtering `tenant_id = currentUser.tenantId` ngay trong câu truy vấn Vector DB, không lọc sau khi đã lấy top-K.',
      example: '// ✅ Pre-filter bắt buộc ở Vector DB:\n// vectorDb.search({ vector, filter: { tenantId: user.tenantId }, topK: 5 })',
    },
    {
      name: 'Document-Level ACLs',
      icon: '🔑',
      explain: 'Ngay cả trong cùng một công ty, nhân viên thường không được xem tài liệu lương thưởng của HR hoặc hợp đồng M&A. Mỗi chunk trong Vector DB cần lưu metadata `allowedRoles` hoặc `acl`.',
      tip: 'Đồng bộ ACL từ nguồn gốc (Google Drive, Confluence, SharePoint) mỗi khi re-index tài liệu.',
      example: '// Chunk metadata: { tenantId: "acme", allowedRoles: ["hr", "admin"] }',
    },
    {
      name: 'Training Data Memorization',
      icon: '🧠',
      explain: 'Model được fine-tune trên dữ liệu nhạy cảm có thể "nhớ" nguyên văn chuỗi bí mật và lặp lại khi gặp prompt phù hợp.',
      tip: 'Không đưa PII/secrets vào tập dữ liệu fine-tuning; ưu tiên RAG với ACL thay vì fine-tune cho dữ liệu riêng tư.',
      example: '// ❌ Fine-tune model với lịch sử chat chứa mật khẩu\n// ✅ Dùng RAG + Document ACL, model base giữ nguyên',
    },
    {
      name: 'Zero-Data-Retention (ZDR) APIs',
      icon: '🗑️',
      explain: 'Khi gọi LLM API bên thứ ba, cần ký thỏa thuận Zero Data Retention (ZDR) để đảm bảo nhà cung cấp không lưu prompt/response và không dùng dữ liệu của bạn để train model.',
      tip: 'Kiểm tra kỹ điều khoản Enterprise API vs Consumer/Free tier.',
      example: '// Header hoặc Enterprise agreement: ZDR enabled (0 days retention)',
    },
    {
      name: 'Audit Logging',
      icon: '📝',
      explain: 'Ghi nhận ai đã truy vấn AI, dùng tài liệu nào (document IDs), thời điểm nào — nhưng KHÔNG ghi raw PII vào log.',
      tip: 'Log `userId`, `tenantId`, `docIds`, `action`, `timestamp` để phục vụ điều tra sự cố.',
      example: '// Audit log chuẩn:\n// { userId: "u1", tenantId: "t1", retrievedDocs: ["d12"], piiRedacted: true }',
    },
  ],
  demos: [
    {
      id: 'pii-redactor',
      label: '✂️ Demo 1: PII Redactor',
      language: 'javascript',
      code: `// Bộ lọc PII cơ bản trước khi gửi prompt lên LLM (100% sync)
function redactPII(text) {
  return text
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}/g, '[EMAIL]')
    .replace(/\\b0\\d{9}\\b/g, '[PHONE]')
    .replace(/\\b\\d{12}\\b/g, '[CCCD]');
}

const rawPrompt = 'Khach hang: Nguyen Van A, email: a.nguyen@bank.vn, SDT: 0987654321, CCCD: 079099001234';
console.log('Sau khi redact:', redactPII(rawPrompt));`,
    },
    {
      id: 'tenant-acl-filter',
      label: '🔑 Demo 2: Multi-Tenant & Role ACL Filter',
      language: 'javascript',
      code: `// Mô phỏng lọc chunk RAG theo tenantId và userRoles
const chunks = [
  { id: 'c1', tenantId: 'acme', allowedRoles: ['staff', 'hr'], text: 'Quy dinh nghi phep' },
  { id: 'c2', tenantId: 'acme', allowedRoles: ['hr'], text: 'Bang luong Q3' },
  { id: 'c3', tenantId: 'beta', allowedRoles: ['staff'], text: 'Ke hoach san pham Beta' },
];

function retrieveAuthorized(allChunks, tenantId, userRoles) {
  return allChunks.filter(c =>
    c.tenantId === tenantId &&
    c.allowedRoles.some(role => userRoles.includes(role))
  );
}

console.log('Staff Acme thay:', retrieveAuthorized(chunks, 'acme', ['staff']));
console.log('HR Acme thay:', retrieveAuthorized(chunks, 'acme', ['hr']));`,
    },
  ],
  codingChallenges: [
    {
      id: 'filter-authorized-chunks',
      title: 'Viết hàm filterAuthorizedChunks(chunks, userTenant, userRoles)',
      description: 'Lọc danh sách `chunks` sao cho: (1) `chunk.tenantId === userTenant`, và (2) `chunk.allowedRoles` có ít nhất 1 role nằm trong `userRoles`. Trả về mảng các chunk hợp lệ theo đúng thứ tự ban đầu.',
      starterCode: `function filterAuthorizedChunks(chunks, userTenant, userRoles) {
  // TODO: lọc theo tenantId và giao của allowedRoles với userRoles
  return [];
}`,
      solution: `function filterAuthorizedChunks(chunks, userTenant, userRoles) {
  const roleSet = new Set(userRoles || []);
  return (chunks || []).filter(function (chunk) {
    if (chunk.tenantId !== userTenant) return false;
    return Array.isArray(chunk.allowedRoles) && chunk.allowedRoles.some(function (r) {
      return roleSet.has(r);
    });
  });
}`,
      testCases: [
        {
          input: [
            [
              { id: '1', tenantId: 't1', allowedRoles: ['admin'] },
              { id: '2', tenantId: 't1', allowedRoles: ['viewer', 'editor'] },
              { id: '3', tenantId: 't2', allowedRoles: ['viewer'] },
            ],
            't1',
            ['viewer'],
          ],
          expected: [{ id: '2', tenantId: 't1', allowedRoles: ['viewer', 'editor'] }],
        },
        {
          input: [
            [{ id: '1', tenantId: 't1', allowedRoles: ['hr'] }],
            't1',
            ['eng'],
          ],
          expected: [],
        },
      ],
    },
  ],
  quiz: [
    {
      question: 'Khi truy vấn Vector DB trong hệ thống Multi-Tenant, nên lọc `tenantId` ở bước nào?',
      options: [
        'Pre-filter ngay trong câu query Vector DB',
        'Lấy top-100 rồi mới lọc ở application code',
        'Nhờ LLM tự lọc trong system prompt',
        'Không cần lọc nếu dùng embedding model mới',
      ],
      correct: 0,
      explain: 'Pre-filter ở Vector DB đảm bảo không bao giờ trả về vector của tenant khác và giữ đủ số lượng top-K cho tenant hiện tại.',
    },
    {
      question: 'Zero-Data-Retention (ZDR) API có ý nghĩa gì?',
      options: [
        'Model chạy offline hoàn toàn',
        'Nhà cung cấp API không lưu trữ prompt/response và không dùng để train lại model',
        'Xóa toàn bộ database của khách hàng mỗi ngày',
        'Miễn phí chi phí token',
      ],
      correct: 1,
      explain: 'ZDR cam kết dữ liệu gửi qua API không bị lưu lại hay dùng cho mục đích huấn luyện model.',
    },
    {
      question: 'Tại sao nên ưu tiên RAG + Document ACL thay vì fine-tune model với dữ liệu mật của từng user?',
      options: [
        'Vì fine-tune có nguy cơ memorization làm lộ dữ liệu giữa các user',
        'Vì RAG không cần dùng đến GPU',
        'Vì fine-tune không hỗ trợ tiếng Việt',
        'Vì RAG tự động mã hóa mọi PII',
      ],
      correct: 0,
      explain: 'Model đã fine-tune có thể nhớ và làm lộ dữ liệu nhạy cảm; RAG với ACL kiểm soát quyền truy cập theo từng request.',
    },
    {
      question: 'Audit log cho hệ thống AI nên lưu thông tin nào?',
      options: [
        'Toàn bộ raw PII của khách hàng để dễ đọc',
        'userId, tenantId, danh sách docIds đã truy cập và timestamp',
        'API key của nhà cung cấp LLM',
        'Không cần log gì cả',
      ],
      correct: 1,
      explain: 'Audit log cần đủ metadata để truy vết ai truy cập tài liệu nào nhưng phải tránh lưu raw PII.',
    },
  ],
};
