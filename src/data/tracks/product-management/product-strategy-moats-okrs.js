export default {
  slug: 'product-strategy-moats-okrs',
  order: 11,
  title: 'Product Strategy, Competitive Moats & OKRs',
  emoji: '♟️',
  description:
    'Xây dựng chiến lược sản phẩm bài bản: liên kết Vision → Strategy → Roadmap, Rumelt Strategy Kernel, 7 Powers / Moats, Outcome-Driven OKRs, ma trận Build vs Buy vs Partner và phân bổ 70-20-10.',
  project: {
    title: 'Xây dựng Product Strategy & Outcome OKRs cho quý tới',
    description:
      'Áp dụng Rumelt Strategy Kernel để chẩn đoán vấn đề cốt lõi, chọn đòn bẩy lợi thế cạnh tranh (Moat) và viết bộ OKR gắn với chỉ số tác động thực tế.'
  },
  problems: [
    'Roadmap chỉ là danh sách tính năng chắp vá theo yêu cầu của khách hàng lớn nhất hoặc sếp, thiếu định hướng chiến lược.',
    'OKRs biến thành danh sách việc cần làm (Output-based như "Ship tính năng X") thay vì kết quả kinh doanh/người dùng (Outcome-based).',
    'Team dành 100% nguồn lực để vá lỗi và làm tính năng ngắn hạn, không có ngân sách cho đổi mới dài hạn (Horizon 2/3).'
  ],
  concepts: [
    {
      name: 'Vision → Strategy → Roadmap Hierarchy',
      icon: '🏔️',
      explain:
        'Vision là bức tranh dài hạn (3–5 năm) về thế giới mà sản phẩm muốn tạo ra. Strategy là tập hợp các lựa chọn đánh đổi (chọn làm gì và KHÔNG làm gì) để đạt Vision. Roadmap là kế hoạch thực thi theo thời gian để hiện thực hóa Strategy.',
      tip: 'Nếu chiến lược của bạn không buộc bạn phải nói "KHÔNG" với một số cơ hội hấp dẫn, đó chưa phải là chiến lược.',
      example:
        'Vision: Mọi SME tự động hóa kế toán. Strategy: Tập trung vào chuỗi F&B trước, bỏ qua bán lẻ. Roadmap Q1: Tích hợp máy POS phổ biến nhất.'
    },
    {
      name: 'Rumelt’s Strategy Kernel',
      icon: '🧠',
      explain:
        'Cấu trúc chiến lược sắc bén gồm 3 phần: (1) Diagnosis (Chẩn đoán đúng bản chất thách thức cốt lõi), (2) Guiding Policy (Chính sách dẫn dắt tổng thể để vượt qua thách thức), (3) Coherent Actions (Chuỗi hành động nhất quán, bổ trợ lẫn nhau).',
      tip: 'Phần lớn chiến lược thất bại vì chẩn đoán sai vấn đề hoặc chỉ liệt kê mục tiêu tham vọng (fluff) mà thiếu Guiding Policy.',
      example:
        'Diagnosis: Churn cao do onboarding mất 2 tuần → Guiding Policy: Self-serve onboarding dưới 15 phút → Actions: Template sẵn + Import tự động.'
    },
    {
      name: '7 Powers / Competitive Moats',
      icon: '🏰',
      explain:
        'Lợi thế cạnh tranh bền vững giúp sản phẩm không dễ bị đối thủ sao chép: Network Effects (càng đông càng giá trị), Switching Costs (chi phí chuyển đổi cao), Proprietary Data/Scale Economies, Brand, Counter-Positioning (mô hình mới khiến đối thủ cũ khó bắt chước).',
      tip: 'Tính năng (feature) rất dễ bị sao chép trong vài tuần; chỉ có hệ sinh thái, dữ liệu độc quyền và chi phí chuyển đổi mới tạo ra hào kinh tế (moat).',
      example:
        'Figma tạo Network Effects trong nội bộ doanh nghiệp: một designer dùng kéo theo PM, Dev và Copywriter cùng vào comment.'
    },
    {
      name: 'Outcome-Driven OKRs',
      icon: '🎯',
      explain:
        'Objective là mục tiêu truyền cảm hứng, định tính. Key Results (KR) phải đo lường được sự thay đổi hành vi người dùng hoặc chỉ số kinh doanh (Outcome), không phải việc hoàn thành dự án (Output).',
      tip: 'Kiểm tra mỗi KR bằng câu hỏi: "Nếu ta làm xong việc này mà chỉ số người dùng không đổi, liệu có tính là thành công không?" Nếu không, hãy viết lại KR.',
      example:
        'Xấu: "Ra mắt tính năng gợi ý AI". Tốt: "Tăng tỷ lệ hoàn tất thanh toán từ 62% lên 72% nhờ gợi ý giỏ hàng."'
    },
    {
      name: 'Build vs Buy vs Partner Matrix',
      icon: '🧩',
      explain:
        'Khung quyết định nguồn lực: Tự xây (Build) khi đó là Core Differentiator tạo lợi thế cạnh tranh; Mua (Buy) khi là bài toán phổ thông (Auth, Billing, Analytics); Hợp tác (Partner) khi cần mở rộng hệ sinh thái hoặc thâm nhập thị trường mới nhanh chóng.',
      tip: 'Đừng để kỹ sư tốn 3 tháng tự xây hệ thống gửi email hay phân quyền khi có thể mua giải pháp chuẩn trong 2 ngày.',
      example:
        'Build: Thuật toán chấm điểm tín dụng AI. Buy: Stripe cho thanh toán, Auth0 cho đăng nhập. Partner: Liên kết ngân hàng giải ngân.'
    },
    {
      name: '70-20-10 Portfolio Allocation',
      icon: '⚖️',
      explain:
        'Nguyên tắc phân bổ nguồn lực kỹ thuật/sản phẩm: 70% cho Core Business (tối ưu sản phẩm hiện tại), 20% cho Adjacent Opportunities (mở rộng sang phân khúc/tính năng kế cận), và 10% cho Transformational Bets (thử nghiệm đột phá cho tương lai).',
      tip: 'Nếu 100% nguồn lực dồn vào 70% Core, sản phẩm sẽ sớm chạm trần tăng trưởng và dễ bị đối thủ mới vượt mặt.',
      example:
        '70% cải thiện tốc độ và giữ chân người dùng app hiện tại; 20% phát triển gói B2B cho doanh nghiệp; 10% thử nghiệm AI Agent tự động.'
    }
  ],
  demos: [
    {
      title: 'OKR Progress & Confidence Evaluator (Java)',
      language: 'java',
      code: `import java.util.List;

public class OkrDemo {
    record KeyResult(String title, double start, double current, double target) {
        double progress() {
            if (target == start) return 1.0;
            double raw = (current - start) / (target - start);
            return Math.max(0.0, Math.min(1.0, raw));
        }
    }

    public static void main(String[] args) {
        List<KeyResult> krs = List.of(
            new KeyResult("Activation rate 40% -> 55%", 40, 50, 55),
            new KeyResult("Weekly retention 60% -> 75%", 60, 65, 75)
        );
        double avg = krs.stream().mapToDouble(KeyResult::progress).average().orElse(0.0);
        System.out.printf("Objective Progress: %.1f%%%n", avg * 100);
    }
}`
    },
    {
      title: 'Đánh giá tiến độ OKR & Phân loại trạng thái (JavaScript)',
      language: 'javascript',
      code: `function evaluateOkr(keyResults) {
  const scores = keyResults.map((kr) => {
    const ratio = (kr.current - kr.start) / (kr.target - kr.start);
    return Math.max(0, Math.min(1, ratio));
  });
  const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
  const pct = Math.round(avg * 1000) / 10;
  const status = pct >= 70 ? 'ON_TRACK' : pct >= 40 ? 'AT_RISK' : 'OFF_TRACK';
  return { progressPct: pct, status };
}

console.log(evaluateOkr([
  { start: 40, current: 52, target: 55 },
  { start: 60, current: 66, target: 75 }
]));`
    }
  ],
  codingChallenges: [
    {
      id: 'okr-progress-rollup',
      title: 'Tính toán tiến độ OKR Roll-up (Outcome-Driven)',
      description:
        'Cho danh sách Key Results (có thể tăng hoặc giảm, ví dụ giảm Churn từ 8% xuống 4%), tính % hoàn thành từng KR (giới hạn 0..100%), trung bình cộng cho Objective và xếp loại ON_TRACK (>=70%), AT_RISK (>=40%), OFF_TRACK (<40%).',
      javascript: {
        starterCode: `function rollupObjective(keyResults) {
  // mỗi kr: { start, current, target } (target có thể < start nếu là giảm chỉ số xấu)
  // Trả về: { progressPct, status: 'ON_TRACK'|'AT_RISK'|'OFF_TRACK' }
  
}`,
        solution: `function rollupObjective(keyResults) {
  if (!keyResults.length) return { progressPct: 0, status: 'OFF_TRACK' };
  let sum = 0;
  for (const kr of keyResults) {
    if (kr.target === kr.start) {
      sum += 1;
      continue;
    }
    const ratio = (kr.current - kr.start) / (kr.target - kr.start);
    sum += Math.max(0, Math.min(1, ratio));
  }
  const progressPct = Math.round((sum / keyResults.length) * 1000) / 10;
  const status = progressPct >= 70 ? 'ON_TRACK' : progressPct >= 40 ? 'AT_RISK' : 'OFF_TRACK';
  return { progressPct, status };
}`,
        testCases: [
          {
            input: [
              [
                { start: 40, current: 52, target: 55 },
                { start: 8, current: 5, target: 4 }
              ]
            ],
            expected: { progressPct: 77.5, status: 'ON_TRACK' }
          },
          {
            input: [[{ start: 10, current: 11, target: 20 }]],
            expected: { progressPct: 10, status: 'OFF_TRACK' }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class OkrRollup {
    public record KeyResult(double start, double current, double target) {}
    public record ObjectiveSummary(double progressPct, String status) {}

    public static ObjectiveSummary rollup(List<KeyResult> keyResults) {
        // TODO: Tính progressPct và status
        return new ObjectiveSummary(0, "OFF_TRACK");
    }
}`,
        solution: `import java.util.*;

public class OkrRollup {
    public record KeyResult(double start, double current, double target) {}
    public record ObjectiveSummary(double progressPct, String status) {}

    public static ObjectiveSummary rollup(List<KeyResult> keyResults) {
        if (keyResults.isEmpty()) return new ObjectiveSummary(0, "OFF_TRACK");
        double sum = 0;
        for (KeyResult kr : keyResults) {
            if (kr.target() == kr.start()) {
                sum += 1.0;
                continue;
            }
            double ratio = (kr.current() - kr.start()) / (kr.target() - kr.start());
            sum += Math.max(0.0, Math.min(1.0, ratio));
        }
        double pct = Math.round((sum / keyResults.size()) * 1000.0) / 10.0;
        String status = pct >= 70.0 ? "ON_TRACK" : pct >= 40.0 ? "AT_RISK" : "OFF_TRACK";
        return new ObjectiveSummary(pct, status);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'rollup', label: 'Định nghĩa phương thức rollup' },
            { pattern: 'ON_TRACK', label: 'Phân loại ON_TRACK' },
            { pattern: 'ObjectiveSummary', label: 'Trả về ObjectiveSummary' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class OkrRollupTest {
    @Test
    void testRollup() {
        var list = List.of(
            new OkrRollup.KeyResult(40, 52, 55),
            new OkrRollup.KeyResult(8, 5, 4)
        );
        var res = OkrRollup.rollup(list);
        assertEquals(77.5, res.progressPct());
        assertEquals("ON_TRACK", res.status());
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận với "Feature Factory" ngụy trang dưới dạng OKR',
      body: 'Nếu 100% Key Results của bạn có dạng "Hoàn thành X", "Ra mắt Y", "Tích hợp Z", bạn đang vận hành theo Output chứ không phải Outcome. Hãy gắn KR với sự thay đổi hành vi khách hàng hoặc doanh thu.'
    },
    {
      type: 'info',
      icon: 'ℹ️',
      title: 'Chiến lược là nghệ thuật từ bỏ',
      body: 'Một chiến lược tốt luôn trả lời rõ ràng những phân khúc nào, tính năng nào công ty chủ động KHÔNG làm trong năm nay để tập trung nguồn lực tạo lợi thế áp đảo.'
    }
  ],
  quiz: [
    {
      q: 'Theo Richard Rumelt, 3 thành phần cốt lõi của một Strategy Kernel là gì?',
      options: [
        'Vision, Mission, Core Values',
        'Diagnosis, Guiding Policy, Coherent Actions',
        'OKRs, KPIs, Roadmap',
        'Build, Buy, Partner'
      ],
      answer: 1,
      explain:
        'Rumelt Strategy Kernel gồm: Diagnosis (chẩn đoán vấn đề), Guiding Policy (định hướng giải pháp) và Coherent Actions (hành động nhất quán).'
    },
    {
      q: 'Key Result nào sau đây là Outcome-driven đúng chuẩn?',
      options: [
        'Ra mắt trang Dashboard mới trước ngày 30/06',
        'Tăng tỷ lệ người dùng mới hoàn thành thiết lập đầu tiên trong 24h từ 35% lên 55%',
        'Viết xong 100% unit test cho module thanh toán',
        'Tổ chức 4 buổi họp review với khách hàng'
      ],
      answer: 1,
      explain:
        'Outcome-driven KR đo lường sự thay đổi hành vi thực tế của người dùng (activation rate tăng từ 35% lên 55%) thay vì chỉ đo việc bàn giao sản phẩm.'
    },
    {
      q: 'Trong ma trận Build vs Buy vs Partner, khi nào bạn nên chọn "Build" (tự xây dựng)?',
      options: [
        'Khi đó là hệ thống gửi email thông báo chuẩn mực',
        'Khi tính năng đó là Core Differentiator tạo lợi thế cạnh tranh độc quyền',
        'Khi đội ngũ kỹ sư đang rảnh và muốn thử công nghệ mới',
        'Khi phần mềm bên thứ ba có giá $50/tháng'
      ],
      answer: 1,
      explain:
        'Chỉ nên tự xây dựng những phần cốt lõi tạo nên sự khác biệt cạnh tranh (Core Domain); các phần phổ thông nên mua để tiết kiệm thời gian.'
    },
    {
      q: 'Trong quy tắc phân bổ nguồn lực 70-20-10, 10% dành cho mục đích gì?',
      options: [
        'Sửa lỗi bảo mật khẩn cấp',
        'Các thử nghiệm đột phá, rủi ro cao nhưng có tiềm năng tạo động lực tăng trưởng mới (Transformational Bets)',
        'Họp hành và đào tạo nội bộ',
        'Bảo trì hệ thống cũ (Legacy)'
      ],
      answer: 1,
      explain:
        '70% cho Core, 20% cho Adjacent (kế cận) và 10% cho Transformational Bets giúp doanh nghiệp không bị tụt hậu trong dài hạn.'
    },
    {
      q: 'Ví dụ nào sau đây thể hiện "Switching Costs" (chi phí chuyển đổi) như một Competitive Moat?',
      options: [
        'Sản phẩm có giao diện màu xanh bắt mắt',
        'Toàn bộ dữ liệu lịch sử, quy trình phê duyệt và tích hợp kế toán của doanh nghiệp nằm sâu trong hệ thống',
        'Chạy quảng cáo Google Ads với ngân sách lớn',
        'Giảm giá 50% trong tháng đầu tiên'
      ],
      answer: 1,
      explain:
        'Khi quy trình và dữ liệu gắn chặt với sản phẩm, việc chuyển sang đối thủ tốn kém thời gian và rủi ro, tạo ra Switching Costs cao.'
    }
  ]
};
