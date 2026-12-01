export default {
  slug: 'durable-long-running-agents',
  order: 10,
  title: 'Durable & Long-Running Agents',
  emoji: '⏳',
  description: 'Xây dựng AI Agent chạy bền bỉ hàng giờ/hàng ngày: Checkpointing & Crash Recovery, Memory 3 tầng (Episodic/Semantic/Procedural), Sub-agent Isolation và Idempotent Suspend/Resume.',
  project: 'Research & Coding Agent tự động thực thi workflow nhiều bước, chịu lỗi crash và chờ Human-in-the-Loop duyệt.',
  problems: [
    { icon: '💥', title: 'Crash giữa chừng mất sạch tiến độ', desc: 'Agent chạy đến bước 14/20 thì server restart hoặc rate limit, phải chạy lại từ bước 1 tốn kém thời gian và token.' },
    { icon: '🧠', title: 'Context phình to & lẫn lộn giữa các tác vụ', desc: 'Nhồi toàn bộ log của 5 sub-agent vào 1 context chung khiến agent chính quên mục tiêu ban đầu.' },
    { icon: '🔁', title: 'Tool chạy lại gây tác dụng phụ kép', desc: 'Khi resume sau khi crash, agent gọi lại tool `chargeCard` hoặc `sendEmail` lần thứ 2 cho cùng một bước.' },
  ],
  diagram: `flowchart TD
  Start["Start Task"] --> Step1["Step 1: Plan"]
  Step1 -->|"Save Checkpoint"| Step2["Step 2: Tool Call (Idempotency Key)"]
  Step2 -->|"Suspend (HITL)"| Wait["⏸️ Wait Approval"]
  Wait -->|"Resume from Checkpoint"| Step3["Step 3: Sub-agent Isolated"]
  Step3 -->|"Save Checkpoint"| Done["✅ Complete"]`,
  concepts: [
    {
      name: 'Checkpointing & Crash Recovery',
      icon: '💾',
      explain: 'Mỗi bước (node/superstep) trong đồ thị thực thi của Agent đều lưu lại state snapshot (messages, tool results, stepIndex) xuống DB bền vững (Postgres, Redis, Temporal). Nếu process crash, worker mới đọc checkpoint gần nhất và tiếp tục đúng bước đang dở.',
      tip: 'Lưu checkpoint theo `threadId` + `stepId` để hỗ trợ cả crash recovery lẫn time-travel debugging.',
      example: 'await checkpointer.save(threadId, { step: 3, state, updatedAt: Date.now() });',
    },
    {
      name: '3 Tầng Memory: Episodic, Semantic, Procedural',
      icon: '🧠',
      explain: 'Working memory là context window hiện tại. Long-term memory chia 3 loại: Episodic (ký ức các phiên làm việc/sự kiện quá khứ), Semantic (tri thức, sở thích user, facts), và Procedural (quy tắc, kỹ năng, prompt rút ra từ kinh nghiệm).',
      tip: 'Không nhồi toàn bộ long-term memory vào prompt; chỉ retrieve top-K ký ức liên quan ở đầu phiên.',
      example: '// Semantic: "User thích TypeScript"\n// Episodic: "Hôm qua đã fix bug auth"\n// Procedural: "Luôn chạy test trước khi báo xong"',
    },
    {
      name: 'Sub-agent Context Isolation',
      icon: '📦',
      explain: 'Khi giao việc cho Sub-agent (ví dụ: tìm kiếm 20 file trong codebase), sub-agent chạy trong context window riêng chứa toàn bộ tool logs chi tiết, rồi chỉ trả về bản tóm tắt gọn (final report) cho Coordinator Agent.',
      tip: 'Context Isolation giúp Coordinator giữ context sạch sẽ, tránh "context rot" khi tác vụ kéo dài.',
      example: 'const summary = await runSubagent({ role: "Researcher", task: "Audit auth.ts" });',
    },
    {
      name: 'Idempotent Tool Execution & Suspend/Resume',
      icon: '🔐',
      explain: 'Với các tác vụ cần con người duyệt (Human-in-the-Loop) hoặc chờ webhook bên ngoài, Agent tạm dừng (suspend) và giải phóng worker. Khi resume, mọi tool có side-effect (thanh toán, gửi mail, tạo PR) phải dùng `idempotencyKey` gắn với `threadId + stepId` để không bao giờ thực thi trùng.',
      tip: 'Tách biệt các bước đọc (read-only, có thể retry tự do) và bước ghi (side-effect, bắt buộc idempotencyKey).',
      example: 'await paymentApi.charge({ amount: 50, idempotencyKey: `${threadId}:step-4` });',
    },
    {
      name: 'Heartbeat & Compaction cho Long-Running Loops',
      icon: '💓',
      explain: 'Agent chạy dài cần cơ chế compaction (tóm tắt các lượt tool call cũ thành 1 đoạn ngắn khi vượt ngưỡng token) và watchdog/max-steps để tránh vòng lặp vô tận đốt sạch quota.',
      tip: 'Luôn đặt `maxIterations` và `maxTokenBudget` cứng ở tầng orchestrator.',
      example: 'if (state.tokens > 80000) state.history = await compactHistory(state.history);',
    },
  ],
  demos: [
    {
      title: 'Idempotent Checkpoint Runner',
      description: 'Mô phỏng chạy các bước có lưu checkpoint và bỏ qua các bước đã hoàn thành khi resume.',
      code: `function runWithCheckpoints(steps, checkpoint = { completed: {} }) {
  const log = [];
  for (const step of steps) {
    if (checkpoint.completed[step.id]) {
      log.push(\`SKIP \${step.id} (from checkpoint)\`);
      continue;
    }
    const result = step.exec();
    checkpoint.completed[step.id] = result;
    log.push(\`EXEC \${step.id} -> \${result}\`);
  }
  return { checkpoint, log };
}

const steps = [
  { id: 's1', exec: () => 'parsed' },
  { id: 's2', exec: () => 'charged' },
  { id: 's3', exec: () => 'emailed' },
];
const existing = { completed: { s1: 'parsed' } };
console.log(runWithCheckpoints(steps, existing));`,
    },
    {
      title: 'Context Compaction Guard',
      description: 'Tự động nén lịch sử cũ khi vượt quá ngưỡng token budget nhưng vẫn giữ lại các bước gần nhất.',
      code: `function compactMessages(messages, maxCount = 4) {
  if (messages.length <= maxCount) return messages;
  const old = messages.slice(0, messages.length - 2);
  const recent = messages.slice(-2);
  return [
    { role: 'system', content: \`[Summary of \${old.length} earlier steps completed]\` },
    ...recent,
  ];
}

const history = ['step1', 'step2', 'step3', 'step4', 'step5'];
console.log('Compacted:', compactMessages(history, 4));`,
    },
  ],
  codingChallenges: [
    {
      id: 'agent-checkpoint-runner',
      fnName: 'runCheckpointedSteps',
      title: 'Cài đặt runCheckpointedSteps(steps, completedIds)',
      description: 'Cho mảng tên các bước `steps` (ví dụ `["fetch", "parse", "save"]`) và mảng `completedIds` chứa các bước đã hoàn thành từ checkpoint trước đó. Trả về mảng các bước thực sự cần thực thi theo đúng thứ tự ban đầu (bỏ qua các bước đã có trong `completedIds`).',
      starterCode: `function runCheckpointedSteps(steps, completedIds) {
  // TODO: Trả về danh sách các bước chưa hoàn thành theo đúng thứ tự
  return [];
}`,
      solution: `function runCheckpointedSteps(steps, completedIds) {
  const done = new Set(completedIds || []);
  return (steps || []).filter((step) => !done.has(step));
}`,
      java: {
        starterCode: `import java.util.*;

public class Solution {
    public static List<String> runCheckpointedSteps(List<String> steps, List<String> completedIds) {
        // TODO: Trả về danh sách các bước chưa hoàn thành theo đúng thứ tự
        return new ArrayList<>();
    }
}`,
        solution: `import java.util.*;

public class Solution {
    public static List<String> runCheckpointedSteps(List<String> steps, List<String> completedIds) {
        Set<String> done = completedIds == null ? Collections.emptySet() : new HashSet<>(completedIds);
        List<String> remaining = new ArrayList<>();
        if (steps == null) return remaining;
        for (String step : steps) {
            if (!done.contains(step)) {
                remaining.add(step);
            }
        }
        return remaining;
    }
}`,
      },
      testCases: [
        {
          input: '[["fetch","parse","save"], ["fetch"]]',
          expected: '["parse","save"]',
          run: 'JSON.stringify(runCheckpointedSteps(["fetch","parse","save"], ["fetch"]))',
        },
        {
          input: '[["a","b"], ["a","b"]]',
          expected: '[]',
          run: 'JSON.stringify(runCheckpointedSteps(["a","b"], ["a","b"]))',
        },
      ],
    },
  ],
  challenge: {
    title: 'Thiết kế Agent tự động xử lý hoàn tiền & đối soát kéo dài nhiều giờ',
    description: 'Agent cần đọc hóa đơn, kiểm tra giao dịch ngân hàng (API chậm), xin quản lý duyệt qua Slack nếu > $500, rồi mới gọi API hoàn tiền. Hãy thiết kế cơ chế chịu lỗi khi server restart giữa chừng.',
    hints: [
      'Lưu checkpoint sau mỗi bước vào Postgres/Temporal.',
      'Dùng cơ chế Suspend/Resume khi chờ Slack approval để không giữ worker thread.',
      'Gắn `idempotencyKey = threadId + ":" + stepId` cho lệnh gọi API hoàn tiền.',
    ],
  },
  quiz: [
    {
      question: 'Mục đích chính của Checkpointing trong Long-Running Agent là gì?',
      options: [
        'Tăng temperature của model lên 1.0',
        'Lưu lại trạng thái sau mỗi bước để có thể khôi phục (resume) đúng chỗ nếu hệ thống bị crash',
        'Xóa toàn bộ lịch sử hội thoại sau mỗi lượt',
        'Thay thế hoàn toàn database bằng file text',
      ],
      correct: 1,
      explain: 'Checkpointing giúp agent tiếp tục từ bước đang dở thay vì chạy lại từ đầu khi gặp sự cố.',
    },
    {
      question: 'Tại sao cần Sub-agent Context Isolation?',
      options: [
        'Để sub-agent không thể trả lời được câu hỏi',
        'Để giữ context của Agent chính sạch sẽ, chỉ nhận kết quả tóm tắt thay vì hàng nghìn dòng log chi tiết của sub-agent',
        'Để giảm số lượng CPU của máy chủ',
        'Để ép LLM không dùng tool',
      ],
      correct: 1,
      explain: 'Cách ly context giúp tránh phình to token và giảm nhiễu (context rot) cho coordinator agent.',
    },
    {
      question: 'Trong mô hình Memory 3 tầng, Procedural Memory lưu trữ thông tin gì?',
      options: [
        'Danh sách các sự kiện lịch sử theo thời gian',
        'Các quy tắc, kỹ năng, hướng dẫn vận hành rút ra từ kinh nghiệm',
        'Thông tin cá nhân như tên và email của người dùng',
        'Mật khẩu database',
      ],
      correct: 1,
      explain: 'Procedural memory lưu "cách làm" (quy tắc, kỹ năng), trong khi Episodic lưu sự kiện và Semantic lưu sự thật/tri thức.',
    },
    {
      question: 'Idempotency Key trong tool execution giải quyết rủi ro nào?',
      options: [
        'Rủi ro LLM trả lời quá ngắn',
        'Rủi ro thực thi trùng lặp các hành động có side-effect (như chuyển tiền, gửi email) khi agent retry hoặc resume',
        'Rủi ro mất kết nối Wi-Fi',
        'Rủi ro thiếu VRAM trên GPU',
      ],
      correct: 1,
      explain: 'Idempotency key đảm bảo dù bước đó được gọi lại nhiều lần sau crash, side-effect chỉ xảy ra đúng 1 lần.',
    },
  ],
};
