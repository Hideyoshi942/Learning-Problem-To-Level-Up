export default {
  slug: 'ai-agents-mcp',
  order: 3,
  title: 'AI Agents & MCP',
  emoji: '🤖',
  description: 'AI Agent kết hợp LLM với khả năng lập luận (ReAct) và gọi công cụ (Tool Calling / MCP) để tự động hoàn thành tác vụ nhiều bước một cách có kiểm soát.',
  project: 'Coding & Ops Agent tự động tra cứu log, gọi API và tổng hợp báo cáo sự cố.',
  problems: [
    { icon: '♾️', title: 'Infinite Agent Loop', desc: 'Agent gọi đi gọi lại cùng một tool khi gặp lỗi, đốt sạch token và treo request mãi mãi.' },
    { icon: '🔌', title: 'Tích hợp N x M lộn xộn', desc: 'Mỗi model lại có format tool khác nhau, mỗi nguồn dữ liệu lại phải viết connector riêng.' },
    { icon: '🧨', title: 'Tool Execution nguy hiểm', desc: 'Agent tự ý chạy lệnh xóa dữ liệu hoặc gửi email hàng loạt mà không có guardrails.' },
  ],
  diagram: `flowchart LR
  U[User Goal] --> L[LLM Reason]
  L -->|Tool Call| M[MCP Client]
  M -->|JSON-RPC| S[MCP Server / Tools]
  S -->|Observation| L
  L -->|Final Answer or Max Steps| O[Response]`,
  concepts: [
    {
      name: 'ReAct Loop (Reason + Act)',
      icon: '🔄',
      explain: 'ReAct là vòng lặp cốt lõi của Agent: Thought (suy nghĩ cần làm gì) -> Action (chọn tool và tham số) -> Observation (nhận kết quả từ tool) -> lặp lại cho đến khi có Final Answer.',
      tip: 'Luôn log lại từng bước Thought/Action/Observation để dễ debug khi Agent đi sai hướng.',
      example: '// Step 1: Thought: Cần kiểm tra đơn hàng #123\n// Action: get_order({ id: "123" })\n// Observation: { status: "DELAYED" }',
    },
    {
      name: 'Function / Tool Calling',
      icon: '🛠️',
      explain: 'LLM không tự chạy code; nó chỉ sinh ra JSON mô tả tên hàm và tham số cần gọi. Runtime của ứng dụng sẽ thực thi hàm đó và trả kết quả lại cho LLM ở lượt tiếp theo.',
      tip: 'Viết description của tool và từng parameter thật rõ ràng, kèm enum và ví dụ để LLM ít gọi sai tham số.',
      example: 'const tool = { name: "get_weather", parameters: { city: "string" } };',
    },
    {
      name: 'Model Context Protocol (MCP)',
      icon: '🔌',
      explain: 'MCP là giao thức chuẩn mở (do Anthropic đề xuất) giúp kết nối LLM/Agent với các nguồn dữ liệu và công cụ bên ngoài (DB, GitHub, Slack) qua kiến trúc Client-Server thống nhất, tránh viết lại integration cho từng app.',
      tip: 'Tách các tool dùng chung thành MCP Server để tái sử dụng cho nhiều Agent và IDE khác nhau.',
      example: '// MCP Client <-> MCP Server (stdio hoặc Streamable HTTP)',
    },
    {
      name: 'Short-term vs Long-term Memory',
      icon: '💾',
      explain: 'Short-term memory là lịch sử messages trong phiên làm việc hiện tại (nằm trong context window). Long-term memory lưu trữ bền vững ngoài context (Vector DB, SQL) để nhớ sở thích người dùng hoặc kinh nghiệm qua nhiều phiên.',
      tip: 'Tóm tắt (summarize) short-term memory định kỳ thay vì giữ nguyên toàn bộ log tool output dài.',
      example: '// Short-term: session messages\n// Long-term: user_preferences table + vector store',
    },
    {
      name: 'Multi-Agent Handoffs',
      icon: '🤝',
      explain: 'Thay vì một Agent ôm đồm 50 tools, mô hình Multi-Agent chia nhỏ thành các agent chuyên biệt (Researcher, Coder, Reviewer) và truyền giao ngữ cảnh (handoff) có cấu trúc giữa chúng.',
      tip: 'Chỉ dùng Multi-Agent khi single agent với <= 10 tools không còn đủ chính xác; tránh over-engineering.',
      example: '// Triage Agent -> handoff("billing_agent", { customerId, issueSummary })',
    },
    {
      name: 'Bounded Execution & Max Steps',
      icon: '🛑',
      explain: 'Mọi Agent loop trong production bắt buộc phải có giới hạn cứng: maxSteps (ví dụ 5-10 bước), timeout tổng, và cơ chế phát hiện lặp lại (loop detection) để dừng an toàn thay vì chạy vô hạn.',
      tip: 'Khi chạm maxSteps, trả về thông báo rõ ràng kèm trạng thái đã làm được thay vì ném lỗi 500.',
      example: 'for (let step = 0; step < maxSteps; step++) { ... }',
    },
  ],
  demos: [
    {
      title: 'Bounded ReAct Loop (Vòng lặp Agent có giới hạn bước)',
      description: 'Mô phỏng Agent chạy đồng bộ với maxSteps = 4 và dừng ngay khi LLM trả về finalAnswer.',
      code: `function runBoundedAgent(goal, maxSteps = 4) {
  const tools = {
    lookupOrder: (id) => ({ id, status: 'SHIPPED', eta: '2 days' }),
  };
  const trace = [];
  let observation = null;

  for (let step = 1; step <= maxSteps; step++) {
    if (step === 1) {
      trace.push({ step, action: 'lookupOrder', input: 'ORD-99' });
      observation = tools.lookupOrder('ORD-99');
    } else {
      const answer = 'Đơn ' + observation.id + ' đang ' + observation.status + ', dự kiến ' + observation.eta;
      trace.push({ step, finalAnswer: answer });
      return { status: 'completed', steps: step, answer, trace };
    }
  }
  return { status: 'max_steps_reached', steps: maxSteps, trace };
}

console.log(runBoundedAgent('Kiểm tra đơn ORD-99', 4));`,
    },
    {
      title: 'MCP Tool Registry & Dispatcher',
      description: 'Mô phỏng MCP Client gọi tool từ registry và xử lý lỗi tool không tồn tại một cách an toàn.',
      code: `const mcpRegistry = {
  ping_service: ({ name }) => ({ service: name, healthy: true, latencyMs: 12 }),
};

function callMcpTool(name, args) {
  const fn = mcpRegistry[name];
  if (!fn) {
    return { isError: true, content: 'Unknown tool: ' + name };
  }
  return { isError: false, content: fn(args) };
}

console.log(callMcpTool('ping_service', { name: 'auth-api' }));
console.log(callMcpTool('drop_db', {}));`,
    },
  ],
  exercises: [
    {
      title: 'Sửa lỗi Infinite Agent Loop thiếu maxSteps và điều kiện dừng',
      description: 'Đoạn code dưới đây dùng while (true) và không kiểm tra done hoặc maxSteps, dẫn đến vòng lặp vô hạn. Hãy sửa lại để dừng khi state.done === true hoặc đạt maxSteps = 3.',
      buggyCode: `function runAgent(stepsData) {
  let i = 0;
  const log = [];
  while (true) {
    const step = stepsData[i % stepsData.length];
    log.push(step.action);
    i++;
  }
  return log.join(' -> ');
}
console.log(runAgent([{action:'search',done:false},{action:'summarize',done:true},{action:'extra',done:false}]));`,
      solution: `function runAgent(stepsData) {
  const maxSteps = 3;
  const log = [];
  for (let i = 0; i < Math.min(stepsData.length, maxSteps); i++) {
    const step = stepsData[i];
    log.push(step.action);
    if (step.done) break;
  }
  return log.join(' -> ');
}
console.log(runAgent([{action:'search',done:false},{action:'summarize',done:true},{action:'extra',done:false}]));`,
      expectedOutput: 'search -> summarize',
      testRun: 'runAgent([{action:"search",done:false},{action:"summarize",done:true},{action:"extra",done:false}])',
    },
  ],
  quiz: [
    {
      question: 'Trong mô hình ReAct, thứ tự các bước của một vòng lặp là gì?',
      options: [
        'Action -> Thought -> Observation',
        'Thought -> Action -> Observation',
        'Observation -> Action -> Thought',
        'Compile -> Deploy -> Observe',
      ],
      correct: 1,
      explain: 'ReAct: LLM suy nghĩ (Thought), gọi công cụ (Action), nhận kết quả (Observation) rồi lặp lại.',
    },
    {
      question: 'Model Context Protocol (MCP) giải quyết vấn đề gì?',
      options: [
        'Thay thế hoàn toàn GPU khi chạy LLM',
        'Chuẩn hóa cách kết nối LLM/Agent với các nguồn dữ liệu và tools bên ngoài',
        'Tự động nén ảnh thành text',
        'Xóa bỏ nhu cầu dùng System Prompt',
      ],
      correct: 1,
      explain: 'MCP cung cấp giao thức chuẩn Client-Server để mọi Agent có thể kết nối tới nhiều tool/data source mà không cần viết lại adapter riêng.',
    },
    {
      question: 'Tại sao mọi Agent loop trong production đều phải có maxSteps?',
      options: [
        'Để ngăn vòng lặp vô hạn đốt sạch token và gây treo hệ thống khi tool lỗi hoặc LLM bị kẹt',
        'Vì JavaScript không hỗ trợ vòng lặp while',
        'Để tăng temperature lên mức tối đa',
        'Để bỏ qua bước kiểm tra quyền',
      ],
      correct: 0,
      explain: 'Bounded execution (maxSteps, timeout) là guardrail bắt buộc để kiểm soát chi phí và độ ổn định.',
    },
    {
      question: 'Khi nào nên cân nhắc dùng Multi-Agent thay vì Single Agent?',
      options: [
        'Ngay từ ngày đầu tiên cho mọi bài toán đơn giản',
        'Khi một Agent có quá nhiều tools/nhiệm vụ phức tạp khiến độ chính xác giảm, cần tách vai trò chuyên biệt',
        'Khi muốn tăng độ trễ (latency) lên gấp đôi',
        'Khi không có dữ liệu đầu vào',
      ],
      correct: 1,
      explain: 'Single agent đơn giản và nhanh hơn; chỉ tách Multi-Agent khi cần phân tách ngữ cảnh và trách nhiệm rõ ràng.',
    },
  ],
};
