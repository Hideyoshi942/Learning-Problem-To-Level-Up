export default {
  'ai-engineering:llm-context-engineering': [
    {
      name: 'OpenAI / Anthropic Structured Outputs + Zod',
      category: 'Schema Enforcement',
      whenToUse: 'Khi cần LLM trả về JSON tuân thủ 100% schema (trích xuất hóa đơn, phân loại intent, tool arguments) để tránh crash JSON.parse() ở production.',
      usage: `import OpenAI from 'openai'
import { zodResponseFormat } from 'openai/helpers/zod'
import { z } from 'zod'

const InvoiceSchema = z.object({
  invoiceId: z.string(),
  totalVnd: z.number(),
  status: z.enum(['PAID', 'PENDING', 'CANCELLED']),
})

const res = await client.beta.chat.completions.parse({
  model: 'gpt-4o-mini',
  temperature: 0,
  messages: [{ role: 'user', content: '<invoice>HD-102: 500000 VND</invoice>' }],
  response_format: zodResponseFormat(InvoiceSchema, 'invoice'),
})`,
      pitfall: 'Constrained decoding đảm bảo đúng cú pháp JSON nhưng không tự đảm bảo đúng ngữ nghĩa (hallucinated values); vẫn cần cross-check business rules và đặt max_tokens đủ lớn để tránh JSON bị cắt cụt.',
    },
    {
      name: 'tiktoken / js-tiktoken',
      category: 'Tokenization & Budget',
      whenToUse: 'Khi cần đếm chính xác token trước khi gọi API để cắt lịch sử hội thoại theo budget, tránh vượt context window hoặc đội chi phí đột biến.',
      usage: `import { encodingForModel } from 'js-tiktoken'

const enc = encodingForModel('gpt-4o')
function trimMessagesToBudget(messages, maxInputTokens) {
  const system = messages.filter((m) => m.role === 'system')
  const turns = messages.filter((m) => m.role !== 'system')
  let used = system.reduce((s, m) => s + enc.encode(m.content).length + 4, 0)
  const kept = []
  for (let i = turns.length - 1; i >= 0; i--) {
    const cost = enc.encode(turns[i].content).length + 4
    if (used + cost > maxInputTokens) break
    kept.unshift(turns[i])
    used += cost
  }
  return [...system, ...kept]
}`,
      pitfall: 'Ước lượng thô text.length / 4 bị lệch nặng với tiếng Việt có dấu hoặc JSON nhiều ký tự đặc biệt; mỗi provider (OpenAI, Anthropic, Gemini) có tokenizer khác nhau nên cần cộng thêm safety margin 10-15%.',
    },
    {
      name: 'Vercel AI SDK (ai)',
      category: 'LLM Orchestration',
      whenToUse: 'Khi xây dựng backend/frontend TypeScript cần chuẩn hóa streaming, structured object generation (generateObject) và đổi provider không sửa logic.',
      usage: `import { generateObject } from 'ai'
import { openai } from '@ai-sdk/openai'
import { z } from 'zod'

const { object, usage } = await generateObject({
  model: openai('gpt-4o-mini'),
  schema: z.object({ summary: z.string(), actionItems: z.array(z.string()) }),
  system: 'Tóm tắt biên bản họp ngắn gọn, dữ liệu nằm trong thẻ <transcript>.',
  prompt: '<transcript>' + transcriptText + '</transcript>',
})`,
      pitfall: 'Không nhét dữ liệu chưa sanitize trực tiếp vào system prompt; luôn tách biệt system instructions với untrusted user input bằng delimiter rõ ràng và ghi log usage.totalTokens cho mỗi request.',
    },
  ],

  'ai-engineering:rag-retrieval': [
    {
      name: 'Qdrant (Dense + Sparse Hybrid & RRF)',
      category: 'Vector Database',
      whenToUse: 'Khi hệ thống RAG cần kết hợp tìm kiếm ngữ nghĩa (dense embedding) với khớp từ khóa chính xác (BM25/SPLADE sparse vector) và filter metadata tốc độ cao.',
      usage: `import { QdrantClient } from '@qdrant/js-client-rest'

const qdrant = new QdrantClient({ url: process.env.QDRANT_URL })
const hits = await qdrant.query('kb_docs', {
  prefetch: [
    { query: denseVec, using: 'dense', limit: 30 },
    { query: { indices: sparseIdx, values: sparseVal }, using: 'sparse', limit: 30 },
  ],
  query: { fusion: 'rrf' },
  filter: { must: [{ key: 'tenant_id', match: { value: 'acme' } }] },
  limit: 10,
})`,
      pitfall: 'Quên đánh payload index cho field filter (như tenant_id, doc_type) sẽ khiến HNSW graph scan chậm hoặc giảm recall khi selectivity thấp.',
    },
    {
      name: 'PostgreSQL + pgvector',
      category: 'Relational Vector Store',
      whenToUse: 'Khi ứng dụng đã chạy PostgreSQL và cần ACID transaction, JOIN trực tiếp bảng quyền/ACL với vector embedding ở quy mô dưới vài chục triệu vectors.',
      usage: `-- Tạo HNSW index cho cosine similarity
CREATE INDEX CONCURRENTLY idx_chunks_emb ON doc_chunks
USING hnsw (embedding vector_cosine_ops) WITH (m = 16, ef_construction = 64);

-- Hybrid search kết hợp full-text tsvector + pgvector
SELECT id, content, 1 - (embedding <=> $1::vector) AS score
FROM doc_chunks
WHERE tenant_id = $2
ORDER BY embedding <=> $1::vector
LIMIT 15;`,
      pitfall: 'pgvector default ef_search = 40 có thể tụt recall khi kết hợp WHERE selectivity cao; từ pgvector 0.8+ nên bật hnsw.iterative_scan = relaxed_order để tránh trả về thiếu kết quả.',
    },
    {
      name: 'Cohere Rerank API / BGE-Reranker',
      category: 'Cross-Encoder Reranker',
      whenToUse: 'Khi bước retrieval top-30 có recall tốt nhưng top-5 đưa vào LLM bị nhiễu; Cross-Encoder chấm điểm lại cặp (query, chunk) để đẩy chunk đúng nhất lên đầu.',
      usage: `import { CohereClientV2 } from 'cohere-ai'

const cohere = new CohereClientV2({ token: process.env.COHERE_API_KEY })
const reranked = await cohere.rerank({
  model: 'rerank-v3.5',
  query: userQuery,
  documents: candidateChunks.map((c) => c.content),
  topN: 5,
})`,
      pitfall: 'Đưa quá nhiều documents (ví dụ > 100 chunks) vào reranker làm tăng latency thêm 200-500ms; chỉ nên rerank top 20-40 ứng viên từ hybrid search và đặt ngưỡng relevance_score tối thiểu.',
    },
  ],

  'ai-engineering:ai-agents-mcp': [
    {
      name: 'LangGraph',
      category: 'Agent Framework',
      whenToUse: 'Khi xây dựng Agent đa bước cần state machine rõ ràng (cyclic graph), kiểm soát max_steps, điều kiện rẽ nhánh và human-in-the-loop thay vì vòng lặp prompt tự do.',
      usage: `import { StateGraph, START, END } from '@langchain/langgraph'

const graph = new StateGraph(AgentStateAnnotation)
  .addNode('agent', callModelWithTools)
  .addNode('tools', executeValidatedTool)
  .addEdge(START, 'agent')
  .addConditionalEdges('agent', shouldContinue, { tools: 'tools', done: END })
  .addEdge('tools', 'agent')
  .compile()

const result = await graph.invoke({ messages }, { recursionLimit: 12 })`,
      pitfall: 'Không đặt recursionLimit hoặc token budget dễ dẫn đến vòng lặp ReAct vô tận khi tool trả về lỗi lặp đi lặp lại; cần chuẩn hóa error message trả cho LLM để model biết cách dừng.',
    },
    {
      name: 'Model Context Protocol (MCP) SDK',
      category: 'Tool & Context Protocol',
      whenToUse: 'Khi muốn tách biệt Agent Host khỏi các tích hợp bên ngoài (DB, GitHub, Jira, Slack) bằng giao thức chuẩn hóa JSON-RPC thay vì viết adapter riêng cho từng framework.',
      usage: `import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js'
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js'
import { z } from 'zod'

const server = new McpServer({ name: 'order-tools', version: '1.0.0' })
server.tool('get_order', { orderId: z.string().regex(/^ORD-\\d+$/) }, async ({ orderId }) => {
  const order = await db.orders.findUnique({ where: { id: orderId } })
  return { content: [{ type: 'text', text: JSON.stringify(order) }] }
})
await server.connect(new StdioServerTransport())`,
      pitfall: 'Khai báo quá nhiều MCP tools (> 30-40 tools) vào context khiến model chọn nhầm tool và tốn hàng nghìn input tokens; nên nhóm hoặc lọc tool theo intent trước khi gọi LLM.',
    },
    {
      name: 'OpenAI / Anthropic Strict Tool Calling',
      category: 'Function Calling',
      whenToUse: 'Khi Agent gọi API nội bộ cần đảm bảo tham số truyền vào khớp schema tuyệt đối (strict: true) và có bước validate quyền ở server trước khi thực thi.',
      usage: `const tools = [{
  type: 'function',
  function: {
    name: 'refund_order',
    description: 'Hoàn tiền đơn hàng đã thanh toán (tối đa 5,000,000 VND)',
    strict: true,
    parameters: {
      type: 'object',
      properties: { orderId: { type: 'string' }, amountVnd: { type: 'number' } },
      required: ['orderId', 'amountVnd'],
      additionalProperties: false,
    },
  },
}]`,
      pitfall: 'strict: true chỉ đảm bảo đúng kiểu dữ liệu JSON chứ không kiểm soát business logic; luôn kiểm tra quyền sở hữu (ownership/RBAC) và giới hạn số tiền ở backend code.',
    },
  ],

  'ai-engineering:ai-evals-observability': [
    {
      name: 'Langfuse',
      category: 'LLM Observability',
      whenToUse: 'Khi cần trace toàn bộ cây gọi LLM -> Retrieval -> Tool Call trong production để đo latency (TTFT), token cost theo user/feature và chấm điểm evals online.',
      usage: `import { Langfuse } from 'langfuse'

const langfuse = new Langfuse()
const trace = langfuse.trace({ name: 'rag-answer', userId: req.userId })
const span = trace.span({ name: 'qdrant-retrieve', input: { query } })
// ... retrieve docs ...
span.end({ output: { docCount: docs.length } })
trace.generation({
  name: 'llm-synthesis',
  model: 'gpt-4o-mini',
  usage: { input: 1200, output: 280 },
})`,
      pitfall: 'Gửi raw PII hoặc tài liệu mật vào trace payload mà chưa mask sẽ biến hệ thống observability thành điểm rò rỉ dữ liệu; cần bật masking callback trước khi flush.',
    },
    {
      name: 'Ragas',
      category: 'RAG Evaluation',
      whenToUse: 'Khi cần định lượng chất lượng pipeline RAG bằng các metric chuẩn: Context Precision, Context Recall, Faithfulness (không bịa ngoài context) và Answer Relevancy.',
      usage: `// Chạy Ragas eval pipeline (Python SDK) trên Golden Dataset
// from ragas import evaluate
// from ragas.metrics import faithfulness, context_recall, context_precision
// result = evaluate(dataset=golden_ds, metrics=[faithfulness, context_recall, context_precision])
// assert result["faithfulness"] >= 0.90`,
      pitfall: 'LLM-as-a-Judge có vị trí bias (thích câu trả lời dài) và tốn chi phí; cần cố định temperature = 0 cho judge model và calibrate với tập mẫu do con người chấm.',
    },
    {
      name: 'Promptfoo',
      category: 'CI/CD Eval Harness',
      whenToUse: 'Khi thay đổi system prompt, model hoặc chunk size và muốn chạy regression test tự động trong GitHub Actions trước khi merge PR.',
      usage: `// promptfooconfig.yaml (chạy qua npx promptfoo eval)
// providers: ["openai:gpt-4o-mini", "anthropic:claude-3-5-haiku-latest"]
// prompts: ["prompts/support_v2.txt"]
// tests:
//   - vars: { query: "Hoàn tiền đơn trễ 5 ngày" }
//     assert:
//       - type: is-json
//       - type: llm-rubric
//         value: "Không hứa hoàn tiền vượt quá chính sách 7 ngày"`,
      pitfall: 'Chỉ test happy-path với 10 câu hỏi sẽ bỏ sót regression; tối thiểu cần 50-100 golden cases gồm cả edge cases, tiếng Việt có dấu/không dấu và negative cases.',
    },
  ],

  'ai-engineering:model-routing-cost-latency': [
    {
      name: 'LiteLLM Proxy',
      category: 'Model Router & Gateway',
      whenToUse: 'Khi muốn route câu hỏi đơn giản sang model nhỏ rẻ (gpt-4o-mini / Haiku) và tác vụ khó sang frontier model qua một OpenAI-compatible endpoint thống nhất.',
      usage: `// litellm_config.yaml — cấu hình routing theo model_group & fallback
// model_list:
//   - model_name: fast-tier
//     litellm_params: { model: openai/gpt-4o-mini, api_key: os.environ/OPENAI_API_KEY }
//   - model_name: smart-tier
//     litellm_params: { model: anthropic/claude-sonnet-4-20250514, api_key: os.environ/ANTHROPIC_API_KEY }
// router_settings:
//   fallbacks: [{ "smart-tier": ["fast-tier"] }]`,
      pitfall: 'Router dựa trên heuristic độ dài câu hỏi dễ phân loại sai câu hỏi ngắn nhưng đòi hỏi suy luận sâu; nên kết hợp classifier nhẹ hoặc cấu hình theo endpoint/use-case.',
    },
    {
      name: 'Redis Semantic Cache',
      category: 'Semantic Caching',
      whenToUse: 'Khi traffic có nhiều câu hỏi lặp lại về mặt ngữ nghĩa (FAQ, tra cứu chính sách) và muốn trả về trong < 20ms với chi phí LLM bằng 0.',
      usage: `// Pseudo-flow với Redis Vector Similarity (RediSearch)
const qVec = await embed(normalizedQuery)
const cached = await redis.ft.search('idx:semcache', '*=>[KNN 1 @vec $BLOB AS dist]', {
  PARAMS: { BLOB: float32Buffer(qVec) },
  RETURN: ['answer', 'dist', 'tenant_id'],
})
if (cached.docs[0] && Number(cached.docs[0].dist) < 0.08 && cached.docs[0].tenant_id === ctx.tenantId) {
  return cached.docs[0].answer
}`,
      pitfall: 'Đặt ngưỡng cosine distance quá lỏng sẽ trả nhầm câu trả lời (ví dụ "cách hủy đơn" vs "cách đặt đơn"), và tuyệt đối phải tách namespace cache theo tenant_id/role để không leak dữ liệu.',
    },
    {
      name: 'Anthropic / OpenAI Prompt Caching',
      category: 'Prefix KV Cache',
      whenToUse: 'Khi mỗi request lặp lại phần prefix lớn (> 1024 tokens) như system prompt dài, few-shot examples, tool schemas hoặc tài liệu tham chiếu cố định.',
      usage: `// Anthropic Messages API — đặt cache_control ở cuối khối static prefix
const msg = await anthropic.messages.create({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 1024,
  system: [
    { type: 'text', text: LONG_POLICY_MANUAL, cache_control: { type: 'ephemeral' } },
  ],
  messages: [{ role: 'user', content: userQuestion }],
})`,
      pitfall: 'Chèn timestamp hoặc UUID động vào đầu system prompt sẽ phá hỏng toàn bộ prefix cache hit rate; luôn đặt phần tĩnh lên đầu và phần biến thiên xuống cuối.',
    },
  ],

  'ai-engineering:production-ai-architecture': [
    {
      name: 'LiteLLM / Portkey AI Gateway',
      category: 'AI Gateway & Resilience',
      whenToUse: 'Khi vận hành hệ thống AI đa provider cần circuit breaker, retry có exponential backoff, automatic fallback khi provider dính 429/503 và kiểm soát budget theo team.',
      usage: `// Cấu hình retry + timeout + fallback tập trung tại AI Gateway
const response = await fetch('https://gateway.internal/v1/chat/completions', {
  method: 'POST',
  headers: {
    Authorization: 'Bearer ' + process.env.GATEWAY_KEY,
    'x-portkey-retry-count': '3',
    'x-portkey-request-timeout': '15000',
  },
  body: JSON.stringify({ model: 'primary-chat', messages }),
})`,
      pitfall: 'Retry mù quáng mọi lỗi (kể cả 400 Bad Request hoặc Context Length Exceeded) chỉ làm tăng latency và tốn quota; chỉ retry với 429, 502, 503, 504 và network timeout.',
    },
    {
      name: 'BullMQ + Redis Token Bucket',
      category: 'Async Queue & Rate Limit',
      whenToUse: 'Khi xử lý batch job AI chạy lâu (tóm tắt 1000 tài liệu, parse PDF nặng) hoặc cần giới hạn TPM/RPM tránh vượt quota của LLM provider.',
      usage: `import { Queue, Worker } from 'bullmq'

const aiQueue = new Queue('doc-summarize', { connection: redis })
await aiQueue.add('job-1', { docId: 'D-99' }, {
  attempts: 4,
  backoff: { type: 'exponential', delay: 2000 },
})
const worker = new Worker('doc-summarize', processDoc, {
  connection: redis,
  limiter: { max: 50, duration: 60000 },
})`,
      pitfall: 'Giới hạn theo RPM thuần túy vẫn dính 429 nếu một job tiêu thụ 50k tokens; cần ước lượng token trước khi dequeue và trừ vào token bucket TPM dùng chung trong Redis.',
    },
    {
      name: 'Shadow Deployment + Langfuse Datasets',
      category: 'Safe Rollout',
      whenToUse: 'Khi nâng cấp lên model mới hoặc prompt mới và muốn kiểm chứng chất lượng/latency trên traffic thật mà không ảnh hưởng tới response trả cho người dùng.',
      usage: `// Gửi bản sao bất đồng bộ sang model ứng viên (fire-and-forget có timeout ngắn)
const primaryPromise = callModel('prod-gpt4o', prompt)
if (Math.random() < 0.05) {
  callModel('candidate-claude', prompt)
    .then((shadowRes) => logShadowComparison(traceId, shadowRes))
    .catch(() => {})
}
return await primaryPromise`,
      pitfall: 'Shadow traffic nhân đôi chi phí LLM và có thể ngốn chung rate-limit quota với production nếu không tách API key hoặc không giới hạn tỷ lệ sampling (ví dụ 5%).',
    },
  ],

  'ai-engineering:document-parsing-chunking-rag': [
    {
      name: 'Docling (IBM)',
      category: 'Layout-Aware Parser',
      whenToUse: 'Khi parse PDF phức tạp nhiều cột, bảng biểu tài chính, công thức hoặc cần xuất ra Markdown giữ nguyên cấu trúc heading/table để chunking chính xác.',
      usage: `// Python: DocumentConverter tự nhận diện layout, bảng biểu và export Markdown
// from docling.document_converter import DocumentConverter
// converter = DocumentConverter()
// result = converter.convert("annual_report_2025.pdf")
// markdown_text = result.document.export_to_markdown()`,
      pitfall: 'Bật OCR toàn bộ cho PDF thuần text làm chậm tốc độ xử lý gấp 10 lần; nên kiểm tra PDF có text layer sẵn trước khi kích hoạt OCR/VLM fallback.',
    },
    {
      name: 'LlamaParse / VLM Page Parsing',
      category: 'Multimodal Document OCR',
      whenToUse: 'Khi tài liệu là bản scan mờ, sơ đồ kỹ thuật, biểu đồ hoặc bảng gộp ô phức tạp mà parser truyền thống đọc sai thứ tự cột.',
      usage: `// Gửi trang PDF render thành ảnh tới VLM với prompt trích xuất Markdown table
const parsed = await vlmClient.chat({
  model: 'gemini-2.5-flash',
  messages: [{
    role: 'user',
    content: [
      { type: 'text', text: 'Chuyển trang tài liệu sau thành Markdown, giữ nguyên bảng biểu.' },
      { type: 'image_url', image_url: { url: pageImageBase64 } },
    ],
  }],
})`,
      pitfall: 'VLM có thể bịa số liệu khi ảnh scan độ phân giải thấp; luôn render PDF tối thiểu 150-200 DPI và đối chiếu checksum/tổng số hàng bảng đối với tài liệu tài chính.',
    },
    {
      name: 'Contextual Retrieval + Parent-Child Chunking',
      category: 'Advanced Chunking & Dedup',
      whenToUse: 'Khi chunk nhỏ (256 tokens) bị mất ngữ cảnh ("Điều khoản này áp dụng cho bên B" không rõ là hợp đồng nào) và cần tách vector index nhỏ khỏi parent block lớn đưa cho LLM.',
      usage: `// Gắn Contextual Header + hash chống trùng lặp trước khi embed
const contentHash = sha256(normalizedChunkText)
if (await existsInVectorDb(contentHash)) return
const contextualText = '[Doc: ' + docTitle + ' | Section: ' + sectionHeading + ']\\n' + chunkText
const vector = await embed(contextualText)
await upsertChunk({ id: chunkId, vector, parentId, contentHash, rawText: parentBlock })`,
      pitfall: 'Gọi LLM tạo contextual header cho hàng triệu chunk khi ingest sẽ rất tốn tiền; tận dụng Prompt Caching cho toàn bộ document prefix hoặc dùng model nhỏ/template heading sẵn có.',
    },
  ],

  'ai-engineering:finetuning-lora-serving': [
    {
      name: 'vLLM (PagedAttention + Continuous Batching)',
      category: 'LLM Inference Engine',
      whenToUse: 'Khi tự host model open-weight (Llama 3, Qwen, Mistral) trên GPU cần throughput cao, giảm phân mảnh VRAM KV-cache và hỗ trợ OpenAI-compatible API.',
      usage: `// Khởi chạy vLLM server với tensor-parallel và prefix caching
// vllm serve Qwen/Qwen2.5-14B-Instruct \\
//   --tensor-parallel-size 2 \\
//   --enable-prefix-caching \\
//   --max-model-len 16384 \\
//   --gpu-memory-utilization 0.90`,
      pitfall: 'Đặt --max-model-len quá lớn (ví dụ 128k) dù thực tế chỉ dùng 8k sẽ chiếm dụng VRAM dự phòng và giảm concurrency; luôn đo tải thực tế bằng vllm bench serve.',
    },
    {
      name: 'Unsloth + Hugging Face PEFT / TRL',
      category: 'Fine-tuning (QLoRA / DPO)',
      whenToUse: 'Khi cần dạy model phong cách/format đặc thù hoặc domain terminology hẹp mà prompting + RAG chưa đạt, trên phần cứng GPU giới hạn (1-2x A100/RTX 4090).',
      usage: `// Python: QLoRA SFT với Unsloth + SFTTrainer
// model, tokenizer = FastLanguageModel.from_pretrained("Qwen/Qwen2.5-7B-Instruct", load_in_4bit=True)
// model = FastLanguageModel.get_peft_model(model, r=16, lora_alpha=32,
//   target_modules=["q_proj", "k_proj", "v_proj", "o_proj"])
// trainer = SFTTrainer(model=model, train_dataset=clean_dataset, max_seq_length=4096)`,
      pitfall: 'Fine-tune để nhồi kiến thức thay đổi hàng ngày vào weights là sai kiến trúc (dùng RAG); dữ liệu train bẩn hoặc trùng với test set gây overfitting và làm model quên năng lực tổng quát.',
    },
    {
      name: 'AWQ / FP8 Quantization',
      category: 'Model Compression',
      whenToUse: 'Khi muốn giảm 2x-4x VRAM và tăng tốc decode token/s cho model 7B-70B khi deploy production trên vLLM/TensorRT-LLM.',
      usage: `// Serve model đã quantize AWQ 4-bit trên GPU tiết kiệm 70% VRAM
// vllm serve casperhansen/llama-3.1-70b-instruct-awq \\
//   --quantization awq_marlin \\
//   --dtype half \\
//   --tensor-parallel-size 2`,
      pitfall: 'Quantize xuống 4-bit (INT4/AWQ) có thể làm suy giảm độ chính xác ở tác vụ suy luận phức tạp hoặc tool calling chuẩn xác; luôn chạy bộ eval riêng trước và sau quantization.',
    },
  ],

  'ai-engineering:multimodal-voice-agents': [
    {
      name: 'LiveKit Agents',
      category: 'Realtime Voice & WebRTC',
      whenToUse: 'Khi xây dựng Voice Agent hai chiều độ trễ thấp (< 500ms) cần WebRTC ổn định qua mạng di động, Silero VAD phát hiện giọng nói và xử lý ngắt lời (barge-in).',
      usage: `// Python LiveKit Agents: pipeline VAD -> STT -> LLM -> TTS có hỗ trợ ngắt lời
// session = AgentSession(
//   vad=silero.VAD.load(),
//   stt=deepgram.STT(model="nova-2", language="vi"),
//   llm=openai.LLM(model="gpt-4o-mini"),
//   tts=elevenlabs.TTS(model="eleven_flash_v2_5"),
// )
// await session.start(room=ctx.room, agent=VoiceAssistant())`,
      pitfall: 'Dùng WebSocket TCP cho audio stream trên mạng 4G chập chờn gây head-of-line blocking và trễ âm thanh dồn cục; WebRTC (UDP) qua SFU như LiveKit giải quyết triệt để vấn đề này.',
    },
    {
      name: 'Deepgram Nova (STT) + Streaming Sentence TTS',
      category: 'Streaming Speech Pipeline',
      whenToUse: 'Khi dùng pipeline STT -> LLM -> TTS rời và cần tối ưu Time-to-First-Audio bằng cách cắt câu từ LLM stream để đẩy sang TTS ngay lập tức.',
      usage: `// Tích lũy token stream từ LLM và đẩy sang TTS ngay khi gặp dấu kết câu
let buffer = ''
for await (const chunk of llmStream) {
  buffer += chunk.text
  const match = buffer.match(/^(.+?[.!?\\n])\\s*(.*)$/s)
  if (match) {
    ttsSocket.send(JSON.stringify({ text: match[1], flush: true }))
    buffer = match[2]
  }
}`,
      pitfall: 'Chờ LLM sinh hết cả đoạn văn mới gọi TTS sẽ đẩy độ trễ lên 2-4 giây; ngược lại cắt từng từ đơn lẻ khiến giọng TTS bị đứt quãng và mất ngữ điệu.',
    },
    {
      name: 'OpenAI Realtime API / Gemini Multimodal Live',
      category: 'Speech-to-Speech & Vision',
      whenToUse: 'Khi cần tương tác giọng nói tự nhiên có cảm xúc, hiểu ngữ điệu trực tiếp (native audio-to-audio) hoặc xử lý luồng video/screen-share thời gian thực.',
      usage: `// Kết nối WebSocket tới Realtime API với server-side VAD
ws.send(JSON.stringify({
  type: 'session.update',
  session: {
    turn_detection: { type: 'server_vad', threshold: 0.5, silence_duration_ms: 400 },
    input_audio_transcription: { model: 'whisper-1' },
  },
}))`,
      pitfall: 'Gửi video/ảnh độ phân giải cao liên tục (detail: high) đốt hàng chục nghìn vision tokens mỗi phút; nên throttle frame rate (1 fps) và hạ độ phân giải khi cảnh tĩnh.',
    },
  ],

  'ai-engineering:durable-long-running-agents': [
    {
      name: 'Temporal',
      category: 'Durable Execution',
      whenToUse: 'Khi Agent chạy tác vụ kéo dài hàng giờ/ngày (nghiên cứu sâu, onboarding khách hàng, chờ phê duyệt) cần chống crash server, tự retry activity và replay lịch sử an toàn.',
      usage: `import { proxyActivities, sleep } from '@temporalio/workflow'
const { researchStep, waitForHumanSignal } = proxyActivities({
  startToCloseTimeout: '5 minutes',
  retry: { maximumAttempts: 3 },
})

export async function longResearchWorkflow(topic) {
  const draft = await researchStep(topic)
  await sleep('10 seconds')
  return draft
}`,
      pitfall: 'Code bên trong Temporal Workflow bắt buộc phải deterministic (không gọi trực tiếp Math.random(), Date.now() hay fetch ngoài Activity); mọi lời gọi LLM và tool phải bọc trong Activity.',
    },
    {
      name: 'LangGraph PostgresSaver Checkpointer',
      category: 'State Persistence & HITL',
      whenToUse: 'Khi Agent cần lưu checkpoint state sau mỗi node vào PostgreSQL để tạm dừng (interrupt) chờ người dùng duyệt rồi resume đúng vị trí đã dừng.',
      usage: `import { PostgresSaver } from '@langchain/langgraph-checkpoint-postgres'
import { interrupt } from '@langchain/langgraph'

const checkpointer = PostgresSaver.fromConnString(process.env.DATABASE_URL)
await checkpointer.setup()
const app = workflow.compile({ checkpointer })

// Tạm dừng trước bước gửi email và resume với thread_id
// const decision = interrupt({ action: 'send_email', payload })`,
      pitfall: 'Lưu toàn bộ binary/file lớn hoặc hàng trăm tin nhắn thô vào checkpoint state làm phình DB và chậm deserialization; nên lưu reference/URL và chạy compaction định kỳ.',
    },
    {
      name: 'Idempotency Key + Outbox Guard',
      category: 'Idempotent Tool Execution',
      whenToUse: 'Khi Agent chạy lại sau crash hoặc retry tool có side-effect (chuyển khoản, tạo ticket, gửi email) để đảm bảo không bao giờ thực thi trùng lặp.',
      usage: `async function executeIdempotentTool(stepId, fn) {
  const cached = await redis.get('tool:idem:' + stepId)
  if (cached) return JSON.parse(cached)
  const result = await fn()
  await redis.set('tool:idem:' + stepId, JSON.stringify(result), 'EX', 86400)
  return result
}`,
      pitfall: 'Dùng random UUID mới cho mỗi lần retry sẽ làm mất tác dụng idempotency; key phải được sinh deterministic từ (workflow_run_id + step_index + args_hash).',
    },
  ],

  'ai-engineering:agent-memory-graphrag': [
    {
      name: 'Neo4j + Graphiti / GraphRAG',
      category: 'Knowledge Graph',
      whenToUse: 'Khi câu hỏi đòi hỏi suy luận đa bước qua quan hệ thực thể (ai báo cáo cho ai, dịch vụ A phụ thuộc DB nào) hoặc dữ liệu thay đổi theo thời gian mà vector search thuần bị đứt mạch.',
      usage: `// Cypher query tìm ảnh hưởng phụ thuộc đa tầng (multi-hop) trong Neo4j
MATCH path = (svc:Service {name: $serviceName})-[:DEPENDS_ON*1..3]->(dep)
WHERE ALL(r IN relationships(path) WHERE r.expired_at IS NULL)
RETURN [n IN nodes(path) | n.name] AS dependencyChain`,
      pitfall: 'Xây Knowledge Graph từ LLM extraction tốn rất nhiều token khi ingest và dễ sinh node trùng tên ("OpenAI" vs "OpenAI Inc"); cần bước entity resolution và giữ vector fallback.',
    },
    {
      name: 'Mem0 / Zep',
      category: 'Long-Term Agent Memory',
      whenToUse: 'Khi cần quản lý tự động bộ nhớ dài hạn của Agent theo 3 tầng (Episodic, Semantic, Procedural): trích xuất facts từ hội thoại, cập nhật xung đột và nén lịch sử.',
      usage: `import MemoryClient from 'mem0ai'

const mem0 = new MemoryClient({ apiKey: process.env.MEM0_API_KEY })
await mem0.add(conversationMessages, { user_id: 'usr_42', metadata: { app: 'copilot' } })
const relevantFacts = await mem0.search('sở thích định dạng báo cáo', {
  user_id: 'usr_42',
  limit: 5,
})`,
      pitfall: 'Lưu mọi câu chat vào long-term memory mà không giải quyết mâu thuẫn (conflict resolution) sẽ khiến Agent nhớ cả thông tin cũ đã lỗi thời lẫn thông tin mới.',
    },
    {
      name: 'Multi-Factor Memory Retrieval (Qdrant)',
      category: 'Memory Scoring & Scoping',
      whenToUse: 'Khi cần truy xuất ký ức không chỉ theo độ tương đồng ngữ nghĩa mà còn cân nhắc độ mới (recency decay) và độ quan trọng (importance score), cô lập chặt theo tenant.',
      usage: `// Kết hợp điểm semantic + time-decay + importance ở tầng ứng dụng
const scored = candidates.map((m) => {
  const hoursOld = (Date.now() - m.updatedAt) / 3600000
  const recency = Math.exp(-0.01 * hoursOld)
  const finalScore = 0.55 * m.simScore + 0.25 * recency + 0.20 * m.importance
  return { ...m, finalScore }
}).sort((a, b) => b.finalScore - a.finalScore)`,
      pitfall: 'Thiếu filter user_id/tenant_id bắt buộc ở tầng query hoặc cho phép user ghi đè trực tiếp procedural memory có thể gây cross-tenant leak và memory poisoning.',
    },
  ],

  'ai-engineering:reasoning-models-prompt-caching': [
    {
      name: 'Anthropic Prompt Caching (Extended Prefix)',
      category: 'KV Cache Optimization',
      whenToUse: 'Khi dùng reasoning model hoặc prompt chứa codebase/tài liệu lớn lặp lại qua nhiều lượt agentic tool-use để giảm tới 90% chi phí input và giảm mạnh TTFT.',
      usage: `const res = await anthropic.messages.create({
  model: 'claude-sonnet-4-20250514',
  max_tokens: 8000,
  thinking: { type: 'enabled', budget_tokens: 4096 },
  system: [{ type: 'text', text: REPO_CONTEXT, cache_control: { type: 'ephemeral' } }],
  messages: conversationTurns,
})`,
      pitfall: 'Cache TTL mặc định chỉ khoảng 5 phút (trừ extended cache); nếu khoảng cách giữa các lượt gọi thưa thớt, bạn sẽ trả phí cache write (+25%) mà không được hưởng cache read.',
    },
    {
      name: 'OpenAI Reasoning Effort & Prefix Caching',
      category: 'Test-Time Compute Control',
      whenToUse: 'Khi dùng dòng reasoning models (o3, o4-mini, GPT-5) và cần cân chỉnh mức suy luận theo độ khó bài toán để tránh đốt reasoning tokens cho câu hỏi đơn giản.',
      usage: `const res = await openai.responses.create({
  model: 'o4-mini',
  reasoning: { effort: taskComplexity === 'hard' ? 'high' : 'low' },
  max_output_tokens: 4096,
  input: [
    { role: 'developer', content: STATIC_GUIDELINES },
    { role: 'user', content: dynamicProblem },
  ],
})`,
      pitfall: 'Reasoning tokens được tính vào max_output_tokens và tính phí như output tokens; đặt max_output_tokens quá nhỏ (ví dụ 500) khiến model hết ngân sách khi đang "suy nghĩ" và trả về output rỗng.',
    },
    {
      name: 'OpenAI / Anthropic Batch API',
      category: 'Offline Throughput & Cost',
      whenToUse: 'Khi xử lý các tác vụ không cần real-time (đánh giá evals, gắn nhãn dữ liệu, tóm tắt đêm) để giảm 50% chi phí token và tránh đụng rate-limit online.',
      usage: `// Tạo file JSONL và submit qua Batch API (SLA xử lý trong vòng 24h)
const batchFile = await openai.files.create({
  file: fs.createReadStream('eval_requests.jsonl'),
  purpose: 'batch',
})
const batch = await openai.batches.create({
  input_file_id: batchFile.id,
  endpoint: '/v1/responses',
  completion_window: '24h',
})`,
      pitfall: 'Batch API không đảm bảo hoàn thành tức thì trong vài phút khi hệ thống cao tải; không dùng cho luồng user-facing cần phản hồi đồng bộ.',
    },
  ],
}
