export default {
  slug: 'nfr-capacity-tradeoffs',
  order: 2,
  emoji: '⚖️',
  title: 'NFR, Capacity Planning & Trade-offs',
  subtitle: 'SLA/SLO/SLI, Availability Nines, Tail Latency, Back-of-the-Envelope & CAP/PACELC',
  summary: 'Chuyển hóa yêu cầu phi chức năng (NFR) thành con số kỹ thuật cụ thể: tính toán downtime, ước lượng QPS/Storage/Bandwidth và đánh đổi CAP/PACELC.',
  concepts: [
    {
      title: 'SLI, SLO, SLA & Error Budget',
      summary: 'Bộ 3 chỉ số đo lường độ tin cậy: SLI (chỉ số thực tế), SLO (mục tiêu nội bộ), SLA (cam kết hợp đồng với khách hàng).',
      details: [
        'SLI (Service Level Indicator): Tỷ lệ request thành công (2xx/3xx), hoặc % request có latency < 200ms.',
        'SLO (Service Level Objective): Ngưỡng mục tiêu, ví dụ 99.9% request thành công trong 30 ngày.',
        'Error Budget = 100% - SLO. Nếu SLO là 99.9%, Error Budget là 0.1% (~43.2 phút/tháng). Hết budget thì đóng băng release tính năng để tập trung sửa độ ổn định.'
      ]
    },
    {
      title: 'Availability Nines',
      summary: 'Mỗi số "9" thêm vào làm giảm 10 lần downtime cho phép nhưng chi phí hạ tầng thường tăng theo cấp số nhân.',
      details: [
        '99% (Two nines): ~3.65 ngày downtime/năm (~7.2 giờ/tháng).',
        '99.9% (Three nines): ~8.76 giờ downtime/năm (~43.2 phút/tháng).',
        '99.99% (Four nines): ~52.6 phút downtime/năm (~4.3 phút/tháng).',
        '99.999% (Five nines): ~5.26 phút downtime/năm (~26 giây/tháng) — đòi hỏi Multi-Region Active-Active và tự động failover không cần con người.'
      ]
    },
    {
      title: 'Latency Percentiles (p50, p95, p99)',
      summary: 'Không bao giờ dùng giá trị trung bình (average) để đánh giá latency vì nó che giấu trải nghiệm tệ của nhóm user chậm nhất.',
      details: [
        'p50 (Median): 50% request nhanh hơn mức này.',
        'p95 / p99 (Tail Latency): 95% hoặc 99% request nhanh hơn mức này. Trong hệ thống phân tán, nếu 1 trang gọi 10 service song song, xác suất bị dính p99 của ít nhất 1 service là 1 - 0.99^10 ≈ 9.6%!'
      ]
    },
    {
      title: 'Back-of-the-Envelope Capacity Estimation',
      summary: 'Ước lượng nhanh QPS, Peak QPS, Storage và Bandwidth trong 5 phút trước khi chọn công nghệ.',
      details: [
        '1 ngày = 86,400 giây ≈ 10^5 giây (dùng để nhẩm nhanh: 1M requests/ngày ≈ 10 QPS).',
        'Peak QPS thường gấp 2x - 5x Average QPS.',
        'Storage: (Số record/ngày) * (Kích thước 1 record) * 365 * (Số năm lưu trữ) * (Replication factor).'
      ]
    },
    {
      title: 'CAP & PACELC Theorem',
      summary: 'Trong hệ thống phân tán, khi có Partition (P) xảy ra, phải chọn giữa Consistency (C) hoặc Availability (A).',
      details: [
        'CP (ví dụ: ZooKeeper, etcd, HBase, giao dịch ngân hàng): từ chối ghi nếu không đồng bộ được quorum.',
        'AP (ví dụ: Cassandra, DynamoDB, DNS): vẫn cho phép đọc/ghi dữ liệu có thể hơi cũ (eventual consistency).',
        'PACELC mở rộng CAP: Nếu không có Partition (Else), hệ thống vẫn phải đánh đổi giữa Latency (L) và Consistency (C).'
      ]
    },
    {
      title: 'Cost vs Reliability Trade-off',
      summary: 'Kiến trúc tốt không phải là kiến trúc đắt nhất, mà là kiến trúc đạt đúng SLO với chi phí tối ưu.',
      details: [
        'Tính toán ROI của mỗi số 9: nếu 1 giờ downtime mất $5,000, không nên chi $20,000/tháng để nâng từ 99.9% lên 99.99%.',
        'Áp dụng Tiered Reliability: Payment service cần 99.99%, nhưng Recommendation/Analytics chỉ cần 99%.'
      ]
    }
  ],
  demos: [
    {
      title: 'SLA Downtime & Error Budget Calculator',
      description: 'Tính toán chính xác số phút/giây downtime cho phép theo tháng và năm dựa trên số Nines.',
      code: `function calculateErrorBudget(sloPercent) {
  var minutesPerYear = 365 * 24 * 60;
  var minutesPerMonth = 30 * 24 * 60;
  var errorRatio = (100 - sloPercent) / 100;

  var yearlyDowntimeMin = minutesPerYear * errorRatio;
  var monthlyDowntimeMin = minutesPerMonth * errorRatio;

  return {
    slo: sloPercent + '%',
    yearlyDowntime: yearlyDowntimeMin.toFixed(2) + ' mins',
    monthlyDowntime: monthlyDowntimeMin.toFixed(2) + ' mins',
    monthlyDowntimeSec: (monthlyDowntimeMin * 60).toFixed(1) + ' secs'
  };
}

[99, 99.9, 99.95, 99.99, 99.999].forEach(function(slo) {
  console.log(calculateErrorBudget(slo));
});`
    },
    {
      title: 'Back-of-the-Envelope QPS & Storage Estimator',
      description: 'Ước lượng Average QPS, Peak QPS và dung lượng lưu trữ 5 năm cho một hệ thống social/e-commerce.',
      code: `function estimateCapacity(dau, avgReqPerUser, peakMultiplier, bytesPerRecord, retentionYears, replicationFactor) {
  var totalDailyRequests = dau * avgReqPerUser;
  var avgQps = totalDailyRequests / 86400;
  var peakQps = avgQps * peakMultiplier;

  var dailyBytes = totalDailyRequests * bytesPerRecord;
  var totalStorageGB = (dailyBytes * 365 * retentionYears * replicationFactor) / (1024 * 1024 * 1024);

  return {
    dailyRequests: totalDailyRequests.toLocaleString(),
    avgQps: Math.round(avgQps),
    peakQps: Math.round(peakQps),
    storage5YearsGB: totalStorageGB.toFixed(1) + ' GB'
  };
}

console.log('1M DAU, 20 req/day, 1KB/record, 5yr, 3x replica:');
console.log(estimateCapacity(1000000, 20, 3, 1024, 5, 3));`
    }
  ],
  interactive: {
    type: 'calculator',
    title: 'SLA Nines & Error Budget Calculator',
    description: 'Nhập % SLO mục tiêu để xem ngay thời gian downtime tối đa mỗi tháng/tuần.',
    inputLabel: 'SLO (%)',
    inputType: 'number',
    inputPlaceholder: '99.95',
    run(value) {
      const slo = Number(value)
      if (Number.isNaN(slo) || slo <= 0 || slo >= 100) return '⚠️ Nhập SLO trong khoảng (0, 100), ví dụ: 99.9 hoặc 99.95.'
      const errRatio = (100 - slo) / 100
      const monthMin = (30 * 24 * 60 * errRatio).toFixed(2)
      const yearMin = (365 * 24 * 60 * errRatio).toFixed(1)
      return `SLO ${slo}% → Error Budget: ${monthMin} phút/tháng (~${yearMin} phút/năm).`
    },
  },
  challenge: {
    title: 'Thiết kế hệ thống URL Shortener chịu tải 100M DAU',
    brief: 'Ước lượng capacity và đề xuất kiến trúc đáp ứng NFR cho dịch vụ rút gọn link quy mô lớn.',
    scale: '100M DAU, tỷ lệ Read:Write = 100:1, mỗi user tạo trung bình 0.1 link/ngày.',
    requirements: [
      'Availability: 99.99% (Four nines) cho luồng Redirect (Read).',
      'Latency: p99 < 50ms cho luồng Redirect.',
      'Lưu trữ link tối thiểu 5 năm.'
    ],
    steps: [
      'Tính Write QPS (10M writes/ngày ≈ 115 QPS, Peak ~350 QPS) và Read QPS (~11,500 QPS, Peak ~35,000 QPS).',
      'Tính Storage 5 năm với 500 bytes/record: ~10M * 500B * 365 * 5 ≈ 9.1 TB.',
      'Chọn Cache-Aside (Redis Cluster) lưu top 20% hot links để đạt p99 < 50ms.'
    ],
    rubric: [
      'Tính đúng Read/Write QPS và Storage',
      'Nhận diện được Read-heavy pattern và dùng Redis/CDN caching',
      'Giải thích được đánh đổi CP vs AP cho luồng Redirect (ưu tiên AP)'
    ]
  },
  quiz: [
    {
      question: 'Nếu SLO của hệ thống là 99.9% trong một tháng 30 ngày, Error Budget tối đa là bao nhiêu?',
      options: [
        'Khoảng 4.3 phút',
        'Khoảng 43.2 phút',
        'Khoảng 7.2 giờ',
        'Khoảng 26 giây'
      ],
      answer: 1,
      explain: '30 ngày = 43,200 phút. 0.1% của 43,200 phút là 43.2 phút.'
    },
    {
      question: 'Tại sao không nên dùng Average Latency mà phải dùng p95 hoặc p99?',
      options: [
        'Average Latency khó tính hơn p99',
        'Average che giấu các request bị chậm bất thường (tail latency) ảnh hưởng đến trải nghiệm user',
        'p99 luôn nhỏ hơn Average Latency',
        'Chỉ có p99 mới đo được bằng Prometheus'
      ],
      answer: 1,
      explain: 'Một số ít request chậm (ví dụ 2000ms) có thể bị làm mờ bởi hàng nghìn request 10ms khi tính trung bình, nhưng lại gây timeout hoặc trải nghiệm rất tệ.'
    },
    {
      question: 'Theo định lý PACELC, ngay cả khi mạng ổn định (không có Partition), hệ thống phân tán vẫn phải đánh đổi giữa:',
      options: [
        'Availability và Partition Tolerance',
        'Latency và Consistency',
        'Security và Scalability',
        'Throughput và Cost'
      ],
      answer: 1,
      explain: 'PACELC: If Partition (P), trade-off Availability (A) vs Consistency (C); Else (E), trade-off Latency (L) vs Consistency (C).'
    },
    {
      question: 'Với hệ thống có 8.64 triệu request mỗi ngày, Average QPS xấp xỉ bao nhiêu?',
      options: [
        '10 QPS',
        '100 QPS',
        '1,000 QPS',
        '10,000 QPS'
      ],
      answer: 1,
      explain: '1 ngày có 86,400 giây. 8,640,000 / 86,400 = 100 QPS.'
    }
  ]
};
