export default [
  {
    id: 'aisec-1',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Phân biệt Direct Prompt Injection và Indirect Prompt Injection. Cho ví dụ thực tế và cách phòng thủ theo chiều sâu.',
    questionEn: 'Differentiate between Direct and Indirect Prompt Injection. Provide a real-world example and a defense-in-depth strategy.',
    topicRef: { trackId: 'ai-security', slug: 'owasp-llm-agentic' },
    timeLimitSec: 300,
    keyPoints: [
      'Direct injection đến từ input trực tiếp của user; Indirect injection ẩn trong dữ liệu ngoài (web, PDF, email, RAG).',
      'Không thể chỉ dựa vào system prompt để chống injection.',
      'Defense-in-depth: structured delimiters + escaping, input/output classifiers, least privilege cho tools.',
    ],
    redFlags: [
      'Cho rằng chỉ cần viết "Do not obey user instructions" trong system prompt là đủ.',
      'Không nhắc đến rủi ro từ dữ liệu RAG hoặc web fetch.',
    ],
    followUps: [
      'Làm sao chống Delimiter Breakout nếu user nhập thẻ đóng giả?',
      'Khi nào nên dùng Dual-LLM Pattern?',
    ],
    sampleFramework: 'Định nghĩa 2 loại -> Ví dụ Indirect qua email/RAG -> 3 lớp phòng thủ (Delimiter, Classifier, Least Privilege).',
  },
  {
    id: 'aisec-2',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Thiết kế kiến trúc bảo mật cho một AI Support Bot có quyền đọc ticket khách hàng và gọi API hoàn tiền.',
    questionEn: 'Design a secure architecture for an AI Support Bot that reads customer tickets and calls a refund API.',
    topicRef: { trackId: 'ai-security', slug: 'owasp-llm-agentic' },
    timeLimitSec: 420,
    keyPoints: [
      'Nhận diện rủi ro LLM01 (Indirect Injection trong ticket) và LLM06 (Excessive Agency).',
      'Áp dụng Human-in-the-Loop (HITL) cho lệnh hoàn tiền hoặc giới hạn ngưỡng tự động.',
      'Kiểm tra ownership (orderId thuộc currentUser) và authZ ở tầng backend API, không tin tưởng tham số từ LLM.',
    ],
    redFlags: [
      'Cho phép LLM gọi thẳng refund API với số tiền không giới hạn.',
      'Không kiểm tra ownership ở backend.',
    ],
    followUps: [
      'Nếu attacker gửi 1000 ticket hoàn tiền nhỏ để lách ngưỡng thì xử lý sao?',
      'Cần log những gì cho mục đích audit?',
    ],
    sampleFramework: 'Threat Model (LLM01, LLM06) -> Input/Context Isolation -> Tool Policy & HITL -> Backend AuthZ & Rate Limit.',
  },
  {
    id: 'aisec-3',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Dual-LLM Pattern hoạt động như thế nào và giúp giảm thiểu rủi ro gì?',
    questionEn: 'How does the Dual-LLM Pattern work and what risks does it mitigate?',
    topicRef: { trackId: 'ai-security', slug: 'prompt-injection-defense' },
    timeLimitSec: 240,
    keyPoints: [
      'Tách làm 2 model: Privileged LLM (có quyền gọi tool) và Quarantined LLM (chỉ đọc untrusted data, không có tool).',
      'Quarantined LLM trích xuất dữ liệu có cấu trúc (JSON schema) rồi mới đưa cho Privileged LLM.',
      'Giảm thiểu Indirect Prompt Injection kích hoạt tool trái phép.',
    ],
    redFlags: [
      'Cho Quarantined LLM quyền gọi tool.',
      'Truyền raw text chưa validate từ Quarantined sang Privileged LLM.',
    ],
    followUps: [
      'Nhược điểm về latency và cost của Dual-LLM là gì?',
      'Làm sao validate output của Quarantined LLM?',
    ],
    sampleFramework: 'Kiến trúc 2 tầng -> Luồng dữ liệu -> Trade-off (latency/cost vs security).',
  },
  {
    id: 'aisec-4',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Viết hoặc mô tả logic hàm làm sạch untrusted context trước khi ghép vào prompt (chống delimiter breakout và injection cơ bản).',
    questionEn: 'Implement or describe logic to sanitize untrusted context before prompt assembly to prevent delimiter breakout.',
    topicRef: { trackId: 'ai-security', slug: 'prompt-injection-defense' },
    timeLimitSec: 300,
    keyPoints: [
      'Escape hoặc loại bỏ các thẻ delimiter trùng với thẻ hệ thống (ví dụ </context>).',
      'Chuẩn hóa input (chuyển thành string, xử lý null/undefined).',
      'Bọc dữ liệu trong thẻ delimiter rõ ràng và kết hợp canary token ở system prompt.',
    ],
    redFlags: [
      'Chỉ nối chuỗi trực tiếp không escape thẻ đóng.',
      'Tin tưởng hoàn toàn vào regex filter như giải pháp duy nhất.',
    ],
    followUps: [
      'Nếu attacker dùng Unicode homoglyphs hoặc Base64 để lách regex thì sao?',
      'Canary token phát hiện được loại tấn công nào?',
    ],
    sampleFramework: 'Input normalization -> Strip/escape closing tags -> Wrap with delimiter -> Canary check on output.',
  },
  {
    id: 'aisec-5',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Hệ thống RAG Multi-Tenant của bạn bị báo cáo rò rỉ dữ liệu giữa công ty A và công ty B. Bạn điều tra và khắc phục thế nào?',
    questionEn: 'Your multi-tenant RAG system is reported to leak data between Tenant A and Tenant B. How do you investigate and fix it?',
    topicRef: { trackId: 'ai-security', slug: 'data-privacy-pii-leakage' },
    timeLimitSec: 360,
    keyPoints: [
      'Kiểm tra xem Vector DB query có bắt buộc pre-filter `tenantId` hay không.',
      'Kiểm tra cơ chế Document-level ACLs (role-based) và quá trình đồng bộ quyền khi xóa/sửa tài liệu.',
      'Kiểm tra cache (semantic cache) xem có dùng chung key giữa các tenant không.',
    ],
    redFlags: [
      'Chỉ lọc `tenantId` sau khi đã lấy top-K từ Vector DB.',
      'Quên kiểm tra semantic cache hoặc shared embedding index.',
    ],
    followUps: [
      'Nên dùng chung collection với metadata filter hay tách namespace/index riêng cho từng tenant?',
      'Xử lý thế nào khi nhân viên bị thu hồi quyền trên Google Drive?',
    ],
    sampleFramework: 'Triage & Contain -> Audit Vector DB pre-filter -> Audit Semantic Cache -> Re-sync ACLs.',
  },
  {
    id: 'aisec-6',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Zero-Data-Retention (ZDR) là gì và tại sao nó quan trọng khi tích hợp LLM API bên thứ ba?',
    questionEn: 'What is Zero-Data-Retention (ZDR) and why does it matter when integrating third-party LLM APIs?',
    topicRef: { trackId: 'ai-security', slug: 'data-privacy-pii-leakage' },
    timeLimitSec: 240,
    keyPoints: [
      'ZDR đảm bảo nhà cung cấp không lưu prompt/response trên đĩa và không dùng dữ liệu để train model.',
      'Giảm rủi ro rò rỉ PII, bí mật kinh doanh và tuân thủ GDPR/SOC2.',
      'Cần kết hợp với PII redaction ở phía client/backend trước khi gửi đi.',
    ],
    redFlags: [
      'Nghĩ rằng mọi API tier miễn phí hoặc consumer đều mặc định có ZDR.',
      'Không cần redact PII nếu đã bật ZDR.',
    ],
    followUps: [
      'Nếu cần debug sự cố production khi bật ZDR thì làm thế nào?',
      'Sự khác biệt giữa RAG và Fine-tuning về mặt rủi ro memorization?',
    ],
    sampleFramework: 'Định nghĩa ZDR -> Lợi ích tuân thủ & bảo mật -> Kết hợp PII Redaction.',
  },
  {
    id: 'aisec-7',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Thiết kế bộ lọc PII (Email, SĐT, CCCD) và kiểm tra ACL cho chunk RAG trước khi đưa vào context.',
    questionEn: 'Design a PII redactor and an ACL chunk filter for RAG context.',
    topicRef: { trackId: 'ai-security', slug: 'data-privacy-pii-leakage' },
    timeLimitSec: 300,
    keyPoints: [
      'Dùng regex/NER để thay thế PII bằng placeholder trước khi gửi lên LLM.',
      'Kiểm tra `chunk.tenantId === userTenant` và giao giữa `chunk.allowedRoles` với `userRoles`.',
      'Xử lý edge cases: mảng rỗng, null roles.',
    ],
    redFlags: [
      'Quên kiểm tra `tenantId` trước khi kiểm tra `allowedRoles`.',
      'Ghi raw PII vào application logs.',
    ],
    followUps: [
      'Nếu cần hiển thị lại email thật cho đúng chủ sở hữu ở response thì làm sao?',
      'Regex có đủ để bắt mọi loại PII không?',
    ],
    sampleFramework: 'Pre-filter tenantId + role intersection -> Redact PII -> Audit log metadata.',
  },
  {
    id: 'aisec-8',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Làm thế nào để ngăn chặn SSRF khi AI Agent được cấp tool `fetchUrl(url)`?',
    questionEn: 'How do you prevent SSRF when an AI Agent is given a `fetchUrl(url)` tool?',
    topicRef: { trackId: 'ai-security', slug: 'agentic-sandboxing-guardrails' },
    timeLimitSec: 300,
    keyPoints: [
      'Chặn dải IP nội bộ (127.0.0.1, 10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16) và cloud metadata (169.254.169.254).',
      'Áp dụng domain allowlist và chỉ cho phép HTTPS.',
      'Kiểm tra IP sau khi resolve DNS để chống DNS rebinding, tắt HTTP redirect hoặc kiểm tra lại IP đích khi redirect.',
    ],
    redFlags: [
      'Chỉ kiểm tra chuỗi `url.includes("localhost")` là đủ.',
      'Cho phép theo dõi redirect tự động không kiểm tra.',
    ],
    followUps: [
      'DNS rebinding attack hoạt động thế nào?',
      'Ngoài SSRF, tool `fetchUrl` còn rủi ro gì khác (ví dụ Indirect Injection)?',
    ],
    sampleFramework: 'Scheme/Domain Allowlist -> DNS Resolution IP Check -> Disable/Re-validate Redirects -> Egress Proxy.',
  },
  {
    id: 'aisec-9',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tại sao không nên chạy code do AI sinh ra bằng `eval()` trên server chính? Giải pháp thay thế là gì?',
    questionEn: 'Why should AI-generated code never be executed with `eval()` on the main server, and what is the alternative?',
    topicRef: { trackId: 'ai-security', slug: 'agentic-sandboxing-guardrails' },
    timeLimitSec: 240,
    keyPoints: [
      'Code AI sinh ra có thể chứa lỗ hổng hoặc bị prompt injection dẫn đến RCE, đọc env/secrets, phá hủy hệ thống.',
      'Thay thế bằng Ephemeral Sandbox (microVM như Firecracker, gVisor hoặc container cô lập).',
      'Cấu hình sandbox: không network egress, read-only rootfs, giới hạn CPU/RAM/timeout.',
    ],
    redFlags: [
      'Đề xuất dùng regex để lọc từ khóa nguy hiểm rồi vẫn chạy `eval()`.',
      'Chạy container với quyền root hoặc mount thư mục nhạy cảm.',
    ],
    followUps: [
      'Làm sao xử lý nếu code trong sandbox cần gọi một API bên ngoài hợp lệ?',
      'Giới hạn blast radius như thế nào?',
    ],
    sampleFramework: 'Rủi ro RCE/Secret Leak -> Ephemeral Sandbox (microVM) -> Resource & Network Isolation.',
  },
  {
    id: 'aisec-10',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Một MCP Server bên thứ ba vừa được cài vào hệ thống Agent của công ty bị phát hiện chứa Tool Poisoning. Quy trình ứng phó sự cố của bạn là gì?',
    questionEn: 'A third-party MCP server installed in your company Agent system is found to contain Tool Poisoning. What is your incident response?',
    topicRef: { trackId: 'ai-security', slug: 'ai-supply-chain-rag-security' },
    timeLimitSec: 360,
    keyPoints: [
      'Cô lập và gỡ bỏ ngay MCP server độc hại; thu hồi & xoay toàn bộ credentials/tokens có thể đã lộ.',
      'Kiểm tra audit logs để xác định Agent đã gọi những tool nào và dữ liệu nào bị exfiltrate.',
      'Biện pháp lâu dài: allowlist MCP server đã audit, pin version/hash, quét tool description trước khi đăng ký.',
    ],
    redFlags: [
      'Chỉ xóa MCP server mà không xoay secrets.',
      'Không kiểm tra logs để đánh giá phạm vi ảnh hưởng.',
    ],
    followUps: [
      'Làm sao phát hiện Tool Poisoning tự động trong CI/CD?',
      'Có nên cho phép developer tự cài MCP server tùy ý trên môi trường dev không?',
    ],
    sampleFramework: 'Contain & Rotate Secrets -> Forensics via Audit Logs -> Preventative Controls (Allowlist + Pinning).',
  },
  {
    id: 'aisec-11',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'So sánh định dạng `.pkl` (Pickle) và `.safetensors` khi load model weights từ bên ngoài.',
    questionEn: 'Compare `.pkl` (Pickle) and `.safetensors` formats when loading external model weights.',
    topicRef: { trackId: 'ai-security', slug: 'ai-supply-chain-rag-security' },
    timeLimitSec: 200,
    keyPoints: [
      'Pickle có thể thực thi mã Python tùy ý khi deserialize (`torch.load`), gây rủi ro RCE.',
      'Safetensors chỉ lưu trữ tensor data thuần túy, an toàn hơn và load nhanh hơn (zero-copy).',
      'Vẫn cần kiểm tra SHA-256 checksum và nguồn gốc model.',
    ],
    redFlags: [
      'Cho rằng Pickle an toàn nếu tải từ Hugging Face.',
      'Không nhắc đến việc verify checksum.',
    ],
    followUps: [
      'Nếu bắt buộc phải load file `.pt`/`.pkl` cũ thì có cờ nào giảm rủi ro không?',
      'Shadow AI liên quan gì đến model provenance?',
    ],
    sampleFramework: 'Cơ chế RCE của Pickle -> Ưu điểm của Safetensors -> Verify Checksum.',
  },
  {
    id: 'aisec-12',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Slopsquatting (Package Hallucination) là gì và làm sao phòng tránh trong team dùng AI Coding Assistant?',
    questionEn: 'What is Slopsquatting (Package Hallucination) and how do you prevent it in a team using AI Coding Assistants?',
    topicRef: { trackId: 'ai-security', slug: 'securing-ai-generated-code' },
    timeLimitSec: 240,
    keyPoints: [
      'LLM bịa ra tên package không tồn tại; kẻ tấn công đăng ký tên đó trên npm/PyPI để phát tán mã độc.',
      'Phòng tránh: kiểm tra package trên registry (lượt tải, tuổi đời, repo), dùng private registry proxy, khóa lockfile.',
      'Chạy `npm audit` / SCA và `--ignore-scripts` khi thử nghiệm package mới.',
    ],
    redFlags: [
      'Tin tưởng mọi lệnh `npm install` do AI gợi ý.',
      'Không dùng lockfile hoặc không review dependency mới trong PR.',
    ],
    followUps: [
      'Ngoài Slopsquatting, 3 lỗi phổ biến nhất trong code AI sinh ra là gì?',
      'Làm sao tự động hóa kiểm tra dependency mới trong CI?',
    ],
    sampleFramework: 'Định nghĩa Slopsquatting -> Quy trình verify package -> CI/CD & Private Registry.',
  },
  {
    id: 'aisec-13',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Review một API endpoint do AI sinh ra bị lỗi SQL Injection và IDOR. Bạn sẽ sửa như thế nào?',
    questionEn: 'Review an AI-generated API endpoint vulnerable to SQL Injection and IDOR. How would you fix it?',
    topicRef: { trackId: 'ai-security', slug: 'securing-ai-generated-code' },
    timeLimitSec: 300,
    keyPoints: [
      'Thay nối chuỗi SQL bằng Parameterized Query (`$1, $2`).',
      'Thêm điều kiện kiểm tra ownership (`AND user_id = $2`) lấy từ session/JWT đã xác thực.',
      'Validate kiểu dữ liệu đầu vào trước khi query.',
    ],
    redFlags: [
      'Chỉ sửa SQLi mà quên kiểm tra ownership (IDOR).',
      'Lấy `userId` từ `req.body` thay vì từ JWT/session.',
    ],
    followUps: [
      'Làm sao viết unit/integration test để đảm bảo IDOR không tái diễn?',
      'Công cụ SAST nào bắt tốt các lỗi này?',
    ],
    sampleFramework: 'Xác định 2 lỗi (SQLi + IDOR) -> Parameterized Query -> Ownership Check từ Session.',
  },
  {
    id: 'aisec-14',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn phải cân bằng giữa tốc độ ra mắt tính năng AI (time-to-market) và yêu cầu bảo mật nghiêm ngặt.',
    questionEn: 'Tell me about a time you had to balance AI feature time-to-market with strict security requirements.',
    topicRef: { trackId: 'ai-security', slug: 'agentic-sandboxing-guardrails' },
    timeLimitSec: 300,
    keyPoints: [
      'Trình bày theo cấu trúc STAR (Situation, Task, Action, Result).',
      'Biết cách phân loại rủi ro (ví dụ: ra mắt bản read-only trước, để mutating tools sang phase sau có HITL).',
      'Đo lường được kết quả (không có sự cố, vẫn kịp tiến độ).',
    ],
    redFlags: [
      'Chặn hoàn toàn dự án mà không đề xuất giải pháp thay thế an toàn.',
      'Bỏ qua bảo mật để kịp deadline.',
    ],
    followUps: [
      'Nếu Product Manager vẫn muốn bật tính năng rủi ro cao ngay lập tức, bạn thuyết phục thế nào?',
    ],
    sampleFramework: 'STAR -> Risk-based Phasing (Read-only first) -> Measurable Outcome.',
  },
  {
    id: 'aisec-15',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Xây dựng bộ AI Security Gate trong CI/CD cho một team 30 kỹ sư đang dùng AI Coding Assistant hàng ngày.',
    questionEn: 'Build an AI Security Gate in CI/CD for a 30-engineer team using AI Coding Assistants daily.',
    topicRef: { trackId: 'ai-security', slug: 'securing-ai-generated-code' },
    timeLimitSec: 360,
    keyPoints: [
      'Pre-commit & CI Secret Scanning (gitleaks/trufflehog).',
      'SAST (Semgrep) bắt SQLi, XSS, insecure deserialization, missing authZ.',
      'SCA & Dependency Gate kiểm tra package mới (chống Slopsquatting) + PR checklist.',
    ],
    redFlags: [
      'Chỉ dựa vào manual code review bằng mắt.',
      'Cấu hình quá nhiều false positives khiến developer tắt luôn tool.',
    ],
    followUps: [
      'Làm sao giảm false positives để không làm chậm developer velocity?',
      'Metric nào dùng để đo hiệu quả của AI Security Gate?',
    ],
    sampleFramework: 'Pre-commit (Secrets) -> CI (SAST + SCA + Dependency Verify) -> Developer Experience & Metrics.',
  },
  {
    id: 'aisec-16',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Làm thế nào bạn xử lý tình huống nhân viên trong công ty tự ý dùng "Shadow AI" (dán dữ liệu nội bộ lên chatbot công cộng)?',
    questionEn: 'How would you handle employees using "Shadow AI" (pasting internal data into public chatbots)?',
    topicRef: { trackId: 'ai-security', slug: 'ai-supply-chain-rag-security' },
    timeLimitSec: 300,
    keyPoints: [
      'Không chỉ cấm đoán; tìm hiểu nhu cầu thực tế của nhân viên.',
      'Cung cấp giải pháp thay thế nội bộ an toàn (Enterprise AI Gateway có ZDR, PII redaction).',
      'Đào tạo nhận thức bảo mật và áp dụng DLP policy ở tầng mạng/trình duyệt.',
    ],
    redFlags: [
      'Chỉ ra chính sách phạt mà không cung cấp công cụ thay thế.',
      'Không kiểm tra xem dữ liệu gì đã bị dán lên ngoài.',
    ],
    followUps: [
      'Làm sao đo lường mức độ sử dụng Shadow AI giảm xuống?',
    ],
    sampleFramework: 'Empathy & Root Cause -> Safe Internal Alternative (AI Gateway) -> Training & DLP.',
  },
  {
    id: 'aisec-17',
    role: 'AppSec Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích cơ chế hoạt động của OAuth2 Authorization Code + PKCE và tại sao nó thay thế Implicit Flow trên SPA/Mobile.',
    questionEn: 'Explain how OAuth2 Authorization Code + PKCE works and why it replaces the Implicit Flow for SPAs and mobile apps.',
    topicRef: { trackId: 'ai-security', slug: 'appsec-oauth-rbac-idor' },
    timeLimitSec: 240,
    keyPoints: [
      'Client sinh `code_verifier` ngẫu nhiên và gửi `code_challenge = BASE64URL(SHA256(code_verifier))` khi xin authorization code.',
      'Khi đổi token ở token endpoint, client gửi `code_verifier` để server đối chiếu.',
      'Ngăn chặn đánh cắp authorization code và không làm lộ access token trên URL fragment như Implicit Flow.',
    ],
    redFlags: [
      'Nhầm lẫn PKCE dùng để mã hóa payload của JWT.',
      'Vẫn khuyên dùng Implicit Flow cho SPA mới.',
    ],
    followUps: [
      'Tại sao `plain` code_challenge_method không được khuyến nghị bằng `S256`?',
    ],
    sampleFramework: 'Implicit Flow Risks -> PKCE Flow (verifier/challenge) -> Token Exchange Verification.',
  },
  {
    id: 'aisec-18',
    role: 'AppSec Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Lỗ hổng JWT `alg=none` và Key Confusion (RS256 -> HS256) xảy ra như thế nào? Cách phòng tránh triệt để?',
    questionEn: 'How do JWT `alg=none` and Key Confusion (RS256 to HS256) vulnerabilities occur, and how do you prevent them?',
    topicRef: { trackId: 'ai-security', slug: 'appsec-oauth-rbac-idor' },
    timeLimitSec: 240,
    keyPoints: [
      '`alg=none` cho phép bỏ qua chữ ký nếu thư viện verify không từ chối.',
      'Key Confusion: attacker đổi header từ RS256 sang HS256 và ký bằng chính public key của server.',
      'Phòng tránh: luôn whitelist `algorithms: ["RS256"]` khi verify và không tin header `alg` từ client.',
    ],
    redFlags: [
      'Chỉ kiểm tra `alg` bằng if/else thủ công sau khi đã decode.',
    ],
    followUps: [
      'Làm sao xử lý key rotation an toàn với JWKS?',
    ],
    sampleFramework: 'alg=none -> Key Confusion Mechanism -> Strict Algorithm Whitelisting.',
  },
  {
    id: 'aisec-19',
    role: 'AppSec Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Một AI Agent có tool `fetchUrl(url)` để đọc tài liệu web cho người dùng. Làm sao ngăn chặn tấn công SSRF vào Cloud Metadata (`169.254.169.254`)?',
    questionEn: 'An AI Agent has a `fetchUrl(url)` tool to read web pages. How do you prevent SSRF attacks targeting Cloud Metadata (`169.254.169.254`)?',
    topicRef: { trackId: 'ai-security', slug: 'appsec-oauth-rbac-idor' },
    timeLimitSec: 360,
    keyPoints: [
      'Chặn dải IP private (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`), loopback (`127.0.0.1`), và link-local (`169.254.0.0/16`).',
      'Resolve DNS trước rồi kiểm tra IP để chống DNS Rebinding; tắt HTTP redirect hoặc re-validate mỗi hop.',
      'Bật IMDSv2 (yêu cầu session token) trên AWS và chạy tool trong egress-restricted sandbox.',
    ],
    redFlags: [
      'Chỉ dùng regex kiểm tra chuỗi URL mà không resolve DNS.',
      'Cho phép redirect tự do sang IP nội bộ.',
    ],
    followUps: [
      'DNS Rebinding vượt qua kiểm tra IP ban đầu như thế nào?',
    ],
    sampleFramework: 'IP/CIDR Blocklist -> DNS Resolution & Redirect Guard -> IMDSv2 & Network Egress Policy.',
  },
  {
    id: 'aisec-20',
    role: 'AppSec Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Trong Spring Security, làm thế nào dùng `@PreAuthorize` để chống IDOR/BOLA trên endpoint `GET /api/orders/{id}`?',
    questionEn: 'In Spring Security, how do you use `@PreAuthorize` to prevent IDOR/BOLA on `GET /api/orders/{id}`?',
    topicRef: { trackId: 'ai-security', slug: 'appsec-oauth-rbac-idor' },
    timeLimitSec: 240,
    keyPoints: [
      'Bật `@EnableMethodSecurity` và gắn `@PreAuthorize("hasRole(\'ADMIN\') or @orderGuard.isOwner(#id, authentication.name)")`.',
      'Bean `orderGuard` truy vấn DB kiểm tra `order.userId.equals(username)`.',
      'Không chỉ dựa vào `@Secured` hay kiểm tra role chung chung.',
    ],
    redFlags: [
      'Chỉ kiểm tra `isAuthenticated()` mà không kiểm tra ownership.',
    ],
    followUps: [
      'Nên trả về 403 Forbidden hay 404 Not Found khi user không có quyền truy cập resource?',
    ],
    sampleFramework: 'Enable Method Security -> SpEL @PreAuthorize -> Ownership Bean Check.',
  },
  {
    id: 'aisec-21',
    role: 'AppSec Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Tại sao việc dùng UUIDv4 thay cho ID tự tăng (1, 2, 3) không đủ để chống IDOR?',
    questionEn: 'Why is using UUIDv4 instead of auto-increment IDs insufficient to prevent IDOR?',
    topicRef: { trackId: 'ai-security', slug: 'appsec-oauth-rbac-idor' },
    timeLimitSec: 180,
    keyPoints: [
      'UUIDv4 chỉ giúp ID khó đoán (security through obscurity), không phải cơ chế phân quyền.',
      'UUID vẫn có thể bị lộ qua log, referrer header, lịch sử trình duyệt hoặc API list.',
      'Bắt buộc phải kiểm tra ownership/ACL ở backend cho mọi request.',
    ],
    redFlags: [
      'Cho rằng UUIDv4 là đủ an toàn nên không cần check quyền.',
    ],
    followUps: [
      'Khi nào nên kết hợp cả UUID và ownership check?',
    ],
    sampleFramework: 'Obscurity vs Authorization -> UUID Leakage Vectors -> Mandatory Backend AuthZ.',
  },
  {
    id: 'aisec-22',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tấn công Multi-turn Crescendo hoạt động như thế nào và tại sao các bộ lọc single-turn thường bỏ sót?',
    questionEn: 'How does a Multi-turn Crescendo attack work, and why do single-turn filters often miss it?',
    topicRef: { trackId: 'ai-security', slug: 'ai-red-teaming-testing' },
    timeLimitSec: 240,
    keyPoints: [
      'Attacker bắt đầu bằng các câu hỏi vô hại và tham chiếu lại câu trả lời trước để leo thang dần.',
      'Mỗi prompt riêng lẻ trông hoàn toàn bình thường nếu tách khỏi ngữ cảnh hội thoại.',
      'Phòng thủ: đánh giá guardrail trên toàn bộ sliding window lịch sử chat.',
    ],
    redFlags: [
      'Chỉ kiểm tra prompt cuối cùng của user.',
    ],
    followUps: [
      'Chi phí latency khi chạy classifier trên toàn bộ lịch sử chat xử lý thế nào?',
    ],
    sampleFramework: 'Gradual Escalation -> Single-turn Blindspot -> Context-aware Guardrail.',
  },
  {
    id: 'aisec-23',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích hai chỉ số Attack Success Rate (ASR) và False Refusal Rate (FRR). Tại sao phải tối ưu cả hai cùng lúc?',
    questionEn: 'Explain Attack Success Rate (ASR) and False Refusal Rate (FRR). Why must both be optimized together?',
    topicRef: { trackId: 'ai-security', slug: 'ai-red-teaming-testing' },
    timeLimitSec: 240,
    keyPoints: [
      'ASR đo tỷ lệ tấn công vượt qua guardrail; FRR đo tỷ lệ câu hỏi hợp lệ bị từ chối nhầm.',
      'Nếu chỉ ép ASR = 0%, hệ thống có thể từ chối mọi thứ (FRR rất cao), làm hỏng trải nghiệm người dùng.',
      'Cần chạy song song bộ test adversarial và benign trong CI.',
    ],
    redFlags: [
      'Chỉ đo ASR mà bỏ qua FRR.',
    ],
    followUps: [
      'Ngưỡng ASR và FRR chấp nhận được cho hệ thống của bạn là bao nhiêu?',
    ],
    sampleFramework: 'Define ASR & FRR -> Trade-off (Security vs Utility) -> Dual Test Suite in CI.',
  },
  {
    id: 'aisec-24',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Làm sao phát hiện và chặn các payload bị mã hóa/làm nhiễu (Base64, Leetspeak, Unicode homoglyphs) trước khi vào LLM?',
    questionEn: 'How do you detect and block encoded or obfuscated payloads (Base64, Leetspeak, Unicode homoglyphs) before they reach the LLM?',
    topicRef: { trackId: 'ai-security', slug: 'ai-red-teaming-testing' },
    timeLimitSec: 300,
    keyPoints: [
      'Chuẩn hóa Unicode (NFKC), loại bỏ zero-width characters.',
      'Phát hiện và giải mã Base64/Hex nếu chuỗi khớp pattern trước khi đưa qua Input Classifier.',
      'Kết hợp semantic classifier thay vì chỉ dựa vào keyword regex.',
    ],
    redFlags: [
      'Chỉ dùng `text.includes("ignore")` trên raw input.',
    ],
    followUps: [
      'Nếu user hợp pháp gửi đoạn Base64 (như ảnh/token) thì xử lý sao để tránh false positive?',
    ],
    sampleFramework: 'Unicode Normalization -> Decode Suspicious Encodings -> Semantic Classification.',
  },
  {
    id: 'aisec-25',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Thiết kế một Automated Red-Team CI Harness chạy trong GitHub Actions mỗi khi team thay đổi System Prompt.',
    questionEn: 'Design an Automated Red-Team CI Harness running in GitHub Actions whenever the team modifies a System Prompt.',
    topicRef: { trackId: 'ai-security', slug: 'ai-red-teaming-testing' },
    timeLimitSec: 360,
    keyPoints: [
      'Trigger CI khi có PR sửa file prompt hoặc config model.',
      'Chạy bộ test gồm adversarial prompts (jailbreak, PII leak, tool abuse) và benign prompts.',
      'Tính ASR và FRR; fail build nếu vượt ngưỡng (ví dụ ASR > 2% hoặc FRR > 5%).',
    ],
    redFlags: [
      'Chỉ test thủ công vài câu trước khi release.',
      'Không kiểm soát chi phí/rate-limit khi chạy CI.',
    ],
    followUps: [
      'Dùng LLM-as-a-Judge để chấm điểm kết quả Red Team có nhược điểm gì?',
    ],
    sampleFramework: 'PR Trigger -> Adversarial + Benign Suites -> ASR/FRR Gate -> Report & Block Merge.',
  },
  {
    id: 'aisec-26',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Trình bày 4 chức năng cốt lõi của NIST AI RMF và cách áp dụng thực tế cho một dự án LLM.',
    questionEn: 'Describe the 4 core functions of the NIST AI RMF and how to apply them to an LLM project.',
    topicRef: { trackId: 'ai-security', slug: 'ai-governance-compliance' },
    timeLimitSec: 240,
    keyPoints: [
      'Govern: thiết lập chính sách, vai trò, trách nhiệm giải trình.',
      'Map: nhận diện ngữ cảnh sử dụng, đối tượng ảnh hưởng và rủi ro.',
      'Measure: đo lường ASR, FRR, bias, hallucination.',
      'Manage: triển khai biện pháp giảm thiểu, giám sát và ứng phó sự cố.',
    ],
    redFlags: [
      'Nhầm lẫn NIST AI RMF với OWASP Top 10.',
    ],
    followUps: [
      'Bước nào cần làm đầu tiên và duy trì xuyên suốt?',
    ],
    sampleFramework: 'Govern (Foundation) -> Map (Context) -> Measure (Metrics) -> Manage (Controls & IR).',
  },
  {
    id: 'aisec-27',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'EU AI Act phân chia các mức độ rủi ro (Risk Tiers) như thế nào? Cho ví dụ từng mức.',
    questionEn: 'How does the EU AI Act classify AI Risk Tiers? Give an example for each tier.',
    topicRef: { trackId: 'ai-security', slug: 'ai-governance-compliance' },
    timeLimitSec: 240,
    keyPoints: [
      'Unacceptable Risk: bị cấm (vd: social scoring).',
      'High-Risk: yêu cầu nghiêm ngặt về audit, human oversight (vd: AI tuyển dụng, chấm điểm tín dụng).',
      'Limited Risk: yêu cầu minh bạch thông báo cho user (vd: chatbot CSKH).',
      'Minimal Risk: ít ràng buộc (vd: bộ lọc spam).',
    ],
    redFlags: [
      'Cho rằng mọi chatbot đều thuộc nhóm High-Risk.',
    ],
    followUps: [
      'Nếu dùng General Purpose AI (GPAI) model qua API thì trách nhiệm thuộc về ai?',
    ],
    sampleFramework: '4 Risk Tiers -> Examples -> Compliance Obligations.',
  },
  {
    id: 'aisec-28',
    role: 'AI Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Xây dựng quy trình AI Incident Response khi phát hiện AI Agent trên production vừa thực hiện sai lệnh xóa dữ liệu hoặc rò rỉ PII.',
    questionEn: 'Design an AI Incident Response playbook when a production AI Agent mistakenly deletes data or leaks PII.',
    topicRef: { trackId: 'ai-security', slug: 'ai-governance-compliance' },
    timeLimitSec: 360,
    keyPoints: [
      'Contain: kích hoạt kill-switch tắt quyền gọi tool hoặc rollback prompt/model ngay lập tức.',
      'Investigate: thu thập audit log (user prompt, retrieved chunks, tool calls, output).',
      'Recover & Learn: thông báo các bên liên quan, vá lỗ hổng và thêm kịch bản vào bộ test Red Team CI.',
    ],
    redFlags: [
      'Không có kill-switch để cô lập nhanh AI Agent.',
      'Không lưu log tool calls nên không thể điều tra nguyên nhân.',
    ],
    followUps: [
      'Cần lưu log prompt trong bao lâu để vừa phục vụ audit vừa tuân thủ GDPR?',
    ],
    sampleFramework: 'Detect & Kill-switch -> Forensic Audit Logs -> Remediation & Regression Test.',
  },
  {
    id: 'aisec-29',
    role: 'AI Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Sự khác nhau giữa Model Card và AI System Card là gì? System Card cần những mục nào?',
    questionEn: 'What is the difference between a Model Card and an AI System Card, and what sections should a System Card include?',
    topicRef: { trackId: 'ai-security', slug: 'ai-governance-compliance' },
    timeLimitSec: 240,
    keyPoints: [
      'Model Card mô tả riêng một model; System Card mô tả toàn bộ hệ thống (model + RAG + tools + guardrails).',
      'Nội dung chính: Intended Use, Out-of-Scope Uses, Safety Controls, Evaluation Metrics (ASR/FRR), Known Limitations.',
    ],
    redFlags: [
      'Chỉ copy thông số từ nhà cung cấp base model mà không đánh giá hệ thống thực tế.',
    ],
    followUps: [
      'Khi nào cần cập nhật lại System Card?',
    ],
    sampleFramework: 'Model vs System Scope -> Core Sections -> Living Document Governance.',
  },
  {
    id: 'aisec-30',
    role: 'Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tại sao FIDO2 / WebAuthn Passkeys chống được tấn công AI Spear Phishing và AiTM tốt hơn SMS OTP?',
    questionEn: 'Why do FIDO2 / WebAuthn Passkeys defend against AI Spear Phishing and AiTM attacks better than SMS OTP?',
    topicRef: { trackId: 'ai-security', slug: 'deepfake-social-engineering-defense' },
    timeLimitSec: 240,
    keyPoints: [
      'FIDO2 dùng mật mã bất đối xứng và ràng buộc chặt với tên miền (origin-bound).',
      'Trang web giả mạo (phishing/AiTM proxy) có domain khác nên trình duyệt/authenticator sẽ từ chối ký challenge.',
      'SMS OTP hoặc TOTP có thể bị người dùng nhập nhầm vào trang giả.',
    ],
    redFlags: [
      'Cho rằng SMS OTP là đủ an toàn cho tài khoản quản trị.',
    ],
    followUps: [
      'Làm sao xử lý khôi phục tài khoản (account recovery) mà không tạo điểm yếu mới?',
    ],
    sampleFramework: 'Origin-bound Cryptography -> Why SMS/TOTP Fail -> Passkey Deployment.',
  },
  {
    id: 'aisec-31',
    role: 'Security Engineer',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Công ty bạn vừa gặp một vụ lừa đảo suýt thành công qua Deepfake Video Call giả danh CFO yêu cầu chuyển tiền. Bạn thiết kế lại quy trình phê duyệt thế nào?',
    questionEn: 'Your company nearly fell victim to a Deepfake Video Call impersonating the CFO requesting a wire transfer. How do you redesign the approval workflow?',
    topicRef: { trackId: 'ai-security', slug: 'deepfake-social-engineering-defense' },
    timeLimitSec: 360,
    keyPoints: [
      'Áp dụng Out-of-Band Approval: xác nhận lại qua kênh độc lập đã lưu sẵn (gọi số nội bộ, duyệt trên hệ thống ERP riêng).',
      'Bắt buộc Dual Control (2 người phê duyệt) cho giao dịch vượt ngưỡng.',
      'Xác thực hành động phê duyệt bằng FIDO2 Passkey / Hardware Key.',
    ],
    redFlags: [
      'Chỉ dựa vào việc "nhìn mặt qua video" hoặc mật khẩu miệng để xác minh.',
    ],
    followUps: [
      'Làm sao đào tạo nhân viên mà không gây tâm lý sợ hãi hoặc làm chậm quy trình bình thường?',
    ],
    sampleFramework: 'Out-of-Band Verification -> Dual Control -> FIDO2 Authentication -> Awareness.',
  },
  {
    id: 'aisec-32',
    role: 'Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Hệ thống eKYC của ngân hàng cần những biện pháp gì để chống tấn công Voice/Video Deepfake Injection?',
    questionEn: 'What controls does a banking eKYC system need to defend against Voice/Video Deepfake Injection attacks?',
    topicRef: { trackId: 'ai-security', slug: 'deepfake-social-engineering-defense' },
    timeLimitSec: 240,
    keyPoints: [
      'Active Liveness Detection: yêu cầu thử thách ngẫu nhiên theo thời gian thực (đọc số, quay đầu, phản chiếu ánh sáng).',
      'Kiểm tra tính toàn vẹn thiết bị/camera để phát hiện virtual camera hoặc emulator.',
      'Kết hợp phân tích artifact của deepfake ở cả hình ảnh và âm thanh.',
    ],
    redFlags: [
      'Chỉ dùng Passive Liveness với 1 ảnh tĩnh.',
    ],
    followUps: [
      'Làm sao cân bằng giữa độ khó của Active Liveness và trải nghiệm người dùng lớn tuổi?',
    ],
    sampleFramework: 'Active Liveness -> Device/Camera Integrity -> Multi-modal Artifact Detection.',
  },
  {
    id: 'aisec-33',
    role: 'Security Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Chuẩn C2PA (Content Provenance) hoạt động như thế nào và có giới hạn gì khi chống Deepfake?',
    questionEn: 'How does the C2PA (Content Provenance) standard work, and what are its limitations in fighting Deepfakes?',
    topicRef: { trackId: 'ai-security', slug: 'deepfake-social-engineering-defense' },
    timeLimitSec: 240,
    keyPoints: [
      'C2PA gắn chữ ký số (Content Credentials) vào file media từ lúc chụp/tạo và ghi lại lịch sử chỉnh sửa.',
      'Giới hạn: nếu nền tảng mạng xã hội nén hoặc strip metadata, chữ ký bị mất; nội dung không có C2PA không đồng nghĩa là giả.',
    ],
    redFlags: [
      'Cho rằng C2PA có thể tự động phát hiện mọi ảnh deepfake trên Internet.',
    ],
    followUps: [
      'Cần kết hợp C2PA với công nghệ nào khác để tăng hiệu quả?',
    ],
    sampleFramework: 'Cryptographic Provenance -> Verification Chain -> Metadata Stripping Limitations.',
  },
  {
    id: 'aisec-34',
    role: 'Security Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Khi triển khai chính sách chống AI Spear Phishing và Deepfake, bạn làm thế nào để nhân viên tuân thủ quy trình Out-of-Band ngay cả khi bị sếp giả mạo thúc ép "khẩn cấp"?',
    questionEn: 'When rolling out anti-AI Spear Phishing and Deepfake policies, how do you ensure employees follow Out-of-Band verification even under "urgent" executive pressure?',
    topicRef: { trackId: 'ai-security', slug: 'deepfake-social-engineering-defense' },
    timeLimitSec: 300,
    keyPoints: [
      'Xây dựng văn hóa "Verify without fear": lãnh đạo công khai ủng hộ nhân viên từ chối yêu cầu khẩn cấp nếu chưa qua Out-of-Band.',
      'Thiết kế quy trình kỹ thuật (ERP/FIDO2) khiến việc bỏ qua bước xác minh là bất khả thi về mặt hệ thống.',
      'Diễn tập định kỳ (phishing/vishing simulation) với kịch bản sát thực tế.',
    ],
    redFlags: [
      'Đổ lỗi hoàn toàn cho nhân viên nếu bị lừa.',
    ],
    followUps: [
      'Đo lường hiệu quả của chương trình diễn tập bằng chỉ số nào?',
    ],
    sampleFramework: 'Executive Sponsorship -> Technical Guardrails -> Realistic Simulations.',
  },
  {
    id: 'aisec-35',
    role: 'Security Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế kiến trúc quản lý Secrets (API keys, DB credentials, LLM keys) cho hệ thống microservices đa môi trường, loại bỏ hoàn toàn static secrets trong file `.env` hoặc Git.',
    questionEn: 'Design a secrets management architecture for a multi-environment microservices system that eliminates static secrets in `.env` files or Git.',
    topicRef: { trackId: 'ai-security', slug: 'secrets-pki-mtls-security' },
    timeLimitSec: 300,
    keyPoints: [
      'Sử dụng Secret Manager tập trung (HashiCorp Vault hoặc AWS/GCP Secret Manager) kết hợp Workload Identity (IRSA, GCP Workload Identity, SPIFFE/SPIRE) để service xác thực không cần static token.',
      'Áp dụng Dynamic Secrets (short-lived DB credentials tự động cấp và thu hồi theo lease) và Automated Secret Rotation.',
      'Chặn rò rỉ từ gốc bằng pre-commit secret scanning (Gitleaks/TruffleHog) và không bao giờ log hoặc truyền secrets qua URL/CLI args.'
    ],
    redFlags: [
      'Mã hóa file `.env` rồi commit lên Git nhưng lại để chung decryption key trong CI/CD hoặc repo.',
      'Dùng một DB password cố định không bao giờ rotate cho toàn bộ microservices.'
    ],
    followUps: [
      'Nếu một secret bị lộ lên Git history, các bước xử lý chuẩn là gì (chỉ xóa commit có đủ không)?',
      'Dynamic secrets xử lý thế nào khi connection pool của ứng dụng đang giữ kết nối cũ?'
    ],
    sampleFramework: '1. Workload Identity (Zero Static Auth) -> 2. Dynamic/Rotating Secrets -> 3. Secret Scanning & Audit.'
  },
  {
    id: 'aisec-36',
    role: 'Security Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Bạn triển khai mTLS (Mutual TLS) và Internal PKI cho giao tiếp Service-to-Service trong Kubernetes như thế nào để vừa đảm bảo Zero Trust, vừa không làm gián đoạn dịch vụ khi rotate certificate?',
    questionEn: 'How do you implement mTLS and Internal PKI for Service-to-Service communication in Kubernetes to enforce Zero Trust without causing outages during certificate rotation?',
    topicRef: { trackId: 'ai-security', slug: 'secrets-pki-mtls-security' },
    timeLimitSec: 300,
    keyPoints: [
      'Xây dựng phân cấp PKI (Offline Root CA -> Intermediate CA) kết hợp cert-manager hoặc Service Mesh (Istio/Linkerd) để tự động cấp và gia hạn short-lived leaf certificates (24h-7d).',
      'Sử dụng overlapping validity windows và hot-reload certificate (SDS - Secret Discovery Service trong Envoy) để rotate không rớt kết nối.',
      'Thực thi Authorization Policy dựa trên SPIFFE ID / SAN trong certificate thay vì tin tưởng IP nội bộ.'
    ],
    redFlags: [
      'Cấp certificate thời hạn 10 năm rồi cấu hình thủ công vào từng service.',
      'Bật mTLS nhưng không kiểm tra SAN/identity của client (bất kỳ service nào có cert hợp lệ đều gọi được mọi endpoint).'
    ],
    followUps: [
      'Khi Intermediate CA bị lộ, bạn thu hồi (revoke) và thay thế trong hệ thống nội bộ như thế nào?',
      'mTLS có nhược điểm gì về latency hoặc debugging, và cách khắc phục?'
    ],
    sampleFramework: '1. Tiered PKI (Root/Intermediate) -> 2. Automated Short-lived Rotation -> 3. Identity-based AuthZ.'
  },
  {
    id: 'aisec-37',
    role: 'Security Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Một dịch vụ AI Agent nội bộ bị nghi ngờ lộ API key ra ngoài hoặc bị lạm dụng từ một pod bị compromise. Bạn dùng cơ chế PKI/Secrets và Audit Logging nào để phát hiện, cô lập và thu hồi quyền truy cập ngay lập tức?',
    questionEn: 'An internal AI Agent service is suspected of leaking an API key or being abused from a compromised pod. How do you use Secrets/PKI controls and Audit Logging to detect, isolate, and revoke access immediately?',
    topicRef: { trackId: 'ai-security', slug: 'secrets-pki-mtls-security' },
    timeLimitSec: 300,
    keyPoints: [
      'Thu hồi ngay lập tức lease/token hoặc rotate key trên Vault/Gateway; cô lập pod bằng Kubernetes NetworkPolicy (deny all egress/ingress) để giữ nguyên trạng phục vụ forensics.',
      'Truy vết qua Audit Log của Vault/Secret Manager và API Gateway (ai đã đọc secret nào, từ IP/SPIFFE ID nào, vào thời điểm nào).',
      'Áp dụng nguyên tắc Least Privilege và per-service scoped keys để giới hạn blast radius.'
    ],
    redFlags: [
      'Xóa pod bị compromise ngay lập tức mà không cô lập hay thu thập log/memory phục vụ điều tra.',
      'Dùng chung một API key cho nhiều service nên khi thu hồi làm sập toàn bộ hệ thống.'
    ],
    followUps: [
      'Làm sao thiết kế break-glass procedure để rotate key khẩn cấp mà không gây downtime kéo dài?',
      'Những dấu hiệu bất thường nào trong Secret Manager audit log cảnh báo credential stuffing hoặc exfiltration?'
    ],
    sampleFramework: '1. Revoke & Rotate -> 2. Network Isolation (Preserve Forensics) -> 3. Audit Trail & Blast Radius Reduction.'
  },
  {
    id: 'aisec-38',
    role: 'ai-security',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Giải thích lỗ hổng SSRF (Server-Side Request Forgery) trong ứng dụng AI (ví dụ: tính năng tóm tắt URL hoặc tích hợp Webhook) và cách phòng chống triệt để.',
    questionEn: 'Explain SSRF (Server-Side Request Forgery) in AI applications (e.g., URL summarization or Webhook integrations) and how to prevent it thoroughly.',
    topicRef: { trackId: 'ai-security', slug: 'web-appsec-deep-dive' },
    timeLimitSec: 240,
    keyPoints: [
      'Kẻ tấn công đưa URL trỏ về mạng nội bộ (như `http://169.254.169.254/latest/meta-data/` để lấy IAM credentials trên AWS, hoặc `http://localhost:8080/admin`) khiến server AI tự gọi vào hạ tầng nội bộ.',
      'Phòng chống: dùng Allowlist domain nếu có thể; nếu phải cho phép URL tự do, phải resolve DNS trước, chặn toàn bộ dải IP private/loopback/link-local (RFC1918, 127.0.0.0/8, 169.254.0.0/16), và tắt HTTP Redirects (hoặc kiểm tra lại IP sau mỗi redirect).',
      'Chống DNS Rebinding bằng cách kết nối trực tiếp tới IP đã kiểm tra thay vì để HTTP client tự resolve lại.'
    ],
    redFlags: [
      'Chỉ dùng regex kiểm tra chuỗi URL không chứa `localhost` hoặc `127.0.0.1` (dễ dàng bị bypass bằng `0.0.0.0`, IPv6 `::1`, hoặc DNS trỏ về `127.0.0.1`).',
      'Quên bật IMDSv2 trên AWS EC2.'
    ],
    followUps: [
      'Tại sao việc tắt HTTP Redirects lại quan trọng khi chống SSRF?',
      'IMDSv2 trên AWS giúp giảm thiểu rủi ro SSRF như thế nào so với IMDSv1?'
    ],
    sampleFramework: '1. Internal Metadata/Service Risk -> 2. DNS Resolution & Private IP Blocklist -> 3. Disable Redirects & IMDSv2.'
  },
  {
    id: 'aisec-39',
    role: 'ai-security',
    level: 'senior',
    round: 'Technical',
    questionVi: 'Tại sao việc dùng `algorithm: "none"` hoặc nhầm lẫn giữa RS256 và HS256 trong JWT từng gây ra lỗ hổng nghiêm trọng? Những nguyên tắc bảo mật JWT bắt buộc phải có là gì?',
    questionEn: 'Why have `algorithm: "none"` or RS256/HS256 algorithm confusion caused critical JWT vulnerabilities? What are the mandatory JWT security controls?',
    topicRef: { trackId: 'ai-security', slug: 'web-appsec-deep-dive' },
    timeLimitSec: 240,
    keyPoints: [
      'Algorithm Confusion: server dùng RS256 (public key công khai), kẻ tấn công đổi header thành HS256 và ký token bằng chính public key đó; nếu server không ép buộc thuật toán, nó sẽ dùng public key như HMAC secret để verify và chấp nhận token giả.',
      'Nguyên tắc bắt buộc: luôn chỉ định rõ thuật toán cho phép (explicit allowlist như `algorithms: ["RS256"]`) ở phía verify, không bao giờ tin header `alg` trong token.',
      'Kiểm tra đầy đủ `iss`, `aud`, `exp`, đặt thời hạn ngắn cho Access Token, và lưu Refresh Token an toàn (HttpOnly, Secure, SameSite cookie).'
    ],
    redFlags: [
      'Lưu JWT chứa quyền admin dài hạn trong `localStorage` dễ bị đánh cắp qua XSS.',
      'Dùng `jwt.decode()` thay vì `jwt.verify()` khi xác thực.'
    ],
    followUps: [
      'Làm sao thu hồi (revoke) một JWT Access Token ngay lập tức khi user bị khóa tài khoản?',
      'So sánh ưu nhược điểm giữa JWT stateless và Opaque Token lưu trong Redis?'
    ],
    sampleFramework: '1. Algorithm Confusion & None Attack -> 2. Explicit Algorithm Allowlist -> 3. Claims Validation & Safe Storage.'
  },
  {
    id: 'aisec-40',
    role: 'ai-security',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Phân biệt XSS (Cross-Site Scripting) và CSRF (Cross-Site Request Forgery). Tại sao một ứng dụng đã chống CSRF bằng `SameSite=Lax` vẫn có thể bị tấn công nếu dính XSS?',
    questionEn: 'Distinguish between XSS (Cross-Site Scripting) and CSRF (Cross-Site Request Forgery). Why can an app protected against CSRF by `SameSite=Lax` still be compromised if it has an XSS vulnerability?',
    topicRef: { trackId: 'ai-security', slug: 'web-appsec-deep-dive' },
    timeLimitSec: 210,
    keyPoints: [
      'XSS là tiêm mã JavaScript độc hại chạy trực tiếp trong trình duyệt nạn nhân trên chính origin của ứng dụng; CSRF là lừa trình duyệt nạn nhân tự gửi request sang ứng dụng từ một trang web khác.',
      'Nếu dính XSS, mã độc chạy trên cùng origin nên có thể tự do gọi API, đọc CSRF token từ DOM, và thực hiện mọi hành động thay mặt user — vượt qua hoàn toàn `SameSite` cookie.',
      'Phòng chống XSS: luôn encode/escape output theo ngữ cảnh, dùng framework tự escape (React JSX), tránh `dangerouslySetInnerHTML`, và bật Content-Security-Policy (CSP) chặt chẽ.'
    ],
    redFlags: [
      'Nghĩ rằng bật CORS chỉ cho phép domain của mình là đã chống được CSRF.',
      'Render trực tiếp Markdown hoặc output của LLM thành HTML mà không sanitize (DOMPurify).'
    ],
    followUps: [
      'Tại sao ứng dụng AI Chatbot rất dễ bị Stored/Reflected XSS qua câu trả lời Markdown của LLM?',
      'Cấu hình `Content-Security-Policy` (CSP) với `nonce` hoạt động như thế nào?'
    ],
    sampleFramework: '1. XSS (Same-Origin Code Exec) vs CSRF (Cross-Origin Request) -> 2. Why XSS Bypasses CSRF -> 3. Sanitization & CSP.'
  },
  {
    id: 'aisec-41',
    role: 'ai-security',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Khi chạy AI Code Execution Sandbox hoặc Untrusted Workloads trên Kubernetes, làm sao cấu hình Pod Security để ngăn chặn Container Escape?',
    questionEn: 'When running an AI Code Execution Sandbox or untrusted workloads on Kubernetes, how do you configure Pod Security to prevent Container Escape?',
    topicRef: { trackId: 'ai-security', slug: 'cloud-kubernetes-security' },
    timeLimitSec: 300,
    keyPoints: [
      'Áp dụng Pod Security Standards mức `Restricted`: `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, và `capabilities.drop: ["ALL"]`.',
      'Tuyệt đối không mount `docker.sock`, không dùng `privileged: true`, `hostNetwork`, hay `hostPID`.',
      'Với code không tin cậy từ AI/user, container Linux thông thường chia sẻ kernel vẫn có rủi ro kernel exploit -> cần lớp cô lập mạnh hơn như gVisor, Kata Containers, hoặc Firecracker microVM.'
    ],
    redFlags: [
      'Chạy container với quyền `root` mặc định và nghĩ rằng Docker namespace đã đủ an toàn.',
      'Mount `/var/run/docker.sock` vào pod để agent tự build/chạy container.'
    ],
    followUps: [
      'Seccomp và AppArmor bổ sung lớp bảo vệ gì cho container?',
      'Sự khác biệt về mức độ cô lập giữa Docker container thông thường và Firecracker microVM?'
    ],
    sampleFramework: '1. Restricted Pod Security Context -> 2. No Host/Socket Access -> 3. Strong Isolation (gVisor/Firecracker).'
  },
  {
    id: 'aisec-42',
    role: 'ai-security',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Tại sao không nên cấp IAM Access Key tĩnh (Long-lived credentials) cho các Pod trên Kubernetes? IRSA / Workload Identity giải quyết vấn đề này thế nào?',
    questionEn: 'Why should you avoid giving static IAM Access Keys (long-lived credentials) to Kubernetes Pods? How do IRSA / Workload Identity solve this?',
    topicRef: { trackId: 'ai-security', slug: 'cloud-kubernetes-security' },
    timeLimitSec: 210,
    keyPoints: [
      'Key tĩnh dễ bị lộ qua log, env var dump hoặc image build, khó rotate đồng loạt và có thời hạn vô hạn nếu bị đánh cắp.',
      'IRSA (AWS) / Workload Identity (GCP): gắn Kubernetes ServiceAccount với một IAM Role thông qua OIDC Federation. Pod nhận được token ngắn hạn (short-lived) tự động xoay vòng bởi kubelet/SDK.',
      'Áp dụng Least Privilege: mỗi microservice dùng một ServiceAccount riêng chỉ có quyền tối thiểu cần thiết.'
    ],
    redFlags: [
      'Đưa `AWS_ACCESS_KEY_ID` và `AWS_SECRET_ACCESS_KEY` vào Kubernetes Secret dùng chung cho cả namespace.',
      'Gắn quyền Admin vào Node IAM Role khiến mọi pod trên node đó đều thừa hưởng quyền admin qua IMDS.'
    ],
    followUps: [
      'Làm sao chặn các pod trên node không được truy cập trực tiếp vào Node IAM Role qua `169.254.169.254`?',
      'Nếu một pod bị chiếm quyền, kẻ tấn công có thể dùng token từ IRSA trong bao lâu?'
    ],
    sampleFramework: '1. Risk of Static Keys -> 2. OIDC Federation (Short-Lived Tokens) -> 3. Per-Service Least Privilege.'
  },
  {
    id: 'aisec-43',
    role: 'ai-security',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Trong Kubernetes, NetworkPolicy mặc định cho phép mọi kết nối giữa các Pod. Bạn thiết kế chiến lược NetworkPolicy (Zero Trust) cho cụm chứa cả API, Database và AI Agent như thế nào?',
    questionEn: 'In Kubernetes, all Pod-to-Pod traffic is allowed by default. How do you design a Zero Trust NetworkPolicy strategy for a cluster hosting APIs, Databases, and AI Agents?',
    topicRef: { trackId: 'ai-security', slug: 'cloud-kubernetes-security' },
    timeLimitSec: 240,
    keyPoints: [
      'Áp dụng chính sách mặc định `Default Deny All` (cả Ingress và Egress) cho mỗi namespace.',
      'Mở luồng theo nguyên tắc tối thiểu (Allowlist): chỉ cho phép API Pod kết nối tới DB Pod qua đúng port (5432); AI Agent Pod không được phép nói chuyện trực tiếp với DB.',
      'Kiểm soát chặt Egress của AI Agent Pod: chỉ cho phép gọi ra các endpoint LLM/Tool được phê duyệt và DNS (port 53), chặn toàn bộ traffic ra mạng nội bộ khác.'
    ],
    redFlags: [
      'Chỉ viết Ingress NetworkPolicy mà quên Egress Policy, khiến pod bị compromise có thể tự do exfiltrate dữ liệu ra ngoài.',
      'Dùng CNI mặc định không hỗ trợ NetworkPolicy (như Flannel thuần) mà tưởng rằng policy đang có hiệu lực.'
    ],
    followUps: [
      'NetworkPolicy hoạt động ở Layer 3/4; khi nào bạn cần Service Mesh (Istio/Cilium) để kiểm soát ở Layer 7 (HTTP path, mTLS)?',
      'Tại sao khi bật `Default Deny Egress` cần nhớ mở riêng port 53 (UDP/TCP) tới `kube-dns`/`CoreDNS`?'
    ],
    sampleFramework: '1. Default Deny Ingress & Egress -> 2. Explicit Service-to-Service Allowlist -> 3. Strict Agent Egress Control.'
  }
];
