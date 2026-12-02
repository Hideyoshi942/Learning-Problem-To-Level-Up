export default [
  {
    id: 'ai-1',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích hiện tượng "Lost in the Middle" trong LLM và cách bạn sắp xếp context để giảm thiểu nó?',
    questionEn: 'Explain the "Lost in the Middle" phenomenon in LLMs and how you structure context to mitigate it.',
    topicRef: { trackId: 'ai-engineering', slug: 'llm-context-engineering' },
    timeLimitSec: 180,
    keyPoints: [
      'Attention của LLM có dạng chữ U: nhớ tốt phần đầu (System) và phần cuối (User query), dễ bỏ sót phần giữa',
      'Đặt tài liệu có độ liên quan cao nhất ở đầu hoặc ngay trước câu hỏi cuối cùng',
      'Cắt tỉa (trim) context thừa thay vì nhồi toàn bộ lịch sử hoặc top-20 chunks vào prompt',
    ],
    redFlags: [
      'Nghĩ rằng tăng context window lên 1M tokens thì không còn bị quên thông tin',
      'Nhồi toàn bộ tài liệu thô vào giữa prompt mà không xếp hạng lại',
    ],
    followUps: [
      'Làm sao bạn ước lượng token cho tiếng Việt trước khi gửi request?',
      'Khi cắt lịch sử chat, bạn giữ lại phần nào trước tiên?',
    ],
    sampleFramework: 'Nêu định nghĩa U-shaped attention -> Đưa giải pháp sắp xếp lại vị trí tài liệu (rerank + đặt đầu/cuối) -> Kết hợp trimming theo token budget.',
  },
  {
    id: 'ai-2',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Sự khác biệt giữa Structured Outputs (JSON Schema) và việc chỉ dặn LLM "trả về JSON" trong prompt là gì?',
    questionEn: 'What is the difference between Structured Outputs (JSON Schema) and simply prompting an LLM to "return JSON"?',
    topicRef: { trackId: 'ai-engineering', slug: 'llm-context-engineering' },
    timeLimitSec: 180,
    keyPoints: [
      'Prompting thông thường không đảm bảo 100% cú pháp, dễ dính markdown fence ```json hoặc text thừa',
      'Structured Outputs dùng constrained decoding ở tầng sampling để ép token sinh ra tuân thủ đúng JSON Schema',
      'Vẫn cần lớp validate (Zod/JSON Schema) ở tầng ứng dụng để kiểm tra logic nghiệp vụ',
    ],
    redFlags: [
      'Tin rằng temperature = 0 sẽ đảm bảo JSON không bao giờ lỗi cú pháp',
      'Không có fallback parser hoặc schema validation ở backend',
    ],
    followUps: [
      'Nếu LLM trả về JSON bị bọc trong markdown fence thì bạn xử lý thế nào?',
      'Temperature ảnh hưởng thế nào đến tác vụ trích xuất dữ liệu?',
    ],
    sampleFramework: 'So sánh Probabilistic prompting vs Constrained decoding -> Nêu rủi ro production -> Đề xuất defense-in-depth (Schema + Parser + Validation).',
  },
  {
    id: 'ai-3',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Hãy trình bày thuật toán cắt lịch sử hội thoại theo token budget mà vẫn giữ nguyên System Prompt và các lượt gần nhất.',
    questionEn: 'Walk through an algorithm to trim conversation history to a token budget while preserving the System Prompt and most recent turns.',
    topicRef: { trackId: 'ai-engineering', slug: 'llm-context-engineering' },
    timeLimitSec: 300,
    keyPoints: [
      'Tách riêng system messages và tính trước chi phí token của chúng',
      'Duyệt ngược từ message mới nhất về cũ nhất, cộng dồn nếu không vượt maxTokens',
      'Dừng ngay khi gặp message vượt budget để giữ tính liên tục của hội thoại gần nhất',
    ],
    redFlags: [
      'Xóa nhầm System Prompt khi cắt context',
      'Cắt từ cuối lên đầu làm mất câu hỏi mới nhất của người dùng',
    ],
    followUps: [
      'Nếu một cặp tool_call và tool_result bị cắt đôi thì có vấn đề gì?',
      'Khi nào nên dùng summarization thay vì drop hẳn message cũ?',
    ],
    sampleFramework: 'Reserve System tokens -> Reverse iteration -> Break on overflow -> Ghép [system, ...kept].',
  },
  {
    id: 'ai-4',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tại sao Hybrid Search (Vector + BM25) lại quan trọng trong RAG, và Reciprocal Rank Fusion (RRF) hoạt động như thế nào?',
    questionEn: 'Why is Hybrid Search (Vector + BM25) important in RAG, and how does Reciprocal Rank Fusion (RRF) work?',
    topicRef: { trackId: 'ai-engineering', slug: 'rag-retrieval' },
    timeLimitSec: 240,
    keyPoints: [
      'Vector search mạnh về ngữ nghĩa nhưng yếu với exact match (mã lỗi, SKU, tên riêng)',
      'BM25 bắt chính xác từ khóa và thuật ngữ hiếm',
      'RRF gộp kết quả dựa trên thứ hạng 1 / (k + rank) nên không cần chuẩn hóa thang điểm khác nhau',
    ],
    redFlags: [
      'Cộng trực tiếp điểm Cosine Similarity và điểm BM25 chưa chuẩn hóa',
      'Cho rằng Vector Search luôn tốt hơn BM25 trong mọi trường hợp',
    ],
    followUps: [
      'Hằng số k = 60 trong RRF có ý nghĩa gì?',
      'Sau bước Hybrid Search, bạn có cần thêm Reranker không?',
    ],
    sampleFramework: 'Nêu điểm yếu của từng phương pháp đơn lẻ -> Giải thích cách chạy song song -> Trình bày công thức RRF và lợi ích rank-based.',
  },
  {
    id: 'ai-5',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế pipeline Chunking và Retrieval cho hệ thống RAG đa người dùng (Multi-tenant) có yêu cầu phân quyền chặt chẽ.',
    questionEn: 'Design a Chunking and Retrieval pipeline for a multi-tenant RAG system with strict access control requirements.',
    topicRef: { trackId: 'ai-engineering', slug: 'rag-retrieval' },
    timeLimitSec: 360,
    keyPoints: [
      'Structure-aware chunking (theo heading/bảng) kèm overlap và metadata nguồn',
      'Metadata pre-filtering (tenant_id, role/ACL) ngay tại tầng Vector DB trước khi trả về top-K',
      'Hybrid Search (Top-50) kết hợp Cross-Encoder Reranking (Top-5) để tối ưu độ chính xác',
    ],
    redFlags: [
      'Lọc phân quyền sau khi LLM đã đọc context hoặc ở tầng frontend',
      'Dùng fixed-size chunking cắt ngang bảng biểu tài chính/kỹ thuật',
    ],
    followUps: [
      'Làm sao xử lý khi một tài liệu gốc bị cập nhật hoặc xóa?',
      'Nếu user có quyền xem 1000 phòng ban khác nhau thì filter thế nào cho nhanh?',
    ],
    sampleFramework: 'Ingestion (Parse -> Structure Chunk -> Metadata) -> Query (Auth Filter -> Hybrid Search -> Rerank -> Generate).',
  },
  {
    id: 'ai-6',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Viết hoặc mô tả hàm tính Cosine Similarity và xử lý trường hợp edge case vector toàn số 0.',
    questionEn: 'Implement or describe Cosine Similarity and how to handle zero-vector edge cases.',
    topicRef: { trackId: 'ai-engineering', slug: 'rag-retrieval' },
    timeLimitSec: 240,
    keyPoints: [
      'Công thức: dot(A, B) / (||A|| * ||B||)',
      'Kiểm tra normA === 0 || normB === 0 để tránh chia cho 0 (trả về 0 thay vì NaN)',
      'Nếu vector đã L2-normalized, Cosine Similarity chính là Dot Product',
    ],
    redFlags: [
      'Quên kiểm tra mẫu số bằng 0 dẫn đến NaN',
      'Nhầm lẫn giữa Euclidean Distance và Cosine Similarity',
    ],
    followUps: [
      'Tại sao trong production người ta thường dùng Dot Product với normalized vectors?',
    ],
    sampleFramework: 'Dot product -> Norms -> Zero guard -> Return ratio.',
  },
  {
    id: 'ai-7',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích vòng lặp ReAct trong AI Agent và các biện pháp ngăn chặn Infinite Loop ở production.',
    questionEn: 'Explain the ReAct loop in AI Agents and how you prevent infinite loops in production.',
    topicRef: { trackId: 'ai-engineering', slug: 'ai-agents-mcp' },
    timeLimitSec: 240,
    keyPoints: [
      'ReAct: Thought -> Action (Tool Call) -> Observation -> lặp lại đến Final Answer',
      'Đặt giới hạn cứng maxSteps và timeout tổng cho mỗi phiên chạy',
      'Phát hiện lặp lại (loop detection) nếu Agent gọi cùng một tool với cùng tham số liên tiếp',
    ],
    redFlags: [
      'Dùng while(true) chỉ chờ LLM tự trả về finalAnswer',
      'Không có cơ chế trả về graceful fallback khi chạm maxSteps',
    ],
    followUps: [
      'Khi chạm maxSteps, bạn trả về gì cho người dùng?',
      'Làm sao phân biệt lỗi tạm thời của tool và lỗi tham số do LLM sinh sai?',
    ],
    sampleFramework: 'Mô tả ReAct -> Nêu 3 lớp bảo vệ: maxSteps, wall-clock timeout, duplicate-action detection.',
  },
  {
    id: 'ai-8',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Model Context Protocol (MCP) là gì và nó giải quyết vấn đề gì so với Function Calling truyền thống?',
    questionEn: 'What is the Model Context Protocol (MCP) and what problem does it solve compared to traditional Function Calling?',
    topicRef: { trackId: 'ai-engineering', slug: 'ai-agents-mcp' },
    timeLimitSec: 240,
    keyPoints: [
      'Function Calling chỉ là cơ chế của từng LLM để sinh JSON gọi hàm; mỗi app vẫn phải tự viết code kết nối DB/API',
      'MCP chuẩn hóa giao thức Client-Server (JSON-RPC) để kết nối Agent với bất kỳ nguồn dữ liệu/tool nào',
      'Giúp tái sử dụng MCP Server trên nhiều ứng dụng/IDE khác nhau (giải quyết bài toán N x M)',
    ],
    redFlags: [
      'Nhầm lẫn MCP là một loại LLM mới hoặc thay thế cho HTTP',
      'Không phân biệt được MCP Host/Client và MCP Server',
    ],
    followUps: [
      'Khi nào nên dùng Multi-Agent handoffs thay vì một Single Agent dùng nhiều MCP tools?',
    ],
    sampleFramework: 'Nêu bài toán N x M integration -> Giải thích kiến trúc MCP Client-Server -> Lợi ích tái sử dụng và bảo mật.',
  },
  {
    id: 'ai-9',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Phân biệt Precision@K, Recall@K và Faithfulness trong đánh giá hệ thống RAG.',
    questionEn: 'Distinguish between Precision@K, Recall@K, and Faithfulness when evaluating a RAG system.',
    topicRef: { trackId: 'ai-engineering', slug: 'ai-evals-observability' },
    timeLimitSec: 240,
    keyPoints: [
      'Precision@K và Recall@K đánh giá tầng Retrieval (tìm đúng và tìm đủ tài liệu)',
      'Faithfulness (Groundedness) đánh giá tầng Generation (câu trả lời có bám sát context, không bịa đặt)',
      'Cần tách biệt 2 tầng này để biết hệ thống đang yếu ở khâu tìm kiếm hay khâu sinh câu trả lời',
    ],
    redFlags: [
      'Chỉ đánh giá câu trả lời cuối cùng mà không đo chất lượng Retrieval',
      'Nhầm lẫn giữa Precision và Recall',
    ],
    followUps: [
      'Nếu Recall@K thấp nhưng Faithfulness cao thì hệ thống sẽ biểu hiện như thế nào?',
    ],
    sampleFramework: 'Tách 2 tầng: Retrieval (Precision@K, Recall@K) và Generation (Faithfulness) -> Cách debug dựa trên 2 nhóm chỉ số.',
  },
  {
    id: 'ai-10',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Làm thế nào để xây dựng hệ thống LLM-as-a-Judge đáng tin cậy và tích hợp làm Regression Gate trong CI/CD?',
    questionEn: 'How do you build a reliable LLM-as-a-Judge system and integrate it as a Regression Gate in CI/CD?',
    topicRef: { trackId: 'ai-engineering', slug: 'ai-evals-observability' },
    timeLimitSec: 300,
    keyPoints: [
      'Xây dựng Golden Dataset từ các case thực tế và edge cases production',
      'Thiết kế rubric chấm điểm rõ ràng, yêu cầu Judge sinh reasoning trước khi cho điểm để giảm bias (position, verbosity)',
      'Chạy smoke eval trên mọi PR và chặn merge nếu điểm tụt dưới ngưỡng threshold',
    ],
    redFlags: [
      'Dùng chính model đang test để tự chấm điểm mà không có rubric hoặc human calibration',
      'Không có Golden Dataset cố định, chỉ test bằng cảm tính',
    ],
    followUps: [
      'Làm sao bạn hiệu chỉnh (calibrate) LLM Judge so với đánh giá của con người?',
    ],
    sampleFramework: 'Golden Dataset -> Rubric + CoT Judge -> Bias mitigation -> CI/CD Threshold Gate.',
  },
  {
    id: 'ai-11',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'So sánh Semantic Caching và Prompt Caching. Khi nào nên dùng loại nào?',
    questionEn: 'Compare Semantic Caching and Prompt Caching. When should you use each?',
    topicRef: { trackId: 'ai-engineering', slug: 'model-routing-cost-latency' },
    timeLimitSec: 240,
    keyPoints: [
      'Semantic Cache lưu embedding câu hỏi để trả về câu trả lời cũ cho câu hỏi tương tự (bỏ qua bước gọi LLM)',
      'Prompt Cache (do provider cung cấp) cache phần prefix tĩnh (System + Docs) để giảm giá input token và TTFT',
      'Không dùng Semantic Cache chung cho dữ liệu cá nhân hóa; Prompt Cache dùng được cho mọi request có chung prefix',
    ],
    redFlags: [
      'Cache câu hỏi chứa thông tin cá nhân ("Số dư của tôi?") cho tất cả user',
      'Đặt timestamp hoặc user_id lên đầu prompt làm hỏng Prompt Caching',
    ],
    followUps: [
      'Ngưỡng cosine similarity bao nhiêu thường an toàn cho Semantic Cache?',
    ],
    sampleFramework: 'Định nghĩa từng loại -> So sánh cơ chế & mức tiết kiệm -> Lưu ý bảo mật (PII) và thứ tự prompt.',
  },
  {
    id: 'ai-12',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Một tính năng AI đang tốn $15,000/tháng và có TTFT 4 giây. Bạn sẽ tối ưu chi phí và độ trễ như thế nào?',
    questionEn: 'An AI feature costs $15,000/month with a 4-second TTFT. How would you optimize both cost and latency?',
    topicRef: { trackId: 'ai-engineering', slug: 'model-routing-cost-latency' },
    timeLimitSec: 360,
    keyPoints: [
      'Tiered Model Routing: đẩy các tác vụ đơn giản sang model mini/flash',
      'Prompt Caching (đưa phần tĩnh lên đầu) + Semantic Caching cho FAQ',
      'Bật Streaming (SSE) để giảm TTFT cảm nhận và cắt giảm context thừa',
    ],
    redFlags: [
      'Đề xuất cắt giảm tính năng hoặc tắt AI mà không tối ưu kiến trúc',
      'Không đo đạc xem phần nào (retrieval hay LLM) đang chiếm 4 giây TTFT',
    ],
    followUps: [
      'Nếu có các job chạy nền không cần realtime, bạn tối ưu thêm được gì?',
    ],
    sampleFramework: 'Profile latency & token breakdown -> Quick wins (Streaming + Prompt Cache) -> Routing & Semantic Cache -> Batch API.',
  },
  {
    id: 'ai-13',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế AI Gateway cho doanh nghiệp hỗ trợ Multi-Provider Fallback, Circuit Breaker và TPM Rate Limiting.',
    questionEn: 'Design an enterprise AI Gateway supporting Multi-Provider Fallback, Circuit Breaker, and TPM Rate Limiting.',
    topicRef: { trackId: 'ai-engineering', slug: 'production-ai-architecture' },
    timeLimitSec: 360,
    keyPoints: [
      'Lớp proxy thống nhất chuẩn hóa request/response giữa các providers',
      'Token Bucket kiểm soát cả RPM và TPM theo từng tenant/team trước khi gọi provider',
      'Circuit Breaker (CLOSED -> OPEN -> HALF_OPEN) tự động chuyển sang Fallback Provider khi Primary lỗi',
    ],
    redFlags: [
      'Chỉ rate limit theo số request (RPM) mà quên tổng token (TPM)',
      'Retry vô hạn vào provider đang sập gây cascading failure',
    ],
    followUps: [
      'Làm sao xử lý các tác vụ AI mất 60-90 giây mà không bị HTTP 504 timeout?',
    ],
    sampleFramework: 'Gateway Proxy -> Auth & TPM/RPM Limiter -> Circuit Breaker -> Primary/Fallback -> Telemetry.',
  },
  {
    id: 'ai-14',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Human-in-the-Loop (HITL) và Shadow Deployment được áp dụng như thế nào để đảm bảo an toàn khi vận hành AI?',
    questionEn: 'How are Human-in-the-Loop (HITL) and Shadow Deployment applied to ensure safety in AI operations?',
    topicRef: { trackId: 'ai-engineering', slug: 'production-ai-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'HITL tạm dừng Agent trước các hành động rủi ro cao (giao dịch tiền, xóa dữ liệu, gửi email) để con người duyệt',
      'Shadow Deployment chạy ngầm model/prompt mới trên traffic thật để đo lường mà không ảnh hưởng user',
      'Kết hợp cả hai giúp kiểm soát rủi ro cả ở tầng hành động lẫn tầng nâng cấp hệ thống',
    ],
    redFlags: [
      'Cho Agent tự động thực thi các hành động không thể hoàn tác mà không có bước duyệt',
      'Rollout 100% model mới ngay lập tức mà không shadow test',
    ],
    followUps: [
      'Trong Shadow Deployment, bạn đánh giá kết quả chạy ngầm bằng cách nào?',
    ],
    sampleFramework: 'Định nghĩa HITL (action-level safety) -> Định nghĩa Shadow Deployment (release-level safety) -> Ví dụ thực tế.',
  },
  {
    id: 'ai-15',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Kể về một lần hệ thống AI/LLM bạn xây dựng gặp lỗi nghiêm trọng hoặc hallucination ở production. Bạn đã debug và khắc phục thế nào?',
    questionEn: 'Tell me about a time an AI/LLM system you built had a major failure or hallucination in production. How did you debug and fix it?',
    topicRef: { trackId: 'ai-engineering', slug: 'ai-evals-observability' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng Trace ID / Observability để xem chính xác prompt, retrieved chunks và output tại thời điểm lỗi',
      'Xác định nguyên nhân gốc (do retrieval thiếu, chunking xấu, hay prompt thiếu ràng buộc)',
      'Thêm case lỗi vào Golden Dataset và viết regression test để không tái diễn',
    ],
    redFlags: [
      'Chỉ sửa prompt đại khái mà không lưu lại case vào bộ eval',
      'Đổ lỗi cho "LLM vốn dĩ hay bịa" mà không có biện pháp kỹ thuật kiểm soát',
    ],
    followUps: [
      'Bạn đã thay đổi quy trình CI/CD hay monitoring gì sau sự cố đó?',
    ],
    sampleFramework: 'Situation (Sự cố) -> Trace & Root Cause -> Fix (Retrieval/Prompt/Guardrail) -> Prevent (Golden Dataset + CI Gate).',
  },
  {
    id: 'ai-16',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Khi stakeholder muốn dùng AI Agent tự động hoàn toàn cho một quy trình nhạy cảm, bạn thuyết phục và thiết kế lộ trình triển khai an toàn như thế nào?',
    questionEn: 'When stakeholders push for a fully autonomous AI Agent on a sensitive workflow, how do you align on a safe rollout plan?',
    topicRef: { trackId: 'ai-engineering', slug: 'production-ai-architecture' },
    timeLimitSec: 240,
    keyPoints: [
      'Đề xuất lộ trình tăng dần mức tự chủ: Shadow mode -> Copilot (HITL) -> Autonomous với giới hạn (maxSteps, budget)',
      'Định nghĩa rõ tiêu chí đánh giá (Eval metrics) trước khi mở rộng phạm vi',
      'Minh bạch về rủi ro chi phí, latency và phương án fallback khi model sai',
    ],
    redFlags: [
      'Đồng ý làm 100% autonomous ngay từ đầu để chiều lòng stakeholder',
      'Từ chối thẳng thừng mà không đưa ra giải pháp từng bước',
    ],
    followUps: [
      'Chỉ số nào chứng minh hệ thống đã sẵn sàng chuyển từ HITL sang tự động một phần?',
    ],
    sampleFramework: 'Acknowledge goal -> Propose phased autonomy (Shadow -> HITL -> Bounded Auto) -> Define measurable exit criteria.',
  },
  {
    id: 'ai-17',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tại sao việc dùng parser đọc text thuần (như pypdf) trên PDF báo cáo tài chính nhiều cột và bảng biểu thường làm hỏng hệ thống RAG?',
    questionEn: 'Why does plain-text PDF extraction (like pypdf) on multi-column financial reports with tables often break RAG systems?',
    topicRef: { trackId: 'ai-engineering', slug: 'document-parsing-chunking-rag' },
    timeLimitSec: 180,
    keyPoints: [
      'Đọc sai thứ tự cột (reading order), ghép ngang các dòng của cột trái và cột phải',
      'Mất cấu trúc hàng-cột của bảng biểu, khiến số liệu bị tách rời khỏi tiêu đề cột',
      'Giải pháp: Dùng layout-aware parser (Docling, Unstructured, Marker) xuất bảng sang Markdown/HTML',
    ],
    redFlags: [
      'Cho rằng chỉ cần tăng chunk_size là LLM tự hiểu được bảng bị vỡ',
      'Không kiểm tra trực quan output của bước parsing trước khi embed',
    ],
    followUps: [
      'Bạn xử lý thế nào nếu bảng biểu kéo dài qua nhiều trang PDF?',
    ],
    sampleFramework: 'Nêu lỗi reading order & mất cấu trúc bảng -> Đề xuất layout-aware parser -> Xuất Markdown table kèm header.',
  },
  {
    id: 'ai-18',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích chiến lược Parent-Child Chunking và khi nào nó hiệu quả hơn Fixed-size Chunking?',
    questionEn: 'Explain the Parent-Child Chunking strategy and when it outperforms Fixed-size Chunking.',
    topicRef: { trackId: 'ai-engineering', slug: 'document-parsing-chunking-rag' },
    timeLimitSec: 180,
    keyPoints: [
      'Index các Child Chunk nhỏ (128-256 tokens) để vector search khớp chính xác câu hỏi',
      'Lưu `parentId` trỏ tới Parent Chunk lớn hơn (1000-2000 tokens) để trả về cho LLM đủ ngữ cảnh',
      'Hiệu quả cao với tài liệu có cấu trúc chương/mục rõ ràng như hợp đồng, luật, tài liệu API',
    ],
    redFlags: [
      'Nhầm lẫn Parent-Child với việc chỉ tăng overlap giữa các chunk',
      'Không lưu mapping `parentId` trong metadata hoặc document store',
    ],
    followUps: [
      'Nếu nhiều Child Chunk cùng trỏ về 1 Parent Chunk, bạn deduplicate thế nào?',
    ],
    sampleFramework: 'Nêu trade-off giữa chunk nhỏ (search chuẩn) và chunk lớn (đủ ngữ cảnh) -> Trình bày kiến trúc 2 tầng Child/Parent.',
  },
  {
    id: 'ai-19',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Contextual Retrieval giải quyết vấn đề gì trong RAG và bạn tối ưu chi phí khi tạo contextual header cho hàng triệu chunk như thế nào?',
    questionEn: 'What problem does Contextual Retrieval solve in RAG, and how do you optimize the cost of generating contextual headers for millions of chunks?',
    topicRef: { trackId: 'ai-engineering', slug: 'document-parsing-chunking-rag' },
    timeLimitSec: 240,
    keyPoints: [
      'Chunk tách rời dễ mất chủ thể/ngữ cảnh (ví dụ: "Doanh thu tăng 12%" không rõ của công ty/quý nào)',
      'Chèn header tóm tắt ngữ cảnh vào đầu chunk trước khi tạo cả Embedding và BM25 index',
      'Tối ưu chi phí bằng Prompt Caching (đặt toàn bộ tài liệu gốc ở prefix) + dùng model nhỏ (Haiku/Flash) hoặc rule-based heading injection',
    ],
    redFlags: [
      'Gọi model flagship cho từng chunk mà không dùng Prompt Caching',
      'Chỉ thêm header vào Vector DB mà quên cập nhật BM25 index',
    ],
    followUps: [
      'Khi tài liệu cập nhật, bạn xử lý incremental re-indexing như thế nào?',
    ],
    sampleFramework: 'Nêu vấn đề mất ngữ cảnh của isolated chunk -> Contextual Header + Hybrid Search -> Tối ưu chi phí bằng Prompt Caching & small models.',
  },
  {
    id: 'ai-20',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Khi xây pipeline ingest tài liệu scan và biểu đồ, bạn chọn OCR truyền thống hay VLM (Vision-Language Model)?',
    questionEn: 'When building an ingestion pipeline for scanned documents and charts, how do you choose between traditional OCR and a Vision-Language Model (VLM)?',
    topicRef: { trackId: 'ai-engineering', slug: 'document-parsing-chunking-rag' },
    timeLimitSec: 180,
    keyPoints: [
      'OCR (Tesseract, PaddleOCR) nhanh, rẻ, phù hợp cho trang chỉ có văn bản thuần',
      'VLM hiểu được ngữ nghĩa của biểu đồ, sơ đồ khối, bảng gộp ô phức tạp',
      'Dùng page classifier/router: trang text dùng OCR, trang có chart/table phức tạp mới gọi VLM',
    ],
    redFlags: [
      'Gửi 100% trang PDF qua VLM gây tốn kém và chậm không cần thiết',
      'Dùng OCR thuần cho biểu đồ cột rồi thắc mắc tại sao RAG không trả lời được số liệu',
    ],
    followUps: [
      'Làm sao bạn kiểm soát Vision Token Budget khi gửi ảnh trang PDF vào VLM?',
    ],
    sampleFramework: 'So sánh chi phí/năng lực OCR vs VLM -> Đề xuất hybrid routing theo loại trang.',
  },
  {
    id: 'ai-21',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Khi nào bạn chọn Fine-tuning thay vì Prompting hoặc RAG? Hãy nêu ví dụ cụ thể.',
    questionEn: 'When do you choose Fine-tuning over Prompting or RAG? Give a concrete example.',
    topicRef: { trackId: 'ai-engineering', slug: 'finetuning-lora-serving' },
    timeLimitSec: 180,
    keyPoints: [
      'RAG dùng để cung cấp kiến thức mới, dữ liệu thay đổi thường xuyên và cần trích dẫn nguồn',
      'Fine-tuning (SFT/LoRA) dùng để dạy hành vi, giọng điệu, định dạng đầu ra đặc thù hoặc distill từ model lớn xuống model nhỏ để giảm latency/chi phí',
      'Ví dụ: Fine-tune model 8B để phân loại ticket và xuất JSON schema nội bộ ở tốc độ cao',
    ],
    redFlags: [
      'Fine-tune để nhồi dữ liệu thay đổi hàng ngày (như giá sản phẩm, chính sách mới)',
      'Nhảy thẳng vào fine-tuning trước khi thử prompting và RAG',
    ],
    followUps: [
      'Có thể kết hợp cả Fine-tuning và RAG trong cùng một hệ thống không?',
    ],
    sampleFramework: 'Phân biệt Knowledge (RAG) vs Behavior/Format/Distillation (Fine-tuning) -> Đưa ví dụ thực tế.',
  },
  {
    id: 'ai-22',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Giải thích cơ chế hoạt động của LoRA và QLoRA. Tại sao chúng giúp fine-tune model lớn trên phần cứng hạn chế?',
    questionEn: 'Explain how LoRA and QLoRA work, and why they enable fine-tuning large models on limited hardware.',
    topicRef: { trackId: 'ai-engineering', slug: 'finetuning-lora-serving' },
    timeLimitSec: 210,
    keyPoints: [
      'LoRA đóng băng trọng số gốc và chỉ train 2 ma trận rank thấp (A, B) gắn song song vào các lớp attention/MLP',
      'Giảm >90% số tham số cần train và optimizer states trong VRAM',
      'QLoRA lượng tử hóa base model xuống 4-bit (NF4) và chỉ tính gradient ở độ chính xác cao trên adapter LoRA',
    ],
    redFlags: [
      'Nghĩ rằng LoRA làm giảm kích thước model khi inference nếu không merge hoặc quantize',
      'Không biết về chi phí bộ nhớ của optimizer states (AdamW) trong full fine-tuning',
    ],
    followUps: [
      'Bạn chọn rank `r` và `lora_alpha` dựa trên tiêu chí nào?',
    ],
    sampleFramework: 'Low-rank decomposition (W + BA) -> Giảm trainable params & optimizer states -> QLoRA 4-bit NF4.',
  },
  {
    id: 'ai-23',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'vLLM giải quyết bài toán hiệu năng LLM Serving bằng PagedAttention và Continuous Batching như thế nào?',
    questionEn: 'How does vLLM solve LLM serving bottlenecks using PagedAttention and Continuous Batching?',
    topicRef: { trackId: 'ai-engineering', slug: 'finetuning-lora-serving' },
    timeLimitSec: 240,
    keyPoints: [
      'PagedAttention chia KV Cache thành các block nhỏ không cần liền kề trong VRAM, giảm phân mảnh bộ nhớ xuống <4%',
      'Hỗ trợ prefix caching (chia sẻ KV blocks cho system prompt giống nhau)',
      'Continuous Batching chèn request mới vào ngay khi có request trong batch sinh xong EOS, tăng throughput 3-10x',
    ],
    redFlags: [
      'Nhầm lẫn KV Cache với model weights',
      'Nghĩ rằng Static Batching đủ tốt cho traffic production có độ dài output khác nhau',
    ],
    followUps: [
      'Chunked Prefill giúp ích gì khi có prompt rất dài đi kèm các request ngắn?',
    ],
    sampleFramework: 'Memory bottleneck (KV Cache fragmentation) -> PagedAttention | Compute/Scheduling bottleneck -> Continuous Batching.',
  },
  {
    id: 'ai-24',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Sự đánh đổi giữa FP16, FP8 và INT4 (AWQ/GPTQ) khi lượng tử hóa (Quantization) LLM để phục vụ production là gì?',
    questionEn: 'What are the trade-offs between FP16, FP8, and INT4 (AWQ/GPTQ) when quantizing an LLM for production serving?',
    topicRef: { trackId: 'ai-engineering', slug: 'finetuning-lora-serving' },
    timeLimitSec: 180,
    keyPoints: [
      'FP16: độ chính xác gốc, tốn 2 bytes/param, dễ bị giới hạn bởi memory bandwidth khi decode',
      'FP8: giảm 50% VRAM, gần như không mất chất lượng, chạy rất nhanh trên GPU Hopper/Ada',
      'INT4 (AWQ/GPTQ): giảm 75% VRAM để nhét model lớn vào GPU nhỏ, nhưng có thể giảm nhẹ độ chính xác ở tác vụ suy luận phức tạp',
    ],
    redFlags: [
      'Lượng tử hóa xuống INT4 mà không chạy lại bộ Eval để đo độ suy giảm chất lượng',
      'Không tính thêm VRAM cho KV Cache khi ước lượng phần cứng',
    ],
    followUps: [
      'Tại sao bước decode của LLM lại bị memory-bandwidth bound thay vì compute bound?',
    ],
    sampleFramework: 'So sánh VRAM, tốc độ decode và độ chính xác giữa FP16/FP8/INT4 -> Nhấn mạnh chạy Eval sau khi quantize.',
  },
  {
    id: 'ai-25',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Làm thế nào để tối ưu Vision Token Budget khi xây dựng ứng dụng VLM đọc hóa đơn hoặc ảnh chụp màn hình?',
    questionEn: 'How do you optimize Vision Token Budgets when building a VLM application that reads invoices or screenshots?',
    topicRef: { trackId: 'ai-engineering', slug: 'multimodal-voice-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'VLM chia ảnh thành các tile/patch; ảnh độ phân giải quá cao tốn hàng nghìn tokens không cần thiết',
      'Dùng `detail: "low"` cho tác vụ phân loại/mô tả chung; `detail: "high"` chỉ cho đọc chữ/bảng',
      'Resize/crop đúng vùng chứa thông tin trước khi gửi để giảm latency và chi phí',
    ],
    redFlags: [
      'Gửi ảnh 4K nguyên bản từ điện thoại thẳng vào VLM',
      'Dùng `detail: "low"` cho bài toán OCR số liệu nhỏ trên hóa đơn',
    ],
    followUps: [
      'Bạn xử lý thế nào nếu người dùng upload ảnh bị xoay ngược hoặc mờ?',
    ],
    sampleFramework: 'Giải thích cơ chế tiling của VLM -> Chiến lược resize/crop & chọn detail level theo tác vụ.',
  },
  {
    id: 'ai-26',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'So sánh kiến trúc Voice Agent dạng Cascaded (STT -> LLM -> TTS) và Native Speech-to-Speech. Khi nào chọn kiến trúc nào?',
    questionEn: 'Compare Cascaded (STT -> LLM -> TTS) vs Native Speech-to-Speech architectures for Voice Agents. When do you choose each?',
    topicRef: { trackId: 'ai-engineering', slug: 'multimodal-voice-agents' },
    timeLimitSec: 240,
    keyPoints: [
      'Cascaded: dễ debug, dễ gắn RAG/Tools/Guardrails trên text, chi phí thấp hơn, nhưng cần streaming từng chặng để giữ latency ~500-700ms',
      'Native Speech-to-Speech: độ trễ cực thấp (~300ms), hiểu cảm xúc/ngữ điệu trực tiếp, nhưng đắt hơn và khó kiểm duyệt text trung gian',
      'Production doanh nghiệp thường chọn Cascaded Streaming khi cần độ chính xác nghiệp vụ và compliance cao',
    ],
    redFlags: [
      'Chờ LLM sinh hết toàn bộ câu trả lời rồi mới gọi TTS trong kiến trúc Cascaded',
      'Chọn Native S2S mà không có phương án log/audit nội dung hội thoại',
    ],
    followUps: [
      'Kỹ thuật Sentence-level TTS Chunking hoạt động ra sao trong Cascaded pipeline?',
    ],
    sampleFramework: 'So sánh Latency, Cost, Control/Guardrails, Emotion -> Tiêu chí chọn theo bài toán.',
  },
  {
    id: 'ai-27',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'VAD (Voice Activity Detection) và cơ chế Barge-in hoạt động như thế nào để Voice Agent không nói đè lên người dùng?',
    questionEn: 'How do VAD (Voice Activity Detection) and Barge-in work together so a Voice Agent does not talk over the user?',
    topicRef: { trackId: 'ai-engineering', slug: 'multimodal-voice-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'VAD (như Silero VAD) liên tục phân tích audio stream để phát hiện thời điểm bắt đầu và kết thúc giọng nói',
      'Khi VAD phát hiện user nói lúc bot đang phát audio -> kích hoạt Barge-in: dừng TTS, xóa audio queue và hủy LLM generation hiện tại',
      'Cần tinh chỉnh ngưỡng im lặng (endpointing) để không ngắt nhầm khi user ngập ngừng',
    ],
    redFlags: [
      'Không có cơ chế hủy audio đang nằm trong buffer ở phía client',
      'Đặt ngưỡng im lặng quá ngắn (100ms) khiến bot cắt ngang câu nói của user',
    ],
    followUps: [
      'Làm sao tránh việc tiếng loa của bot lọt vào micro gây kích hoạt nhầm Barge-in (Echo Cancellation)?',
    ],
    sampleFramework: 'Vai trò VAD -> Luồng xử lý Barge-in (Abort TTS + Clear Queue + Cancel LLM) -> Tinh chỉnh endpointing.',
  },
  {
    id: 'ai-28',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Tại sao WebRTC thường được chọn thay cho WebSockets cho kết nối audio từ trình duyệt đến Voice Agent?',
    questionEn: 'Why is WebRTC typically preferred over WebSockets for browser-to-server audio streaming in Voice Agents?',
    topicRef: { trackId: 'ai-engineering', slug: 'multimodal-voice-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'WebSockets chạy trên TCP nên bị Head-of-Line (HoL) blocking khi mất gói tin, gây giật/trễ audio',
      'WebRTC chạy trên UDP/SRTP với jitter buffer và Opus codec tối ưu cho realtime audio',
      'Kiến trúc chuẩn: Client <--WebRTC--> Media Server (LiveKit/Daily) <--WS/gRPC--> AI Pipeline',
    ],
    redFlags: [
      'Dùng HTTP polling hoặc upload file WAV từng đoạn cho hội thoại realtime',
      'Không phân biệt được transport giữa client-edge và edge-backend',
    ],
    followUps: [
      'Jitter buffer ảnh hưởng thế nào đến sự cân bằng giữa độ trễ và độ mượt âm thanh?',
    ],
    sampleFramework: 'TCP HoL blocking vs UDP/SRTP -> WebRTC + Jitter Buffer -> Kiến trúc Edge Media Server.',
  },
  {
    id: 'ai-29',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Thiết kế cơ chế Checkpointing và Crash Recovery cho một AI Agent chạy nhiều bước kéo dài hàng giờ.',
    questionEn: 'Design a Checkpointing and Crash Recovery mechanism for a multi-step AI Agent running over several hours.',
    topicRef: { trackId: 'ai-engineering', slug: 'durable-long-running-agents' },
    timeLimitSec: 240,
    keyPoints: [
      'Lưu state snapshot (messages, tool outputs, stepIndex) sau mỗi bước vào DB bền vững (Postgres, Redis, Temporal) theo `threadId`',
      'Khi process crash hoặc restart, worker mới đọc checkpoint gần nhất và tiếp tục đúng bước đang dở',
      'Hỗ trợ time-travel debugging để kiểm tra lại trạng thái tại bất kỳ bước nào',
    ],
    redFlags: [
      'Chỉ lưu trạng thái agent trong RAM (in-memory)',
      'Chạy lại toàn bộ workflow từ bước 1 khi gặp lỗi mạng tạm thời ở bước 15',
    ],
    followUps: [
      'Nếu một bước đang chạy dở thì bị crash trước khi kịp lưu checkpoint, bạn xử lý thế nào?',
    ],
    sampleFramework: 'Persistent state per step (`threadId` + `stepId`) -> Resume từ checkpoint -> Time-travel debugging.',
  },
  {
    id: 'ai-30',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Phân biệt 3 loại Long-Term Memory của AI Agent: Episodic, Semantic và Procedural Memory.',
    questionEn: 'Distinguish between the three types of Long-Term Memory in AI Agents: Episodic, Semantic, and Procedural Memory.',
    topicRef: { trackId: 'ai-engineering', slug: 'durable-long-running-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'Episodic: ký ức về các sự kiện/phiên làm việc cụ thể trong quá khứ',
      'Semantic: tri thức, sự thật, sở thích của người dùng',
      'Procedural: quy tắc, kỹ năng, hướng dẫn vận hành rút ra từ kinh nghiệm',
    ],
    redFlags: [
      'Nhồi toàn bộ mọi loại memory vào System Prompt làm phình context window',
      'Không có cơ chế cập nhật hoặc xóa bỏ thông tin cũ bị sai lệch',
    ],
    followUps: [
      'Khi nào nên retrieve từng loại memory này vào Working Memory (context window)?',
    ],
    sampleFramework: 'Định nghĩa + Ví dụ cho Episodic / Semantic / Procedural -> Cách retrieve chọn lọc vào Working Memory.',
  },
  {
    id: 'ai-31',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Sub-agent Context Isolation giải quyết vấn đề gì khi điều phối nhiều Agent thực hiện tác vụ phức tạp?',
    questionEn: 'What problem does Sub-agent Context Isolation solve when orchestrating multiple agents on complex tasks?',
    topicRef: { trackId: 'ai-engineering', slug: 'durable-long-running-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'Ngăn "context rot" và phình to token khi các tác vụ tìm kiếm/debug sinh ra hàng nghìn dòng log',
      'Mỗi sub-agent chạy trong context window riêng, chỉ trả về bản tóm tắt gọn cho Coordinator',
      'Cho phép chạy song song nhiều sub-agent trên các phần việc độc lập',
    ],
    redFlags: [
      'Dùng chung một mảng `messages[]` khổng lồ cho cả Coordinator và tất cả Sub-agents',
      'Không kiểm soát kích thước bản tóm tắt trả về từ sub-agent',
    ],
    followUps: [
      'Nếu sub-agent thất bại hoặc thiếu thông tin, Coordinator nên xử lý thế nào?',
    ],
    sampleFramework: 'Vấn đề context rot -> Isolated context per sub-agent -> Trả về concise summary cho Coordinator.',
  },
  {
    id: 'ai-32',
    role: 'AI Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Khi Agent tạm dừng (Suspend) chờ Human-in-the-Loop duyệt rồi Resume, làm sao đảm bảo các tool có side-effect không bị chạy trùng?',
    questionEn: 'When an Agent suspends for Human-in-the-Loop approval and later resumes, how do you ensure side-effecting tools are not executed twice?',
    topicRef: { trackId: 'ai-engineering', slug: 'durable-long-running-agents' },
    timeLimitSec: 210,
    keyPoints: [
      'Giải phóng worker khi suspend (lưu trạng thái chờ vào DB)',
      'Mọi tool có side-effect (thanh toán, gửi email, tạo PR) bắt buộc nhận `idempotencyKey = ${threadId}:${stepId}`',
      'Kiểm tra checkpoint trước khi thực thi: nếu bước đã có kết quả trong checkpoint thì bỏ qua',
    ],
    redFlags: [
      'Giữ HTTP request hoặc worker thread treo hàng giờ để chờ người dùng bấm nút duyệt',
      'Không dùng idempotency key cho các API ghi dữ liệu',
    ],
    followUps: [
      'Làm sao xử lý trường hợp người dùng từ chối (reject) hoặc chỉnh sửa tham số trước khi resume?',
    ],
    sampleFramework: 'Suspend/Resume giải phóng tài nguyên -> Checkpoint check -> Idempotency Key cho side-effect tools.',
  },
  {
    id: 'ai-33',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Viết hàm `chunkWithOverlap(text, chunkSize, overlap)` chia văn bản thành các đoạn có gối đầu, đảm bảo không bị lặp vô tận khi `overlap >= chunkSize`.',
    questionEn: 'Implement `chunkWithOverlap(text, chunkSize, overlap)` to split text into overlapping chunks, ensuring no infinite loop when `overlap >= chunkSize`.',
    topicRef: { trackId: 'ai-engineering', slug: 'document-parsing-chunking-rag' },
    timeLimitSec: 240,
    keyPoints: [
      'Tính `step = Math.max(1, chunkSize - Math.max(0, overlap))` để đảm bảo luôn tiến về phía trước',
      'Xử lý edge cases: `text` rỗng hoặc `chunkSize <= 0` trả về `[]`',
      'Dừng vòng lặp ngay khi `i + chunkSize >= text.length` để tránh tạo chunk đuôi dư thừa',
    ],
    redFlags: [
      'Quên kiểm tra `overlap >= chunkSize` dẫn đến `step <= 0` và lặp vô tận',
      'Tạo ra các chunk thừa ở cuối chuỗi sau khi đã chạm `text.length`',
    ],
    followUps: [
      'Làm sao nâng cấp hàm này để không cắt ngang giữa một từ hoặc một câu?',
    ],
    sampleFramework: 'Validate input -> Tính `step = max(1, chunkSize - overlap)` -> Slice & break khi chạm cuối chuỗi.',
  },
  {
    id: 'ai-34',
    role: 'AI Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Viết hàm `runCheckpointedSteps(steps, completedIds)` lọc ra các bước cần chạy tiếp theo đúng thứ tự ban đầu khi khôi phục Agent từ checkpoint.',
    questionEn: 'Implement `runCheckpointedSteps(steps, completedIds)` to return the remaining steps in their original order when resuming an Agent from a checkpoint.',
    topicRef: { trackId: 'ai-engineering', slug: 'durable-long-running-agents' },
    timeLimitSec: 180,
    keyPoints: [
      'Dùng `Set` cho `completedIds` để tra cứu O(1)',
      'Duyệt `steps` theo thứ tự ban đầu và giữ lại các bước chưa có trong `Set`',
      'Xử lý an toàn khi `steps` hoặc `completedIds` là null/undefined',
    ],
    redFlags: [
      'Dùng `Array.includes` lồng nhau gây độ phức tạp O(N*M)',
      'Làm mất thứ tự thực thi ban đầu của các bước',
    ],
    followUps: [
      'Nếu một bước phụ thuộc vào output của bước trước đã lưu trong checkpoint, bạn truyền dữ liệu đó như thế nào?',
    ],
    sampleFramework: 'Convert `completedIds` thành Set -> Filter `steps` giữ nguyên thứ tự -> Handle null/empty inputs.',
  },
  {
    id: 'ai-35',
    role: 'ai-engineering',
    level: 'mid',
    round: 'System Design',
    questionVi: 'Phân biệt Short-term Memory, Episodic Memory và Semantic Memory trong kiến trúc AI Agent. Làm sao tránh việc bộ nhớ dài hạn làm nhiễu câu trả lời hiện tại?',
    questionEn: 'Distinguish between Short-term Memory, Episodic Memory, and Semantic Memory in an AI Agent architecture. How do you prevent long-term memory from polluting the current response?',
    topicRef: { trackId: 'ai-engineering', slug: 'agent-memory-graphrag' },
    timeLimitSec: 240,
    keyPoints: [
      'Short-term Memory là context window của phiên hội thoại hiện tại; Episodic Memory lưu lại các sự kiện/trải nghiệm quá khứ theo thời gian; Semantic Memory lưu tri thức tổng quát hoặc sở thích người dùng.',
      'Để tránh nhiễu: áp dụng Relevance Threshold (chỉ inject memory có điểm tương đồng cao), Time-decay (ưu tiên thông tin mới), và cơ chế ghi đè/cập nhật khi thông tin cũ bị mâu thuẫn.',
      'Tách biệt rõ namespace theo `user_id` và `tenant_id` khi truy vấn Vector DB.'
    ],
    redFlags: [
      'Nhồi nhét toàn bộ lịch sử chat từ đầu đến cuối vào prompt cho đến khi tràn context window.',
      'Lưu thông tin mâu thuẫn (ví dụ user đổi sở thích) mà không có bước hợp nhất (memory consolidation).'
    ],
    followUps: [
      'Khi nào nên chạy tiến trình tóm tắt/nén bộ nhớ (Memory Consolidation) ở background?',
      'Làm sao cho phép người dùng xem và xóa những gì Agent đã nhớ về họ (Privacy/GDPR)?'
    ],
    sampleFramework: '1. Memory Tiers (Short/Episodic/Semantic) -> 2. Retrieval Filtering & Time-Decay -> 3. Consolidation & Isolation.'
  },
  {
    id: 'ai-36',
    role: 'ai-engineering',
    level: 'senior',
    round: 'System Design',
    questionVi: 'Khi nào Vector RAG truyền thống thất bại và bạn cần chuyển sang GraphRAG? Chi phí và độ phức tạp của GraphRAG là gì?',
    questionEn: 'When does traditional Vector RAG fail and require switching to GraphRAG? What are the cost and complexity trade-offs of GraphRAG?',
    topicRef: { trackId: 'ai-engineering', slug: 'agent-memory-graphrag' },
    timeLimitSec: 300,
    keyPoints: [
      'Vector RAG chỉ tìm được các đoạn văn bản gần nhau về mặt ngữ nghĩa cục bộ, nên thất bại với câu hỏi suy luận nhiều bước (multi-hop reasoning) hoặc câu hỏi tổng hợp toàn cục (global sensemaking như "Xu hướng chính xuyên suốt 1000 tài liệu là gì?").',
      'GraphRAG trích xuất Entities & Relationships thành Knowledge Graph, cho phép duyệt đồ thị (graph traversal) và tóm tắt theo cộng đồng (community summaries).',
      'Trade-off: chi phí LLM rất cao ở khâu Indexing để trích xuất đồ thị, độ trễ truy vấn tăng nếu duyệt sâu, và cần công sức bảo trì schema/entity resolution.'
    ],
    redFlags: [
      'Áp dụng GraphRAG cho mọi bài toán Hỏi-Đáp tài liệu đơn giản dù Vector RAG + Reranker đã đạt độ chính xác 95%.',
      'Không giải quyết bài toán Entity Resolution (cùng 1 thực thể nhưng bị tách thành nhiều node khác nhau).'
    ],
    followUps: [
      'Kiến trúc Hybrid (kết hợp Vector Search + Knowledge Graph) hoạt động như thế nào?',
      'Làm sao cập nhật Knowledge Graph khi tài liệu gốc bị sửa hoặc xóa (Incremental Indexing)?'
    ],
    sampleFramework: '1. Multi-Hop & Global Queries -> 2. Entity/Relation Graph + Community Summaries -> 3. Indexing Cost & Maintenance.'
  },
  {
    id: 'ai-37',
    role: 'ai-engineering',
    level: 'mid',
    round: 'Coding',
    questionVi: 'Viết hàm `mergeMemories(existing, incoming)` hợp nhất danh sách memory theo `key`: nếu trùng `key` thì giữ bản ghi có `updatedAt` mới hơn, sau đó sắp xếp theo `updatedAt` giảm dần.',
    questionEn: 'Implement `mergeMemories(existing, incoming)` to merge memory items by `key`: on duplicate `key`, keep the item with the newer `updatedAt`, then sort descending by `updatedAt`.',
    topicRef: { trackId: 'ai-engineering', slug: 'agent-memory-graphrag' },
    timeLimitSec: 180,
    keyPoints: [
      'Dùng `Map` keyed by `item.key` để đạt độ phức tạp O(N + M) khi gộp hai danh sách.',
      'So sánh `updatedAt` (timestamp hoặc ISO string) để quyết định ghi đè.',
      'Sắp xếp kết quả cuối cùng theo `updatedAt` giảm dần và xử lý an toàn mảng rỗng/null.'
    ],
    redFlags: [
      'Dùng vòng lặp lồng nhau O(N*M) để kiểm tra trùng lặp.',
      'Làm biến đổi (mutate) trực tiếp mảng đầu vào.'
    ],
    followUps: [
      'Nếu hai bản ghi có `updatedAt` bằng nhau, bạn xử lý tie-breaking thế nào?',
      'Làm sao giới hạn chỉ giữ lại top K memories quan trọng nhất?'
    ],
    sampleFramework: 'Map by Key (Keep Newer updatedAt) -> Convert to Array -> Sort Descending.'
  },
  {
    id: 'ai-38',
    role: 'ai-engineering',
    level: 'senior',
    round: 'Technical',
    questionVi: 'Reasoning Models (như o1/o3, DeepSeek-R1, Claude Extended Thinking) khác gì với các LLM thông thường? Khi nào KHÔNG nên dùng Reasoning Model?',
    questionEn: 'How do Reasoning Models (e.g., o1/o3, DeepSeek-R1, Claude Extended Thinking) differ from standard LLMs? When should you NOT use a Reasoning Model?',
    topicRef: { trackId: 'ai-engineering', slug: 'reasoning-models-prompt-caching' },
    timeLimitSec: 240,
    keyPoints: [
      'Reasoning Models sử dụng Test-time Compute: sinh ra chuỗi suy nghĩ nội bộ (Chain-of-Thought ẩn/tường minh) để tự kiểm chứng và lập kế hoạch trước khi trả lời.',
      'Rất mạnh ở bài toán toán học, code phức tạp, phân tích logic nhiều ràng buộc hoặc lập kế hoạch.',
      'KHÔNG nên dùng cho các tác vụ cần latency thấp (realtime voice/autocomplete), phân loại đơn giản, hoặc trích xuất dữ liệu cấu trúc thuần túy vì tốn thời gian (TTFT chậm) và chi phí output token cao.'
    ],
    redFlags: [
      'Dùng Reasoning Model cho mọi endpoint trong app, làm latency tăng từ 500ms lên 15 giây.',
      'Vẫn viết prompt ép "Think step by step" dài dòng cho Reasoning Model (thường không cần thiết và đôi khi làm giảm hiệu quả).'
    ],
    followUps: [
      'Làm sao thiết kế kiến trúc Router để điều phối request đơn giản sang model nhỏ và request khó sang Reasoning Model?',
      'Kiểm soát ngân sách token suy nghĩ (`reasoning_effort` / `thinking_budget`) như thế nào?'
    ],
    sampleFramework: '1. Test-Time Compute -> 2. High-Complexity Fit -> 3. Latency/Cost Trade-offs & Model Routing.'
  },
  {
    id: 'ai-39',
    role: 'ai-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Prompt Caching hoạt động dựa trên nguyên lý nào? Bạn phải sắp xếp cấu trúc Prompt ra sao để tối đa hóa Cache Hit Rate?',
    questionEn: 'How does Prompt Caching work? How must you structure your Prompt to maximize the Cache Hit Rate?',
    topicRef: { trackId: 'ai-engineering', slug: 'reasoning-models-prompt-caching' },
    timeLimitSec: 210,
    keyPoints: [
      'Prompt Caching lưu lại KV-cache của phần tiền tố (prefix) tĩnh giống hệt nhau giữa các request, giúp giảm mạnh chi phí input token (thường giảm 50-90%) và giảm Time-To-First-Token (TTFT).',
      'Nguyên tắc vàng: đặt toàn bộ nội dung tĩnh ở ĐẦU prompt (System Instructions -> Tool Definitions -> Tài liệu/Few-shot cố định), và đẩy phần động (User Query, Timestamp, Session Context) xuống CUỐI cùng.',
      'Chỉ cần thay đổi 1 ký tự ở đầu prompt (ví dụ chèn `current_time` vào System Prompt) sẽ làm mất hiệu lực cache toàn bộ phần phía sau.'
    ],
    redFlags: [
      'Chèn `Date.now()` hoặc `user_name` lên dòng đầu tiên của System Prompt.',
      'Thay đổi thứ tự danh sách Tools ngẫu nhiên giữa các lần gọi API.'
    ],
    followUps: [
      'Trong vòng lặp Multi-turn Agent (gọi tool nhiều bước), bạn đặt breakpoint cache ở đâu để tiết kiệm nhất?',
      'TTL của Prompt Cache thường kéo dài bao lâu và khi nào cache bị evict?'
    ],
    sampleFramework: '1. Prefix KV-Cache Mechanism -> 2. Static-First, Dynamic-Last Ordering -> 3. Deterministic Tool & Context Placement.'
  },
  {
    id: 'ai-40',
    role: 'ai-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Làm sao thiết kế hệ thống Model Routing & Fallback để vừa tối ưu chi phí vừa đảm bảo độ sẵn sàng khi một nhà cung cấp LLM gặp sự cố?',
    questionEn: 'How do you design a Model Routing & Fallback system to optimize both cost and availability when an LLM provider experiences an outage?',
    topicRef: { trackId: 'ai-engineering', slug: 'reasoning-models-prompt-caching' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng AI Gateway thống nhất interface giữa các provider (OpenAI, Anthropic, Gemini) để dễ dàng chuyển đổi khi gặp lỗi 429/5xx hoặc timeout.',
      'Routing theo độ phức tạp: classifier nhẹ hoặc rule-based đẩy tác vụ dễ sang model nhỏ/rẻ, tác vụ khó sang flagship/reasoning model.',
      'Fallback cần có Circuit Breaker (tránh gọi liên tục vào provider đang chết) và giữ tương thích định dạng Structured Output giữa model chính và model dự phòng.'
    ],
    redFlags: [
      'Hardcode SDK của duy nhất 1 nhà cung cấp vào khắp nơi trong business logic.',
      'Fallback sang model yếu hơn cho tác vụ đòi hỏi JSON schema phức tạp mà không test lại độ tương thích.'
    ],
    followUps: [
      'Làm sao đánh giá chất lượng (Eval) khi chuyển đổi qua lại giữa các model khác nhau?',
      'Chiến lược Retry với Exponential Backoff + Jitter khác gì với việc chuyển ngay sang Fallback Provider?'
    ],
    sampleFramework: '1. Unified Gateway -> 2. Complexity-Based Routing -> 3. Circuit Breaker & Schema-Safe Fallback.'
  }
];
