export default {
  slug: 'multimodal-voice-agents',
  order: 9,
  title: 'Multimodal & Realtime Voice Agents',
  emoji: '🎙️',
  description: 'Thiết kế AI Agent đa phương thức (Vision + Voice) với độ trễ siêu thấp: VLM token budgets, kiến trúc STT→LLM→TTS vs Speech-to-Speech, VAD Barge-in và WebRTC.',
  project: 'Tổng đài viên AI hỗ trợ khách hàng qua giọng nói realtime (độ trễ < 500ms) và đọc ảnh chụp hóa đơn/lỗi màn hình.',
  problems: [
    { icon: '🐢', title: 'Độ trễ hội thoại > 2 giây', desc: 'Chờ user nói xong hết câu -> STT -> đợi LLM sinh hết đoạn -> TTS mới phát âm thanh khiến cuộc gọi gượng gạo.' },
    { icon: '🗣️', title: 'Không ngắt lời (No Barge-in)', desc: 'Bot vẫn nói thao thao bất tuyệt dù khách hàng đã lên tiếng ngắt lời để sửa thông tin.' },
    { icon: '🖼️', title: 'Ảnh độ phân giải cao đốt sạch Token Budget', desc: 'Gửi ảnh 4K nguyên bản vào VLM tốn hàng nghìn vision tokens cho mỗi lượt chat, làm tăng latency và chi phí.' },
  ],
  diagram: `flowchart LR
  Mic["🎙️ Mic Audio"] --> VAD["VAD (Silero)"]
  VAD -->|"Speech Start (Barge-in)"| Cancel["Cancel TTS & Flush"]
  VAD -->|"Audio Stream"| STT["Streaming STT"]
  STT -->|"Partial/Final Text"| LLM["Streaming LLM"]
  LLM -->|"Sentence Chunk"| TTS["Streaming TTS"]
  TTS -->|"WebRTC Audio"| Speaker["🔊 Speaker"]`,
  concepts: [
    {
      name: 'VLM Vision Token Budgets',
      icon: '🖼️',
      explain: 'Vision-Language Models chia ảnh thành các tile/patch (ví dụ 512x512 px = ~170 tokens). Gửi ảnh quá lớn làm bùng nổ input tokens; gửi ảnh quá nhỏ làm mờ chữ trong hóa đơn/UI.',
      tip: 'Resize ảnh theo tác vụ: `detail: "low"` (~85 tokens) cho phân loại/mô tả chung; `detail: "high"` hoặc crop vùng quan trọng cho OCR/đọc bảng.',
      example: '// Ảnh 1024x1024 high-detail: 1 base (85) + 4 tiles (4 * 170) = 765 tokens',
    },
    {
      name: 'STT→LLM→TTS Pipeline vs Speech-to-Speech',
      icon: '🔄',
      explain: 'Pipeline truyền thống (STT -> LLM -> TTS) dễ kiểm soát, debug, gắn RAG/Guardrails và rẻ hơn, nhưng cộng dồn độ trễ 3 chặng. Native Speech-to-Speech (như Realtime API) hiểu trực tiếp ngữ điệu/cảm xúc và phản hồi ~300ms nhưng đắt hơn và khó kiểm duyệt text trung gian.',
      tip: 'Dùng Streaming STT + Sentence-level TTS streaming để đạt ~500-700ms mà vẫn giữ toàn bộ sức mạnh RAG/Tools của text LLM.',
      example: '// Cascaded Streaming: STT(150ms) + LLM TTFT(200ms) + TTS TTFB(150ms) ≈ 500ms',
    },
    {
      name: 'VAD & Barge-in (Ngắt lời tự nhiên)',
      icon: '✋',
      explain: 'Voice Activity Detection (như Silero VAD) chạy liên tục trên audio stream để phát hiện khi nào user bắt đầu nói và kết thúc lượt nói (endpointing). Khi user nói lúc bot đang phát âm thanh, hệ thống phải kích hoạt Barge-in: dừng TTS ngay lập tức, xóa audio buffer đang chờ phát và hủy generation hiện tại.',
      tip: 'Cân chỉnh `silenceThresholdMs` (~400-600ms) để không ngắt nhầm khi user chỉ đang ngập ngừng lấy hơi.',
      example: 'onVadSpeechStart(() => { tts.abort(); audioQueue.clear(); llm.cancel(); });',
    },
    {
      name: 'WebRTC vs WebSockets cho Voice Streaming',
      icon: '📡',
      explain: 'WebSockets chạy trên TCP nên dễ bị Head-of-Line (HoL) blocking khi mạng chập chờn (1 gói tin mất làm trễ toàn bộ audio sau đó). WebRTC dùng UDP/SRTP với jitter buffer và thích ứng băng thông (Opus codec), là chuẩn vàng cho client-to-server realtime voice.',
      tip: 'Dùng WebRTC từ browser/mobile tới Media Server (LiveKit, Daily), và WebSockets/gRPC từ Media Server tới STT/LLM/TTS backend.',
      example: '// Client <--(WebRTC/UDP)--> Edge Media Server <--(WS/gRPC)--> AI Pipeline',
    },
    {
      name: 'Sentence-level TTS Chunking',
      icon: '✂️',
      explain: 'Không đợi LLM sinh xong cả câu trả lời dài mới gọi TTS. Ngay khi LLM stream đủ 1 cụm câu hoàn chỉnh (kết thúc bằng dấu `.`, `?`, `!`), đẩy ngay sang TTS để phát âm thanh song song trong lúc LLM tiếp tục sinh câu sau.',
      tip: 'Tránh cắt theo từng từ đơn lẻ vì TTS mất ngữ điệu; cắt theo ranh giới câu hoặc mệnh đề.',
      example: '// LLM stream: "Chào bạn." -> [TTS ngay] | "Tôi có thể giúp..." -> [TTS tiếp]',
    },
  ],
  demos: [
    {
      title: 'Vision Token Budget Calculator',
      description: 'Tính số vision tokens tiêu thụ dựa trên kích thước ảnh và chế độ detail.',
      code: `function estimateVisionTokens(width, height, detail = 'high') {
  if (detail === 'low') return 85;
  const tilesX = Math.ceil(width / 512);
  const tilesY = Math.ceil(height / 512);
  return 85 + tilesX * tilesY * 170;
}

console.log('Thumbnail (low):', estimateVisionTokens(1920, 1080, 'low'));
console.log('Invoice 1024x1024 (high):', estimateVisionTokens(1024, 1024, 'high'));
console.log('4K Screenshot (high):', estimateVisionTokens(3840, 2160, 'high'));`,
    },
    {
      title: 'Sentence Chunker cho Streaming TTS',
      description: 'Tách token stream từ LLM thành từng câu hoàn chỉnh để đẩy sang TTS giảm độ trễ.',
      code: `function streamToSentences(tokens) {
  let buffer = '';
  const sentences = [];
  for (const tok of tokens) {
    buffer += tok;
    const match = buffer.match(/^(.*?[.!?])\\s*(.*)$/s);
    if (match) {
      sentences.push(match[1].trim());
      buffer = match[2];
    }
  }
  if (buffer.trim()) sentences.push(buffer.trim());
  return sentences;
}

const llmStream = ['Chào ', 'bạn. ', 'Đơn hàng ', 'của bạn ', 'đang giao! ', 'Vui lòng ', 'chờ nhé.'];
console.log('TTS Queue:', streamToSentences(llmStream));`,
    },
  ],
  caseStudy: {
    title: 'Tối ưu tổng đài AI Voice Agent bị phàn nàn "nói chậm và hay nói đè"',
    scenario: 'Một hệ thống Voice CSKH dùng WebSocket gửi audio từ trình duyệt, đợi user im lặng 1.5s mới gọi STT, đợi LLM sinh hết 4 câu mới gọi TTS. Độ trễ trung bình 3.2 giây và không hỗ trợ ngắt lời.',
    questions: [
      'Những điểm nghẽn nào gây ra độ trễ 3.2 giây?',
      'Cần thay đổi kiến trúc gì để đạt độ trễ < 600ms và hỗ trợ Barge-in?',
    ],
    analysis: 'Điểm nghẽn: (1) Endpointing 1.5s quá dài, (2) Không stream giữa STT -> LLM -> TTS, (3) WebSocket qua TCP dễ HoL blocking. Giải pháp: Chuyển client-server sang WebRTC (LiveKit/Daily), dùng Silero VAD với ngưỡng ~500ms + Barge-in hook để abort TTS/LLM khi user nói, và stream LLM theo từng câu sang Streaming TTS.',
  },
  quiz: [
    {
      question: 'Tại sao WebRTC được ưu tiên hơn WebSockets cho kết nối audio từ trình duyệt người dùng đến Voice Agent?',
      options: [
        'Vì WebRTC không cần internet',
        'Vì WebRTC chạy trên UDP/SRTP, tránh Head-of-Line blocking và có jitter buffer tối ưu cho realtime audio',
        'Vì WebRTC tự động chuyển giọng nói thành văn bản',
        'Vì WebSockets không truyền được dữ liệu nhị phân',
      ],
      correct: 1,
      explain: 'TCP (WebSockets) bị nghẽn toàn bộ luồng khi mất gói tin; UDP (WebRTC) chấp nhận mất gói nhỏ để giữ độ trễ thấp nhất.',
    },
    {
      question: 'Cơ chế Barge-in trong Voice Agent hoạt động như thế nào?',
      options: [
        'Tăng âm lượng của bot lên để át tiếng người dùng',
        'VAD phát hiện người dùng bắt đầu nói -> lập tức dừng phát TTS, xóa audio buffer và hủy LLM generation hiện tại',
        'Ngắt cuộc gọi ngay lập tức',
        'Ghi âm lại và trả lời vào ngày hôm sau',
      ],
      correct: 1,
      explain: 'Barge-in giúp hội thoại tự nhiên như người thật bằng cách dừng bot ngay khi người dùng ngắt lời.',
    },
    {
      question: 'Kỹ thuật nào giúp giảm Time-To-First-Audio trong pipeline STT -> LLM -> TTS?',
      options: [
        'Đợi LLM sinh xong toàn bộ đoạn văn rồi mới gọi TTS',
        'Stream token từ LLM và đẩy từng câu hoàn chỉnh sang Streaming TTS ngay lập tức',
        'Tăng kích thước audio buffer lên 10 giây',
        'Dùng model LLM lớn nhất có thể',
      ],
      correct: 1,
      explain: 'Sentence-level TTS streaming cho phép phát câu đầu tiên trong lúc LLM vẫn đang sinh các câu tiếp theo.',
    },
    {
      question: 'Khi gửi ảnh chụp hóa đơn cần đọc số liệu chi tiết vào VLM, nên cấu hình thế nào?',
      options: [
        'Dùng `detail: "low"` để tiết kiệm token tối đa dù bị mờ chữ',
        'Crop vùng chứa hóa đơn và dùng `detail: "high"` để giữ rõ chữ số mà không lãng phí token cho nền thừa',
        'Chuyển ảnh thành file MP3',
        'Gửi ảnh 8K nguyên bản không cần resize',
      ],
      correct: 1,
      explain: 'Crop đúng vùng thông tin + `detail: "high"` cân bằng tốt nhất giữa độ chính xác OCR/VLM và chi phí token.',
    },
  ],
};
