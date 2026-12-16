export default {
  slug: 'k8s-networking-cni-ebpf-ovn',
  order: 13,
  title: 'Networking Internals: CNI/eBPF, OVN-Kubernetes, Service Mesh & DNS Tuning',
  emoji: '🕸️',
  description:
    'Đi sâu vào tầng mạng Linux/CNI (`veth`, BGP, eBPF Cilium), OVN-Kubernetes (`EgressIP`, `EgressFirewall`, `Multus`), Service Mesh mTLS và tối ưu `ndots:5`.',
  project: {
    name: 'eBPF/OVN Egress Control & CoreDNS ndots Tuning',
    desc: 'Phân tích luồng gói tin CNI, cấu hình EgressIP/VirtualService và khắc phục nghẽn CoreDNS do ndots:5.',
  },
  problems: [
    {
      icon: '🐢',
      title: 'CoreDNS quá tải CPU khi app gọi API bên ngoài liên tục',
      desc: 'Cấu hình mặc định `ndots:5` khiến mỗi domain ngoài (như `api.stripe.com`) bị thử qua 4 search domain nội bộ trước khi query thật.',
    },
    {
      icon: '🧱',
      title: 'Đối tác chỉ cho whitelist 1 IP cố định nhưng Pod lại chạy trên nhiều Node',
      desc: 'Thiếu `EgressIP` (OVN-Kubernetes) khiến traffic ra ngoài mang IP ngẫu nhiên của từng Worker Node.',
    },
    {
      icon: '📉',
      title: '`kube-proxy` chế độ `iptables` chậm khi cluster có > 5.000 Services',
      desc: 'Duyệt danh sách rule `iptables` tuyến tính O(n) làm tăng độ trễ kết nối; cần chuyển sang `IPVS` hoặc `eBPF` (Cilium).',
    },
  ],
  concepts: [
    {
      name: 'CNI Internals (veth, Bridge, BGP & Cilium eBPF)',
      icon: '🔌',
      explain:
        'Mỗi Pod có network namespace nối ra host qua cặp `veth`. **Calico** có thể dùng BGP đẩy route thẳng ra router vật lý. **Cilium** dùng **eBPF** xử lý gói tin ngay trong Linux kernel, thay thế `kube-proxy` với hiệu năng O(1).',
      tip: 'eBPF giúp quan sát luồng mạng L3/L4/L7 (Hubble) mà không cần gắn sidecar.',
      example: 'cilium status --brief',
    },
    {
      name: 'OVN-Kubernetes (EgressIP, EgressFirewall & Multus)',
      icon: '🛣️',
      explain:
        'CNI mặc định của OpenShift 4 dùng Geneve overlay. `EgressIP` gắn IP cố định cho toàn bộ traffic đi ra của một Namespace; `EgressFirewall` chặn/mở domain/CIDR chiều đi ra; `Multus` gắn thêm card mạng phụ (VLAN/SR-IOV) cho Pod.',
      tip: 'Dùng `EgressIP` khi tích hợp ngân hàng/đối tác yêu cầu IP whitelist cố định.',
      example: 'kind: EgressIP\nspec:\n  egressIPs: ["10.0.10.50"]',
    },
    {
      name: 'Service Mesh (Istio / OpenShift Service Mesh)',
      icon: '🕸️',
      explain:
        'Tiêm Envoy proxy (hoặc Ambient mode) để có **mTLS tự động** giữa mọi service, **Canary traffic splitting** (90/10), retry, circuit breaking và distributed tracing mà không sửa code app.',
      tip: 'Chỉ bật Service Mesh cho các service cần mTLS/traffic control; tránh bật bừa bãi gây tốn RAM/CPU.',
      example: 'weight: 90 (v1) / weight: 10 (v2)',
    },
    {
      name: 'CoreDNS `ndots:5` Trap & NodeLocal DNSCache',
      icon: '🧭',
      explain:
        'K8s mặc định đặt `ndots:5` trong `/etc/resolv.conf`. Tên miền có ít hơn 5 dấu chấm (vd `api.github.com`) sẽ bị nối thêm các search suffix nội bộ trước, gây nhân 5 lần số DNS query.',
      tip: 'Giảm `ndots: 2` trong `dnsConfig` của Pod hoặc cài `NodeLocal DNSCache` trên mỗi Node.',
      example: 'dnsConfig:\n  options:\n    - { name: "ndots", value: "2" }',
    },
    {
      name: 'Conntrack Table & Network Debugging',
      icon: '🔧',
      explain:
        'Linux `nf_conntrack` theo dõi trạng thái kết nối NAT. Nếu bảng này đầy dưới tải cao, gói tin bị drop âm thầm. Theo dõi metric `node_nf_conntrack_entries` và `conntrack -S`.',
      tip: 'Dùng `tcpdump` hoặc `cilium monitor` khi cần bắt gói tin thực tế giữa các Node.',
      example: 'cat /proc/sys/net/netfilter/nf_conntrack_count',
    },
  ],
  diagram: {
    title: 'Đường đi gói tin qua CNI eBPF / OVN & Service Mesh',
    caption: 'Pod eth0 -> veth -> eBPF/OVN -> Service Mesh mTLS -> External EgressIP',
    nodes: [
      { id: 'pod', label: 'Pod (eth0 + Envoy)', desc: 'App + mTLS sidecar', layer: 'l1' },
      { id: 'veth', label: 'veth pair -> Host', desc: 'Nối netns vào Node', layer: 'l2' },
      { id: 'cni', label: 'Cilium eBPF / OVN-K8s', desc: 'Routing + Policy O(1)', layer: 'l2' },
      { id: 'ext', label: 'EgressIP / External API', desc: 'DNS ndots tuned', layer: 'l3' },
    ],
    flows: [
      ['pod', 'veth', 'Packet out'],
      ['veth', 'cni', 'eBPF / Geneve'],
      ['cni', 'ext', 'SNAT to EgressIP'],
    ],
  },
  demos: [
    {
      id: 'k8s-dnsconfig-ndots',
      label: 'YAML: Tối ưu ndots trong Pod dnsConfig',
      language: 'yaml',
      code: `apiVersion: v1
kind: Pod
metadata:
  name: payment-worker
spec:
  dnsConfig:
    options:
      - name: ndots
        value: "2"
  containers:
    - name: worker
      image: ghcr.io/acme/worker:1.0.0`,
    },
    {
      id: 'js-ndots-dns-sim',
      label: 'JS: Mô phỏng số DNS Query với ndots:5 vs ndots:2',
      language: 'javascript',
      code: `function countDnsLookups(domain, ndots) {
  const dots = (domain.match(/\\./g) || []).length;
  const searchDomains = 4; // ns.svc, svc, cluster.local, ec2.internal
  return dots < ndots ? searchDomains + 1 : 1;
}

console.log('api.stripe.com (ndots=5):', countDnsLookups('api.stripe.com', 5), 'queries');
console.log('api.stripe.com (ndots=2):', countDnsLookups('api.stripe.com', 2), 'query');`,
    },
  ],
  caseStudy: {
    id: 'case-coredns-ndots-overload',
    title: 'Xử lý CoreDNS CPU 100% và Timeout gọi API ngoài',
    scenario:
      'Một service crawler gọi hàng nghìn domain ngoài mỗi giây làm CoreDNS trên cluster tăng CPU lên 100% và xuất hiện lỗi `i/o timeout` ngẫu nhiên.',
    context: ['Pod dùng dnsConfig mặc định (ndots:5)', 'Không có NodeLocal DNSCache'],
    steps: [
      {
        title: 'Giải thích nguyên nhân từ `ndots:5`',
        prompt: 'Tại sao gọi domain ngoài như `example.com` lại tạo ra tới 5 DNS query?',
        hint: 'Số dấu chấm (1) < `ndots` (5) nên resolver thử nối 4 search domain nội bộ trước.',
      },
      {
        title: 'Đề xuất 2 giải pháp tối ưu',
        prompt: 'Làm thế nào giảm 80% tải cho CoreDNS?',
        hint: 'Đặt `ndots: "2"` trong `dnsConfig` (hoặc thêm dấu chấm cuối `example.com.`) và triển khai `NodeLocal DNSCache`.',
      },
    ],
    expertAnalysis:
      'Hạ `ndots` xuống `2` giúp các domain ngoài (`a.b.c`) được phân giải trực tiếp ở lần đầu tiên, kết hợp `NodeLocal DNSCache` cache DNS ngay trên từng Node để giảm tải cho CoreDNS trung tâm.',
    rubric: [
      'Giải thích đúng cơ chế `ndots:5` + search domains',
      'Đề xuất chỉnh `dnsConfig` (`ndots: 2`) hoặc trailing dot `.`',
      'Đề xuất triển khai `NodeLocal DNSCache`',
    ],
  },
  templates: [
    {
      id: 'tpl-lesson-13',
      title: 'Checklist & Lab Bài 13: Networking Internals',
      filename: '13-networking-cni-ebpf-ovn-servicemesh.md',
      content: `# Bài 13: Networking Internals
## Thứ cần nắm
- [ ] veth pair, Cilium eBPF vs iptables
- [ ] OVN-Kubernetes: EgressIP, EgressFirewall, Multus
- [ ] Service Mesh mTLS & Canary
- [ ] CoreDNS ndots:5 & NodeLocal DNSCache`,
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Trailing dot trong URL',
      body: 'Gọi `https://api.stripe.com.` (có dấu chấm cuối) ép resolver coi là FQDN tuyệt đối, bỏ qua toàn bộ search domain.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao cấu hình mặc định `ndots:5` có thể làm quá tải CoreDNS khi app gọi nhiều domain bên ngoài?',
      options: [
        'Vì CoreDNS không hỗ trợ IPv6',
        'Vì domain có ít hơn 5 dấu chấm sẽ bị thử nối thêm các search domain nội bộ trước khi query domain thật',
        'Vì Kubernetes chặn port 53',
        'Vì mỗi Pod chỉ được query 5 lần/giây',
      ],
      answer: 1,
      explain: 'Với `ndots:5`, `api.stripe.com` (2 dấu chấm) phải chạy qua toàn bộ `search` list trước khi gửi query gốc.',
    },
    {
      q: 'Tính năng nào của OVN-Kubernetes (OpenShift) giúp toàn bộ Pod trong một Namespace đi ra ngoài bằng 1 IP cố định?',
      options: ['NodePort', 'EgressIP', 'Ingress', 'Headless Service'],
      answer: 1,
      explain: '`EgressIP` gán IP nguồn cố định cho traffic đi ra khỏi cluster của Namespace/Pod được chọn.',
    },
    {
      q: 'Cilium cải thiện hiệu năng mạng Kubernetes so với `kube-proxy` chế độ `iptables` bằng công nghệ nào?',
      options: ['eBPF trong Linux kernel', 'Tắt toàn bộ NetworkPolicy', 'Dùng Docker Swarm', 'Tăng kích thước MTU lên 9000'],
      answer: 0,
      explain: 'Cilium dùng eBPF map O(1) thay cho chuỗi rule `iptables` O(n) khi số lượng Service lớn.',
    },
    {
      q: '`Multus CNI` được dùng trong trường hợp nào?',
      options: [
        'Khi muốn gắn nhiều network interface (ví dụ VLAN/SR-IOV) vào cùng một Pod',
        'Khi muốn thay thế etcd',
        'Khi muốn cài Helm chart',
        'Khi muốn nén Docker image',
      ],
      answer: 0,
      explain: 'Multus là meta-CNI cho phép Pod có nhiều card mạng song song với mạng mặc định của cluster.',
    },
  ],
}
