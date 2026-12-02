export default {
  'software-engineering:networking-http': {
    mentalModel: {
      summary:
        'Mạng máy tính và HTTP hoạt động như một hệ thống bưu chính phân tầng, nơi mỗi tầng chỉ quan tâm đến phần phong bì của riêng mình. Dữ liệu ứng dụng (HTTP) được đóng gói vào các gói tin vận chuyển tin cậy (TCP), rồi gắn địa chỉ định tuyến toàn cầu (IP) để đi qua nhiều trạm trung chuyển (router) trước khi đến đúng cổng dịch vụ (port) trên máy đích. Khi hiểu rõ vòng đời từ phân giải tên miền (DNS), bắt tay TCP, thiết lập mã hóa TLS cho đến trao đổi HTTP request/response, bạn có thể chẩn đoán chính xác nút thắt nằm ở mạng, chứng chỉ hay logic ứng dụng.',
      analogyTitle: 'Gửi thư bảo đảm qua hệ thống bưu điện đa chặng',
      analogy:
        'DNS giống như danh bạ điện thoại giúp bạn tra số nhà (IP) từ tên người nhận (domain). TCP giống như dịch vụ thư bảo đảm có ký nhận từng kiện hàng để đảm bảo không thất lạc và đúng thứ tự, còn TLS giống như niêm phong phong bì bằng khóa riêng mà chỉ người nhận mở được. HTTP chính là nội dung bức thư bên trong với tiêu đề (headers) ghi rõ người gửi muốn đọc, tạo mới hay cập nhật tài liệu gì.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân giải tên miền (DNS Resolution)',
        detail:
          'Trình duyệt kiểm tra cache cục bộ; nếu chưa có, nó hỏi Recursive Resolver của nhà mạng để lần theo Root, TLD (.com/.vn) và Authoritative Name Server nhằm lấy địa chỉ IP của máy chủ đích.',
      },
      {
        step: 2,
        title: 'Thiết lập kết nối TCP & TLS Handshake',
        detail:
          'Client và Server thực hiện bắt tay 3 bước (SYN, SYN-ACK, ACK) để mở kênh truyền tin cậy. Với HTTPS, hai bên tiếp tục TLS Handshake để xác thực chứng chỉ số và thỏa thuận khóa phiên mã hóa đối xứng.',
      },
      {
        step: 3,
        title: 'Gửi HTTP Request',
        detail:
          'Client gửi thông điệp gồm Method (GET, POST, PUT, DELETE), đường dẫn (Path), phiên bản giao thức, Headers (Host, Authorization, Content-Type) và Body (nếu có).',
      },
      {
        step: 4,
        title: 'Xử lý tại Server & Trả HTTP Response',
        detail:
          'Server định tuyến request, xử lý nghiệp vụ và trả về Status Code (2xx thành công, 3xx chuyển hướng, 4xx lỗi client, 5xx lỗi server) cùng Response Headers (Cache-Control, Set-Cookie) và Body.',
      },
      {
        step: 5,
        title: 'Tái sử dụng kết nối hoặc đóng kênh',
        detail:
          'Nhờ HTTP Keep-Alive hoặc multiplexing của HTTP/2, kết nối TCP/TLS được giữ lại cho các request tiếp theo để tránh tốn chi phí bắt tay lặp lại.',
      },
    ],
    comparison: {
      title: 'So sánh các phiên bản HTTP phổ biến',
      headers: ['Tiêu chí', 'HTTP/1.1', 'HTTP/2', 'HTTP/3 (QUIC)'],
      rows: [
        ['Giao thức nền', 'TCP (text-based)', 'TCP (binary framing)', 'UDP + QUIC (tích hợp TLS 1.3)'],
        ['Xử lý song song', '6 kết nối/domain, dễ nghẽn Head-of-Line', 'Multiplexing nhiều stream trên 1 TCP', 'Stream độc lập, không nghẽn HOL ở tầng vận chuyển'],
        ['Nén Header', 'Không nén (lặp lại header lớn)', 'HPACK (nén tĩnh & động)', 'QPACK (tối ưu cho gói tin mất thứ tự)'],
      ],
    },
    whenToUse: [
      'Dùng REST over HTTP/2 cho hầu hết API web và mobile cần caching chuẩn, dễ debug bằng curl/DevTools.',
      'Dùng HTTPS (TLS 1.3) bắt buộc cho mọi endpoint truyền dữ liệu người dùng, token hoặc cookie.',
      'Dùng HTTP Status Code và Header chuẩn (ETag, Cache-Control) để tận dụng CDN và trình duyệt.',
    ],
    whenNotToUse: [
      'Không dùng HTTP polling liên tục cho dữ liệu thời gian thực tần suất cao; hãy dùng WebSocket hoặc SSE.',
      'Không tự thiết kế giao thức nhị phân thô trên TCP khi bài toán chỉ cần request/response thông thường.',
      'Không bỏ qua timeout và retry có backoff khi gọi HTTP giữa các microservice nội bộ.',
    ],
    misconceptions: [
      {
        myth: 'HTTP/2 luôn nhanh hơn HTTP/1.1 trong mọi điều kiện mạng.',
        reality:
          'Trên mạng mất gói cao (packet loss), HTTP/2 vẫn bị nghẽn toàn bộ kết nối ở tầng TCP (TCP Head-of-Line blocking), khiến nhiều stream đứng chờ một gói bị mất.',
      },
      {
        myth: 'Status 200 OK nghĩa là nghiệp vụ chắc chắn thành công.',
        reality:
          'Một số API (như GraphQL hoặc hệ thống legacy) trả 200 OK nhưng bên trong JSON body lại chứa trường errors; cần kiểm tra cả status code lẫn payload.',
      },
      {
        myth: 'HTTPS mã hóa toàn bộ thông tin nên không ai biết bạn đang truy cập trang nào.',
        reality:
          'TLS mã hóa nội dung HTTP, nhưng tên miền vẫn có thể lộ qua DNS chưa mã hóa hoặc trường SNI trong gói ClientHello (trừ khi dùng DoH/ECH).',
      },
    ],
  },

  'software-engineering:web-frontend-foundations': {
    mentalModel: {
      summary:
        'Trình duyệt web là một cỗ máy biên dịch và kết xuất thời gian thực biến văn bản (HTML, CSS, JS) thành giao diện tương tác 60 khung hình/giây. HTML dựng cây cấu trúc (DOM), CSS dựng cây kiểu dáng (CSSOM), hai cây này hợp nhất thành Render Tree để tính toán kích thước (Layout) và vẽ điểm ảnh (Paint). JavaScript chạy trên luồng chính (Main Thread) cùng với Event Loop để xử lý sự kiện người dùng và cập nhật DOM, nên mọi tác vụ JS nặng đều có thể làm đơ toàn bộ giao diện.',
      analogyTitle: 'Dây chuyền dàn trang tạp chí trực tiếp',
      analogy:
        'HTML là bản thảo bài viết chia rõ tiêu đề, đoạn văn; CSS là quyển hướng dẫn trình bày quy định cỡ chữ, màu sắc, vị trí cột. Trình duyệt đóng vai người thợ dàn trang: đọc bản thảo và hướng dẫn để đo đạc từng khung (Layout) rồi in lên mặt giấy (Paint). JavaScript giống như biên tập viên đứng cạnh, có quyền sửa chữ hoặc đổi vị trí ảnh ngay lập tức, nhưng nếu biên tập viên mải tính toán quá lâu, người thợ dàn trang phải dừng tay chờ.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tích HTML & Xây dựng DOM',
        detail:
          'Trình duyệt đọc luồng byte HTML, tách token và dựng cây DOM. Khi gặp thẻ <script> thông thường, quá trình dựng DOM bị tạm dừng để tải và chạy JS (trừ khi có defer hoặc async).',
      },
      {
        step: 2,
        title: 'Phân tích CSS & Tạo Render Tree',
        detail:
          'CSS được phân tích thành CSSOM. Trình duyệt kết hợp DOM và CSSOM thành Render Tree, loại bỏ các phần tử ẩn như display: none.',
      },
      {
        step: 3,
        title: 'Layout (Reflow) & Paint',
        detail:
          'Trình duyệt tính tọa độ và kích thước chính xác của từng hộp (Box Model) trong viewport, sau đó vẽ màu nền, chữ, viền lên các lớp (layers).',
      },
      {
        step: 4,
        title: 'Composite trên GPU',
        detail:
          'Các lớp được ghép lại trên GPU để hiển thị ra màn hình. Thuộc tính như transform và opacity có thể chạy ở bước này mà không cần Layout hay Paint lại.',
      },
      {
        step: 5,
        title: 'Event Loop & Tương tác người dùng',
        detail:
          'Main Thread xử lý tuần tự Call Stack, Microtasks (Promise) và Macrotasks (click, timer). Giữ mỗi tác vụ dưới 16ms giúp giao diện phản hồi mượt mà.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược tải và kết xuất Web',
      headers: ['Tiêu chí', 'CSR (Client-Side)', 'SSR (Server-Side)', 'SSG (Static Site)'],
      rows: [
        ['Thời điểm tạo HTML', 'Tại trình duyệt bằng JS', 'Tại server mỗi request', 'Tại thời điểm build'],
        ['Tốc độ hiển thị đầu (FCP)', 'Chậm hơn do phải tải & chạy JS', 'Nhanh, có HTML ngay', 'Rất nhanh qua CDN'],
        ['Phù hợp nhất cho', 'Dashboard nội bộ, app tương tác cao', 'Trang cá nhân hóa, cần SEO động', 'Blog, tài liệu, landing page'],
      ],
    },
    whenToUse: [
      'Dùng Semantic HTML (<button>, <nav>, <main>) để có sẵn khả năng truy cập (accessibility) và hỗ trợ bàn phím.',
      'Dùng transform/opacity cho animation để chạy trên GPU, tránh gây Reflow liên tục.',
      'Dùng <script defer> hoặc code-splitting để không chặn quá trình dựng trang ban đầu.',
    ],
    whenNotToUse: [
      'Không dùng <div> gắn onClick thay cho <button> vì mất focus bàn phím và screen reader.',
      'Không thao tác DOM đọc-ghi xen kẽ trong vòng lặp (layout thrashing) gây tính toán lại kích thước hàng loạt.',
      'Không kéo cả framework nặng cho một trang tĩnh chỉ cần vài dòng tương tác nhỏ.',
    ],
    misconceptions: [
      {
        myth: 'Virtual DOM luôn nhanh hơn thao tác DOM thật.',
        reality:
          'Virtual DOM thực chất thêm chi phí so sánh cây (diffing) bằng JS; nó giúp code dễ bảo trì theo hướng khai báo, còn cập nhật trực tiếp có chủ đích vẫn nhanh hơn.',
      },
      {
        myth: 'async và defer trên thẻ <script> hoạt động giống hệt nhau.',
        reality:
          'async tải song song và chạy ngay khi tải xong (có thể chen ngang HTML), còn defer đợi HTML phân tích xong mới chạy theo đúng thứ tự khai báo.',
      },
      {
        myth: 'CSS không bao giờ chặn hiển thị trang.',
        reality:
          'CSS là render-blocking resource: trình duyệt sẽ đợi tải và phân tích xong CSS trước khi vẽ màn hình để tránh nháy giao diện chưa có kiểu dáng (FOUC).',
      },
    ],
  },

  'software-engineering:clean-code-patterns': {
    mentalModel: {
      summary:
        'Clean Code và Design Patterns không phải là viết code thật ngắn hay áp dụng thật nhiều mẫu thiết kế phức tạp, mà là quản lý sự phụ thuộc và giảm tải nhận thức cho người đọc sau này. Code được đọc nhiều hơn viết gấp nhiều lần; vì vậy đặt tên rõ ý định, tách hàm một trách nhiệm (Single Responsibility) và giữ luồng điều khiển phẳng (early return) giúp thay đổi hệ thống an toàn. Design Patterns là các giải pháp đã được kiểm chứng cho những bài toán lặp lại về cấu trúc và hành vi, chỉ nên dùng khi sự phức tạp thực sự xuất hiện.',
      analogyTitle: 'Bản vẽ điện nước trong một tòa nhà',
      analogy:
        'Một hệ thống dây điện chằng chịt không nhãn mác vẫn có thể sáng đèn lúc mới xây, nhưng khi cần sửa một ổ cắm, thợ điện phải dò từng sợi và dễ làm chập cả tầng. Clean Code giống như việc đi dây gọn theo từng khu vực có cầu dao riêng và dán nhãn rõ ràng. Design Patterns giống như các chuẩn đầu nối công nghiệp: chỉ cần lắp khi có nhiều thiết bị cần thay thế nóng, không cần gắn đầu nối công nghiệp cho một bóng đèn bàn.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đặt tên theo ý định (Intent-Revealing Names)',
        detail:
          'Tên biến, hàm và lớp phải trả lời được câu hỏi "nó đại diện cho cái gì" hoặc "nó làm gì" mà không cần đọc phần thân bên trong.',
      },
      {
        step: 2,
        title: 'Giữ hàm nhỏ & Thoát sớm (Early Return)',
        detail:
          'Kiểm tra điều kiện lỗi hoặc biên ở đầu hàm và return ngay, tránh lồng ghép if/else nhiều tầng làm người đọc phải nhớ trạng thái.',
      },
      {
        step: 3,
        title: 'Tách biệt trách nhiệm & Dependency Inversion',
        detail:
          'Tách logic nghiệp vụ thuần túy khỏi chi tiết hạ tầng (DB, HTTP, File) bằng interface hoặc truyền phụ thuộc từ ngoài vào (Dependency Injection).',
      },
      {
        step: 4,
        title: 'Nhận diện điểm biến thiên để áp dụng Pattern',
        detail:
          'Khi thấy nhiều nhánh switch/if-else lặp lại theo loại đối tượng, cân nhắc Strategy hoặc Factory; khi cần mở rộng hành vi linh hoạt, cân nhắc Decorator.',
      },
    ],
    comparison: {
      title: 'So sánh 3 nhóm Design Patterns cốt lõi',
      headers: ['Nhóm Pattern', 'Mục đích chính', 'Ví dụ điển hình'],
      rows: [
        ['Creational (Khởi tạo)', 'Kiểm soát cách tạo đối tượng, giảm phụ thuộc lớp cụ thể', 'Factory Method, Builder, Singleton'],
        ['Structural (Cấu trúc)', 'Lắp ghép lớp/đối tượng thành cấu trúc lớn hơn linh hoạt', 'Adapter, Decorator, Facade'],
        ['Behavioral (Hành vi)', 'Phân chia trách nhiệm và giao tiếp giữa các đối tượng', 'Strategy, Observer, Command'],
      ],
    },
    whenToUse: [
      'Áp dụng Rule of Three: chỉ trừu tượng hóa thành hàm dùng chung hoặc pattern khi đoạn logic lặp lại từ lần thứ ba trở lên.',
      'Dùng Strategy Pattern khi có nhiều thuật toán/chính sách (tính giá, thanh toán) cần hoán đổi độc lập.',
      'Dùng Adapter/Facade để bọc thư viện bên thứ ba, giúp dễ thay thế mà không sửa code nghiệp vụ.',
    ],
    whenNotToUse: [
      'Không áp dụng AbstractFactory hay Visitor cho bài toán CRUD đơn giản chỉ có 1-2 biến thể.',
      'Không tách hàm quá nhỏ đến mức mỗi hàm chỉ có 1 dòng gọi lại hàm khác, gây nhảy file liên tục.',
      'Không dùng Singleton tràn lan làm trạng thái toàn cục ẩn, gây khó khăn khi viết unit test song song.',
    ],
    misconceptions: [
      {
        myth: 'Áp dụng càng nhiều Design Pattern thì kiến trúc càng chuyên nghiệp.',
        reality:
          'Lạm dụng pattern khi chưa có nhu cầu thực tế (over-engineering) làm tăng số lượng file, lớp trừu tượng và khiến người mới mất nhiều thời gian lần theo luồng chạy.',
      },
      {
        myth: 'DRY (Don\'t Repeat Yourself) nghĩa là mọi đoạn code giống nhau đều phải gộp lại.',
        reality:
          'Hai đoạn code trông giống nhau nhưng thuộc hai nghiệp vụ khác nhau (sẽ tiến hóa khác nhau) thì không nên gộp chung, vì sẽ tạo ra sự phụ thuộc sai lầm.',
      },
      {
        myth: 'Code sạch thì không cần comment.',
        reality:
          'Code sạch giải thích "cái gì" và "như thế nào", nhưng comment vẫn rất cần thiết để giải thích "tại sao" lại chọn cách xử lý đó (ví dụ: workaround cho bug của API ngoài).',
      },
    ],
  },

  'software-engineering:engineering-craft': {
    mentalModel: {
      summary:
        'Engineering Craft là kỷ luật biến code chạy được thành phần mềm đáng tin cậy trong môi trường thực tế. Nó bao gồm quản lý phiên bản bằng Git sạch sẽ, kiểm thử tự động theo tháp kiểm thử (Test Pyramid), review code mang tính xây dựng và giữ hệ thống dễ quan sát (logging, error handling). Kỹ sư giỏi không chỉ tối ưu tốc độ viết tính năng hôm nay mà còn tối ưu chi phí bảo trì và sự tự tin khi deploy vào ngày mai.',
      analogyTitle: 'Kỷ luật bếp trưởng trong nhà hàng lớn',
      analogy:
        'Nấu một món ăn ngon ở nhà chỉ cần ngẫu hứng, nhưng phục vụ hàng trăm thực khách mỗi tối đòi hỏi quy trình: sơ chế chuẩn (lint/format), nếm thử từng khâu (unit/integration test), có người kiểm tra đĩa trước khi ra bàn (code review) và ghi chép công thức rõ ràng (Git history & docs). Nhờ kỷ luật đó, cả đội có thể thay nhau đứng bếp mà chất lượng món ăn không đổi.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Quản lý thay đổi với Git có chủ đích',
        detail:
          'Chia nhỏ công việc thành các commit logic, thông điệp rõ ràng (Conventional Commits) và giữ Pull Request gọn để người khác review được kỹ.',
      },
      {
        step: 2,
        title: 'Xây dựng lưới an toàn bằng Testing',
        detail:
          'Viết Unit Test nhanh cho logic nghiệp vụ, Integration Test cho tương tác DB/API và một số ít E2E Test cho luồng quan trọng nhất.',
      },
      {
        step: 3,
        title: 'Code Review tập trung vào thiết kế & rủi ro',
        detail:
          'Để máy lo format/lint qua CI; con người tập trung kiểm tra tính đúng đắn, edge case, bảo mật và khả năng đọc hiểu.',
      },
      {
        step: 4,
        title: 'Tự động hóa CI/CD & Quan sát sau phát hành',
        detail:
          'Mọi PR đều chạy test và build tự động. Khi lên production, log có cấu trúc (structured logging) và cảnh báo lỗi giúp phát hiện sự cố sớm.',
      },
    ],
    comparison: {
      title: 'So sánh các cấp độ kiểm thử (Test Pyramid)',
      headers: ['Cấp độ', 'Tốc độ & Chi phí', 'Phạm vi kiểm chứng'],
      rows: [
        ['Unit Test', 'Rất nhanh (ms), chi phí thấp', 'Một hàm hoặc module cô lập, mock phụ thuộc ngoài'],
        ['Integration Test', 'Trung bình (giây), cần DB/container', 'Sự phối hợp giữa service, repository và database thật'],
        ['End-to-End (E2E)', 'Chậm (phút), dễ flaky', 'Toàn bộ luồng người dùng từ giao diện đến backend'],
      ],
    },
    whenToUse: [
      'Viết test tự động trước hoặc ngay khi sửa bug (regression test) để bug không bao giờ quay lại.',
      'Dùng CI pipeline chặn merge nếu test fail hoặc lint lỗi.',
      'Giữ Pull Request dưới ~300-400 dòng thay đổi để đảm bảo chất lượng review.',
    ],
    whenNotToUse: [
      'Không chạy theo chỉ số 100% code coverage bằng cách viết test vô nghĩa cho getter/setter.',
      'Không viết E2E test cho mọi tổ hợp nhập liệu nhỏ lẻ vốn nên kiểm tra bằng Unit Test.',
      'Không dùng force-push lên nhánh chung (main/develop) làm mất lịch sử của đồng đội.',
    ],
    misconceptions: [
      {
        myth: 'Viết test làm chậm tiến độ phát triển dự án.',
        reality:
          'Test tốn thêm thời gian ban đầu nhưng tiết kiệm rất nhiều giờ debug thủ công và sửa lỗi hồi quy khi codebase lớn lên.',
      },
      {
        myth: 'Code Review là để bắt lỗi chính tả và phong cách viết code.',
        reality:
          'Việc đó nên giao cho Prettier/ESLint/CI; giá trị thật của Code Review là chia sẻ kiến thức và phát hiện lỗ hổng logic trước khi ra production.',
      },
      {
        myth: 'Refactor là việc tách riêng thành một sprint lớn cuối dự án.',
        reality:
          'Refactor hiệu quả nhất là làm liên tục từng chút một (Boy Scout Rule: để lại code sạch hơn lúc mới vào) ngay trong quá trình làm tính năng.',
      },
    ],
  },

  'software-engineering:linux-docker-containers': {
    mentalModel: {
      summary:
        'Linux cung cấp nền tảng tiến trình, hệ thống tệp và quyền hạn cho hầu hết máy chủ hiện đại, còn Docker đóng gói ứng dụng cùng toàn bộ thư viện phụ thuộc vào một đơn vị chuẩn hóa gọi là Container. Khác với máy ảo (VM) phải chạy cả hệ điều hành riêng, container dùng chung nhân Linux (kernel) của máy chủ nhưng được cô lập về không gian tên (namespaces) và giới hạn tài nguyên (cgroups). Nhờ vậy, phần mềm chạy giống hệt nhau từ máy lập trình viên lên đến môi trường production.',
      analogyTitle: 'Container vận tải trên cùng một con tàu',
      analogy:
        'Máy ảo giống như mỗi gia đình tự thuê một chiếc xe tải riêng có cả động cơ và tài xế (OS riêng), rất nặng và tốn nhiên liệu. Docker Container giống như các thùng hàng tiêu chuẩn xếp trên cùng một con tàu lớn (Linux Kernel): hàng hóa bên trong (code và thư viện) được đóng kín, không lẫn vào nhau, và có thể cẩu từ tàu này sang tàu khác mà không cần đóng gói lại.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Viết Dockerfile theo từng lớp (Layers)',
        detail:
          'Mỗi lệnh (FROM, COPY, RUN) tạo ra một lớp chỉ đọc. Đặt các bước ít thay đổi (cài dependencies) lên trên để tận dụng build cache.',
      },
      {
        step: 2,
        title: 'Build Image & Tối ưu kích thước',
        detail:
          'Dùng multi-stage build để biên dịch ở stage đầu và chỉ copy file thực thi sang image nền gọn nhẹ (như Alpine hoặc Distroless).',
      },
      {
        step: 3,
        title: 'Chạy Container với Namespaces & Cgroups',
        detail:
          'Docker Engine tạo tiến trình cô lập (PID, Network, Mount) trên kernel Linux và áp đặt giới hạn CPU/RAM để một container không làm sập máy chủ.',
      },
      {
        step: 4,
        title: 'Quản lý dữ liệu bền vững bằng Volumes',
        detail:
          'Vì hệ thống tệp của container sẽ mất khi container bị xóa, dữ liệu như database phải được gắn (mount) ra Docker Volume hoặc Bind Mount.',
      },
    ],
    comparison: {
      title: 'So sánh Container (Docker) và Máy ảo (VM)',
      headers: ['Tiêu chí', 'Docker Container', 'Virtual Machine (VM)'],
      rows: [
        ['Kiến trúc cô lập', 'Chia sẻ Host OS Kernel qua namespaces/cgroups', 'Chạy Guest OS đầy đủ qua Hypervisor'],
        ['Thời gian khởi động', 'Vài trăm mili-giây đến vài giây', 'Vài chục giây đến vài phút'],
        ['Dung lượng & Tài nguyên', 'Nhẹ (vài chục MB), ít tốn RAM', 'Nặng (hàng GB), tốn RAM cho từng OS'],
      ],
    },
    whenToUse: [
      'Dùng Docker để đồng bộ môi trường dev/staging/prod, loại bỏ lỗi "trên máy tôi vẫn chạy".',
      'Dùng Docker Compose để dựng nhanh cụm nhiều dịch vụ cục bộ (App + Postgres + Redis).',
      'Dùng multi-stage build và user không phải root (non-root user) cho image production.',
    ],
    whenNotToUse: [
      'Không lưu dữ liệu quan trọng trực tiếp bên trong container layer mà không gắn Volume.',
      'Không chạy nhiều tiến trình không liên quan (ví dụ: cả Nginx, App và DB) nhồi vào chung một container.',
      'Không nhúng secret/API key cứng vào Dockerfile vì ai có image cũng đọc được lịch sử layer.',
    ],
    misconceptions: [
      {
        myth: 'Docker là một máy ảo thu nhỏ có hệ điều hành riêng hoàn toàn.',
        reality:
          'Container chỉ là tiến trình Linux bình thường được cô lập và dùng chung nhân (kernel) với máy chủ; nó không có kernel riêng.',
      },
      {
        myth: 'Chạy app trong Docker thì tự động an toàn tuyệt đối.',
        reality:
          'Nếu chạy container với quyền root mặc định hoặc mount socket Docker vào trong, kẻ tấn công thoát ra ngoài có thể chiếm quyền cả máy chủ.',
      },
      {
        myth: 'Container tắt đi là toàn bộ dữ liệu biến mất ngay lập tức.',
        reality:
          'Dữ liệu chỉ mất khi bạn xóa container (docker rm); khi chỉ dừng (docker stop), lớp ghi vẫn còn nhưng không nên dựa vào đó để lưu trữ lâu dài.',
      },
    ],
  },

  'software-engineering:database-schema-modeling': {
    mentalModel: {
      summary:
        'Thiết kế lược đồ cơ sở dữ liệu (Schema Modeling) là nghệ thuật tổ chức dữ liệu sao cho vừa phản ánh đúng thực tế nghiệp vụ, vừa đảm bảo tính toàn vẹn và tốc độ truy vấn khi dữ liệu tăng trưởng. Trong cơ sở dữ liệu quan hệ (SQL), chuẩn hóa (Normalization) giúp loại bỏ dữ liệu trùng lặp và bất thường khi cập nhật, còn chỉ mục (Index) tạo ra cấu trúc tra cứu nhanh như mục lục sách. Tuy nhiên, mọi index đều làm chậm thao tác ghi và tốn dung lượng, nên thiết kế tốt luôn là sự cân bằng giữa đọc, ghi và tính nhất quán.',
      analogyTitle: 'Tủ hồ sơ kế toán và mục lục tra cứu',
      analogy:
        'Chuẩn hóa giống như việc ghi thông tin khách hàng ở một tờ hồ sơ duy nhất rồi dùng mã khách hàng để tham chiếu trên các hóa đơn, thay vì chép lại địa chỉ khách hàng lên hàng trăm hóa đơn. Nhờ vậy, khi khách đổi địa chỉ, bạn chỉ sửa một chỗ. Index giống như bảng mục lục xếp theo tên ở đầu tủ: tìm hồ sơ rất nhanh, nhưng mỗi lần thêm hồ sơ mới, nhân viên phải mất công cập nhật lại bảng mục lục đó.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định thực thể & Quan hệ (ERD)',
        detail:
          'Liệt kê các đối tượng cốt lõi (User, Order, Product) và xác định quan hệ 1-1, 1-n hoặc n-n (cần bảng trung gian).',
      },
      {
        step: 2,
        title: 'Áp dụng chuẩn hóa (1NF, 2NF, 3NF)',
        detail:
          'Đảm bảo mỗi ô chỉ chứa một giá trị nguyên tử, tách các nhóm dữ liệu lặp lại ra bảng riêng và dùng Foreign Key để ràng buộc toàn vẹn.',
      },
      {
        step: 3,
        title: 'Chọn kiểu dữ liệu & Ràng buộc chặt chẽ',
        detail:
          'Dùng kiểu dữ liệu chính xác (ví dụ: DECIMAL/INTEGER cho tiền tệ thay vì FLOAT, TIMESTAMPTZ cho thời gian) và thêm NOT NULL, UNIQUE, CHECK.',
      },
      {
        step: 4,
        title: 'Thiết kế Index theo mẫu truy vấn',
        detail:
          'Tạo B-Tree index trên các cột thường xuyên xuất hiện trong WHERE, JOIN, ORDER BY; chú ý thứ tự cột trong Composite Index.',
      },
    ],
    comparison: {
      title: 'So sánh Chuẩn hóa (Normalized) và Phi chuẩn hóa (Denormalized)',
      headers: ['Tiêu chí', 'Normalized (3NF)', 'Denormalized'],
      rows: [
        ['Tính toàn vẹn dữ liệu', 'Rất cao, ít rủi ro dữ liệu mâu thuẫn', 'Thấp hơn, phải đồng bộ nhiều nơi khi sửa'],
        ['Tốc độ ghi (INSERT/UPDATE)', 'Nhanh, chỉ sửa 1 chỗ', 'Chậm hơn do phải cập nhật bản sao'],
        ['Tốc độ đọc (SELECT)', 'Cần JOIN nhiều bảng', 'Rất nhanh, đọc trực tiếp từ 1 bảng'],
      ],
    },
    whenToUse: [
      'Mặc định chuẩn hóa tới 3NF cho dữ liệu giao dịch (OLTP) để đảm bảo tính đúng đắn.',
      'Dùng Transaction (ACID) khi nhiều thao tác ghi phải thành công hoặc thất bại cùng lúc (ví dụ: chuyển tiền).',
      'Dùng Migration có kiểm soát phiên bản (Flyway, Prisma, Drizzle) thay vì sửa tay trực tiếp trên production.',
    ],
    whenNotToUse: [
      'Không dùng kiểu FLOAT/DOUBLE để lưu tiền tệ vì sai số dấu phẩy động.',
      'Không đánh Index bừa bãi lên mọi cột vì sẽ làm chậm INSERT/UPDATE/DELETE đáng kể.',
      'Không phi chuẩn hóa sớm khi chưa đo đạc thấy truy vấn JOIN thực sự là nút thắt cổ chai.',
    ],
    misconceptions: [
      {
        myth: 'JOIN trong SQL rất chậm nên phải tránh bằng mọi giá.',
        reality:
          'Database quan hệ được tối ưu cực tốt cho JOIN trên các cột có Index; phần lớn trường hợp JOIN vài bảng vẫn chạy trong vài mili-giây.',
      },
      {
        myth: 'NoSQL luôn nhanh hơn và mở rộng tốt hơn SQL.',
        reality:
          'NoSQL chỉ nhanh cho các mẫu truy vấn đơn giản theo key/document; nếu dữ liệu có nhiều quan hệ phức tạp, SQL vẫn dễ bảo trì và ổn định hơn.',
      },
      {
        myth: 'Có Index rồi thì mọi câu truy vấn đều tự động dùng Index.',
        reality:
          'Nếu viết điều kiện làm biến đổi cột (như WHERE YEAR(created_at) = 2025 hoặc LIKE "%abc"), database thường phải quét toàn bảng (Full Table Scan).',
      },
    ],
  },

  'software-engineering:behavioral-star-communication': {
    mentalModel: {
      summary:
        'Giao tiếp kỹ thuật hiệu quả và trả lời phỏng vấn hành vi theo cấu trúc STAR (Situation, Task, Action, Result) giúp người nghe nắm bắt nhanh bối cảnh, vai trò cá nhân và tác động thực tế của bạn. Thay vì kể lan man cả dự án hoặc nói chung chung "chúng tôi đã làm", mô hình này buộc bạn làm rõ vấn đề cụ thể, quyết định kỹ thuật bạn tự tay thực hiện (Action) và kết quả đo lường được (Result). Trong công việc hằng ngày, tư duy tương tự giúp bạn viết báo cáo sự cố, đề xuất kiến trúc (RFC) và trao đổi với quản lý cực kỳ súc tích.',
      analogyTitle: 'Bản tóm tắt hồ sơ bệnh án cho bác sĩ trực',
      analogy:
        'Khi bàn giao ca trực, bác sĩ không kể lại toàn bộ tiểu sử bệnh nhân từ nhỏ, mà nói ngắn gọn: tình trạng lúc nhập viện (Situation), mục tiêu cần xử lý trong ca (Task), phác đồ đã tiêm/mổ (Action) và chỉ số sinh tồn sau đó (Result). Người nghe lập tức hiểu mức độ nghiêm trọng và năng lực xử lý của bạn.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Situation (Bối cảnh) - 10% thời lượng',
        detail:
          'Nêu ngắn gọn dự án, quy mô hệ thống và vấn đề hoặc xung đột cụ thể đang xảy ra, tránh kể lể dài dòng.',
      },
      {
        step: 2,
        title: 'Task (Nhiệm vụ) - 10% thời lượng',
        detail:
          'Làm rõ trách nhiệm riêng của bạn trong tình huống đó và mục tiêu hoặc ràng buộc cần đạt được.',
      },
      {
        step: 3,
        title: 'Action (Hành động) - 60% thời lượng',
        detail:
          'Dùng ngôi "Tôi" để mô tả từng bước bạn đã làm, các phương án bạn cân nhắc (trade-offs) và cách bạn thuyết phục hoặc phối hợp với đồng đội.',
      },
      {
        step: 4,
        title: 'Result (Kết quả) - 20% thời lượng',
        detail:
          'Đưa ra con số cụ thể (giảm 40% latency, tiết kiệm 5 giờ/tuần, 0 downtime) và bài học rút ra nếu có.',
      },
    ],
    comparison: {
      title: 'So sánh cách trả lời thông thường và cấu trúc STAR',
      headers: ['Tiêu chí', 'Kể chuyện tự do', 'Cấu trúc STAR'],
      rows: [
        ['Trọng tâm', 'Dễ sa đà vào bối cảnh chung của team', 'Tập trung vào hành động cá nhân và trade-offs'],
        ['Bằng chứng năng lực', 'Mơ hồ ("làm hệ thống nhanh hơn")', 'Đo lường được ("giảm p95 từ 800ms xuống 180ms")'],
        ['Thời lượng', 'Dễ dài dòng quá 5 phút', 'Gọn gàng trong 2-3 phút, dễ theo dõi'],
      ],
    },
    whenToUse: [
      'Dùng STAR cho câu hỏi phỏng vấn về xung đột nhóm, sự cố production, quyết định kiến trúc hoặc thất bại đáng nhớ.',
      'Chuẩn bị sẵn 4-5 câu chuyện thật có số liệu để linh hoạt điều chỉnh cho nhiều câu hỏi khác nhau.',
      'Áp dụng tinh thần tương tự (Bối cảnh -> Hành động -> Kết quả) khi viết cập nhật tiến độ hoặc post-mortem.',
    ],
    whenNotToUse: [
      'Không dùng ngôi "chúng tôi" liên tục khiến người phỏng vấn không biết bạn thực sự làm phần nào.',
      'Không bịa số liệu hoặc nhận công sức của người khác làm của mình, vì câu hỏi đào sâu sẽ làm lộ ngay.',
      'Không trả lời kiểu học thuộc lòng cứng nhắc như đọc văn mẫu.',
    ],
    misconceptions: [
      {
        myth: 'Câu chuyện thất bại sẽ làm mất điểm trong mắt nhà tuyển dụng.',
        reality:
          'Nhà tuyển dụng đánh giá rất cao ứng viên dám nhận trách nhiệm, phân tích được nguyên nhân gốc rễ và thay đổi quy trình để không lặp lại.',
      },
      {
        myth: 'Chỉ cần kể thành tích kỹ thuật, không cần nói đến yếu tố con người.',
        reality:
          'Ở cấp độ càng cao, cách bạn lắng nghe, xử lý bất đồng và căn chỉnh với mục tiêu kinh doanh quan trọng ngang với năng lực viết code.',
      },
      {
        myth: 'Không có số liệu chính xác tuyệt đối thì không thể nêu Result.',
        reality:
          'Bạn có thể nêu khoảng ước lượng trung thực (ví dụ: giảm thời gian deploy từ ~30 phút xuống dưới 5 phút) hoặc tác động định tính rõ ràng.',
      },
    ],
  },

  'software-engineering:performance-testing-profiling': {
    mentalModel: {
      summary:
        'Tối ưu hiệu năng không phải là đoán mò xem đoạn code nào chậm rồi sửa theo cảm tính, mà là chu trình khoa học: Đo lường -> Tìm nút thắt -> Sửa -> Đo lại. Một hệ thống chỉ nhanh bằng điểm nghẽn chậm nhất của nó (định luật Amdahl), và phần lớn thời gian thực thi thường tập trung ở một phần rất nhỏ code hoặc truy vấn (quy tắc 80/20). Dùng công cụ Profiling (Flamegraph, Query EXPLAIN) và Load Testing giúp bạn tối ưu đúng chỗ có tác động lớn nhất mà không làm code trở nên phức tạp vô ích.',
      analogyTitle: 'Phân luồng giao thông bằng camera đo lưu lượng',
      analogy:
        'Nếu một tuyến đường bị kẹt xe, việc mở rộng một đoạn đường vắng cách đó 5km sẽ không giải quyết được gì. Bạn phải dùng camera đo lưu lượng (Profiler) để tìm đúng ngã tư đang ùn tắc (Bottleneck), rồi mới quyết định mở thêm làn hay chỉnh đèn tín hiệu tại chính ngã tư đó, sau đó đo lại tốc độ dòng xe.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Đặt mục tiêu & Chỉ số chuẩn (Baseline)',
        detail:
          'Xác định rõ chỉ số cần cải thiện như Latency (p50, p95, p99), Throughput (RPS) hay mức tiêu thụ RAM/CPU trước khi sửa bất kỳ dòng code nào.',
      },
      {
        step: 2,
        title: 'Profiling để tìm Bottleneck',
        detail:
          'Dùng Flamegraph cho CPU/Memory hoặc EXPLAIN ANALYZE cho SQL để nhìn chính xác hàm hoặc truy vấn nào đang chiếm nhiều thời gian nhất.',
      },
      {
        step: 3,
        title: 'Kiểm thử tải (Load & Stress Testing)',
        detail:
          'Dùng công cụ như k6 hoặc Locust giả lập lưu lượng thực tế và đột biến để xem hệ thống vỡ ở ngưỡng nào (DB connection pool, CPU hay mạng).',
      },
      {
        step: 4,
        title: 'Tối ưu có mục tiêu & Đo kiểm chứng',
        detail:
          'Áp dụng giải pháp (thêm Index, sửa lỗi N+1 query, thêm Cache, xử lý bất đồng bộ) rồi chạy lại bài test cũ để xác nhận mức cải thiện thực tế.',
      },
    ],
    comparison: {
      title: 'So sánh các loại kiểm thử hiệu năng phổ biến',
      headers: ['Loại kiểm thử', 'Mục đích chính', 'Câu hỏi trả lời'],
      rows: [
        ['Load Test', 'Kiểm tra ở mức tải kỳ vọng hằng ngày', 'Hệ thống có đạt SLA ở 1,000 RPS không?'],
        ['Stress Test', 'Tăng tải vượt ngưỡng để tìm điểm gãy', 'Hệ thống sập ở mức nào và hồi phục ra sao?'],
        ['Soak / Endurance Test', 'Chạy tải ổn định trong nhiều giờ', 'Có bị rò rỉ bộ nhớ (memory leak) hay đầy kết nối không?'],
      ],
    },
    whenToUse: [
      'Luôn đo bằng Profiler hoặc EXPLAIN ANALYZE trước khi tối ưu bất kỳ tính năng nào.',
      'Theo dõi phân vị p95 và p99 thay vì chỉ nhìn giá trị trung bình (average), vì người dùng chậm nhất mới là người rời bỏ hệ thống.',
      'Chạy Load Test cho các endpoint quan trọng trước các đợt sự kiện lớn hoặc ra mắt sản phẩm.',
    ],
    whenNotToUse: [
      'Không tối ưu sớm (premature optimization) những đoạn code chạy 1 lần lúc khởi động hoặc chỉ xử lý vài chục phần tử.',
      'Không dùng Cache để che giấu một câu truy vấn SQL viết sai hoặc thiếu Index nếu có thể sửa gốc rễ.',
      'Không chạy Load Test trực tiếp lên môi trường production khi chưa có sự đồng ý và kế hoạch cô lập.',
    ],
    misconceptions: [
      {
        myth: 'Độ phức tạp thuật toán O(n) tốt hơn thì luôn chạy nhanh hơn O(n^2) trong thực tế.',
        reality:
          'Với dữ liệu nhỏ (n < 50), thuật toán O(n^2) đơn giản tận dụng tốt CPU cache đôi khi nhanh hơn thuật toán O(n log n) có chi phí khởi tạo lớn.',
      },
      {
        myth: 'Response time trung bình 100ms nghĩa là mọi người dùng đều thấy nhanh.',
        reality:
          'Giá trị trung bình che giấu phần đuôi (tail latency): 95% người dùng có thể nhận kết quả trong 50ms, nhưng 5% còn lại phải chờ tới 3 giây.',
      },
      {
        myth: 'Cứ nâng cấp CPU/RAM (scale up) là hết chậm.',
        reality:
          'Nếu nút thắt là khóa bảng (DB lock), lỗi N+1 query hoặc giới hạn connection pool, thêm CPU không giúp hệ thống nhanh hơn mà còn tốn tiền vô ích.',
      },
    ],
  },
};
