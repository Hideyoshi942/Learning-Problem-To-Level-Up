export default {
  slug: 'cloud-infra-architecture',
  order: 3,
  emoji: '☁️',
  title: 'Cloud & Infrastructure Architecture',
  subtitle: 'Multi-AZ vs Multi-Region, Active-Active, VPC Zero-Trust, CDN/Edge, Managed DB & FinOps',
  summary: 'Thiết kế hạ tầng cloud có độ sẵn sàng cao (High Availability), bảo mật theo lớp (Zero-Trust VPC) và tối ưu chi phí vận hành (FinOps).',
  concepts: [
    {
      title: 'Multi-AZ vs Multi-Region',
      summary: 'Multi-AZ bảo vệ khỏi lỗi phần cứng/mất điện tại 1 Data Center; Multi-Region bảo vệ khỏi thảm họa toàn vùng địa lý và giảm latency cho user toàn cầu.',
      details: [
        'Multi-AZ: Độ trễ giữa các AZ rất thấp (<1-2ms), phù hợp cho Synchronous Replication của RDBMS (RDS Multi-AZ).',
        'Multi-Region: Độ trễ cao (50-200ms), chi phí truyền dữ liệu (Cross-region data transfer) đắt, thường dùng Asynchronous Replication và DNS routing (Route53).'
      ]
    },
    {
      title: 'Active-Active vs Active-Passive',
      summary: 'Active-Active phục vụ traffic ở mọi node/region đồng thời; Active-Passive giữ 1 bên standby chỉ nhận traffic khi bên chính gặp sự cố.',
      details: [
        'Active-Passive: Đơn giản, tránh xung đột dữ liệu (split-brain), nhưng lãng phí tài nguyên standby và có RTO (Recovery Time Objective) vài phút.',
        'Active-Active: RTO gần như bằng 0, tận dụng 100% tài nguyên, nhưng rất phức tạp khi xử lý conflict dữ liệu đa vùng (CRDTs, Last-Write-Wins).'
      ]
    },
    {
      title: 'VPC, Subnets & Zero-Trust Networking',
      summary: 'Phân tách mạng theo lớp: Public Subnet (ALB/NAT) -> Private Subnet (App/Containers) -> Isolated Subnet (Database).',
      details: [
        'Database và Internal Services tuyệt đối không có Public IP.',
        'Zero-Trust: Không mặc định tin tưởng traffic nội bộ; áp dụng mTLS (Service Mesh), Security Groups theo nguyên tắc Least Privilege và IAM Roles thay vì hardcode credentials.'
      ]
    },
    {
      title: 'CDN & Edge Computing',
      summary: 'Đưa static assets, cache API response và thậm chí logic xác thực/routing ra gần người dùng nhất tại các Edge PoPs.',
      details: [
        'Giảm 60-80% tải cho Origin server và cải thiện TTFB (Time to First Byte).',
        'Lưu ý chiến lược Cache Invalidation (Cache-Control, Stale-While-Revalidate, Surrogate Keys).'
      ]
    },
    {
      title: 'Managed DB vs Self-Hosted',
      summary: 'Ưu tiên Managed Services (RDS, Cloud SQL, DynamoDB) trừ khi có yêu cầu đặc thù về kernel/extension hoặc chi phí ở quy mô cực lớn.',
      details: [
        'Managed DB giải phóng team khỏi việc vá lỗi OS, setup automated backup, point-in-time recovery (PITR) và failover.',
        'Self-hosted trên EC2/K8s chỉ hợp lý khi cần custom plugin đặc biệt hoặc đội ngũ DBA/SRE rất mạnh.'
      ]
    },
    {
      title: 'FinOps & Right-Sizing',
      summary: 'Quản trị chi phí Cloud chủ động: đo lường unit economics (chi phí trên mỗi 1000 requests) thay vì chỉ nhìn tổng hóa đơn.',
      details: [
        'Right-sizing CPU/RAM dựa trên metrics thực tế, dùng Spot Instances cho stateless/batch workloads, Reserved Instances/Savings Plans cho baseline.',
        'Cảnh giác các chi phí ẩn: NAT Gateway data processing, Cross-AZ data transfer, và log retention không giới hạn.'
      ]
    }
  ],
  diagram: {
    title: 'Kiến trúc AWS Multi-AZ Chuẩn Production (3-Tier VPC)',
    nodes: [
      { id: 'cdn', label: 'CloudFront CDN + WAF', desc: 'Chặn DDoS, Cache Static', layer: 'edge' },
      { id: 'alb', label: 'Application Load Balancer', desc: 'Public Subnet (AZ-a & AZ-b)', layer: 'edge' },
      { id: 'app1', label: 'App Cluster (AZ-a)', desc: 'Private Subnet - Auto Scaling', layer: 'app' },
      { id: 'app2', label: 'App Cluster (AZ-b)', desc: 'Private Subnet - Auto Scaling', layer: 'app' },
      { id: 'db_p', label: 'RDS Primary (AZ-a)', desc: 'Isolated Subnet', layer: 'data' },
      { id: 'db_s', label: 'RDS Standby (AZ-b)', desc: 'Sync Replication', layer: 'data' }
    ],
    flows: [
      ['cdn', 'alb', 'HTTPS'],
      ['alb', 'app1', 'Route 50%'],
      ['alb', 'app2', 'Route 50%'],
      ['app1', 'db_p', 'Read/Write'],
      ['app2', 'db_p', 'Read/Write'],
      ['db_p', 'db_s', 'Sync Replication']
    ]
  },
  demos: [
    {
      title: 'Multi-AZ Failover Simulator (Sync)',
      description: 'Mô phỏng quá trình Load Balancer phát hiện node lỗi qua Health Check và tự động chuyển traffic sang AZ còn lại.',
      code: `var nodes = [
  { id: 'app-az-a', az: 'us-east-1a', healthy: true, requests: 0 },
  { id: 'app-az-b', az: 'us-east-1b', healthy: true, requests: 0 }
];

function routeRequest(reqId) {
  var healthyNodes = nodes.filter(function(n) { return n.healthy; });
  if (healthyNodes.length === 0) {
    return '503 Service Unavailable';
  }
  var target = healthyNodes[reqId % healthyNodes.length];
  target.requests += 1;
  return 'Req #' + reqId + ' -> ' + target.id + ' (' + target.az + ')';
}

console.log(routeRequest(1));
console.log(routeRequest(2));
console.log('--- Simulating AZ-a Outage ---');
nodes[0].healthy = false;
console.log(routeRequest(3));
console.log(routeRequest(4));
console.log('Final stats:', nodes);`
    },
    {
      title: 'Cloud FinOps: On-Demand vs Savings Plan vs Spot',
      description: 'Tính toán chi phí hàng tháng khi kết hợp Reserved/Savings Plan cho baseline và Spot cho burst traffic.',
      code: `function calculateMonthlyComputeCost(baselineInstances, burstInstances, onDemandHourly) {
  var hoursPerMonth = 730;
  var savingsPlanDiscount = 0.35; // 35% off
  var spotDiscount = 0.70;        // 70% off

  var allOnDemand = (baselineInstances + burstInstances) * onDemandHourly * hoursPerMonth;
  var optimizedCost =
    (baselineInstances * onDemandHourly * (1 - savingsPlanDiscount) * hoursPerMonth) +
    (burstInstances * onDemandHourly * (1 - spotDiscount) * hoursPerMonth);

  return {
    allOnDemandUSD: '$' + allOnDemand.toFixed(0),
    optimizedUSD: '$' + optimizedCost.toFixed(0),
    monthlySavingsUSD: '$' + (allOnDemand - optimizedCost).toFixed(0)
  };
}

console.log('10 baseline + 6 burst instances ($0.20/hr):');
console.log(calculateMonthlyComputeCost(10, 6, 0.20));`
    }
  ],
  caseStudy: {
    title: 'Giảm 45% hóa đơn AWS nhờ sửa lỗi Cross-AZ & NAT Gateway',
    context: 'Một công ty SaaS B2B thấy hóa đơn AWS tăng vọt $12,000/tháng ở mục Data Transfer dù lượng user không đổi.',
    problem: 'Các microservice trong EKS gọi chéo nhau qua Public ALB (đi ra NAT Gateway rồi quay lại) và Kafka consumer đọc dữ liệu từ broker ở AZ khác.',
    solution: [
      'Bật VPC Endpoints (Gateway/Interface) cho S3 và DynamoDB để traffic không đi qua NAT Gateway.',
      'Cấu hình Topology Aware Routing (K8s) và Kafka rack-awareness để ưu tiên giao tiếp nội bộ trong cùng AZ.',
      'Kết quả: Tiết kiệm $5,400/tháng ngay lập tức mà không cần giảm cấu hình server.'
    ]
  },
  quiz: [
    {
      question: 'Trong thiết kế VPC chuẩn 3 tầng, Database nên được đặt ở đâu?',
      options: [
        'Public Subnet để dev dễ SSH vào debug',
        'Private/Isolated Subnet không có Public IP và không có route trực tiếp ra Internet',
        'Ngay trên máy chủ chạy Nginx Reverse Proxy',
        'Trong cùng subnet với Application Load Balancer'
      ],
      answer: 1,
      explain: 'Database phải nằm trong Isolated/Private Subnet để giảm bề mặt tấn công (attack surface), chỉ cho phép App Subnet truy cập qua Security Group.'
    },
    {
      question: 'Điểm khác biệt chính giữa Multi-AZ và Multi-Region là gì?',
      options: [
        'Multi-AZ dùng để chống lỗi 1 Data Center với latency cực thấp; Multi-Region chống thảm họa toàn vùng địa lý',
        'Multi-AZ đắt hơn Multi-Region gấp 10 lần',
        'Multi-Region không cần đồng bộ dữ liệu',
        'Multi-AZ chỉ dùng cho Static Website'
      ],
      answer: 0,
      explain: 'Các AZ nằm trong cùng 1 Region (cách nhau vài km, latency < 2ms), còn Multi-Region trải rộng các châu lục/quốc gia.'
    },
    {
      question: 'Chiến lược FinOps nào phù hợp nhất cho workload xử lý batch/stateless có thể chịu được gián đoạn?',
      options: [
        'Mua Dedicated Hosts',
        'Dùng On-Demand Instances 100%',
        'Dùng Spot Instances kết hợp cơ chế checkpoint/retry',
        'Tăng kích thước ổ cứng EBS lên tối đa'
      ],
      answer: 2,
      explain: 'Spot Instances rẻ hơn 60-80% so với On-Demand và rất lý tưởng cho batch jobs hoặc stateless workers có thể bị thu hồi bất ngờ.'
    },
    {
      question: 'Nhược điểm lớn nhất của mô hình Active-Active Multi-Region đối với Database ghi (Write) là gì?',
      options: [
        'RTO quá chậm (mất hàng giờ)',
        'Xử lý xung đột dữ liệu (write conflicts) và độ trễ đồng bộ xuyên vùng',
        'Không thể sử dụng CDN',
        'Lãng phí 50% tài nguyên server ở trạng thái chờ'
      ],
      answer: 1,
      explain: 'Khi cho phép ghi đồng thời ở nhiều Region, việc giải quyết xung đột dữ liệu (conflict resolution) và đảm bảo consistency là thách thức kỹ thuật lớn nhất.'
    }
  ]
};
