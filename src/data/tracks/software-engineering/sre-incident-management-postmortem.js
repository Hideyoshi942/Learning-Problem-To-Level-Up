export default {
  slug: 'sre-incident-management-postmortem',
  order: 17,
  title: 'SRE: Incident Management & Blameless Postmortem',
  emoji: '🚨',
  description:
    'Quy trình xử lý sự cố production chuẩn SRE: phân loại SEV1–SEV4, phân vai Incident Commander, ưu tiên giảm thiểu thiệt hại trước tìm nguyên nhân gốc, giao tiếp với stakeholders và viết Blameless Postmortem.',
  project: {
    title: 'Xây dựng Incident Response & Postmortem Playbook cho hệ thống thanh toán',
    description:
      'Thiết lập ma trận phân loại SEV1–SEV4, kịch bản điều phối sự cố (IC, Comms, Ops), mẫu cập nhật trạng thái và quy trình Blameless Postmortem với 5 Whys và Action Items có SLA.'
  },
  problems: [
    'Khi hệ thống sập lúc 2h sáng, cả team nhảy vào debug cùng lúc, không ai cập nhật cho khách hàng hay lãnh đạo, kéo dài thời gian gián đoạn.',
    'Kỹ sư cố gắng tìm root cause trong khi production vẫn đang lỗi 500, thay vì rollback hoặc failover để khôi phục dịch vụ trước.',
    'Postmortem biến thành buổi đổ lỗi cá nhân ("ai deploy bug này?"), khiến mọi người giấu lỗi và không giải quyết lỗ hổng hệ thống.'
  ],
  concepts: [
    {
      name: 'SEV1–SEV4 & Escalation',
      icon: '🚦',
      explain:
        'Phân loại mức độ nghiêm trọng của sự cố (Severity) dựa trên tác động thực tế tới người dùng và doanh thu. SEV1 (Critical) là gián đoạn toàn hệ thống hoặc mất dữ liệu, cần phản ứng ngay lập tức (page on-call trong 5 phút); SEV2 (High) ảnh hưởng tính năng cốt lõi; SEV3 (Medium) có workaround; SEV4 (Low) lỗi nhỏ xử lý trong giờ hành chính.',
      tip: 'Luôn phân loại SEV theo tác động tới khách hàng, không theo độ khó kỹ thuật. Nếu nghi ngờ giữa SEV1 và SEV2, hãy chọn mức cao hơn rồi hạ xuống sau.',
      example:
        'Cổng thanh toán trả về HTTP 500 cho 80% giao dịch → SEV1, tự động page Primary On-call và Incident Commander qua PagerDuty.'
    },
    {
      name: 'Incident Roles (IC, Comms, Ops)',
      icon: '🎖️',
      explain:
        'Tách bạch 3 vai trò cốt lõi để tránh hỗn loạn: Incident Commander (IC) điều phối chung và ra quyết định cuối cùng (không trực tiếp gõ lệnh); Communications Lead (Comms) cập nhật status page và báo cáo stakeholders; Operations Lead (Ops) trực tiếp điều tra, rollback và thực thi thay đổi kỹ thuật.',
      tip: 'Trong sự cố nhỏ, một người có thể kiêm nhiệm, nhưng ngay khi là SEV1/SEV2, IC tuyệt đối không tự debug để giữ góc nhìn toàn cảnh.',
      example:
        'IC tuyên bố: "Ops kiểm tra metric DB trong 5 phút; Comms đăng thông báo đầu tiên lên Status Page; mọi người tập trung ở kênh #inc-2045."'
    },
    {
      name: 'Mitigation First vs Root Cause',
      icon: '🧯',
      explain:
        'Trong lúc sự cố đang diễn ra, mục tiêu số 1 là khôi phục dịch vụ (MTTR thấp nhất) bằng cách rollback, tăng replica, bật feature flag tắt tính năng lỗi hoặc chuyển traffic. Chỉ điều tra nguyên nhân gốc (Root Cause Analysis) sau khi hệ thống đã ổn định.',
      tip: 'Đừng "fix forward" trên production khi chưa hiểu rõ 100% nguyên nhân — rollback bản deploy gần nhất luôn là lựa chọn an toàn hơn.',
      example:
        'Sau khi deploy v2.4.1 gây CPU 100%, Ops lập tức rollback về v2.4.0 trong 3 phút để cứu hệ thống, rồi mới lấy heap dump phân tích memory leak.'
    },
    {
      name: 'Stakeholder Comms Cadence',
      icon: '📢',
      explain:
        'Thiết lập nhịp độ cập nhật định kỳ (ví dụ: mỗi 15 phút với SEV1, 30 phút với SEV2) cho cả nội bộ (CSKH, Leadership) và bên ngoài (Status Page). Thông điệp cần ngắn gọn: Hiện trạng là gì, ai đang bị ảnh hưởng, hành động đang làm và thời điểm cập nhật tiếp theo.',
      tip: 'Ngay cả khi chưa có tiến triển mới, vẫn phải gửi bản cập nhật đúng giờ để stakeholders biết đội ngũ đang kiểm soát tình hình.',
      example:
        '"[SEV1 Update 14:15] Đang điều tra lỗi timeout ở dịch vụ Checkout. Đã thực hiện rollback, đang theo dõi tỷ lệ lỗi giảm. Cập nhật tiếp theo lúc 14:30."'
    },
    {
      name: 'Blameless Postmortem & 5 Whys',
      icon: '📝',
      explain:
        'Tài liệu phân tích sau sự cố với giả định mọi kỹ sư đều hành động với thiện chí và thông tin tốt nhất họ có tại thời điểm đó. Dùng kỹ thuật 5 Whys để lần từ triệu chứng đến lỗ hổng quy trình/hệ thống thay vì dừng ở "lỗi con người".',
      tip: 'Nếu câu trả lời cuối cùng của 5 Whys là "kỹ sư quên kiểm tra", hãy hỏi tiếp: "Tại sao hệ thống/CI lại cho phép thao tác quên đó xảy ra?"',
      example:
        'Why 1: DB sập → Why 2: Query thiếu index → Why 3: Migration chạy trực tiếp → Why 4: Thiếu bước lint migration trên CI → Root cause: Bổ sung SQL linter bắt buộc.'
    },
    {
      name: 'Action Items & Game Days',
      icon: '🛡️',
      explain:
        'Mỗi Postmortem phải tạo ra các Action Items cụ thể (có Owner, Priority và Due Date rõ ràng, thường gắn P0/P1 vào sprint kế tiếp). Game Days là buổi diễn tập sự cố giả lập (Chaos Engineering) định kỳ để kiểm tra runbook, alerting và phản xạ của đội ngũ.',
      tip: 'Một Postmortem không có Action Item được theo dõi đến khi hoàn thành chỉ là một văn bản ghi nhớ vô nghĩa.',
      example:
        'Action Item: [Owner: @minh, Due: 15/11] Thêm circuit breaker cho Payment Gateway; tổ chức Game Day ngắt kết nối Redis vào thứ Sáu cuối tháng.'
    }
  ],
  demos: [
    {
      title: 'Incident Escalation & MTTR Tracker (Java)',
      language: 'java',
      code: `import java.time.Duration;
import java.time.Instant;
import java.util.List;

public class IncidentTrackerDemo {
    enum Severity { SEV1, SEV2, SEV3, SEV4 }

    record Incident(String id, Severity sev, Instant detectedAt, Instant mitigatedAt) {
        long mttrMinutes() {
            return Duration.between(detectedAt, mitigatedAt).toMinutes();
        }
        String slaStatus() {
            long limit = switch (sev) {
                case SEV1 -> 30;
                case SEV2 -> 60;
                case SEV3 -> 240;
                case SEV4 -> 1440;
            };
            return mttrMinutes() <= limit ? "WITHIN_SLA" : "BREACHED";
        }
    }

    public static void main(String[] args) {
        Instant now = Instant.now();
        List<Incident> incidents = List.of(
            new Incident("INC-101", Severity.SEV1, now.minusSeconds(1200), now),
            new Incident("INC-102", Severity.SEV2, now.minusSeconds(5400), now)
        );
        for (Incident inc : incidents) {
            System.out.printf("%s [%s] MTTR=%d min -> %s%n",
                inc.id(), inc.sev(), inc.mttrMinutes(), inc.slaStatus());
        }
    }
}`
    },
    {
      title: 'Tính toán MTTA, MTTR & SLA Breach (JavaScript)',
      language: 'javascript',
      code: `const SLA_MINUTES = { SEV1: 30, SEV2: 60, SEV3: 240, SEV4: 1440 };

function evaluateIncidents(incidents) {
  return incidents.map((inc) => {
    const mttaMin = Math.round((inc.ackAt - inc.detectedAt) / 60000);
    const mttrMin = Math.round((inc.resolvedAt - inc.detectedAt) / 60000);
    const slaBreached = mttrMin > SLA_MINUTES[inc.severity];
    return { id: inc.id, severity: inc.severity, mttaMin, mttrMin, slaBreached };
  });
}

const sample = [
  { id: 'INC-201', severity: 'SEV1', detectedAt: 0, ackAt: 180000, resolvedAt: 1500000 },
  { id: 'INC-202', severity: 'SEV2', detectedAt: 0, ackAt: 600000, resolvedAt: 4200000 }
];

console.log(JSON.stringify(evaluateIncidents(sample), null, 2));`
    }
  ],
  codingChallenges: [
    {
      id: 'sre-incident-metrics',
      title: 'Tính toán chỉ số SRE (MTTA, MTTR, SLA Compliance)',
      description:
        'Viết hàm tổng hợp danh sách sự cố: tính MTTA trung bình (phút), MTTR trung bình (phút), và tỷ lệ đạt SLA (SEV1 <= 30p, SEV2 <= 60p, SEV3 <= 240p, SEV4 <= 1440p).',
      javascript: {
        starterCode: `function summarizeIncidents(incidents) {
  // Mỗi incident: { severity: 'SEV1'|'SEV2'|'SEV3'|'SEV4', detectedMin, ackMin, resolvedMin }
  // Trả về: { total, avgMtta, avgMttr, slaCompliancePct } (làm tròn 1 chữ số thập phân)
  
}`,
        solution: `function summarizeIncidents(incidents) {
  const sla = { SEV1: 30, SEV2: 60, SEV3: 240, SEV4: 1440 };
  if (!incidents.length) return { total: 0, avgMtta: 0, avgMttr: 0, slaCompliancePct: 100 };
  let sumMtta = 0;
  let sumMttr = 0;
  let withinSla = 0;
  for (const inc of incidents) {
    const mtta = inc.ackMin - inc.detectedMin;
    const mttr = inc.resolvedMin - inc.detectedMin;
    sumMtta += mtta;
    sumMttr += mttr;
    if (mttr <= (sla[inc.severity] ?? 1440)) withinSla++;
  }
  const n = incidents.length;
  return {
    total: n,
    avgMtta: Math.round((sumMtta / n) * 10) / 10,
    avgMttr: Math.round((sumMttr / n) * 10) / 10,
    slaCompliancePct: Math.round((withinSla / n) * 1000) / 10
  };
}`,
        testCases: [
          {
            input: [
              [
                { severity: 'SEV1', detectedMin: 0, ackMin: 3, resolvedMin: 25 },
                { severity: 'SEV2', detectedMin: 10, ackMin: 20, resolvedMin: 80 }
              ]
            ],
            expected: { total: 2, avgMtta: 6.5, avgMttr: 47.5, slaCompliancePct: 50 }
          },
          {
            input: [[]],
            expected: { total: 0, avgMtta: 0, avgMttr: 0, slaCompliancePct: 100 }
          }
        ]
      },
      java: {
        starterCode: `import java.util.*;

public class IncidentMetrics {
    public record Incident(String severity, int detectedMin, int ackMin, int resolvedMin) {}
    public record Summary(int total, double avgMtta, double avgMttr, double slaCompliancePct) {}

    public static Summary summarize(List<Incident> incidents) {
        // TODO: Tính total, avgMtta, avgMttr, slaCompliancePct
        return new Summary(0, 0, 0, 100);
    }
}`,
        solution: `import java.util.*;

public class IncidentMetrics {
    public record Incident(String severity, int detectedMin, int ackMin, int resolvedMin) {}
    public record Summary(int total, double avgMtta, double avgMttr, double slaCompliancePct) {}

    public static Summary summarize(List<Incident> incidents) {
        if (incidents.isEmpty()) return new Summary(0, 0, 0, 100.0);
        Map<String, Integer> sla = Map.of("SEV1", 30, "SEV2", 60, "SEV3", 240, "SEV4", 1440);
        double sumMtta = 0, sumMttr = 0;
        int within = 0;
        for (Incident inc : incidents) {
            int mtta = inc.ackMin() - inc.detectedMin();
            int mttr = inc.resolvedMin() - inc.detectedMin();
            sumMtta += mtta;
            sumMttr += mttr;
            if (mttr <= sla.getOrDefault(inc.severity(), 1440)) within++;
        }
        int n = incidents.size();
        return new Summary(
            n,
            Math.round((sumMtta / n) * 10.0) / 10.0,
            Math.round((sumMttr / n) * 10.0) / 10.0,
            Math.round((within * 100.0 / n) * 10.0) / 10.0
        );
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'summarize', label: 'Định nghĩa phương thức summarize' },
            { pattern: 'SEV1', label: 'Xử lý ngưỡng SLA cho SEV1' },
            { pattern: 'Summary', label: 'Trả về đối tượng Summary' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class IncidentMetricsTest {
    @Test
    void testSummarize() {
        var list = List.of(
            new IncidentMetrics.Incident("SEV1", 0, 3, 25),
            new IncidentMetrics.Incident("SEV2", 10, 20, 80)
        );
        var res = IncidentMetrics.summarize(list);
        assertEquals(2, res.total());
        assertEquals(6.5, res.avgMtta());
        assertEquals(47.5, res.avgMttr());
        assertEquals(50.0, res.slaCompliancePct());
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Đừng bao giờ "fix forward" mù quáng trong SEV1',
      body: 'Khi production đang sập, áp lực tâm lý rất lớn dễ dẫn đến sửa code vội vàng và gây lỗi dây chuyền. Nếu sự cố xuất hiện ngay sau một lần deploy hoặc đổi config, hãy rollback ngay lập tức rồi mới điều tra.'
    },
    {
      type: 'tip',
      icon: '💡',
      title: 'Blameless không có nghĩa là thiếu trách nhiệm',
      body: 'Blameless Postmortem loại bỏ việc trừng phạt cá nhân vì sai sót vô ý, nhưng vẫn đòi hỏi trách nhiệm cao trong việc ghi nhận sự thật, chia sẻ bài học và hoàn thành Action Items đúng hạn.'
    }
  ],
  quiz: [
    {
      q: 'Trong mô hình điều phối sự cố chuẩn SRE, ai là người KHÔNG nên trực tiếp gõ lệnh debug trên server trong một sự cố SEV1?',
      options: [
        'Incident Commander (IC)',
        'Operations Lead (Ops)',
        'Database Engineer hỗ trợ',
        'Primary On-call Engineer'
      ],
      answer: 0,
      explain:
        'Incident Commander cần giữ góc nhìn toàn cảnh để điều phối, phân công và ra quyết định; nếu tự mình gõ lệnh debug sẽ mất khả năng điều phối chung.'
    },
    {
      q: 'Hành động nào nên được ưu tiên hàng đầu khi vừa phát hiện sự cố SEV1 sau một đợt release mới?',
      options: [
        'Mở log và profiler để tìm chính xác dòng code gây lỗi',
        'Rollback bản release hoặc chuyển traffic để khôi phục dịch vụ trước',
        'Viết ngay tài liệu Postmortem để kịp báo cáo cuối ngày',
        'Họp toàn bộ team để phân tích 5 Whys'
      ],
      answer: 1,
      explain:
        'Nguyên tắc Mitigation First: giảm thiểu tác động và khôi phục dịch vụ cho người dùng (giảm MTTR) luôn quan trọng hơn tìm root cause ngay lập tức.'
    },
    {
      q: 'Mục tiêu chính của kỹ thuật "5 Whys" trong Blameless Postmortem là gì?',
      options: [
        'Tìm ra kỹ sư nào đã gây ra lỗi để nhắc nhở',
        'Lần từ triệu chứng đến lỗ hổng hệ thống hoặc quy trình để ngăn tái diễn',
        'Chứng minh hệ thống hạ tầng không có lỗi',
        'Giảm số lượng cảnh báo (alert) xuống bằng 0'
      ],
      answer: 1,
      explain:
        '5 Whys giúp đi sâu qua các lớp nguyên nhân bề mặt để tìm ra lỗ hổng quy trình, kiểm thử hoặc kiến trúc cần khắc phục.'
    },
    {
      q: 'Nhịp độ cập nhật thông tin (Comms Cadence) cho stakeholders trong sự cố SEV1 nên như thế nào?',
      options: [
        'Chỉ gửi thông báo khi sự cố đã được khắc phục hoàn toàn',
        'Gửi cập nhật định kỳ (ví dụ mỗi 15 phút) kể cả khi đang tiếp tục điều tra',
        'Để kỹ sư Ops tự trả lời từng tin nhắn hỏi thăm trên Slack',
        'Đợi đến buổi họp giao ban sáng hôm sau'
      ],
      answer: 1,
      explain:
        'Cập nhật định kỳ giúp stakeholders nắm được hiện trạng, giảm nhiễu thông tin và tránh việc mọi người liên tục hỏi thăm làm gián đoạn đội xử lý.'
    },
    {
      q: 'Game Days trong SRE dùng để làm gì?',
      options: [
        'Tổ chức hoạt động team building ngoài trời cho đội kỹ thuật',
        'Diễn tập kịch bản sự cố giả lập định kỳ để kiểm tra runbook và phản xạ của team',
        'Chơi game để giảm stress sau một tuần trực on-call',
        'Thử nghiệm tính năng mới trực tiếp trên dữ liệu thật của khách hàng mà không cần báo trước'
      ],
      answer: 1,
      explain:
        'Game Days là các buổi diễn tập có kiểm soát nhằm xác minh hệ thống monitoring, alerting và quy trình ứng phó sự cố hoạt động hiệu quả.'
    }
  ]
};
