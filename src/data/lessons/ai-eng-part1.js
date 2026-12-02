export default {
  'ai-engineering:llm-context-engineering': {
    mentalModel: {
      summary:
        'Context Engineering là nghệ thuật và kỹ thuật thiết kế toàn bộ thông tin đưa vào context window của LLM tại thời điểm inference để tối đa hóa độ chính xác và tính nhất quán. Khác với prompt engineering truyền thống chỉ tập trung vào câu chữ của một lượt hỏi, context engineering quản lý hệ thống động gồm system instructions, memory, lịch sử hội thoại, kết quả retrieval (RAG), và định nghĩa tools. Vì attention mechanism của Transformer bị suy giảm hiệu năng khi context quá dài hoặc nhiễu ("lost in the middle"), mục tiêu cốt lõi là đạt tỷ lệ tín hiệu trên nhiễu (signal-to-noise ratio) cao nhất trong giới hạn token budget.',
      analogyTitle: 'Bàn mổ của bác sĩ phẫu thuật',
      analogy:
        'Hãy tưởng tượng một bác sĩ phẫu thuật giỏi (LLM) đang đứng trước bàn mổ (context window). Nếu bạn đổ cả tủ sách y khoa và hồ sơ bệnh án 10 năm lên bàn, bác sĩ sẽ mất thời gian tìm kiếm và dễ bỏ sót chi tiết quan trọng. Thay vào đó, điều phối viên (context engineering) chỉ đặt đúng dụng cụ cần thiết, bản tóm tắt bệnh án liên quan và kết quả xét nghiệm mới nhất ngay trong tầm tay để bác sĩ ra quyết định chính xác nhất.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tầng và cấu trúc hóa ngữ cảnh (Context Tiering)',
        detail:
          'Tách context thành các vùng rõ ràng: System Prompt bất biến (đặt ở đầu để tận dụng KV-cache prefix caching), dữ liệu động từ RAG/tools, và lịch sử hội thoại gần nhất.'
      },
      {
        step: 2,
        title: 'Lọc và nén thông tin (Filtering & Compression)',
        detail:
          'Loại bỏ các đoạn text dư thừa, tóm tắt lịch sử hội thoại cũ (rolling summary), và chỉ giữ lại các chunk có điểm relevance cao sau bước reranking.'
      },
      {
        step: 3,
        title: 'Định dạng thân thiện với LLM (Structured Formatting)',
        detail:
          'Sử dụng XML tags (như <context>, <rules>) hoặc Markdown rõ ràng để phân tách ranh giới giữa chỉ thị hệ thống và dữ liệu người dùng, giảm nguy cơ prompt injection và nhầm lẫn vai trò.'
      },
      {
        step: 4,
        title: 'Quản lý Token Budget và Vị trí (Placement)',
        detail:
          'Đặt thông tin quan trọng nhất ở đầu và cuối prompt để tránh hiệu ứng "lost in the middle", đồng thời cắt tỉa động (dynamic truncation) khi tổng token tiệm cận giới hạn mô hình.'
      }
    ],
    comparison: {
      title: 'So sánh Prompt Engineering và Context Engineering',
      headers: ['Tiêu chí', 'Prompt Engineering', 'Context Engineering'],
      rows: [
        [
          'Phạm vi tác động',
          'Tối ưu câu chữ, ví dụ (few-shot) cho một lời gọi LLM đơn lẻ',
          'Thiết kế toàn bộ pipeline cung cấp state, memory, RAG và tools theo thời gian thực'
        ],
        [
          'Tính chất dữ liệu',
          'Tĩnh, thường được viết cứng trong code hoặc template',
          'Động, thay đổi theo từng user, từng phiên làm việc và từng bước của agent'
        ],
        [
          'Thách thức chính',
          'Diễn đạt mơ hồ, thiếu cấu trúc output',
          'Context rot, tràn token budget, nhiễu thông tin và độ trễ KV-cache'
        ],
        [
          'Thước đo thành công',
          'Chất lượng câu trả lời trên một tập test cố định',
          'Độ chính xác end-to-end, chi phí token/request và tỷ lệ cache hit'
        ]
      ]
    },
    whenToUse: [
      'Xây dựng AI Agent hoặc chatbot nhiều lượt cần nhớ trạng thái dài hạn và gọi nhiều công cụ.',
      'Hệ thống RAG phức tạp kết hợp dữ liệu từ nhiều nguồn (DB, tài liệu, API) vào cùng một cửa sổ ngữ cảnh.',
      'Ứng dụng production cần tối ưu chi phí thông qua prompt caching và kiểm soát chặt chẽ token budget.',
      'Khi model trả lời sai dù đã có đủ dữ liệu do thông tin bị chôn vùi trong ngữ cảnh quá dài.'
    ],
    whenNotToUse: [
      'Các tác vụ phân loại, trích xuất đơn giản chỉ cần một câu prompt ngắn và không có lịch sử hội thoại.',
      'Giai đoạn prototype nhanh ban đầu khi chưa có dữ liệu thực tế để đo lường nhiễu ngữ cảnh.',
      'Bài toán có thể giải quyết triệt để bằng fine-tuning một model nhỏ trên input cố định.'
    ],
    misconceptions: [
      {
        myth: 'Context window 1M-2M tokens nghĩa là có thể nhét toàn bộ codebase hay tài liệu vào prompt mà không cần lọc.',
        reality:
          'Độ chính xác suy luận vẫn giảm khi context quá dài và nhiễu, đồng thời chi phí và độ trễ (TTFT) tăng tuyến tính hoặc bậc hai.'
      },
      {
        myth: 'Chỉ cần viết System Prompt thật hay một lần là đủ cho mọi tình huống.',
        reality:
          'Phần lớn lỗi trong production đến từ dữ liệu động (RAG chunks lỗi thời, lịch sử chat xung đột, tool output quá dài) chứ không phải system prompt.'
      },
      {
        myth: 'Đưa càng nhiều few-shot examples vào context thì model càng thông minh.',
        reality:
          'Quá nhiều ví dụ không sát ngữ cảnh sẽ chiếm dụng token budget và có thể làm model bị bias theo định dạng ví dụ thay vì suy luận đúng.'
      }
    ]
  },

  'ai-engineering:ai-agents-mcp': {
    mentalModel: {
      summary:
        'AI Agent là một hệ thống phần mềm sử dụng LLM làm bộ não điều phối (reasoning loop) để tự động lập kế hoạch, gọi công cụ (tools), quan sát kết quả và lặp lại cho đến khi hoàn thành mục tiêu. Model Context Protocol (MCP) là chuẩn giao thức mở (dựa trên JSON-RPC) giúp chuẩn hóa cách các AI application (Host/Client) kết nối với nguồn dữ liệu và công cụ bên ngoài (MCP Server). Nhờ MCP, lập trình viên không cần viết code tích hợp riêng lẻ cho từng cặp Model-Tool mà chỉ cần xây dựng một MCP Server dùng chung cho mọi agent.',
      analogyTitle: 'Cổng USB-C cho hệ sinh thái AI',
      analogy:
        'Trước khi có USB-C, mỗi thiết bị điện tử cần một loại dây sạc và cổng kết nối riêng. AI Agent giống như chiếc laptop cần kết nối với ổ cứng, màn hình và máy in (database, GitHub, Slack). MCP đóng vai trò như chuẩn USB-C: chỉ cần thiết bị hỗ trợ chuẩn này (MCP Server), mọi laptop (AI Agent) đều có thể cắm vào và sử dụng ngay lập tức.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Khởi tạo và Khám phá năng lực (Discovery)',
        detail:
          'MCP Client trong ứng dụng AI kết nối tới MCP Server (qua stdio hoặc Streamable HTTP/SSE) để lấy danh sách Tools, Resources và Prompts mà server cung cấp.'
      },
      {
        step: 2,
        title: 'Lập luận và Chọn công cụ (Reasoning & Tool Selection)',
        detail:
          'Agent đưa mô tả các tools (JSON Schema) vào context của LLM. Dựa trên yêu cầu người dùng, LLM quyết định trả lời trực tiếp hoặc phát sinh một tool_call với tham số cụ thể.'
      },
      {
        step: 3,
        title: 'Thực thi qua MCP Server (Execution)',
        detail:
          'Host application chuyển yêu cầu tool_call tới MCP Server tương ứng. Server thực thi tác vụ (truy vấn DB, đọc file, gọi API) trong môi trường cô lập và trả kết quả về.'
      },
      {
        step: 4,
        title: 'Quan sát và Lặp lại (Observe & Loop)',
        detail:
          'Kết quả từ tool được đưa ngược vào context của LLM. Agent đánh giá xem đã đủ thông tin để trả lời người dùng chưa, hoặc cần gọi tiếp tool khác.'
      }
    ],
    comparison: {
      title: 'So sánh Custom Function Calling và MCP (Model Context Protocol)',
      headers: ['Tiêu chí', 'Custom Function Calling', 'MCP (Model Context Protocol)'],
      rows: [
        [
          'Khả năng tái sử dụng',
          'Gắn chặt vào codebase của từng ứng dụng hoặc framework cụ thể',
          'Viết một MCP Server dùng chung cho Claude, Cursor, IDE và mọi agent hỗ trợ MCP'
        ],
        [
          'Phạm vi chuẩn hóa',
          'Chỉ chuẩn hóa schema của hàm (tools)',
          'Chuẩn hóa cả Tools (hành động), Resources (dữ liệu đọc) và Prompts (mẫu lệnh)'
        ],
        [
          'Bảo mật & Phân quyền',
          'Tự thiết kế cơ chế auth, sandbox và approval cho từng tích hợp',
          'Tách biệt tiến trình server, hỗ trợ chuẩn OAuth/token và kiểm soát quyền ở tầng Host'
        ],
        [
          'Độ phức tạp ban đầu',
          'Thấp cho 1-2 hàm đơn giản',
          'Trung bình (cần dựng server/transport), nhưng tiết kiệm lớn khi mở rộng'
        ]
      ]
    },
    whenToUse: [
      'Xây dựng hệ thống cần kết nối với nhiều công cụ bên ngoài (GitHub, Postgres, Slack, Jira) và muốn tái sử dụng giữa nhiều client.',
      'Tách biệt ranh giới bảo mật giữa môi trường chạy LLM và nơi chứa credentials/dữ liệu nội bộ.',
      'Tạo bộ công cụ nội bộ cho đội ngũ kỹ sư sử dụng trực tiếp trong các AI IDE hoặc chat client.'
    ],
    whenNotToUse: [
      'Workflow tuyến tính cố định (deterministic pipeline) không cần LLM tự quyết định bước tiếp theo.',
      'Ứng dụng siêu nhỏ chỉ có 1-2 API call nội bộ, việc dựng thêm tầng MCP sẽ gây dư thừa (over-engineering).',
      'Tác vụ đòi hỏi độ trễ cực thấp (real-time voice) nơi vòng lặp agent nhiều bước gây chậm trễ.'
    ],
    misconceptions: [
      {
        myth: 'MCP là một framework để xây dựng AI Agent thay thế LangGraph hay CrewAI.',
        reality:
          'MCP là giao thức kết nối (transport & schema protocol), không phải agent orchestration framework; bạn vẫn dùng agent loop để điều phối.'
      },
      {
        myth: 'Càng gắn nhiều MCP tools vào agent thì agent càng làm được nhiều việc.',
        reality:
          'Đưa quá nhiều tool definitions vào context sẽ làm phình token, tăng nhầm lẫn khi chọn tool và giảm độ chính xác.'
      },
      {
        myth: 'Agent tự động hoàn toàn không cần sự can thiệp của con người.',
        reality:
          'Trong production, các hành động ghi/xóa dữ liệu hoặc gửi thông tin ra ngoài luôn cần cơ chế Human-in-the-Loop (xác nhận trước khi chạy).'
      }
    ]
  },

  'ai-engineering:ai-evals-observability': {
    mentalModel: {
      summary:
        'Khác với phần mềm truyền thống có đầu ra tất định (deterministic), ứng dụng AI mang tính xác suất (probabilistic) nên không thể chỉ dựa vào unit test truyền thống. AI Evals (Evaluations) là quy trình đo lường định lượng chất lượng đầu ra của hệ thống AI trên một tập dữ liệu đại diện, còn Observability là khả năng theo dõi toàn bộ trace, token, độ trễ và hành vi thực tế trong production. Kết hợp cả hai tạo thành vòng lặp cải tiến liên tục: log từ production trở thành test case cho evals, ngăn chặn regression mỗi khi đổi prompt hoặc đổi model.',
      analogyTitle: 'Hộp đen máy bay và Bài kiểm tra sát hạch',
      analogy:
        'Observability giống như hộp đen ghi lại toàn bộ thông số chuyến bay (từng bước agent suy nghĩ, gọi tool nào, tốn bao nhiêu nhiên liệu) để khi có sự cố ta biết chính xác lỗi ở đâu. Còn Evals giống như bài thi sát hạch định kỳ trên mô hình giả lập: trước khi thay động cơ mới (nâng cấp model/sửa prompt), phi công phải vượt qua mọi tình huống thời tiết đã từng gặp để đảm bảo không bị tụt hạng.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Thu thập Trace & Telemetry (Observability)',
        detail:
          'Gắn instrumentation (như OpenTelemetry) để ghi lại toàn bộ span của một request: input, context RAG lấy được, các bước tool call, output, latency và chi phí.'
      },
      {
        step: 2,
        title: 'Xây dựng Golden Dataset',
        detail:
          'Tổng hợp tập dữ liệu kiểm thử gồm các ca chuẩn, ca biên (edge cases) và đặc biệt là các lỗi thực tế trích xuất từ production traces.'
      },
      {
        step: 3,
        title: 'Chấm điểm đa tầng (Multi-tier Scoring)',
        detail:
          'Kết hợp Code-based graders (kiểm tra JSON schema, regex, độ dài) với LLM-as-a-Judge (dùng model mạnh chấm độ trung thực, tính hữu ích theo rubric) và Human review.'
      },
      {
        step: 4,
        title: 'Tích hợp CI/CD & Giám sát Online',
        detail:
          'Chạy evals tự động trước mỗi lần merge code/prompt, đồng thời chạy online evals trên một tỷ lệ traffic thực để phát hiện drift sớm.'
      }
    ],
    comparison: {
      title: 'So sánh các phương pháp chấm điểm trong AI Evals',
      headers: ['Tiêu chí', 'Deterministic (Code-based)', 'LLM-as-a-Judge', 'Human Evaluation'],
      rows: [
        [
          'Tốc độ & Chi phí',
          'Cực nhanh, chi phí gần như bằng 0',
          'Trung bình, tốn chi phí API cho model chấm điểm',
          'Rất chậm, chi phí nhân sự cao'
        ],
        [
          'Loại tiêu chí phù hợp',
          'Định dạng JSON, từ khóa bắt buộc, độ dài, citation hợp lệ',
          'Độ trôi chảy, tính trung thực (faithfulness), tuân thủ giọng văn',
          'Đánh giá sắc thái tinh tế, độ hài lòng thực tế, tạo chuẩn vàng'
        ],
        [
          'Độ nhất quán',
          '100% nhất quán',
          'Khá cao nếu có rubric rõ ràng, nhưng vẫn có sai số/bias',
          'Phụ thuộc vào người chấm, cần quy chuẩn chéo'
        ]
      ]
    },
    whenToUse: [
      'Trước khi nâng cấp phiên bản model, thay đổi system prompt hoặc chỉnh sửa thuật toán chunking/retrieval trong RAG.',
      'Khi hệ thống đã chạy production và cần biết chính xác tỷ lệ hallucination hoặc nguyên nhân gây chậm.',
      'Cần thuyết phục các bên liên quan về độ tin cậy của tính năng AI bằng số liệu cụ thể.'
    ],
    whenNotToUse: [
      'Giai đoạn khám phá ý tưởng (vibe-checking) trong 1-2 ngày đầu khi chưa định hình được yêu cầu đầu ra.',
      'Tác vụ thuần túy deterministic có thể kiểm tra hoàn toàn bằng unit test thông thường.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng các benchmark công khai (như MMLU, HumanEval) để chọn model là đủ.',
        reality:
          'Benchmark công khai không phản ánh dữ liệu và domain đặc thù của bạn; bạn bắt buộc phải có eval dataset riêng.'
      },
      {
        myth: 'LLM-as-a-Judge luôn chính xác và không cần kiểm tra lại.',
        reality:
          'Model chấm điểm có thể bị bias (thích câu trả lời dài, thích văn phong của chính nó) nên cần được hiệu chỉnh (calibrate) với đánh giá của con người.'
      },
      {
        myth: 'Observability chỉ cần log lại câu hỏi và câu trả lời cuối cùng.',
        reality:
          'Nếu không log intermediate steps (chunks RAG trả về, kết quả tool call, token từng bước), bạn không thể biết lỗi do retrieval hay do LLM suy luận.'
      }
    ]
  },

  'ai-engineering:model-routing-cost-latency': {
    mentalModel: {
      summary:
        'Model Routing là kỹ thuật điều phối thông minh từng request tới mô hình AI phù hợp nhất thay vì dùng một mô hình lớn đắt đỏ cho mọi tác vụ. Trong thực tế, phần lớn request (như phân loại intent, tóm tắt ngắn, chào hỏi) có thể được xử lý tốt bởi các model nhỏ, rẻ và nhanh, chỉ những tác vụ suy luận phức tạp mới cần chuyển lên frontier model. Kết hợp routing với prompt caching, semantic caching và streaming giúp tối ưu đồng thời cả chi phí vận hành lẫn trải nghiệm độ trễ (TTFT và TPOT) của người dùng.',
      analogyTitle: 'Hệ thống phân luồng cấp cứu bệnh viện',
      analogy:
        'Một bệnh viện sẽ nhanh chóng quá tải và phá sản nếu mọi bệnh nhân đến khám cảm cúm đều phải gặp giáo sư đầu ngành. Thay vào đó, y tá phân luồng (Router) ở cửa sẽ đánh giá mức độ: ca nhẹ chuyển cho bác sĩ đa khoa xử lý nhanh gọn (small model), chỉ những ca phẫu thuật phức tạp mới chuyển lên chuyên gia (frontier model).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kiểm tra Cache trước khi gọi Model',
        detail:
          'Kiểm tra Semantic Cache (nếu câu hỏi tương tự đã được trả lời trước đó) và tận dụng KV-cache / Prompt Caching cho phần system prompt dài cố định.'
      },
      {
        step: 2,
        title: 'Phân loại độ phức tạp (Routing Decision)',
        detail:
          'Sử dụng bộ phân loại siêu nhẹ (heuristic rules, BERT classifier, hoặc LLM nhỏ) để đánh giá độ khó của request dựa trên intent, độ dài hoặc yêu cầu suy luận.'
      },
      {
        step: 3,
        title: 'Điều phối và Fallback (Model Execution)',
        detail:
          'Gửi request tới model mục tiêu. Nếu model chính gặp lỗi rate limit (429) hoặc timeout, hệ thống tự động fallback sang model dự phòng hoặc provider khác.'
      },
      {
        step: 4,
        title: 'Theo dõi chỉ số và Tinh chỉnh ngưỡng',
        detail:
          'Đo lường TTFT (Time to First Token), tổng latency, chi phí trên mỗi request và tỷ lệ hài lòng để điều chỉnh ngưỡng routing theo thời gian.'
      }
    ],
    comparison: {
      title: 'So sánh chiến lược sử dụng Model',
      headers: ['Tiêu chí', 'Single Frontier Model', 'Static Rule Routing', 'Dynamic / Cascading Routing'],
      rows: [
        [
          'Chi phí vận hành',
          'Rất cao, trả tiền đắt cho cả tác vụ đơn giản',
          'Thấp hơn đáng kể nhờ tách luồng theo tính năng',
          'Tối ưu nhất, tự động dùng model rẻ trước khi leo thang'
        ],
        [
          'Độ trễ (Latency)',
          'Cao, đặc biệt với các model reasoning',
          'Nhanh ở các luồng dùng model nhỏ',
          'Có thể tăng nhẹ nếu phải thử model nhỏ rồi mới fallback'
        ],
        [
          'Độ phức tạp triển khai',
          'Đơn giản nhất',
          'Trung bình, dễ bảo trì',
          'Cao, cần hệ thống đánh giá chất lượng tự động (confidence/evals)'
        ]
      ]
    },
    whenToUse: [
      'Hệ thống có lưu lượng lớn với đa dạng mức độ khó của câu hỏi (ví dụ: chatbot hỗ trợ khách hàng, trợ lý lập trình).',
      'Chi phí API đang tăng nhanh và phần lớn traffic là các tác vụ đơn giản như trích xuất, phân loại, dịch thuật.',
      'Cần đảm bảo tính sẵn sàng cao (high availability) bằng cách fallback giữa nhiều provider.'
    ],
    whenNotToUse: [
      'Sản phẩm mới ra mắt có lượng traffic thấp, ưu tiên tốc độ phát triển hơn là tối ưu vài phần trăm chi phí.',
      'Mọi request đều đòi hỏi năng lực suy luận đỉnh cao đồng đều (ví dụ: phân tích hợp đồng pháp lý phức tạp).'
    ],
    misconceptions: [
      {
        myth: 'Model nhỏ luôn cho chất lượng kém hơn model lớn ở mọi tác vụ.',
        reality:
          'Với các tác vụ hẹp như phân loại, trích xuất JSON hay tóm tắt theo mẫu, model nhỏ (hoặc được fine-tune) thường đạt độ chính xác tương đương với tốc độ nhanh gấp nhiều lần.'
      },
      {
        myth: 'Chỉ cần quan tâm đến tổng thời gian phản hồi (total latency).',
        reality:
          'Với giao diện chat, TTFT (thời gian xuất hiện chữ đầu tiên qua streaming) quyết định cảm nhận nhanh/chậm của người dùng nhiều hơn tổng thời gian.'
      },
      {
        myth: 'Semantic caching luôn an toàn cho mọi loại câu hỏi.',
        reality:
          'Không nên dùng semantic cache cho dữ liệu cá nhân hóa theo user hoặc dữ liệu biến động theo thời gian thực (giá cổ phiếu, trạng thái đơn hàng).'
      }
    ]
  },

  'ai-engineering:production-ai-architecture': {
    mentalModel: {
      summary:
        'Đưa một ứng dụng AI từ bản demo (notebook/prototype) lên production đòi hỏi một kiến trúc hệ thống bền vững xung quanh LLM, chứ không chỉ là gọi API. Kiến trúc AI production chuẩn bao gồm các lớp bảo vệ (Guardrails) ở đầu vào/đầu ra, cổng điều phối (AI Gateway) quản lý rate limit và fallback, hàng đợi xử lý bất đồng bộ cho tác vụ dài, và hệ thống giám sát liên tục. Nguyên tắc cốt lõi là xem LLM như một thành phần không đáng tin cậy (unreliable, high-latency dependency) và thiết kế các lớp phòng thủ xung quanh nó.',
      analogyTitle: 'Nhà máy điện hạt nhân và Lưới điện phân phối',
      analogy:
        'Lõi LLM giống như lò phản ứng hạt nhân: cực kỳ mạnh mẽ nhưng không thể kết nối trực tiếp vào ổ cắm gia đình. Bạn cần hệ thống làm mát, tường chắn phóng xạ (Guardrails), trạm biến áp điều áp (AI Gateway, Rate Limiter) và lưới điện dự phòng (Fallback, Queue) để đảm bảo dòng điện đến tay người dùng luôn ổn định và an toàn.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Lớp Tiếp nhận & Guardrails đầu vào',
        detail:
          'Kiểm tra xác thực, rate limit theo user, phát hiện prompt injection, và ẩn danh hóa dữ liệu nhạy cảm (PII redaction) trước khi gửi tới LLM.'
      },
      {
        step: 2,
        title: 'AI Gateway & Context Assembly',
        detail:
          'Cổng trung tâm quản lý API keys, routing model, caching, và tổng hợp dữ liệu từ RAG/Memory để tạo prompt hoàn chỉnh.'
      },
      {
        step: 3,
        title: 'Thực thi Streaming hoặc Async Queue',
        detail:
          'Trả kết quả dạng SSE/WebSocket streaming cho tác vụ tương tác nhanh, hoặc đẩy vào message queue (Redis/Kafka/Workflow) cho các agent chạy ngầm nhiều phút.'
      },
      {
        step: 4,
        title: 'Guardrails đầu ra & Observability',
        detail:
          'Kiểm tra định dạng JSON/schema, lọc nội dung độc hại hoặc thông tin bịa đặt trước khi hiển thị, đồng thời ghi log toàn bộ trace phục vụ audit.'
      }
    ],
    comparison: {
      title: 'So sánh Prototype (Demo) và Production AI Architecture',
      headers: ['Tiêu chí', 'Prototype / Demo', 'Production Architecture'],
      rows: [
        [
          'Xử lý lỗi & Giới hạn',
          'Gọi thẳng SDK của provider, lỗi 429/500 là crash',
          'Có AI Gateway, retry với exponential backoff, circuit breaker và multi-provider fallback'
        ],
        [
          'Bảo mật & Tuân thủ',
          'Gửi thẳng input người dùng lên cloud LLM',
          'Có PII masking, kiểm soát prompt injection, phân quyền dữ liệu RAG theo user (ACL)'
        ],
        [
          'Trải nghiệm & Khả năng mở rộng',
          'Chờ đồng bộ (blocking) toàn bộ câu trả lời',
          'Streaming phản hồi tức thì, tách tác vụ nặng sang background worker'
        ],
        [
          'Kiểm soát chất lượng',
          'Kiểm tra thủ công bằng mắt',
          'Automated evals trên CI/CD, online monitoring và cảnh báo drift'
        ]
      ]
    },
    whenToUse: [
      'Ứng dụng AI phục vụ người dùng thật với yêu cầu SLA về độ ổn định, bảo mật dữ liệu và kiểm soát chi phí.',
      'Hệ thống có nhiều đội ngũ hoặc nhiều tính năng AI cùng chia sẻ hạ tầng model và logging.',
      'Doanh nghiệp cần tuân thủ các tiêu chuẩn bảo mật (SOC2, GDPR) khi xử lý dữ liệu khách hàng qua LLM.'
    ],
    whenNotToUse: [
      'Script chạy nội bộ một lần (one-off script) để xử lý dữ liệu cục bộ.',
      'Giai đoạn Hackathon hoặc PoC ngắn ngày chỉ nhằm chứng minh tính khả thi của ý tưởng.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần bọc một lớp try-catch quanh API call của OpenAI/Anthropic là đủ lên production.',
        reality:
          'Production cần xử lý timeout dài, streaming ngắt quãng, rate limit theo token/phút, bảo mật dữ liệu và kiểm soát output sai định dạng.'
      },
      {
        myth: 'Dữ liệu đưa vào RAG không cần phân quyền vì LLM sẽ tự biết ai được xem gì.',
        reality:
          'LLM không có khái niệm phân quyền; hệ thống bắt buộc phải lọc tài liệu theo quyền truy cập (ACL) ở tầng Vector DB trước khi đưa vào context.'
      },
      {
        myth: 'Guardrails làm chậm hệ thống nên có thể bỏ qua.',
        reality:
          'Các guardrail nhẹ (regex, small classifier chạy song song) chỉ tốn vài chục mili-giây nhưng ngăn chặn được rủi ro rò rỉ dữ liệu và thảm họa truyền thông.'
      }
    ]
  },

  'ai-engineering:document-parsing-chunking-rag': {
    mentalModel: {
      summary:
        'Chất lượng của hệ thống RAG (Retrieval-Augmented Generation) bị giới hạn bởi chất lượng dữ liệu đầu vào: "Garbage in, garbage out". Document Parsing là bước chuyển đổi tài liệu thô phức tạp (PDF nhiều cột, bảng biểu, ảnh scan) thành văn bản có cấu trúc sạch sẽ; Chunking là nghệ thuật chia nhỏ văn bản thành các đoạn giữ trọn vẹn ngữ nghĩa. Nếu parsing làm hỏng cấu trúc bảng hoặc chunking cắt ngang một ý quan trọng, thì dù model LLM có thông minh đến đâu cũng không thể trả lời đúng.',
      analogyTitle: 'Sơ chế nguyên liệu và Đóng gói theo khẩu phần',
      analogy:
        'Nếu coi LLM là đầu bếp giỏi, thì Document Parsing giống như việc nhặt sạch rau củ và lọc xương cá (loại bỏ header/footer rác, giữ nguyên cấu trúc bảng). Chunking giống như chia nguyên liệu vào từng hộp khẩu phần vừa đủ: hộp quá nhỏ thì thiếu gia vị đi kèm (mất ngữ cảnh), hộp quá to thì đầu bếp phải lục lọi mãi mới thấy thứ cần nấu (nhiễu thông tin).'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Parsing nhận diện bố cục (Layout-aware Parsing)',
        detail:
          'Sử dụng các công cụ chuyên dụng (hoặc Vision-Language Models) để đọc PDF/HTML, giữ nguyên thứ tự đọc nhiều cột, chuyển bảng biểu thành Markdown/HTML và loại bỏ header/footer lặp lại.'
      },
      {
        step: 2,
        title: 'Chunking theo cấu trúc và ngữ nghĩa',
        detail:
          'Chia văn bản dựa trên ranh giới tự nhiên (tiêu đề chương/mục, đoạn văn) thay vì cắt cứng theo số ký tự, kết hợp một khoảng gối đầu (overlap) hợp lý.'
      },
      {
        step: 3,
        title: 'Làm giàu ngữ cảnh cho Chunk (Contextual Enrichment)',
        detail:
          'Gắn metadata (tên tài liệu, mục lục, ngày cập nhật) hoặc thêm một đoạn tóm tắt ngắn vị trí của chunk trong toàn bài (Contextual Retrieval) trước khi tạo vector embedding.'
      },
      {
        step: 4,
        title: 'Tìm kiếm lai và Xếp hạng lại (Hybrid Search & Reranking)',
        detail:
          'Kết hợp tìm kiếm từ khóa (BM25) và tìm kiếm ngữ nghĩa (Vector), sau đó dùng Cross-Encoder Reranker để chọn ra top-k đoạn chính xác nhất đưa vào LLM.'
      }
    ],
    comparison: {
      title: 'So sánh các chiến lược Chunking phổ biến',
      headers: ['Tiêu chí', 'Fixed-size Chunking', 'Recursive / Structure-aware', 'Semantic / Contextual Chunking'],
      rows: [
        [
          'Cách hoạt động',
          'Cắt đều theo số lượng token/ký tự cố định',
          'Ưu tiên cắt theo dấu xuống dòng, tiêu đề Markdown/HTML',
          'Dùng embedding hoặc LLM để phát hiện điểm chuyển ý và bổ sung ngữ cảnh'
        ],
        [
          'Bảo toàn ngữ nghĩa',
          'Kém, dễ cắt ngang câu hoặc bảng biểu',
          'Tốt, giữ được cấu trúc đoạn và mục lục',
          'Rất tốt, mỗi chunk có thể đứng độc lập và dễ hiểu'
        ],
        [
          'Chi phí & Tốc độ xử lý',
          'Cực nhanh, chi phí gần như bằng 0',
          'Nhanh, dễ triển khai',
          'Chậm hơn và tốn chi phí embedding/LLM lúc indexing'
        ]
      ]
    },
    whenToUse: [
      'Xây dựng hệ thống hỏi đáp trên kho tài liệu doanh nghiệp (PDF kỹ thuật, hợp đồng, báo cáo tài chính có nhiều bảng biểu).',
      'Khi hệ thống RAG hiện tại thường xuyên bỏ sót thông tin dù dữ liệu chắc chắn có trong tài liệu gốc.',
      'Dữ liệu có nhiều thuật ngữ chuyên ngành, mã sản phẩm hoặc tên riêng cần kết hợp Hybrid Search.'
    ],
    whenNotToUse: [
      'Tập tài liệu rất nhỏ (dưới vài chục trang) có thể đưa trực tiếp toàn bộ vào context window với prompt caching.',
      'Dữ liệu đã được chuẩn hóa sẵn thành các bản ghi ngắn gọn trong cơ sở dữ liệu quan hệ (SQL).'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng thư viện đọc text PDF cơ bản (như PyPDF) là đủ cho mọi tài liệu.',
        reality:
          'Các thư viện đọc text thuần thường làm đảo lộn thứ tự chữ ở file PDF 2 cột và phá hủy hoàn toàn cấu trúc bảng biểu.'
      },
      {
        myth: 'Vector search (embedding) luôn tốt hơn tìm kiếm từ khóa truyền thống.',
        reality:
          'Vector search kém trong việc khớp chính xác mã lỗi, mã SKU hay tên riêng; Hybrid Search (Vector + BM25) luôn cho kết quả ổn định hơn.'
      },
      {
        myth: 'Kích thước chunk càng lớn thì càng giữ được nhiều ngữ cảnh và trả lời càng hay.',
        reality:
          'Chunk quá lớn làm loãng vector embedding (khó tìm trúng ý cụ thể) và tốn nhiều token khi đưa vào prompt; kỹ thuật tách nhỏ để tìm (small-to-big) hiệu quả hơn.'
      }
    ]
  }
};
