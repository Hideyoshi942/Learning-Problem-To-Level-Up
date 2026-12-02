export default {
  'product-management:business-model-unit-economics': {
    mentalModel: {
      summary:
        'Unit Economics là bài toán kinh tế ở cấp độ đơn vị nhỏ nhất tạo ra doanh thu — thường là một khách hàng (Customer) hoặc một giao dịch (Order). Một sản phẩm chỉ thực sự có mô hình kinh doanh bền vững khi giá trị ròng thu về từ một đơn vị trong suốt vòng đời (LTV) lớn hơn đáng kể so với chi phí bỏ ra để có được đơn vị đó (CAC), đồng thời thời gian hoàn vốn (Payback Period) đủ ngắn để dòng tiền không bị đứt gãy. Nếu Unit Economics âm ở quy mô nhỏ, việc tăng trưởng nhanh chỉ đơn giản là đốt tiền nhanh hơn.',
      analogyTitle: 'Quán cà phê và từng ly nước bán ra',
      analogy:
        'Hãy hình dung bạn mở một quán cà phê: mỗi ly cà phê bán giá 40.000đ, nhưng tiền nguyên liệu, ly nhựa và hoa hồng giao hàng đã tốn 45.000đ. Bạn càng bán được nhiều ly, bạn càng lỗ nặng hơn, dù doanh thu tổng (GMV) trông rất hoành tráng. Ngược lại, nếu mỗi ly lãi ròng 20.000đ (Contribution Margin) và chi phí phát tờ rơi để kéo một khách mới hết 60.000đ (CAC), bạn chỉ cần khách quay lại mua từ ly thứ 4 trở đi là bắt đầu có lãi thực sự.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định đơn vị kinh tế cốt lõi (Unit)',
        detail:
          'Chọn đơn vị phản ánh đúng bản chất mô hình: với SaaS B2B thường là một tài khoản/ghế (Account/Seat), với E-commerce là một đơn hàng (Order) hoặc một người mua (Buyer), với Marketplace là một giao dịch khớp nối thành công.'
      },
      {
        step: 2,
        title: 'Tính biên lợi nhuận đóng góp (Contribution Margin)',
        detail:
          'Lấy doanh thu trên một đơn vị trừ đi toàn bộ chi phí biến đổi trực tiếp để phục vụ đơn vị đó (COGS, phí cổng thanh toán, vận chuyển, chi phí server/AI token trên mỗi user, hoa hồng). Đây là phần tiền thực sự còn lại để bù đắp chi phí cố định và chi phí marketing.'
      },
      {
        step: 3,
        title: 'Đo lường CAC và thời gian hoàn vốn (CAC Payback)',
        detail:
          'Tính Customer Acquisition Cost (CAC) bằng tổng chi phí Sales & Marketing chia cho số khách hàng mới trả phí trong kỳ. Sau đó tính số tháng cần thiết để Contribution Margin hàng tháng bù đắp đủ CAC (Payback Period).'
      },
      {
        step: 4,
        title: 'Tính LTV và kiểm tra tỷ lệ LTV / CAC',
        detail:
          'Lifetime Value (LTV) = (ARPU × Gross Margin %) / Churn Rate. Tỷ lệ chuẩn mực thường được kỳ vọng là LTV / CAC >= 3x và Payback Period dưới 12 tháng đối với SaaS hoặc ngay ở đơn hàng thứ 1-2 đối với bán lẻ.'
      }
    ],
    comparison: {
      title: 'So sánh các chỉ số cốt lõi trong Unit Economics',
      headers: ['Tiêu chí', 'LTV (Lifetime Value)', 'CAC (Acquisition Cost)', 'Payback Period'],
      rows: [
        [
          'Bản chất',
          'Tổng lợi nhuận gộp thu được từ 1 khách hàng trong suốt thời gian gắn bó',
          'Tổng chi phí Sales & Marketing để có được 1 khách hàng mới',
          'Số tháng cần thiết để thu hồi lại số tiền CAC đã bỏ ra'
        ],
        [
          'Rủi ro nếu hiểu sai',
          'Tính bằng Doanh thu thay vì Lợi nhuận gộp làm LTV bị thổi phồng',
          'Quên tính lương nhân viên Sales/Marketing hoặc chi phí khuyến mãi',
          'LTV/CAC cao nhưng Payback quá dài (24+ tháng) gây cạn kiệt dòng tiền'
        ],
        [
          'Đòn bẩy cải thiện',
          'Giảm Churn, tăng giá trị đơn hàng (Upsell/Cross-sell)',
          'Tối ưu tỷ lệ chuyển đổi (CRO), tận dụng Organic/Referral',
          'Thu tiền theo năm (Annual billing) hoặc giảm chi phí Onboarding'
        ]
      ]
    },
    whenToUse: [
      'Trước khi quyết định đổ ngân sách lớn vào Paid Ads để mở rộng quy mô (Scale-up).',
      'Khi đánh giá hiệu quả của từng kênh tăng trưởng (Channel-level Unit Economics) để cắt bỏ kênh lỗ.',
      'Khi thiết kế gói giá (Pricing) hoặc chính sách miễn phí (Freemium) nhằm đảm bảo chi phí phục vụ user miễn phí không ăn mòn biên lợi nhuận.',
      'Khi gọi vốn hoặc bảo vệ lộ trình sản phẩm trước ban điều hành bằng ngôn ngữ tài chính.'
    ],
    whenNotToUse: [
      'Ở giai đoạn Pre-Product-Market Fit khi sản phẩm mới có vài chục người dùng thử và dữ liệu Churn chưa ổn định.',
      'Khi dùng số liệu trung bình gộp chung (Blended CAC) che giấu việc kênh Paid Ads đang lỗ nặng nhưng được bù bởi lượng Organic sẵn có.',
      'Khi cố tối ưu hóa từng đồng CAC quá sớm làm bóp nghẹt các thử nghiệm khám phá sản phẩm mới.'
    ],
    misconceptions: [
      {
        myth: 'Doanh thu tăng trưởng nhanh nghĩa là mô hình kinh doanh đang khỏe.',
        reality:
          'Tăng trưởng doanh thu nhờ đốt tiền khuyến mãi hoặc bán dưới giá vốn tạo ra tăng trưởng ảo; khi ngừng trợ giá, người dùng rời bỏ ngay lập tức.'
      },
      {
        myth: 'LTV được tính bằng tổng doanh thu trung bình của khách hàng.',
        reality:
          'LTV chuẩn phải nhân với Biên lợi nhuận gộp (Gross Margin). Một doanh nghiệp có biên lợi nhuận 20% cần doanh thu gấp 5 lần để tạo ra cùng một mức LTV thực.'
      },
      {
        myth: 'Tỷ lệ LTV/CAC càng cao (ví dụ 10x) thì càng tốt.',
        reality:
          'LTV/CAC quá cao thường là dấu hiệu bạn đang đầu tư quá ít cho tăng trưởng (Under-investing), bỏ lỡ thị phần vào tay đối thủ.'
      }
    ]
  },

  'product-management:growth-activation-retention': {
    mentalModel: {
      summary:
        'Tăng trưởng bền vững không đến từ việc liên tục đổ thêm người dùng mới vào một chiếc xô thủng, mà đến từ việc tối ưu hóa toàn bộ vòng đời: giúp người dùng mới chạm tới giá trị cốt lõi nhanh nhất (Activation), giữ họ quay lại hình thành thói quen (Retention), và biến chính sự hài lòng đó thành động cơ kéo thêm người dùng mới (Growth Loops). Retention là nền móng của mọi chiến lược tăng trưởng: nếu người dùng không ở lại, mọi nỗ lực Acquisition đều trở thành lãng phí.',
      analogyTitle: 'Chiếc xô nước và động cơ bánh đà',
      analogy:
        'Hãy tưởng tượng sản phẩm như một chiếc xô nước: Marketing là vòi nước đổ vào, còn Churn là những lỗ thủng dưới đáy xô. Nếu đáy xô thủng to, bạn mở vòi mạnh đến đâu thì mực nước cũng không dâng lên nổi. Khi bạn vá được lỗ thủng (Retention) và giúp nước chảy vào đúng chỗ (Activation), mỗi giọt nước giữ lại được sẽ tạo ra lực đẩy cho bánh đà tự quay (Referral/Viral Loop).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định Aha Moment (Khoảnh khắc nhận ra giá trị)',
        detail:
          'Phân tích dữ liệu hành vi để tìm ra hành động cụ thể phân biệt nhóm người dùng ở lại lâu dài với nhóm rời bỏ sớm (ví dụ: gửi 3 tin nhắn đầu tiên, hoàn thành 1 bản thiết kế, hoặc kết nối 5 người bạn).'
      },
      {
        step: 2,
        title: 'Tối ưu hóa Activation & Time-to-Value (TTV)',
        detail:
          'Loại bỏ mọi rào cản không cần thiết trong luồng Onboarding (form dài, xác thực phức tạp) để rút ngắn thời gian từ lúc đăng ký đến lúc đạt Aha Moment xuống mức thấp nhất.'
      },
      {
        step: 3,
        title: 'Đo lường Retention theo Cohort (Nhóm đồng hạng)',
        detail:
          'Theo dõi tỷ lệ quay lại theo ngày/tuần/tháng (D1, D7, D30) của từng nhóm người dùng đăng ký cùng thời điểm. Đường cong Retention đi ngang (flattening curve) là dấu hiệu của Product-Market Fit.'
      },
      {
        step: 4,
        title: 'Xây dựng Growth Loops (Vòng lặp tăng trưởng)',
        detail:
          'Thiết kế cơ chế để đầu ra của một người dùng trở thành đầu vào kéo người dùng mới (ví dụ: chia sẻ báo cáo công khai có logo sản phẩm, mời đồng đội để mở khóa tính năng cộng tác).'
      }
    ],
    comparison: {
      title: 'Phân biệt Funnel truyền thống và Growth Loop',
      headers: ['Tiêu chí', 'AARRR Funnel (Phễu tuyến tính)', 'Growth Loop (Vòng lặp tự tái tạo)'],
      rows: [
        [
          'Cơ chế hoạt động',
          'Chảy một chiều từ Acquisition -> Activation -> Retention -> Revenue',
          'Đầu ra của chu kỳ này tự động tạo ra đầu vào cho chu kỳ tiếp theo'
        ],
        [
          'Tính bền vững',
          'Phụ thuộc liên tục vào nguồn lực bên ngoài (tiền quảng cáo) để nạp đầu phễu',
          'Tạo hiệu ứng lãi kép (Compounding) khi quy mô người dùng tăng lên'
        ],
        [
          'Cách tối ưu',
          'Tối ưu từng bước riêng lẻ dễ dẫn đến xung đột mục tiêu giữa các team',
          'Tối ưu toàn bộ hệ thống khép kín gắn liền với giá trị cốt lõi của sản phẩm'
        ]
      ]
    },
    whenToUse: [
      'Khi tỷ lệ người dùng đăng ký xong nhưng không sử dụng (Drop-off ở Onboarding) vượt quá 50-60%.',
      'Khi đường cong Retention lao dốc về 0% sau 30 ngày — dấu hiệu cần dừng chạy Ads để sửa lại giá trị cốt lõi.',
      'Khi muốn giảm sự phụ thuộc vào Paid Marketing bằng các cơ chế Viral, SEO nội dung do người dùng tạo (UGC), hoặc Sales-assisted loops.'
    ],
    whenNotToUse: [
      'Khi ép buộc cơ chế Referral (như spam lời mời bạn bè) trước khi người dùng thực sự hài lòng với sản phẩm.',
      'Khi đo lường Activation bằng các chỉ số hời hợt (Vanity Metrics) như "đã xác thực email" thay vì hành động tạo giá trị thực.',
      'Khi dùng thông báo đẩy (Push Notification) quá mức để kéo DAU ngắn hạn nhưng gây khó chịu và tăng tỷ lệ gỡ app.'
    ],
    misconceptions: [
      {
        myth: 'Growth Hacking chỉ là những mẹo vặt UI để lừa người dùng bấm nút.',
        reality:
          'Growth thực thụ là sự kết hợp giữa khoa học dữ liệu, tâm lý học hành vi và kỹ thuật sản phẩm để phân phối giá trị thực đến đúng người.'
      },
      {
        myth: 'Chỉ cần tăng Acquisition là mọi vấn đề doanh thu sẽ được giải quyết.',
        reality:
          'Nếu Retention bằng 0, chi phí Acquisition chỉ là tiền ném qua cửa sổ; cải thiện Retention 5% thường mang lại tác động lợi nhuận gấp nhiều lần tăng Acquisition.'
      },
      {
        myth: 'Mọi sản phẩm đều cần có DAU (Daily Active Users) cao.',
        reality:
          'Tần suất sử dụng phụ thuộc vào chu kỳ tự nhiên của vấn đề (ví dụ: app đặt vé máy bay hoặc khai thuế có chu kỳ theo quý/năm, không thể ép dùng hàng ngày).'
      }
    ]
  },

  'product-management:ux-research-user-journey': {
    mentalModel: {
      summary:
        'UX Research và User Journey Mapping giúp đội ngũ sản phẩm thoát khỏi cái bẫy "thiết kế cho chính mình" bằng cách quan sát hành vi thực tế và bối cảnh cảm xúc của người dùng. Thay vì chỉ hỏi người dùng muốn tính năng gì (họ thường không biết hoặc nói khác với hành động), nghiên cứu trải nghiệm tập trung vào công việc họ đang cố gắng hoàn thành (Jobs to be Done) và những điểm ma sát (Friction) khiến họ bỏ cuộc giữa chừng.',
      analogyTitle: 'Bản đồ hành trình đi khám bệnh',
      analogy:
        'Nếu bạn chỉ nhìn vào phòng khám bác sĩ (một màn hình trong app), bạn sẽ thấy mọi thứ rất ổn. Nhưng User Journey giống như việc bạn đi theo bệnh nhân từ lúc họ tìm chỗ gửi xe, xếp hàng lấy số, chờ đợi trong lo âu, cho đến lúc ra quầy thuốc. Chính những khoảnh khắc chờ đợi mệt mỏi ở hành lang mới là nguyên nhân khiến họ thề không bao giờ quay lại bệnh viện đó nữa.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định câu hỏi nghiên cứu và giả thuyết',
        detail:
          'Làm rõ điều bạn cần biết trước khi chọn phương pháp: "Tại sao người dùng bỏ giỏ hàng ở bước thanh toán?" hay "Người dùng hiện tại đang giải quyết vấn đề này bằng công cụ gì?".'
      },
      {
        step: 2,
        title: 'Thực hiện phỏng vấn sâu & Usability Testing',
        detail:
          'Quan sát người dùng thao tác thực tế trên sản phẩm hoặc prototype (Think-aloud protocol). Hỏi về hành vi trong quá khứ ("Lần gần nhất bạn làm việc này là khi nào?") thay vì câu hỏi giả định tương lai.'
      },
      {
        step: 3,
        title: 'Vẽ bản đồ User Journey (Hành trình người dùng)',
        detail:
          'Trực quan hóa từng giai đoạn từ lúc nhận biết nhu cầu đến sau khi sử dụng, ghi nhận rõ: Hành động (Actions), Điểm chạm (Touchpoints), Cảm xúc (Emotions) và Điểm đau (Pain points).'
      },
      {
        step: 4,
        title: 'Tổng hợp thành Insight và cơ hội thiết kế',
        detail:
          'Chuyển hóa các phát hiện thô thành các tuyên bố vấn đề rõ ràng ("How Might We...") để ưu tiên đưa vào backlog giải quyết những điểm ma sát lớn nhất.'
      }
    ],
    comparison: {
      title: 'Nghiên cứu Định tính (Qualitative) vs Định lượng (Quantitative)',
      headers: ['Tiêu chí', 'Định tính (Phỏng vấn, Usability Test)', 'Định lượng (Analytics, Survey, A/B Test)'],
      rows: [
        [
          'Câu hỏi trả lời được',
          'Tại sao (Why) và Như thế nào (How) người dùng hành xử như vậy',
          'Bao nhiêu (How many), Ở đâu (Where) và Tỷ lệ là bao nhiêu'
        ],
        [
          'Kích thước mẫu',
          'Nhỏ (5-15 người cho mỗi phân khúc là đủ phát hiện ~85% lỗi UX)',
          'Lớn (Hàng trăm đến hàng nghìn người để đạt ý nghĩa thống kê)'
        ],
        [
          'Thời điểm sử dụng tốt nhất',
          'Giai đoạn khám phá vấn đề, kiểm chứng prototype sớm',
          'Sau khi ra mắt tính năng để đo lường tác động và tối ưu chuyển đổi'
        ]
      ]
    },
    whenToUse: [
      'Trước khi đầu tư nguồn lực kỹ thuật để xây dựng một tính năng lớn hoặc quy trình mới hoàn toàn.',
      'Khi dữ liệu Analytics cho thấy tỷ lệ rớt (Drop-off) cao tại một màn hình cụ thể nhưng không rõ nguyên nhân.',
      'Khi sản phẩm mở rộng sang một phân khúc khách hàng hoặc thị trường mới có thói quen văn hóa khác biệt.'
    ],
    whenNotToUse: [
      'Khi chỉ dùng UX Research để hợp thức hóa (Confirmation Bias) một quyết định mà sếp đã chốt sẵn.',
      'Khi hỏi người dùng những câu hỏi dẫn dắt như "Bạn có thích tính năng X này không?" — câu trả lời lịch sự "Có" sẽ làm sai lệch hoàn toàn định hướng.',
      'Khi sa đà vào nghiên cứu kéo dài hàng tháng trời cho những thay đổi nhỏ có thể A/B test nhanh trong 1 tuần.'
    ],
    misconceptions: [
      {
        myth: 'Người dùng luôn biết chính xác họ muốn gì và sẽ nói thật trong khảo sát.',
        reality:
          'Con người rất kém trong việc dự đoán hành vi tương lai của chính mình; hãy quan sát hành động thực tế của họ thay vì tin vào lời hứa.'
      },
      {
        myth: 'Phải phỏng vấn hàng trăm người thì kết quả UX Research mới có giá trị.',
        reality:
          'Với Usability Testing, chỉ cần 5 người dùng đúng đối tượng là đã đủ để phát hiện phần lớn các lỗi giao diện và luồng trải nghiệm nghiêm trọng.'
      },
      {
        myth: 'UX Research là việc riêng của team Design, PM không cần tham gia.',
        reality:
          'PM trực tiếp ngồi nghe người dùng vật lộn với sản phẩm sẽ có sự thấu cảm và trực giác sản phẩm sắc bén hơn gấp nhiều lần so với việc chỉ đọc báo cáo tóm tắt.'
      }
    ]
  },

  'product-management:gtm-pricing-packaging': {
    mentalModel: {
      summary:
        'Go-To-Market (GTM), Pricing (Định giá) và Packaging (Đóng gói) là cầu nối biến giá trị sản phẩm thành doanh thu thực tế. Giá bán không nên được tính đơn thuần bằng "chi phí + % lợi nhuận" (Cost-plus), mà phải dựa trên giá trị cảm nhận của khách hàng (Value-based Pricing) và khả năng chi trả của từng phân khúc. Cách bạn đóng gói tính năng vào các bậc (Tiers) và chọn chỉ số tính tiền (Value Metric) quyết định trực tiếp đến tốc độ chuyển đổi và khả năng mở rộng doanh thu trên mỗi khách hàng.',
      analogyTitle: 'Thực đơn vé máy bay: Phổ thông, Thương gia và Hạng nhất',
      analogy:
        'Chi phí nhiên liệu để chở một hành khách hạng Phổ thông và hạng Thương gia trên cùng một chuyến bay gần như không chênh lệch nhiều. Nhưng hãng hàng không đóng gói thêm chỗ để chân rộng, phòng chờ VIP và đổi vé linh hoạt để bán vé Thương gia với giá gấp 4 lần cho doanh nhân, trong khi vẫn giữ vé Phổ thông giá rẻ cho sinh viên. Đó chính là nghệ thuật Packaging và Value-based Pricing.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chọn Value Metric (Đơn vị tính giá)',
        detail:
          'Tìm chỉ số tăng trưởng tỷ lệ thuận với giá trị khách hàng nhận được (ví dụ: số lượng người dùng/ghế, số lượng email gửi đi, dung lượng lưu trữ, hoặc % giá trị giao dịch).'
      },
      {
        step: 2,
        title: 'Thiết kế Packaging theo phân khúc (Good - Better - Best)',
        detail:
          'Gom nhóm tính năng vào 3-4 gói rõ ràng: gói cơ bản cho cá nhân/nhóm nhỏ (tạo phễu), gói tiêu chuẩn cho SME (mục tiêu chính), và gói Enterprise có bảo mật/SLA riêng.'
      },
      {
        step: 3,
        title: 'Định vị GTM Strategy (PLG vs Sales-led)',
        detail:
          'Quyết định cách tiếp cận thị trường: Product-Led Growth (dùng thử miễn phí, tự quẹt thẻ) cho sản phẩm giá thấp/trung bình, hoặc Sales-Led (đặt lịch Demo, ký hợp đồng năm) cho sản phẩm Enterprise giá cao.'
      },
      {
        step: 4,
        title: 'Thử nghiệm giá và đo lường độ co giãn (Willingness to Pay)',
        detail:
          'Sử dụng khảo sát Van Westendorp hoặc A/B test các mức giá/thông điệp trên trang Pricing, theo dõi sát Conversion Rate và Churn để tinh chỉnh liên tục.'
      }
    ],
    comparison: {
      title: 'So sánh mô hình GTM: Product-Led (PLG) vs Sales-Led (SLG)',
      headers: ['Tiêu chí', 'Product-Led Growth (PLG)', 'Sales-Led Growth (SLG)'],
      rows: [
        [
          'Giá trị hợp đồng (ACV)',
          'Thấp đến trung bình ($10 - $1.000/năm)',
          'Cao ($10.000 - $100.000+/năm)'
        ],
        [
          'Người ra quyết định',
          'Người dùng cuối (End-user) tự tìm hiểu và dùng thử',
          'Lãnh đạo cấp cao (VP, C-level), bộ phận mua hàng (Procurement)'
        ],
        [
          'Động cơ chuyển đổi chính',
          'Trải nghiệm sản phẩm mượt mà (Freemium / Free Trial)',
          'Đội ngũ Sales tư vấn, Demo giải pháp và tùy chỉnh hợp đồng'
        ]
      ]
    },
    whenToUse: [
      'Khi chuẩn bị ra mắt sản phẩm mới hoặc mở rộng sang phân khúc khách hàng doanh nghiệp lớn (Enterprise).',
      'Khi tỷ lệ chuyển đổi từ Free lên Paid quá thấp do gói Free đã cho quá nhiều tính năng hoặc gói Paid thiếu động lực nâng cấp.',
      'Khi doanh thu trên mỗi khách hàng (ARPU) bị chững lại dù khách hàng sử dụng sản phẩm ngày càng nhiều.'
    ],
    whenNotToUse: [
      'Khi thay đổi bảng giá đột ngột với khách hàng cũ mà không có chính sách bảo lưu giá (Grandfathering), dễ gây khủng hoảng truyền thông.',
      'Khi tạo ra bảng giá quá phức tạp với hàng chục tùy chọn cộng thêm khiến khách hàng bị tê liệt lựa chọn (Analysis Paralysis).',
      'Khi giảm giá liên tục để cạnh tranh thay vì chứng minh giá trị khác biệt của sản phẩm.'
    ],
    misconceptions: [
      {
        myth: 'Giá rẻ hơn đối thủ luôn giúp bán được nhiều hàng hơn.',
        reality:
          'Trong nhiều ngành (đặc biệt là B2B), giá quá rẻ tạo cảm giác sản phẩm kém chất lượng hoặc thiếu an toàn; định giá cao hơn đi kèm dịch vụ tốt thường mang lại khách hàng chất lượng hơn.'
      },
      {
        myth: 'Định giá là việc làm một lần lúc ra mắt sản phẩm rồi giữ nguyên mãi mãi.',
        reality:
          'Giá trị sản phẩm tăng lên theo thời gian khi bạn thêm tính năng mới; Pricing cần được rà soát và tối ưu định kỳ mỗi 6-12 tháng.'
      },
      {
        myth: 'Freemium luôn tốt hơn Free Trial (dùng thử có thời hạn).',
        reality:
          'Freemium chỉ hiệu quả khi chi phí phục vụ user miễn phí gần bằng 0 và có cơ chế lan truyền tự nhiên; nếu không, Free Trial 14 ngày thường tạo áp lực chuyển đổi tốt hơn.'
      }
    ]
  },

  'product-management:product-strategy-moats-okrs': {
    mentalModel: {
      summary:
        'Chiến lược sản phẩm (Product Strategy) là nghệ thuật lựa chọn "chúng ta sẽ KHÔNG làm gì" để tập trung toàn bộ nguồn lực vào một lợi thế cạnh tranh bền vững (Moat — con hào kinh tế). Một sản phẩm không có Moat sẽ nhanh chóng bị đối thủ sao chép và kéo vào cuộc chiến đốt tiền. Để biến chiến lược dài hạn thành hành động hàng quý, đội ngũ sử dụng OKRs (Objectives & Key Results) nhằm căn chỉnh mục tiêu theo kết quả kinh doanh (Outcomes) thay vì chỉ đếm số lượng tính năng hoàn thành (Outputs).',
      analogyTitle: 'Lâu đài và con hào bảo vệ',
      analogy:
        'Nếu sản phẩm của bạn là một tòa lâu đài, thì tính năng mới chỉ là những bức tường gạch đẹp đẽ — đối thủ có thể xây y hệt trong vài tháng. Con hào (Moat) là dòng sông sâu bao quanh lâu đài như Hiệu ứng mạng lưới (Network Effects), Chi phí chuyển đổi cao (Switching Costs), hoặc Dữ liệu độc quyền. OKRs chính là bản đồ tác chiến hàng quý giúp các đội quân biết rõ cần đào hào ở hướng nào sâu thêm bao nhiêu mét, chứ không phải đếm xem hôm nay xúc được bao nhiêu xẻng đất.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định Tầm nhìn (Vision) và Lợi thế cạnh tranh (Moat)',
        detail:
          'Trả lời câu hỏi: "Trong 3-5 năm tới, điều gì khiến khách hàng chọn chúng ta và không thể dễ dàng rời bỏ sang đối thủ?" (ví dụ: Network Effects, Economies of Scale, Brand, Switching Costs).'
      },
      {
        step: 2,
        title: 'Chuyển hóa Chiến lược thành OKRs hàng quý',
        detail:
          'Đặt Objective (Mục tiêu định tính truyền cảm hứng) và 2-4 Key Results (Kết quả định lượng đo lường được sự thay đổi hành vi người dùng hoặc chỉ số kinh doanh).'
      },
      {
        step: 3,
        title: 'Liên kết Roadmap với Outcomes (Không phải Outputs)',
        detail:
          'Thay vì cam kết "Ra mắt tính năng tìm kiếm AI vào tháng 10", hãy cam kết "Giảm thời gian tìm kiếm thành công xuống dưới 5 giây". Tính năng chỉ là giả thuyết để đạt Key Result.'
      },
      {
        step: 4,
        title: 'Đánh giá, học hỏi và điều chỉnh (Review & Retro)',
        detail:
          'Cuối mỗi quý, chấm điểm OKRs một cách trung thực (đạt 70% với mục tiêu tham vọng là thành công) và rút kinh nghiệm để điều chỉnh chiến lược cho chu kỳ tiếp theo.'
      }
    ],
    comparison: {
      title: 'Phân biệt Output Roadmap vs Outcome-based OKRs',
      headers: ['Tiêu chí', 'Output-based (Feature Factory)', 'Outcome-based (OKRs)'],
      rows: [
        [
          'Thước đo thành công',
          'Ra mắt đúng hạn bao nhiêu tính năng, viết bao nhiêu dòng code',
          'Tạo ra tác động gì lên hành vi người dùng và chỉ số kinh doanh'
        ],
        [
          'Quyền tự chủ của team',
          'Thấp — chỉ làm theo danh sách yêu cầu được giao sẵn',
          'Cao — team tự do thử nghiệm giải pháp tốt nhất để đạt Key Result'
        ],
        [
          'Rủi ro lớn nhất',
          'Xây xong rất nhiều tính năng nhưng không ai dùng',
          'Đặt Key Results quá tham vọng hoặc thiếu chỉ số dẫn dắt (Leading indicators)'
        ]
      ]
    },
    whenToUse: [
      'Khi đội ngũ sản phẩm đang rơi vào trạng thái "Feature Factory" — làm việc cật lực nhưng các chỉ số kinh doanh không nhúc nhích.',
      'Khi công ty mở rộng quy mô nhiều team và cần sự đồng bộ (Alignment) hướng về cùng một mục tiêu chiến lược.',
      'Khi đối thủ cạnh tranh bắt đầu sao chép các tính năng bề mặt của bạn và bạn cần xây dựng rào cản dài hạn.'
    ],
    whenNotToUse: [
      'Khi dùng OKRs làm công cụ chấm điểm KPI để tính thưởng/phạt lương — điều này khiến nhân viên đặt mục tiêu an toàn, dễ đạt và triệt tiêu sự sáng tạo.',
      'Khi sao chép nguyên xi chiến lược hoặc OKRs của các tập đoàn lớn (như Google) áp dụng máy móc cho startup 10 người.',
      'Khi thay đổi chiến lược xoành xoạch mỗi tháng khiến đội ngũ mất phương hướng.'
    ],
    misconceptions: [
      {
        myth: 'Chiến lược là một bản kế hoạch chi tiết 5 năm với đầy đủ các tính năng sẽ làm.',
        reality:
          'Kế hoạch tính năng 5 năm là vô nghĩa vì thị trường luôn thay đổi; chiến lược là tập hợp các lựa chọn cốt lõi về khách hàng mục tiêu, giá trị khác biệt và cách chiến thắng.'
      },
      {
        myth: 'Key Result có thể là "Hoàn thành dự án X 100%".',
        reality:
          'Hoàn thành dự án là một Task/Output, không phải Key Result. Key Result phải đo lường được kết quả sau khi dự án đó đi vào hoạt động (ví dụ: tăng tỷ lệ giữ chân lên 40%).'
      },
      {
        myth: 'Công nghệ AI hoặc thuật toán tốt hơn tự nó đã là một Moat bền vững.',
        reality:
          'Công nghệ có thể bị bắt kịp rất nhanh; Moat thực sự thường nằm ở dữ liệu độc quyền từ người dùng, quy trình tích hợp sâu vào công việc (Workflow lock-in), hoặc hiệu ứng mạng lưới.'
      }
    ]
  }
};
