export default {
  slug: 'llm-context-engineering',
  order: 1,
  title: 'LLM & Context Engineering',
  emoji: '🧠',
  description: 'Context window là bộ nhớ làm việc đắt đỏ và hữu hạn của LLM. Hiểu rõ tokenization, lost-in-the-middle, prompt structure và structured outputs giúp giảm chi phí, tăng độ chính xác.',
  project: 'Enterprise AI Assistant xử lý hội thoại dài & trích xuất dữ liệu có cấu trúc.',
  problems: [
    { icon: '💸', title: 'Context phình to, bill tăng vọt', desc: 'Nhồi toàn bộ lịch sử chat và tài liệu vào prompt khiến token tăng theo cấp số nhân, chạm limit hoặc tốn hàng nghìn USD.' },
    { icon: '🫥', title: 'Lost in the Middle', desc: 'Thông tin quan trọng nằm ở giữa prompt dài thường bị LLM bỏ qua, chỉ nhớ tốt phần đầu (system) và phần cuối (user).' },
    { icon: '💥', title: 'JSON Output bị vỡ', desc: 'LLM trả về markdown fence ```json ... ``` hoặc text thừa kèm JSON khiến JSON.parse() crash ở production.' },
  ],
  concepts: [
    {
      name: 'Context Window & Lost-in-the-Middle',
      icon: '🪟',
      explain: 'Context window là tổng số token (input + output) mà LLM có thể xử lý trong một lần gọi. Nghiên cứu cho thấy LLM chú ý tốt nhất ở đầu và cuối context (U-shaped attention), còn phần giữa dễ bị "quên" (Lost in the Middle).',
      tip: 'Đặt hướng dẫn quan trọng và tài liệu có độ liên quan cao nhất ở đầu hoặc ngay trước câu hỏi cuối cùng.',
      example: '// Sắp xếp context theo thứ tự ưu tiên:\n// [System Instructions] -> [Docs ít liên quan hơn] -> [Docs liên quan nhất] -> [User Query]',
    },
    {
      name: 'Tokenization & Cost',
      icon: '🪙',
      explain: 'LLM không đọc từng chữ cái hay từ mà đọc theo token (subword). Tiếng Anh trung bình ~4 ký tự/token (~0.75 từ), còn tiếng Việt có dấu thường tốn nhiều token hơn (~1.5-2.5 token/từ). Output token thường đắt gấp 3-5 lần input token.',
      tip: 'Luôn đặt max_tokens hợp lý cho output và ước lượng token trước khi gửi request để tránh vượt budget.',
      example: '// Ước lượng nhanh: 1000 từ tiếng Anh ~ 1330 tokens\n// 1000 từ tiếng Việt ~ 2000-2500 tokens',
    },
    {
      name: 'System vs User Prompt',
      icon: '🎭',
      explain: 'System prompt định nghĩa vai trò, quy tắc bất biến, format đầu ra và ranh giới an toàn. User prompt chứa dữ liệu động và yêu cầu cụ thể của lượt hiện tại. Tách bạch giúp chống prompt injection tốt hơn.',
      tip: 'Không nhét dữ liệu user chưa kiểm duyệt vào System prompt. Dùng XML tags hoặc delimiters để phân tách dữ liệu.',
      example: 'const messages = [\n  { role: "system", content: "Bạn là trợ lý trích xuất hóa đơn. Chỉ trả về JSON." },\n  { role: "user", content: "<invoice>Tổng: 500k</invoice>" }\n];',
    },
    {
      name: 'Few-shot & Chain-of-Thought',
      icon: '🪜',
      explain: 'Few-shot cung cấp 2-5 ví dụ (input -> output) ngay trong prompt để định hình format và edge cases. Chain-of-Thought (CoT) yêu cầu model suy luận từng bước trước khi kết luận, giúp giảm lỗi logic và toán học.',
      tip: 'Với tác vụ phân loại hoặc trích xuất phức tạp, 3 ví dụ few-shot chuẩn xác thường hiệu quả hơn viết 1 trang hướng dẫn.',
      example: '// Few-shot + CoT:\n// Input: "Hủy đơn vì giao chậm" -> Reason: Khách phàn nàn tốc độ -> Category: LOGISTICS',
    },
    {
      name: 'Structured Outputs / JSON Schema',
      icon: '📐',
      explain: 'Thay vì chỉ dặn "trả về JSON", các API hiện đại hỗ trợ JSON Schema / Structured Outputs (constrained decoding) ép token sinh ra phải tuân thủ 100% schema định nghĩa sẵn.',
      tip: 'Vẫn luôn viết lớp fallback parser (bóc markdown fence ```json) và validate bằng Zod/JSON Schema ở tầng ứng dụng.',
      example: 'const schema = {\n  type: "object",\n  properties: { sentiment: { type: "string", enum: ["POS", "NEG", "NEU"] } },\n  required: ["sentiment"]\n};',
    },
    {
      name: 'Temperature & Sampling',
      icon: '🌡️',
      explain: 'Temperature điều chỉnh độ ngẫu nhiên của phân phối xác suất token tiếp theo. Temperature = 0 (hoặc thấp 0.1-0.2) cho kết quả ổn định, tất định (dùng cho coding, extraction). Temperature cao (0.7-1.0) tăng sáng tạo (viết lách, brainstorm).',
      tip: 'Không chỉnh cả temperature và top_p cùng lúc; chỉ cần giữ một cái mặc định và tinh chỉnh cái còn lại.',
      example: '// Extraction / RAG QA: temperature = 0.0\n// Creative writing: temperature = 0.8',
    },
  ],
  demos: [
    {
      title: 'Token Budget Trimmer (Cắt lịch sử hội thoại giữ System + Turns mới nhất)',
      description: 'Mô phỏng thuật toán giữ nguyên System prompt và các lượt hội thoại gần nhất trong giới hạn token budget.',
      code: `function estimateTokens(text) {
  return Math.ceil(text.length / 4);
}

function trimContextToBudget(messages, maxTokens) {
  if (!messages || messages.length === 0) return [];
  const systemMsgs = messages.filter(m => m.role === 'system');
  const otherMsgs = messages.filter(m => m.role !== 'system');

  let used = systemMsgs.reduce((sum, m) => sum + estimateTokens(m.content), 0);
  const kept = [];

  for (let i = otherMsgs.length - 1; i >= 0; i--) {
    const cost = estimateTokens(otherMsgs[i].content);
    if (used + cost <= maxTokens) {
      kept.unshift(otherMsgs[i]);
      used += cost;
    } else {
      break;
    }
  }
  return [...systemMsgs, ...kept];
}

const history = [
  { role: 'system', content: 'You are a helpful AI.' },
  { role: 'user', content: 'Old message 1 that is quite long and should be dropped first.' },
  { role: 'assistant', content: 'Old reply 1.' },
  { role: 'user', content: 'Latest question?' },
  { role: 'assistant', content: 'Latest answer.' }
];

const trimmed = trimContextToBudget(history, 22);
console.log('Kept count:', trimmed.length);
console.log('Roles:', trimmed.map(m => m.role + ': ' + m.content));`,
    },
    {
      title: 'JSON Fence Extractor (Làm sạch output LLM)',
      description: 'Trích xuất và parse JSON an toàn khi LLM trả về kèm markdown code fence hoặc text giải thích.',
      code: `function extractJsonFromLlm(rawText) {
  const fenceMatch = rawText.match(/\`\`\`(?:json)?\\s*([\\s\\S]*?)\\s*\`\`\`/i);
  const candidate = fenceMatch ? fenceMatch[1] : rawText;
  const firstBrace = candidate.indexOf('{');
  const lastBrace = candidate.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error('No JSON object found');
  }
  return JSON.parse(candidate.slice(firstBrace, lastBrace + 1));
}

const messyOutput = 'Dưới đây là kết quả phân tích:\\n\`\`\`json\\n{"intent": "refund", "confidence": 0.94}\\n\`\`\`\\nChúc bạn một ngày tốt lành!';
const parsed = extractJsonFromLlm(messyOutput);
console.log('Parsed intent:', parsed.intent);
console.log('Confidence:', parsed.confidence);`,
    },
  ],
  codingChallenges: [
    {
      title: 'Xây dựng trimContextToBudget(messages, maxTokens)',
      description: 'Viết hàm cắt danh sách messages sao cho tổng số token ước lượng (Math.ceil(content.length / 4)) không vượt quá maxTokens. Luôn giữ lại các message có role === "system" ở đầu, và ưu tiên giữ các message mới nhất (từ cuối mảng ngược lên).',
      starterCode: `function trimContextToBudget(messages, maxTokens) {
  // TODO: Giữ system messages, sau đó lấy các message mới nhất từ cuối lên
  // sao cho tổng Math.ceil(m.content.length / 4) <= maxTokens
  return messages;
}`,
      solution: `function trimContextToBudget(messages, maxTokens) {
  const est = (m) => Math.ceil(m.content.length / 4);
  const sys = messages.filter((m) => m.role === 'system');
  const rest = messages.filter((m) => m.role !== 'system');
  let used = sys.reduce((acc, m) => acc + est(m), 0);
  const kept = [];
  for (let i = rest.length - 1; i >= 0; i--) {
    const t = est(rest[i]);
    if (used + t <= maxTokens) {
      kept.unshift(rest[i]);
      used += t;
    } else {
      break;
    }
  }
  return [...sys, ...kept];
}`,
      testCases: [
        {
          input: '[[{role:"system",content:"Sys"},{role:"user",content:"Old long message 123456"},{role:"user",content:"Hi"}], 5]',
          expected: '[{"role":"system","content":"Sys"},{"role":"user","content":"Hi"}]',
          run: 'JSON.stringify(trimContextToBudget([{role:"system",content:"Sys"},{role:"user",content:"Old long message 123456"},{role:"user",content:"Hi"}], 5))',
        },
        {
          input: '[[{role:"system",content:"Sys"},{role:"user",content:"A"},{role:"assistant",content:"B"}], 10]',
          expected: '[{"role":"system","content":"Sys"},{"role":"user","content":"A"},{"role":"assistant","content":"B"}]',
          run: 'JSON.stringify(trimContextToBudget([{role:"system",content:"Sys"},{role:"user",content:"A"},{role:"assistant",content:"B"}], 10))',
        },
      ],
    },
  ],
  quiz: [
    {
      question: 'Hiện tượng "Lost in the Middle" trong LLM có nghĩa là gì?',
      options: [
        'LLM bị mất kết nối mạng ở giữa quá trình streaming',
        'LLM thường bỏ sót thông tin nằm ở phần giữa của một context dài, nhớ tốt hơn ở đầu và cuối',
        'Token ở giữa câu luôn bị tính phí gấp đôi',
        'System prompt không thể đặt ở đầu danh sách messages',
      ],
      correct: 1,
      explain: 'Nhiều nghiên cứu thực nghiệm chứng minh attention của LLM có dạng chữ U: nhớ tốt phần đầu (System) và phần cuối (User query), dễ bỏ sót phần giữa.',
    },
    {
      question: 'Khi cần trích xuất dữ liệu JSON chính xác và ổn định từ LLM, nên đặt temperature khoảng bao nhiêu?',
      options: ['0.0 đến 0.2', '0.7', '1.0', '1.5'],
      correct: 0,
      explain: 'Temperature thấp (0.0 - 0.2) giúp model chọn token có xác suất cao nhất, giảm tính ngẫu nhiên và giữ format ổn định.',
    },
    {
      question: 'Tại sao tiếng Việt thường tốn nhiều token hơn tiếng Anh cho cùng một ý nghĩa?',
      options: [
        'Vì tiếng Việt không dùng bảng chữ cái Latin',
        'Vì tokenizer được train chủ yếu trên tiếng Anh, từ tiếng Việt có dấu bị tách thành nhiều subword nhỏ hơn',
        'Vì API tính phí riêng cho ngôn ngữ Đông Nam Á',
        'Vì UTF-8 không hỗ trợ nén tiếng Việt',
      ],
      correct: 1,
      explain: 'Hầu hết BPE tokenizer tối ưu cho tiếng Anh; chữ có dấu tiếng Việt thường bị tách thành nhiều token hơn.',
    },
    {
      question: 'Mục đích chính của việc tách bạch System Prompt và User Prompt là gì?',
      options: [
        'Giảm 50% giá mỗi token',
        'Tách biệt quy tắc bất biến của hệ thống khỏi dữ liệu động của người dùng, giảm rủi ro Prompt Injection',
        'Bắt buộc để dùng được streaming',
        'Tăng giới hạn context window lên gấp đôi',
      ],
      correct: 1,
      explain: 'System prompt giữ vai trò và ràng buộc, còn User prompt chứa input động; tách bạch giúp model phân biệt lệnh hệ thống và dữ liệu.',
    },
  ],
};
