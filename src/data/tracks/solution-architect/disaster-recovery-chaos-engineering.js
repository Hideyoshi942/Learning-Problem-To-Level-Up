export default {
  slug: 'disaster-recovery-chaos-engineering',
  order: 10,
  emoji: '🌪️',
  title: 'Disaster Recovery & Chaos Engineering',
  description: 'Thiết kế khả năng phục hồi thảm họa: RTO vs RPO Tiers (Backup/Restore, Pilot Light, Warm Standby, Active-Active), Multi-Region Failover và Chaos Engineering / Game Days.',
  project: 'Xây dựng kế hoạch Disaster Recovery (DR) cho hệ thống ví điện tử đạt RTO < 5 phút, RPO < 10 giây và tổ chức Game Day kiểm chứng failover thực tế.',
  problems: [
    'Công ty có backup DB mỗi đêm nhưng chưa từng thử restore; khi sự cố xảy ra mới phát hiện file backup bị hỏng hoặc restore mất 8 tiếng.',
    'Stakeholder đòi Active-Active Multi-Region nhưng không lường trước chi phí gấp đôi và độ phức tạp của distributed consensus/conflict resolution.',
    'Hệ thống chạy ổn định trong môi trường dev/staging nhưng sập dây chuyền (cascading failure) khi 1 Availability Zone bị mất kết nối.'
  ],
  concepts: [
    {
      name: 'RTO vs RPO',
      icon: '⏱️',
      explain: 'RTO (Recovery Time Objective): thời gian tối đa cho phép hệ thống ngừng hoạt động sau sự cố. RPO (Recovery Point Objective): lượng dữ liệu tối đa chấp nhận mất tính theo thời gian.',
      tip: 'RTO và RPO càng nhỏ thì chi phí và độ phức tạp càng tăng theo cấp số nhân; hãy phân loại theo Tier của từng service.',
      example: 'Payment Core: RTO 5 phút, RPO 0 (sync replication). Báo cáo nội bộ: RTO 4 giờ, RPO 24 giờ.'
    },
    {
      name: '4 Chiến lược DR (Backup -> Active-Active)',
      icon: '🪜',
      explain: '1. Backup & Restore (RTO hàng giờ, rẻ nhất). 2. Pilot Light (DB replicate sẵn, app tắt). 3. Warm Standby (bản thu nhỏ chạy sẵn, scale up khi failover). 4. Multi-Region Active-Active (RTO ~0, đắt nhất).',
      tip: 'Đa số hệ thống quan trọng chỉ cần Warm Standby hoặc Pilot Light tự động hóa bằng IaC (Terraform) thay vì nhảy thẳng lên Active-Active.',
      example: 'Warm Standby: Region phụ chạy 20% capacity, khi Region chính sập thì DNS chuyển hướng + Auto Scaling tăng lên 100%.'
    },
    {
      name: 'Multi-Region Failover & Split-Brain',
      icon: '🌐',
      explain: 'Chuyển hướng traffic sang Region dự phòng qua Route53/Cloudflare Health Check và promote Read Replica thành Primary. Cần cơ chế Fencing/Quorum để tránh Split-Brain (2 Primary cùng ghi).',
      tip: 'Đặt TTL DNS thấp (30-60s) và luôn test kịch bản failback (khôi phục về Region chính) chứ không chỉ failover.',
      example: 'Dùng Global Database (Aurora Global / Spanner) để giảm replication lag xuống dưới 1 giây.'
    },
    {
      name: 'Chaos Engineering Principles',
      icon: '🐒',
      explain: 'Chủ động tiêm lỗi có kiểm soát (kill pod, tăng network latency, ngắt 1 AZ) vào hệ thống để phát hiện điểm yếu trước khi sự cố thật xảy ra.',
      tip: 'Luôn bắt đầu với "Steady State Hypothesis", giới hạn Blast Radius (ví dụ: chỉ 5% traffic) và có nút Abort tức thì.',
      example: 'Dùng Chaos Mesh hoặc AWS FIS tiêm độ trễ 500ms vào Redis để kiểm tra app có fallback về DB an toàn không.'
    },
    {
      name: 'Game Days & Automated DR Drills',
      icon: '🎮',
      explain: 'Diễn tập sự cố định kỳ theo quý với sự tham gia của Dev, SRE và Product để đo thực tế RTO/RPO và cập nhật Runbook.',
      tip: 'Một kế hoạch DR chưa từng được test thực tế coi như chưa tồn tại.',
      example: 'Game Day: tắt hoàn toàn kết nối tới Primary AZ trong 30 phút và đo thời gian hệ thống tự phục hồi.'
    }
  ],
  interactive: {
    title: 'RTO / RPO DR Tier Recommender',
    description: 'Nhập yêu cầu RTO tối đa (tính bằng phút) để gợi ý chiến lược Disaster Recovery phù hợp.',
    inputLabel: 'RTO mục tiêu (phút)',
    defaultValue: '15',
    run(val) {
      const rto = Number(val);
      if (Number.isNaN(rto) || rto < 0) return 'Vui lòng nhập số phút hợp lệ (>= 0).';
      if (rto <= 1) return 'Active-Active Multi-Region (RTO ~0-1 phút, RPO ~0, chi phí & độ phức tạp rất cao).';
      if (rto <= 15) return 'Warm Standby (RTO 5-15 phút, chạy bản thu nhỏ ở Region phụ và auto-scale khi failover).';
      if (rto <= 60) return 'Pilot Light (RTO 15-60 phút, DB replicate sẵn, chỉ khởi chạy compute khi có sự cố).';
      return 'Backup & Restore (RTO > 60 phút, chi phí thấp nhất, phù hợp hệ thống không khẩn cấp).';
    }
  },
  demos: [
    {
      title: 'Chaos Latency & Circuit Breaker Simulator',
      lang: 'javascript',
      code: `// Mô phỏng tiêm lỗi (Chaos Injection) để kiểm chứng Circuit Breaker
function callWithChaos(latencyMs, thresholdMs = 300) {
  if (latencyMs > thresholdMs) {
    return { status: 'CIRCUIT_OPEN_FALLBACK', latencyMs, data: 'cached_safe_response' };
  }
  return { status: 'OK', latencyMs, data: 'live_response' };
}

console.log('Normal:', callWithChaos(80));
console.log('Chaos 600ms injected:', callWithChaos(600));`
    },
    {
      title: 'Multi-Region Health Check & Failover',
      lang: 'javascript',
      code: `function selectActiveRegion(regions) {
  const healthy = regions.filter(r => r.healthy && r.replicationLagSec < 5);
  if (healthy.length === 0) return { action: 'EMERGENCY_MAINTENANCE', region: null };
  healthy.sort((a, b) => a.priority - b.priority);
  return { action: 'ROUTE_TRAFFIC', region: healthy[0].name };
}

console.log(selectActiveRegion([
  { name: 'ap-southeast-1', priority: 1, healthy: false, replicationLagSec: 0 },
  { name: 'ap-northeast-1', priority: 2, healthy: true, replicationLagSec: 1.2 }
]));`
    }
  ],
  challenge: {
    title: 'Thiết kế Game Day cho hệ thống Thanh toán',
    description: 'Bạn cần tổ chức buổi Game Day đầu tiên cho hệ thống ví điện tử đang chạy trên 2 Availability Zones mà không làm mất tiền hoặc gián đoạn user thật.',
    steps: [
      'Xác định Steady State (ví dụ: tỷ lệ thanh toán thành công >= 99.9%, p99 latency < 400ms).',
      'Chọn kịch bản tiêm lỗi: ngắt kết nối tới Redis Cache hoặc 1 node Read Replica.',
      'Thiết lập Abort Condition và đo thời gian hệ thống tự phục hồi (Actual RTO).'
    ],
    rubric: [
      'Có tiêu chí dừng khẩn cấp (Abort Condition) rõ ràng.',
      'Kiểm chứng được cả hệ thống lẫn quy trình cảnh báo (Alerting & On-call Runbook).',
      'Ghi nhận Action Items để vá các điểm yếu phát hiện sau Game Day.'
    ]
  },
  quiz: [
    {
      q: 'RPO (Recovery Point Objective) đo lường điều gì?',
      options: [
        'Thời gian tối đa để khôi phục hệ thống sau sự cố',
        'Lượng dữ liệu tối đa chấp nhận bị mất tính theo thời gian (ví dụ: 5 phút dữ liệu)',
        'Số lượng kỹ sư trực on-call',
        'Tốc độ mạng giữa 2 Region'
      ],
      answer: 1,
      explain: 'RPO xác định khoảng thời gian dữ liệu có thể bị mất giữa lần backup/replicate cuối cùng và thời điểm xảy ra sự cố.'
    },
    {
      q: 'Sự khác biệt giữa Pilot Light và Warm Standby là gì?',
      options: [
        'Pilot Light chỉ bật sẵn dữ liệu/DB core (compute tắt), còn Warm Standby chạy sẵn một bản thu nhỏ của toàn bộ hệ thống',
        'Pilot Light đắt hơn Active-Active',
        'Warm Standby không cần database',
        'Cả hai đều không hỗ trợ failover sang Region khác'
      ],
      answer: 0,
      explain: 'Warm Standby duy trì bản sao thu nhỏ đang chạy nên RTO nhanh hơn Pilot Light, đổi lại chi phí vận hành cao hơn một chút.'
    },
    {
      q: 'Nguyên tắc an toàn quan trọng nhất khi thực hiện Chaos Engineering trên Production là gì?',
      options: [
        'Tắt toàn bộ hệ thống vào giờ cao điểm để test',
        'Giới hạn Blast Radius (phạm vi ảnh hưởng) và luôn có điều kiện dừng khẩn cấp (Abort Condition)',
        'Không thông báo cho ai biết',
        'Xóa database thật để xem có restore được không'
      ],
      answer: 1,
      explain: 'Chaos Engineering là thí nghiệm có kiểm soát, luôn phải giới hạn blast radius và sẵn sàng rollback/abort ngay lập tức.'
    },
    {
      q: 'Tại sao cần diễn tập DR (Game Days) định kỳ thay vì chỉ viết tài liệu Runbook?',
      options: [
        'Để kiểm chứng thực tế RTO/RPO, phát hiện backup lỗi hoặc cấu hình lệch (config drift) trước khi thảm họa thật xảy ra',
        'Để tăng hóa đơn cloud',
        'Vì Runbook không thể lưu trên Git',
        'Để thay thế unit test'
      ],
      answer: 0,
      explain: 'Rất nhiều sự cố DR thất bại vì backup hỏng, thiếu quyền IAM hoặc DNS TTL quá cao — những lỗi chỉ lộ ra khi diễn tập thực tế.'
    }
  ]
};
