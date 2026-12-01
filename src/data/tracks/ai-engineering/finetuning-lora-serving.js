export default {
  slug: 'finetuning-lora-serving',
  order: 8,
  title: 'Fine-tuning, LoRA & LLM Serving',
  emoji: '🎛️',
  description: 'Khi nào cần Fine-tuning (SFT/LoRA/QLoRA/DPO) thay vì Prompting/RAG, và cách serve LLM hiệu năng cao với vLLM PagedAttention, Continuous Batching và Quantization.',
  project: 'Fine-tune model 8B bằng QLoRA cho tác vụ phân loại & trích xuất chuyên ngành, sau đó deploy với vLLM.',
  problems: [
    { icon: '💸', title: 'Fine-tune nhầm mục đích', desc: 'Đội ngũ tốn hàng tuần fine-tune để "nhồi kiến thức mới" vào LLM, trong khi RAG giải quyết tốt hơn và cập nhật tức thì.' },
    { icon: '💥', title: 'OOM (Out of Memory) khi train & serve', desc: 'Load model 70B ở FP16 tốn 140GB VRAM chưa tính KV Cache, làm crash GPU ngay khi có nhiều user đồng thời.' },
    { icon: '🐢', title: 'Throughput thấp & GPU nhàn rỗi', desc: 'Static batching bắt các request ngắn phải chờ request dài nhất sinh xong token mới xử lý batch tiếp theo.' },
  ],
  concepts: [
    {
      name: 'Prompting vs RAG vs Fine-tuning',
      icon: '🧭',
      explain: 'Prompting tối ưu hành vi nhanh nhất. RAG bổ sung kiến thức mới, dữ liệu thay đổi theo thời gian thực. Fine-tuning (SFT) dùng để dạy LLM định dạng đầu ra đặc thù, giọng điệu, kỹ năng chuyên biệt hoặc thu nhỏ model (distillation) để giảm latency/chi phí.',
      tip: 'Luôn thử Prompting -> RAG trước. Chỉ Fine-tune khi cần thay đổi "cách model suy nghĩ/trả lời" hoặc giảm chi phí ở scale lớn.',
      example: '// Kiến thức mới/thay đổi -> RAG\n// Format/style/domain skill ổn định -> Fine-tuning',
    },
    {
      name: 'LoRA, QLoRA & DPO',
      icon: '🧬',
      explain: 'LoRA đóng băng trọng số gốc và chỉ train các ma trận rank thấp (r=8..64), giảm >90% tham số cần học. QLoRA lượng tử hóa base model xuống 4-bit (NF4) để train model lớn trên 1 GPU. DPO (Direct Preference Optimization) căn chỉnh model theo cặp (chosen, rejected) mà không cần Reward Model phức tạp như PPO.',
      tip: 'Bắt đầu với LoRA rank r=16, alpha=32 trên các lớp attention + MLP; dùng DPO nếu model hay trả lời sai tone hoặc vi phạm quy tắc.',
      example: 'const trainableParams = 2 * rank * hiddenDim * numLayers; // Nhỏ hơn 1% so với Full Fine-tune',
    },
    {
      name: 'vLLM & PagedAttention',
      icon: '📄',
      explain: 'Trong LLM serving, KV Cache chiếm phần lớn VRAM và thường bị phân mảnh khi cấp phát liên tục. PagedAttention (vLLM) chia KV Cache thành các block nhỏ (pages) không cần liền kề trong bộ nhớ vật lý, giảm lãng phí VRAM xuống dưới 4% và hỗ trợ chia sẻ prefix.',
      tip: 'Dùng vLLM hoặc TGI cho production self-hosted thay vì chạy HuggingFace `model.generate()` thuần.',
      example: '// PagedAttention: Virtual KV blocks -> Physical non-contiguous GPU memory blocks',
    },
    {
      name: 'Continuous Batching',
      icon: '⚡',
      explain: 'Thay vì đợi cả batch hoàn thành (Static Batching), Continuous Batching (iteration-level scheduling) chèn request mới vào ngay khi có 1 request trong batch vừa sinh xong token kết thúc (EOS), giúp tăng throughput gấp 3-10x.',
      tip: 'Kết hợp Continuous Batching với Chunked Prefill để tránh các prompt dài làm nghẽn (stall) token decode của user khác.',
      example: '// Step t: [Req1: tok5, Req2: EOS -> Done!]\n// Step t+1: [Req1: tok6, Req3(new): tok1]',
    },
    {
      name: 'Quantization (FP8 / INT4 / AWQ)',
      icon: '🗜️',
      explain: 'Lượng tử hóa giảm độ chính xác trọng số từ FP16 (2 bytes/param) xuống FP8 (1 byte) hoặc INT4/AWQ (0.5 byte). Giúp giảm 2-4x VRAM và tăng tốc độ sinh token (vì decode bị giới hạn bởi memory bandwidth).',
      tip: 'FP8 giữ gần như nguyên vẹn chất lượng trên GPU Ada/Hopper; INT4 AWQ phù hợp khi cần nhét model lớn vào GPU VRAM hạn chế.',
      example: '// 70B model: FP16 ~140GB VRAM | FP8 ~70GB VRAM | INT4 ~35GB VRAM',
    },
  ],
  interactive: {
    title: 'LLM Serving VRAM Estimator',
    description: 'Ước lượng VRAM tối thiểu cho Weights + KV Cache overhead dựa trên số tỷ tham số (B) và precision.',
    inputLabel: 'Model Size (B), Bits (16/8/4)',
    inputType: 'text',
    inputPlaceholder: '8, 4',
    run(value) {
      const parts = String(value).split(',').map((x) => Number(x.trim()));
      const paramsB = parts[0] > 0 ? parts[0] : 8;
      const bits = [4, 8, 16].includes(parts[1]) ? parts[1] : 4;
      const weightsGb = (paramsB * bits) / 8;
      const kvAndOverheadGb = weightsGb * 0.25;
      const totalGb = weightsGb + kvAndOverheadGb;
      return `${paramsB}B @ ${bits}-bit -> Weights ~${weightsGb.toFixed(1)} GB + KV/Overhead ~${kvAndOverheadGb.toFixed(1)} GB = Tổng tối thiểu ~${totalGb.toFixed(1)} GB VRAM.`;
    },
  },
  demos: [
    {
      title: 'LoRA Parameter Savings Calculator',
      description: 'So sánh số tham số cần train giữa Full Fine-tuning và LoRA.',
      code: `function compareLoRA(totalParamsM, hiddenDim, numLayers, rank = 16) {
  // 2 ma trận A (d x r) và B (r x d) cho Q và V projections mỗi layer
  const loraParams = 2 * 2 * hiddenDim * rank * numLayers;
  const loraParamsM = loraParams / 1e6;
  const ratio = ((loraParamsM / totalParamsM) * 100).toFixed(3);
  return { totalParamsM, loraParamsM: Number(loraParamsM.toFixed(2)), trainablePercent: \`\${ratio}%\` };
}

console.log('8B Model (r=16):', compareLoRA(8000, 4096, 32, 16));
console.log('70B Model (r=32):', compareLoRA(70000, 8192, 80, 32));`,
    },
    {
      title: 'Continuous Batching Step Simulator',
      description: 'Mô phỏng cách Continuous Batching lấp slot trống ngay khi có request hoàn thành.',
      code: `const queue = [
  { id: 'R1', remaining: 2 },
  { id: 'R2', remaining: 4 },
  { id: 'R3', remaining: 2 },
];
const active = [queue.shift(), queue.shift()];
let step = 0;

while (active.length > 0) {
  step++;
  for (let i = active.length - 1; i >= 0; i--) {
    active[i].remaining--;
    if (active[i].remaining === 0) {
      console.log(\`Step \${step}: \${active[i].id} finished\`);
      active.splice(i, 1);
      if (queue.length > 0) {
        const next = queue.shift();
        active.push(next);
        console.log(\`Step \${step}: \${next.id} slotted in immediately\`);
      }
    }
  }
}`,
    },
  ],
  challenge: {
    title: 'Chọn chiến lược tùy biến & triển khai model cho doanh nghiệp',
    description: 'Một công ty bảo hiểm muốn xây trợ lý tra cứu điều khoản hợp đồng (thay đổi hàng tuần) và xuất JSON chuẩn theo schema nội bộ với độ trễ < 800ms, 50 req/s trên 2x L40S (48GB VRAM mỗi card). Hãy đề xuất kiến trúc.',
    hints: [
      'Không fine-tune để học điều khoản hợp đồng vì dữ liệu đổi hàng tuần -> dùng RAG.',
      'Dùng QLoRA/LoRA fine-tune model 8B (hoặc 14B) để tối ưu JSON schema + giọng điệu, rồi serve bằng vLLM FP8.',
      'Bật Continuous Batching + Guided/Constrained Decoding cho JSON output.',
    ],
  },
  quiz: [
    {
      question: 'Khi nào nên chọn RAG thay vì Fine-tuning?',
      options: [
        'Khi cần cập nhật kiến thức mới thường xuyên và trích dẫn nguồn chính xác',
        'Khi muốn giảm độ dài của System Prompt xuống 0',
        'Khi muốn thay đổi định dạng JSON đầu ra của model',
        'Khi không có vector database',
      ],
      correct: 0,
      explain: 'RAG phù hợp cho dữ liệu thay đổi liên tục và yêu cầu trích dẫn nguồn; Fine-tuning phù hợp cho hành vi, style và format.',
    },
    {
      question: 'PagedAttention trong vLLM giải quyết vấn đề gì?',
      options: [
        'Tự động gán nhãn dữ liệu train',
        'Giảm phân mảnh bộ nhớ KV Cache bằng cách chia thành các block không cần liền kề',
        'Nén trọng số model từ FP16 xuống 1-bit',
        'Thay thế hoàn toàn GPU bằng CPU',
      ],
      correct: 1,
      explain: 'PagedAttention quản lý KV Cache giống virtual memory paging, giúp tận dụng gần như 100% VRAM cho batch size lớn hơn.',
    },
    {
      question: 'Continuous Batching giúp tăng throughput nhờ cơ chế nào?',
      options: [
        'Chạy từng request một để tránh xung đột',
        'Chèn request mới vào slot trống ngay khi một request trong batch sinh xong token kết thúc (EOS)',
        'Tăng learning rate khi inference',
        'Bỏ qua bước tokenization',
      ],
      correct: 1,
      explain: 'Iteration-level scheduling loại bỏ thời gian chờ lãng phí giữa các request có độ dài output khác nhau.',
    },
    {
      question: 'Mục đích chính của Quantization (FP8 / INT4) khi serving LLM là gì?',
      options: [
        'Tăng số lượng tham số của model',
        'Giảm dung lượng VRAM tiêu thụ và tăng tốc độ decode nhờ giảm băng thông bộ nhớ cần đọc',
        'Làm model tự động kết nối internet',
        'Loại bỏ nhu cầu dùng tokenizer',
      ],
      correct: 1,
      explain: 'LLM decode bị nghẽn ở memory bandwidth; giảm bit-width giúp vừa tiết kiệm VRAM vừa đọc weights nhanh hơn.',
    },
  ],
};
