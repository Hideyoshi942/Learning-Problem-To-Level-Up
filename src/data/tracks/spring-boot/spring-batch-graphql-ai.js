export default {
  slug: 'spring-batch-graphql-ai',
  order: 13,
  title: 'Spring Ecosystem Chuyên biệt: Spring Batch, Spring GraphQL (DataLoader) & Spring AI',
  emoji: '🧬',
  description:
    'Xử lý dữ liệu lớn với Spring Batch (Job, Step, Chunk, JobRepository, Skip/Retry, Partitioning), xây dựng API với Spring GraphQL (Schema-first, @BatchMapping / DataLoader chống N+1) và tích hợp LLM với Spring AI (ChatClient, Structured Output, RAG).',
  project: {
    name: 'Batch Reconciliation + GraphQL & AI Assistant',
    desc: 'Thiết kế Spring Batch job đối soát giao dịch theo chunk, GraphQL @BatchMapping chống N+1 và Spring AI ChatClient trả về Structured Output.',
  },
  problems: [
    {
      icon: '💥',
      title: 'Batch job đọc 5 triệu dòng vào List khiến JVM OOM ngay lập tức',
      desc: 'Không dùng Chunk-oriented processing (ItemReader -> ItemProcessor -> ItemWriter) mà load toàn bộ bảng vào bộ nhớ.',
    },
    {
      icon: '🐌',
      title: 'GraphQL query lồng nhau gây N+1 Query nghiêm trọng',
      desc: 'Query danh sách 50 Orders kèm `customer { name }` gọi 50 lần `customerRepo.findById()` riêng lẻ.',
    },
    {
      icon: '🤖',
      title: 'Gọi LLM trả về text tự do làm gãy parser JSON ở Backend',
      desc: 'Không dùng Spring AI `entity(MyRecord.class)` (Structured Output) nên LLM thỉnh thoảng bọc markdown ```json.',
    },
  ],
  concepts: [
    {
      name: 'Spring Batch: Job, Step & Chunk Processing',
      icon: '📦',
      explain:
        'Một `Job` gồm nhiều `Step`. Mỗi `Chunk` Step đọc từng item qua `ItemReader`, biến đổi qua `ItemProcessor`, và gom đủ `chunkSize` (ví dụ 500) để ghi một lần qua `ItemWriter` trong 1 transaction.',
      tip: 'Dùng `JdbcPagingItemReader` hoặc `RepositoryItemReader` thay vì load toàn bộ bảng.',
      example: `new StepBuilder("importStep", jobRepo)
  .<CsvRow, Order>chunk(500, txManager)
  .reader(reader).processor(proc).writer(writer).build();`,
    },
    {
      name: 'JobRepository, Restartability & Fault Tolerance',
      icon: '🔁',
      explain:
        '`JobRepository` lưu trạng thái `JobExecution` và `StepExecution` vào DB. Nếu job chết ở dòng 50.000, khi chạy lại với cùng `JobParameters`, Spring Batch đọc ExecutionContext và tiếp tục từ chunk gần nhất. Hỗ trợ `skip(FlatFileParseException.class)` và `retry`.',
      tip: 'Cấu hình `skipLimit` hợp lý để 1 dòng CSV lỗi không làm sập cả batch 1 triệu dòng.',
      example: `.faultTolerant().skip(ParseException.class).skipLimit(100)`,
    },
    {
      name: 'Spring GraphQL & @BatchMapping (Chống N+1)',
      icon: '🕸️',
      explain:
        'Spring GraphQL đi theo hướng Schema-first (`.graphqls`). Để giải quyết N+1 ở field resolver, dùng `@BatchMapping` (tự động gom các parent key thành `List<Order>` và trả về `Map<Order, Customer>` chỉ với 1 câu SQL `WHERE id IN (...)`).',
      tip: 'Giới hạn query depth và complexity để tránh client gửi query lồng 20 tầng làm DoS server.',
      example: `@BatchMapping
public Map<Order, Customer> customer(List<Order> orders) { ... }`,
    },
    {
      name: 'Spring AI: ChatClient, Structured Output & Advisors',
      icon: '🤖',
      explain:
        'Spring AI cung cấp `ChatClient` fluent API thống nhất nhiều LLM provider (OpenAI, Anthropic, Gemini, Ollama), hỗ trợ `.entity(MyRecord.class)` cho Structured Output, `QuestionAnswerAdvisor` cho RAG và Tool Calling (`@Tool`).',
      tip: 'Luôn gắn timeout và fallback khi gọi LLM API qua Spring AI.',
      example: `OrderSummary summary = chatClient.prompt()
  .user("Summarize order " + text)
  .call()
  .entity(OrderSummary.class);`,
    },
    {
      name: 'Batch Partitioning & Multi-threaded Step',
      icon: '🚀',
      explain:
        'Để xử lý hàng chục triệu dòng nhanh hơn, Spring Batch hỗ trợ Multi-threaded Step (dùng `TaskExecutor`, lưu ý Reader phải thread-safe) và **Partitioning** (chia dữ liệu thành nhiều partition theo ID range để chạy song song trên nhiều thread hoặc nhiều pod).',
      tip: 'Ưu tiên Partitioning khi cần scale ngang và vẫn giữ khả năng restart từng partition.',
      example: `// Partitioner chia range [1..1M] thành 10 partitions chạy song song`,
    },
    {
      name: 'GraphQL Security & Hệ sinh thái Spring khác',
      icon: '🧩',
      explain:
        'Với Spring GraphQL, luôn giới hạn `MaxQueryDepthInstrumentation` và `MaxQueryComplexityInstrumentation` để chống DoS. Ngoài ra hệ sinh thái Spring còn có `Spring Integration` (EIP), `Spring gRPC`, `Spring Statemachine` và `Spring Shell`.',
      tip: 'Không bật GraphiQL UI trên môi trường production.',
      example: `spring.graphql.graphiql.enabled: false`,
    },
  ],
  diagram: {
    title: 'Spring Batch Chunk & GraphQL BatchMapping',
    caption: 'Chunk-oriented transaction & DataLoader batching',
    nodes: [
      { id: 'reader', label: 'ItemReader', desc: 'Đọc từng item (paging/cursor)', layer: 'b1' },
      { id: 'proc', label: 'ItemProcessor', desc: 'Transform & Validate', layer: 'b2' },
      { id: 'writer', label: 'ItemWriter (Chunk=500)', desc: 'Batch insert + Commit TX', layer: 'b3' },
      { id: 'gql', label: 'GraphQL @BatchMapping', desc: 'Gom N keys -> 1 SQL IN (...)', layer: 'gql' },
    ],
    flows: [
      ['reader', 'proc', 'Read 1 item'],
      ['proc', 'writer', 'Accumulate 500 items'],
      ['writer', 'gql', 'Query without N+1'],
    ],
  },
  demos: [
    {
      id: 'spring-graphql-batch-demo',
      label: 'Java: Spring GraphQL @BatchMapping chống N+1',
      language: 'java',
      code: `import org.springframework.graphql.data.method.annotation.BatchMapping;
import org.springframework.stereotype.Controller;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Controller
public class OrderGraphqlController {
    @BatchMapping
    public Map<OrderNode, CustomerNode> customer(List<OrderNode> orders) {
        return orders.stream().collect(Collectors.toMap(
            o -> o,
            o -> new CustomerNode(o.customerId(), "Customer-" + o.customerId())
        ));
    }
}
record OrderNode(Long id, Long customerId) {}
record CustomerNode(Long id, String name) {}`,
    },
    {
      id: 'js-chunk-batch-sim',
      label: 'JS: Mô phỏng Spring Batch Chunk & Skip Limit',
      language: 'javascript',
      code: `function runBatch(items, chunkSize, skipLimit) {
  let committed = 0, skipped = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    for (const item of chunk) {
      if (item === 'BAD') {
        skipped++;
        if (skipped > skipLimit) return { status: 'FAILED', committed, skipped };
      } else {
        committed++;
      }
    }
  }
  return { status: 'COMPLETED', committed, skipped };
}
console.log(JSON.stringify(runBatch(['OK', 'BAD', 'OK', 'OK'], 2, 1)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'batch-chunk-processor',
      title: 'Spring Batch Chunk & Fault-Tolerant Simulator',
      task: 'Viết hàm processChunks(items, chunkSize, skipLimit) xử lý từng chunk: bỏ qua phần tử `"ERR"` nếu tổng số lỗi <= `skipLimit`; nếu vượt `skipLimit` dừng ngay và trả về `{ status: "FAILED", written, skipped }`, ngược lại trả về `{ status: "COMPLETED", written, skipped }`.',
      fnName: 'processChunks',
      starterCode: `function processChunks(items, chunkSize, skipLimit) {
  // TODO: xử lý theo chunk và kiểm tra skipLimit
  return { status: 'COMPLETED', written: 0, skipped: 0 };
}`,
      solution: `function processChunks(items, chunkSize, skipLimit) {
  let written = 0, skipped = 0;
  for (let i = 0; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    for (const it of chunk) {
      if (it === 'ERR') {
        skipped++;
        if (skipped > skipLimit) return { status: 'FAILED', written, skipped };
      } else {
        written++;
      }
    }
  }
  return { status: 'COMPLETED', written, skipped };
}`,
      hint: 'Duyệt từng chunk kích thước `chunkSize`, đếm `skipped` khi gặp `"ERR"`.',
      testCases: [
        { name: 'Completes within skip limit', args: [['OK', 'ERR', 'OK'], 2, 1], expected: { status: 'COMPLETED', written: 2, skipped: 1 } },
        { name: 'Fails when exceeding skip limit', args: [['OK', 'ERR', 'ERR'], 2, 1], expected: { status: 'FAILED', written: 1, skipped: 2 } },
      ],
      java: {
        starterCode: `import java.util.List;

public class ChunkProcessor {
    public record Result(String status, int written, int skipped) {}

    public Result process(List<String> items, int chunkSize, int skipLimit) {
        return new Result("COMPLETED", 0, 0);
    }
}`,
        solution: `import java.util.List;

public class ChunkProcessor {
    public record Result(String status, int written, int skipped) {}

    public Result process(List<String> items, int chunkSize, int skipLimit) {
        int written = 0, skipped = 0;
        for (String it : items) {
            if ("ERR".equals(it)) {
                skipped++;
                if (skipped > skipLimit) return new Result("FAILED", written, skipped);
            } else {
                written++;
            }
        }
        return new Result("COMPLETED", written, skipped);
    }
}`,
        checks: {
          mustContain: [
            { pattern: '"FAILED"', label: 'Trả về FAILED khi vượt skipLimit' },
            { pattern: 'skipLimit', label: 'Kiểm tra ngưỡng skipLimit' },
          ],
          mustNotContain: [
            { pattern: 'return new Result\\("COMPLETED", 0, 0\\);', label: 'Không hardcode kết quả' },
          ],
        },
        junitTest: `@Test
void shouldFailWhenSkipLimitExceeded() {
    var r = new ChunkProcessor().process(List.of("OK", "ERR", "ERR"), 2, 1);
    assertEquals("FAILED", r.status());
}`,
      },
    },
  ],
  interactive: {
    title: '📦 Máy tính Spring Batch Chunk & Transaction',
    description: 'Nhập tổng số bản ghi và chunkSize để tính số transaction DB và ước lượng overhead.',
    inputLabel: 'Tham số (records=...,chunk=...)',
    inputPlaceholder: 'records=1000000,chunk=500',
    run: (input) => {
      const m = Object.fromEntries(
        String(input).split(',').map((p) => p.trim().split('=')).filter((a) => a.length === 2)
      );
      const records = Math.max(1, Number(m.records) || 1000000);
      const chunk = Math.max(1, Number(m.chunk) || 500);
      const txCount = Math.ceil(records / chunk);
      return `${records.toLocaleString()} records / chunk ${chunk} = ${txCount.toLocaleString()} DB transactions (RAM giữ tối đa ${chunk} items/lần).`;
    },
  },
  callouts: [
    {
      type: 'success',
      icon: '📦',
      title: 'Chunk + JobRepository',
      body: 'Luôn dùng Chunk-oriented processing cho dữ liệu lớn để giữ RAM O(chunkSize) và hỗ trợ restart khi lỗi.',
    },
    {
      type: 'info',
      icon: '🕸️',
      title: 'Chống N+1 trong GraphQL',
      body: 'Dùng @BatchMapping cho mọi quan hệ lồng nhau và giới hạn query depth trên production.',
    },
  ],
  quiz: [
    {
      q: 'Trong Spring Batch, dữ liệu được commit vào database theo đơn vị nào?',
      options: [
        'Từng dòng một (1 item = 1 transaction)',
        'Theo từng Chunk (ví dụ 500 items = 1 transaction)',
        'Chỉ commit 1 lần duy nhất ở cuối Job 10 triệu dòng',
        'Không dùng transaction',
      ],
      answer: 1,
      explain:
        'Chunk-oriented processing cân bằng giữa hiệu năng batch và khả năng restart khi lỗi.',
    },
    {
      q: 'Annotation nào trong Spring GraphQL giúp gom nhiều lời gọi con thành 1 query batch để chống N+1?',
      options: [
        '@SchemaMapping',
        '@BatchMapping',
        '@QueryMapping',
        '@SubscriptionMapping',
      ],
      answer: 1,
      explain:
        '`@BatchMapping` tự động dùng DataLoader để gom danh sách parent và fetch dữ liệu con trong 1 lần.',
    },
    {
      q: 'Trong Spring AI, method nào của `ChatClient` ép LLM trả về dữ liệu khớp với một Java `record`?',
      options: [
        '.content()',
        '.entity(MyRecord.class)',
        '.stream()',
        '.raw()',
      ],
      answer: 1,
      explain:
        '`.entity(...)` dùng `BeanOutputConverter` để hướng dẫn schema và parse JSON sang Java object/record.',
    },
    {
      q: 'Bảng nào lưu trạng thái để Spring Batch có thể restart từ điểm bị lỗi?',
      options: [
        'OutboxRepository',
        'JobRepository',
        'FlywaySchemaHistory',
        'SecurityContext',
      ],
      answer: 1,
      explain:
        '`JobRepository` lưu `JobExecution`, `StepExecution` và `ExecutionContext` vào database.',
    },
    {
      q: 'Cách nào giúp Spring Batch xử lý song song 10 triệu bản ghi trên nhiều partition độc lập mà vẫn restart được từng phần?',
      options: [
        'Load tất cả vào ArrayList',
        'Dùng Partitioning (Partitioner chia range dữ liệu)',
        'Đặt chunkSize = 10000000',
        'Tắt JobRepository',
      ],
      answer: 1,
      explain:
        'Partitioning chia nhỏ không gian dữ liệu cho các worker step chạy song song và lưu trạng thái từng partition.',
    },
  ],
};
