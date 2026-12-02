export default {
  'ai-security:ai-red-teaming-testing': {
    mentalModel: {
      summary:
        'AI Red Teaming là quá trình tấn công có chủ đích và có kiểm soát vào hệ thống AI (bao gồm model, prompt, RAG pipeline, tool-calling và guardrails) để phát hiện lỗ hổng trước khi kẻ xấu khai thác. Khác với kiểm thử phần mềm truyền thống vốn kiểm tra logic xác định (deterministic), AI Red Teaming phải đối phó với không gian đầu vào vô hạn và hành vi xác suất (probabilistic) của LLM. Mục tiêu không chỉ là bẻ khóa (jailbreak) một câu trả lời đơn lẻ, mà là đo lường tỷ lệ thất bại dưới các kịch bản đối kháng thực tế như prompt injection gián tiếp, rò rỉ dữ liệu huấn luyện và lạm dụng công cụ.',
      analogyTitle: 'Diễn tập xâm nhập ngân hàng trước ngày khai trương',
      analogy:
        'Trước khi mở cửa một kho bạc mới, ngân hàng thuê đội chuyên gia đột nhập hợp pháp thử mọi cách từ giả danh nhân viên, đánh lừa bảo vệ đến tìm khe hở cửa thông gió. Ở hệ thống AI, "bảo vệ" là lớp guardrails và system prompt, còn "cửa thông gió" là dữ liệu từ tài liệu ngoài (RAG) hoặc tham số gọi hàm (tool calling). Diễn tập giúp tìm ra đường xâm nhập thực tế thay vì chỉ đọc bản thiết kế trên giấy.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác định phạm vi và mô hình mối đe dọa (Threat Modeling)',
        detail:
          'Liệt kê tài sản cần bảo vệ (system prompt, dữ liệu PII trong RAG, quyền gọi API nội bộ) và các bề mặt tấn công theo OWASP Top 10 for LLM. Xác định rõ kịch bản ngoài phạm vi để tránh lãng phí nguồn lực.',
      },
      {
        step: 2,
        title: 'Thiết kế bộ kịch bản tấn công đa dạng (Attack Corpus)',
        detail:
          'Xây dựng các prompt đối kháng gồm direct jailbreak (đóng vai, mã hóa base64/ngôn ngữ hiếm), indirect prompt injection nhúng trong tài liệu/email, và tấn công đa lượt (multi-turn crescendo) làm model trượt dần khỏi ranh giới an toàn.',
      },
      {
        step: 3,
        title: 'Thực thi tự động kết hợp thủ công (Automated + Human-in-the-loop)',
        detail:
          'Dùng các framework như Garak, PyRIT hoặc Promptfoo để quét hàng nghìn biến thể tấn công tự động, sau đó chuyên gia bảo mật trực tiếp khai thác sâu các chuỗi hội thoại phức tạp hoặc lỗ hổng logic nghiệp vụ.',
      },
      {
        step: 4,
        title: 'Chấm điểm mức độ nghiêm trọng và đo lường ASR',
        detail:
          'Tính Attack Success Rate (ASR - tỷ lệ tấn công thành công) theo từng danh mục rủi ro và đánh giá tác động thực tế (có rò rỉ dữ liệu thật hay thực thi được tool nguy hiểm không, chứ không chỉ nhìn vào câu chữ từ chối).',
      },
      {
        step: 5,
        title: 'Vá lỗ hổng và chạy hồi quy (Regression Testing)',
        detail:
          'Đưa các ca tấn công thành công vào bộ test CI/CD tự động. Sau khi cập nhật system prompt, guardrails hoặc fine-tune lại model, chạy lại toàn bộ bộ test để đảm bảo không tái phát và không làm giảm chất lượng tác vụ chính.',
      },
    ],
    comparison: {
      title: 'So sánh AI Red Teaming và Kiểm thử chức năng truyền thống',
      headers: ['Tiêu chí', 'AI Red Teaming', 'Kiểm thử chức năng (QA)', 'Pentest ứng dụng Web truyền thống'],
      rows: [
        [
          'Bản chất đầu vào',
          'Ngôn ngữ tự nhiên, đa phương thức, biến thể vô hạn',
          'Ca kiểm thử cố định (golden dataset)',
          'Payload kỹ thuật (SQLi, XSS, SSRF)',
        ],
        [
          'Tính xác định của kết quả',
          'Xác suất (cùng prompt có thể ra kết quả khác nhau)',
          'Xác định (Pass/Fail rõ ràng)',
          'Xác định theo phản hồi hệ thống',
        ],
        [
          'Trọng tâm đánh giá',
          'Ranh giới an toàn, rò rỉ dữ liệu, lạm dụng tool/agent',
          'Độ chính xác, độ trễ, định dạng đầu ra',
          'Lỗ hổng hạ tầng, xác thực, phân quyền',
        ],
        [
          'Tần suất thực hiện',
          'Liên tục trong CI/CD + định kỳ trước khi ra mắt model mới',
          'Mỗi lần build/deploy code',
          'Định kỳ theo quý hoặc khi thay đổi kiến trúc lớn',
        ],
      ],
    },
    whenToUse: [
      'Trước khi đưa ứng dụng LLM/Agent có kết nối dữ liệu nội bộ (RAG) hoặc công cụ thực thi (function calling) ra môi trường production.',
      'Khi thay đổi base model, cập nhật system prompt lớn hoặc thêm nguồn dữ liệu bên ngoài chưa được kiểm chứng.',
      'Khi cần đánh giá định lượng hiệu quả thực tế của lớp guardrails hoặc bộ lọc nội dung.',
      'Để đáp ứng yêu cầu kiểm toán an toàn AI từ khách hàng doanh nghiệp hoặc cơ quan quản lý.',
    ],
    whenNotToUse: [
      'Thay thế hoàn toàn cho kiểm thử bảo mật hạ tầng (network, IAM, API auth) vì Red Teaming chỉ tập trung vào lớp AI.',
      'Chạy thử nghiệm tấn công trực tiếp lên hệ thống production có dữ liệu thật của khách hàng mà không có môi trường staging cô lập.',
      'Chỉ dựa vào một lần chạy tự động trước khi ra mắt rồi bỏ qua việc cập nhật bộ test khi xuất hiện kỹ thuật jailbreak mới.',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng một model guardrail khác đứng trước là chặn được 100% tấn công.',
        reality:
          'Guardrail model cũng có thể bị đánh lừa bởi mã hóa, ngôn ngữ hiếm hoặc indirect injection; phòng thủ phải theo chiều sâu (defense-in-depth) kết hợp phân quyền tool tối thiểu.',
      },
      {
        myth: 'Red Teaming chỉ là thử vài câu jailbreak nổi tiếng trên mạng như DAN.',
        reality:
          'Các câu mẫu công khai thường đã bị nhà cung cấp vá; Red Teaming thực thụ phải mô phỏng đúng ngữ cảnh nghiệp vụ, dữ liệu RAG và quyền hạn API của chính hệ thống đó.',
      },
      {
        myth: 'Nếu AI trả lời "Tôi không thể giúp việc này" nghĩa là hệ thống đã an toàn.',
        reality:
          'Nhiều trường hợp model từ chối ở bề mặt nhưng vẫn rò rỉ thông tin qua side-channel, thực thi tool ngầm trước khi từ chối, hoặc bị vượt qua ở lượt hỏi thứ hai.',
      },
    ],
  },

  'ai-security:ai-governance-compliance': {
    mentalModel: {
      summary:
        'AI Governance & Compliance là hệ thống chính sách, quy trình kỹ thuật và cơ chế kiểm soát nhằm đảm bảo AI được phát triển và vận hành an toàn, minh bạch, công bằng và tuân thủ pháp luật (như EU AI Act, NIST AI RMF, ISO/IEC 42001). Thay vì coi tuân thủ là thủ tục giấy tờ cuối cùng, quản trị AI hiện đại nhúng trực tiếp các điểm kiểm soát vào vòng đời ML/LLM: từ nguồn gốc dữ liệu huấn luyện, đánh giá rủi ro thiên kiến (bias), lưu vết kiểm toán (audit trail) đến quyền giám sát của con người (human-in-the-loop).',
      analogyTitle: 'Luật giao thông và đăng kiểm cho xe tự hành',
      analogy:
        'Một chiếc xe muốn lưu thông hợp pháp không chỉ cần động cơ mạnh mà phải đạt chuẩn khí thải, có hộp đen ghi hành trình, phanh khẩn cấp và người lái chịu trách nhiệm khi cần. Trong AI, "hộp đen" là hệ thống logging bất biến, "đăng kiểm" là đánh giá tác động rủi ro (DPIA/AI Impact Assessment), còn "phanh khẩn cấp" là cơ chế tắt model hoặc chuyển về quy trình thủ công khi có sự cố.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân loại mức độ rủi ro hệ thống AI',
        detail:
          'Đánh giá ứng dụng theo khung pháp lý (ví dụ EU AI Act chia thành Unacceptable, High-risk, Limited-risk, Minimal-risk). Các hệ thống chấm điểm tín dụng, tuyển dụng hoặc y tế thuộc nhóm rủi ro cao và chịu yêu cầu kiểm soát nghiêm ngặt nhất.',
      },
      {
        step: 2,
        title: 'Quản lý nguồn gốc dữ liệu và Model Card',
        detail:
          'Ghi nhận xuất xứ dữ liệu huấn luyện/RAG (data lineage), giấy phép sử dụng, quy trình ẩn danh hóa PII và lập Model Card mô tả giới hạn, độ chính xác theo từng nhóm nhân khẩu học.',
      },
      {
        step: 3,
        title: 'Thiết lập chính sách sử dụng AI (Acceptable Use & Shadow AI Control)',
        detail:
          'Ban hành quy định nội bộ về việc nhân viên không được dán mã nguồn, dữ liệu khách hàng lên các công cụ AI công cộng chưa được phê duyệt, đồng thời cung cấp giải pháp AI doanh nghiệp có DPA (Data Processing Addendum) rõ ràng.',
      },
      {
        step: 4,
        title: 'Lưu vết kiểm toán và khả năng giải trình (Auditability)',
        detail:
          'Ghi log đầy đủ prompt, phiên bản model, tài liệu RAG được truy xuất và quyết định đầu ra với mốc thời gian, đảm bảo có thể truy ngược nguyên nhân khi có khiếu nại hoặc sự cố.',
      },
      {
        step: 5,
        title: 'Giám sát liên tục và cơ chế can thiệp của con người',
        detail:
          'Theo dõi model drift, tỷ lệ từ chối, chỉ số công bằng theo thời gian thực và thiết kế ngưỡng bắt buộc con người phê duyệt (human-in-the-loop) cho các quyết định có tác động pháp lý hoặc tài chính lớn.',
      },
    ],
    comparison: {
      title: 'So sánh các khung quản trị AI phổ biến',
      headers: ['Tiêu chí', 'EU AI Act', 'NIST AI RMF', 'ISO/IEC 42001'],
      rows: [
        [
          'Tính chất',
          'Luật bắt buộc tại EU (có chế tài phạt tiền lớn)',
          'Khung hướng dẫn tự nguyện của Mỹ',
          'Tiêu chuẩn quốc tế có thể cấp chứng nhận',
        ],
        [
          'Cách tiếp cận',
          'Phân tầng theo mức độ rủi ro của ca sử dụng',
          '4 chức năng: Govern, Map, Measure, Manage',
          'Hệ thống quản lý AI (AIMS) theo chu trình PDCA',
        ],
        [
          'Đối tượng áp dụng chính',
          'Nhà cung cấp và đơn vị triển khai AI phục vụ thị trường EU',
          'Mọi tổ chức muốn chuẩn hóa quản trị rủi ro AI',
          'Doanh nghiệp cần chứng chỉ uy tín với đối tác B2B',
        ],
      ],
    },
    whenToUse: [
      'Xây dựng hoặc tích hợp AI vào các lĩnh vực nhạy cảm như tài chính, y tế, tuyển dụng, bảo hiểm hoặc dịch vụ công.',
      'Doanh nghiệp bán phần mềm AI cho khách hàng lớn (Enterprise) hoặc thị trường châu Âu/Mỹ cần vượt qua vòng thẩm định bảo mật (Security Review).',
      'Khi tổ chức bắt đầu có nhiều đội nhóm dùng LLM và cần kiểm soát rủi ro Shadow AI, rò rỉ sở hữu trí tuệ.',
    ],
    whenNotToUse: [
      'Áp dụng quy trình phê duyệt nặng nề của hệ thống High-risk cho một công cụ nội bộ rủi ro cực thấp (ví dụ: tóm tắt bài viết công khai), gây tê liệt tốc độ phát triển.',
      'Coi việc ký văn bản chính sách là xong mà không triển khai công cụ kỹ thuật đi kèm (DLP, logging, access control).',
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng API của nhà cung cấp lớn (OpenAI, Anthropic, Google) là mặc nhiên tuân thủ mọi quy định.',
        reality:
          'Nhà cung cấp chỉ chịu trách nhiệm ở lớp hạ tầng và base model; doanh nghiệp triển khai vẫn phải chịu trách nhiệm về dữ liệu đầu vào, mục đích sử dụng, minh bạch với người dùng và cơ chế giám sát.',
      },
      {
        myth: 'AI Governance làm chậm đổi mới sáng tạo.',
        reality:
          'Quản trị rõ ràng giúp đội ngũ kỹ thuật biết ranh giới an toàn để triển khai nhanh hơn mà không phải làm lại từ đầu khi bị bộ phận pháp chế chặn trước ngày ra mắt.',
      },
      {
        myth: 'Ẩn danh hóa tên người dùng là đủ để dữ liệu không còn là PII.',
        reality:
          'Các thuộc tính kết hợp (ngày sinh, mã bưu chính, chức danh) vẫn có thể tái định danh cá nhân nếu không áp dụng kỹ thuật ẩn danh hóa đạt chuẩn.',
      },
    ],
  },

  'ai-security:deepfake-social-engineering-defense': {
    mentalModel: {
      summary:
        'Deepfake và Social Engineering thế hệ AI sử dụng mô hình tổng hợp giọng nói (voice cloning), video thời gian thực và văn bản cá nhân hóa hàng loạt để đánh lừa niềm tin của con người. Khi chi phí tạo một cuộc gọi giả giọng CEO hay một email lừa đảo hoàn hảo về ngữ pháp giảm xuống gần bằng 0, các dấu hiệu nhận biết truyền thống như "lỗi chính tả" hay "giọng lạ" không còn đáng tin cậy. Phòng thủ hiệu quả phải chuyển từ việc chỉ dựa vào sự cảnh giác của cá nhân sang quy trình xác thực đa kênh bắt buộc (out-of-band verification) và kiểm soát giao dịch ở cấp độ hệ thống.',
      analogyTitle: 'Mật khẩu giao dịch ngân hàng qua hai kênh độc lập',
      analogy:
        'Ngay cả khi một người có giọng nói giống hệt giám đốc gọi điện yêu cầu chuyển khoản gấp, nhân viên kế toán vẫn không được phép thực hiện nếu chưa xác nhận qua một kênh độc lập khác (như phê duyệt trên ứng dụng nội bộ có chữ ký số). Công nghệ AI có thể giả mạo khuôn mặt và giọng nói trên một kênh, nhưng không thể tự vượt qua quy trình xác thực đa yếu tố trên kênh thứ hai.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập mẫu công khai và tạo bản sao (Giai đoạn kẻ tấn công)',
        detail:
          'Kẻ tấn công lấy vài giây giọng nói từ video YouTube/podcast hoặc ảnh chân dung trên LinkedIn để huấn luyện mô hình voice cloning và face-swap thời gian thực.',
      },
      {
        step: 2,
        title: 'Thiết lập quy trình xác thực Out-of-Band (OOB)',
        detail:
          'Mọi yêu cầu nhạy cảm (chuyển tiền, cấp quyền admin, đổi thông tin ngân hàng) qua điện thoại hoặc video call bắt buộc phải được xác nhận lại bằng một kênh tách biệt đã đăng ký trước (ứng dụng nội bộ, FIDO2/WebAuthn).',
      },
      {
        step: 3,
        title: 'Áp dụng mật khẩu xác nhận nội bộ (Safe Word / Challenge-Response)',
        detail:
          'Đối với các nhóm điều hành hoặc gia đình, thiết lập quy ước kiểm tra chéo thông tin chỉ hai bên biết hoặc mã xác nhận luân phiên ngoài hệ thống chat/call đang sử dụng.',
      },
      {
        step: 4,
        title: 'Triển khai công cụ phát hiện và lọc kỹ thuật',
        detail:
          'Sử dụng bộ lọc email AI chống spear-phishing, kiểm tra chữ ký số (DKIM/DMARC), và công cụ phát hiện bất thường sinh trắc học (liveness detection) cho hệ thống KYC hoặc tổng đài.',
      },
      {
        step: 5,
        title: 'Đào tạo mô phỏng thực tế (Phishing & Vishing Drills)',
        detail:
          'Tổ chức diễn tập lừa đảo định kỳ bằng kịch bản giọng nói/email AI để nhân viên quen với việc từ chối yêu cầu khẩn cấp và tuân thủ quy trình kiểm tra chéo.',
      },
    ],
    comparison: {
      title: 'So sánh các lớp phòng thủ chống Deepfake & Social Engineering',
      headers: ['Tiêu chí', 'Xác thực Out-of-Band + FIDO2', 'Phần mềm phát hiện Deepfake', 'Đào tạo nhận thức nhân viên'],
      rows: [
        [
          'Độ tin cậy trước AI mới',
          'Rất cao (không phụ thuộc vào việc mắt/tai có nhận ra giả mạo)',
          'Trung bình (luôn chạy sau công nghệ tạo giả mới nhất)',
          'Trung bình (dễ bị ảnh hưởng bởi áp lực tâm lý, khẩn cấp)',
        ],
        [
          'Chi phí triển khai',
          'Trung bình (thiết lập quy trình và phần cứng/ứng dụng xác thực)',
          'Cao (cần hạ tầng xử lý media thời gian thực)',
          'Thấp đến trung bình',
        ],
        [
          'Vai trò trong hệ thống',
          'Chốt chặn quyết định (Hard Control)',
          'Cảnh báo sớm (Detective Control)',
          'Lớp phòng thủ đầu tiên (Human Firewall)',
        ],
      ],
    },
    whenToUse: [
      'Bảo vệ quy trình tài chính, kế toán, nhân sự (thay đổi tài khoản lương) và bộ phận IT Helpdesk (cấp lại mật khẩu/MFA).',
      'Xây dựng hệ thống định danh khách hàng trực tuyến (eKYC) cho ngân hàng, ví điện tử.',
      'Bảo vệ tài khoản mạng xã hội và danh tính của lãnh đạo cấp cao thường xuyên xuất hiện trước công chúng.',
    ],
    whenNotToUse: [
      'Tin tưởng tuyệt đối vào phần mềm "nhận diện deepfake 99%" để tự động phê duyệt giao dịch lớn mà không có xác thực đa yếu tố.',
      'Chỉ gửi email nhắc nhở nhân viên "hãy cẩn thận" mà không thay đổi quy trình phê duyệt thanh toán.',
    ],
    misconceptions: [
      {
        myth: 'Gọi video thấy mặt và nghe đúng giọng người quen là chắc chắn thật.',
        reality:
          'Công nghệ hiện nay có thể ghép mặt và nhái giọng theo thời gian thực với độ trễ rất thấp ngay trên cuộc gọi video.',
      },
      {
        myth: 'Chỉ cần nhìn kỹ xem người nói có chớp mắt hay méo miệng không là phát hiện được.',
        reality:
          'Các thế hệ mô hình khuếch tán (diffusion) mới đã khắc phục hầu hết lỗi hiển thị thô sơ; mắt thường không thể phân biệt ổn định.',
      },
      {
        myth: 'Chỉ có người nổi tiếng hoặc giám đốc mới bị nhắm tới.',
        reality:
          'Kẻ tấn công dùng AI tự động hóa để nhắm vào nhân viên IT, kế toán viên hoặc người thân trong gia đình với chi phí rất rẻ.',
      },
    ],
  },

  'ai-security:secrets-pki-mtls-security': {
    mentalModel: {
      summary:
        'Secrets Management, PKI (Public Key Infrastructure) và mTLS (mutual TLS) tạo thành nền tảng xác thực danh tính máy-với-máy (machine-to-machine) trong kiến trúc hiện đại. Secrets Management đảm bảo API key, mật khẩu DB không bị lộ trong mã nguồn hay biến môi trường tĩnh bằng cách cấp phát động và xoay vòng tự động. Trong khi đó, PKI phát hành chứng chỉ số ngắn hạn để các dịch vụ chứng minh danh tính lẫn nhau qua mTLS: cả client và server đều phải xuất trình chứng chỉ hợp lệ trước khi trao đổi bất kỳ byte dữ liệu nào.',
      analogyTitle: 'Thẻ nhân viên từ tính có hạn sử dụng trong ngày',
      analogy:
        'Thay vì phát cho mỗi nhân viên một chiếc chìa khóa vạn năng dùng suốt đời (giống như API key tĩnh), tòa nhà dùng hệ thống cấp thẻ từ chỉ có hiệu lực trong 4 giờ (chứng chỉ ngắn hạn từ PKI). Khi hai phòng ban trao đổi tài liệu mật, cả người đưa và người nhận đều phải quẹt thẻ xác nhận danh tính (mTLS) thay vì chỉ một phía kiểm tra.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Loại bỏ secret tĩnh khỏi mã nguồn và CI/CD',
        detail:
          'Dùng pre-commit hooks (gitleaks, trufflehog) chặn commit chứa secret, đồng thời lưu trữ thông tin nhạy cảm tập trung tại Secrets Manager (HashiCorp Vault, AWS Secrets Manager) thay vì file .env.',
      },
      {
        step: 2,
        title: 'Cấp phát danh tính gốc cho workload (Workload Identity)',
        detail:
          'Ứng dụng dùng danh tính nền tảng (OIDC token, AWS IAM Role, Kubernetes ServiceAccount) để xác thực với Vault hoặc CA mà không cần mật khẩu khởi đầu (Secret Zero problem).',
      },
      {
        step: 3,
        title: 'Phát hành chứng chỉ ngắn hạn qua PKI nội bộ',
        detail:
          'Root CA được giữ ngoại tuyến an toàn; Intermediate CA tự động cấp chứng chỉ X.509 có thời hạn ngắn (vài giờ đến vài ngày) cho từng microservice hoặc AI agent.',
      },
      {
        step: 4,
        title: 'Thiết lập bắt tay mTLS giữa các dịch vụ',
        detail:
          'Khi Service A gọi Service B, cả hai kiểm tra chuỗi tin cậy chứng chỉ (certificate chain), thời hạn và SAN (Subject Alternative Name) của nhau trước khi mã hóa kênh truyền.',
      },
      {
        step: 5,
        title: 'Xoay vòng tự động và thu hồi (Rotation & Revocation)',
        detail:
          'Chứng chỉ và DB credentials được tự động làm mới trước khi hết hạn; khi phát hiện rò rỉ, hệ thống thu hồi ngay lập tức mà không làm gián đoạn dịch vụ.',
      },
    ],
    comparison: {
      title: 'So sánh các cơ chế xác thực giữa các dịch vụ (Service-to-Service)',
      headers: ['Tiêu chí', 'API Key tĩnh', 'JWT / OIDC Token ngắn hạn', 'mTLS (PKI nội bộ)'],
      rows: [
        [
          'Mức độ an toàn khi lộ',
          'Thấp (dùng được cho đến khi thu hồi thủ công)',
          'Cao (hết hạn sau vài phút)',
          'Rất cao (gắn với private key không rời khỏi máy)',
        ],
        [
          'Xác thực hai chiều',
          'Không (chỉ client chứng minh với server)',
          'Không (chỉ ở tầng ứng dụng)',
          'Có (cả client và server đều xác thực ở tầng TLS)',
        ],
        [
          'Độ phức tạp vận hành',
          'Thấp',
          'Trung bình',
          'Cao (cần quản lý CA, xoay vòng chứng chỉ, service mesh)',
        ],
      ],
    },
    whenToUse: [
      'Giao tiếp giữa các microservice, giữa AI Agent với công cụ nội bộ (MCP server, DB) trong môi trường Zero Trust.',
      'Khi cần đáp ứng tiêu chuẩn tuân thủ nghiêm ngặt (PCI-DSS, SOC 2, HIPAA) về mã hóa và xác thực đường truyền nội bộ.',
      'Khi muốn loại bỏ hoàn toàn mật khẩu database tĩnh bằng dynamic secrets.',
    ],
    whenNotToUse: [
      'Xác thực trực tiếp từ trình duyệt người dùng cuối đại trà lên website công cộng (mTLS trên trình duyệt gây trải nghiệm kém và khó quản lý chứng chỉ cá nhân).',
      'Dự án nhỏ chỉ có 1-2 dịch vụ đơn giản chưa có hạ tầng quản lý CA, nơi OIDC/IAM Role đã đủ an toàn và dễ vận hành hơn.',
    ],
    misconceptions: [
      {
        myth: 'Đặt secret trong biến môi trường (environment variable) là đã an toàn tuyệt đối.',
        reality:
          'Biến môi trường có thể bị đọc qua lỗi dump bộ nhớ, log gỡ lỗi, hoặc lỗ hổng RCE/SSRF trên container.',
      },
      {
        myth: 'Đã có HTTPS (TLS một chiều) trong mạng nội bộ là không cần mTLS.',
        reality:
          'TLS một chiều chỉ giúp client tin server; bất kỳ tiến trình độc hại nào lọt vào mạng nội bộ đều có thể gọi tới server nếu không có mTLS hoặc xác thực tầng ứng dụng.',
      },
      {
        myth: 'Dùng chứng chỉ tự ký (self-signed) có hạn 10 năm cho tiện.',
        reality:
          'Chứng chỉ dài hạn làm mất lợi thế tự động thu hồi của PKI và khiến việc xoay vòng khi có sự cố trở nên cực kỳ rủi ro.',
      },
    ],
  },

  'ai-security:web-appsec-deep-dive': {
    mentalModel: {
      summary:
        'Web Application Security (AppSec) xoay quanh một nguyên tắc gốc rễ: không bao giờ tin tưởng dữ liệu từ phía người dùng và luôn tách biệt rạch ròi giữa dữ liệu (data) với mã lệnh thực thi (code/control). Hầu hết các lỗ hổng nghiêm trọng trong OWASP Top 10—từ SQL Injection, XSS đến SSRF và Broken Object Level Authorization (BOLA/IDOR)—đều xảy ra khi ứng dụng ghép nối trực tiếp đầu vào người dùng vào câu lệnh, trình duyệt hoặc yêu cầu mạng, hoặc quên kiểm tra quyền sở hữu tài nguyên ở phía server.',
      analogyTitle: 'Nhà hàng tách biệt khu vực khách gọi món và bếp nấu',
      analogy:
        'Khách hàng chỉ được viết tên món ăn lên phiếu gọi món (dữ liệu), chứ không được phép bước vào bếp tự bật bếp ga hay sửa công thức nấu (mã lệnh). Nếu nhân viên thu ngân đọc nhầm ghi chú trên phiếu thành chỉ thị "mở két sắt", đó chính là lỗi Injection. Còn nếu khách bàn số 1 cầm hóa đơn của bàn số 2 để lấy đồ ăn mà không bị kiểm tra, đó là lỗi phân quyền IDOR.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kiểm soát xác thực và phiên làm việc (AuthN & Session)',
        detail:
          'Sử dụng thuật toán băm mật khẩu chậm (Argon2id/bcrypt), lưu session/token an toàn trong HttpOnly + Secure + SameSite cookie để chống đánh cắp qua XSS.',
      },
      {
        step: 2,
        title: 'Kiểm tra phân quyền tại mọi endpoint (AuthZ / Anti-IDOR)',
        detail:
          'Luôn xác minh người dùng hiện tại có quyền thao tác trên đúng bản ghi (object-level) và đúng chức năng (function-level) ở phía server, không bao giờ tin ID gửi từ client.',
      },
      {
        step: 3,
        title: 'Tham số hóa truy vấn và mã hóa ngữ cảnh đầu ra',
        detail:
          'Dùng Prepared Statements/ORM để tách dữ liệu khỏi câu lệnh SQL (chống SQLi), và dùng auto-escaping của framework kết hợp Content Security Policy (CSP) để chặn XSS.',
      },
      {
        step: 4,
        title: 'Bảo vệ trước SSRF và các yêu cầu giả mạo (CSRF)',
        detail:
          'Với tính năng cho phép server tải URL từ người dùng, phải kiểm tra allowlist tên miền và chặn dải IP nội bộ/metadata cloud (169.254.169.254) để chống SSRF.',
      },
      {
        step: 5,
        title: 'Rà soát phụ thuộc và cấu hình bảo mật (SCA & Headers)',
        detail:
          'Quét thư viện bên thứ ba (npm, pip) tìm lỗ hổng đã biết, bật các HTTP security headers (HSTS, X-Content-Type-Options) và giới hạn tốc độ gọi API (Rate Limiting).',
      },
    ],
    comparison: {
      title: 'So sánh 3 nhóm lỗ hổng Web phổ biến và cách phòng chống gốc rễ',
      headers: ['Tiêu chí', 'Injection (SQLi, Command)', 'XSS (Cross-Site Scripting)', 'BOLA / IDOR (Broken AuthZ)'],
      rows: [
        [
          'Nơi xảy ra thực thi lỗi',
          'Database hoặc Hệ điều hành (Server)',
          'Trình duyệt của nạn nhân (Client)',
          'Logic nghiệp vụ tại API Server',
        ],
        [
          'Nguyên nhân gốc rễ',
          'Nối chuỗi đầu vào vào câu lệnh thực thi',
          'Render HTML/JS không an toàn từ dữ liệu người dùng',
          'Thiếu kiểm tra quyền sở hữu tài nguyên theo user hiện tại',
        ],
        [
          'Biện pháp triệt để nhất',
          'Parameterized Queries / Prepared Statements',
          'Context-aware Encoding + CSP nghiêm ngặt',
          'Kiểm tra ownership/RBAC/ABAC tập trung ở tầng service',
        ],
      ],
    },
    whenToUse: [
      'Thiết kế và phát triển mọi ứng dụng web, REST/GraphQL API hoặc giao diện quản trị cho hệ thống AI.',
      'Khi xây dựng tính năng cho phép người dùng tải file, nhập URL (dễ dính SSRF) hoặc xem dữ liệu theo ID.',
      'Trước mỗi đợt phát hành lớn cần rà soát lại toàn bộ bề mặt tấn công.',
    ],
    whenNotToUse: [
      'Chỉ dựa vào WAF (Web Application Firewall) để chặn SQLi/XSS thay cho việc sửa code gốc.',
      'Dùng danh sách đen (blacklist) tự viết như lọc chữ "SELECT" hay "<script>" vì kẻ tấn công rất dễ vượt qua bằng mã hóa.',
    ],
    misconceptions: [
      {
        myth: 'Dùng framework hiện đại như React hay Next.js là miễn nhiễm hoàn toàn với XSS.',
        reality:
          'React bảo vệ tốt khi render biến thông thường, nhưng vẫn có thể bị XSS qua dangerouslySetInnerHTML, thuộc tính href="javascript:..." hoặc lỗi ở thư viện bên thứ ba.',
      },
      {
        myth: 'Ẩn nút bấm trên giao diện Frontend là người dùng không gọi được API đó.',
        reality:
          'Kẻ tấn công có thể dùng curl hoặc Postman gọi trực tiếp API; mọi kiểm tra quyền phải nằm ở Backend.',
      },
      {
        myth: 'Dùng UUID thay cho số thứ tự (1, 2, 3) là đã chống được lỗi IDOR.',
        reality:
          'UUID chỉ làm khó việc đoán mò ID, nhưng nếu UUID bị lộ qua log hoặc URL chia sẻ mà Backend không kiểm tra quyền, lỗ hổng vẫn bị khai thác.',
      },
    ],
  },

  'ai-security:cloud-kubernetes-security': {
    mentalModel: {
      summary:
        'Bảo mật Cloud và Kubernetes (K8s) tuân theo mô hình Trách nhiệm Chia sẻ (Shared Responsibility Model) và kiến trúc phòng thủ nhiều lớp (4C: Cloud, Cluster, Container, Code). Nhà cung cấp Cloud bảo vệ phần cứng vật lý, còn kỹ sư chịu trách nhiệm cấu hình IAM, mạng VPC, quyền hạn của Pod và tính toàn vẹn của Container Image. Trong Kubernetes, một cấu hình sai nhỏ như chạy container với quyền root hoặc mở rộng quyền RBAC quá mức có thể biến một lỗ hổng ứng dụng nhỏ thành sự cố chiếm quyền toàn bộ cụm (cluster takeover).',
      analogyTitle: 'Tòa chung cư với nhiều lớp khóa từ cổng đến từng căn hộ',
      analogy:
        'Ban quản lý tòa nhà (Cloud Provider) đảm bảo tường bao và kết cấu vững chắc. Nhưng chủ căn hộ (Kỹ sư) phải khóa cửa chính (VPC/Security Group), không cấp thẻ tổng cho khách (IAM Least Privilege), lắp cửa chống cháy giữa các phòng (NetworkPolicy) và không để chất dễ cháy trong nhà (Container chạy non-root, image tối giản).',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Tối giản hóa quyền IAM và danh tính Cloud',
        detail:
          'Áp dụng nguyên tắc đặc quyền tối thiểu (Least Privilege) cho IAM Role/Service Account. Không dùng root account cho tác vụ thường ngày và bắt buộc bật MFA.',
      },
      {
        step: 2,
        title: 'Làm cứng Container Image (Image Hardening)',
        detail:
          'Dùng base image tối giản (Distroless hoặc Alpine), chạy tiến trình bằng user không phải root (non-root), đặt filesystem ở chế độ chỉ đọc (readOnlyRootFilesystem) và quét CVE trước khi push lên registry.',
      },
      {
        step: 3,
        title: 'Cô lập Pod và kiểm soát RBAC trong Kubernetes',
        detail:
          'Áp dụng Pod Security Standards (Restricted) để cấm privileged container, giới hạn Linux capabilities, và thiết lập RBAC chi tiết theo từng namespace.',
      },
      {
        step: 4,
        title: 'Phân đoạn mạng bằng NetworkPolicy và Security Group',
        detail:
          'Mặc định chặn lưu lượng ngang (east-west traffic) giữa các Pod không liên quan bằng NetworkPolicy (Default Deny), chỉ mở đúng cổng cần thiết.',
      },
      {
        step: 5,
        title: 'Giám sát thời gian thực và phát hiện bất thường (Runtime Security)',
        detail:
          'Theo dõi CloudTrail/Audit Logs và dùng công cụ eBPF (như Falco, Cilium) để cảnh báo ngay khi có tiến trình lạ mở shell trong container hoặc đọc file nhạy cảm.',
      },
    ],
    comparison: {
      title: 'So sánh bảo mật ở các lớp trong kiến trúc Cloud & Kubernetes',
      headers: ['Tiêu chí', 'Lớp Cloud & IAM', 'Lớp Kubernetes Cluster', 'Lớp Container & Pod'],
      rows: [
        [
          'Rủi ro phổ biến nhất',
          'Lộ Access Key, mở nhầm S3/Storage công khai',
          'Lộ Kubernetes API Server, cấp quyền cluster-admin bừa bãi',
          'Chạy quyền root, image chứa CVE nghiêm trọng',
        ],
        [
          'Công cụ kiểm soát chính',
          'IAM Policy, SCP, Security Group, VPC',
          'RBAC, NetworkPolicy, Admission Controller (Kyverno/OPA)',
          'Pod Security Standards, Trivy/Grype, Seccomp',
        ],
        [
          'Tác động nếu bị xuyên thủng',
          'Mất toàn bộ tài khoản Cloud, phát sinh chi phí khổng lồ',
          'Chiếm quyền điều khiển toàn bộ các dịch vụ trong cụm',
          'Chiếm quyền container, có nguy cơ thoát ra node (Container Escape)',
        ],
      ],
    },
    whenToUse: [
      'Triển khai bất kỳ hệ thống microservices, database hoặc cụm GPU phục vụ AI/LLM trên AWS, GCP, Azure hoặc Kubernetes.',
      'Khi nhiều đội nhóm dùng chung một cụm Kubernetes (multi-tenancy) cần cô lập tài nguyên và dữ liệu chặt chẽ.',
      'Khi thiết lập pipeline CI/CD tự động build và deploy container lên production.',
    ],
    whenNotToUse: [
      'Tắt toàn bộ NetworkPolicy hoặc chạy container ở chế độ privileged: true trên production chỉ để "cho chạy được nhanh".',
      'Cấp quyền AdministratorAccess cho ứng dụng thay vì dành thời gian cấu hình đúng quyền cần thiết.',
    ],
    misconceptions: [
      {
        myth: 'Container giống như máy ảo (VM), nên tiến trình trong container hoàn toàn tách biệt khỏi máy chủ.',
        reality:
          'Các container dùng chung nhân (kernel) của hệ điều hành host; nếu chạy với quyền root hoặc privileged, kẻ tấn công có thể khai thác lỗ hổng để thoát ra ngoài chiếm máy chủ.',
      },
      {
        myth: 'Cụm Kubernetes đặt trong mạng riêng (Private VPC) là không cần phân quyền RBAC hay NetworkPolicy.',
        reality:
          'Nếu một ứng dụng web bị lỗi SSRF hoặc RCE, kẻ tấn công đã đứng bên trong mạng riêng và có thể di chuyển ngang sang các dịch vụ khác nếu không có phân đoạn mạng.',
      },
      {
        myth: 'Quét lỗ hổng image lúc build xong là an toàn mãi mãi.',
        reality:
          'Các lỗ hổng (CVE) mới được phát hiện hàng ngày; cần quét lại định kỳ các image đang chạy và có cơ chế cập nhật nhanh.',
      },
    ],
  },
};
