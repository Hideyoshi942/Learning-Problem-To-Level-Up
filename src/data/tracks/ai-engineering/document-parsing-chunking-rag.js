export default {
  slug: 'document-parsing-chunking-rag',
  order: 7,
  title: 'Document Parsing & Advanced Chunking',
  emoji: '📑',
  description: 'Xử lý tài liệu phức tạp (PDF nhiều cột, bảng biểu, scan) và kỹ thuật chunking nâng cao (Parent-Child, Contextual Retrieval) để RAG không mất ngữ cảnh.',
  project: 'Pipeline ingest hợp đồng PDF, báo cáo tài chính có bảng biểu và tài liệu kỹ thuật đa định dạng.',
  problems: [
    { icon: '📊', title: 'Bảng biểu & Multi-column vỡ cấu trúc', desc: 'Parser đọc text thuần (pypdf) ghép ngang các cột của PDF 2 cột, biến bảng tài chính thành chuỗi số vô nghĩa.' },
    { icon: '🔍', title: 'Chunk nhỏ mất ngữ cảnh, chunk lớn loãng vector', desc: 'Chunk 128 tokens khớp chính xác câu hỏi nhưng thiếu ngữ cảnh xung quanh; chunk 1024 tokens lại làm mờ embedding.' },
    { icon: '🖼️', title: 'Tài liệu scan & biểu đồ bị bỏ qua', desc: 'OCR truyền thống không hiểu sơ đồ kiến trúc, biểu đồ cột hoặc chữ viết tay trong PDF scan.' },
  ],
  concepts: [
    {
      name: 'Layout-aware PDF & Table Parsing',
      icon: '📐',
      explain: 'Thay vì trích xuất raw text theo thứ tự stream, layout-aware parser (Docling, Unstructured, Marker) nhận diện bounding box: heading, paragraph, multi-column reading order, và chuyển bảng biểu thành Markdown/HTML giữ nguyên cấu trúc hàng-cột.',
      tip: 'Luôn kiểm tra reading order trên PDF 2 cột và xuất bảng ra Markdown table thay vì CSV phẳng.',
      example: '// Table preserved as Markdown:\n// | Plan | Price | SLA |\n// | Pro  | $49   | 99.9% |',
    },
    {
      name: 'Parent-Child & Hierarchical Chunking',
      icon: '🌳',
      explain: 'Index các Child Chunk nhỏ (128-256 tokens) vào Vector DB để tăng độ chính xác khi tìm kiếm, nhưng lưu kèm `parentId` trỏ tới Parent Chunk lớn hơn (1000-2000 tokens). Khi retrieve trúng Child, hệ thống trả về Parent cho LLM đọc đủ ngữ cảnh.',
      tip: 'Dùng Parent-Child khi tài liệu có cấu trúc chương/mục rõ ràng như hợp đồng, luật, tài liệu API.',
      example: 'const context = parentStore.get(matchedChild.parentId); // Search small, synthesize big',
    },
    {
      name: 'Contextual Retrieval Headers',
      icon: '🏷️',
      explain: 'Một chunk tách rời như "Doanh thu tăng 12% so với quý trước" không rõ của công ty nào, năm nào. Contextual Retrieval (Anthropic) dùng LLM hoặc rule-based để chèn 1 câu tóm tắt ngữ cảnh (Document Title + Section + Entity) vào đầu mỗi chunk trước khi embed và đánh index BM25.',
      tip: 'Kết hợp Contextual Header + Hybrid Search (Vector + BM25) giúp giảm tỷ lệ retrieval failure tới 49-67%.',
      example: '// [Context: Báo cáo Q3/2025 - Công ty ACME - Mục Tài chính]\n// Doanh thu tăng 12% so với quý trước...',
    },
    {
      name: 'Multimodal OCR vs VLM Parsing',
      icon: '👁️',
      explain: 'OCR truyền thống (Tesseract, PaddleOCR) nhanh và rẻ cho văn bản thuần, nhưng VLM (Vision-Language Model) hiểu được ngữ nghĩa của biểu đồ, sơ đồ khối, bảng gộp ô (merged cells) và có thể mô tả hình ảnh thành text để index.',
      tip: 'Dùng router: trang chỉ có text -> parser/OCR rẻ; trang có bảng phức tạp hoặc sơ đồ -> VLM.',
      example: '// Page classifier -> text-only: pdfplumber ($0) | complex-table/chart: VLM ($0.002/page)',
    },
    {
      name: 'Deduplication & Incremental Ingestion',
      icon: '♻️',
      explain: 'Khi tài liệu cập nhật, không nên re-index toàn bộ kho. Tính content hash (SHA-256) theo từng document/section để chỉ cập nhật các chunk thay đổi và xóa các chunk cũ (stale vectors) theo `docId`.',
      tip: 'Luôn gắn `docId` và `contentHash` vào metadata của mỗi vector để hỗ trợ upsert/delete sạch sẽ.',
      example: 'if (existingHash !== newHash) { await vectorDb.deleteByDocId(docId); await indexChunks(newChunks); }',
    },
  ],
  demos: [
    {
      title: 'Parent-Child Chunking & Retrieval',
      description: 'Index child chunks nhỏ để search chính xác, nhưng trả về parent chunk đầy đủ ngữ cảnh.',
      code: `const parentDoc = {
  id: 'sec-refund',
  title: 'Chính sách hoàn tiền',
  text: 'Khách hàng được hoàn tiền 100% trong 14 ngày đầu. Với gói Enterprise, cần xác nhận từ Account Manager trước khi xử lý.'
};

function createParentChild(parent, childSize = 55) {
  const children = [];
  for (let i = 0; i < parent.text.length; i += childSize) {
    children.push({
      id: \`\${parent.id}-c\${children.length + 1}\`,
      parentId: parent.id,
      text: parent.text.slice(i, i + childSize),
    });
  }
  return children;
}

const children = createParentChild(parentDoc);
const matchedChild = children.find(c => c.text.includes('Enterprise'));
console.log('Matched child:', matchedChild);
console.log('Returned parent context:', parentDoc.text);`,
    },
    {
      title: 'Contextual Header Enrichment',
      description: 'Thêm header ngữ cảnh (tên tài liệu, mục) vào đầu chunk trước khi tạo embedding.',
      code: `function enrichChunks(docMeta, sections) {
  return sections.map((sec, idx) => ({
    chunkId: \`\${docMeta.docId}-\${idx + 1}\`,
    enrichedText: \`[Tài liệu: \${docMeta.title} | Mục: \${sec.heading}]\\n\${sec.body}\`,
  }));
}

const enriched = enrichChunks(
  { docId: 'q3-report', title: 'Báo cáo Tài chính Q3/2025' },
  [{ heading: 'Biên lợi nhuận', body: 'Tăng từ 22% lên 26% nhờ tối ưu chi phí cloud.' }]
);
console.log(enriched);`,
    },
  ],
  codingChallenges: [
    {
      id: 'rag-section-chunker',
      fnName: 'chunkWithOverlap',
      title: 'Cài đặt chunkWithOverlap(text, chunkSize, overlap)',
      description: 'Viết hàm chia chuỗi `text` thành các đoạn có độ dài tối đa `chunkSize` ký tự, với `overlap` ký tự gối đầu giữa hai đoạn liên tiếp. Nếu `text` rỗng trả về mảng rỗng; đảm bảo không lặp vô tận khi `overlap >= chunkSize`.',
      starterCode: `function chunkWithOverlap(text, chunkSize, overlap) {
  // TODO: Chia text thành các chunks với độ dài tối đa chunkSize và gối đầu overlap
  return [];
}`,
      solution: `function chunkWithOverlap(text, chunkSize, overlap) {
  if (!text || chunkSize <= 0) return [];
  const step = Math.max(1, chunkSize - Math.max(0, overlap));
  const chunks = [];
  for (let i = 0; i < text.length; i += step) {
    chunks.push(text.slice(i, i + chunkSize));
    if (i + chunkSize >= text.length) break;
  }
  return chunks;
}`,
      java: {
        starterCode: `import java.util.*;

public class Solution {
    public static List<String> chunkWithOverlap(String text, int chunkSize, int overlap) {
        // TODO: Chia text thành các chunks với độ dài tối đa chunkSize và gối đầu overlap
        return new ArrayList<>();
    }
}`,
        solution: `import java.util.*;

public class Solution {
    public static List<String> chunkWithOverlap(String text, int chunkSize, int overlap) {
        List<String> chunks = new ArrayList<>();
        if (text == null || text.isEmpty() || chunkSize <= 0) return chunks;
        int step = Math.max(1, chunkSize - Math.max(0, overlap));
        for (int i = 0; i < text.length(); i += step) {
            int end = Math.min(text.length(), i + chunkSize);
            chunks.add(text.substring(i, end));
            if (end == text.length()) break;
        }
        return chunks;
    }
}`,
      },
      testCases: [
        {
          input: '["abcdefghij", 4, 1]',
          expected: '["abcd","defg","ghij"]',
          run: 'JSON.stringify(chunkWithOverlap("abcdefghij", 4, 1))',
        },
        {
          input: '["", 4, 1]',
          expected: '[]',
          run: 'JSON.stringify(chunkWithOverlap("", 4, 1))',
        },
      ],
    },
  ],
  quiz: [
    {
      question: 'Tại sao không nên dùng parser đọc raw text thuần cho PDF có bảng biểu tài chính?',
      options: [
        'Vì raw text không hỗ trợ tiếng Anh',
        'Vì dễ mất cấu trúc hàng-cột và sai thứ tự đọc (reading order) trên layout nhiều cột',
        'Vì PDF không cho phép trích xuất text',
        'Vì raw text làm tăng kích thước file PDF',
      ],
      correct: 1,
      explain: 'Layout-aware parser giữ được bounding box, thứ tự cột và cấu trúc bảng (Markdown/HTML) để LLM hiểu đúng quan hệ giữa các ô.',
    },
    {
      question: 'Mục đích chính của chiến lược Parent-Child Chunking là gì?',
      options: [
        'Giảm dung lượng ổ cứng lưu trữ file PDF gốc',
        'Tìm kiếm chính xác trên chunk nhỏ (Child) nhưng cấp ngữ cảnh đầy đủ từ chunk lớn (Parent) cho LLM',
        'Loại bỏ hoàn toàn bước tạo embedding',
        'Tự động dịch tài liệu sang nhiều ngôn ngữ',
      ],
      correct: 1,
      explain: 'Child chunk nhỏ giúp vector search khớp chính xác câu hỏi, còn Parent chunk giúp LLM có đủ ngữ cảnh để trả lời.',
    },
    {
      question: 'Contextual Retrieval cải thiện chất lượng RAG bằng cách nào?',
      options: [
        'Xóa bỏ toàn bộ metadata của tài liệu',
        'Chèn thêm phần tóm tắt ngữ cảnh (tên tài liệu, mục, thực thể) vào đầu mỗi chunk trước khi index',
        'Tăng temperature của LLM lên 1.5',
        'Chỉ dùng 1 chunk duy nhất cho toàn bộ database',
      ],
      correct: 1,
      explain: 'Thêm contextual header giúp cả Vector Search và BM25 hiểu được chunk đó thuộc tài liệu/chủ thể nào.',
    },
    {
      question: 'Khi nào nên dùng VLM (Vision-Language Model) thay cho OCR truyền thống trong pipeline parse tài liệu?',
      options: [
        'Khi tài liệu chỉ có text đơn giản để tiết kiệm chi phí',
        'Khi trang tài liệu chứa biểu đồ, sơ đồ kiến trúc hoặc bảng gộp ô phức tạp cần hiểu ngữ nghĩa trực quan',
        'Khi không có kết nối mạng và chỉ chạy trên CPU yếu',
        'Khi cần nén file PDF',
      ],
      correct: 1,
      explain: 'VLM đắt hơn OCR thuần nhưng vượt trội khi cần đọc và mô tả biểu đồ, sơ đồ hoặc bảng phức tạp.',
    },
  ],
};
