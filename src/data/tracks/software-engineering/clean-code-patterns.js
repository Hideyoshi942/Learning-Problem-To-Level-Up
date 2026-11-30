export default {
  slug: 'clean-code-patterns',
  order: 5,
  emoji: '✨',
  title: 'Clean Code, SOLID & Design Patterns',
  subtitle: 'Viết code dễ đọc, dễ test, dễ mở rộng và tránh over-engineering',
  overview:
    'Code được đọc nhiều hơn viết gấp 10 lần. Nắm vững SOLID, Strategy/Factory, Dependency Injection, Immutability và nhận diện Code Smells giúp bạn giữ codebase khỏe mạnh khi team và tính năng phình to.',
  concepts: [
    {
      title: '1. Nguyên lý SOLID thực chiến',
      summary:
        '5 nguyên lý thiết kế hướng đối tượng/module giúp giảm coupling và tăng cohesion.',
      keyPoints: [
        'S (Single Responsibility): 1 module/class chỉ nên có 1 lý do để thay đổi.',
        'O (Open/Closed): mở rộng hành vi mới mà không cần sửa code cũ đã ổn định (dùng Strategy/Plugin).',
        'L (Liskov Substitution), I (Interface Segregation), D (Dependency Inversion: phụ thuộc vào abstraction thay vì concrete).'
      ],
      tradeoff: 'Áp dụng SOLID máy móc cho bài toán nhỏ gây tạo quá nhiều file/interface thừa (over-engineering).'
    },
    {
      title: '2. Strategy & Factory Pattern',
      summary:
        'Loại bỏ chuỗi if/else hoặc switch-case khổng lồ bằng cách đóng gói từng thuật toán/biến thể thành các hàm hoặc object độc lập.',
      keyPoints: [
        'Strategy: bảng ánh xạ { vip: (p) => p * 0.8, seasonal: (p) => p * 0.9 }.',
        'Factory: tập trung logic khởi tạo object phức tạp vào 1 nơi.',
        'Trong JS/TS, Strategy thường chỉ cần một Map/Record các pure function thay vì class phức tạp.'
      ],
      tradeoff: 'Tăng số lượng hàm/type nhỏ, nhưng giúp thêm case mới cực kỳ an toàn.'
    },
    {
      title: '3. Repository Pattern & Dependency Injection (DI)',
      summary:
        'Tách biệt business logic khỏi chi tiết hạ tầng (DB, HTTP client, Clock) bằng cách truyền dependency từ ngoài vào.',
      keyPoints: [
        'Dễ dàng viết Unit Test bằng cách inject Mock/Fake repository mà không cần DB thật.',
        'Dễ đổi từ PostgreSQL sang API khác hoặc In-memory cache mà không sửa domain logic.',
        'Constructor injection hoặc function parameter injection là cách đơn giản nhất.'
      ],
      tradeoff: 'Cần viết thêm interface/adapter mỏng ở tầng ranh giới.'
    },
    {
      title: '4. Immutability & Pure Functions',
      summary:
        'Pure function luôn trả về cùng output cho cùng input và không gây side-effect (không mutate tham số đầu vào hay biến global).',
      keyPoints: [
        'Dùng spread {...obj}, map/filter thay vì push/splice trực tiếp lên state.',
        'Tránh lỗi ẩn (shared mutable state) trong React, Redux và xử lý bất đồng bộ.',
        'Dễ cache (memoize) và dễ test.'
      ],
      tradeoff: 'Tạo object mới liên tục có thể tốn thêm bộ nhớ nếu xử lý mảng cực lớn trong vòng lặp nóng.'
    },
    {
      title: '5. Error Handling & Boundary',
      summary:
        'Xử lý lỗi rõ ràng tại ranh giới hệ thống, không nuốt lỗi (empty catch) và phân biệt Operational Error vs Programmer Error.',
      keyPoints: [
        'Fail-fast: validate input sớm ở đầu hàm bằng Guard Clauses (early return) để giảm lồng ghép if/else.',
        'Result/Either pattern hoặc custom Error class chứa error code rõ ràng.',
        'Không dùng try/catch để điều khiển luồng logic bình thường.'
      ],
      tradeoff: 'Result pattern an toàn về kiểu nhưng đòi hỏi team thống nhất convention.'
    },
    {
      title: '6. Refactoring & Code Smells',
      summary:
        'Nhận diện dấu hiệu code đang xuống cấp để refactor kịp thời theo từng bước nhỏ có test bảo vệ.',
      keyPoints: [
        'Long Function / Deep Nesting: tách hàm nhỏ, dùng early return.',
        'Duplicated Logic: gom về shared helper khi lặp >= 3 lần (Rule of Three).',
        'Magic Numbers / Booleans: thay bằng hằng số có tên rõ nghĩa (MAX_RETRY_COUNT).'
      ],
      tradeoff: 'Đừng vội gom DRY quá sớm nếu 2 đoạn code giống nhau ngẫu nhiên nhưng sẽ tiến hóa khác nhau.'
    }
  ],
  demos: [
    {
      title: 'Refactor từ if/else sang Strategy Map',
      description: 'Thay thế chuỗi if/else tính phí vận chuyển bằng bảng Strategy dễ mở rộng.',
      code:
        "const shippingStrategies = {\n" +
        "  standard: (weight) => 15000 + weight * 2000,\n" +
        "  express: (weight) => 30000 + weight * 5000,\n" +
        "  free: () => 0\n" +
        "};\n" +
        "function calcShipping(type, weight) {\n" +
        "  const strategy = shippingStrategies[type];\n" +
        "  if (!strategy) throw new Error('Unknown shipping type: ' + type);\n" +
        "  return strategy(weight);\n" +
        "}\n" +
        "console.log('standard 3kg:', calcShipping('standard', 3));\n" +
        "console.log('express 3kg:', calcShipping('express', 3));"
    },
    {
      title: 'Guard Clauses giảm Deep Nesting',
      description: 'Dùng early return để làm phẳng luồng kiểm tra điều kiện.',
      code:
        "function processOrder(order) {\n" +
        "  if (!order) return 'Invalid order';\n" +
        "  if (!order.paid) return 'Payment required';\n" +
        "  if (order.items.length === 0) return 'Empty cart';\n" +
        "  return 'Order shipped: ' + order.id;\n" +
        "}\n" +
        "console.log(processOrder(null));\n" +
        "console.log(processOrder({ id: 42, paid: true, items: ['book'] }));"
    }
  ],
  codingChallenges: [
    {
      id: 'clean-strategy-discount',
      title: 'Strategy Discount Calculator',
      task: 'Viết hàm calculateDiscount(tier, amount) dùng Strategy Map: "gold" giảm 20%, "silver" giảm 10%, "bronze" giảm 5%, các tier khác giảm 0%. Trả về số tiền sau giảm.',
      fnName: 'calculateDiscount',
      starterCode:
        "function calculateDiscount(tier, amount) {\n" +
        "  // TODO: Dùng object map cho các tier\n" +
        "  return amount;\n" +
        "}",
      solution:
        "function calculateDiscount(tier, amount) {\n" +
        "  const rates = { gold: 0.2, silver: 0.1, bronze: 0.05 };\n" +
        "  const rate = rates[tier] || 0;\n" +
        "  return amount * (1 - rate);\n" +
        "}",
      testCases: [
        { name: 'Gold tier', args: ['gold', 1000], expected: 800 },
        { name: 'Silver tier', args: ['silver', 500], expected: 450 },
        { name: 'Unknown tier', args: ['guest', 200], expected: 200 }
      ],
      hint: 'Tạo object rates = { gold: 0.2, silver: 0.1, bronze: 0.05 } và tính amount * (1 - (rates[tier] || 0)).'
    }
  ],
  quiz: [
    {
      question: 'Nguyên lý Open/Closed (OCP) trong SOLID có nghĩa là gì?',
      options: [
        'Mọi file code phải được đóng băng, không bao giờ sửa',
        'Mở rộng hành vi mới dễ dàng nhưng hạn chế sửa đổi code cũ đang chạy ổn định',
        'Chỉ dùng hàm open() và close() cho mọi class',
        'Tất cả thuộc tính class phải để public'
      ],
      answer: 1,
      explain: 'Open for extension, closed for modification: thiết kế để thêm tính năng mới (như thêm Strategy mới) mà không đụng vào logic lõi.'
    },
    {
      question: 'Lợi ích lớn nhất của Dependency Injection (DI) là gì?',
      options: [
        'Giúp code chạy nhanh hơn 50% trên CPU',
        'Tách rời module khỏi dependency cụ thể, giúp dễ test bằng mock và dễ thay thế hạ tầng',
        'Tự động sửa lỗi syntax trong JavaScript',
        'Loại bỏ hoàn toàn nhu cầu viết unit test'
      ],
      answer: 1,
      explain: 'DI giúp bạn truyền fake/mock repository vào khi test thay vì phải kết nối database thật.'
    },
    {
      question: 'Hàm nào sau đây là Pure Function?',
      options: [
        'Hàm đọc biến global counter và tăng lên 1',
        'Hàm nhận (a, b) và trả về a + b mà không thay đổi gì bên ngoài',
        'Hàm gọi API lấy thời gian hiện tại',
        'Hàm dùng arr.push(x) trực tiếp lên mảng tham số'
      ],
      answer: 1,
      explain: 'Pure function không phụ thuộc trạng thái bên ngoài và không gây side-effect (như mutate tham số).'
    },
    {
      question: 'Khi nào nên áp dụng Guard Clauses (early return)?',
      options: [
        'Khi muốn kiểm tra các điều kiện lỗi/biên ngay đầu hàm để tránh if/else lồng nhau sâu',
        'Chỉ khi viết vòng lặp while(true)',
        'Khi hàm chỉ có đúng 1 dòng return',
        'Không nên dùng vì làm hàm có nhiều điểm return'
      ],
      answer: 0,
      explain: 'Guard Clauses giúp làm phẳng cấu trúc hàm, đọc luồng chính (happy path) rõ ràng hơn.'
    }
  ]
};
