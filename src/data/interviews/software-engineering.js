export default [
  {
    id: 'se-1',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Coding',
    questionVi: 'Khi nào bạn chọn Hash Map thay vì Two Pointers để giải bài toán tìm cặp phần tử có tổng bằng target?',
    questionEn: 'When would you choose a Hash Map over Two Pointers to solve a pair-sum problem?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-patterns' },
    timeLimitSec: 180,
    keyPoints: [
      'Hash Map đạt O(n) time và O(n) space trên mảng chưa sắp xếp, giữ nguyên index gốc.',
      'Two Pointers cần mảng đã sắp xếp (O(n log n) nếu phải sort) nhưng chỉ tốn O(1) space.',
      'Nếu cần trả về chỉ số ban đầu mà không được mutate mảng, Hash Map tiện hơn.'
    ],
    redFlags: [
      'Nói Two Pointers luôn nhanh hơn Hash Map trong mọi trường hợp.',
      'Quên rằng sort mảng làm thay đổi chỉ số ban đầu.'
    ],
    followUps: [
      'Nếu mảng có hàng tỷ phần tử và RAM hạn chế thì xử lý thế nào?',
      'Làm sao xử lý nếu có nhiều cặp trùng lặp cần trả về?'
    ],
    sampleFramework: 'So sánh Time/Space -> Nêu điều kiện mảng sorted -> Đề cập yêu cầu giữ nguyên index gốc.'
  },
  {
    id: 'se-2',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Giải thích tư duy Binary Search on Answer và cho một ví dụ thực tế.',
    questionEn: 'Explain the Binary Search on Answer pattern and give a concrete example.',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-patterns' },
    timeLimitSec: 240,
    keyPoints: [
      'Áp dụng khi không gian đáp án [low, high] có tính đơn điệu (monotonic).',
      'Viết hàm feasible(mid) kiểm tra xem giá trị mid có thỏa mãn ràng buộc trong O(n).',
      'Ví dụ: Koko Eating Bananas, Capacity To Ship Packages Within D Days.'
    ],
    redFlags: [
      'Nhầm lẫn với Binary Search tìm phần tử trong mảng sorted.',
      'Không chứng minh được tính đơn điệu của hàm feasible().'
    ],
    followUps: [
      'Độ phức tạp tổng thể là bao nhiêu?',
      'Làm sao tránh lỗi off-by-one ở điều kiện while (left < right)?'
    ],
    sampleFramework: 'Xác định khoảng [low, high] -> Chứng minh tính đơn điệu -> Viết feasible(mid) -> Thu hẹp khoảng.'
  },
  {
    id: 'se-3',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Sự khác biệt giữa BFS và DFS là gì? Khi nào dùng BFS thay vì DFS?',
    questionEn: 'What is the difference between BFS and DFS, and when should you prefer BFS?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-patterns' },
    timeLimitSec: 180,
    keyPoints: [
      'BFS dùng Queue, duyệt theo từng lớp (level-order), tìm đường đi ngắn nhất trên đồ thị không trọng số.',
      'DFS dùng Stack/Recursion, đi sâu hết nhánh, phù hợp backtracking, phát hiện chu trình, topological sort.',
      'Phải đánh dấu visited ngay khi đẩy vào Queue trong BFS.'
    ],
    redFlags: [
      'Dùng DFS để tìm đường đi ngắn nhất trên đồ thị không trọng số mà không duyệt hết.',
      'Quên đánh dấu visited dẫn đến vòng lặp vô tận.'
    ],
    followUps: [
      'Nếu đồ thị có trọng số dương khác nhau thì dùng thuật toán gì?',
      'Khi nào DFS bị Stack Overflow và cách khắc phục?'
    ],
    sampleFramework: 'Cấu trúc dữ liệu (Queue vs Stack) -> Bài toán phù hợp -> Độ phức tạp bộ nhớ.'
  },
  {
    id: 'se-4',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Process và Thread khác nhau như thế nào? Vì sao Context Switch giữa các Thread nhẹ hơn?',
    questionEn: 'How do Processes and Threads differ, and why is thread context switching lighter?',
    topicRef: { trackId: 'software-engineering', slug: 'os-concurrency' },
    timeLimitSec: 180,
    keyPoints: [
      'Process có không gian địa chỉ (virtual memory) riêng biệt; Thread dùng chung heap/code/data trong cùng Process.',
      'Thread context switch không cần đổi Page Table / flush TLB.',
      'Process an toàn hơn (cô lập lỗi), Thread giao tiếp nhanh hơn nhưng dễ race condition.'
    ],
    redFlags: [
      'Cho rằng mỗi Thread có Heap riêng hoàn toàn.',
      'Không biết về chi phí làm lạnh CPU cache khi context switch.'
    ],
    followUps: [
      'IPC (Inter-Process Communication) hoạt động qua những cơ chế nào?',
      'Tại sao Python có GIL và ảnh hưởng gì đến multi-threading?'
    ],
    sampleFramework: 'Định nghĩa & Bộ nhớ -> Cô lập & Giao tiếp -> Chi phí Context Switch.'
  },
  {
    id: 'se-5',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Event Loop trong Node.js / Browser xử lý Microtask và Macrotask theo thứ tự nào?',
    questionEn: 'In what order does the Event Loop process Microtasks and Macrotasks?',
    topicRef: { trackId: 'software-engineering', slug: 'os-concurrency' },
    timeLimitSec: 210,
    keyPoints: [
      'Code đồng bộ chạy trên Call Stack trước.',
      'Sau khi Call Stack rỗng, toàn bộ Microtask Queue (Promise.then, queueMicrotask) được xả sạch.',
      'Mỗi vòng lặp chỉ lấy 1 Macrotask (setTimeout, I/O), sau đó lại xả Microtask Queue.'
    ],
    redFlags: [
      'Nghĩ rằng setTimeout(..., 0) chạy trước Promise.then.',
      'Không nhận ra vòng lặp vô tận microtask sẽ làm treo UI/Event Loop (starvation).'
    ],
    followUps: [
      'Tác vụ CPU-bound nặng trên Event Loop gây hậu quả gì và xử lý ra sao?',
      'requestAnimationFrame chạy ở giai đoạn nào?'
    ],
    sampleFramework: 'Call Stack -> Xả hết Microtasks -> 1 Macrotask -> Lặp lại.'
  },
  {
    id: 'se-6',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Nêu 4 điều kiện Coffman gây ra Deadlock và cách phòng tránh thực tế trong hệ thống backend.',
    questionEn: 'What are the 4 Coffman conditions for Deadlock, and how do you prevent it in production?',
    topicRef: { trackId: 'software-engineering', slug: 'os-concurrency' },
    timeLimitSec: 240,
    keyPoints: [
      '4 điều kiện: Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.',
      'Cách thực tế nhất: phá vỡ Circular Wait bằng Lock Ordering (luôn lock theo ID tăng dần).',
      'Ngoài ra có thể dùng Lock Timeout hoặc Optimistic Locking (version column trong DB).'
    ],
    redFlags: [
      'Nhầm lẫn Deadlock với Race Condition.',
      'Chỉ biết lý thuyết 4 điều kiện nhưng không đưa ra được cách phòng tránh thực tế.'
    ],
    followUps: [
      'PostgreSQL phát hiện và xử lý Deadlock như thế nào?',
      'Optimistic Locking vs Pessimistic Locking khác nhau ra sao?'
    ],
    sampleFramework: 'Liệt kê 4 điều kiện -> Chọn phá vỡ Circular Wait -> Lock Ordering & Timeout.'
  },
  {
    id: 'se-7',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'So sánh HTTP/1.1, HTTP/2 và HTTP/3. Tại sao HTTP/3 chuyển sang dùng QUIC trên UDP?',
    questionEn: 'Compare HTTP/1.1, HTTP/2, and HTTP/3. Why does HTTP/3 use QUIC over UDP?',
    topicRef: { trackId: 'software-engineering', slug: 'networking-http' },
    timeLimitSec: 240,
    keyPoints: [
      'HTTP/1.1: 1 request/connection, phải mở nhiều kết nối TCP.',
      'HTTP/2: Multiplexing trên 1 TCP connection, nhưng vẫn bị TCP Head-of-Line (HoL) blocking.',
      'HTTP/3 (QUIC/UDP): các stream độc lập nên mất 1 gói tin không block stream khác, tích hợp TLS 1.3 (1-RTT/0-RTT).'
    ],
    redFlags: [
      'Nghĩ rằng UDP không tin cậy nên HTTP/3 cũng mất dữ liệu.',
      'Không biết về TCP Head-of-Line blocking trong HTTP/2.'
    ],
    followUps: [
      'Điều gì xảy ra nếu firewall doanh nghiệp chặn UDP port 443?',
      'Connection Migration trên HTTP/3 hoạt động nhờ đâu?'
    ],
    sampleFramework: 'Tiến hóa qua từng phiên bản -> Vấn đề HoL blocking -> Lợi ích QUIC.'
  },
  {
    id: 'se-8',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'CORS là gì? Khi nào trình duyệt gửi OPTIONS Preflight request?',
    questionEn: 'What is CORS, and when does the browser send an OPTIONS Preflight request?',
    topicRef: { trackId: 'software-engineering', slug: 'networking-http' },
    timeLimitSec: 180,
    keyPoints: [
      'CORS là cơ chế mở rộng của Same-Origin Policy do trình duyệt thực thi.',
      'Preflight (OPTIONS) gửi trước khi request không phải Simple Request (ví dụ: PUT/DELETE, Content-Type: application/json, custom header).',
      'Không được trả Access-Control-Allow-Origin: * khi Allow-Credentials: true.'
    ],
    redFlags: [
      'Nghĩ rằng CORS là lỗi do server chặn chứ không phải trình duyệt.',
      'Đề xuất tắt CORS bằng Access-Control-Allow-Origin: * cho mọi API có cookie.'
    ],
    followUps: [
      'Làm sao giảm số lượng OPTIONS request trên production?',
      'Tại sao Postman hoặc curl không bị lỗi CORS?'
    ],
    sampleFramework: 'Same-Origin Policy -> Simple vs Preflight -> Headers quan trọng & Bảo mật.'
  },
  {
    id: 'se-9',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'System Design',
    questionVi: 'Khi xây dựng tính năng thông báo real-time và AI chat streaming, bạn chọn WebSocket, SSE hay Long Polling?',
    questionEn: 'For real-time notifications and AI chat streaming, would you choose WebSocket, SSE, or Long Polling?',
    topicRef: { trackId: 'software-engineering', slug: 'networking-http' },
    timeLimitSec: 240,
    keyPoints: [
      'SSE (Server-Sent Events) tối ưu cho luồng 1 chiều Server → Client (AI streaming, notification), chạy trên HTTP chuẩn và tự reconnect.',
      'WebSocket phù hợp giao tiếp 2 chiều full-duplex độ trễ thấp (chat room, multiplayer game).',
      'Long Polling chỉ dùng làm fallback cho hạ tầng cũ.'
    ],
    redFlags: [
      'Luôn chọn WebSocket cho mọi bài toán real-time mà không xét chi phí stateful scaling.',
      'Không biết SSE tự động reconnect qua Last-Event-ID.'
    ],
    followUps: [
      'Scale WebSocket/SSE qua nhiều server instance như thế nào?',
      'Giới hạn 6 kết nối của SSE trên HTTP/1.1 xử lý ra sao?'
    ],
    sampleFramework: 'Phân tích chiều dữ liệu -> So sánh SSE vs WebSocket -> Chiến lược scale.'
  },
  {
    id: 'se-10',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích Critical Rendering Path và cách thẻ <script async> khác <script defer>.',
    questionEn: 'Explain the Critical Rendering Path and how <script async> differs from <script defer>.',
    topicRef: { trackId: 'software-engineering', slug: 'web-frontend-foundations' },
    timeLimitSec: 210,
    keyPoints: [
      'CRP: HTML -> DOM, CSS -> CSSOM, kết hợp thành Render Tree -> Layout -> Paint -> Composite.',
      'defer: tải song song, giữ nguyên thứ tự, chạy sau khi HTML parse xong.',
      'async: tải song song, chạy ngay khi tải xong (có thể làm gián đoạn parse HTML và không giữ thứ tự).'
    ],
    redFlags: [
      'Nói async và defer giống hệt nhau.',
      'Không biết CSS là render-blocking.'
    ],
    followUps: [
      'Layout Thrashing là gì và cách tránh?',
      'Thuộc tính CSS nào chỉ kích hoạt Composite mà không cần Layout/Paint?'
    ],
    sampleFramework: 'Các bước CRP -> Vai trò CSS/JS -> So sánh async vs defer.'
  },
  {
    id: 'se-11',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Làm thế nào để tối ưu 3 chỉ số Core Web Vitals (LCP, INP, CLS) cho một ứng dụng web thực tế?',
    questionEn: 'How would you optimize Core Web Vitals (LCP, INP, CLS) in a production web app?',
    topicRef: { trackId: 'software-engineering', slug: 'web-frontend-foundations' },
    timeLimitSec: 240,
    keyPoints: [
      'LCP (<= 2.5s): preload hero image, fetchpriority="high", SSR/CDN giảm TTFB.',
      'INP (<= 200ms): chia nhỏ Long Tasks (> 50ms), giảm JS bundle, tránh re-render thừa.',
      'CLS (<= 0.1): đặt width/height hoặc aspect-ratio cho ảnh/skeleton, tránh chèn DOM phía trên viewport.'
    ],
    redFlags: [
      'Nhầm FID (đã lỗi thời) với INP.',
      'Chỉ nói chung chung "nén ảnh" mà không nêu được kỹ thuật cụ thể cho từng chỉ số.'
    ],
    followUps: [
      'Dùng công cụ gì để đo Field Data (RUM) vs Lab Data?',
      'Vì sao SSR cải thiện LCP nhưng có thể ảnh hưởng đến INP nếu hydration nặng?'
    ],
    sampleFramework: 'Định nghĩa ngưỡng Good -> Hành động cụ thể cho LCP -> INP -> CLS.'
  },
  {
    id: 'se-12',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Phân biệt XSS và CSRF. Nên lưu JWT / Refresh Token ở đâu trên trình duyệt?',
    questionEn: 'Differentiate XSS and CSRF. Where should you store JWT / Refresh Tokens in the browser?',
    topicRef: { trackId: 'software-engineering', slug: 'web-frontend-foundations' },
    timeLimitSec: 240,
    keyPoints: [
      'XSS: chèn script độc chạy trên origin nạn nhân; chống bằng escape output, CSP, tránh dangerouslySetInnerHTML.',
      'CSRF: lợi dụng cookie tự động gửi từ site khác; chống bằng SameSite=Lax/Strict + CSRF token.',
      'Refresh Token nên lưu trong HttpOnly, Secure, SameSite Cookie để JS không đọc được.'
    ],
    redFlags: [
      'Khuyên lưu Refresh Token vào localStorage vì "tiện".',
      'Nhầm lẫn giữa XSS và CSRF.'
    ],
    followUps: [
      'Nếu dùng HttpOnly Cookie thì chống CSRF thế nào?',
      'Content-Security-Policy (CSP) hoạt động ra sao?'
    ],
    sampleFramework: 'Cơ chế tấn công XSS vs CSRF -> Cách phòng chống -> Chiến lược lưu Token.'
  },
  {
    id: 'se-13',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Giải thích nguyên lý Dependency Inversion (D trong SOLID) và cách áp dụng để code dễ viết Unit Test.',
    questionEn: 'Explain the Dependency Inversion Principle and how it makes code easier to unit test.',
    topicRef: { trackId: 'software-engineering', slug: 'clean-code-patterns' },
    timeLimitSec: 210,
    keyPoints: [
      'Module cấp cao (business logic) không nên phụ thuộc trực tiếp vào module cấp thấp (DB, HTTP), cả hai nên phụ thuộc vào abstraction.',
      'Áp dụng qua Dependency Injection (truyền repository/service vào constructor hoặc tham số hàm).',
      'Khi test chỉ cần inject Mock/Fake object mà không cần kết nối DB thật.'
    ],
    redFlags: [
      'Import trực tiếp DB client vào trong business logic và gọi thẳng.',
      'Nhầm lẫn Dependency Inversion với Dependency Injection.'
    ],
    followUps: [
      'Khi nào không nên tạo interface quá mức (over-engineering)?',
      'Strategy Pattern giúp thỏa mãn nguyên lý nào trong SOLID?'
    ],
    sampleFramework: 'Định nghĩa DIP -> Ví dụ thực tế với Repository -> Lợi ích cho Unit Test.'
  },
  {
    id: 'se-14',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Coding',
    questionVi: 'Làm thế nào để refactor một hàm có nhiều tầng if/else lồng nhau và lặp logic?',
    questionEn: 'How do you refactor a deeply nested if/else function with duplicated logic?',
    topicRef: { trackId: 'software-engineering', slug: 'clean-code-patterns' },
    timeLimitSec: 180,
    keyPoints: [
      'Dùng Guard Clauses (early return) cho các điều kiện lỗi/biên ở đầu hàm.',
      'Dùng Strategy Map (object/Map) thay cho chuỗi if/else hoặc switch-case dài.',
      'Tách các nhánh lặp lại thành helper function thuần túy (pure function).'
    ],
    redFlags: [
      'Gom mọi thứ vào một hàm mới nhưng vẫn giữ nguyên độ phức tạp.',
      'Refactor khi chưa có test bảo vệ hành vi cũ.'
    ],
    followUps: [
      'Rule of Three trong DRY nghĩa là gì?',
      'Immutability giúp ích gì khi refactor?'
    ],
    sampleFramework: 'Viết test bảo vệ -> Guard Clauses -> Strategy Map -> Tách helper.'
  },
  {
    id: 'se-15',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Quy trình Systematic Debugging của bạn khi gặp một bug khó tái hiện trên production?',
    questionEn: 'What is your systematic debugging process for a hard-to-reproduce production bug?',
    topicRef: { trackId: 'software-engineering', slug: 'engineering-craft' },
    timeLimitSec: 240,
    keyPoints: [
      'Thu thập bằng chứng: Structured Logs (theo traceId), Metrics, error stack trace.',
      'Tái hiện lỗi trong môi trường cô lập với input tối giản; dùng git bisect nếu là regression.',
      'Đặt giả thuyết, kiểm chứng từng bước, sửa tận gốc và thêm regression test.'
    ],
    redFlags: [
      'Đoán mò và sửa thử trực tiếp trên production.',
      'Sửa xong triệu chứng mà không tìm nguyên nhân gốc.'
    ],
    followUps: [
      'Git bisect hoạt động như thế nào?',
      'Làm sao tránh lộ dữ liệu nhạy cảm (PII) trong log?'
    ],
    sampleFramework: 'Thu thập Observability -> Tái hiện & Khoanh vùng -> Giả thuyết & Sửa -> Regression Test.'
  },
  {
    id: 'se-16',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một sự cố production bạn từng xử lý và cách bạn viết Blameless Post-mortem sau đó.',
    questionEn: 'Tell me about a production incident you handled and how you ran a blameless post-mortem.',
    topicRef: { trackId: 'software-engineering', slug: 'engineering-craft' },
    timeLimitSec: 300,
    keyPoints: [
      'Ưu tiên khôi phục dịch vụ (mitigate: rollback, feature flag) trước khi điều tra sâu.',
      'Post-mortem tập trung vào Timeline, Impact, 5 Whys Root Cause và Action Items cụ thể.',
      'Không đổ lỗi cá nhân; cải thiện quy trình/test/alert để hệ thống tự bảo vệ.'
    ],
    redFlags: [
      'Đổ lỗi cho đồng đội hoặc QA đã không test kỹ.',
      'Action item chung chung kiểu "lần sau cẩn thận hơn".'
    ],
    followUps: [
      'Làm sao đảm bảo Action Items từ Post-mortem thực sự được làm?',
      'Sự khác biệt giữa MTTD và MTTR là gì?'
    ],
    sampleFramework: 'STAR: Situation & Impact -> Mitigation -> Root Cause (5 Whys) -> Blameless Action Items.'
  }
];
