export default {
  slug: 'networking-http',
  order: 3,
  emoji: '🌐',
  title: 'Networking, HTTP & Web Protocols',
  subtitle: 'TCP/TLS, DNS, HTTP/1.1 vs 2 vs 3, CORS và Real-time (WS/SSE)',
  overview:
    'Mọi request từ trình duyệt đến backend đều đi qua DNS, TCP/QUIC, TLS và HTTP. Hiểu rõ tầng mạng giúp bạn tối ưu độ trễ (latency), debug lỗi CORS/timeout và chọn đúng giao thức real-time.',
  concepts: [
    {
      title: '1. TCP 3-Way Handshake & Connection Lifecycle',
      summary:
        'TCP đảm bảo truyền dữ liệu tin cậy, đúng thứ tự qua 3 bước bắt tay: SYN → SYN-ACK → ACK (tốn 1 RTT trước khi gửi dữ liệu).',
      keyPoints: [
        'Slow Start: TCP tăng dần congestion window sau mỗi RTT.',
        'Connection Pooling / Keep-Alive: tái sử dụng kết nối TCP để tránh tốn 1 RTT bắt tay cho mỗi HTTP request.',
        'TIME_WAIT khi đóng kết nối để tránh gói tin trễ làm hỏng kết nối mới.'
      ],
      tradeoff: 'TCP tin cậy nhưng gặp Head-of-Line (HoL) blocking: mất 1 gói tin làm toàn bộ stream phía sau phải chờ.'
    },
    {
      title: '2. TLS 1.3 Handshake & Bảo mật truyền tải',
      summary:
        'TLS mã hóa dữ liệu, xác thực server qua chứng chỉ số (CA) và đảm bảo toàn vẹn gói tin.',
      keyPoints: [
        'TLS 1.2 tốn 2 RTT; TLS 1.3 rút gọn xuống còn 1 RTT (và 0-RTT resumption cho kết nối lặp lại).',
        'Forward Secrecy (ECDHE): lộ private key server cũng không giải mã được traffic quá khứ.',
        'HTTPS là bắt buộc cho HTTP/2 trên trình duyệt và các Web API hiện đại.'
      ],
      tradeoff: '0-RTT trên TLS 1.3 có nguy cơ replay attack nên chỉ nên dùng cho idempotent request (GET).'
    },
    {
      title: '3. DNS Resolution & Caching',
      summary:
        'DNS dịch tên miền (api.example.com) thành địa chỉ IP qua chuỗi: Browser Cache → OS Cache → Recursive Resolver → Root → TLD → Authoritative.',
      keyPoints: [
        'TTL (Time To Live) quyết định thời gian cache bản ghi DNS.',
        'A record (IPv4), AAAA record (IPv6), CNAME (alias).',
        'DNS Prefetch (<link rel="dns-prefetch">) giúp giảm độ trễ cho domain bên thứ ba.'
      ],
      tradeoff: 'TTL cao giảm tải DNS và tăng tốc độ nhưng làm chậm quá trình failover/chuyển IP khi có sự cố.'
    },
    {
      title: '4. HTTP/1.1 vs HTTP/2 vs HTTP/3',
      summary:
        'Sự tiến hóa của HTTP tập trung vào giảm độ trễ và loại bỏ Head-of-Line blocking.',
      keyPoints: [
        'HTTP/1.1: 1 request/connection tại 1 thời điểm (pipelining ít dùng), trình duyệt mở tối đa ~6 kết nối/domain.',
        'HTTP/2: Multiplexing nhiều stream trên 1 kết nối TCP, nén header (HPACK), nhưng vẫn bị TCP HoL blocking.',
        'HTTP/3 (QUIC trên UDP): loại bỏ TCP HoL blocking, tích hợp sẵn TLS 1.3, chuyển mạng (WiFi → 4G) mượt mà nhờ Connection ID.'
      ],
      tradeoff: 'Một số firewall doanh nghiệp chặn UDP port 443 nên HTTP/3 cần fallback về HTTP/2.'
    },
    {
      title: '5. CORS & Preflight Request',
      summary:
        'Same-Origin Policy (SOP) chặn script đọc dữ liệu từ origin khác (scheme + host + port). CORS là cơ chế server cho phép ngoại lệ qua HTTP headers.',
      keyPoints: [
        'Simple request (GET/POST với form/text) gửi thẳng; Non-simple request (JSON, custom header, PUT/DELETE) gửi OPTIONS Preflight trước.',
        'Access-Control-Allow-Origin không được dùng * nếu Access-Control-Allow-Credentials: true.',
        'Access-Control-Max-Age giúp cache kết quả Preflight để giảm số lượng OPTIONS request.'
      ],
      tradeoff: 'Cấu hình CORS quá lỏng (* + credentials) tạo lỗ hổng bảo mật nghiêm trọng.'
    },
    {
      title: '6. WebSocket vs Server-Sent Events (SSE) vs Polling',
      summary:
        'Chọn cơ chế real-time dựa trên chiều giao tiếp và hạ tầng.',
      keyPoints: [
        'Short/Long Polling: đơn giản, tương thích mọi proxy nhưng tốn overhead header.',
        'SSE (EventSource): 1 chiều Server → Client qua HTTP chuẩn, tự động reconnect, lý tưởng cho AI streaming / notifications.',
        'WebSocket: 2 chiều full-duplex, độ trễ cực thấp, phù hợp cho chat, game, collaborative editing.'
      ],
      tradeoff: 'WebSocket stateful khó scale ngang hơn (cần sticky session hoặc Redis Pub/Sub); SSE bị giới hạn 6 kết nối/domain trên HTTP/1.1.'
    }
  ],
  demos: [
    {
      title: 'Ước lượng độ trễ kết nối: HTTP/1.1 vs HTTP/2 vs HTTP/3',
      description: 'Tính tổng thời gian (ms) để thiết lập kết nối và tải N tài nguyên với RTT cho trước.',
      code:
        "function estimateLatency(rttMs, resources) {\n" +
        "  const h1 = rttMs * 3 + Math.ceil(resources / 6) * rttMs; // TCP(1) + TLS1.2(2) + 6 parallel\n" +
        "  const h2 = rttMs * 2 + rttMs; // TCP(1) + TLS1.3(1) + Multiplexing(1)\n" +
        "  const h3 = rttMs * 1 + rttMs; // QUIC+TLS1.3(1) + Multiplexing(1)\n" +
        "  return { h1Ms: h1, h2Ms: h2, h3Ms: h3 };\n" +
        "}\n" +
        "console.log('RTT=50ms, 18 files:', estimateLatency(50, 18));\n" +
        "console.log('RTT=100ms, 24 files:', estimateLatency(100, 24));"
    },
    {
      title: 'Bộ kiểm tra CORS Preflight',
      description: 'Mô phỏng logic trình duyệt quyết định có gửi OPTIONS Preflight hay không.',
      code:
        "function needsPreflight(method, headers) {\n" +
        "  const simpleMethods = ['GET', 'HEAD', 'POST'];\n" +
        "  if (!simpleMethods.includes(method.toUpperCase())) return true;\n" +
        "  const safeHeaders = ['accept', 'accept-language', 'content-language', 'content-type'];\n" +
        "  for (const [k, v] of Object.entries(headers)) {\n" +
        "    const key = k.toLowerCase();\n" +
        "    if (!safeHeaders.includes(key)) return true;\n" +
        "    if (key === 'content-type' && !['text/plain', 'multipart/form-data', 'application/x-www-form-urlencoded'].includes(v.toLowerCase())) {\n" +
        "      return true;\n" +
        "    }\n" +
        "  }\n" +
        "  return false;\n" +
        "}\n" +
        "console.log('GET simple:', needsPreflight('GET', {}));\n" +
        "console.log('POST JSON:', needsPreflight('POST', { 'Content-Type': 'application/json' }));\n" +
        "console.log('DELETE:', needsPreflight('DELETE', {}));"
    }
  ],
  interactive: {
    title: 'Bộ tính RTT & Handshake Simulator',
    description: 'Nhập độ trễ RTT (ms) để xem chi phí bắt tay của TCP + TLS 1.2, TLS 1.3 và QUIC (HTTP/3).',
    placeholder: 'Nhập RTT (ms), ví dụ: 60',
    run: (val) => {
      const rtt = Number(val);
      if (!Number.isFinite(rtt) || rtt <= 0) return 'Vui lòng nhập số RTT dương (ms), ví dụ: 60';
      return [
        `RTT = ${rtt}ms:`,
        `- HTTP/1.1 + TLS 1.2 (Cold): ${rtt * 3}ms (1 TCP + 2 TLS)`,
        `- HTTP/2 + TLS 1.3 (Cold): ${rtt * 2}ms (1 TCP + 1 TLS)`,
        `- HTTP/3 QUIC (Cold): ${rtt}ms (1-RTT combined)`,
        `- HTTP/3 QUIC (0-RTT Resumption): 0ms handshake`
      ].join('\n');
    }
  },
  exercises: [
    {
      title: 'Sửa lỗi cấu hình CORS khi dùng Credentials',
      description: 'Hàm buildCorsHeaders trả về Access-Control-Allow-Origin: * cùng với Allow-Credentials: true, điều này bị trình duyệt chặn. Hãy sửa lại để trả về đúng origin hợp lệ.',
      buggyCode:
        "function buildCorsHeaders(origin) {\n" +
        "  return {\n" +
        "    'Access-Control-Allow-Origin': '*',\n" +
        "    'Access-Control-Allow-Credentials': 'true'\n" +
        "  };\n" +
        "}\n" +
        "console.log(JSON.stringify(buildCorsHeaders('https://app.example.com')));",
      expectedOutput: '{"Access-Control-Allow-Origin":"https://app.example.com","Access-Control-Allow-Credentials":"true"}',
      solution:
        "function buildCorsHeaders(origin) {\n" +
        "  return {\n" +
        "    'Access-Control-Allow-Origin': origin,\n" +
        "    'Access-Control-Allow-Credentials': 'true'\n" +
        "  };\n" +
        "}\n" +
        "console.log(JSON.stringify(buildCorsHeaders('https://app.example.com')));",
      hint: 'Thay dấu * bằng biến origin được truyền vào.'
    }
  ],
  quiz: [
    {
      question: 'HTTP/3 giải quyết vấn đề nào của HTTP/2?',
      options: [
        'Loại bỏ hoàn toàn nhu cầu sử dụng DNS',
        'Loại bỏ Head-of-Line blocking ở tầng TCP nhờ chạy trên QUIC (UDP)',
        'Cho phép gửi dữ liệu không cần mã hóa trên trình duyệt',
        'Tăng giới hạn số kết nối song song lên 100 kết nối TCP'
      ],
      answer: 1,
      explain: 'HTTP/2 vẫn chạy trên 1 kết nối TCP nên mất 1 gói tin sẽ block tất cả stream; HTTP/3 dùng QUIC trên UDP để các stream độc lập.'
    },
    {
      question: 'Request nào sau đây sẽ kích hoạt CORS Preflight (OPTIONS)?',
      options: [
        'GET https://api.other.com/items',
        'POST với Content-Type: text/plain',
        'POST với Content-Type: application/json',
        'HEAD https://api.other.com/health'
      ],
      answer: 2,
      explain: 'Content-Type: application/json không nằm trong danh sách simple content-type nên trình duyệt phải gửi OPTIONS Preflight.'
    },
    {
      question: 'Khi nào nên chọn Server-Sent Events (SSE) thay vì WebSocket?',
      options: [
        'Khi cần truyền dữ liệu nhị phân 2 chiều tốc độ cao cho game',
        'Khi chỉ cần server đẩy dữ liệu 1 chiều xuống client qua HTTP chuẩn (như AI streaming)',
        'Khi cần vượt qua giới hạn CORS mà không cần server cấu hình',
        'Khi client là ứng dụng UDP thuần'
      ],
      answer: 1,
      explain: 'SSE chạy trên HTTP chuẩn, hỗ trợ tự động reconnect và rất gọn nhẹ cho luồng dữ liệu 1 chiều từ server xuống client.'
    },
    {
      question: 'TLS 1.3 cải thiện tốc độ so với TLS 1.2 ở điểm nào?',
      options: [
        'Bỏ qua bước xác thực chứng chỉ CA',
        'Rút ngắn handshake từ 2 RTT xuống còn 1 RTT (hoặc 0-RTT khi resume)',
        'Không sử dụng mã hóa bất đối xứng',
        'Tự động nén toàn bộ ảnh PNG'
      ],
      answer: 1,
      explain: 'TLS 1.3 gộp các bước trao đổi khóa ngay trong lần gửi đầu tiên, giảm handshake xuống 1 RTT.'
    }
  ]
};
