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
  },
  {
    id: 'se-37',
    role: 'Staff / Senior Software Engineer',
    level: 'Senior',
    round: 'System Design',
    questionVi: 'Khi triển khai ứng dụng trên Kubernetes ở production, bạn thiết kế Probes (liveness, readiness, startup), Resource requests/limits và PodDisruptionBudget (PDB) như thế nào để tránh downtime khi scale hoặc nâng cấp node?',
    questionEn: 'When running production workloads on Kubernetes, how do you configure Probes (liveness, readiness, startup), resource requests/limits, and PodDisruptionBudget (PDB) to prevent downtime during scaling or node upgrades?',
    topicRef: { trackId: 'software-engineering', slug: 'kubernetes-orchestration-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Startup probe bảo vệ app khởi động chậm; Readiness probe kiểm soát việc nhận traffic từ Service; Liveness probe chỉ restart khi app bị deadlock thực sự (tránh check dependency ngoài trong liveness).',
      'Đặt CPU/Memory requests sát mức sử dụng thực tế để scheduler phân bổ đúng; cẩn trọng với CPU limits (tránh CPU throttling) và đặt Memory limits bằng Memory requests (Guaranteed QoS) hoặc có biên an toàn chống OOMKill.',
      'Cấu hình PodDisruptionBudget (minAvailable hoặc maxUnavailable) kết hợp với preStop hook + terminationGracePeriodSeconds để drain connection êm đẹp.'
    ],
    redFlags: [
      'Đưa kiểm tra kết nối Database/Redis vào Liveness probe gây cascading restart toàn bộ pod khi DB chập chờn.',
      'Không cấu hình PDB hoặc preStop hook khiến rolling update/node drain làm rớt request đang xử lý.'
    ],
    followUps: [
      'Tại sao CPU limit quá thấp lại gây latency spike dù CPU usage trung bình thấp?',
      'Sự khác biệt giữa HPA dựa trên CPU/Memory và KEDA dựa trên queue depth/custom metrics là gì?'
    ],
    sampleFramework: '1. Probes Separation -> 2. QoS & Resource Sizing -> 3. Graceful Shutdown (preStop + PDB).'
  },
  {
    id: 'se-38',
    role: 'Senior Software Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Một Pod trên Kubernetes liên tục bị `OOMKilled` (Exit Code 137) hoặc `CrashLoopBackOff` chỉ sau vài giờ chạy production. Bạn điều tra và xử lý theo quy trình nào?',
    questionEn: 'A Kubernetes Pod repeatedly hits `OOMKilled` (Exit Code 137) or `CrashLoopBackOff` after running for a few hours in production. How do you investigate and resolve it?',
    topicRef: { trackId: 'software-engineering', slug: 'kubernetes-orchestration-production' },
    timeLimitSec: 300,
    keyPoints: [
      'Kiểm tra `kubectl describe pod` và `kubectl logs --previous` để xác nhận Exit Code 137 (OOMKilled bởi cgroup) hay lỗi ứng dụng.',
      'Phân tích memory profile/heap dump của runtime (JVM `-XX:+HeapDumpOnOutOfMemoryError`, Node `--max-old-space-size`, Go `pprof`) để phân biệt memory leak với spike tải hợp lệ.',
      'Điều chỉnh memory limit/request phù hợp hoặc sửa leak (unbounded cache, goroutine/listener leak), đồng thời cấu hình alert theo tỷ lệ working set memory.'
    ],
    redFlags: [
      'Chỉ tăng Memory limit lên gấp đôi mà không kiểm tra heap dump hay nguyên nhân leak.',
      'Không phân biệt được JVM/Node heap limit với container cgroup memory limit.'
    ],
    followUps: [
      'Làm sao lấy heap dump từ một pod sắp bị OOMKilled trước khi container bị xóa?',
      'Container memory working set khác gì với RSS/cache trong cgroup metrics?'
    ],
    sampleFramework: '1. Verify Exit Code & Events -> 2. Capture Heap/Memory Profile -> 3. Fix Leak or Align Runtime vs Cgroup Limits.'
  },
  {
    id: 'se-39',
    role: 'Senior Software Engineer',
    level: 'Senior',
    round: 'Architecture',
    questionVi: 'Làm thế nào để triển khai Zero-Downtime Deployment và Canary Rollout an toàn trên Kubernetes cho một service có lưu lượng lớn?',
    questionEn: 'How do you implement safe Zero-Downtime Deployment and Canary Rollout on Kubernetes for a high-traffic service?',
    topicRef: { trackId: 'software-engineering', slug: 'kubernetes-orchestration-production' },
    timeLimitSec: 300,
    keyPoints: [
      'RollingUpdate với `maxUnavailable: 0`, `maxSurge: 1` (hoặc tỷ lệ phù hợp), kết hợp `preStop: sleep 5-10s` để chờ kube-proxy/Ingress cập nhật endpoints.',
      'Canary Rollout (Argo Rollouts hoặc Istio/Envoy): chia 5% -> 25% -> 50% -> 100% traffic, tự động rollback nếu error rate hoặc p99 latency vượt ngưỡng.',
      'Đảm bảo backward compatibility cho DB schema và API contract giữa phiên bản cũ và mới đang chạy song song.'
    ],
    redFlags: [
      'Bỏ qua thời gian trễ đồng bộ endpoints của kube-proxy khiến pod nhận SIGTERM vẫn bị gửi request mới.',
      'Chạy DB migration phá vỡ schema cũ (drop column) trước khi pod cũ tắt hết.'
    ],
    followUps: [
      'Khi nào nên dùng Blue-Green thay vì Canary?',
      'Nếu canary pod bị lỗi chỉ với một nhóm user cụ thể, bạn định tuyến traffic thế nào để test?'
    ],
    sampleFramework: '1. Endpoint Drain (preStop) -> 2. Progressive Traffic Split (Canary) -> 3. Automated Metric-based Rollback.'
  },
  {
    id: 'se-40',
    role: 'Senior Software Engineer',
    level: 'Senior',
    round: 'Performance',
    questionVi: 'Bạn thiết kế một bài Load Test (k6 / Gatling / JMeter) như thế nào để phản ánh đúng hành vi production, tránh hiện tượng "coordinated omission" và đo đúng p95/p99 latency?',
    questionEn: 'How do you design a Load Test (k6 / Gatling / JMeter) that accurately reflects production traffic, avoids coordinated omission, and measures true p95/p99 latency?',
    topicRef: { trackId: 'software-engineering', slug: 'performance-testing-profiling' },
    timeLimitSec: 300,
    keyPoints: [
      'Dùng mô hình arrival-rate (constant-arrival-rate / open workload model) thay vì chỉ dùng fixed virtual users (closed model) để tránh coordinated omission khi server chậm lại.',
      'Phân tích traffic production thực tế: tỷ lệ read/write, think time, phân bố dữ liệu (Zipfian/hot keys thay vì uniform random), và warm-up cache/JIT trước khi đo.',
      'Theo dõi cả client-side metrics (p95, p99, error rate) lẫn server-side metrics (CPU, GC pause, DB connection pool, thread pool saturation).'
    ],
    redFlags: [
      'Chỉ test một endpoint tĩnh với dữ liệu giả giống hệt nhau (100% cache hit).',
      'Chỉ nhìn vào Average Latency thay vì p95/p99 và throughput.'
    ],
    followUps: [
      'Sự khác nhau giữa Load Test, Stress Test và Soak/Endurance Test là gì?',
      'Nếu load generator tự bị nghẽn CPU/network thì kết quả đo bị sai lệch thế nào?'
    ],
    sampleFramework: '1. Open Workload Model -> 2. Realistic Data & Mix -> 3. Full-stack Observability (p99 + Saturation).'
  },
  {
    id: 'se-41',
    role: 'Senior Software Engineer',
    level: 'Senior',
    round: 'Debugging',
    questionVi: 'Ứng dụng production bị tăng p99 latency đột biến mỗi vài phút dù CPU trung bình chỉ 40%. Bạn dùng profiling tools (Flamegraph, CPU/Memory/Lock profiling) như thế nào để tìm nguyên nhân gốc?',
    questionEn: 'A production application experiences periodic p99 latency spikes even though average CPU is only 40%. How do you use profiling tools (Flamegraphs, CPU/Memory/Lock profiling) to find the root cause?',
    topicRef: { trackId: 'software-engineering', slug: 'performance-testing-profiling' },
    timeLimitSec: 300,
    keyPoints: [
      'Thu thập Continuous Profiling (pprof, async-profiler, Pyroscope) trong lúc spike xảy ra để dựng CPU Flamegraph và Off-CPU/Wall-clock Flamegraph.',
      'Kiểm tra Stop-The-World GC pauses, Lock/Mutex contention (thread bị block chờ lock), hoặc Thread Pool starvation (CPU thấp nhưng tất cả worker đang chờ I/O).',
      'Đối chiếu với trace/metrics (DB query plan, external API timeout, noisy neighbor) để xác định điểm nghẽn nằm trong code hay downstream.'
    ],
    redFlags: [
      'Chỉ đọc CPU Flamegraph cho vấn đề I/O blocking hoặc lock contention (nơi thread đang ngủ, không tốn CPU).',
      'Tắt profiling vì sợ overhead mà không biết modern eBPF/async-profiler có overhead < 1-2%.'
    ],
    followUps: [
      'Cách đọc một Flamegraph: chiều ngang và chiều dọc thể hiện điều gì?',
      'On-CPU profiling khác gì với Off-CPU profiling?'
    ],
    sampleFramework: '1. Capture Continuous Profile -> 2. Check GC / Lock / Off-CPU -> 3. Correlate with Traces -> 4. Verify Fix.'
  },
  {
    id: 'se-42',
    role: 'Staff Software Engineer',
    level: 'Staff',
    round: 'Architecture',
    questionVi: 'Làm sao bạn phát hiện sớm hiện tượng Performance Regression trong CI/CD trước khi code được merge hoặc deploy lên production?',
    questionEn: 'How do you catch performance regressions early in CI/CD before code is merged or deployed to production?',
    topicRef: { trackId: 'software-engineering', slug: 'performance-testing-profiling' },
    timeLimitSec: 240,
    keyPoints: [
      'Chạy micro-benchmarks (JMH, Go `testing.B`, Vitest bench) cho các hot-path quan trọng và so sánh với baseline.',
      'Tích hợp k6 smoke/threshold test trên môi trường staging tách biệt (dedicated runners) để kiểm tra p95 latency và memory allocation per request.',
      'Kết hợp Canary analysis tự động trên production để so sánh bản mới với bản cũ (Mann-Whitney U test hoặc threshold comparison).'
    ],
    redFlags: [
      'Chạy benchmark hiệu năng trên shared CI runner có noisy neighbor rồi fail build ngẫu nhiên.',
      'Không có baseline lịch sử nên không biết latency tăng dần qua từng sprint.'
    ],
    followUps: [
      'Làm sao giảm nhiễu (flakiness) khi chạy performance test trong CI?',
      'Những chỉ số nào ổn định hơn wall-clock time để đo regression (ví dụ: allocations, DB query count)?'
    ],
    sampleFramework: '1. Deterministic Micro-benchmarks -> 2. Isolated Staging Load Gate -> 3. Canary Comparison.'
  },
  {
    id: 'se-43',
    role: 'software-engineering',
    level: 'mid',
    round: 'Coding',
    questionVi: 'Cho một Linked List có thể chứa chu trình (cycle). Làm sao phát hiện chu trình và tìm đúng node bắt đầu của chu trình với độ phức tạp bộ nhớ O(1)?',
    questionEn: 'Given a Linked List that may contain a cycle, how do you detect the cycle and find the exact starting node of the cycle in O(1) space complexity?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-linkedlist-trie-backtracking-uf' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng thuật toán Floyd’s Tortoise and Hare (2 con trỏ `slow` đi 1 bước, `fast` đi 2 bước). Nếu chúng gặp nhau thì chắc chắn có cycle.',
      'Để tìm điểm bắt đầu cycle: đặt lại `slow` về `head`, giữ nguyên `fast` tại điểm gặp nhau, sau đó cho cả hai cùng đi 1 bước mỗi lần. Điểm chúng gặp lại chính là node bắt đầu cycle.',
      'Chứng minh ngắn gọn: khoảng cách từ `head` đến điểm bắt đầu cycle bằng khoảng cách từ điểm gặp nhau đi tiếp tới điểm bắt đầu cycle (modulo độ dài cycle).'
    ],
    redFlags: [
      'Dùng `HashSet` để lưu các node đã đi qua (tốn O(N) bộ nhớ thay vì O(1)).',
      'Quên kiểm tra `fast !== null && fast.next !== null` gây NullPointerException.'
    ],
    followUps: [
      'Độ phức tạp thời gian của thuật toán Floyd là bao nhiêu?',
      'Làm sao áp dụng tư duy tương tự để giải bài toán "Find the Duplicate Number" trong mảng?'
    ],
    sampleFramework: '1. Fast & Slow Pointers (Detect) -> 2. Reset One Pointer to Head -> 3. Meet at Cycle Start (O(1) Space).'
  },
  {
    id: 'se-44',
    role: 'software-engineering',
    level: 'mid',
    round: 'Coding',
    questionVi: 'Thiết kế cấu trúc dữ liệu Trie (Prefix Tree) hỗ trợ `insert(word)`, `search(word)`, và `startsWith(prefix)`. Khi nào Trie tốt hơn HashMap?',
    questionEn: 'Design a Trie (Prefix Tree) supporting `insert(word)`, `search(word)`, and `startsWith(prefix)`. When is a Trie better than a HashMap?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-linkedlist-trie-backtracking-uf' },
    timeLimitSec: 240,
    keyPoints: [
      'Mỗi `TrieNode` chứa mảng/map các node con (26 chữ cái hoặc Unicode map) và cờ `isEndOfWord`.',
      'Độ phức tạp tìm kiếm/thêm là O(L) với L là độ dài từ, không phụ thuộc vào tổng số từ N trong từ điển.',
      'Trie vượt trội hơn HashMap khi cần Autocomplete (tìm tất cả từ theo prefix), kiểm tra tiền tố nhanh, hoặc tiết kiệm bộ nhớ khi nhiều từ có chung prefix dài.'
    ],
    redFlags: [
      'Quên đánh dấu `isEndOfWord` khiến `search("app")` trả về `true` khi chỉ mới insert `"apple"`.',
      'Không tối ưu bộ nhớ khi bảng chữ cái lớn (ví dụ dùng mảng cố định quá lớn cho Unicode).'
    ],
    followUps: [
      'Làm sao mở rộng Trie để hỗ trợ ký tự wildcard `.` (ví dụ `b.d` khớp `bad`, `bed`)?',
      'Nếu hệ thống có hàng triệu từ, làm sao nén Trie (Radix Tree / Compressed Trie) để giảm RAM?'
    ],
    sampleFramework: '1. TrieNode Structure -> 2. O(L) Operations -> 3. Prefix Search & Memory Trade-offs vs HashMap.'
  },
  {
    id: 'se-45',
    role: 'software-engineering',
    level: 'senior',
    round: 'Coding',
    questionVi: 'So sánh Backtracking và Union-Find (Disjoint Set Union). Trong bài toán đếm số thành phần liên thông hoặc phát hiện chu trình trên đồ thị vô hướng, tại sao Union-Find thường được ưu tiên?',
    questionEn: 'Compare Backtracking and Union-Find (Disjoint Set Union). For counting connected components or detecting cycles in an undirected graph, why is Union-Find often preferred?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-linkedlist-trie-backtracking-uf' },
    timeLimitSec: 240,
    keyPoints: [
      'Backtracking (DFS có quay lui) dùng để liệt kê tất cả cấu hình hợp lệ (hoán vị, tổ hợp, N-Queens); Union-Find quản lý các tập hợp rời nhau với 2 thao tác `find` và `union`.',
      'Với Path Compression và Union by Rank/Size, mỗi thao tác trên Union-Find đạt độ phức tạp gần như O(1) — chính xác là O(α(N)) (Inverse Ackermann).',
      'Union-Find xử lý cực tốt các cạnh đến theo luồng (dynamic connectivity / Kruskal MST) mà không cần duyệt lại toàn bộ đồ thị.'
    ],
    redFlags: [
      'Cài đặt Union-Find mà thiếu cả Path Compression lẫn Union by Rank, dẫn đến cây bị suy biến thành O(N).',
      'Dùng Union-Find để tìm chu trình trên đồ thị CÓ HƯỚNG (Directed Graph) — sai thuật toán.'
    ],
    followUps: [
      'Tại sao Union-Find không dùng được để phát hiện chu trình trên Directed Graph?',
      'Khi nào nên dùng Backtracking kết hợp Pruning (cắt tỉa) thay vì Dynamic Programming?'
    ],
    sampleFramework: '1. Problem Fit (Enumeration vs Connectivity) -> 2. Path Compression + Union by Rank -> 3. O(α(N)) Efficiency.'
  },
  {
    id: 'se-46',
    role: 'software-engineering',
    level: 'mid',
    round: 'Behavioral',
    questionVi: 'Trong một sự cố Production nghiêm trọng (SEV-1), quy trình ứng phó chuẩn của bạn từ lúc nhận alert đến khi khôi phục dịch vụ là gì?',
    questionEn: 'During a critical Production incident (SEV-1), what is your standard response process from receiving the alert to restoring service?',
    topicRef: { trackId: 'software-engineering', slug: 'sre-incident-management-postmortem' },
    timeLimitSec: 240,
    keyPoints: [
      'Ưu tiên số 1 là Mitigation (khôi phục dịch vụ nhanh nhất: rollback bản deploy gần nhất, tắt feature flag, scale up), KHÔNG phải tìm root cause ngay lập tức.',
      'Phân vai rõ ràng: Incident Commander (điều phối), Communications Lead (cập nhật status page/stakeholders), và Ops/Debuggers.',
      'Ghi lại timeline các hành động đã thực hiện để phục vụ Postmortem sau khi hệ thống ổn định.'
    ],
    redFlags: [
      'Cố gắng viết code fix bug mới và deploy thẳng lên production trong lúc hệ thống đang sập thay vì rollback.',
      'Mạnh ai nấy sửa mà không có người điều phối hoặc không thông báo cho các bên liên quan.'
    ],
    followUps: [
      'Nếu không thể rollback (ví dụ đã chạy DB migration phá vỡ schema cũ), bạn xử lý thế nào?',
      'Làm sao tránh tình trạng "Alert Fatigue" khiến team bỏ qua các cảnh báo quan trọng?'
    ],
    sampleFramework: '1. Triage & Mitigate First (Rollback/Flag) -> 2. Clear Roles (IC/Comms) -> 3. Timeline & Postmortem.'
  },
  {
    id: 'se-47',
    role: 'software-engineering',
    level: 'senior',
    round: 'Technical',
    questionVi: 'Blameless Postmortem là gì? Làm sao viết Action Items sau sự cố để lỗi đó thực sự không lặp lại thay vì chỉ thêm quy trình rườm rà?',
    questionEn: 'What is a Blameless Postmortem? How do you write post-incident Action Items that actually prevent recurrence instead of just adding bureaucratic process?',
    topicRef: { trackId: 'software-engineering', slug: 'sre-incident-management-postmortem' },
    timeLimitSec: 240,
    keyPoints: [
      'Blameless Postmortem tập trung vào lỗ hổng của hệ thống, công cụ và quy trình (tại sao hệ thống lại cho phép một sai sót nhỏ của con người gây sập production?), không đổ lỗi cá nhân.',
      'Action Items phải cụ thể, có owner, có deadline và ưu tiên các giải pháp kỹ thuật/tự động hóa (guardrails, canary, automated test) thay vì "nhắc nhở dev cẩn thận hơn".',
      'Theo dõi tỷ lệ hoàn thành Action Items trong các buổi review định kỳ để tránh viết xong rồi bỏ xó.'
    ],
    redFlags: [
      'Kết luận nguyên nhân gốc rễ là "Do lập trình viên A quên kiểm tra" và action item là "Training lại cho nhân viên".',
      'Tạo ra hàng chục action items chung chung không có người chịu trách nhiệm.'
    ],
    followUps: [
      'Nếu một kỹ sư cố tình bỏ qua quy trình an toàn nhiều lần, Blameless Postmortem có nghĩa là không có trách nhiệm giải trình không?',
      'Kỹ thuật "5 Whys" nên dùng như thế nào để không dừng lại ở bề nổi?'
    ],
    sampleFramework: '1. System-Focused Root Cause -> 2. Automated Guardrails over Manual Checks -> 3. Owned & Tracked Action Items.'
  },
  {
    id: 'se-48',
    role: 'software-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Giải thích mối quan hệ giữa SLI, SLO và Error Budget. Khi Error Budget cạn kiệt, team kỹ thuật và team Product nên làm gì?',
    questionEn: 'Explain the relationship between SLI, SLO, and Error Budget. When the Error Budget is exhausted, what should Engineering and Product teams do?',
    topicRef: { trackId: 'software-engineering', slug: 'sre-incident-management-postmortem' },
    timeLimitSec: 210,
    keyPoints: [
      'SLI (Service Level Indicator) là chỉ số đo lường thực tế (ví dụ: tỷ lệ request thành công, p99 latency). SLO (Objective) là mục tiêu cam kết (ví dụ: 99.9% thành công trong 30 ngày).',
      'Error Budget = 100% - SLO (ví dụ 0.1% lỗi cho phép). Đây là ngân sách để team chấp nhận rủi ro khi deploy tính năng mới.',
      'Khi Error Budget cạn kiệt: tạm dừng phát hành tính năng mới (feature freeze) trừ các bản vá bảo mật/khẩn cấp, tập trung toàn lực vào độ ổn định, observability và giảm nợ kỹ thuật.'
    ],
    redFlags: [
      'Đặt mục tiêu SLO 100% (vừa bất khả thi vừa bóp nghẹt mọi sự đổi mới).',
      'Nhầm lẫn giữa SLO (mục tiêu nội bộ) và SLA (cam kết hợp đồng có phạt tiền với khách hàng).'
    ],
    followUps: [
      'Tại sao SLO nội bộ thường nên chặt hơn SLA cam kết với khách hàng?',
      'Làm sao thiết kế Multi-window, Multi-burn-rate alerting dựa trên Error Budget?'
    ],
    sampleFramework: '1. SLI (Metric) -> 2. SLO (Target) -> 3. Error Budget (Risk Allowance & Freeze Policy).'
  },
  {
    id: 'se-49',
    role: 'software-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Khi nào nên dùng Two Pointers thay vì Hash Map để giải các bài toán trên mảng/chuỗi? Phân tích đánh đổi giữa Time Complexity và Space Complexity.',
    questionEn: 'When should you use Two Pointers instead of a Hash Map for array/string problems? Analyze the trade-offs between Time and Space Complexity.',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-arrays-hashing-two-pointers' },
    timeLimitSec: 180,
    keyPoints: [
      'Hash Map cho phép tra cứu O(1) trên mảng chưa sắp xếp (ví dụ Two Sum gốc), đạt Time O(N) nhưng tốn Space O(N).',
      'Two Pointers yêu cầu mảng đã sắp xếp (hoặc có tính chất đơn điệu), đạt Space O(1) và Time O(N) nếu đã sort sẵn (hoặc O(N log N) nếu phải sort trước).',
      'Nếu đề bài yêu cầu trả về *chỉ số (index)* ban đầu của mảng chưa sort, Hash Map tiện hơn vì sort sẽ làm mất index gốc.'
    ],
    redFlags: [
      'Áp dụng Two Pointers (left/right) lên mảng chưa sắp xếp cho bài toán Two Sum.',
      'Quên tính chi phí O(N log N) của bước sắp xếp vào tổng Time Complexity.'
    ],
    followUps: [
      'Làm sao mở rộng từ Two Sum sang 3Sum mà không bị trùng lặp bộ ba (duplicate triplets)?',
      'Trong bài toán Container With Most Water, tại sao ta luôn di chuyển con trỏ có chiều cao nhỏ hơn?'
    ],
    sampleFramework: '1. Unsorted + Index Needed -> Hash Map (O(N) Space) -> 2. Sorted / Monotonic -> Two Pointers (O(1) Space).'
  },
  {
    id: 'se-50',
    role: 'software-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'Giải thích mẫu thiết kế Monotonic Stack (Ngăn xếp đơn điệu) và Binary Search on Answer (Tìm kiếm nhị phân trên tập kết quả). Cho ví dụ bài toán áp dụng.',
    questionEn: 'Explain the Monotonic Stack pattern and Binary Search on Answer. Give example problems where each applies.',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-sliding-window-stack-bsearch' },
    timeLimitSec: 210,
    keyPoints: [
      'Monotonic Stack duy trì các phần tử trong stack luôn tăng hoặc giảm dần; dùng để tìm "Next Greater/Smaller Element" trong O(N) vì mỗi phần tử chỉ vào và ra stack tối đa 1 lần (ví dụ: Daily Temperatures, Largest Rectangle in Histogram).',
      'Binary Search on Answer áp dụng khi không tìm kiếm trên mảng có sẵn, mà tìm giá trị tối ưu (min/max) trong một khoảng `[low, high]` thỏa mãn tính chất đơn điệu (monotonicity): nếu `x` thỏa mãn thì mọi giá trị `> x` (hoặc `< x`) cũng thỏa mãn.',
      'Ví dụ Binary Search on Answer: Koko Eating Bananas, Capacity To Ship Packages Within D Days (Time O(N log(Range))).'
    ],
    redFlags: [
      'Dùng vòng lặp lồng nhau O(N^2) cho bài toán Next Greater Element.',
      'Áp dụng Binary Search khi hàm kiểm tra `canAchieve(mid)` không có tính đơn điệu.'
    ],
    followUps: [
      'Sự khác biệt giữa Fixed-size Sliding Window và Variable-size Sliding Window là gì?',
      'Làm sao tránh lỗi tràn số (integer overflow) và vòng lặp vô tận (infinite loop) khi viết Binary Search?'
    ],
    sampleFramework: '1. Monotonic Stack (Next Greater/Smaller in O(N)) -> 2. Binary Search on Answer (Monotonic Feasibility Check).'
  },
  {
    id: 'se-51',
    role: 'software-engineering',
    level: 'mid',
    round: 'Technical',
    questionVi: 'So sánh BFS và DFS trên đồ thị/cây. Khi nào bắt buộc phải dùng BFS thay vì DFS, và ngược lại?',
    questionEn: 'Compare BFS and DFS on graphs/trees. When is BFS mandatory over DFS, and vice versa?',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-trees-graphs-bfs-dfs' },
    timeLimitSec: 180,
    keyPoints: [
      'BFS duyệt theo từng lớp (level-order) dùng Queue: bắt buộc dùng khi tìm đường đi ngắn nhất trên đồ thị không trọng số (Unweighted Shortest Path) hoặc duyệt theo tầng.',
      'DFS đi sâu hết mức trước khi quay lui (dùng Recursion/Stack): phù hợp cho bài toán kiểm tra chu trình, Topological Sort, tìm thành phần liên thông, hoặc Backtracking.',
      'Về bộ nhớ: BFS tốn nhiều RAM hơn trên cây rộng (wide tree) vì phải lưu cả một tầng; DFS tốn bộ nhớ theo chiều sâu (có nguy cơ Stack Overflow nếu cây quá sâu).'
    ],
    redFlags: [
      'Dùng DFS để tìm đường đi ngắn nhất trên đồ thị không trọng số mà không duyệt hết mọi đường.',
      'Quên đánh dấu `visited` khi duyệt đồ thị có chu trình dẫn đến vòng lặp vô tận.'
    ],
    followUps: [
      'Topological Sort bằng Kahn’s Algorithm (BFS + In-degree) hoạt động như thế nào và phát hiện chu trình ra sao?',
      'Khi đồ thị có trọng số dương, thuật toán nào thay thế BFS để tìm đường đi ngắn nhất?'
    ],
    sampleFramework: '1. BFS (Queue, Shortest Path Unweighted, Level-order) -> 2. DFS (Stack/Recursion, Cycles, Topo Sort) -> 3. Memory Trade-off.'
  },
  {
    id: 'se-52',
    role: 'software-engineering',
    level: 'senior',
    round: 'Technical',
    questionVi: 'Làm sao nhận diện một bài toán có thể giải bằng Dynamic Programming (DP) thay vì Greedy? Nêu quy trình chuyển từ Memoization (Top-Down) sang Tabulation (Bottom-Up).',
    questionEn: 'How do you recognize when a problem requires Dynamic Programming (DP) instead of Greedy? Outline the process of converting Memoization (Top-Down) to Tabulation (Bottom-Up).',
    topicRef: { trackId: 'software-engineering', slug: 'dsa-heap-intervals-dp' },
    timeLimitSec: 210,
    keyPoints: [
      'Dấu hiệu DP: bài toán có Optimal Substructure (tối ưu toàn cục từ tối ưu cục bộ) VÀ Overlapping Subproblems (bài toán con lặp lại), nhưng lựa chọn Greedy tại chỗ không đảm bảo tối ưu toàn cục (ví dụ Coin Change với mệnh giá bất kỳ, 0/1 Knapsack).',
      'Top-Down (Memoization): viết đệ quy tự nhiên + bảng cache `memo[state]`, chỉ tính các trạng thái thực sự cần thiết.',
      'Bottom-Up (Tabulation): xác định thứ tự phụ thuộc của các trạng thái, khởi tạo base cases, dùng vòng lặp điền bảng `dp[]` để tránh Stack Overflow và dễ tối ưu không gian (Space Optimization từ 2D xuống 1D).'
    ],
    redFlags: [
      'Cố dùng Greedy cho bài toán 0/1 Knapsack hoặc Coin Change mệnh giá tùy ý.',
      'Không xác định rõ State (trạng thái) và Base Case trước khi viết công thức chuyển trạng thái (State Transition).'
    ],
    followUps: [
      'Khi nào bài toán Intervals (như Merge Intervals, Meeting Rooms II) dùng Sorting + Greedy/Heap thay vì DP?',
      'Làm sao tối ưu bộ nhớ của bài toán 0/1 Knapsack từ O(N * W) xuống O(W)?'
    ],
    sampleFramework: '1. Greedy Failure -> DP (Overlapping Subproblems) -> 2. State & Transition -> 3. Top-Down to Bottom-Up + Space Opt.'
  }
];
