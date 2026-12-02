export default {
  slug: 'gtm-pricing-packaging',
  order: 10,
  title: 'Go-To-Market (GTM), Pricing & Packaging',
  emoji: '🏷️',
  description:
    'Chiến lược đưa sản phẩm ra thị trường (PLG vs Sales-Led), định vị ICP, chọn Value Metric (Per-Seat, Usage, Outcome cho AI), thiết kế gói cước và đo Willingness-to-Pay.',
  project: {
    title: 'Thiết kế chiến lược GTM & Bảng giá 3 tầng cho sản phẩm B2B SaaS / AI',
    description:
      'Xác định ICP, chọn Value Metric phù hợp, thiết kế cấu trúc gói Starter / Pro / Enterprise và mô phỏng tác động lên NRR & Gross Margin.'
  },
  problems: [
    'Sản phẩm tốt nhưng chọn sai GTM motion (dùng Sales team đắt đỏ bán gói $15/tháng), khiến CAC vượt xa LTV.',
    'Định giá Per-Seat cho sản phẩm AI Automation làm khách hàng cắt giảm nhân sự → doanh thu của chính mình bị giảm theo.',
    'Thiết kế các gói cước không có điểm neo (anchor) hoặc tính năng phân tầng mờ nhạt, khiến 90% khách hàng kẹt ở gói rẻ nhất.'
  ],
  concepts: [
    {
      name: 'GTM Motions (PLG vs Enterprise Sales-Led)',
      icon: '🚀',
      explain:
        'Product-Led Growth (PLG) để người dùng tự trải nghiệm sản phẩm (Freemium/Free Trial) trước khi trả tiền — phù hợp ACV thấp/trung bình (<$10k/năm). Enterprise Sales-Led dùng đội ngũ Sales/Solutions Engineer tiếp cận trực tiếp — phù hợp ACV lớn (>$25k/năm) cần bảo mật, hợp đồng tùy chỉnh.',
      tip: 'Nhiều công ty thành công dùng Hybrid (Product-Led Sales): dùng PLG thu hút user cá nhân, rồi dùng Sales chốt hợp đồng Enterprise khi thấy một công ty có nhiều user active.',
      example:
        'Slack và Figma dùng PLG để lan tỏa trong team thiết kế/kỹ thuật, sau đó Sales vào chốt gói Enterprise Grid.'
    },
    {
      name: 'Positioning & ICP (Ideal Customer Profile)',
      icon: '🎯',
      explain:
        'ICP mô tả chân dung khách hàng lý tưởng có nỗi đau lớn nhất, ngân sách sẵn sàng chi trả và tỷ lệ giữ chân cao nhất. Positioning định vị sản phẩm khác biệt trong tâm trí ICP: Dành cho ai, giải quyết vấn đề gì, khác biệt thế nào so với lựa chọn thay thế.',
      tip: 'Định vị cho "tất cả mọi người" đồng nghĩa với không hấp dẫn ai cả; hãy thắng tuyệt đối ở một phân khúc ngách trước khi mở rộng.',
      example:
        'ICP: Công ty SaaS 50–200 nhân sự tại Mỹ đang dùng HubSpot nhưng thiếu công cụ phân tích doanh thu theo cohort.'
    },
    {
      name: 'Value Metric (Per-Seat vs Usage vs Outcome)',
      icon: '⚖️',
      explain:
        'Đơn vị tính tiền gắn liền với giá trị khách hàng nhận được: Per-Seat (theo số người dùng), Usage-Based (theo API call, GB, token), và Outcome-Based (trả tiền theo kết quả thực tế như số ticket giải quyết thành công — rất phổ biến cho AI Agents).',
      tip: 'Với sản phẩm AI giúp tự động hóa công việc, tránh tính tiền thuần Per-Seat vì AI làm giảm số ghế ngồi của khách hàng.',
      example:
        'Intercom Fin AI thu $0.99 cho mỗi cuộc hội thoại được AI giải quyết thành công (Outcome-based) thay vì chỉ thu phí theo số nhân viên CSKH.'
    },
    {
      name: 'Tiering & Packaging (Good-Better-Best)',
      icon: '📊',
      explain:
        'Đóng gói tính năng thành 3–4 tầng rõ ràng (Starter, Pro, Enterprise) để phục vụ các phân khúc sẵn sàng chi trả khác nhau. Gói Enterprise thường đóng gói các tính năng quản trị/bảo mật (SSO, Audit Log, SLA) thay vì khóa các tính năng cốt lõi.',
      tip: 'Đặt gói mục tiêu (thường là gói Pro/Growth) ở giữa với nhãn "Most Popular" và mức chênh lệch giá hợp lý so với gói Starter để tối ưu chuyển đổi.',
      example:
        'Starter ($29/tháng) cho cá nhân; Pro ($99/tháng) cho team có workflow tự động; Enterprise (Custom) có SSO, SAML và Dedicated Support.'
    },
    {
      name: 'Willingness-to-Pay (Van Westendorp)',
      icon: '💰',
      explain:
        'Phương pháp khảo sát 4 câu hỏi về giá (Quá rẻ đến mức nghi ngờ chất lượng, Rẻ/Hời, Bắt đầu đắt nhưng vẫn cân nhắc, Quá đắt không thể mua) để tìm ra khoảng giá tối ưu (Acceptable Price Range) trước khi niêm yết chính thức.',
      tip: 'Đừng bao giờ hỏi thẳng khách hàng "Bạn sẵn sàng trả bao nhiêu?" vì họ sẽ luôn trả lời thấp hơn thực tế.',
      example:
        'Khảo sát 40 khách hàng mục tiêu bằng Van Westendorp cho thấy điểm giá tối ưu nằm trong khoảng $79–$119/tháng.'
    },
    {
      name: 'Beta-to-GA Launch Playbook',
      icon: '🏁',
      explain:
        'Quy trình đưa tính năng/sản phẩm từ Private Beta (thu thập feedback định tính, sửa lỗi luồng chính) → Public Beta (kiểm thử tải, hoàn thiện tài liệu) → General Availability (GA: sẵn sàng billing, SLA, truyền thông marketing và đào tạo đội Sales/Support).',
      tip: 'Không được gọi là GA nếu hệ thống billing, giám sát lỗi (observability) và tài liệu hướng dẫn cho CSKH chưa sẵn sàng.',
      example:
        'Private Beta với 10 design partners trong 4 tuần → Public Beta 2 tuần → GA kèm webinar ra mắt và bảng giá chính thức.'
    }
  ],
  demos: [
    {
      title: 'Hybrid AI Pricing Calculator (Java)',
      language: 'java',
      code: `public class PricingDemo {
    record Plan(String name, double baseMonthly, int includedCredits, double overagePerCredit) {
        double calculateBill(int usedCredits) {
            int extra = Math.max(0, usedCredits - includedCredits);
            return baseMonthly + extra * overagePerCredit;
        }
    }

    public static void main(String[] args) {
        Plan pro = new Plan("Pro AI", 99.0, 1000, 0.05);
        System.out.println("Bill for 800 credits: $" + pro.calculateBill(800));
        System.out.println("Bill for 2500 credits: $" + pro.calculateBill(2500));
    }
}`
    },
    {
      title: 'Tính Net Revenue Retention (NRR) theo Cohort (JavaScript)',
      language: 'javascript',
      code: `function calculateNRR(startingARR, expansionARR, contractionARR, churnedARR) {
  const endingARR = startingARR + expansionARR - contractionARR - churnedARR;
  return Math.round((endingARR / startingARR) * 1000) / 10;
}

const nrr = calculateNRR(100000, 28000, 5000, 8000);
console.log({ startingARR: 100000, nrrPercent: nrr + '%' });`
    }
  ],
  codingChallenges: [
    {
      id: 'saas-pricing-nrr',
      title: 'Tính hóa đơn Hybrid Pricing & NRR của SaaS',
      description:
        'Cho danh sách khách hàng với gói cước cơ bản, hạn mức usage đi kèm, đơn giá vượt mức và mức sử dụng thực tế. Tính tổng doanh thu (MRR) và Net Revenue Retention (NRR %) so với kỳ trước.',
      javascript: {
        starterCode: `function evaluatePricingCohort(startingMrr, accounts) {
  // mỗi account: { baseFee, includedUnits, overageRate, usedUnits, churned }
  // Nếu churned === true thì doanh thu kỳ này = 0
  // Trả về: { endingMrr, nrrPct } (làm tròn 1 chữ số thập phân)
  
}`,
        solution: `function evaluatePricingCohort(startingMrr, accounts) {
  let endingMrr = 0;
  for (const acc of accounts) {
    if (acc.churned) continue;
    const extra = Math.max(0, acc.usedUnits - acc.includedUnits);
    endingMrr += acc.baseFee + extra * acc.overageRate;
  }
  const nrrPct = startingMrr === 0 ? 0 : Math.round((endingMrr / startingMrr) * 1000) / 10;
  return { endingMrr: Math.round(endingMrr * 100) / 100, nrrPct };
}`,
        testCases: [
          {
            input: [
              200,
              [
                { baseFee: 100, includedUnits: 500, overageRate: 0.1, usedUnits: 800, churned: false },
                { baseFee: 100, includedUnits: 500, overageRate: 0.1, usedUnits: 300, churned: false }
              ]
            ],
            expected: { endingMrr: 230, nrrPct: 115 }
          },
          {
            input: [
              200,
              [
                { baseFee: 100, includedUnits: 500, overageRate: 0.1, usedUnits: 500, churned: false },
                { baseFee: 100, includedUnits: 500, overageRate: 0.1, usedUnits: 0, churned: true }
              ]
            ],
            expected: { endingMrr: 100, nrrPct: 50 }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class SaasPricing {
    public record Account(double baseFee, int includedUnits, double overageRate, int usedUnits, boolean churned) {}
    public record CohortResult(double endingMrr, double nrrPct) {}

    public static CohortResult evaluate(double startingMrr, List<Account> accounts) {
        // TODO: Tính endingMrr và nrrPct
        return new CohortResult(0, 0);
    }
}`,
        solution: `import java.util.*;

public class SaasPricing {
    public record Account(double baseFee, int includedUnits, double overageRate, int usedUnits, boolean churned) {}
    public record CohortResult(double endingMrr, double nrrPct) {}

    public static CohortResult evaluate(double startingMrr, List<Account> accounts) {
        double endingMrr = 0;
        for (Account acc : accounts) {
            if (acc.churned()) continue;
            int extra = Math.max(0, acc.usedUnits() - acc.includedUnits());
            endingMrr += acc.baseFee() + extra * acc.overageRate();
        }
        double nrr = startingMrr == 0 ? 0 : Math.round((endingMrr / startingMrr) * 1000.0) / 10.0;
        return new CohortResult(Math.round(endingMrr * 100.0) / 100.0, nrr);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'evaluate', label: 'Định nghĩa phương thức evaluate' },
            { pattern: 'overageRate', label: 'Tính phí vượt hạn mức' },
            { pattern: 'CohortResult', label: 'Trả về CohortResult' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class SaasPricingTest {
    @Test
    void testEvaluate() {
        var list = List.of(
            new SaasPricing.Account(100, 500, 0.1, 800, false),
            new SaasPricing.Account(100, 500, 0.1, 300, false)
        );
        var res = SaasPricing.evaluate(200, list);
        assertEquals(230.0, res.endingMrr());
        assertEquals(115.0, res.nrrPct());
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'tip',
      icon: '💡',
      title: 'Hybrid Pricing là chuẩn mới cho AI SaaS',
      body: 'Kết hợp Base Platform Fee (đảm bảo doanh thu dự báo được) + Usage/Outcome Credits (đồng bộ với chi phí inference và giá trị tạo ra) giúp bảo vệ Gross Margin mà vẫn dễ bán cho Enterprise.'
    },
    {
      type: 'info',
      icon: 'ℹ️',
      title: 'NRR > 120% là động cơ tăng trưởng mạnh nhất',
      body: 'Nếu Net Revenue Retention đạt trên 120%, doanh nghiệp vẫn tăng trưởng ngay cả khi tạm ngừng có khách hàng mới nhờ việc mở rộng (expansion) từ khách hàng hiện tại.'
    }
  ],
  quiz: [
    {
      q: 'Tại sao mô hình tính giá thuần Per-Seat thường gặp bất lợi đối với các sản phẩm AI Automation?',
      options: [
        'Vì AI không thể chạy trên trình duyệt web',
        'Vì AI giúp khách hàng làm việc với ít nhân sự hơn, làm giảm số lượng seat phải mua',
        'Vì khách hàng Enterprise không bao giờ mua phần mềm theo seat',
        'Vì Per-Seat không cho phép xuất hóa đơn hàng tháng'
      ],
      answer: 1,
      explain:
        'Khi AI tự động hóa giúp doanh nghiệp giảm nhân sự vận hành, số lượng tài khoản (seat) giảm theo khiến doanh thu của nhà cung cấp bị thu hẹp dù giá trị mang lại tăng lên.'
    },
    {
      q: 'Mô hình GTM Product-Led Growth (PLG) phù hợp nhất với đặc điểm sản phẩm nào?',
      options: [
        'Phần mềm tùy chỉnh riêng cho chính phủ với chu kỳ bán hàng 12 tháng',
        'Sản phẩm dễ tự cài đặt, time-to-value nhanh và ACV thấp đến trung bình',
        'Hệ thống ERP đòi hỏi 6 tháng tư vấn triển khai tại chỗ',
        'Sản phẩm không có giao diện người dùng và không có bản dùng thử'
      ],
      answer: 1,
      explain:
        'PLG phát huy tối đa khi người dùng có thể tự đăng ký, tự trải nghiệm giá trị cốt lõi trong vài phút mà không cần nhân viên sales hướng dẫn.'
    },
    {
      q: 'Phương pháp Van Westendorp Price Sensitivity Meter dùng để làm gì?',
      options: [
        'Tính chi phí server cho mỗi API request',
        'Khảo sát khách hàng để tìm khoảng giá chấp nhận được (Willingness-to-Pay)',
        'Đo lường tốc độ tải trang của bảng giá',
        'Tính tỷ lệ chuyển đổi từ Free sang Paid'
      ],
      answer: 1,
      explain:
        'Van Westendorp sử dụng 4 câu hỏi về cảm nhận mức giá (quá rẻ, rẻ, đắt, quá đắt) để xác định vùng giá tối ưu.'
    },
    {
      q: 'Tính năng nào thường được đưa vào gói Enterprise trong cấu trúc Good-Better-Best?',
      options: [
        'Khả năng đăng nhập bằng email và mật khẩu cơ bản',
        'SSO/SAML, Audit Log, phân quyền nâng cao và cam kết SLA',
        'Chế độ Dark Mode',
        'Nút xuất file CSV cơ bản'
      ],
      answer: 1,
      explain:
        'Gói Enterprise tập trung vào các yêu cầu tuân thủ, bảo mật, quản trị và hỗ trợ chuyên biệt mà tổ chức lớn sẵn sàng trả giá cao.'
    },
    {
      q: 'Net Revenue Retention (NRR) 115% có ý nghĩa gì?',
      options: [
        '15% khách hàng đã hủy dịch vụ trong tháng',
        'Doanh thu từ nhóm khách hàng hiện tại tăng thêm 15% sau khi đã trừ phần giảm và hủy',
        'Chi phí marketing chiếm 115% doanh thu',
        'Giá bán tăng 15% cho mọi khách hàng mới'
      ],
      answer: 1,
      explain:
        'NRR = (Starting ARR + Expansion - Contraction - Churn) / Starting ARR. NRR > 100% nghĩa là phần mở rộng lớn hơn phần mất đi.'
    }
  ]
};
