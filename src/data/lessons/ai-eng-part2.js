export default {
  'ai-engineering:finetuning-lora-serving': {
    mentalModel: {
      summary:
        'Fine-tuning không phải là cách nhồi thêm kiến thức mới (RAG làm việc đó tốt hơn), mà là cách dạy lại model "cách ứng xử", định dạng đầu ra (output format), giọng văn hoặc kỹ năng chuyên biệt ở mức trọng số. Thay vì cập nhật toàn bộ hàng tỷ tham số (Full Fine-tuning) vốn tốn kém và dễ gây thảm họa quên kiến thức cũ (catastrophic forgetting), LoRA (Low-Rank Adaptation) đóng băng trọng số gốc và chỉ huấn luyện hai ma trận hạng thấp (A và B) ghép song song vào các lớp Attention/MLP. Khi serving, các adapter LoRA có thể được merge vào base model hoặc giữ tách biệt để phục vụ nhiều tenant (multi-LoRA serving) trên cùng một GPU cluster.',
      analogyTitle: 'Bác sĩ đa khoa đeo thêm kính chuyên khoa',
      analogy:
        'Base model giống như một bác sĩ đa khoa đã học xong 6 năm đại học với nền tảng kiến thức rộng lớn. Full fine-tuning giống như bắt bác sĩ đó học lại từ đầu chỉ để làm nha khoa, vừa tốn thời gian vừa dễ quên kiến thức nội khoa. LoRA giống như việc giữ nguyên bộ não đa khoa đó, nhưng gắn thêm một cặp kính lúp chuyên dụng (adapter) nhỏ gọn: khi cần khám răng thì đeo kính nha khoa, khi cần khám mắt thì đổi kính nhãn khoa trong tích tắc mà không cần nhân bản cả bác sĩ.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Chuẩn bị & Lọc dữ liệu (Data Curation)',
        detail:
          'Thu thập cặp prompt-completion chất lượng cao, loại bỏ nhiễu, cân bằng phân phối và chia tập train/val. Chất lượng dữ liệu quyết định 80% kết quả; 500–2000 mẫu sạch thường tốt hơn 50.000 mẫu rác.'
      },
      {
        step: 2,
        title: 'Đóng băng Base Model & Chèn LoRA Adapters',
        detail:
          'Giữ nguyên trọng số gốc W (ví dụ 16-bit hoặc 4-bit với QLoRA). Tại các lớp Linear mục tiêu (q_proj, v_proj, gate_proj...), thêm nhánh song song B*A với rank r nhỏ (ví dụ r=8 hoặc 16), chỉ chiếm <1% tổng số tham số.'
      },
      {
        step: 3,
        title: 'Huấn luyện SFT / DPO',
        detail:
          'Chạy Supervised Fine-Tuning (SFT) để model học format/hành vi, hoặc Direct Preference Optimization (DPO) với cặp chosen/rejected để căn chỉnh sở thích. Chỉ tính gradient và cập nhật cho các ma trận A, B.'
      },
      {
        step: 4,
        title: 'Đánh giá & Kiểm tra Regression',
        detail:
          'Đo lường trên tập eval chuyên biệt (accuracy, format compliance, latency) và chạy benchmark tổng quát để đảm bảo model không bị suy giảm khả năng suy luận cơ bản.'
      },
      {
        step: 5,
        title: 'Serving (Merge hoặc Multi-LoRA)',
        detail:
          'Nếu chỉ có 1 use-case cố định, cộng thẳng W + B*A để không tốn thêm chi phí tính toán khi inference. Nếu phục vụ nhiều khách hàng/tác vụ, dùng vLLM/SGLang với Multi-LoRA để nạp động adapter theo từng request trên cùng base model.'
      }
    ],
    comparison: {
      title: 'So sánh Prompting, RAG, LoRA và Full Fine-tuning',
      headers: ['Tiêu chí', 'Prompting / Few-shot', 'RAG', 'LoRA / QLoRA', 'Full Fine-tuning'],
      rows: [
        ['Mục đích chính', 'Điều khiển hành vi nhanh', 'Cập nhật tri thức mới, trích dẫn', 'Học style, format, domain skill', 'Thay đổi sâu kiến thức/ngôn ngữ'],
        ['Chi phí GPU & VRAM', 'Không cần train', 'Không cần train (tốn vector DB)', 'Thấp–Trung bình (1 GPU 24GB chạy QLoRA)', 'Rất cao (nhiều A100/H100)'],
        ['Rủi ro quên kiến thức cũ', 'Không', 'Không', 'Rất thấp (base model đóng băng)', 'Cao nếu dữ liệu không đa dạng'],
        ['Độ trễ khi inference', 'Tăng theo độ dài prompt', 'Tăng thêm bước retrieval', 'Bằng base model (nếu merge)', 'Bằng base model']
      ]
    },
    whenToUse: [
      'Cần ép model tuân thủ cấu trúc JSON/XML phức tạp hoặc DSL riêng mà prompting vẫn hay sai.',
      'Muốn distill năng lực của model lớn (ví dụ GPT-4/Claude) xuống model nhỏ (7B/8B) để giảm chi phí và độ trễ.',
      'Cần giọng văn, phong cách thương hiệu hoặc thuật ngữ chuyên ngành (y tế, pháp lý) nhất quán.',
      'Phục vụ nhiều khách hàng (multi-tenant) với các yêu cầu tinh chỉnh khác nhau trên cùng một hạ tầng GPU.'
    ],
    whenNotToUse: [
      'Chỉ cần model trả lời dựa trên tài liệu nội bộ thay đổi hàng ngày (hãy dùng RAG).',
      'Chưa thử tối ưu prompt, few-shot examples hoặc structured outputs.',
      'Không có tập dữ liệu đánh giá (eval set) rõ ràng để đo xem fine-tune có thực sự tốt hơn không.',
      'Cần model tự cập nhật thông tin thời gian thực (giá cổ phiếu, tồn kho).'
    ],
    misconceptions: [
      {
        myth: 'Fine-tuning giúp model học thuộc lòng toàn bộ tài liệu công ty để trả lời chính xác 100%.',
        reality:
          'Fine-tuning lưu thông tin vào trọng số một cách xấp xỉ, dễ bị ảo giác (hallucination) và không trích dẫn nguồn được. RAG mới là công cụ chuẩn cho tri thức thực tế.'
      },
      {
        myth: 'Càng nhiều dữ liệu train (hàng trăm nghìn dòng) thì LoRA càng thông minh.',
        reality:
          'Dữ liệu lặp lại, nhiễu hoặc sai nhãn sẽ làm model ngu đi. Một tập dữ liệu nhỏ, đa dạng và được kiểm duyệt kỹ luôn thắng số lượng lớn.'
      },
      {
        myth: 'Dùng LoRA luôn làm chậm tốc độ sinh token khi production.',
        reality:
          'Nếu merge trọng số LoRA vào base model trước khi deploy, tốc độ inference giống hệt base model gốc, không hề có overhead.'
      }
    ]
  },

  'ai-engineering:multimodal-voice-agents': {
    mentalModel: {
      summary:
        'Voice & Multimodal Agent chuyển đổi trải nghiệm từ "chat văn bản theo lượt" sang "hội thoại thời gian thực (real-time streaming)" với độ trễ cực thấp (mục tiêu dưới 500ms–800ms). Kiến trúc truyền thống ghép nối 3 mảnh rời: ASR (giọng nói -> chữ) -> LLM (xử lý chữ) -> TTS (chữ -> giọng nói), khiến độ trễ cộng dồn và mất sắc thái cảm xúc. Kiến trúc hiện đại sử dụng WebRTC để truyền audio hai chiều, kết hợp Voice Activity Detection (VAD) để xử lý ngắt lời (barge-in), hoặc dùng Native Speech-to-Speech model xử lý trực tiếp audio token nhằm giữ ngữ điệu và giảm độ trễ xuống mức tự nhiên như người thật.',
      analogyTitle: 'Phiên dịch viên cabin so với Phiên dịch qua thư',
      analogy:
        'Pipeline ASR-LLM-TTS truyền thống giống như việc bạn nói vào máy ghi âm, gửi bản chép tay cho người dịch, rồi người dịch gửi lại văn bản cho phát thanh viên đọc lên: mỗi khâu đợi nhau gây trễ và mất cảm xúc. Native Multimodal Voice Agent giống như phiên dịch viên cabin nghe trực tiếp và phản hồi ngay lập tức khi bạn vừa dứt câu, thậm chí biết im lặng nhường lời nếu bạn đột ngột ngắt ngang.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kết nối Transport độ trễ thấp (WebRTC / WebSocket)',
        detail:
          'Client thiết lập kết nối WebRTC (ưu tiên UDP) tới media server (như LiveKit, Daily) để truyền luồng audio/video liên tục với jitter thấp.'
      },
      {
        step: 2,
        title: 'VAD & Turn Detection (Phát hiện ngắt lời)',
        detail:
          'Mô hình VAD (như Silero VAD) kết hợp Semantic Turn Detection xác định khi nào người dùng bắt đầu nói, khi nào ngừng thật sự (không ngắt nhầm lúc ngập ngừng), và kích hoạt barge-in để dừng TTS ngay lập tức.'
      },
      {
        step: 3,
        title: 'Streaming Processing (Pipeline hoặc Native S2S)',
        detail:
          'Ở mode Pipeline, ASR stream từng đoạn chữ vào LLM, LLM stream từng token sang TTS để phát âm thanh câu đầu tiên trước khi câu sau được sinh xong. Ở mode Native S2S, model nhận audio frames và xuất audio frames trực tiếp.'
      },
      {
        step: 4,
        title: 'Async Tool Calling trong lúc hội thoại',
        detail:
          'Khi cần tra cứu DB hoặc gọi API, agent phát câu đệm tự nhiên ("Để tôi kiểm tra giúp bạn...") trong khi thực thi tool bất đồng bộ để tránh khoảng lặng chết.'
      }
    ],
    comparison: {
      title: 'So sánh Pipeline (ASR + LLM + TTS) và Native Speech-to-Speech',
      headers: ['Tiêu chí', 'Pipeline (ASR -> LLM -> TTS)', 'Native Speech-to-Speech (S2S)'],
      rows: [
        ['Độ trễ (Time-to-First-Audio)', '700ms – 1500ms (cộng dồn 3 chặng)', '250ms – 500ms (end-to-end)'],
        ['Nhận diện cảm xúc & ngữ điệu', 'Mất thông tin vì qua trung gian text', 'Giữ nguyên ngữ điệu, tiếng cười, ngập ngừng'],
        ['Khả năng kiểm soát & Guardrails', 'Dễ kiểm soát text, chèn RAG/filter dễ dàng', 'Khó kiểm duyệt hơn vì output là audio trực tiếp'],
        ['Chi phí vận hành', 'Rẻ hơn, linh hoạt chọn từng vendor', 'Đắt hơn, phụ thuộc model multimodal lớn']
      ]
    },
    whenToUse: [
      'Tổng đài chăm sóc khách hàng tự động, đặt lịch hẹn hoặc tư vấn bán hàng qua điện thoại.',
      'Trợ lý rảnh tay (hands-free) trên ô tô, thiết bị IoT, hoặc hỗ trợ kỹ thuật viên ngoài hiện trường.',
      'Ứng dụng luyện nói ngoại ngữ, phỏng vấn giả lập cần phản hồi tự nhiên và đánh giá phát âm.',
      'Agent kết hợp camera/chia sẻ màn hình để hướng dẫn người dùng thao tác trực tiếp.'
    ],
    whenNotToUse: [
      'Tác vụ cần đọc/soát xét khối lượng lớn văn bản, bảng biểu hoặc code (giao diện text hiệu quả hơn nhiều).',
      'Môi trường ồn ào cực độ mà người dùng không thể nói hoặc nghe rõ.',
      'Bài toán yêu cầu độ chính xác tuyệt đối về mặt pháp lý/y tế trên từng câu chữ mà không có cơ chế xác nhận lại bằng văn bản.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng WebSocket là đủ nhanh cho mọi ứng dụng voice.',
        reality:
          'WebSocket chạy trên TCP nên dễ bị head-of-line blocking khi mạng chập chờn; WebRTC (UDP) mới là chuẩn công nghiệp cho real-time voice.'
      },
      {
        myth: 'Độ trễ chỉ phụ thuộc vào tốc độ của LLM.',
        reality:
          'Turn detection (chờ người dùng im lặng bao lâu mới tính là nói xong) và TTS buffering thường chiếm tới 40–50% tổng độ trễ cảm nhận.'
      },
      {
        myth: 'Native Speech-to-Speech sẽ thay thế hoàn toàn Pipeline ASR-LLM-TTS.',
        reality:
          'Pipeline vẫn thắng thế ở các hệ thống doanh nghiệp cần audit log text chính xác, RAG phức tạp, chi phí thấp và kiểm soát phát ngôn chặt chẽ.'
      }
    ]
  },

  'ai-engineering:durable-long-running-agents': {
    mentalModel: {
      summary:
        'Các agent chạy dài (long-running agents) kéo dài hàng giờ, hàng ngày hoặc hàng tuần (như nghiên cứu thị trường, xử lý quy trình phê duyệt, bảo trì code) không thể sống trong một HTTP request hay vòng lặp `while` đơn giản trong RAM. Nếu server restart hoặc API timeout, toàn bộ tiến trình sẽ mất sạch. Durable Execution (như Temporal, Inngest, LangGraph Checkpointer) giải quyết bằng cách lưu trạng thái (checkpoint) sau mỗi bước vào database bền vững, biến các lời gọi LLM và tool thành các "step" có tính idempotent, cho phép tạm dừng (sleep/wait for human) mà không tốn tài nguyên compute và tự động phục hồi đúng chỗ bị ngắt.',
      analogyTitle: 'Chơi game có điểm Save Checkpoint',
      analogy:
        'Vòng lặp agent thông thường giống như chơi game không có nút Save: mất điện ở màn cuối là phải chơi lại từ đầu. Durable Agent giống như hệ thống auto-save sau mỗi con trùm: nếu server sập hay cần đợi người chơi đi ngủ (Human-in-the-loop), hệ thống lưu toàn bộ túi đồ và vị trí xuống ổ cứng, hôm sau bật lên chơi tiếp đúng tại giây phút đó mà không phải đánh lại các màn trước.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân rã Workflow thành các Step nguyên tử',
        detail:
          'Mỗi lần gọi LLM hoặc thực thi Tool được bọc trong một Step có ID duy nhất. Kết quả của Step được ghi nhận vào Event History / Checkpoint Store.'
      },
      {
        step: 2,
        title: 'Replay & Idempotency khi phục hồi',
        detail:
          'Nếu worker bị crash và khởi động lại, engine đọc lại Event History: các step đã hoàn thành sẽ trả về kết quả đã lưu ngay lập tức (không gọi lại LLM tốn tiền), chỉ chạy tiếp từ step chưa xong.'
      },
      {
        step: 3,
        title: 'Suspend & Human-in-the-Loop (HITL)',
        detail:
          'Khi cần người dùng duyệt chi phí hoặc chờ webhook bên thứ 3, workflow phát tín hiệu tạm dừng, giải phóng hoàn toàn RAM/CPU và chỉ thức dậy khi nhận được sự kiện resume.'
      },
      {
        step: 4,
        title: 'Retry Policy & Dead-Letter Queue',
        detail:
          'Cấu hình exponential backoff cho các lỗi tạm thời (rate limit 429, mạng chập chờn) ở mức từng step, đồng thời đẩy các tác vụ lỗi vĩnh viễn vào hàng đợi xử lý riêng.'
      }
    ],
    comparison: {
      title: 'So sánh In-Memory Loop, Cron Job và Durable Execution',
      headers: ['Tiêu chí', 'In-Memory `while` Loop', 'Queue + Cron thủ công', 'Durable Execution (Temporal / LangGraph)'],
      rows: [
        ['Khả năng chịu lỗi (Crash recovery)', 'Mất toàn bộ trạng thái', 'Phải tự code state machine phức tạp', 'Tự động replay đúng điểm dừng'],
        ['Chờ phản hồi người dùng (HITL)', 'Giữ kết nối/RAM gây lãng phí', 'Khó đồng bộ state giữa các lần chạy', 'Ngủ đông không tốn tài nguyên, thức dậy qua webhook'],
        ['Chi phí gọi lại LLM khi lỗi', 'Chạy lại từ đầu, tốn tiền gấp bội', 'Tốn công tự cache từng bước', 'Tự động cache kết quả step đã xong'],
        ['Độ phức tạp triển khai', 'Rất thấp', 'Trung bình–Cao (dễ bug race condition)', 'Trung bình (cần học mô hình deterministic)']
      ]
    },
    whenToUse: [
      'Quy trình nghiệp vụ kéo dài nhiều giờ/ngày cần đợi con người phê duyệt (duyệt hợp đồng, hoàn tiền).',
      'Agent thực hiện hàng chục bước gọi tool/LLM liên tiếp mà chi phí chạy lại từ đầu rất đắt.',
      'Hệ thống cần khả năng quan sát (observability) từng bước chạy, tua lại (time-travel debugging) để sửa lỗi.',
      'Tác vụ chạy nền (background jobs) cần đảm bảo hoàn thành (at-least-once / effectively-once).'
    ],
    whenNotToUse: [
      'Chatbot hỏi đáp đồng bộ cần phản hồi ngay trong 1–3 giây.',
      'Tác vụ đơn giản chỉ gồm 1–2 lần gọi LLM không có side-effect phức tạp.',
      'Ứng dụng prototype nhanh chưa cần đến độ tin cậy cấp production.'
    ],
    misconceptions: [
      {
        myth: 'Chỉ cần dùng Redis hoặc Message Queue (như BullMQ) là đã có Durable Agent.',
        reality:
          'Queue chỉ đảm bảo việc gửi/nhận job, không tự động quản lý trạng thái trung gian (state checkpointing) và replay logic bên trong một agent đa bước.'
      },
      {
        myth: 'Durable Execution làm agent chạy chậm đi đáng kể.',
        reality:
          'Chi phí ghi checkpoint chỉ mất vài mili-giây, hoàn toàn không đáng kể so với thời gian chờ LLM suy luận (hàng giây).'
      },
      {
        myth: 'Có thể viết code tùy ý (như `Math.random()`, `Date.now()`) ở mọi nơi trong workflow.',
        reality:
          'Phần điều phối (orchestrator) của durable engine đòi hỏi tính tất định (deterministic) để replay chính xác; mọi tác vụ không tất định phải được bọc vào bên trong Step/Activity.'
      }
    ]
  },

  'ai-engineering:agent-memory-graphrag': {
    mentalModel: {
      summary:
        'RAG truyền thống (Vector Search) chỉ tìm kiếm dựa trên sự tương đồng ngữ nghĩa cục bộ (top-k chunks), nên thường thất bại khi gặp câu hỏi tổng hợp toàn cục ("Chủ đề chính xuyên suốt 100 tài liệu là gì?") hoặc suy luận bắc cầu nhiều bước (multi-hop). Để giải quyết, Agent Memory kết hợp 3 tầng trí nhớ (Working, Episodic, Semantic) và GraphRAG tổ chức tri thức dưới dạng Đồ thị Tri thức (Knowledge Graph: Thực thể - Quan hệ - Cộng đồng). Nhờ đó, agent vừa tra cứu chi tiết chính xác, vừa lần theo các mối liên kết để suy luận sâu và ghi nhớ ngữ cảnh dài hạn qua nhiều phiên làm việc.',
      analogyTitle: 'Tìm từ khóa trong sách so với Bản đồ tư duy của thám tử',
      analogy:
        'Vector RAG giống như việc bạn dùng Ctrl+F để tìm các đoạn văn có từ khóa gần giống câu hỏi nhất: rất nhanh nếu câu trả lời nằm gọn trong 1 trang, nhưng bó tay nếu manh mối nằm rải rác ở 5 chương khác nhau. GraphRAG giống như tấm bảng ghim nối dây đỏ của thám tử: nó nối Công ty A -> Giám đốc B -> Dự án C, giúp agent nhìn ra bức tranh toàn cảnh và lần theo dấu vết qua nhiều bước trung gian.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tầng trí nhớ Agent (Memory Hierarchy)',
        detail:
          'Working Memory giữ context hiện tại; Episodic Memory lưu lịch sử các phiên tương tác/hành động đã qua; Semantic Memory lưu sự thật và sở thích người dùng đã được đúc kết.'
      },
      {
        step: 2,
        title: 'Trích xuất Thực thể & Quan hệ (Graph Indexing)',
        detail:
          'Dùng LLM quét qua tài liệu để trích xuất các Node (Người, Tổ chức, Khái niệm) và Edge (Quan hệ giữa chúng), sau đó gom cụm thành các Community và tạo bản tóm tắt cho từng cụm.'
      },
      {
        step: 3,
        title: 'Hybrid Retrieval (Vector + Graph Traversal)',
        detail:
          'Khi có câu hỏi, hệ thống vừa tìm kiếm vector lấy đoạn văn liên quan, vừa duyệt đồ thị (1-hop, 2-hop) hoặc đọc tóm tắt cộng đồng (Global Search) để tổng hợp ngữ cảnh đầy đủ.'
      },
      {
        step: 4,
        title: 'Memory Consolidation & Decay',
        detail:
          'Định kỳ chạy tiến trình nền để gộp các ký ức trùng lặp, giải quyết mâu thuẫn (ví dụ người dùng đổi địa chỉ) và làm mờ dần thông tin cũ không còn giá trị.'
      }
    ],
    comparison: {
      title: 'So sánh Vector RAG, GraphRAG và Long-Context Window',
      headers: ['Tiêu chí', 'Vector RAG', 'GraphRAG', 'Long-Context (1M+ tokens)'],
      rows: [
        ['Câu hỏi tổng hợp toàn cục', 'Kém (chỉ thấy top-k mảnh rời)', 'Rất tốt (nhờ Community Summaries)', 'Tốt nhưng rất đắt và chậm'],
        ['Suy luận đa bước (Multi-hop)', 'Yếu nếu thiếu từ khóa cầu nối', 'Xuất sắc (duyệt theo cạnh đồ thị)', 'Tốt nếu thông tin không bị "lost in the middle"'],
        ['Chi phí Indexing', 'Rất rẻ (chỉ cần embedding)', 'Cao (tốn LLM trích xuất thực thể)', 'Không cần index'],
        ['Độ trễ & Chi phí mỗi query', 'Thấp', 'Trung bình', 'Rất cao (trừ khi có Prompt Caching)']
      ]
    },
    whenToUse: [
      'Hệ thống hỏi đáp trên kho tài liệu lớn, liên kết chằng chịt (pháp lý, y sinh, điều tra gian lận, kiến trúc hệ thống).',
      'Trợ lý cá nhân hóa dài hạn cần nhớ sở thích, thói quen và lịch sử làm việc của từng người dùng qua nhiều tháng.',
      'Bài toán yêu cầu trả lời các câu hỏi tổng quan cấp độ toàn bộ tập dữ liệu (global sensemaking).'
    ],
    whenNotToUse: [
      'Kho tài liệu nhỏ (< 50 trang) có thể nhét thẳng vào Context Window kèm Prompt Caching.',
      'Dữ liệu là các bài viết độc lập, không có nhiều mối quan hệ chéo phức tạp (Vector RAG + Reranker là đủ).',
      'Ngân sách hạn hẹp không đủ chi phí LLM để chạy quá trình xây dựng đồ thị khi dữ liệu thay đổi liên tục.'
    ],
    misconceptions: [
      {
        myth: 'GraphRAG sẽ thay thế hoàn toàn Vector RAG.',
        reality:
          'Thực tế hiệu quả nhất là Hybrid: dùng Vector Search để định vị nhanh điểm xuất phát, sau đó dùng Graph để mở rộng ngữ cảnh liên quan.'
      },
      {
        myth: 'Cứ lưu toàn bộ lịch sử chat vào Vector DB là có trí nhớ dài hạn cho Agent.',
        reality:
          'Lưu thô lịch sử chat sẽ tạo ra nhiễu và thông tin mâu thuẫn; trí nhớ tốt cần quá trình trích xuất sự thật (fact extraction) và cập nhật/ghi đè.'
      },
      {
        myth: 'Context window 1M–2M token làm cho RAG và Memory trở nên lỗi thời.',
        reality:
          'Nhồi hàng triệu token cho mọi câu hỏi rất tốn kém, chậm và vẫn bị suy giảm độ chính xác; Memory/RAG giúp lọc đúng thông tin cần thiết với chi phí tối ưu.'
      }
    ]
  },

  'ai-engineering:reasoning-models-prompt-caching': {
    mentalModel: {
      summary:
        'Thế hệ Reasoning Models (như o1/o3, Claude Extended Thinking, DeepSeek-R1) chuyển dịch mô hình tính toán từ "Scale lúc huấn luyện" sang "Test-time Compute": model tự sinh ra chuỗi suy nghĩ nội bộ (hidden/visible Chain-of-Thought) để kiểm chứng giả thuyết và sửa sai trước khi trả lời. Song song đó, Prompt Caching giúp tái sử dụng trạng thái KV Cache của phần tiền tố (system prompt, tài liệu dài, few-shot) giữa các lần gọi, giảm tới 50–90% chi phí input token và giảm mạnh Time-to-First-Token (TTFT). Kết hợp đúng hai kỹ thuật này giúp giải quyết bài toán khó mà vẫn kiểm soát được ngân sách.',
      analogyTitle: 'Nháp kỹ trước khi viết & Để sẵn tài liệu trên bàn',
      analogy:
        'Reasoning Model giống như thí sinh thi toán dành 5 phút viết nháp, thử sai và kiểm tra lại đáp án trước khi ghi kết quả vào bài thi, thay vì buột miệng trả lời ngay. Prompt Caching giống như việc bạn để sẵn cuốn từ điển dày 500 trang mở sẵn trên bàn (KV Cache đã tính trước): mỗi lần hỏi câu mới, bạn chỉ cần đọc câu hỏi chứ không phải đọc lại cả cuốn từ điển từ trang đầu tiên.'
    },
    howItWorks: [
      {
        step: 1,
        title: 'Sắp xếp Prompt theo cấu trúc Static-First (cho Caching)',
        detail:
          'Đặt toàn bộ nội dung ít thay đổi (System Prompt, Tool definitions, Tài liệu tham khảo) lên đầu prompt, và đẩy phần thay đổi (User query, Timestamp) xuống cuối cùng để tối đa hóa tỷ lệ cache hit.'
      },
      {
        step: 2,
        title: 'Kích hoạt KV Cache Reuse trên API/Engine',
        detail:
          'Các provider (Anthropic, OpenAI, Gemini) hoặc engine (vLLM/SGLang Automatic Prefix Caching) đối chiếu prefix token; nếu khớp, bỏ qua bước tính toán prefill và nạp thẳng KV Cache.'
      },
      {
        step: 3,
        title: 'Phân bổ Reasoning Budget (Test-time Compute)',
        detail:
          'Với tác vụ khó, cấp ngân sách `reasoning_effort` / `thinking_budget` cao để model tự phản biện, thử nhiều hướng đi trong khối `<think>`.'
      },
      {
        step: 4,
        title: 'Định tuyến thông minh (Model Routing)',
        detail:
          'Dùng model nhanh/rẻ cho các tác vụ phân loại, tóm tắt đơn giản; chỉ điều hướng các bài toán lập trình phức tạp, toán học, lập kế hoạch sang Reasoning Model.'
      }
    ],
    comparison: {
      title: 'So sánh Standard LLM, Reasoning Model và Prompt Caching',
      headers: ['Tiêu chí', 'Standard LLM', 'Reasoning Model', 'Standard/Reasoning + Prompt Caching'],
      rows: [
        ['Độ trễ phản hồi (TTFT)', 'Nhanh (vài trăm ms)', 'Chậm (vài giây đến vài phút do nghĩ)', 'Giảm mạnh thời gian prefill cho context dài'],
        ['Khả năng giải bài toán khó', 'Dễ sai ở bước suy luận dài', 'Rất cao (tự kiểm tra và sửa sai)', 'Giữ nguyên năng lực suy luận'],
        ['Chi phí Token', 'Tính theo input + output', 'Đắt hơn do tính cả thinking tokens', 'Giảm 50%–90% chi phí phần input lặp lại'],
        ['Cách viết Prompt hiệu quả', 'Cần hướng dẫn từng bước (CoT)', 'Chỉ cần nêu mục tiêu & ràng buộc rõ ràng', 'Phải giữ prefix bất biến tuyệt đối']
      ]
    },
    whenToUse: [
      'Dùng Reasoning Models cho: debug lỗi khó, thiết kế kiến trúc, sinh thuật toán, lập kế hoạch đa bước, phân tích tài chính/pháp lý phức tạp.',
      'Dùng Prompt Caching cho: agent chạy nhiều vòng lặp tool-calling, chat với tài liệu dài, hệ thống có system prompt và danh sách tool lớn.',
      'Kết hợp cả hai khi xây dựng Coding Agent hoặc Deep Research Agent.'
    ],
    whenNotToUse: [
      'Không dùng Reasoning Models cho: phân loại văn bản đơn giản, trích xuất thực thể cơ bản, chatbot giao tiếp nhanh (gây chậm và lãng phí tiền).',
      'Prompt Caching không có tác dụng nếu bạn chèn biến động (như `current_time` hoặc `request_id`) ngay ở dòng đầu tiên của System Prompt.',
      'Prompt quá ngắn (dưới ngưỡng tối thiểu của provider, thường là 1024 tokens) sẽ không kích hoạt được cache.'
    ],
    misconceptions: [
      {
        myth: 'Phải viết prompt "Hãy suy nghĩ từng bước (Think step by step)" cho Reasoning Models thì mới thông minh.',
        reality:
          'Reasoning Models đã được train bằng RL để tự suy nghĩ; việc ép buộc format CoT thủ công đôi khi còn làm giảm hiệu năng của chúng.'
      },
      {
        myth: 'Prompt Caching lưu lại câu trả lời cuối cùng của LLM (Semantic Cache).',
        reality:
          'Prompt Caching lưu trạng thái tính toán nội bộ (KV Cache) của phần đầu prompt để tăng tốc và giảm giá xử lý đầu vào, model vẫn sinh câu trả lời mới ở phần đầu ra.'
      },
      {
        myth: 'Luôn dùng Reasoning Model cho mọi tác vụ trong hệ thống là tốt nhất.',
        reality:
          'Dùng Reasoning Model cho việc đơn giản giống như dùng xe tăng đi mua rau: vừa chậm trải nghiệm người dùng vừa đội chi phí lên nhiều lần.'
      }
    ]
  }
};
