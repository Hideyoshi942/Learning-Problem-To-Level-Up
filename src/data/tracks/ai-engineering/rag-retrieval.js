export default {
  slug: 'rag-retrieval',
  order: 2,
  title: 'RAG & Retrieval Systems',
  emoji: '🔎',
  description: 'RAG (Retrieval-Augmented Generation) giúp LLM trả lời dựa trên dữ liệu riêng, cập nhật và giảm hallucination. Chất lượng RAG phụ thuộc 80% vào bước Retrieval.',
  project: 'Hệ thống hỏi đáp tài liệu nội bộ & tra cứu chính sách công ty.',
  problems: [
    { icon: '✂️', title: 'Chunking cắt ngang ngữ cảnh', desc: 'Cắt cố định 500 ký tự làm đứt đôi bảng biểu hoặc câu quan trọng, khiến embedding mất nghĩa.' },
    { icon: '🔤', title: 'Vector Search trượt mã lỗi / tên riêng', desc: 'Tìm kiếm ngữ nghĩa (semantic) rất kém với mã SKU, mã lỗi HTTP_502 hay tên hàm chính xác.' },
    { icon: '🗑️', title: 'Top-K toàn nhiễu', desc: 'Truy xuất 10 đoạn nhưng đoạn đúng nhất nằm ở hạng 8 hoặc bị trùng lặp, làm LLM trả lời sai.' },
  ],
  concepts: [
    {
      name: 'Fixed vs Semantic Chunking',
      icon: '🧩',
      explain: 'Fixed-size chunking cắt văn bản theo số token cố định kèm overlap (ví dụ 512 tokens, overlap 64). Semantic/Structure-aware chunking cắt theo ranh giới tự nhiên (heading Markdown, đoạn văn, hoặc độ tương đồng embedding giữa các câu).',
      tip: 'Luôn giữ metadata (tên file, heading cha, số trang) gắn kèm mỗi chunk để LLM biết ngữ cảnh nguồn.',
      example: '// Markdown-aware chunking:\n// Tách theo ## Heading trước, nếu section > 800 tokens mới chia nhỏ kèm overlap.',
    },
    {
      name: 'Embeddings & Cosine Similarity',
      icon: '📐',
      explain: 'Embedding biến văn bản thành vector số thực (ví dụ 1536 chiều). Cosine Similarity đo góc giữa hai vector (từ -1 đến 1): gần 1 nghĩa là ngữ nghĩa rất giống nhau, không phụ thuộc độ dài văn bản.',
      tip: 'Nếu vector đã được normalize (độ dài = 1), Cosine Similarity chính là Dot Product — tính cực nhanh.',
      example: '// cos(A, B) = (A · B) / (||A|| * ||B||)',
    },
    {
      name: 'BM25 Lexical Search',
      icon: '🔤',
      explain: 'BM25 là thuật toán tìm kiếm từ khóa kinh điển (nâng cấp của TF-IDF). Nó cực kỳ mạnh khi người dùng tìm chính xác mã lỗi, tên sản phẩm, ID, hoặc thuật ngữ hiếm mà vector embedding dễ bỏ sót.',
      tip: 'Không bao giờ chỉ dùng Vector Search cho hệ thống tra cứu kỹ thuật; luôn kết hợp BM25.',
      example: '// Query: "ERR_CONNECTION_RESET_502"\n// BM25 tìm chính xác 100%, Vector search có thể trả về lỗi mạng chung chung.',
    },
    {
      name: 'Hybrid Search & RRF',
      icon: '🔀',
      explain: 'Hybrid Search chạy song song Vector Search (ngữ nghĩa) và BM25 (từ khóa), sau đó gộp kết quả bằng Reciprocal Rank Fusion (RRF): score = sum(1 / (k + rank)). RRF không cần chuẩn hóa điểm số giữa hai hệ thống.',
      tip: 'Hằng số k = 60 là giá trị chuẩn trong công nghiệp giúp cân bằng giữa top 1 và các kết quả top đầu khác.',
      example: '// RRF(doc) = 1/(60 + rank_vector) + 1/(60 + rank_bm25)',
    },
    {
      name: 'Reranking',
      icon: '🏆',
      explain: 'Bi-encoder (embedding) nhanh nhưng chỉ so sánh 2 vector độc lập. Cross-encoder Reranker (như Cohere Rerank, BGE-Reranker) đọc đồng thời (Query + Document) để chấm điểm chính xác hơn nhiều cho Top-20 -> Top-5.',
      tip: 'Chiến lược chuẩn: Retrieve Top-50 bằng Hybrid Search (nhanh) -> Rerank xuống Top-5 (chính xác) -> Đưa vào LLM.',
      example: '// Retrieve 50 candidates (~20ms) -> Cross-Encoder Rerank Top 5 (~80ms)',
    },
    {
      name: 'Metadata Filtering',
      icon: '🏷️',
      explain: 'Lọc trước (pre-filtering) theo thuộc tính như tenant_id, department, created_at, language trước hoặc trong khi tìm kiếm vector. Bắt buộc để đảm bảo phân quyền dữ liệu (RBAC) và giảm nhiễu.',
      tip: 'Không bao giờ lọc phân quyền sau khi đã đưa vào LLM; phải lọc ngay ở tầng Vector DB.',
      example: 'vectorDb.search(queryVec, { filter: { tenantId: "acme", status: "published" }, topK: 10 });',
    },
  ],
  demos: [
    {
      title: 'Cosine Similarity Calculator',
      description: 'Tính độ tương đồng Cosine giữa vector câu hỏi và các document chunks.',
      code: `function cosineSimilarity(a, b) {
  let dot = 0, normA = 0, normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

const queryVec = [0.9, 0.1, 0.0];
const docs = [
  { id: 'doc-auth', vec: [0.85, 0.15, 0.0] },
  { id: 'doc-billing', vec: [0.1, 0.9, 0.2] },
  { id: 'doc-rag', vec: [0.7, 0.2, 0.6] }
];

const ranked = docs
  .map(d => ({ id: d.id, score: Number(cosineSimilarity(queryVec, d.vec).toFixed(4)) }))
  .sort((a, b) => b.score - a.score);

console.log('Ranked docs:', ranked);`,
    },
    {
      title: 'Reciprocal Rank Fusion (RRF)',
      description: 'Gộp kết quả từ Vector Search và BM25 Lexical Search không cần chuẩn hóa điểm số.',
      code: `function reciprocalRankFusion(listA, listB, k = 60) {
  const scores = new Map();
  const addList = (list) => {
    list.forEach((docId, idx) => {
      const rank = idx + 1;
      scores.set(docId, (scores.get(docId) || 0) + 1 / (k + rank));
    });
  };
  addList(listA);
  addList(listB);
  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id, score]) => ({ id, score: Number(score.toFixed(6)) }));
}

const vectorTop = ['doc-2', 'doc-5', 'doc-1'];
const bm25Top = ['doc-1', 'doc-3', 'doc-2'];
console.log('RRF Merged:', reciprocalRankFusion(vectorTop, bm25Top, 60));`,
    },
  ],
  codingChallenges: [
    {
      title: 'Cài đặt reciprocalRankFusion(listA, listB, k)',
      description: 'Viết hàm gộp hai danh sách docId đã xếp hạng (listA, listB) theo công thức RRF: score(d) = sum(1 / (k + rank)), với rank bắt đầu từ 1. Trả về mảng các docId sắp xếp theo điểm RRF giảm dần.',
      starterCode: `function reciprocalRankFusion(listA, listB, k = 60) {
  // TODO: Tính điểm RRF cho từng docId từ listA và listB, trả về mảng docId giảm dần
  return listA;
}`,
      solution: `function reciprocalRankFusion(listA, listB, k = 60) {
  const scores = new Map();
  const add = (list) => {
    list.forEach((id, idx) => {
      scores.set(id, (scores.get(id) || 0) + 1 / (k + idx + 1));
    });
  };
  add(listA);
  add(listB);
  return Array.from(scores.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}`,
      testCases: [
        {
          input: '[["d2","d1"], ["d1","d3"], 60]',
          expected: '["d1","d2","d3"]',
          run: 'JSON.stringify(reciprocalRankFusion(["d2","d1"], ["d1","d3"], 60))',
        },
        {
          input: '[["a","b"], ["b","a"], 60]',
          expected: '2',
          run: 'String(reciprocalRankFusion(["a","b"], ["b","a"], 60).length)',
        },
      ],
    },
  ],
  quiz: [
    {
      question: 'Tại sao Hybrid Search (Vector + BM25) thường vượt trội hơn Vector Search đơn thuần?',
      options: [
        'Vì BM25 không cần lưu trữ dữ liệu',
        'Vì Vector Search hiểu ngữ nghĩa còn BM25 bắt chính xác từ khóa, mã lỗi, tên riêng',
        'Vì Hybrid Search không cần bước chunking',
        'Vì Vector Search không hoạt động với tiếng Anh',
      ],
      correct: 1,
      explain: 'Vector embedding giỏi ngữ nghĩa nhưng yếu với exact match (mã SKU, mã lỗi). BM25 bù đắp hoàn hảo điểm yếu này.',
    },
    {
      question: 'Ưu điểm lớn nhất của Reciprocal Rank Fusion (RRF) là gì?',
      options: [
        'Không cần chuẩn hóa thang điểm khác nhau giữa Vector Search và BM25 vì chỉ dùng thứ hạng (rank)',
        'Tự động dịch tài liệu sang tiếng Anh',
        'Giảm kích thước vector xuống 1 chiều',
        'Thay thế hoàn toàn LLM ở bước sinh câu trả lời',
      ],
      correct: 0,
      explain: 'Cosine similarity nằm trong [-1, 1] còn BM25 không có cận trên cố định; RRF chỉ dùng rank nên gộp trực tiếp được.',
    },
    {
      question: 'Vai trò của Cross-Encoder Reranker trong pipeline RAG là gì?',
      options: [
        'Tạo embedding nhanh hơn cho 10 triệu tài liệu',
        'Chấm điểm lại Top-K ứng viên bằng cách đọc đồng thời Query + Document để chọn ra Top-N chính xác nhất',
        'Cắt văn bản thành các chunk 500 token',
        'Mã hóa dữ liệu trước khi lưu vào Vector DB',
      ],
      correct: 1,
      explain: 'Cross-encoder chậm hơn bi-encoder nhưng chính xác hơn nhiều, phù hợp để rerank tập nhỏ (Top 20-50) xuống Top 5.',
    },
    {
      question: 'Metadata Filtering trong Vector DB nên được thực hiện khi nào?',
      options: [
        'Sau khi LLM đã trả lời xong',
        'Trước hoặc trong quá trình tìm kiếm vector để đảm bảo phân quyền (RBAC) và độ chính xác',
        'Chỉ khi người dùng yêu cầu',
        'Không cần thiết nếu đã dùng RRF',
      ],
      correct: 1,
      explain: 'Lọc metadata ở tầng Vector DB đảm bảo dữ liệu không thuộc quyền truy cập của user không bao giờ lọt vào context.',
    },
  ],
};
