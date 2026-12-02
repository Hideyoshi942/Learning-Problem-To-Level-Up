export default {
  slug: 'agent-memory-graphrag',
  order: 11,
  title: 'Agent Memory & GraphRAG',
  emoji: '🧠',
  description: 'Thiết kế hệ thống bộ nhớ cho AI Agent: Working vs Long-Term Memory, Episodic/Semantic/Procedural, Session Compaction, Multi-Factor Retrieval, GraphRAG và chống Memory Poisoning.',
  project: 'Xây dựng bộ nhớ dài hạn đa tầng và Knowledge Graph cho AI Agent hỗ trợ khách hàng doanh nghiệp',
  problems: [
    'Agent quên ngữ cảnh quan trọng khi hội thoại vượt quá context window hoặc sang session mới.',
    'Vector search thuần túy bỏ sót các quan hệ đa bước (multi-hop) giữa thực thể trong tài liệu.',
    'Bộ nhớ bị nhiễm độc (Memory Poisoning) hoặc rò rỉ dữ liệu giữa các tenant khác nhau.'
  ],
  concepts: [
    {
      name: 'Working vs Long-Term Memory',
      icon: '⚡',
      explain: 'Working Memory là ngữ cảnh tức thời nằm trong context window (system prompt, lịch sử hội thoại gần nhất, scratchpad). Long-Term Memory lưu trữ bền vững ngoài context window (Vector DB, SQL, Graph DB) để truy xuất lại qua nhiều session.',
      tip: 'Chỉ nạp vào Working Memory những thông tin thực sự cần cho bước suy luận hiện tại để giảm chi phí token và nhiễu.',
      example: 'Working Memory giữ 10 tin nhắn gần nhất; Long-Term Memory lưu hồ sơ sở thích người dùng từ 6 tháng trước.'
    },
    {
      name: 'Episodic, Semantic & Procedural Memory',
      icon: '🗂️',
      explain: 'Episodic lưu ký ức sự kiện theo thời gian ("hôm qua user báo lỗi thanh toán"); Semantic lưu tri thức sự thật ("user dùng gói Enterprise"); Procedural lưu quy trình/kỹ năng ("cách xử lý hoàn tiền bước 1-2-3").',
      tip: 'Tách riêng 3 loại bộ nhớ giúp tối ưu chiến lược lưu trữ và cập nhật: Semantic cần ghi đè khi sự thật đổi, Episodic chỉ append.',
      example: 'Khi user đổi địa chỉ email, cập nhật Semantic Memory nhưng vẫn giữ log giao dịch cũ ở Episodic Memory.'
    },
    {
      name: 'Session Compaction & Summarization',
      icon: '🗜️',
      explain: 'Khi hội thoại dài dần, Session Compaction nén các lượt trao đổi cũ thành bản tóm tắt có cấu trúc (quyết định đã chốt, trạng thái hiện tại, việc cần làm) thay vì cắt bỏ thô bạo.',
      tip: 'Luôn giữ nguyên các định danh quan trọng (orderId, errorCode, userId) trong bản tóm tắt để tránh mất thông tin tra cứu.',
      example: 'Sau 20 lượt chat, nén 15 lượt đầu thành 1 block JSON tóm tắt và giữ nguyên 5 lượt gần nhất.'
    },
    {
      name: 'Multi-Factor Memory Retrieval',
      icon: '🎯',
      explain: 'Thay vì chỉ xếp hạng theo cosine similarity, bộ truy xuất kết hợp 3 yếu tố: Recency (độ mới theo exponential decay), Importance (mức độ quan trọng do LLM chấm), và Relevance (độ liên quan ngữ nghĩa).',
      tip: 'Chuẩn hóa từng thành phần về thang [0, 1] trước khi cộng trọng số để tránh một yếu tố lấn át hoàn toàn.',
      example: 'score = 0.25 * recency + 0.25 * importance + 0.50 * relevance.'
    },
    {
      name: 'GraphRAG & Knowledge Graphs',
      icon: '🕸️',
      explain: 'GraphRAG trích xuất thực thể (Entity) và quan hệ (Edge) thành đồ thị tri thức, kết hợp phân cụm cộng đồng (community summary) để trả lời các câu hỏi tổng hợp toàn cục hoặc suy luận đa bước.',
      tip: 'Dùng GraphRAG khi câu hỏi cần nối nhiều tài liệu rời rạc (ví dụ: "Ai quản lý dự án sử dụng thư viện X bị lỗ hổng Y?").',
      example: 'Truy vấn 2-hop: Service A -> depends_on -> Library X -> has_cve -> CVE-2025-1234.'
    },
    {
      name: 'Memory Poisoning & Tenant Scoping',
      icon: '🛡️',
      explain: 'Kẻ tấn công có thể chèn chỉ thị độc hại vào nội dung được lưu vào Long-Term Memory để kích hoạt ở session sau. Mọi truy vấn bộ nhớ bắt buộc phải lọc cứng theo tenantId/userId ở tầng DB.',
      tip: 'Không bao giờ tin tưởng metadata lọc tenant từ prompt của LLM; luôn inject tenantId từ phiên xác thực server.',
      example: 'SELECT * FROM memories WHERE tenant_id = ? AND user_id = ? ORDER BY score DESC LIMIT 5;'
    }
  ],
  demos: [
    {
      title: 'Java: Multi-Factor Memory Scorer với Tenant Isolation',
      language: 'java',
      code: `import java.util.*;

public class MemoryRankerDemo {
    record MemoryItem(String id, String tenantId, String text, double ageHours, double importance, double relevance) {}

    static List<MemoryItem> rankMemories(List<MemoryItem> items, String activeTenant, int topK) {
        double lambda = 0.05; // decay rate per hour
        return items.stream()
            .filter(m -> m.tenantId().equals(activeTenant))
            .sorted((a, b) -> Double.compare(score(b, lambda), score(a, lambda)))
            .limit(topK)
            .toList();
    }

    static double score(MemoryItem m, double lambda) {
        double recency = Math.exp(-lambda * m.ageHours());
        return 0.25 * recency + 0.25 * m.importance() + 0.50 * m.relevance();
    }

    public static void main(String[] args) {
        var memories = List.of(
            new MemoryItem("m1", "tenant-a", "User prefers concise Vietnamese", 2.0, 0.9, 0.85),
            new MemoryItem("m2", "tenant-b", "Secret key rotated", 1.0, 1.0, 0.99),
            new MemoryItem("m3", "tenant-a", "Old billing issue resolved", 48.0, 0.6, 0.80)
        );
        rankMemories(memories, "tenant-a", 2)
            .forEach(m -> System.out.println(m.id() + ": " + m.text()));
    }
}`
    },
    {
      title: 'JavaScript: Multi-Factor Memory Ranker & Compaction',
      language: 'javascript',
      code: `function rankMemories(memories, tenantId, topK = 3) {
  const decayRate = 0.05;
  return memories
    .filter((m) => m.tenantId === tenantId)
    .map((m) => {
      const recency = Math.exp(-decayRate * m.ageHours);
      const score = 0.25 * recency + 0.25 * m.importance + 0.5 * m.relevance;
      return { ...m, score: Number(score.toFixed(4)) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

const sample = [
  { id: 'm1', tenantId: 'acme', text: 'Prefer JSON output', ageHours: 1, importance: 0.9, relevance: 0.8 },
  { id: 'm2', tenantId: 'other', text: 'Cross-tenant leak', ageHours: 0.1, importance: 1.0, relevance: 1.0 },
  { id: 'm3', tenantId: 'acme', text: 'Past ticket #402', ageHours: 36, importance: 0.7, relevance: 0.85 }
];

console.log(rankMemories(sample, 'acme', 2));`
    }
  ],
  codingChallenges: [
    {
      id: 'agent-memory-ranker',
      title: 'Bộ xếp hạng bộ nhớ Agent đa yếu tố (Tenant-Scoped)',
      difficulty: 'Medium',
      description: 'Viết hàm rankMemories(memories, tenantId, topK) lọc đúng các ký ức thuộc tenantId, tính điểm theo công thức: 0.25 * exp(-0.05 * ageHours) + 0.25 * importance + 0.50 * relevance, sắp xếp giảm dần theo điểm và trả về mảng id của topK phần tử.',
      javascript: {
        starterCode: `function rankMemories(memories, tenantId, topK) {
  // Lọc theo tenantId, tính score, sort giảm dần và trả về mảng id (tối đa topK)
  return [];
}`,
        solution: `function rankMemories(memories, tenantId, topK) {
  return memories
    .filter((m) => m.tenantId === tenantId)
    .map((m) => ({
      id: m.id,
      score: 0.25 * Math.exp(-0.05 * m.ageHours) + 0.25 * m.importance + 0.5 * m.relevance
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map((m) => m.id);
}`,
        testCases: [
          {
            input: [
              [
                { id: 'm1', tenantId: 't1', ageHours: 0, importance: 0.8, relevance: 0.9 },
                { id: 'm2', tenantId: 't2', ageHours: 0, importance: 1.0, relevance: 1.0 },
                { id: 'm3', tenantId: 't1', ageHours: 50, importance: 0.5, relevance: 0.6 }
              ],
              't1',
              2
            ],
            expected: ['m1', 'm3']
          },
          {
            input: [
              [
                { id: 'a', tenantId: 't1', ageHours: 100, importance: 0.2, relevance: 0.3 },
                { id: 'b', tenantId: 't1', ageHours: 1, importance: 0.9, relevance: 0.9 }
              ],
              't1',
              1
            ],
            expected: ['b']
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class Solution {
    public record Memory(String id, String tenantId, double ageHours, double importance, double relevance) {}

    public static List<String> rankMemories(List<Memory> memories, String tenantId, int topK) {
        // Lọc theo tenantId, tính score, sort giảm dần và trả về danh sách id
        return List.of();
    }
}`,
        solution: `import java.util.*;

public class Solution {
    public record Memory(String id, String tenantId, double ageHours, double importance, double relevance) {}

    public static List<String> rankMemories(List<Memory> memories, String tenantId, int topK) {
        return memories.stream()
            .filter(m -> m.tenantId().equals(tenantId))
            .sorted((a, b) -> Double.compare(score(b), score(a)))
            .limit(topK)
            .map(Memory::id)
            .toList();
    }

    private static double score(Memory m) {
        double recency = Math.exp(-0.05 * m.ageHours());
        return 0.25 * recency + 0.25 * m.importance() + 0.50 * m.relevance();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'filter', label: 'Lọc theo tenantId' },
            { pattern: 'Math.exp', label: 'Tính recency decay bằng Math.exp' },
            { pattern: 'sorted', label: 'Sắp xếp giảm dần theo điểm' },
            { pattern: 'limit', label: 'Giới hạn topK phần tử' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class SolutionTest {
    @Test
    void testTenantIsolationAndRanking() {
        var list = List.of(
            new Solution.Memory("m1", "t1", 0, 0.8, 0.9),
            new Solution.Memory("m2", "t2", 0, 1.0, 1.0),
            new Solution.Memory("m3", "t1", 50, 0.5, 0.6)
        );
        assertEquals(List.of("m1", "m3"), Solution.rankMemories(list, "t1", 2));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tuyệt đối không tin cậy tenantId do LLM trích xuất',
      body: 'Prompt injection có thể lừa LLM sinh ra tenantId của khách hàng khác. Luôn truyền tenantId từ session/JWT đã xác thực ở tầng backend vào bộ lọc cơ sở dữ liệu.'
    },
    {
      type: 'tip',
      icon: '💡',
      title: 'Kết hợp Hybrid Search + GraphRAG',
      body: 'Dùng Vector + BM25 cho tìm kiếm ngữ nghĩa nhanh, và chỉ kích hoạt GraphRAG traversal khi câu hỏi chứa nhiều thực thể hoặc yêu cầu tổng hợp đa tài liệu.'
    }
  ],
  quiz: [
    {
      q: 'Loại bộ nhớ nào phù hợp nhất để lưu quy trình xử lý hoàn tiền gồm các bước cố định?',
      options: ['Episodic Memory', 'Semantic Memory', 'Procedural Memory', 'Working Memory'],
      answer: 2,
      explain: 'Procedural Memory lưu trữ kỹ năng, quy trình và chuỗi hành động (how-to) mà Agent tái sử dụng.'
    },
    {
      q: 'Mục đích chính của Session Compaction là gì?',
      options: [
        'Xóa toàn bộ lịch sử để tiết kiệm RAM',
        'Nén lịch sử hội thoại cũ thành bản tóm tắt có cấu trúc để không vượt context window',
        'Mã hóa dữ liệu người dùng trước khi lưu DB',
        'Tăng tốc độ GPU khi suy luận'
      ],
      answer: 1,
      explain: 'Session Compaction giữ lại quyết định, thực thể và trạng thái quan trọng trong khi giảm số lượng token.'
    },
    {
      q: 'Trong công thức Multi-Factor Memory Retrieval, hàm exp(-lambda * ageHours) đại diện cho yếu tố nào?',
      options: ['Relevance', 'Importance', 'Recency', 'Tenant Scope'],
      answer: 2,
      explain: 'Hàm suy giảm theo thời gian (exponential decay) mô hình hóa Recency: ký ức càng mới điểm càng cao.'
    },
    {
      q: 'Khi nào GraphRAG vượt trội hơn RAG vector thuần túy?',
      options: [
        'Khi chỉ cần tìm 1 đoạn văn bản khớp từ khóa chính xác',
        'Khi cần suy luận đa bước (multi-hop) qua nhiều thực thể liên kết',
        'Khi dữ liệu chỉ có 10 câu ngắn',
        'Khi muốn bỏ qua bước embedding'
      ],
      answer: 1,
      explain: 'GraphRAG mô hình hóa thực thể và cạnh quan hệ, giúp truy vết các liên kết gián tiếp qua nhiều tài liệu.'
    },
    {
      q: 'Cách phòng chống rò rỉ bộ nhớ giữa các khách hàng (cross-tenant leak) hiệu quả nhất là gì?',
      options: [
        'Nhắc LLM trong system prompt không được đọc dữ liệu của người khác',
        'Lọc cứng tenantId từ JWT/session ở tầng truy vấn DB/Vector Store',
        'Dùng model lớn hơn',
        'Tăng temperature lên 0.9'
      ],
      answer: 1,
      explain: 'Bảo mật phải được thực thi ở tầng dữ liệu (hard filter theo tenantId đã xác thực), không dựa vào lời nhắc prompt.'
    }
  ]
};
