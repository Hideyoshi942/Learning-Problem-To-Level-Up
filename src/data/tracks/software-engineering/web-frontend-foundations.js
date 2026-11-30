export default {
  slug: 'web-frontend-foundations',
  order: 4,
  emoji: '🖥️',
  title: 'Web & Frontend Foundations',
  subtitle: 'Critical Rendering Path, Core Web Vitals, Storage, Security & A11y',
  overview:
    'Frontend hiện đại không chỉ là viết component React. Hiểu cách trình duyệt dựng DOM/CSSOM, tối ưu LCP/INP/CLS, bảo vệ người dùng khỏi XSS/CSRF và đảm bảo Accessibility là nền tảng của kỹ sư web chuyên nghiệp.',
  concepts: [
    {
      title: '1. Critical Rendering Path (CRP)',
      summary:
        'Chuỗi bước trình duyệt biến HTML/CSS/JS thành pixel trên màn hình: DOM + CSSOM → Render Tree → Layout (Reflow) → Paint → Composite.',
      keyPoints: [
        'CSS là render-blocking: trình duyệt chờ CSSOM xong mới render.',
        'JS mặc định là parser-blocking; dùng defer (giữ thứ tự, chạy sau parse HTML) hoặc async (chạy ngay khi tải xong).',
        'Tránh Layout Thrashing: đọc (offsetHeight) rồi ghi (style.height) liên tục trong vòng lặp gây ép trình duyệt reflow nhiều lần.'
      ],
      tradeoff: 'Inline critical CSS giúp First Paint nhanh hơn nhưng làm tăng kích thước HTML và mất cache riêng cho file CSS.'
    },
    {
      title: '2. Core Web Vitals: LCP, INP, CLS',
      summary:
        '3 chỉ số đo trải nghiệm thực tế của Google: tốc độ tải (LCP), độ mượt tương tác (INP) và độ ổn định bố cục (CLS).',
      keyPoints: [
        'LCP (Largest Contentful Paint) <= 2.5s: tối ưu bằng preload hero image, fetchpriority="high", SSR/CDN.',
        'INP (Interaction to Next Paint) <= 200ms: giảm Long Tasks (> 50ms) trên Main Thread, chia nhỏ tác vụ nặng.',
        'CLS (Cumulative Layout Shift) <= 0.1: luôn khai báo width/height hoặc aspect-ratio cho ảnh/video/ad slot.'
      ],
      tradeoff: 'Tải quá nhiều JS bundle cho SPA làm tăng INP và LCP; SSR/Partial Hydration cải thiện LCP nhưng tăng độ phức tạp server.'
    },
    {
      title: '3. Browser Storage: Cookie, LocalStorage, SessionStorage, IndexedDB',
      summary:
        'Mỗi cơ chế lưu trữ có dung lượng, vòng đời và mức độ bảo mật khác nhau.',
      keyPoints: [
        'Cookie (~4KB): tự động gửi kèm mọi HTTP request cùng domain; hỗ trợ HttpOnly, Secure, SameSite.',
        'localStorage (~5-10MB): đồng bộ (sync), tồn tại vĩnh viễn theo origin, dễ bị đọc nếu dính XSS.',
        'IndexedDB: bất đồng bộ, lưu dữ liệu lớn/có cấu trúc (offline-first app).'
      ],
      tradeoff: 'Không bao giờ lưu Refresh Token hoặc thông tin nhạy cảm vào localStorage; hãy dùng HttpOnly + Secure + SameSite Cookie.'
    },
    {
      title: '4. Web Security: XSS, CSRF & CSP',
      summary:
        'Bảo vệ ứng dụng web trước tấn công chèn mã độc và giả mạo yêu cầu.',
      keyPoints: [
        'XSS (Cross-Site Scripting): kẻ tấn công chèn JS độc vào trang. Phòng chống: escape output, tránh dangerouslySetInnerHTML, dùng Content-Security-Policy (CSP).',
        'CSRF (Cross-Site Request Forgery): lợi dụng cookie tự động gửi từ site khác. Phòng chống: SameSite=Lax/Strict + CSRF Token.',
        'CSP header giới hạn nguồn script/style/connect được phép thực thi.'
      ],
      tradeoff: 'CSP quá chặt (không cho inline script) đòi hỏi cấu hình nonce/hash cẩn thận khi dùng analytics hoặc third-party widget.'
    },
    {
      title: '5. Client State, Server Cache & Stale-While-Revalidate',
      summary:
        'Phân biệt UI state cục bộ (modal open, form input) với Server state (dữ liệu từ API có cache, loading, error).',
      keyPoints: [
        'Stale-While-Revalidate (SWR): trả dữ liệu cache ngay lập tức cho mượt UI, đồng thời fetch ngầm để cập nhật.',
        'Optimistic Update: cập nhật UI trước khi API trả về, rollback nếu lỗi.',
        'Debounce (chờ ngừng gõ) vs Throttle (giới hạn tần suất thực thi).'
      ],
      tradeoff: 'Optimistic Update mang lại cảm giác tức thì nhưng phức tạp khi xử lý conflict và rollback.'
    },
    {
      title: '6. Accessibility (A11y) & Semantic HTML',
      summary:
        'Đảm bảo mọi người dùng (kể cả dùng bàn phím hoặc Screen Reader) đều sử dụng được sản phẩm.',
      keyPoints: [
        'Ưu tiên thẻ ngữ nghĩa (<button>, <nav>, <main>, <label>) thay vì <div onClick>.',
        'Quản lý focus (focus trap trong modal, :focus-visible rõ ràng) và hỗ trợ phím Tab/Escape.',
        'Độ tương phản màu (WCAG AA >= 4.5:1 cho chữ thường) và thuộc tính alt cho ảnh.'
      ],
      tradeoff: 'Thêm ARIA sai cách còn tệ hơn không dùng ARIA; quy tắc vàng là dùng Native HTML trước.'
    }
  ],
  demos: [
    {
      title: 'Escape HTML chống XSS cơ bản',
      description: 'Chuyển các ký tự nguy hiểm (<, >, &, ", \') thành HTML entities an toàn.',
      code:
        "function escapeHTML(str) {\n" +
        "  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' };\n" +
        "  return str.replace(/[&<>\"']/g, (ch) => map[ch]);\n" +
        "}\n" +
        "const userInput = '<script>alert(\"XSS\")</script>';\n" +
        "console.log('Safe:', escapeHTML(userInput));"
    },
    {
      title: 'Mô phỏng Debounce đồng bộ',
      description: 'Chỉ thực thi hàm sau khi chuỗi sự kiện ngừng lại đủ khoảng thời gian delay.',
      code:
        "function simulateDebounce(events, delay) {\n" +
        "  const executed = [];\n" +
        "  for (let i = 0; i < events.length; i++) {\n" +
        "    const isLast = i === events.length - 1;\n" +
        "    const gap = isLast ? Infinity : events[i + 1].time - events[i].time;\n" +
        "    if (gap >= delay) executed.push(events[i].value);\n" +
        "  }\n" +
        "  return executed;\n" +
        "}\n" +
        "const typing = [\n" +
        "  { time: 0, value: 'r' },\n" +
        "  { time: 100, value: 're' },\n" +
        "  { time: 200, value: 'rea' },\n" +
        "  { time: 600, value: 'react' }\n" +
        "];\n" +
        "console.log('API calls (delay 300ms):', simulateDebounce(typing, 300));"
    }
  ],
  interactive: {
    title: 'Core Web Vitals Budget Checker',
    description: 'Nhập 3 chỉ số LCP (ms), INP (ms), CLS cách nhau bởi dấu phẩy (ví dụ: 2100, 180, 0.05) để đánh giá đạt chuẩn Good hay Needs Improvement.',
    placeholder: 'LCP(ms), INP(ms), CLS - ví dụ: 2100, 180, 0.05',
    run: (val) => {
      const parts = String(val).split(',').map((s) => Number(s.trim()));
      if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n) || n < 0)) {
        return 'Vui lòng nhập đúng định dạng: LCP, INP, CLS (ví dụ: 2100, 180, 0.05)';
      }
      const [lcp, inp, cls] = parts;
      const rate = (v, good, poor) => (v <= good ? 'GOOD' : v <= poor ? 'NEEDS IMPROVEMENT' : 'POOR');
      return [
        `LCP (${lcp}ms): ${rate(lcp, 2500, 4000)} (chuẩn <= 2500ms)`,
        `INP (${inp}ms): ${rate(inp, 200, 500)} (chuẩn <= 200ms)`,
        `CLS (${cls}): ${rate(cls, 0.1, 0.25)} (chuẩn <= 0.1)`
      ].join('\n');
    }
  },
  codingChallenges: [
    {
      id: 'web-escape-html',
      title: 'Escape HTML (XSS Prevention)',
      task: 'Viết hàm sanitizeText(str) thay thế các ký tự &, <, >, ", \' thành HTML entities tương ứng (&amp;, &lt;, &gt;, &quot;, &#39;) để ngăn XSS.',
      fnName: 'sanitizeText',
      starterCode:
        "function sanitizeText(str) {\n" +
        "  // TODO: Escape &, <, >, \", '\n" +
        "  return str;\n" +
        "}",
      solution:
        "function sanitizeText(str) {\n" +
        "  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;', \"'\": '&#39;' };\n" +
        "  return String(str).replace(/[&<>\"']/g, (ch) => entities[ch]);\n" +
        "}",
      testCases: [
        { name: 'Script tag', args: ['<script>alert(1)</script>'], expected: '&lt;script&gt;alert(1)&lt;/script&gt;' },
        { name: 'Quotes & Ampersand', args: ['Tom & "Jerry" \'s'], expected: 'Tom &amp; &quot;Jerry&quot; &#39;s' },
        { name: 'Plain text', args: ['Hello World'], expected: 'Hello World' }
      ],
      hint: 'Dùng String.prototype.replace với regex /[&<>"\']/g và bảng ánh xạ object.'
    }
  ],
  quiz: [
    {
      question: 'Thuộc tính nào trên thẻ <script> giúp tải song song với HTML và chỉ thực thi theo đúng thứ tự sau khi HTML parse xong?',
      options: ['async', 'defer', 'module-sync', 'blocking'],
      answer: 1,
      explain: 'defer tải script song song không chặn parser và đảm bảo thực thi theo thứ tự xuất hiện trước sự kiện DOMContentLoaded.'
    },
    {
      question: 'Cách lưu trữ Refresh Token an toàn nhất trên trình duyệt để chống XSS đọc trộm là gì?',
      options: [
        'localStorage',
        'sessionStorage',
        'Cookie với cờ HttpOnly, Secure và SameSite',
        'Biến toàn cục window.__TOKEN__'
      ],
      answer: 2,
      explain: 'Cookie có HttpOnly không thể bị đọc bởi JavaScript (document.cookie), giúp bảo vệ token ngay cả khi trang bị XSS.'
    },
    {
      question: 'Để giữ chỉ số CLS (Cumulative Layout Shift) <= 0.1 khi render ảnh từ mạng, ta nên làm gì?',
      options: [
        'Luôn khai báo width/height hoặc CSS aspect-ratio cho khung chứa ảnh',
        'Dùng ảnh PNG thay vì WebP',
        'Tải ảnh bằng fetch() rồi mới gán vào DOM',
        'Ẩn toàn bộ trang cho đến khi tất cả ảnh tải xong'
      ],
      answer: 0,
      explain: 'Khai báo kích thước hoặc aspect-ratio giúp trình duyệt dành sẵn không gian (space reservation) trước khi ảnh tải xong, tránh nhảy layout.'
    },
    {
      question: 'Nguyên tắc vàng khi làm Accessibility (A11y) cho các thành phần tương tác như nút bấm là gì?',
      options: [
        'Dùng <div onClick> và thêm tabindex="0"',
        'Ưu tiên dùng thẻ HTML ngữ nghĩa gốc như <button>',
        'Tắt outline khi focus để giao diện đẹp hơn',
        'Chỉ cần thêm aria-label cho mọi thẻ div'
      ],
      answer: 1,
      explain: 'Thẻ <button> có sẵn hỗ trợ bàn phím (Enter/Space), focusable và vai trò ngữ nghĩa cho Screen Reader.'
    }
  ]
};
