export default {
  slug: 'reasoning-models-prompt-caching',
  order: 12,
  title: 'Reasoning Models & Prompt Caching',
  emoji: '⚡',
  description: 'Tối ưu chi phí và độ trễ LLM: Test-Time Compute, KV Cache & Prefix Prompt Caching (tiết kiệm 50-90%), bố cục prompt thân thiện cache, Constrained Decoding, Speculative Decoding và Batch API.',
  project: 'Tối ưu hóa hệ thống suy luận AI giảm 70% chi phí token và cải thiện TTFT cho ứng dụng RAG/Agent',
  problems: [
    'Gửi lặp lại system prompt và tài liệu tham khảo dài hàng nghìn token khiến chi phí API tăng vọt và TTFT chậm.',
    'Model suy luận (reasoning) tốn quá nhiều thời gian và token cho các tác vụ phân loại đơn giản.',
    'Output JSON từ LLM thỉnh thoảng sai schema gây lỗi parse ở tầng backend.'
  ],
  concepts: [
    {
      name: 'Test-Time Compute & Reasoning Models',
      icon: '🧩',
      explain: 'Reasoning models (như o1/o3, Claude Thinking, DeepSeek-R1) dành thêm compute lúc suy luận để tạo chuỗi suy nghĩ (chain-of-thought) kiểm chứng giả thuyết trước khi trả lời.',
      tip: 'Chỉ định tuyến các bài toán khó (lập kế hoạch, debug phức tạp, toán học) sang reasoning model; tác vụ đơn giản dùng model nhanh.',
      example: 'Router phân loại: câu hỏi FAQ -> model nhỏ; phân tích kiến trúc -> reasoning model với reasoning_effort: medium.'
    },
    {
      name: 'KV Cache & Prefix Prompt Caching',
      icon: '💾',
      explain: 'Transformer lưu trạng thái Key-Value của các token tiền tố đã tính toán. Prefix Prompt Caching tái sử dụng KV Cache này giữa các request có chung phần đầu, giúp giảm 50-90% chi phí input token và giảm mạnh TTFT.',
      tip: 'Phần tiền tố trùng khớp phải giống hệt nhau từng byte (exact prefix match) và đạt ngưỡng tối thiểu của provider (thường >= 1024 tokens).',
      example: 'Đặt System Prompt + Tool Definitions + Tài liệu tĩnh ở đầu; đặt câu hỏi user ở cuối.'
    },
    {
      name: 'Cache-Friendly Prompt Layout',
      icon: '📐',
      explain: 'Thứ tự sắp xếp prompt quyết định tỷ lệ cache hit: [Static System Prompt] -> [Tools/Schema] -> [Static Context/Docs] -> [Dynamic User Input + Timestamp].',
      tip: 'Không chèn timestamp, requestId hay biến thay đổi ngẫu nhiên vào đầu system prompt vì sẽ làm hỏng toàn bộ prefix cache.',
      example: 'Chuyển "Current time: 12:01" từ dòng 1 của system prompt xuống ngay trước tin nhắn cuối của user.'
    },
    {
      name: 'Constrained Decoding & Structured JSON',
      icon: '🧱',
      explain: 'Constrained Decoding dùng Finite State Machine (FSM) hoặc grammar mask để ép xác suất của các token không hợp lệ về 0 tại mỗi bước sinh token, đảm bảo 100% output tuân thủ JSON Schema.',
      tip: 'Luôn dùng Structured Outputs / response_format với strict: true thay vì chỉ dặn "hãy trả về JSON" trong prompt.',
      example: 'Schema bắt buộc { "intent": "refund" | "support", "confidence": number } không bao giờ sinh thiếu dấu ngoặc.'
    },
    {
      name: 'Speculative Decoding & Batch API',
      icon: '🚀',
      explain: 'Speculative Decoding dùng một model nhỏ (draft model) sinh nhanh nhiều token ứng viên, sau đó model lớn kiểm chứng song song trong 1 forward pass. Batch API gom các tác vụ không cần realtime để chạy nền với giá rẻ hơn 50%.',
      tip: 'Dùng Batch API cho đánh giá eval, tóm tắt dữ liệu ban đêm, hoặc gắn nhãn dataset lớn.',
      example: 'Chạy 10.000 job phân tích sentiment qua Batch API trong 24h để tiết kiệm một nửa ngân sách.'
    },
    {
      name: 'Token Cost & TTFT Telemetry',
      icon: '📊',
      explain: 'Theo dõi sát TTFT (Time To First Token), TPOT (Time Per Output Token), cache_read_tokens, cache_creation_tokens và reasoning_tokens để phát hiện nút thắt chi phí.',
      tip: 'Tính Cache Hit Rate = cache_read_tokens / (input_tokens + cache_read_tokens) trên dashboard observability.',
      example: 'Cảnh báo khi Cache Hit Rate tụt xuống dưới 60% sau một đợt deploy sửa system prompt.'
    }
  ],
  demos: [
    {
      title: 'Java: Bộ tính chi phí Prompt Caching & Cache Hit Rate',
      language: 'java',
      code: `public class PromptCacheTelemetry {
    record Usage(int uncachedInput, int cacheRead, int outputTokens) {}

    static double calculateCost(Usage u, double inputPer1M, double outputPer1M) {
        double cachedPrice = inputPer1M * 0.1; // 90% discount on cache read
        return (u.uncachedInput() * inputPer1M
              + u.cacheRead() * cachedPrice
              + u.outputTokens() * outputPer1M) / 1_000_000.0;
    }

    public static void main(String[] args) {
        var usage = new Usage(500, 9500, 400);
        double cost = calculateCost(usage, 3.0, 15.0);
        double hitRate = (double) usage.cacheRead() / (usage.uncachedInput() + usage.cacheRead());
        System.out.printf("Cost: $%.6f | Cache Hit Rate: %.1f%%%n", cost, hitRate * 100);
    }
}`
    },
    {
      title: 'JavaScript: So sánh chi phí có và không có Prompt Caching',
      language: 'javascript',
      code: `function estimateCacheSavings(totalInput, cacheRead, outputTokens, inputPricePer1M, outputPricePer1M) {
  const uncachedInput = totalInput - cacheRead;
  const cachedPricePer1M = inputPricePer1M * 0.1;
  const costWithCache =
    (uncachedInput * inputPricePer1M + cacheRead * cachedPricePer1M + outputTokens * outputPricePer1M) / 1e6;
  const costWithoutCache = (totalInput * inputPricePer1M + outputTokens * outputPricePer1M) / 1e6;
  const savedPct = ((costWithoutCache - costWithCache) / costWithoutCache) * 100;
  return {
    costWithCache: Number(costWithCache.toFixed(6)),
    costWithoutCache: Number(costWithoutCache.toFixed(6)),
    savedPct: Number(savedPct.toFixed(2))
  };
}

console.log(estimateCacheSavings(10000, 9000, 500, 3.0, 15.0));`
    }
  ],
  codingChallenges: [
    {
      id: 'prompt-cache-cost-calc',
      title: 'Tính chi phí và tỷ lệ tiết kiệm Prompt Caching',
      difficulty: 'Easy',
      description: 'Viết hàm calcCacheSavings(totalInput, cacheRead, outputTokens, inputPricePer1M, outputPricePer1M) với giả định token đọc từ cache (cacheRead) chỉ tính 10% giá inputPricePer1M. Trả về object { costWithCache, costWithoutCache, savedPct } làm tròn 4 chữ số thập phân (hoặc 2 chữ số cho savedPct).',
      javascript: {
        starterCode: `function calcCacheSavings(totalInput, cacheRead, outputTokens, inputPricePer1M, outputPricePer1M) {
  // Tính costWithCache, costWithoutCache và savedPct
  return { costWithCache: 0, costWithoutCache: 0, savedPct: 0 };
}`,
        solution: `function calcCacheSavings(totalInput, cacheRead, outputTokens, inputPricePer1M, outputPricePer1M) {
  const uncachedInput = totalInput - cacheRead;
  const costWithCache =
    (uncachedInput * inputPricePer1M + cacheRead * inputPricePer1M * 0.1 + outputTokens * outputPricePer1M) / 1e6;
  const costWithoutCache = (totalInput * inputPricePer1M + outputTokens * outputPricePer1M) / 1e6;
  const savedPct = costWithoutCache === 0 ? 0 : ((costWithoutCache - costWithCache) / costWithoutCache) * 100;
  return {
    costWithCache: Number(costWithCache.toFixed(4)),
    costWithoutCache: Number(costWithoutCache.toFixed(4)),
    savedPct: Number(savedPct.toFixed(2))
  };
}`,
        testCases: [
          {
            input: [10000, 9000, 0, 10.0, 30.0],
            expected: { costWithCache: 0.019, costWithoutCache: 0.1, savedPct: 81 }
          },
          {
            input: [1000, 0, 1000, 3.0, 15.0],
            expected: { costWithCache: 0.018, costWithoutCache: 0.018, savedPct: 0 }
          }
        ]
      },
      java: {
        starterCode: `public class Solution {
    public record CostReport(double costWithCache, double costWithoutCache, double savedPct) {}

    public static CostReport calcCacheSavings(int totalInput, int cacheRead, int outputTokens,
                                            double inputPricePer1M, double outputPricePer1M) {
        // Tính chi phí có cache (cacheRead = 10% giá input) và không cache
        return new CostReport(0, 0, 0);
    }
}`,
        solution: `public class Solution {
    public record CostReport(double costWithCache, double costWithoutCache, double savedPct) {}

    public static CostReport calcCacheSavings(int totalInput, int cacheRead, int outputTokens,
                                            double inputPricePer1M, double outputPricePer1M) {
        int uncachedInput = totalInput - cacheRead;
        double costWithCache = (uncachedInput * inputPricePer1M
            + cacheRead * inputPricePer1M * 0.1
            + outputTokens * outputPricePer1M) / 1_000_000.0;
        double costWithoutCache = (totalInput * inputPricePer1M
            + outputTokens * outputPricePer1M) / 1_000_000.0;
        double savedPct = costWithoutCache == 0 ? 0.0
            : ((costWithoutCache - costWithCache) / costWithoutCache) * 100.0;
        return new CostReport(costWithCache, costWithoutCache, savedPct);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'uncachedInput', label: 'Tách phần input chưa cache' },
            { pattern: 'costWithCache', label: 'Tính chi phí có prompt caching' },
            { pattern: 'costWithoutCache', label: 'Tính chi phí không cache để đối chiếu' },
            { pattern: 'savedPct', label: 'Tính phần trăm tiết kiệm' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class SolutionTest {
    @Test
    void testCacheSavings() {
        var r = Solution.calcCacheSavings(10000, 9000, 0, 10.0, 30.0);
        assertEquals(0.019, r.costWithCache(), 1e-6);
        assertEquals(0.100, r.costWithoutCache(), 1e-6);
        assertEquals(81.0, r.savedPct(), 1e-2);
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'tip',
      icon: '💡',
      title: 'Đặt nội dung tĩnh lên đầu, nội dung động xuống cuối',
      body: 'Chỉ một ký tự thay đổi ở đầu prompt (như timestamp hoặc UUID) sẽ làm vô hiệu hóa toàn bộ Prefix Cache phía sau.'
    },
    {
      type: 'info',
      icon: 'ℹ️',
      title: 'Constrained Decoding không làm tăng độ thông minh',
      body: 'Ép JSON Schema đảm bảo đúng cấu trúc dữ liệu, nhưng nếu model suy luận sai thì nội dung bên trong vẫn sai. Với tác vụ phức tạp, hãy cho model suy nghĩ trước khi điền JSON.'
    }
  ],
  quiz: [
    {
      q: 'Yếu tố nào khiến Prefix Prompt Caching bị miss (không tái sử dụng được)?',
      options: [
        'Đặt biến timestamp động ở ngay đầu System Prompt',
        'Đặt câu hỏi của user ở cuối cùng của mảng messages',
        'System prompt dài hơn 2048 tokens',
        'Dùng cùng một bộ tool definitions cho mọi request'
      ],
      answer: 0,
      explain: 'Prefix Caching yêu cầu phần đầu (prefix) giống hệt nhau từng byte; nội dung động ở đầu sẽ phá vỡ cache.'
    },
    {
      q: 'Constrained Decoding đảm bảo điều gì?',
      options: [
        'Giảm 90% giá tiền API',
        'Output 100% tuân thủ JSON Schema / Grammar đã định nghĩa',
        'Model không bao giờ bịa thông tin (hallucination)',
        'Tăng context window lên 1 triệu tokens'
      ],
      answer: 1,
      explain: 'Constrained Decoding khóa các token vi phạm schema tại bước lấy mẫu, đảm bảo đúng định dạng cấu trúc.'
    },
    {
      q: 'Speculative Decoding tăng tốc độ sinh token bằng cách nào?',
      options: [
        'Xóa bớt các layer của model lớn',
        'Dùng model nhỏ sinh nháp nhiều token rồi model lớn kiểm chứng song song',
        'Chạy trên CPU thay vì GPU',
        'Giảm độ dài output xuống còn 10 từ'
      ],
      answer: 1,
      explain: 'Model nhỏ (draft) đề xuất chuỗi token nhanh, model lớn kiểm tra tất cả trong 1 lần forward pass.'
    },
    {
      q: 'Khi nào nên dùng Batch API thay vì gọi API đồng bộ thông thường?',
      options: [
        'Chatbot hỗ trợ khách hàng cần phản hồi dưới 1 giây',
        'Xử lý hàng loạt dữ liệu nền (evals, gắn nhãn, tóm tắt) không cần realtime',
        'Autocomplete khi người dùng đang gõ phím',
        'Streaming giọng nói trực tiếp'
      ],
      answer: 1,
      explain: 'Batch API thường giảm 50% chi phí nhưng có độ trễ hoàn thành tính bằng giờ, phù hợp cho tác vụ bất đồng bộ.'
    },
    {
      q: 'Chỉ số TTFT (Time To First Token) đo lường điều gì?',
      options: [
        'Tổng thời gian hoàn thành toàn bộ câu trả lời',
        'Thời gian từ lúc gửi request đến khi nhận được token đầu tiên',
        'Số token đọc được từ KV Cache',
        'Số tiền phải trả cho 1 triệu token'
      ],
      answer: 1,
      explain: 'TTFT phản ánh độ trễ cảm nhận ban đầu của người dùng, được cải thiện mạnh nhờ Prompt Caching.'
    }
  ]
};
