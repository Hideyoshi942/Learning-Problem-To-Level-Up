export default {
  slug: 'ai-evals-observability',
  order: 4,
  title: 'AI Evals & Observability',
  emoji: '📏',
  description: 'Không đo lường được thì không cải thiện được. AI Evals và Observability giúp biến việc chỉnh prompt từ "đoán mò theo cảm giác" thành quy trình kỹ thuật có số liệu và regression gate.',
  project: 'CI/CD Eval Pipeline & Tracing Dashboard cho hệ thống RAG/Agent.',
  problems: [
    { icon: '🎲', title: 'Sửa prompt chỗ này, hỏng chỗ kia', desc: 'Chỉnh prompt để fix 1 case cho sếp xem nhưng vô tình làm rớt 20% các câu hỏi cũ mà không hề hay biết.' },
    { icon: '🤥', title: 'Hallucination thầm lặng', desc: 'LLM trả lời rất tự tin nhưng bịa số liệu không có trong tài liệu truy xuất (low faithfulness).' },
    { icon: '🕳️', title: 'Mù mờ chi phí và độ trễ', desc: 'Không biết bước nào (Retrieval, Rerank, hay LLM) đang ngốn 3 giây latency và 80% token.' },
  ],
  concepts: [
    {
      name: 'Golden Datasets',
      icon: '🏅',
      explain: 'Golden Dataset là tập dữ liệu kiểm thử chuẩn (thường 50-500+ mẫu) gồm: Input query, Expected retrieved docs, và Reference answer (hoặc rubric chấm điểm), bao phủ cả happy path lẫn edge cases thực tế từ production.',
      tip: 'Mỗi khi gặp bug ở production, hãy thêm ngay case đó vào Golden Dataset để không bao giờ lặp lại.',
      example: '// { id: "eval-01", query: "Chính sách hoàn tiền?", expectedDocIds: ["policy-refund"], mustInclude: ["7 ngày"] }',
    },
    {
      name: 'Retrieval Precision@K & Recall@K',
      icon: '🎯',
      explain: 'Precision@K đo tỷ lệ tài liệu thực sự liên quan trong Top-K kết quả trả về. Recall@K đo tỷ lệ tài liệu liên quan đã tìm được trên tổng số tài liệu liên quan thực tế có trong kho.',
      tip: 'RAG cần Recall@K cao ở bước retrieve (để không sót thông tin) và Precision cao sau bước rerank.',
      example: '// Retrieved top 4: [d1, d2, d3, d4], Relevant: {d1, d4, d5}\n// Precision@4 = 2/4 = 0.5, Recall@4 = 2/3 = 0.667',
    },
    {
      name: 'Faithfulness / Groundedness',
      icon: '⚓',
      explain: 'Faithfulness đo xem câu trả lời của LLM có bám sát 100% vào context được cung cấp hay không, hay đang tự bịa thêm kiến thức bên ngoài (hallucination).',
      tip: 'Tách câu trả lời thành từng claim nhỏ rồi kiểm tra từng claim có được context chứng minh hay không.',
      example: '// Context: "Bảo hành 12 tháng." | Answer: "Bảo hành 24 tháng." -> Faithfulness = 0 (Bịa đặt)',
    },
    {
      name: 'LLM-as-a-Judge & Bias',
      icon: '⚖️',
      explain: 'Dùng một LLM mạnh (như GPT-4o, Claude Sonnet) để chấm điểm output của hệ thống theo rubric rõ ràng (1-5 hoặc Pass/Fail). Cần lưu ý các bias như: Position bias (thích câu đầu), Verbosity bias (thích câu dài), Self-preference.',
      tip: 'Luôn dùng rubric chi tiết và yêu cầu Judge viết lý do (reasoning) trước khi xuất điểm số.',
      example: '// Judge prompt: "Chấm 0 nếu sai sự thật, 1 nếu đúng một phần, 2 nếu đầy đủ và bám sát context."',
    },
    {
      name: 'Regression Gates in CI',
      icon: '🚦',
      explain: 'Tích hợp chạy bộ Eval tự động mỗi khi đổi prompt, đổi model, hoặc đổi chunking strategy trong CI/CD. Nếu điểm Faithfulness hoặc Recall@K tụt dưới ngưỡng (threshold), chặn merge PR.',
      tip: 'Chạy bộ smoke eval nhỏ (20 cases) trên mọi PR, và full eval (200+ cases) hàng đêm.',
      example: '// CI check: if (evalResult.passRate < 0.90) process.exit(1);',
    },
    {
      name: 'Tracing Spans & Token Telemetry',
      icon: '📡',
      explain: 'Mỗi request AI cần được trace theo dạng cây Span (theo chuẩn OpenTelemetry): Span Retrieval (latency, docCount) -> Span Rerank -> Span LLM (model, prompt_tokens, completion_tokens, TTFT, cost).',
      tip: 'Gắn trace_id vào response trả về client để khi user báo lỗi có thể tra ngay toàn bộ prompt và context đã gửi.',
      example: '// Trace: req_abc -> [retrieve: 45ms] -> [rerank: 90ms] -> [llm: 1200ms, 850 tok]',
    },
  ],
  demos: [
    {
      title: 'Mini Eval Harness (Chấm điểm Exact Match & Groundedness)',
      description: 'Chạy bộ test nhỏ kiểm tra output của AI có chứa từ khóa bắt buộc và không bịa thông tin.',
      code: `function runEvalHarness(cases) {
  let passed = 0;
  const details = cases.map((c) => {
    const ok = c.mustInclude.every((kw) => c.output.toLowerCase().includes(kw.toLowerCase()));
    if (ok) passed++;
    return { id: c.id, passed: ok };
  });
  return { total: cases.length, passed, passRate: Number((passed / cases.length).toFixed(2)), details };
}

const evalCases = [
  { id: 'c1', output: 'Hoàn tiền trong 7 ngày làm việc.', mustInclude: ['7 ngày'] },
  { id: 'c2', output: 'Liên hệ bộ phận hỗ trợ.', mustInclude: ['support@acme.com'] }
];
console.log(runEvalHarness(evalCases));`,
    },
    {
      title: 'Retrieval Metrics & Telemetry Aggregator',
      description: 'Tính Precision@K, Recall@K và tổng hợp token cost từ danh sách spans.',
      code: `function computeMetrics(retrieved, relevant, k) {
  const topK = retrieved.slice(0, k);
  const relSet = new Set(relevant);
  const hits = topK.filter((id) => relSet.has(id)).length;
  return {
    precisionAtK: k === 0 ? 0 : Number((hits / k).toFixed(4)),
    recallAtK: relevant.length === 0 ? 0 : Number((hits / relevant.length).toFixed(4)),
  };
}

console.log(computeMetrics(['d1', 'd2', 'd3', 'd4'], ['d1', 'd4', 'd5'], 4));`,
    },
  ],
  codingChallenges: [
    {
      title: 'Cài đặt computeRetrievalMetrics(retrieved, relevant, k)',
      description: 'Viết hàm tính Precision@K và Recall@K cho top k phần tử đầu tiên của mảng retrieved so với mảng relevant. Trả về object { precision: number, recall: number } (làm tròn 2 chữ số thập phân bằng Number(val.toFixed(2))). Nếu k === 0 thì precision = 0; nếu relevant.length === 0 thì recall = 0.',
      starterCode: `function computeRetrievalMetrics(retrieved, relevant, k) {
  // TODO: Tính precision@k và recall@k
  return { precision: 0, recall: 0 };
}`,
      solution: `function computeRetrievalMetrics(retrieved, relevant, k) {
  const topK = retrieved.slice(0, k);
  const relSet = new Set(relevant);
  const hits = topK.filter((id) => relSet.has(id)).length;
  const precision = k === 0 ? 0 : Number((hits / k).toFixed(2));
  const recall = relevant.length === 0 ? 0 : Number((hits / relevant.length).toFixed(2));
  return { precision, recall };
}`,
      testCases: [
        {
          input: '[["d1","d2","d3","d4"], ["d1","d4","d5"], 4]',
          expected: '{"precision":0.5,"recall":0.67}',
          run: 'JSON.stringify(computeRetrievalMetrics(["d1","d2","d3","d4"], ["d1","d4","d5"], 4))',
        },
        {
          input: '[["d1","d2"], ["d3"], 2]',
          expected: '{"precision":0,"recall":0}',
          run: 'JSON.stringify(computeRetrievalMetrics(["d1","d2"], ["d3"], 2))',
        },
      ],
    },
  ],
  quiz: [
    {
      question: 'Chỉ số Faithfulness (Groundedness) trong đánh giá RAG đo lường điều gì?',
      options: [
        'Tốc độ trả lời của LLM tính bằng millisecond',
        'Mức độ câu trả lời bám sát vào context được truy xuất, không tự bịa thêm thông tin',
        'Số lượng token tiết kiệm được nhờ caching',
        'Độ dài trung bình của câu trả lời',
      ],
      correct: 1,
      explain: 'Faithfulness kiểm tra xem mọi khẳng định trong câu trả lời có được context hỗ trợ hay không.',
    },
    {
      question: 'Khi dùng LLM-as-a-Judge, "Verbosity Bias" là hiện tượng gì?',
      options: [
        'Judge có xu hướng chấm điểm cao hơn cho các câu trả lời dài dòng dù chất lượng không hơn',
        'Judge từ chối chấm điểm các câu trả lời ngắn',
        'Judge chỉ chấm điểm tiếng Anh',
        'Judge luôn chọn đáp án A',
      ],
      correct: 0,
      explain: 'LLM-as-a-Judge thường thiên vị các câu trả lời dài hơn; cần rubric rõ ràng để giảm bias này.',
    },
    {
      question: 'Nếu Top-4 retrieved là [A, B, C, D] và tập relevant thực tế là [A, D, E], Recall@4 bằng bao nhiêu?',
      options: ['0.50 (2/4)', '0.67 (2/3)', '0.75 (3/4)', '1.00'],
      correct: 1,
      explain: 'Tìm được 2 tài liệu đúng (A, D) trên tổng số 3 tài liệu relevant thực tế (A, D, E) => 2/3 ≈ 0.67.',
    },
    {
      question: 'Mục đích của Regression Gate trong CI/CD cho AI là gì?',
      options: [
        'Tự động deploy lên production bất kể kết quả',
        'Chặn thay đổi prompt/model/chunking nếu điểm eval giảm dưới ngưỡng cho phép',
        'Xóa toàn bộ Golden Dataset sau mỗi lần chạy',
        'Tắt logging để tiết kiệm dung lượng',
      ],
      correct: 1,
      explain: 'Regression gate giúp phát hiện sớm khi thay đổi prompt hoặc model làm suy giảm chất lượng trên các case chuẩn.',
    },
  ],
};
