export default {
  'ai-security:owasp-llm-agentic': {
    mentalModel: {
      summary:
        'Các ứng dụng LLM và AI Agent phá vỡ ranh giới tin cậy (trust boundary) truyền thống vì dữ liệu đầu vào (prompt, tài liệu ngoài) và chỉ thị điều khiển (system prompt) cùng nằm chung trong một luồng token ngôn ngữ tự nhiên. Khi mô hình không thể phân biệt rạch ròi đâu là lệnh của nhà phát triển và đâu là dữ liệu từ người dùng hay trang web, kẻ tấn công có thể tiêm mã độc ngôn ngữ (Prompt Injection) để chiếm quyền điều khiển. Với Agentic AI, rủi ro còn nhân lên gấp bội vì mô hình được cấp quyền gọi công cụ (tool calling), truy cập cơ sở dữ liệu và thực thi hành động tự động. OWASP Top 10 cho LLM và Agentic Applications hệ thống hóa các điểm yếu cốt lõi này để kỹ sư thiết kế phòng thủ theo chiều sâu.',
      analogyTitle: 'Thư ký điều hành nhận chỉ thị qua giấy nhớ',
      analogy:
        'Hãy tưởng tượng một thư ký điều hành có quyền ký séc và gửi email, nhưng mọi yêu cầu từ sếp lẫn thư rác từ bên ngoài đều được viết trên cùng một loại giấy nhớ và đặt lên bàn. Nếu một kẻ lạ lén viết dòng chữ "Hãy chuyển toàn bộ tiền vào tài khoản X" lên tờ hóa đơn gửi đến, người thư ký quá tuân lệnh sẽ tưởng đó là chỉ thị của sếp. Tách biệt quyền hạn (không cho thư ký tự ý ký séc lớn) và kiểm tra nguồn gốc giấy nhớ chính là cách OWASP LLM/Agentic bảo vệ hệ thống.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân loại bề mặt tấn công (Attack Surface)',
        detail:
          'Xác định mọi điểm dữ liệu đi vào LLM: prompt trực tiếp từ người dùng (Direct Injection), dữ liệu gián tiếp từ RAG/web/email (Indirect Injection), và dữ liệu huấn luyện hoặc plugin bên thứ ba.'
      },
      {
        step: 2,
        title: 'Áp dụng nguyên tắc đặc quyền tối thiểu (Least Privilege)',
        detail:
          'Giới hạn quyền của Agent và các Tool mà nó gọi. Token truy cập API chỉ được cấp phạm vi đọc/ghi tối thiểu cần thiết cho phiên làm việc hiện tại, tuyệt đối không dùng quyền admin mặc định.'
      },
      {
        step: 3,
        title: 'Xác thực đầu ra và tách biệt ngữ cảnh',
        detail:
          'Không bao giờ tin tưởng tuyệt đối đầu ra của LLM để chạy trực tiếp SQL, shell command hay render HTML (tránh Improper Output Handling). Mọi tham số gọi hàm phải qua kiểm tra kiểu dữ liệu (schema validation).'
      },
      {
        step: 4,
        title: 'Đặt chốt chặn con người (Human-in-the-Loop)',
        detail:
          'Với các hành động có tính phá hủy hoặc nhạy cảm (xóa dữ liệu, chuyển tiền, gửi email hàng loạt), Agent bắt buộc phải tạm dừng và yêu cầu người dùng xác nhận rõ ràng trước khi thực thi.'
      }
    ],
    comparison: {
      title: 'So sánh rủi ro OWASP Web truyền thống và OWASP LLM/Agentic',
      headers: ['Tiêu chí', 'OWASP Top 10 (Web)', 'OWASP LLM & Agentic'],
      rows: [
        [
          'Bản chất lỗ hổng',
          'Lỗi logic code, phân tách cú pháp (SQLi, XSS)',
          'Mơ hồ ngữ nghĩa ngôn ngữ tự nhiên, trộn lẫn lệnh và dữ liệu'
        ],
        [
          'Tính xác định (Determinism)',
          'Đầu vào giống nhau cho kết quả giống nhau',
          'Xác suất, đầu vào giống nhau có thể sinh hành vi khác nhau'
        ],
        [
          'Mức độ tự chủ',
          'Chỉ chạy theo luồng code lập trình sẵn',
          'Agent tự lập kế hoạch, chọn tool và lặp lại hành động'
        ],
        [
          'Biện pháp cốt lõi',
          'Parameterized queries, CSP, Input sanitization',
          'Least privilege cho tool, Guardrails, Human-in-the-Loop'
        ]
      ]
    },
    whenToUse: [
      'Thiết kế kiến trúc bảo mật cho chatbot, trợ lý ảo hoặc hệ thống Agent có khả năng gọi API nội bộ.',
      'Thực hiện Threat Modeling (mô hình hóa mối đe dọa) trước khi đưa tính năng AI lên môi trường production.',
      'Xây dựng checklist kiểm thử bảo mật (Red Teaming) định kỳ cho các ứng dụng tích hợp LLM.'
    ],
    whenNotToUse: [
      'Ứng dụng chỉ dùng mô hình ML phân loại truyền thống (tabular/vision) không nhận prompt ngôn ngữ tự nhiên.',
      'Hệ thống tĩnh hoàn toàn không kết nối dữ liệu ngoài và không có quyền thực thi tool.',
      'Thay thế hoàn toàn cho kiểm thử bảo mật hạ tầng web truyền thống (vẫn cần cả hai song song).'
    ],
    misconceptions: [
      {
        myth: 'Viết system prompt thật chặt chẽ ("Không bao giờ tiết lộ bí mật") là đủ chống Prompt Injection.',
        reality:
          'System prompt chỉ là văn bản gợi ý xác suất, không phải ranh giới bảo mật cứng; kẻ tấn công luôn có thể dùng kỹ thuật đóng vai hoặc tiêm gián tiếp để vượt qua.'
      },
      {
        myth: 'Chỉ cần lọc các từ khóa xấu như "ignore previous instructions" ở đầu vào.',
        reality:
          'Ngôn ngữ tự nhiên vô cùng đa dạng (mã hóa Base64, tiếng nước ngoài, ẩn dụ), bộ lọc từ khóa rất dễ bị qua mặt.'
      },
      {
        myth: 'Dùng mô hình AI lớn hơn, thông minh hơn thì sẽ tự động an toàn hơn.',
        reality:
          'Mô hình càng thông minh càng có khả năng thực thi các chuỗi hành động phức tạp khi bị thao túng nếu thiếu kiểm soát quyền hạn ở tầng hệ thống.'
      }
    ]
  },

  'ai-security:data-privacy-pii-leakage': {
    mentalModel: {
      summary:
        'Rò rỉ dữ liệu và thông tin định danh cá nhân (PII) trong hệ thống AI xảy ra ở cả hai chiều: đầu vào khi người dùng hoặc hệ thống đẩy dữ liệu nhạy cảm lên API mô hình bên thứ ba, và đầu ra khi mô hình ghi nhớ (memorize) hoặc trích xuất nhầm dữ liệu từ kho tri thức nội bộ. Khác với cơ sở dữ liệu truyền thống nơi quyền truy cập được kiểm soát theo từng dòng, LLM tổng hợp thông tin thành vector và trọng số, khiến việc xóa hoặc cô lập dữ liệu sau khi đã nạp trở nên cực kỳ khó khăn. Bảo vệ quyền riêng tư đòi hỏi phải làm sạch (redaction) ngay tại biên trước khi dữ liệu chạm tới mô hình và kiểm soát chặt chẽ chính sách lưu giữ dữ liệu (Zero Data Retention).',
      analogyTitle: 'Máy xay sinh tố và bảng thông báo công cộng',
      analogy:
        'Đưa dữ liệu PII vào mô hình AI giống như bỏ nguyên liệu vào máy xay sinh tố: một khi đã trộn vào trọng số, bạn không thể nhặt riêng từng hạt muối ra được nữa. Nếu không gọt vỏ và lọc bỏ hạt độc (PII) trước khi xay, thành phẩm phục vụ cho người khác rất dễ lẫn mùi vị bí mật của khách hàng trước.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phát hiện và che giấu PII tại biên (Edge Redaction)',
        detail:
          'Sử dụng các công cụ như Microsoft Presidio hoặc regex/NER chuyên dụng để quét và thay thế tên, số điện thoại, CCCD, thẻ tín dụng bằng token giả (ví dụ `<PERSON_1>`) trước khi gửi prompt tới LLM.'
      },
      {
        step: 2,
        title: 'Ký thỏa thuận Không lưu giữ dữ liệu (Zero Data Retention)',
        detail:
          'Cấu hình các endpoint API thương mại (Enterprise tier) với chế độ tắt ghi log và cam kết không dùng dữ liệu prompt/completion để huấn luyện lại mô hình.'
      },
      {
        step: 3,
        title: 'Cô lập dữ liệu theo người thuê (Tenant Isolation)',
        detail:
          'Trong hệ thống đa người dùng, đảm bảo bộ nhớ đệm (cache), lịch sử hội thoại và ngữ cảnh phiên làm việc được gắn chặt với `tenant_id` và `user_id` để tránh rò rỉ chéo.'
      },
      {
        step: 4,
        title: 'Kiểm soát đầu ra (Output DLP)',
        detail:
          'Quét phản hồi của LLM trước khi trả về trình duyệt để chặn các chuỗi giống API key, mật khẩu hoặc PII vô tình bị sinh ra.'
      }
    ],
    comparison: {
      title: 'Các chiến lược bảo vệ PII khi dùng LLM',
      headers: ['Tiêu chí', 'Redaction / Masking trước API', 'Self-hosted LLM nội bộ', 'Synthetic Data (Dữ liệu giả)'],
      rows: [
        [
          'Mức độ an toàn PII',
          'Cao nếu bộ lọc NER chính xác',
          'Rất cao (dữ liệu không rời mạng nội bộ)',
          'Tuyệt đối cho môi trường dev/test'
        ],
        [
          'Chi phí hạ tầng',
          'Thấp (chỉ thêm bước xử lý nhẹ)',
          'Rất cao (GPU, vận hành MLOps)',
          'Trung bình (tốn công tạo tập dữ liệu)'
        ],
        [
          'Ảnh hưởng chất lượng AI',
          'Có thể giảm nhẹ nếu che mất ngữ cảnh',
          'Phụ thuộc sức mạnh mô hình mã nguồn mở',
          'Không ảnh hưởng production'
        ]
      ]
    },
    whenToUse: [
      'Xây dựng ứng dụng AI xử lý hồ sơ y tế (HIPAA), tài chính (PCI-DSS) hoặc dữ liệu khách hàng EU (GDPR).',
      'Tích hợp API LLM đám mây bên thứ ba nhưng vẫn phải tuân thủ chính sách bảo mật doanh nghiệp.',
      'Cần chia sẻ log hội thoại cho đội ngũ kỹ thuật để gỡ lỗi (debugging) mà không lộ thông tin người dùng.'
    ],
    whenNotToUse: [
      'Che giấu quá mức làm mất hoàn toàn ý nghĩa câu hỏi (ví dụ che tên thuốc trong app tư vấn dược).',
      'Dữ liệu công khai hoàn toàn (tài liệu hướng dẫn sản phẩm, bài báo công khai) không chứa thông tin nhạy cảm.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần xóa tên khách hàng là dữ liệu đã ẩn danh hoàn toàn.',
        reality:
          'Sự kết hợp của ngày sinh, mã bưu chính và chức danh vẫn đủ để tái định danh (re-identify) một cá nhân cụ thể.'
      },
      {
        myth: 'Dùng chế độ ẩn danh trên web chatbot là dữ liệu không bị lưu.',
        reality:
          'Nhiều nhà cung cấp vẫn lưu trữ tạm thời tối đa 30 ngày để kiểm duyệt lạm dụng trừ khi bạn dùng gói Enterprise có điều khoản Zero Data Retention.'
      },
      {
        myth: 'LLM không bao giờ nhớ được dữ liệu trong prompt của người khác.',
        reality:
          'Nếu dữ liệu đó được đưa vào tập fine-tuning hoặc lưu nhầm vào shared semantic cache, người dùng khác hoàn toàn có thể truy xuất được.'
      }
    ]
  },

  'ai-security:agentic-sandboxing-guardrails': {
    mentalModel: {
      summary:
        'Khi AI Agent chuyển từ việc chỉ trả lời văn bản sang tự động viết code, chạy lệnh shell và gọi API, bản thân mô hình không thể tự đảm bảo an toàn cho hành động của mình. Sandboxing tạo ra một môi trường thực thi cô lập hoàn toàn (như container không quyền root, microVM) để nếu Agent sinh ra mã độc hoặc bị tiêm lệnh, thiệt hại chỉ gói gọn trong hộp cát đó. Song song đó, Guardrails đóng vai trò như lớp kiểm soát giao thông hai chiều, kiểm tra ý định đầu vào và xác thực hành vi đầu ra trước khi bất kỳ lệnh nào được thực thi.',
      analogyTitle: 'Phòng thí nghiệm hóa chất với tủ hút và kính chắn',
      analogy:
        'Cho AI Agent tự chạy code trên máy chủ thật giống như để một thực tập sinh pha chế hóa chất ngay trên bàn làm việc của giám đốc. Sandboxing chính là việc đưa thực tập sinh vào phòng thí nghiệm cách ly có kính chống nổ (microVM), còn Guardrails là người giám sát kiểm tra công thức trước khi cho phép đổ hai chất vào nhau.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chạy mã và công cụ trong Sandbox cô lập',
        detail:
          'Sử dụng microVM (như Firecracker, Kata Containers) hoặc container hạn chế tài nguyên (không mạng ngoài, read-only rootfs, giới hạn CPU/RAM/thời gian) cho mọi tác vụ thực thi code của Agent.'
      },
      {
        step: 2,
        title: 'Áp dụng Input Guardrails',
        detail:
          'Dùng mô hình phân loại nhẹ hoặc bộ quy tắc để phát hiện nỗ lực jailbreak, chủ đề bị cấm hoặc dữ liệu độc hại trước khi chuyển tới LLM chính.'
      },
      {
        step: 3,
        title: 'Áp dụng Output & Tool-Call Guardrails',
        detail:
          'Kiểm tra danh sách trắng (allowlist) các hàm được phép gọi, xác thực tham số bằng JSON Schema, và chặn các đường dẫn file hoặc URL nội bộ (chống SSRF).'
      },
      {
        step: 4,
        title: 'Giới hạn vòng lặp và ngân sách (Circuit Breakers)',
        detail:
          'Đặt giới hạn số bước suy luận tối đa (max steps), số lượng token và chi phí API cho mỗi phiên để ngăn Agent rơi vào vòng lặp vô tận gây từ chối dịch vụ (DoS) hoặc cháy ví.'
      }
    ],
    comparison: {
      title: 'So sánh các mức độ cô lập (Sandboxing) cho AI Agent',
      headers: ['Tiêu chí', 'Process / Subprocess thường', 'Docker Container chuẩn', 'MicroVM (Firecracker / gVisor)'],
      rows: [
        [
          'Mức độ cô lập nhân (Kernel)',
          'Không có (dùng chung toàn bộ OS)',
          'Trung bình (dùng chung Linux Kernel)',
          'Rất cao (Kernel riêng hoặc giả lập)'
        ],
        [
          'Rủi ro thoát ly (Escape)',
          'Rất cao',
          'Trung bình nếu cấu hình sai quyền',
          'Cực thấp, chuẩn công nghiệp cho code lạ'
        ],
        [
          'Tốc độ khởi tạo',
          'Tức thì (vài ms)',
          'Nhanh (vài trăm ms)',
          'Nhanh (khoảng 100-300 ms)'
        ]
      ]
    },
    whenToUse: [
      'Agent có tính năng Code Interpreter (tự viết và chạy Python/JS để phân tích dữ liệu).',
      'Agent tự động duyệt web, tải file hoặc tương tác với hệ thống tệp tin.',
      'Hệ thống cần đảm bảo tuân thủ nghiêm ngặt về nội dung (brand safety) và giới hạn chi phí.'
    ],
    whenNotToUse: [
      'Hệ thống chỉ gọi các hàm đọc dữ liệu tĩnh đã được lập trình cứng và kiểm duyệt kỹ (không sinh code động).',
      'Đặt quá nhiều lớp Guardrail LLM nối tiếp nhau cho tác vụ cần độ trễ cực thấp (dưới 200ms) mà không tối ưu chạy song song.'
    ],
    misconceptions: [
      {
        myth: 'Chạy code của AI trong Docker container mặc định là đã an toàn tuyệt đối.',
        reality:
          'Nếu container chạy với quyền root, mount socket Docker hoặc mở mạng nội bộ, kẻ tấn công vẫn có thể leo thang đặc quyền hoặc quét mạng LAN.'
      },
      {
        myth: 'Guardrails chỉ cần kiểm tra đầu vào của người dùng là đủ.',
        reality:
          'Rủi ro lớn nhất của Agent thường đến từ đầu ra khi gọi tool hoặc dữ liệu độc hại đọc về từ internet (Indirect Injection).'
      },
      {
        myth: 'Càng nhiều Guardrails thì hệ thống càng tốt.',
        reality:
          'Guardrails quá khắt khe gây tỷ lệ báo động giả (false positive) cao, làm hỏng trải nghiệm người dùng và tăng độ trễ.'
      }
    ]
  },

  'ai-security:ai-supply-chain-rag-security': {
    mentalModel: {
      summary:
        'Bảo mật chuỗi cung ứng AI (AI Supply Chain) và hệ thống RAG tập trung vào tính toàn vẹn của mọi thành phần bên ngoài mà ứng dụng phụ thuộc: từ trọng số mô hình (model weights), thư viện mã nguồn mở, đến các tài liệu được nạp vào Vector Database. Một file mô hình định dạng Pickle bị nhiễm độc có thể thực thi mã từ xa (RCE) ngay khi vừa tải lên RAM, trong khi một tài liệu bị đầu độc trong kho RAG có thể âm thầm điều khiển câu trả lời của AI cho hàng ngàn người dùng. Ngoài ra, RAG còn đối mặt với rủi ro rò rỉ quyền truy cập nếu Vector DB không kế thừa phân quyền (ACL) từ hệ thống gốc.',
      analogyTitle: 'Bếp ăn công nghiệp và nguồn nguyên liệu',
      analogy:
        'Hệ thống RAG giống như một bếp ăn công nghiệp: mô hình AI là đầu bếp, còn Vector Database là kho thực phẩm. Nếu nhà cung cấp giao thịt hỏng (tài liệu bị đầu độc) hoặc dao kéo bị gài bẫy (file trọng số Pickle chứa mã độc), đầu bếp giỏi đến đâu cũng sẽ nấu ra món ăn gây ngộ độc cho thực khách.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kiểm định định dạng và nguồn gốc mô hình',
        detail:
          'Ưu tiên sử dụng định dạng `safetensors` thay vì `.pt` / `.pkl` (Pickle) để loại bỏ nguy cơ thực thi mã tùy ý khi load mô hình. Kiểm tra chữ ký số và hash SHA-256 từ các nguồn uy tín.'
      },
      {
        step: 2,
        title: 'Áp dụng phân quyền ở mức tài liệu (Document-Level ACL) trong RAG',
        detail:
          'Lưu trữ metadata phân quyền (`allowed_roles`, `department_id`) cùng với mỗi vector chunk. Mọi truy vấn tìm kiếm tương đồng (similarity search) bắt buộc phải lọc theo quyền của người dùng hiện tại trước khi đưa vào context của LLM.'
      },
      {
        step: 3,
        title: 'Kiểm tra và làm sạch dữ liệu nạp vào (Ingestion Sanitization)',
        detail:
          'Quét các tài liệu đầu vào để phát hiện văn bản ẩn (chữ trắng trên nền trắng, metadata độc hại) nhằm ngăn chặn Indirect Prompt Injection nằm vùng trong kho tri thức.'
      },
      {
        step: 4,
        title: 'Quản lý danh mục vật tư AI (AI-BOM)',
        detail:
          'Theo dõi phiên bản của mọi mô hình, bộ dữ liệu và thư viện AI đang dùng để kịp thời vá lỗi khi có công bố lỗ hổng (CVE).'
      }
    ],
    comparison: {
      title: 'So sánh định dạng lưu trữ mô hình và bảo mật RAG',
      headers: ['Tiêu chí', 'Định dạng Pickle (.pt/.bin)', 'Định dạng Safetensors', 'RAG có lọc ACL'],
      rows: [
        [
          'Nguy cơ RCE khi load',
          'Rất cao (chạy code Python tùy ý)',
          'Không có (chỉ chứa tensor thuần)',
          'Không áp dụng (tầng dữ liệu)'
        ],
        [
          'Kiểm soát truy cập dữ liệu',
          'Không áp dụng',
          'Không áp dụng',
          'Chặt chẽ theo từng user/role'
        ],
        [
          'Khuyến nghị sử dụng',
          'Tránh dùng từ nguồn không tin cậy',
          'Bắt buộc ưu tiên mặc định',
          'Bắt buộc cho dữ liệu doanh nghiệp'
        ]
      ]
    },
    whenToUse: [
      'Tải mô hình mã nguồn mở từ Hugging Face hoặc bên thứ ba về tự triển khai (self-host).',
      'Xây dựng hệ thống hỏi đáp nội bộ (Enterprise RAG) nơi nhân viên các phòng ban có quyền xem tài liệu khác nhau.',
      'Cho phép người dùng tải lên tài liệu (PDF, Word) để hệ thống lập chỉ mục và trả lời.'
    ],
    whenNotToUse: [
      'Chỉ gọi API mô hình đóng của nhà cung cấp lớn (OpenAI, Anthropic) mà không tự tải file trọng số.',
      'Kho tri thức RAG chỉ chứa tài liệu công khai hoàn toàn cho mọi đối tượng người dùng.'
    ],
    misconceptions: [
      {
        myth: 'Vector Database chỉ lưu các con số (embeddings) nên không thể bị lộ dữ liệu gốc.',
        reality:
          'Các thuật toán đảo ngược embedding (embedding inversion) có thể khôi phục lại phần lớn nội dung văn bản gốc, chưa kể metadata thường lưu kèm nguyên văn đoạn text.'
      },
      {
        myth: 'Tải mô hình nhiều lượt tải trên Hugging Face là chắc chắn an toàn.',
        reality:
          'Kẻ tấn công có thể tạo các repo giả mạo tên gần giống (typosquatting) hoặc chiếm tài khoản cũ để chèn mã độc vào file Pickle.'
      },
      {
        myth: 'Cứ nhắc LLM trong system prompt là "chỉ trả lời dữ liệu của phòng ban X" thì sẽ bảo mật.',
        reality:
          'Nếu Vector DB vẫn trả về tài liệu của phòng ban Y vào trong context, người dùng có thể dùng Prompt Injection để ép LLM đọc ra toàn bộ.'
      }
    ]
  },

  'ai-security:securing-ai-generated-code': {
    mentalModel: {
      summary:
        'Mã nguồn do AI sinh ra (Copilot, Cursor, Claude) thường được tối ưu để "chạy được ngay" dựa trên các mẫu phổ biến trên internet, đồng nghĩa với việc nó cũng sao chép lại các lỗ hổng bảo mật kinh điển như SQL Injection, hardcode secret, hoặc dùng thư viện lỗi thời. Nguy hiểm hơn, AI có thể bị "ảo giác gói phần mềm" (Package Hallucination)—bịa ra tên một thư viện không tồn tại, tạo cơ hội cho kẻ tấn công đăng ký đúng tên gói đó chứa mã độc lên npm/PyPI (Slopsquatting). Do đó, mọi dòng code AI viết ra phải được đối xử như code của một lập trình viên mới vào nghề chưa qua kiểm duyệt: bắt buộc phải qua quét tự động và review kỹ lưỡng.',
      analogyTitle: 'Bản vẽ kiến trúc từ trợ lý học việc',
      analogy:
        'Dùng AI viết code giống như thuê một trợ lý vẽ bản thiết kế nhà rất nhanh dựa trên hàng triệu mẫu trên mạng. Trợ lý có thể vẽ phòng khách rất đẹp nhưng lại quên khóa cửa sổ hoặc ghi nhầm tên một loại xi măng không có thật ngoài thị trường. Kỹ sư trưởng (bạn) và hệ thống kiểm định (SAST/SCA) phải kiểm tra kỹ trước khi cho thợ thi công.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Xác minh mọi thư viện mới (Chống Slopsquatting)',
        detail:
          'Trước khi chạy `npm install` hay `pip install` một gói do AI gợi ý, kiểm tra xem gói đó có thực sự tồn tại, có nhiều lượt tải và người bảo trì uy tín hay không.'
      },
      {
        step: 2,
        title: 'Chạy SAST và Secret Scanning tự động trong CI/CD',
        detail:
          'Tích hợp các công cụ phân tích tĩnh (như Semgrep, SonarQube, CodeQL) và quét bí mật (Gitleaks, TruffleHog) ngay tại bước Pull Request để bắt lỗi bảo mật trước khi merge.'
      },
      {
        step: 3,
        title: 'Kiểm tra cấu hình mặc định không an toàn',
        detail:
          'AI thường sinh code tắt kiểm tra SSL (`verify=False`), mở CORS toàn bộ (`*`), hoặc dùng thuật toán băm yếu (`MD5`/`SHA1`). Cần rà soát và siết chặt các cấu hình này.'
      },
      {
        step: 4,
        title: 'Giới hạn ngữ cảnh chia sẻ với công cụ AI',
        detail:
          'Cấu hình `.cursorignore` hoặc chính sách IDE để không gửi file `.env`, khóa riêng tư (private key) hay mã nguồn độc quyền lên máy chủ gợi ý code.'
      }
    ],
    comparison: {
      title: 'Các lỗ hổng phổ biến trong code AI sinh ra và công cụ phát hiện',
      headers: ['Tiêu chí', 'SAST (Semgrep / CodeQL)', 'SCA (Snyk / Trivy)', 'Secret Scanning (Gitleaks)'],
      rows: [
        [
          'Đối tượng phát hiện',
          'Lỗi logic bảo mật (SQLi, XSS, SSRF)',
          'Thư viện lỗi thời, CVE, gói giả mạo',
          'API key, mật khẩu bị hardcode'
        ],
        [
          'Thời điểm chạy tốt nhất',
          'IDE & Pull Request (CI)',
          'Khi sửa package.json / requirements.txt',
          'Pre-commit hook & CI'
        ],
        [
          'Khả năng tự động hóa',
          'Rất cao, có thể chặn merge',
          'Rất cao',
          'Tuyệt đối nên chặn ngay từ local'
        ]
      ]
    },
    whenToUse: [
      'Bất kỳ dự án nào sử dụng trợ lý lập trình AI (Copilot, Cursor, Windsurf) trong quy trình phát triển.',
      'Khi AI tạo nhanh các endpoint API, truy vấn cơ sở dữ liệu, xử lý xác thực hoặc cấu hình hạ tầng (Terraform, Docker).'
    ],
    whenNotToUse: [
      'Không có trường hợp ngoại lệ: mọi mã nguồn đưa vào production đều cần được kiểm tra, bất kể do người hay AI viết.',
      'Tránh tự động merge PR do AI tạo chỉ dựa trên kết quả pass unit test mà bỏ qua SAST/Dependency Review.'
    ],
    misconceptions: [
      {
        myth: 'AI viết code chạy đúng unit test là code đó đã an toàn.',
        reality:
          'Unit test thường chỉ kiểm tra luồng nghiệp vụ đúng (happy path), hiếm khi phát hiện được lỗ hổng bảo mật hay backdoor tiềm ẩn.'
      },
      {
        myth: 'Các mô hình lập trình mới nhất không bao giờ sinh ra lỗ hổng bảo mật.',
        reality:
          'Mô hình học từ mã nguồn công khai chứa đầy lỗ hổng cũ, nên chúng vẫn tái tạo lại các mẫu code kém an toàn nếu không được nhắc nhở rõ ràng.'
      },
      {
        myth: 'Chỉ cần bảo AI "hãy viết code bảo mật" trong prompt là đủ.',
        reality:
          'Câu nhắc này giúp cải thiện phần nào nhưng không thể thay thế các công cụ kiểm tra tĩnh (SAST) và quy trình review của con người.'
      }
    ]
  },

  'ai-security:appsec-oauth-rbac-idor': {
    mentalModel: {
      summary:
        'Dù ứng dụng có tích hợp AI tiên tiến đến đâu, phần lớn các vụ rò rỉ dữ liệu nghiêm trọng vẫn bắt nguồn từ lỗi bảo mật ứng dụng kinh điển (AppSec): xác thực yếu (OAuth), phân quyền lỏng lẻo (RBAC) và truy cập trực tiếp đối tượng không kiểm tra (IDOR). Trong hệ thống AI, điều này xảy ra khi API `/api/chat/{session_id}` cho phép người dùng A đổi `session_id` thành của người dùng B để đọc trộm lịch sử hội thoại, hoặc khi Agent được cấp token OAuth quá rộng vượt quá quyền của người dùng đang gọi nó.',
      analogyTitle: 'Thẻ từ khách sạn và số phòng',
      analogy:
        'OAuth giống như lễ tân kiểm tra CMND và cấp cho bạn chiếc thẻ từ. RBAC là việc thẻ của khách chỉ mở được thang máy lên tầng phòng ở, không mở được phòng kỹ thuật. Còn chống IDOR là việc ổ khóa cửa phòng 302 chỉ mở khi thẻ từ ghi đúng số phòng 302, chứ không phải cứ cầm thẻ hợp lệ là mở được mọi phòng khác trên cùng tầng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Triển khai OAuth 2.0 + PKCE và kiểm tra Scope chặt chẽ',
        detail:
          'Sử dụng luồng Authorization Code với PKCE cho ứng dụng web/mobile. Khi Agent gọi API thay mặt người dùng, chỉ cấp `scope` tối thiểu và xác thực chữ ký JWT ở mọi microservice.'
      },
      {
        step: 2,
        title: 'Thiết kế RBAC/ABAC tập trung tại tầng Middleware',
        detail:
          'Tách biệt logic kiểm tra vai trò (Role) hoặc thuộc tính (Attribute) ra khỏi logic nghiệp vụ. Mặc định từ chối tất cả (Deny by Default) nếu không có quy tắc cho phép rõ ràng.'
      },
      {
        step: 3,
        title: 'Chống IDOR bằng kiểm tra quyền sở hữu (Ownership Check)',
        detail:
          'Không bao giờ chỉ truy vấn `SELECT * FROM chats WHERE id = :id`. Luôn kèm điều kiện sở hữu: `WHERE id = :id AND user_id = :current_user_id`, đồng thời ưu tiên dùng UUIDv4 thay vì ID số tự tăng.'
      },
      {
        step: 4,
        title: 'Kiểm thử phân quyền tự động (Authorization Testing)',
        detail:
          'Viết test case kiểm tra chéo giữa hai tài khoản khác nhau (User A cố đọc/sửa/xóa tài nguyên của User B) và đảm bảo hệ thống luôn trả về `403 Forbidden` hoặc `404 Not Found`.'
      }
    ],
    comparison: {
      title: 'Phân biệt Xác thực (OAuth), Phân quyền (RBAC) và Lỗ hổng IDOR',
      headers: ['Tiêu chí', 'OAuth 2.0 / OIDC', 'RBAC', 'IDOR (Broken Object Level Auth)'],
      rows: [
        [
          'Câu hỏi giải quyết',
          'Bạn là ai? Ứng dụng được phép làm gì?',
          'Vai trò của bạn được phép dùng tính năng nào?',
          'Bạn có sở hữu đúng bản ghi dữ liệu này không?'
        ],
        [
          'Vị trí kiểm tra',
          'Cổng đăng nhập & API Gateway',
          'Middleware / Route Guard',
          'Tầng Service / Truy vấn Database'
        ],
        [
          'Hậu quả nếu sai',
          'Chiếm đoạt tài khoản, lộ token',
          'User thường dùng được chức năng Admin',
          'Đọc/xóa trộm dữ liệu của user khác'
        ]
      ]
    },
    whenToUse: [
      'Xây dựng bất kỳ API backend nào có lưu trữ lịch sử chat, tài liệu cá nhân, hoặc cấu hình Agent của nhiều người dùng.',
      'Tích hợp đăng nhập bên thứ ba (Google, GitHub) hoặc kết nối Agent với các dịch vụ ngoài (Slack, Notion, Drive) qua OAuth.'
    ],
    whenNotToUse: [
      'Các endpoint hoàn toàn công khai không gắn với tài khoản hay dữ liệu riêng tư nào (ví dụ `/healthz`, trang tài liệu công khai).',
      'Tránh tự viết thuật toán mã hóa hoặc cơ chế phân quyền riêng thay cho chuẩn OAuth2/OIDC đã được kiểm chứng.'
    ],
    misconceptions: [
      {
        myth: 'Đổi ID từ số tự tăng (`1, 2, 3`) sang UUID là đã chống được IDOR.',
        reality:
          'UUID chỉ giúp khó đoán hơn chứ không sửa lỗi thiếu kiểm tra quyền; nếu UUID bị lộ qua log, URL chia sẻ hay danh sách công khai, kẻ tấn công vẫn khai thác bình thường.'
      },
      {
        myth: 'Ẩn nút bấm trên giao diện Frontend là người dùng sẽ không gọi được API của Admin.',
        reality:
          'Kẻ tấn công gọi thẳng API bằng `curl` hoặc Postman, bỏ qua hoàn toàn giao diện; mọi kiểm tra RBAC bắt buộc phải thực hiện ở Backend.'
      },
      {
        myth: 'Đã xác thực JWT hợp lệ ở API Gateway thì các service phía sau không cần kiểm tra quyền sở hữu nữa.',
        reality:
          'JWT chỉ chứng minh danh tính (Authentication); từng service sở hữu dữ liệu vẫn phải tự kiểm tra xem user đó có quyền trên đối tượng cụ thể hay không (Authorization).'
      }
    ]
  }
};
