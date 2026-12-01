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
  },
  {
    id: 'se-17',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Coding',
    questionVi: 'Bài toán Sliding Window Maximum: tại sao dùng Monotonic Deque đạt O(n) thay vì Heap O(n log k)?',
    questionEn: 'In Sliding Window Maximum, why does a Monotonic Deque achieve O(n) compared to a Heap at O(n log k)?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-patterns' },
    timeLimitSec: 240,
    keyPoints: [
      'Monotonic Deque giữ các chỉ số có giá trị giảm dần; mỗi phần tử vào và ra deque tối đa 1 lần -> O(n).',
      'Loại bỏ phần tử ngoài cửa sổ ở đầu deque (peekFirst < i - k + 1) và phần tử nhỏ hơn ở cuối deque.',
      'Heap cần O(log k) mỗi lần chèn và phải lazy-delete phần tử hết hạn.'
    ],
    redFlags: ['Lưu giá trị thay vì chỉ số trong deque nên không kiểm tra được phần tử hết hạn.'],
    followUps: ['Nếu k = n thì độ phức tạp không gian của deque là bao nhiêu?'],
    sampleFramework: 'Invariant của Deque -> Thao tác đầu/cuối -> Chứng minh amortized O(n).'
  },
  {
    id: 'se-18',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Vì sao dùng shell form `CMD java -jar app.jar` trong Dockerfile khiến container không graceful shutdown được?',
    questionEn: 'Why does shell form `CMD java -jar app.jar` in a Dockerfile prevent graceful shutdown?',
    topicRef: { trackId: 'software-engineering', slug: 'linux-docker-containers' },
    timeLimitSec: 180,
    keyPoints: [
      'Shell form chạy `/bin/sh -c` làm PID 1; Docker gửi SIGTERM tới PID 1 và `/bin/sh` không forward signal xuống Java.',
      'Sau grace period (10-30s), Docker gửi SIGKILL (Exit 137) làm rớt các request đang xử lý.',
      'Cách sửa: dùng exec form `ENTRYPOINT ["java", "-jar", "app.jar"]` và bật `server.shutdown=graceful`.'
    ],
    redFlags: ['Nghĩ rằng SIGKILL có thể được ứng dụng bắt (catch) và xử lý.'],
    followUps: ['Sự khác biệt giữa Liveness Probe và Readiness Probe trong Kubernetes là gì?'],
    sampleFramework: 'PID 1 & Signal forwarding -> Hậu quả SIGKILL (137) -> Exec form + Graceful shutdown.'
  },
  {
    id: 'se-19',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Cách cấu hình JVM Memory trong Docker container để tránh lỗi OOMKilled (Exit Code 137)?',
    questionEn: 'How should you configure JVM memory inside a Docker container to avoid OOMKilled (Exit Code 137)?',
    topicRef: { trackId: 'software-engineering', slug: 'linux-docker-containers' },
    timeLimitSec: 180,
    keyPoints: [
      'Đặt `-XX:MaxRAMPercentage=75.0` để chừa ~25% RAM cho Metaspace, Thread Stacks, Direct Memory và OS.',
      'Không đặt Heap = 100% container limit vì JVM còn nhiều vùng nhớ ngoài Heap.',
      'Mặc định JVM chỉ dùng ~25% RAM container nếu không cấu hình MaxRAMPercentage.'
    ],
    redFlags: ['Hardcode `-Xmx` không khớp với `resources.limits.memory` của container.'],
    followUps: ['Làm sao debug khi container bị OOMKilled?'],
    sampleFramework: 'Heap vs Non-Heap -> MaxRAMPercentage=75.0 -> Khớp với cgroups limit.'
  },
  {
    id: 'se-20',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Technical',
    questionVi: 'Trong container không kết nối được tới database, bạn dùng những lệnh Linux nào để khoanh vùng lỗi?',
    questionEn: 'When a container cannot reach a database, which Linux commands do you use to isolate the issue?',
    topicRef: { trackId: 'software-engineering', slug: 'linux-docker-containers' },
    timeLimitSec: 180,
    keyPoints: [
      '`dig` / `getent hosts <db>`: kiểm tra DNS resolution.',
      '`ss -tulpn`: kiểm tra port có đang listen trên `0.0.0.0` hay chỉ `127.0.0.1`.',
      '`curl -v` hoặc `nc -zv <host> <port>`: kiểm tra TCP connectivity và firewall/Security Group.'
    ],
    redFlags: ['Chỉ biết restart container mà không kiểm tra DNS/TCP/Port.'],
    followUps: ['Nếu image là Distroless không có shell thì debug bằng cách nào?'],
    sampleFramework: 'DNS (dig) -> TCP/Port (nc/ss) -> Application/TLS (curl -v).'
  },
  {
    id: 'se-21',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Multi-stage Dockerfile mang lại lợi ích gì cho ứng dụng Java/Spring Boot?',
    questionEn: 'What benefits does a multi-stage Dockerfile provide for Java/Spring Boot applications?',
    topicRef: { trackId: 'software-engineering', slug: 'linux-docker-containers' },
    timeLimitSec: 180,
    keyPoints: [
      'Tách build-time (JDK, Maven/Gradle, source) khỏi runtime (chỉ JRE/Distroless + JAR).',
      'Giảm kích thước image đáng kể, tăng tốc pull image và giảm bề mặt tấn công (CVE).',
      'Kết hợp chạy với non-root user để tăng bảo mật.'
    ],
    redFlags: ['Để nguyên JDK và source code trong production image.'],
    followUps: ['Làm sao tận dụng Docker layer cache khi build Gradle/Maven?'],
    sampleFramework: 'Builder stage vs Runtime stage -> Image size & Security -> Non-root user.'
  },
  {
    id: 'se-22',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'So sánh UUIDv7 và UUIDv4 khi làm Primary Key trong PostgreSQL.',
    questionEn: 'Compare UUIDv7 and UUIDv4 as Primary Keys in PostgreSQL.',
    topicRef: { trackId: 'software-engineering', slug: 'database-schema-modeling' },
    timeLimitSec: 180,
    keyPoints: [
      'UUIDv4 ngẫu nhiên gây phân mảnh B-Tree index (page split) và tăng disk I/O khi bảng lớn.',
      'UUIDv7 có 48-bit timestamp ở đầu nên tăng tuần tự, giữ được append-only locality cho B-Tree.',
      'Cả hai đều tốn 16 bytes (gấp đôi BigSerial 8 bytes).'
    ],
    redFlags: ['Cho rằng UUIDv4 và UUIDv7 có hiệu năng index giống hệt nhau.'],
    followUps: ['Khi nào nên dùng BigSerial thay vì UUIDv7?'],
    sampleFramework: 'B-Tree locality -> Page split & I/O -> Storage overhead (16B vs 8B).'
  },
  {
    id: 'se-23',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Những rủi ro của Soft Delete (`deleted_at`) là gì và cách khắc phục?',
    questionEn: 'What are the pitfalls of Soft Delete (`deleted_at`) and how do you mitigate them?',
    topicRef: { trackId: 'software-engineering', slug: 'database-schema-modeling' },
    timeLimitSec: 180,
    keyPoints: [
      'Mọi câu query đều phải thêm `WHERE deleted_at IS NULL`, rất dễ quên.',
      'Phá vỡ `UNIQUE` constraint thông thường; phải dùng Partial Unique Index (`WHERE deleted_at IS NULL`).',
      'Phương án thay thế: Hard delete + chuyển bản ghi sang bảng `*_archive`.'
    ],
    redFlags: ['Tạo `UNIQUE(email)` bình thường trên bảng có Soft Delete.'],
    followUps: ['Cascade delete xử lý thế nào khi dùng Soft Delete?'],
    sampleFramework: 'Query complexity -> Partial Unique Index -> Archive table alternative.'
  },
  {
    id: 'se-24',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Trình bày chiến lược Expand-and-Contract để đổi tên cột trên bảng production lớn mà không downtime.',
    questionEn: 'Explain the Expand-and-Contract pattern for renaming a column on a large production table with zero downtime.',
    topicRef: { trackId: 'software-engineering', slug: 'database-schema-modeling' },
    timeLimitSec: 240,
    keyPoints: [
      '1. Expand: Thêm cột mới (nullable), giữ cột cũ.',
      '2. Dual-write & Backfill: App mới ghi cả 2 cột; chạy batch backfill dữ liệu cũ.',
      '3. Switch Read: App mới đọc từ cột mới.',
      '4. Contract: Xóa cột cũ sau khi mọi instance code cũ đã tắt.'
    ],
    redFlags: ['Chạy `ALTER TABLE RENAME COLUMN` trực tiếp khi đang rolling update.'],
    followUps: ['Tại sao không nên backfill toàn bộ 50 triệu dòng trong 1 transaction?'],
    sampleFramework: 'Expand -> Dual-write + Batch Backfill -> Switch Read -> Contract.'
  },
  {
    id: 'se-25',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Khi nào nên dùng Denormalization và khi nào nên giữ 3NF?',
    questionEn: 'When should you denormalize data versus keeping strict 3NF?',
    topicRef: { trackId: 'software-engineering', slug: 'database-schema-modeling' },
    timeLimitSec: 180,
    keyPoints: [
      'Giữ 3NF cho dữ liệu giao dịch cần tính nhất quán cao và cập nhật thường xuyên.',
      'Denormalize khi cần tối ưu đọc (giảm JOIN nặng) hoặc lưu snapshot lịch sử (ví dụ giá sản phẩm lúc đặt hàng).',
      'Trade-off: tốn thêm dung lượng và phải có cơ chế đồng bộ khi dữ liệu gốc đổi.'
    ],
    redFlags: ['Denormalize mọi thứ ngay từ đầu mà chưa đo đạc bottleneck.'],
    followUps: ['Làm sao giữ dữ liệu denormalized đồng bộ nếu nguồn thay đổi?'],
    sampleFramework: '3NF (Write consistency) vs Denormalization (Read speed / Snapshots) -> Trade-offs.'
  },
  {
    id: 'se-26',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Ưu và nhược điểm của kiểu dữ liệu JSONB trong PostgreSQL là gì?',
    questionEn: 'What are the pros and cons of PostgreSQL JSONB?',
    topicRef: { trackId: 'software-engineering', slug: 'database-schema-modeling' },
    timeLimitSec: 180,
    keyPoints: [
      'Ưu: Linh hoạt cho dữ liệu bán cấu trúc (metadata, webhook payload), hỗ trợ GIN index.',
      'Nhược: Không có Foreign Key constraint bên trong, GIN index tốn dung lượng và làm chậm ghi.',
      'Quy tắc: Dữ liệu dùng để JOIN/GROUP BY nên tách thành cột SQL.'
    ],
    redFlags: ['Lưu toàn bộ schema nghiệp vụ cốt lõi vào 1 cột JSONB.'],
    followUps: ['GIN index khác gì B-Tree index?'],
    sampleFramework: 'Use cases phù hợp -> Hạn chế (FK, GIN write cost) -> Nguyên tắc tách cột.'
  },
  {
    id: 'se-27',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Docker Compose `depends_on` mặc định có đảm bảo database sẵn sàng nhận query không?',
    questionEn: 'Does Docker Compose `depends_on` by default guarantee that a database is ready to accept queries?',
    topicRef: { trackId: 'software-engineering', slug: 'linux-docker-containers' },
    timeLimitSec: 120,
    keyPoints: [
      'Không. `depends_on` mặc định chỉ đợi container khởi động (running), không đợi DB sẵn sàng.',
      'Phải cấu hình `healthcheck` (ví dụ `pg_isready`) và `condition: service_healthy`.',
      'Ứng dụng cũng nên có retry/backoff khi kết nối DB lúc khởi động.'
    ],
    redFlags: ['Tin rằng `depends_on` là đủ để tránh lỗi Connection Refused.'],
    followUps: ['App healthcheck nên kiểm tra những gì?'],
    sampleFramework: 'Container started != Service ready -> healthcheck + condition: service_healthy.'
  },
  {
    id: 'se-28',
    role: 'Software Engineer',
    level: 'Junior',
    round: 'Coding',
    questionVi: 'Khi nào dùng Dynamic Programming thay vì Greedy?',
    questionEn: 'When should you use Dynamic Programming instead of a Greedy algorithm?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-patterns' },
    timeLimitSec: 180,
    keyPoints: [
      'Greedy chọn tối ưu cục bộ tại mỗi bước và không quay lui; chỉ đúng khi bài toán có tính chất Greedy Choice.',
      'DP xét tất cả các lựa chọn con và lưu kết quả (memoization/tabulation) khi lựa chọn hiện tại ảnh hưởng đến tương lai.',
      'Ví dụ: Coin Change với mệnh giá bất kỳ phải dùng DP, không dùng Greedy được.'
    ],
    redFlags: ['Áp dụng Greedy mà không kiểm tra phản ví dụ.'],
    followUps: ['Làm sao tối ưu không gian bộ nhớ cho DP 2D xuống 1D?'],
    sampleFramework: 'Local optimal vs Global optimal -> Phản ví dụ Coin Change -> DP state & transition.'
  },
  {
    id: 'se-29',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn bất đồng quan điểm kỹ thuật với đồng nghiệp và cách bạn giải quyết.',
    questionEn: 'Tell me about a time you disagreed with a teammate on a technical decision and how you resolved it.',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 240,
    keyPoints: [
      'Lắng nghe mối quan tâm thực sự của đối phương thay vì tranh cãi cảm tính.',
      'Đưa ra tiêu chí khách quan: PoC, benchmark hoặc bảng Trade-offs.',
      'Áp dụng "Disagree and Commit" nếu phương án khác được chọn.'
    ],
    redFlags: ['Nói xấu đồng nghiệp hoặc nhượng bộ vô điều kiện.'],
    followUps: ['Nếu kết quả sau này chứng minh bạn đúng, bạn sẽ hành xử thế nào?'],
    sampleFramework: 'STAR: Bối cảnh -> Tiêu chí khách quan/PoC -> Thống nhất & Kết quả.'
  },
  {
    id: 'se-30',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một quyết định kỹ thuật sai lầm của bạn và bạn đã khắc phục nó như thế nào.',
    questionEn: 'Tell me about a technical mistake you made and how you fixed it.',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 240,
    keyPoints: [
      'Nhận trách nhiệm trực tiếp ("I"), không đổ lỗi cho hoàn cảnh.',
      'Mô tả cách mitigate nhanh, sửa tận gốc và thêm guardrails (test/lint/alert) để không lặp lại.'
    ],
    redFlags: ['Kể một "lỗi" thực chất là khoe khéo ("tôi làm việc quá chăm chỉ").'],
    followUps: ['Team đã thay đổi quy trình gì sau sự cố đó?'],
    sampleFramework: 'STAR: Sai lầm -> Nhận trách nhiệm & Mitigate -> Systemic fix.'
  },
  {
    id: 'se-31',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Khi nhận một yêu cầu mơ hồ từ Product Manager với deadline gấp, bạn xử lý thế nào?',
    questionEn: 'How do you handle an ambiguous requirement from a Product Manager with a tight deadline?',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 240,
    keyPoints: [
      'Chủ động đặt câu hỏi làm rõ mục tiêu kinh doanh và edge cases.',
      'Đề xuất cắt phạm vi (MVP) để giao đúng hạn mà vẫn giữ chất lượng cốt lõi.',
      'Xác nhận lại bằng văn bản (RFC/ticket) để tránh hiểu nhầm.'
    ],
    redFlags: ['Im lặng đoán mò rồi code sai yêu cầu, hoặc than phiền không làm được.'],
    followUps: ['Làm sao thuyết phục PM cắt bớt tính năng?'],
    sampleFramework: 'STAR: Làm rõ mục tiêu -> Đề xuất MVP & Trade-offs -> Giao hàng đúng hạn.'
  },
  {
    id: 'se-32',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Kể về một thành tựu kỹ thuật bạn tự hào nhất và tác động đo lường được của nó.',
    questionEn: 'Tell me about your proudest technical achievement and its measurable impact.',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 300,
    keyPoints: [
      'Nêu rõ vai trò cá nhân ("I") trong thiết kế và thực thi.',
      'Có số liệu trước/sau cụ thể (latency, chi phí, doanh thu, thời gian tiết kiệm).'
    ],
    redFlags: ['Chỉ dùng "We" khiến người phỏng vấn không biết bạn làm gì.'],
    followUps: ['Nếu làm lại từ đầu, bạn sẽ làm gì khác đi?'],
    sampleFramework: 'STAR: Vấn đề & Quy mô -> Hành động cá nhân -> Kết quả định lượng.'
  },
  {
    id: 'se-33',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Bạn giúp đỡ hoặc mentor một đồng nghiệp mới/Junior như thế nào?',
    questionEn: 'How have you mentored or helped a junior teammate grow?',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 240,
    keyPoints: [
      'Hướng dẫn cách tự tìm hiểu và đặt câu hỏi thay vì làm hộ toàn bộ.',
      'Code review mang tính xây dựng, giải thích "vì sao" chứ không chỉ bắt lỗi.'
    ],
    redFlags: ['Nói rằng "tôi tự làm cho nhanh chứ chỉ họ mất thời gian".'],
    followUps: ['Làm sao cân bằng giữa việc mentor và deadline của bản thân?'],
    sampleFramework: 'STAR: Khó khăn của bạn ấy -> Cách hướng dẫn -> Sự tiến bộ đo được.'
  },
  {
    id: 'se-34',
    role: 'Software Engineer',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn phải cân bằng giữa Nợ kỹ thuật (Tech Debt) và tốc độ ra tính năng.',
    questionEn: 'Tell me about a time you had to balance technical debt against feature delivery speed.',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 240,
    keyPoints: [
      'Chấp nhận tech debt có chủ đích (intentional debt) kèm ticket/kế hoạch trả nợ rõ ràng.',
      'Giải thích tác động của tech debt bằng ngôn ngữ kinh doanh (tốc độ dev chậm lại, rủi ro bug).'
    ],
    redFlags: ['Đòi refactor toàn bộ hệ thống trước khi làm tính năng mới.'],
    followUps: ['Làm sao thuyết phục PM dành thời gian trả tech debt?'],
    sampleFramework: 'STAR: Áp lực tiến độ -> Đánh đổi có kiểm soát -> Kế hoạch trả nợ.'
  },
  {
    id: 'se-35',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Bạn viết Status Update hoặc RFC bất đồng bộ như thế nào để team remote phối hợp hiệu quả?',
    questionEn: 'How do you write async status updates or RFCs so a remote team collaborates effectively?',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 180,
    keyPoints: [
      'Áp dụng BLUF (Bottom Line Up Front): kết luận/blocker lên đầu.',
      'Nêu rõ Done / Next / Need (ai cần làm gì, trước khi nào).'
    ],
    redFlags: ['Viết dài dòng không có cấu trúc hoặc nhắn "Hi" rồi chờ.'],
    followUps: ['Khi nào nên chuyển từ chat/RFC sang gọi họp nhanh?'],
    sampleFramework: 'BLUF -> Done / Next / Blocker -> Kèm deadline & người phụ trách.'
  },
  {
    id: 'se-36',
    role: 'Software Engineer',
    level: 'Senior',
    round: 'Behavioral',
    questionVi: 'Làm sao bạn truyền đạt một vấn đề kỹ thuật phức tạp cho người không chuyên (PM/Business)?',
    questionEn: 'How do you explain a complex technical issue to non-technical stakeholders?',
    topicRef: { trackId: 'software-engineering', slug: 'behavioral-star-communication' },
    timeLimitSec: 180,
    keyPoints: [
      'Tránh thuật ngữ chuyên ngành sâu; dùng ẩn dụ đời thường.',
      'Tập trung vào tác động tới người dùng/kinh doanh và các lựa chọn (Options + Cost/Time).'
    ],
    redFlags: ['Dùng quá nhiều jargon kỹ thuật khiến PM không hiểu để ra quyết định.'],
    followUps: ['Cho một ví dụ cụ thể bạn từng giải thích thành công.'],
    sampleFramework: 'Tác động kinh doanh -> Ẩn dụ đơn giản -> Các phương án lựa chọn.'
  }
];
