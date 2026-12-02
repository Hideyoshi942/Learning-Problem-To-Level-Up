export default {
  'product-management:product-discovery': {
    mentalModel: {
      summary:
        'Product Discovery là quá trình giảm thiểu rủi ro trước khi viết code bằng cách kiểm chứng xem người dùng có thực sự gặp vấn đề đó không, họ có sẵn sàng sử dụng hoặc trả tiền cho giải pháp không, và giải pháp có khả thi về mặt kỹ thuật lẫn kinh doanh hay không. Thay vì coi ý tưởng ban đầu là chân lý, Product Manager xem mọi tính năng là một giả thuyết cần được kiểm chứng qua bằng chứng thực tế. Nếu bỏ qua Discovery, đội ngũ rất dễ rơi vào bẫy "build trap" — tối ưu tốc độ ra mắt những tính năng không ai dùng.',
      analogyTitle: 'Khám bệnh trước khi kê đơn thuốc',
      analogy:
        'Product Discovery giống như quy trình bác sĩ thăm khám và xét nghiệm trước khi phẫu thuật. Phỏng vấn người dùng tương đương với việc hỏi triệu chứng, prototype và usability test giống như chụp X-quang để kiểm tra phản ứng thực tế, còn việc viết code production chính là ca phẫu thuật tốn kém và khó đảo ngược. Bạn sẽ không bao giờ muốn mổ khi chưa chắc chắn nguyên nhân gây bệnh.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định Outcome và Opportunity Tree',
        detail:
          'Bắt đầu từ mục tiêu kinh doanh hoặc hành vi người dùng cần thay đổi (Outcome), sau đó phân rã các cơ hội (Opportunities) dựa trên nỗi đau, nhu cầu và mong muốn thực tế của khách hàng.'
      },
      {
        step: 2,
        title: 'Phỏng vấn người dùng (Customer Interviews)',
        detail:
          'Thực hiện phỏng vấn sâu tập trung vào hành vi trong quá khứ thay vì hỏi giả định tương lai ("Lần gần nhất bạn làm việc này là khi nào?"), nhằm tránh thiên kiến lịch sự và phát hiện insight thật.'
      },
      {
        step: 3,
        title: 'Tạo Prototype chi phí thấp',
        detail:
          'Thiết kế bản mẫu nhanh (wireframe, Figma clickable prototype, hoặc Wizard of Oz) chỉ đủ để mô phỏng trải nghiệm cốt lõi mà không cần đầu tư hạ tầng backend hoàn chỉnh.'
      },
      {
        step: 4,
        title: 'Kiểm chứng 4 rủi ro cốt lõi (Marty Cagan)',
        detail:
          'Đánh giá giải pháp qua 4 trục: Value (người dùng có muốn không), Usability (họ có hiểu cách dùng không), Feasibility (team kỹ thuật có làm được không), và Viability (có phù hợp pháp lý, tài chính, thương hiệu không).'
      },
      {
        step: 5,
        title: 'Ra quyết định Pivot, Persevere hoặc Drop',
        detail:
          'Tổng hợp dữ liệu định tính và định lượng sau thử nghiệm: nếu giả thuyết đúng thì đưa vào Delivery, nếu sai một phần thì điều chỉnh hướng tiếp cận, còn nếu không có giá trị thì mạnh dạn loại bỏ.'
      }
    ],
    comparison: {
      title: 'So sánh Product Discovery và Product Delivery',
      headers: ['Tiêu chí', 'Product Discovery', 'Product Delivery'],
      rows: [
        [
          'Mục tiêu chính',
          'Tìm ra đúng thứ cần xây dựng (Build the right thing)',
          'Xây dựng đúng chuẩn, ổn định và đúng hạn (Build the thing right)'
        ],
        [
          'Đơn vị đo lường',
          'Tốc độ học hỏi, số giả thuyết được kiểm chứng, mức giảm rủi ro',
          'Velocity, chất lượng code, uptime, thời gian ra mắt'
        ],
        [
          'Chi phí sai lầm',
          'Rất thấp (chỉ mất vài ngày thiết kế hoặc prototype)',
          'Rất cao (tốn công sức engineering, QA, vận hành và bảo trì)'
        ],
        [
          'Công cụ điển hình',
          'Phỏng vấn, Opportunity Solution Tree, Figma prototype, Fake Door test',
          'Jira/Linear, Sprint planning, CI/CD, automated testing'
        ]
      ]
    },
    whenToUse: [
      'Khi phát triển sản phẩm mới từ số 0 (0-to-1) hoặc mở rộng sang phân khúc khách hàng chưa từng phục vụ.',
      'Khi tỷ lệ giữ chân người dùng (Retention) hoặc chuyển đổi (Conversion) giảm mà chưa rõ nguyên nhân gốc rễ.',
      'Khi các bên liên quan đưa ra nhiều ý tưởng tính năng cạnh tranh nhau nhưng thiếu bằng chứng thực tế.',
      'Khi chi phí kỹ thuật để xây dựng tính năng dự kiến lớn hơn 2-3 sprint.'
    ],
    whenNotToUse: [
      'Khi xử lý các yêu cầu tuân thủ pháp lý, bảo mật hoặc sửa lỗi nghiêm trọng (bug P0/P1) bắt buộc phải làm ngay.',
      'Khi giải pháp đã quá rõ ràng và chuẩn hóa trong ngành (ví dụ: luồng quên mật khẩu qua email).',
      'Khi đội ngũ đang bị kẹt trong vòng lặp "analysis paralysis" — nghiên cứu quá lâu mà không chịu thử nghiệm thực tế.',
      'Khi chỉ cần tối ưu hiệu năng kỹ thuật thuần túy (ví dụ: giảm thời gian phản hồi API từ 800ms xuống 150ms).'
    ],
    misconceptions: [
      {
        myth: 'Product Discovery chỉ là việc của UX Researcher hoặc Designer.',
        reality:
          'Discovery hiệu quả đòi hỏi Product Trio (PM, Designer và Tech Lead) cùng tham gia để đảm bảo giải pháp vừa có giá trị, vừa dễ dùng, vừa khả thi về kỹ thuật.'
      },
      {
        myth: 'Chỉ cần hỏi người dùng "Bạn có muốn tính năng X không?" là đủ.',
        reality:
          'Người dùng thường trả lời "Có" để làm hài lòng người hỏi nhưng lại không sử dụng khi ra mắt; cần quan sát hành vi thực tế và hỏi về trải nghiệm quá khứ.'
      },
      {
        myth: 'Discovery là một giai đoạn làm một lần rồi thôi trước khi code.',
        reality:
          'Discovery diễn ra liên tục (Continuous Discovery) song song với Delivery mỗi tuần để sản phẩm luôn thích ứng với phản hồi thị trường.'
      }
    ]
  },

  'product-management:prd-prioritization': {
    mentalModel: {
      summary:
        'PRD (Product Requirements Document) và Prioritization là cơ chế chuyển hóa sự mơ hồ thành sự rõ ràng có thể thực thi, đồng thời phân bổ nguồn lực kỹ thuật hữu hạn vào những việc tạo tác động lớn nhất. Một PRD tốt không phải là bản đặc tả giao diện chi tiết từng pixel, mà là bản hợp đồng tư duy giải thích rõ vấn đề, đối tượng, mục tiêu đo lường và phạm vi loại trừ (Non-goals). Khi mọi yêu cầu đều có vẻ khẩn cấp, khung ưu tiên giúp đội ngũ nói "Không" một cách khách quan thay vì dựa vào cảm tính hay chức vụ.',
      analogyTitle: 'Bản thiết kế kiến trúc và ngân sách xây nhà',
      analogy:
        'PRD giống như bản vẽ công năng của ngôi nhà: nêu rõ số phòng, mục đích sử dụng và tiêu chuẩn an toàn để kỹ sư tự chọn vật liệu tối ưu, chứ không cầm tay chỉ từng viên gạch. Còn Prioritization giống như việc phân bổ ngân sách có hạn: bạn phải lắp mái và hệ thống điện nước trước khi mua đèn chùm trang trí.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chốt Problem Statement và Success Metrics',
        detail:
          'Mở đầu PRD bằng câu chuyện vấn đề dựa trên dữ liệu định lượng/định tính và chỉ số thành công cụ thể (ví dụ: tăng tỷ lệ hoàn tất onboarding từ 45% lên 60%).'
      },
      {
        step: 2,
        title: 'Xác định Scope và Non-goals rõ ràng',
        detail:
          'Liệt kê chi tiết những gì sẽ làm trong phiên bản này và đặc biệt nhấn mạnh những gì KHÔNG làm (Non-goals) để tránh phình phạm vi (scope creep) giữa chừng.'
      },
      {
        step: 3,
        title: 'Chấm điểm ưu tiên bằng khung chuẩn (RICE / ICE)',
        detail:
          'Đánh giá các hạng mục theo Reach (độ phủ), Impact (tác động), Confidence (độ tự tin) và Effort (công sức) hoặc mô hình Kano để xếp hạng khách quan.'
      },
      {
        step: 4,
        title: 'Viết User Stories và Acceptance Criteria',
        detail:
          'Mô tả luồng người dùng, các trạng thái biên (empty state, error state, loading) và tiêu chí nghiệm thu rõ ràng để QA và Engineering có chung định nghĩa "Done".'
      },
      {
        step: 5,
        title: 'Review chéo với Engineering, Design và Stakeholders',
        detail:
          'Tổ chức buổi PRD review để kỹ sư phát hiện rủi ro kỹ thuật sớm, thống nhất ước lượng công sức và khóa phạm vi trước khi vào Sprint.'
      }
    ],
    comparison: {
      title: 'So sánh các khung ưu tiên phổ biến',
      headers: ['Tiêu chí', 'RICE', 'MoSCoW', 'Impact / Effort Matrix'],
      rows: [
        [
          'Cách hoạt động',
          'Tính điểm (Reach × Impact × Confidence) / Effort',
          'Phân nhóm: Must, Should, Could, Won’t have',
          'Vẽ biểu đồ 2×2 giữa Tác động và Công sức'
        ],
        [
          'Điểm mạnh',
          'Khách quan, cân bằng giữa giá trị và chi phí kỹ thuật',
          'Dễ thống nhất phạm vi cho một mốc ra mắt cố định',
          'Nhanh, trực quan trong các buổi workshop nhóm'
        ],
        [
          'Hạn chế',
          'Tốn thời gian thu thập số liệu, dễ bị thao túng điểm số',
          'Mọi người có xu hướng đẩy hết mọi thứ vào nhóm "Must"',
          'Thiếu độ chính xác khi so sánh nhiều tính năng gần nhau'
        ],
        [
          'Phù hợp nhất khi',
          'Backlog lớn, cần so sánh nhiều sáng kiến tăng trưởng',
          'Chốt phạm vi MVP hoặc dự án có deadline cứng',
          'Brainstorm nhanh ở giai đoạn đầu hoặc triage bug/cải tiến nhỏ'
        ]
      ]
    },
    whenToUse: [
      'Khi tính năng cần sự phối hợp của nhiều team (Frontend, Backend, Data, Design, Marketing) để tránh hiểu nhầm.',
      'Khi backlog có quá nhiều yêu cầu từ Sales, CSKH và ban lãnh đạo cần một cơ chế lọc minh bạch.',
      'Khi cần lưu lại bối cảnh quyết định (decision log) để thành viên mới dễ dàng nắm bắt lý do xây dựng tính năng.'
    ],
    whenNotToUse: [
      'Khi sửa các lỗi nhỏ (typo, chỉnh padding UI) chỉ mất vài giờ — viết PRD đầy đủ sẽ gây lãng phí thời gian.',
      'Khi dùng công thức RICE một cách máy móc mà bỏ qua chiến lược dài hạn hoặc nợ kỹ thuật (tech debt) bắt buộc phải trả.',
      'Khi đang ở giai đoạn thử nghiệm siêu nhanh (hackathon/prototype 1 ngày) cần tốc độ hơn tài liệu.'
    ],
    misconceptions: [
      {
        myth: 'PRD càng dài và chi tiết thì sản phẩm càng ít lỗi.',
        reality:
          'PRD quá dài thường không ai đọc hết và nhanh chóng lỗi thời; PRD tốt tập trung vào "Why" và "What", để "How" cho kỹ sư và designer.'
      },
      {
        myth: 'Điểm RICE cao nhất luôn phải làm trước.',
        reality:
          'RICE chỉ là công cụ hỗ trợ tư duy; PM vẫn phải cân nhắc yếu tố phụ thuộc kỹ thuật, cam kết hợp đồng và định hướng chiến lược.'
      },
      {
        myth: 'Viết xong PRD là hết trách nhiệm của PM.',
        reality:
          'PRD là tài liệu sống (living document) cần được cập nhật khi phát hiện ràng buộc mới trong quá trình phát triển.'
      }
    ]
  },

  'product-management:product-metrics-ab-testing': {
    mentalModel: {
      summary:
        'Product Metrics và A/B Testing giúp Product Manager chuyển từ "tôi nghĩ tính năng này tốt" sang "dữ liệu chứng minh tính năng này tạo ra giá trị". Hệ thống chỉ số cần phân biệt rõ North Star Metric (giá trị cốt lõi mang lại cho người dùng), Input Metrics (đòn bẩy hành vi dẫn tới North Star) và Guardrail Metrics (chỉ số bảo vệ để không tối ưu mù quáng). Trong khi đó, A/B Testing sử dụng phương pháp chia nhóm ngẫu nhiên có kiểm soát để cô lập tác động nhân quả của một thay đổi, loại bỏ nhiễu từ mùa vụ hay chiến dịch marketing.',
      analogyTitle: 'Thử nghiệm lâm sàng thuốc mới',
      analogy:
        'A/B Testing giống hệt thử nghiệm lâm sàng trong y khoa: nhóm Control uống giả dược (phiên bản hiện tại), nhóm Treatment uống thuốc mới (tính năng mới) được phân bổ ngẫu nhiên. Nếu không có nhóm đối chứng, bạn không thể biết bệnh nhân khỏe lên nhờ thuốc hay nhờ thời tiết tốt lên.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thiết lập cây chỉ số (North Star & Guardrails)',
        detail:
          'Chọn 1 North Star Metric phản ánh giá trị thực (ví dụ: số đơn hàng hoàn tất/tuần) và các Guardrail Metrics như tỷ lệ lỗi, độ trễ trang hoặc tỷ lệ hủy đăng ký.'
      },
      {
        step: 2,
        title: 'Phát biểu giả thuyết có thể kiểm chứng',
        detail:
          'Viết rõ: "Nếu chúng ta thay đổi [X] cho nhóm [Y], thì chỉ số [Z] sẽ tăng [M%] vì lý do [R]", kèm theo tiêu chí thành công trước khi chạy.'
      },
      {
        step: 3,
        title: 'Tính kích thước mẫu (Sample Size) và thời gian chạy',
        detail:
          'Dựa vào baseline conversion rate, Minimum Detectable Effect (MDE) và mức ý nghĩa thống kê (thường p < 0.05, power 80%) để xác định cần bao nhiêu user và chạy tối thiểu 1-2 tuần.'
      },
      {
        step: 4,
        title: 'Phân luồng ngẫu nhiên và kiểm tra SRM',
        detail:
          'Chia traffic đồng đều (50/50) theo user ID ổn định và kiểm tra Sample Ratio Mismatch (SRM) sớm để đảm bảo hệ thống chia nhóm không bị lỗi kỹ thuật.'
      },
      {
        step: 5,
        title: 'Đọc kết quả toàn diện và ra quyết định',
        detail:
          'Chỉ roll out khi chỉ số chính đạt ý nghĩa thống kê VÀ các Guardrail Metrics không bị suy giảm; nếu kết quả trung tính, phân tích theo phân khúc (segment) để học hỏi.'
      }
    ],
    comparison: {
      title: 'So sánh A/B Testing và Phân tích trước/sau (Pre-Post Analysis)',
      headers: ['Tiêu chí', 'A/B Testing (Randomized)', 'Pre-Post Analysis (Before/After)'],
      rows: [
        [
          'Khả năng chứng minh nhân quả',
          'Cao — cô lập được tác động của riêng thay đổi sản phẩm',
          'Thấp — dễ bị nhiễu bởi mùa vụ, quảng cáo, đối thủ'
        ],
        [
          'Yêu cầu hạ tầng & traffic',
          'Cần traffic đủ lớn và hệ thống feature flag / experimentation',
          'Đơn giản, chỉ cần công cụ analytics cơ bản'
        ],
        [
          'Thời gian triển khai',
          'Chờ đủ sample size (thường 1-4 tuần)',
          'Nhanh, so sánh ngay sau khi ra mắt'
        ],
        [
          'Phù hợp nhất khi',
          'Tối ưu funnel, pricing, thuật toán gợi ý trên sản phẩm có lượng user ổn định',
          'Sản phẩm B2B ít user hoặc thay đổi mang tính bắt buộc toàn hệ thống'
        ]
      ]
    },
    whenToUse: [
      'Khi tối ưu các điểm chạm có lưu lượng lớn như trang thanh toán, luồng đăng ký, hoặc thuật toán xếp hạng.',
      'Khi thay đổi có rủi ro cao (ví dụ: đổi cấu trúc giá, bỏ một bước quen thuộc) cần kiểm chứng an toàn trên 5-10% user trước.',
      'Khi có tranh luận gay gắt giữa hai phương án thiết kế mà cả hai đều có lý lẽ thuyết phục.'
    ],
    whenNotToUse: [
      'Khi lượng người dùng quá nhỏ (ví dụ: sản phẩm B2B mới có vài chục khách hàng) — sẽ không bao giờ đạt ý nghĩa thống kê.',
      'Khi thực hiện các thay đổi nền tảng lớn hoặc tái thiết kế toàn bộ thương hiệu (hiệu ứng Novelty sẽ làm lệch kết quả ngắn hạn).',
      'Khi cần sửa lỗi nghiêm trọng ảnh hưởng trực tiếp đến trải nghiệm hoặc bảo mật.'
    ],
    misconceptions: [
      {
        myth: 'Thấy p-value < 0.05 ở ngày thứ 2 là có thể dừng test và công bố thắng lợi ngay.',
        reality:
          'Đây là lỗi "peeking" (nhìn trộm kết quả sớm), làm tăng mạnh tỷ lệ dương tính giả; phải chạy đủ kích thước mẫu và hết chu kỳ tuần.'
      },
      {
        myth: 'Mọi chỉ số tăng đều là tốt (Vanity Metrics).',
        reality:
          'Lượt tải app hay tổng số user đăng ký không có ý nghĩa nếu họ không kích hoạt (activate) và quay lại sử dụng.'
      },
      {
        myth: 'A/B test thất bại (không tăng chỉ số) nghĩa là lãng phí công sức.',
        reality:
          'Biết một ý tưởng không hiệu quả giúp team tránh đưa code phức tạp vào sản phẩm và tiết kiệm chi phí bảo trì dài hạn.'
      }
    ]
  },

  'product-management:roadmapping-delivery': {
    mentalModel: {
      summary:
        'Product Roadmap không phải là bản cam kết ngày giờ giao hàng (Gantt chart) cứng nhắc, mà là công cụ truyền thông chiến lược thể hiện hướng đi của sản phẩm và cách các sáng kiến gắn kết với mục tiêu kinh doanh. Cách tiếp cận hiện đại chuyển từ Feature-based Roadmap (liệt kê tính năng kèm deadline) sang Outcome-based Roadmap (nhóm theo vấn đề cần giải quyết và mốc thời gian Now / Next / Later). Trong khi đó, Delivery là nghệ thuật chia nhỏ giá trị để phát hành liên tục, giảm thiểu rủi ro tích hợp và thu thập phản hồi sớm.',
      analogyTitle: 'Hành trình đi từ Hà Nội vào TP.HCM',
      analogy:
        'Outcome-based Roadmap giống như việc xác định các chặng dừng chân và mục tiêu từng chặng (đến Đà Nẵng trước tối thứ 3), cho phép tài xế linh hoạt đổi tuyến đường nếu gặp kẹt xe. Ngược lại, Feature Roadmap cứng nhắc giống như việc ép tài xế phải đi qua từng ngã tư cố định vào đúng phút cố định bất chấp thời tiết.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Neo Roadmap vào chiến lược công ty và OKRs',
        detail:
          'Đảm bảo mọi chủ đề (Theme) trên roadmap đều trả lời trực tiếp cho mục tiêu quý/năm của doanh nghiệp (tăng trưởng, giữ chân, hoặc mở rộng thị trường).'
      },
      {
        step: 2,
        title: 'Cấu trúc theo Now / Next / Later',
        detail:
          'Now (đang làm, độ chắc chắn cao), Next (sẽ làm tiếp theo, đang Discovery), và Later (định hướng dài hạn, còn nhiều biến số) để phản ánh đúng mức độ không chắc chắn.'
      },
      {
        step: 3,
        title: 'Cắt lát dọc (Vertical Slicing) cho Delivery',
        detail:
          'Thay vì làm xong hết Backend rồi mới làm Frontend, chia tính năng thành từng lát cắt nhỏ chạy được từ đầu đến cuối (end-to-end) để sớm đưa ra môi trường thật.'
      },
      {
        step: 4,
        title: 'Quản lý phụ thuộc và rủi ro phát hành',
        detail:
          'Sử dụng Feature Flags để tách biệt việc deploy code với việc mở tính năng cho người dùng, giúp rollback tức thì nếu có sự cố.'
      },
      {
        step: 5,
        title: 'Rà soát định kỳ và điều chỉnh theo thực tế',
        detail:
          'Tổ chức review roadmap hàng tháng/hàng quý để cập nhật tiến độ, loại bỏ các hạng mục không còn phù hợp và thông báo minh bạch tới các bên liên quan.'
      }
    ],
    comparison: {
      title: 'So sánh Feature-based Roadmap và Outcome-based Roadmap',
      headers: ['Tiêu chí', 'Feature-based Roadmap', 'Outcome-based Roadmap'],
      rows: [
        [
          'Trọng tâm thể hiện',
          'Danh sách tính năng cụ thể kèm ngày ra mắt',
          'Vấn đề cần giải quyết và kết quả kinh doanh kỳ vọng'
        ],
        [
          'Mức độ linh hoạt',
          'Thấp — thay đổi thường bị coi là "trễ hạn"',
          'Cao — có thể đổi giải pháp miễn là đạt được Outcome'
        ],
        [
          'Tác động lên đội ngũ',
          'Dễ biến team thành "feature factory" chạy theo deadline',
          'Khuyến khích team sáng tạo và chịu trách nhiệm về kết quả'
        ],
        [
          'Phù hợp nhất khi',
          'Dự án outsourcing hoặc cam kết hợp đồng B2B cố định',
          'Sản phẩm công nghệ phát triển liên tục trong môi trường biến động'
        ]
      ]
    },
    whenToUse: [
      'Khi cần đồng bộ tầm nhìn giữa ban lãnh đạo, Engineering, Sales và Marketing về ưu tiên trong 1-3 quý tới.',
      'Khi đội ngũ phát triển cần hiểu bối cảnh "tại sao" đằng sau các sprint hàng tuần.',
      'Khi muốn quản lý kỳ vọng của khách hàng lớn mà không tự trói mình vào ngày phát hành quá xa.'
    ],
    whenNotToUse: [
      'Khi dùng Roadmap làm công cụ ép tiến độ vi mô từng ngày của lập trình viên.',
      'Khi hứa hẹn chi tiết các tính năng ở cột "Later" (6-12 tháng tới) như một cam kết chắc chắn với khách hàng.',
      'Khi giữ nguyên roadmap cũ suốt cả năm dù dữ liệu thị trường đã thay đổi hoàn toàn.'
    ],
    misconceptions: [
      {
        myth: 'Roadmap phải có ngày tháng chính xác cho cả năm mới chuyên nghiệp.',
        reality:
          'Càng nhìn xa, độ bất định càng lớn; cam kết ngày chính xác cho 9 tháng sau thường dẫn đến cắt giảm chất lượng hoặc trễ hạn liên tục.'
      },
      {
        myth: 'Delivery nhanh nghĩa là bỏ qua kiểm thử và nợ kỹ thuật.',
        reality:
          'Delivery bền vững dựa vào CI/CD, automated test và cắt nhỏ phạm vi, giúp ra mắt nhanh mà vẫn giữ hệ thống ổn định.'
      },
      {
        myth: 'Một bản Roadmap dùng chung cho tất cả mọi người.',
        reality:
          'Nên có góc nhìn phù hợp cho từng đối tượng: bản chi tiết cho Engineering, bản theo Outcome cho lãnh đạo, và bản theo giá trị cho Sales/Khách hàng.'
      }
    ]
  },

  'product-management:stakeholder-tech-tradeoffs': {
    mentalModel: {
      summary:
        'Product Manager không có quyền lực mệnh lệnh trực tiếp với kỹ sư hay các phòng ban khác, nên năng lực cốt lõi là tạo ảnh hưởng thông qua bối cảnh, dữ liệu và sự thấu cảm. Mọi quyết định sản phẩm đều là sự đánh đổi (trade-off) giữa ba yếu tố: tốc độ ra mắt (Time), phạm vi tính năng (Scope) và chất lượng/nợ kỹ thuật (Quality/Tech Debt). PM giỏi không đứng về phía kinh doanh để ép kỹ thuật, cũng không đứng về phía kỹ thuật để né tránh thị trường, mà giúp cả hai bên nhìn thấy cùng một bức tranh chi phí - lợi ích.',
      analogyTitle: 'Người điều phối giao thông tại ngã tư lớn',
      analogy:
        'PM giống như người điều phối giao thông: Sales muốn xe cứu thương đi ngay (tính năng cho khách hàng VIP), Engineering muốn đóng đường để sửa cầu (trả nợ kỹ thuật), còn Marketing cần thông đường đúng giờ cao điểm (ra mắt chiến dịch). Nhiệm vụ của bạn không phải là chiều lòng tất cả, mà là giữ cho toàn bộ hệ thống không bị tắc nghẽn.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Lập bản đồ Stakeholder và động lực của họ',
        detail:
          'Hiểu rõ KPI và nỗi lo của từng bên: Sales cần chốt đơn quý này, Support cần giảm ticket lặp lại, Engineering cần hệ thống ổn định và kiến trúc sạch.'
      },
      {
        step: 2,
        title: 'Quy đổi Tech Debt sang ngôn ngữ kinh doanh',
        detail:
          'Thay vì nói "cần refactor module X", hãy trình bày: "Nếu không xử lý điểm nghẽn này, tốc độ ra tính năng mới quý sau sẽ chậm đi 40% và tăng nguy cơ sập hệ thống giờ cao điểm".'
      },
      {
        step: 3,
        title: 'Đưa ra các phương án đánh đổi rõ ràng (Options)',
        detail:
          'Khi có xung đột nguồn lực, trình bày 2-3 lựa chọn kèm hệ quả (ví dụ: Phương án A làm đủ tính năng nhưng trễ 3 tuần; Phương án B ra đúng hạn nhưng cắt phần báo cáo nâng cao).'
      },
      {
        step: 4,
        title: 'Thiết lập nhịp độ đồng bộ (Alignment Cadence)',
        detail:
          'Duy trì các buổi cập nhật ngắn, minh bạch về lý do chọn và lý do từ chối (Say No with context) để không ai bị bất ngờ vào phút chót.'
      },
      {
        step: 5,
        title: 'Bảo vệ quỹ thời gian cho sức khỏe hệ thống',
        detail:
          'Thống nhất tỷ lệ phân bổ cố định (ví dụ: 15-20% năng lực mỗi sprint) cho việc trả nợ kỹ thuật, nâng cấp hạ tầng và tự động hóa.'
      }
    ],
    comparison: {
      title: 'So sánh cách xử lý xung đột Stakeholder và Kỹ thuật',
      headers: ['Tiêu chí', 'Thỏa hiệp cảm tính (Order Taker)', 'Đánh đổi có cấu trúc (Strategic Trade-off)'],
      rows: [
        [
          'Cách phản hồi yêu cầu mới',
          'Đồng ý ngay để giữ hòa khí rồi dồn áp lực xuống team dev',
          'Đặt câu hỏi tìm hiểu nhu cầu gốc, so sánh với mục tiêu hiện tại'
        ],
        [
          'Xử lý nợ kỹ thuật',
          'Hoãn vô thời hạn cho đến khi hệ thống gặp sự cố lớn',
          'Lồng ghép vào kế hoạch định kỳ gắn với rủi ro vận hành'
        ],
        [
          'Kết quả dài hạn',
          'Team kiệt sức, sản phẩm chắp vá, mất niềm tin giữa các phòng ban',
          'Minh bạch, có sự đồng thuận và tốc độ phát triển bền vững'
        ]
      ]
    },
    whenToUse: [
      'Khi Sales yêu cầu gấp một tính năng riêng cho một khách hàng lớn làm ảnh hưởng đến roadmap chung.',
      'Khi Tech Lead đề xuất tạm dừng phát triển tính năng mới để tái cấu trúc (refactor) hệ thống.',
      'Khi nhiều phòng ban có định nghĩa khác nhau về mức độ ưu tiên trước một đợt ra mắt lớn.'
    ],
    whenNotToUse: [
      'Khi cố gắng làm hài lòng tất cả mọi người bằng cách nhồi nhét thêm việc vào cùng một sprint.',
      'Khi tự ý quyết định các đánh đổi kiến trúc kỹ thuật sâu mà không tham vấn Tech Lead.',
      'Khi từ chối yêu cầu của stakeholder bằng một câu "Không" cụt lủn mà không giải thích bối cảnh hay đề xuất giải pháp thay thế.'
    ],
    misconceptions: [
      {
        myth: 'PM giỏi là người biết cách thuyết phục mọi người nghe theo ý mình.',
        reality:
          'PM giỏi là người giúp cả nhóm cùng tìm ra quyết định đúng nhất dựa trên bằng chứng, sẵn sàng thay đổi ý kiến khi có dữ liệu mới.'
      },
      {
        myth: 'Nợ kỹ thuật (Tech Debt) luôn xấu và phải xóa sạch 100%.',
        reality:
          'Cũng như nợ tài chính, nợ kỹ thuật có chủ đích giúp bạn ra mắt nhanh để kiểm chứng thị trường; điều quan trọng là biết khi nào cần trả.'
      },
      {
        myth: 'PM không cần hiểu kỹ thuật, chỉ cần hiểu khách hàng.',
        reality:
          'Hiểu kiến trúc ở mức khái niệm giúp PM đánh giá đúng độ phức tạp, tránh đưa ra yêu cầu phi thực tế và giao tiếp hiệu quả với kỹ sư.'
      }
    ]
  },

  'product-management:ai-product-management': {
    mentalModel: {
      summary:
        'Quản lý sản phẩm AI khác căn bản với phần mềm truyền thống ở tính xác suất (probabilistic) thay vì tất định (deterministic): cùng một đầu vào, mô hình AI có thể cho ra kết quả khác nhau và luôn tồn tại tỷ lệ sai sót (hallucination). Vì vậy, trọng tâm của AI PM không chỉ là viết luồng giao diện, mà là thiết kế hệ thống đánh giá chất lượng (Evals), quản lý dữ liệu đầu vào, tối ưu chi phí token/độ trễ và thiết kế trải nghiệm người dùng có khả năng phục hồi khi AI làm sai.',
      analogyTitle: 'Quản lý một thực tập sinh thông minh nhưng hay đoán mò',
      analogy:
        'Phần mềm truyền thống giống như máy tính bỏ túi: bấm 2 + 2 luôn ra 4. Sản phẩm AI giống như một thực tập sinh đọc rất nhiều sách: làm việc cực nhanh và sáng tạo, nhưng đôi khi tự tin bịa ra thông tin sai. Bạn không thể viết unit test cứng cho mọi câu trả lời, mà phải xây bộ đề kiểm tra định kỳ (Evals) và luôn có người kiểm duyệt ở những bước quan trọng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định bài toán thực sự cần AI',
        detail:
          'Kiểm tra xem bài toán có thực sự cần LLM/ML hay chỉ cần rule-based/tìm kiếm truyền thống (rẻ hơn, nhanh hơn, chính xác 100%).'
      },
      {
        step: 2,
        title: 'Xây dựng bộ Evals (Evaluation Dataset) trước khi tối ưu',
        detail:
          'Tạo tập dữ liệu kiểm thử gồm các ca chuẩn và ca biên (edge cases) để đo độ chính xác, tính nhất quán và tỷ lệ ảo giác mỗi khi đổi prompt hoặc đổi model.'
      },
      {
        step: 3,
        title: 'Thiết kế UX cho tính bất định (Human-in-the-loop)',
        detail:
          'Thêm cơ chế trích dẫn nguồn (citations), nút chỉnh sửa nhanh, streaming phản hồi để giảm cảm giác chờ đợi và cho phép người dùng kiểm soát kết quả cuối.'
      },
      {
        step: 4,
        title: 'Quản lý tam giác đánh đổi: Chất lượng - Độ trễ - Chi phí',
        detail:
          'Cân bằng giữa model lớn (chính xác nhưng đắt và chậm) với model nhỏ/routing/caching để đảm bảo unit economics có lời khi mở rộng.'
      },
      {
        step: 5,
        title: 'Thiết lập Guardrails và vòng lặp phản hồi dữ liệu',
        detail:
          'Kiểm soát an toàn nội dung (prompt injection, PII), theo dõi phản hồi thumbs up/down của người dùng để liên tục làm giàu bộ Evals.'
      }
    ],
    comparison: {
      title: 'So sánh Phần mềm truyền thống và Sản phẩm AI',
      headers: ['Tiêu chí', 'Phần mềm truyền thống (Deterministic)', 'Sản phẩm AI (Probabilistic)'],
      rows: [
        [
          'Tính nhất quán đầu ra',
          '100% giống nhau với cùng một đầu vào',
          'Biến thiên theo xác suất, có thể sai hoặc ảo giác'
        ],
        [
          'Cách kiểm thử chất lượng',
          'Unit test, Integration test (Pass / Fail rõ ràng)',
          'Evals theo điểm số/tỷ lệ đạt trên tập dữ liệu mẫu'
        ],
        [
          'Cấu trúc chi phí biên',
          'Chi phí server rất thấp cho mỗi request thêm vào',
          'Chi phí GPU/Token tăng tuyến tính theo mức độ sử dụng'
        ],
        [
          'Lợi thế cạnh tranh (Moat)',
          'Tính năng, mạng lưới người dùng, quy trình nghiệp vụ',
          'Dữ liệu độc quyền, vòng lặp phản hồi và tích hợp sâu vào workflow'
        ]
      ]
    },
    whenToUse: [
      'Khi xử lý dữ liệu phi cấu trúc quy mô lớn như tóm tắt văn bản, phân loại phản hồi khách hàng, trích xuất thông tin tài liệu.',
      'Khi cần cá nhân hóa trải nghiệm hoặc tạo bản nháp nội dung giúp người dùng tiết kiệm 70-80% thời gian khởi tạo.',
      'Khi giao diện hội thoại hoặc tìm kiếm ngữ nghĩa giải quyết tốt hơn các bộ lọc truyền thống phức tạp.'
    ],
    whenNotToUse: [
      'Khi bài toán đòi hỏi độ chính xác tuyệt đối 100% không được phép sai (ví dụ: tính toán số dư tài khoản ngân hàng, kê đơn thuốc tự động).',
      'Khi một đoạn code logic if-else hoặc regex đơn giản có thể giải quyết nhanh hơn và rẻ hơn gấp trăm lần.',
      'Khi không có dữ liệu kiểm thử hoặc không có khả năng chi trả chi phí API/hạ tầng khi lượng người dùng tăng.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần viết một câu prompt thật hay là đủ để ra mắt sản phẩm AI.',
        reality:
          'Prompt chỉ là phần nổi; sản phẩm AI bền vững cần kiến trúc RAG sạch, bộ Evals chặt chẽ, cơ chế fallback và kiểm soát chi phí.'
      },
      {
        myth: 'Luôn phải dùng model mới nhất và lớn nhất cho mọi tác vụ.',
        reality:
          'Model nhỏ được tinh chỉnh tốt hoặc kết hợp model routing thường mang lại tốc độ nhanh hơn và chi phí thấp hơn nhiều cho các tác vụ hẹp.'
      },
      {
        myth: 'AI sẽ tự động hiểu ngữ cảnh doanh nghiệp mà không cần chuẩn hóa dữ liệu.',
        reality:
          'Rác vào thì rác ra (Garbage in, garbage out); chất lượng dữ liệu nguồn quyết định phần lớn độ tin cậy của câu trả lời.'
      }
    ]
  }
};
