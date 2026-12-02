export default {
  slug: 'load-balancing-reverse-proxy-dns',
  order: 53,
  title: 'Load Balancing, Reverse Proxy & DNS',
  emoji: '⚖️',
  description:
    'L4 vs L7 Load Balancing (Nginx/Envoy/ALB/NLB), Algorithms (WRR, Least Conn, Power of Two Choices), TLS Termination & HTTP/2/HTTP/3 QUIC, Keep-Alive & Idle Timeout Alignment (502 fix), Health Checks & Slow Start, GeoDNS & Anycast.',
  project: 'Tối ưu cân bằng tải L4/L7, xử lý triệt để lỗi 502 Bad Gateway và định tuyến đa vùng',
  problems: [
    'Xuất hiện lỗi 502 Bad Gateway ngẫu nhiên dù backend vẫn khỏe do lệch Idle Timeout.',
    'Một server yếu hơn hoặc đang xử lý request nặng bị dồn thêm traffic vì dùng Round Robin thuần.',
    'Server vừa khởi động lại (cold JVM/cache) bị nhận 100% traffic ngay lập tức dẫn đến crash dây chuyền.'
  ],
  concepts: [
    {
      name: 'L4 vs L7 Load Balancing (NLB vs ALB / Nginx / Envoy)',
      icon: '🔀',
      explain:
        'L4 Load Balancer (AWS NLB, HAProxy TCP mode) chuyển tiếp gói tin theo IP/Port mà không giải mã HTTP, độ trễ cực thấp và chịu tải hàng triệu kết nối/giây. L7 Load Balancer (ALB, Nginx, Envoy) hiểu HTTP/gRPC nên có thể route theo URL path, header, cookie và thực hiện TLS Termination.',
      tip: 'Dùng NLB (L4) phía trước cho gRPC/WebSocket/TCP thuần hoặc khi cần IP tĩnh; dùng ALB/Nginx/Envoy (L7) cho HTTP routing, rate limit và auth.',
      example: `# Nginx L7 Reverse Proxy
upstream api_backend {
    least_conn;
    server 10.0.1.10:8080 max_fails=3 fail_timeout=10s;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
    keepalive 64;
}`
    },
    {
      name: 'Thuật toán cân bằng tải: WRR, Least Conn & P2C',
      icon: '⚖️',
      explain:
        'Weighted Round Robin (WRR) chia đều theo trọng số CPU/RAM. Least Connections gửi request tới node ít kết nối đang mở nhất, rất tốt khi thời gian xử lý request không đồng đều. Power of Two Choices (P2C) chọn ngẫu nhiên 2 node rồi lấy node ít tải hơn, tránh hiệu ứng bầy đàn (herd behavior) ở hệ thống lớn.',
      tip: 'Với microservice có độ trễ biến thiên (ví dụ endpoint export báo cáo xen kẽ endpoint ping), Least Conn hoặc P2C vượt trội hơn hẳn Round Robin.',
      example: `// Power of Two Choices (P2C):
// 1. Chọn ngẫu nhiên 2 backend A và B từ pool N node
// 2. So sánh activeConnections(A) vs activeConnections(B)
// 3. Gửi request tới node có ít kết nối hơn -> O(1) thay vì quét toàn bộ N node`
    },
    {
      name: 'TLS Termination & HTTP/2 / HTTP/3 (QUIC)',
      icon: '🔒',
      explain:
        'TLS Termination giải mã HTTPS tại Load Balancer/Edge để giảm tải CPU cho backend và tập trung quản lý chứng chỉ. HTTP/2 hỗ trợ multiplexing trên 1 kết nối TCP; HTTP/3 chạy trên QUIC (UDP) loại bỏ hoàn toàn TCP Head-of-Line Blocking trên mạng di động chập chờn.',
      tip: 'Bật TLS 1.3 (0-RTT / 1-RTT handshake) và HTTP/2 trên Edge/ALB để giảm đáng kể thời gian thiết lập kết nối.',
      example: `# Nginx bật HTTP/2 và TLS 1.3
listen 443 ssl http2;
ssl_protocols TLSv1.2 TLSv1.3;`
    },
    {
      name: 'Keep-Alive & Idle Timeout Alignment (Sửa lỗi 502)',
      icon: '🔌',
      explain:
        'Lỗi 502 Bad Gateway kinh điển xảy ra khi Backend đóng kết nối keep-alive (ví dụ Spring Boot/Tomcat mặc định 60s) đúng lúc Load Balancer (ví dụ AWS ALB mặc định 60s) vừa gửi request mới vào socket đó. Quy tắc vàng: Idle Timeout của Backend phải LỚN HƠN Idle Timeout của Load Balancer.',
      tip: 'Nếu ALB để `idle_timeout = 60s`, hãy đặt `server.tomcat.keep-alive-timeout=75s` (hoặc `keepalive_timeout 75s` trên Nginx upstream).',
      example: `# application.yml (Spring Boot)
server:
  tomcat:
    keep-alive-timeout: 75s
    max-keep-alive-requests: 1000`
    },
    {
      name: 'Health Checks & Slow Start',
      icon: '❤️',
      explain:
        'Active Health Check định kỳ gọi `/health/ready` (readiness) để kiểm tra DB/dependency, khác với `/health/live` (liveness). Slow Start tăng dần trọng số traffic từ 0% lên 100% trong 30-60 giây đầu khi instance mới lên để JVM JIT warm-up và connection pool ổn định.',
      tip: 'Không kiểm tra kết nối DB bên trong liveness probe vì nếu DB chập chờn, Kubernetes sẽ restart toàn bộ pod gây mất dịch vụ dây chuyền.',
      example: `# Readiness vs Liveness
# /actuator/health/liveness  -> chỉ check process còn sống
# /actuator/health/readiness -> check DB, Redis, Kafka sẵn sàng nhận traffic`
    },
    {
      name: 'GeoDNS & Anycast Routing',
      icon: '🌍',
      explain:
        'GeoDNS trả về IP của cụm server gần vị trí địa lý của người dùng nhất dựa trên IP resolver. Anycast gán cùng một địa chỉ IP cho nhiều PoP toàn cầu qua BGP; router mạng tự động đưa gói tin tới PoP gần nhất (Cloudflare, Route53, CDN đều dùng Anycast).',
      tip: 'Đặt DNS TTL hợp lý (30-60s) cho các record cần failover nhanh; TTL quá cao (86400s) khiến người dùng vẫn trỏ vào IP cũ khi region gặp sự cố.',
      example: `; GeoDNS routing ví dụ:
; User ở VN/SG -> 13.229.x.x (ap-southeast-1)
; User ở US    -> 54.183.x.x (us-west-1)`
    }
  ],
  demos: [
    {
      title: 'Java: Kiểm tra cấu hình Keep-Alive Timeout tránh lỗi 502',
      language: 'java',
      code: `public class TimeoutAlignmentDemo {
    static String checkAlignment(int lbIdleTimeoutSec, int backendKeepAliveSec) {
        if (backendKeepAliveSec <= lbIdleTimeoutSec) {
            return "RISK_502: Backend (" + backendKeepAliveSec + "s) <= LB (" + lbIdleTimeoutSec + "s)";
        }
        return "SAFE: Backend (" + backendKeepAliveSec + "s) > LB (" + lbIdleTimeoutSec + "s)";
    }

    public static void main(String[] args) {
        System.out.println(checkAlignment(60, 60));
        System.out.println(checkAlignment(60, 75));
    }
}`
    },
    {
      title: 'JavaScript: Mô phỏng Power of Two Choices (P2C)',
      language: 'javascript',
      code: `function pickNodeP2C(nodes, idxA, idxB) {
  const a = nodes[idxA % nodes.length];
  const b = nodes[idxB % nodes.length];
  return a.activeConns <= b.activeConns ? a : b;
}

const pool = [
  { id: 'node-1', activeConns: 18 },
  { id: 'node-2', activeConns: 3 },
  { id: 'node-3', activeConns: 25 }
];

console.log('Picked:', pickNodeP2C(pool, 0, 1));`
    }
  ],
  codingChallenges: [
    {
      id: 'lb-weighted-least-conn',
      title: 'Chọn Backend theo Weighted Least Connections',
      task:
        'Viết hàm selectBackend(nodes) nhận mảng các node `{ id, activeConns, weight, healthy }`. Chỉ xét các node có `healthy === true` và `weight > 0`. Tính tỷ lệ tải `score = activeConns / weight` và trả về `id` của node có `score` nhỏ nhất (nếu bằng nhau thì ưu tiên node có `weight` lớn hơn, rồi theo thứ tự xuất hiện). Nếu không có node nào khỏe mạnh, trả về `null`.',
      fnName: 'selectBackend',
      starterCode: `function selectBackend(nodes) {
  // TODO: Chọn healthy node có activeConns / weight nhỏ nhất
  return null;
}`,
      solution: `function selectBackend(nodes) {
  let best = null;
  let bestScore = Infinity;

  for (const node of nodes || []) {
    if (!node.healthy || node.weight <= 0) continue;
    const score = node.activeConns / node.weight;
    if (
      score < bestScore ||
      (score === bestScore && best && node.weight > best.weight)
    ) {
      best = node;
      bestScore = score;
    }
  }
  return best ? best.id : null;
}`,
      hint: 'Duyệt qua mảng nodes, bỏ qua node unhealthy hoặc weight <= 0, so sánh activeConns / weight.',
      testCases: [
        {
          name: 'Chọn node có tỷ lệ activeConns/weight thấp nhất',
          args: [
            [
              { id: 'n1', activeConns: 10, weight: 2, healthy: true },
              { id: 'n2', activeConns: 12, weight: 4, healthy: true },
              { id: 'n3', activeConns: 1, weight: 1, healthy: false }
            ]
          ],
          expected: 'n2'
        },
        {
          name: 'Không có node healthy trả về null',
          args: [
            [
              { id: 'n1', activeConns: 0, weight: 2, healthy: false }
            ]
          ],
          expected: null
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class WeightedLeastConn {
    public record Node(String id, int activeConns, int weight, boolean healthy) {}

    public static String selectBackend(List<Node> nodes) {
        // TODO: Select healthy node with lowest activeConns / weight
        return null;
    }
}`,
        solution: `import java.util.*;

public class WeightedLeastConn {
    public record Node(String id, int activeConns, int weight, boolean healthy) {}

    public static String selectBackend(List<Node> nodes) {
        Node best = null;
        double bestScore = Double.MAX_VALUE;
        for (Node node : nodes) {
            if (!node.healthy() || node.weight() <= 0) continue;
            double score = (double) node.activeConns() / node.weight();
            if (score < bestScore || (score == bestScore && best != null && node.weight() > best.weight())) {
                best = node;
                bestScore = score;
            }
        }
        return best != null ? best.id() : null;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'bestScore', label: 'So sánh bestScore để tìm node tải thấp nhất' },
            { pattern: 'healthy', label: 'Lọc node healthy' },
            { pattern: 'activeConns', label: 'Tính tỷ lệ dựa trên activeConns' },
            { pattern: 'weight', label: 'Chia cho weight của node' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class WeightedLeastConnTest {
    @Test
    void selectsLowestWeightedLoad() {
        List<WeightedLeastConn.Node> nodes = List.of(
            new WeightedLeastConn.Node("n1", 10, 2, true),
            new WeightedLeastConn.Node("n2", 12, 4, true),
            new WeightedLeastConn.Node("n3", 0, 2, false)
        );
        assertEquals("n2", WeightedLeastConn.selectBackend(nodes));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Bẫy 502 Bad Gateway do Idle Timeout bằng nhau',
      body: 'AWS ALB mặc định Idle Timeout là 60s, và nhiều server (Tomcat/Node.js/Nginx) cũng mặc định 60s hoặc 5s. Luôn cấu hình `backendKeepAliveTimeout > lbIdleTimeout` (ví dụ 75s > 60s) để tránh race condition đóng socket.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Tách biệt Liveness và Readiness Probe',
      body: 'Liveness chỉ kiểm tra process chưa bị deadlock. Readiness mới kiểm tra DB/Redis để Load Balancer tạm ngừng gửi traffic khi pod chưa sẵn sàng, tránh restart pod hàng loạt khi DB gặp sự cố.'
    }
  ],
  quiz: [
    {
      q: 'Nguyên nhân phổ biến gây lỗi 502 Bad Gateway ngẫu nhiên giữa Load Balancer và Backend là gì?',
      options: [
        'Backend đóng kết nối Keep-Alive trước hoặc đúng lúc Load Balancer gửi request vào socket đó',
        'Load Balancer dùng thuật toán Least Connections',
        'Backend bật TLS 1.3',
        'DNS TTL đặt quá thấp'
      ],
      answer: 0,
      explain:
        'Khi Keep-Alive Timeout của Backend <= Idle Timeout của LB, LB có thể tái sử dụng một kết nối vừa bị Backend đóng, gây lỗi 502.'
    },
    {
      q: 'Khi nào nên ưu tiên L4 Load Balancer (NLB) thay vì L7 (ALB)?',
      options: [
        'Khi cần độ trễ cực thấp, thông lượng TCP/UDP cực lớn hoặc passthrough TLS',
        'Khi cần route theo đường dẫn URL `/api/v1/*`',
        'Khi cần kiểm tra JWT header tại Load Balancer',
        'Khi cần nén Gzip/Brotli tại Load Balancer'
      ],
      answer: 0,
      explain:
        'L4 chỉ xử lý ở tầng Transport (IP/Port), không giải mã HTTP nên đạt hiệu năng cao nhất cho TCP/gRPC/WebSocket.'
    },
    {
      q: 'HTTP/3 (QUIC) giải quyết vấn đề gì của HTTP/2?',
      options: [
        'Loại bỏ TCP Head-of-Line Blocking khi mất gói tin trên mạng không ổn định',
        'Không cần sử dụng mã hóa TLS',
        'Thay thế hoàn toàn hệ thống DNS',
        'Tăng kích thước tối đa của header lên 1GB'
      ],
      answer: 0,
      explain:
        'HTTP/3 chạy trên UDP (QUIC), mỗi stream độc lập nên mất gói ở 1 stream không làm đứng các stream khác.'
    },
    {
      q: 'Slow Start trên Load Balancer có tác dụng gì?',
      options: [
        'Tăng dần lượng traffic vào instance mới khởi động để kịp warm-up JIT/cache',
        'Giảm tốc độ mạng của các client spam',
        'Tắt health check trong 5 phút đầu',
        'Chuyển toàn bộ traffic sang backup region'
      ],
      answer: 0,
      explain:
        'Slow Start tránh việc node vừa lên bị ngập request ngay lập tức khi JVM/connection pool chưa sẵn sàng.'
    },
    {
      q: 'Anycast khác GeoDNS ở điểm nào?',
      options: [
        'Nhiều PoP dùng chung một IP và BGP tự định tuyến tới PoP gần nhất',
        'Anycast chỉ hoạt động với IPv6',
        'GeoDNS nhanh hơn BGP trong mọi trường hợp',
        'Anycast yêu cầu client phải cài VPN'
      ],
      answer: 0,
      explain:
        'Anycast quảng bá cùng một IP prefix từ nhiều điểm trên toàn cầu qua BGP, không phụ thuộc vào DNS cache của client.'
    }
  ]
};
