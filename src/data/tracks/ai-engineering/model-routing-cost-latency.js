export default {
  slug: 'model-routing-cost-latency',
  order: 5,
  title: 'Model Routing, Cost & Latency',
  emoji: '⚡',
  description: 'Dùng model đắt nhất cho mọi request là cách nhanh nhất để đốt ngân sách và làm chậm UX. Biết cách route model theo độ khó, cache thông minh và tối ưu streaming giúp giảm 60-80% chi phí.',
  project: 'Tối ưu chi phí và tốc độ phản hồi cho AI SaaS phục vụ 100k requests/ngày.',
  problems: [
    { icon: '🔥', title: 'Dùng dao mổ trâu giết gà', desc: 'Dùng model flagship đắt đỏ chỉ để phân loại intent "Có/Không" hoặc chào hỏi đơn giản.' },
    { icon: '🐢', title: 'TTFT quá chậm', desc: 'Người dùng phải chờ 4-5 giây mới thấy chữ đầu tiên hiện ra vì không stream hoặc prompt quá dài.' },
    { icon: '🔁', title: 'Hỏi đi hỏi lại cùng một câu', desc: 'Hàng nghìn user hỏi cùng câu "Giờ làm việc?" nhưng hệ thống vẫn gọi LLM tính tiền lại từ đầu.' },
  ],
  concepts: [
    {
      name: 'Tiered Model Routing',
      icon: '🚦',
      explain: 'Phân loại độ phức tạp của request trước khi gọi LLM: câu hỏi đơn giản / phân loại -> model nhỏ rẻ nhanh (mini/haiku/flash); tác vụ suy luận sâu / coding phức tạp -> model flagship.',
      tip: 'Có thể dùng một classifier siêu nhẹ (hoặc rule-based + small model) làm router với latency < 50ms.',
      example: '// complexity === "low" -> "gpt-4o-mini" ($0.15/1M)\n// complexity === "high" -> "claude-sonnet" ($3/1M)',
    },
    {
      name: 'Semantic Caching',
      icon: '🧠',
      explain: 'Khác với exact-match cache (Redis key), Semantic Cache lưu embedding của câu hỏi. Khi có câu hỏi mới với cosine similarity >= 0.95 (ví dụ "Đổi mật khẩu sao?" vs "Làm sao reset password?"), trả về kết quả đã cache ngay lập tức.',
      tip: 'Cẩn thận với các câu hỏi chứa dữ liệu cá nhân hóa ("Đơn hàng của tôi đâu?") — không bao giờ semantic cache across users.',
      example: '// Cache hit (sim >= 0.95) -> 15ms, $0.00 cost!',
    },
    {
      name: 'Prompt Caching',
      icon: '📦',
      explain: 'Các nhà cung cấp LLM hỗ trợ cache phần prefix cố định của prompt (System prompt dài, tài liệu quy định, few-shot examples). Các request sau dùng chung prefix sẽ được giảm 50-90% chi phí input token và giảm TTFT.',
      tip: 'Luôn đặt phần tĩnh (System + Docs) ở đầu prompt, và phần động (User query + timestamp) ở cuối cùng để tối đa hóa cache hit.',
      example: '// [Static System + 10k tokens Docs (CACHED)] + [Dynamic User Query]',
    },
    {
      name: 'TTFT vs TPOT Streaming',
      icon: '🌊',
      explain: 'TTFT (Time To First Token) là thời gian chờ tới token đầu tiên — quyết định cảm giác nhanh/chậm của UX. TPOT (Time Per Output Token) là tốc độ sinh chữ tiếp theo. Streaming (SSE) giúp giảm TTFT cảm nhận xuống dưới 500ms.',
      tip: 'Với tác vụ cần JSON, có thể stream từng field hoặc hiển thị progress state thay vì đợi xong toàn bộ.',
      example: '// Total Latency = TTFT + (TPOT * output_tokens)',
    },
    {
      name: 'Batching & Quantization',
      icon: '🗜️',
      explain: 'Batch API cho phép gom các tác vụ không cần realtime (đánh giá evals, tóm tắt dữ liệu ban đêm) với giá rẻ hơn 50%. Quantization (INT8, INT4/AWQ) nén trọng số model self-host để giảm VRAM và tăng throughput.',
      tip: 'Đừng dùng realtime API cho các job chạy nền ban đêm — Batch API tiết kiệm ngay 50% chi phí.',
      example: '// Realtime: $1.00 | Batch API (24h SLA): $0.50',
    },
  ],
  demos: [
    {
      title: 'Tiered Model Router',
      description: 'Định tuyến request sang model phù hợp dựa trên độ dài prompt và loại tác vụ.',
      code: `function routeModel(taskType, promptTokens) {
  if (taskType === 'classification' || (taskType === 'qa' && promptTokens < 1000)) {
    return { model: 'fast-mini', costPer1MIn: 0.15 };
  }
  if (taskType === 'coding' || promptTokens >= 4000) {
    return { model: 'flagship-pro', costPer1MIn: 3.0 };
  }
  return { model: 'balanced-standard', costPer1MIn: 0.8 };
}

console.log('Intent:', routeModel('classification', 120));
console.log('Refactor:', routeModel('coding', 2500));`,
    },
    {
      title: 'In-Memory Semantic Cache Simulator',
      description: 'Mô phỏng kiểm tra Semantic Cache bằng cosine similarity trước khi gọi LLM.',
      code: `function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i]; na += a[i] * a[i]; nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

const cache = [{ query: 'Reset password?', vec: [0.9, 0.2, 0.1], answer: 'Vào Cài đặt -> Đổi mật khẩu.' }];
function queryWithCache(vec, threshold = 0.95) {
  for (const item of cache) {
    const sim = cosine(vec, item.vec);
    if (sim >= threshold) return { hit: true, sim: Number(sim.toFixed(3)), answer: item.answer };
  }
  return { hit: false, answer: '[Called LLM]' };
}

console.log(queryWithCache([0.89, 0.21, 0.11]));
console.log(queryWithCache([0.1, 0.9, 0.2]));`,
    },
  ],
  interactive: {
    title: 'LLM API Cost Estimator',
    description: 'Ước lượng chi phí hàng tháng dựa trên lượng request, token trung bình và tỷ lệ cache hit.',
    inputLabel: 'Requests/ngày, Cache Hit (%)',
    inputType: 'text',
    inputPlaceholder: '50000, 40',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()))
      const reqs = parts[0] > 0 ? parts[0] : 50000
      const hit = parts[1] >= 0 && parts[1] <= 100 ? parts[1] : 40
      const baseline = reqs * 30 * 0.006
      const optimized = baseline * (1 - hit / 100) * 0.35
      return `${reqs.toLocaleString()} req/ngày, Cache Hit ${hit}% → Baseline ~$${Math.round(baseline)}/tháng vs Routed+Cached ~$${Math.round(optimized)}/tháng (tiết kiệm ~${Math.round((1 - optimized / baseline) * 100)}%).`
    },
    inputs: [
      { key: 'requestsPerDay', label: 'Requests / ngày', default: 10000 },
      { key: 'avgInputTokens', label: 'Avg Input Tokens', default: 1500 },
      { key: 'avgOutputTokens', label: 'Avg Output Tokens', default: 300 },
      { key: 'cacheHitRate', label: 'Cache Hit Rate (0 - 1)', default: 0.3 },
    ],
  },
  challenge: {
    title: 'Thiết kế hệ thống AI Assistant tối ưu chi phí (giảm >= 60% bill)',
    description: 'Hệ thống CSKH hiện tại đang gửi toàn bộ lịch sử + 8k token tài liệu vào model flagship cho 50.000 requests/ngày. Hãy đề xuất kiến trúc kết hợp Tiered Routing, Prompt Caching và Semantic Caching.',
    hints: [
      'Tách các câu hỏi FAQ phổ biến bằng Semantic Cache (không cá nhân hóa).',
      'Đặt System Prompt + Tài liệu tĩnh lên đầu để tận dụng Prompt Caching.',
      'Route các câu hỏi đơn giản sang model mini, chỉ escalate lên flagship khi confidence thấp.',
    ],
  },
  quiz: [
    {
      question: 'Để tận dụng tối đa Prompt Caching của các nhà cung cấp LLM, nên sắp xếp prompt như thế nào?',
      options: [
        'Đặt phần thay đổi theo từng user ở đầu, phần tĩnh ở cuối',
        'Đặt phần tĩnh (System prompt, tài liệu chung) ở đầu và phần động (User query) ở cuối',
        'Xáo trộn ngẫu nhiên thứ tự các đoạn mỗi lần gọi',
        'Không dùng System prompt',
      ],
      correct: 1,
      explain: 'Prompt Caching hoạt động theo prefix match; phần đầu giống hệt nhau giữa các request mới được cache hit.',
    },
    {
      question: 'Chỉ số nào quyết định cảm giác phản hồi nhanh ngay lập tức của người dùng khi bật Streaming?',
      options: ['TTFT (Time To First Token)', 'Batch Size', 'Quantization Bitwidth', 'Context Window Size'],
      correct: 0,
      explain: 'TTFT là thời gian từ lúc gửi request đến khi chữ đầu tiên xuất hiện trên màn hình.',
    },
    {
      question: 'Trường hợp nào KHÔNG NÊN dùng Semantic Cache dùng chung cho mọi người dùng?',
      options: [
        'Câu hỏi FAQ chung về giờ làm việc',
        'Câu hỏi chứa dữ liệu cá nhân hóa như "Số dư tài khoản của tôi là bao nhiêu?"',
        'Câu hỏi định nghĩa thuật ngữ kỹ thuật',
        'Hướng dẫn sử dụng tính năng công khai',
      ],
      correct: 1,
      explain: 'Dữ liệu cá nhân hóa không được phép cache chéo giữa các user để tránh lộ thông tin và trả lời sai.',
    },
    {
      question: 'Batch API phù hợp nhất cho loại tác vụ nào?',
      options: [
        'Chatbot CSKH cần trả lời trong 1 giây',
        'Các job chạy nền không cần realtime như chạy Evals ban đêm hoặc tóm tắt dữ liệu hàng loạt',
        'Autocomplete khi người dùng đang gõ phím',
        'Voice AI realtime',
      ],
      correct: 1,
      explain: 'Batch API thường có SLA vài giờ đến 24h nhưng giúp giảm 50% chi phí.',
    },
  ],
};
