export default {
  slug: 'batch-scheduling-workflow-engines',
  order: 50,
  title: 'Batch Processing, Distributed Scheduling & Workflows',
  emoji: '⏱️',
  description: 'Xử lý tác vụ nền quy mô lớn: tránh chạy trùng cron trên nhiều pod với ShedLock & Quartz, Spring Batch Chunk-Oriented Processing (Reader/Processor/Writer, Skip/Retry, JobRepository), Outbox Relay và Temporal Durable Workflows.',
  project: 'Thiết kế hệ thống đối soát giao dịch cuối ngày (EOD Reconciliation) chạy an toàn trên cluster nhiều pod, hỗ trợ resume từ checkpoint khi crash.',
  problems: [
    'Duplicate cron execution: @Scheduled chạy đồng thời trên 5 pod gây gửi email hoặc trừ tiền 5 lần.',
    'OOM khi xử lý 10 triệu dòng: load toàn bộ bảng vào List<Entity> làm tràn heap memory.',
    'Mất trạng thái giữa chừng: job chạy được 80% thì pod bị kill, phải chạy lại từ đầu hoặc dữ liệu bị nửa vời.'
  ],
  concepts: [
    {
      name: 'Distributed Cron Pitfalls & ShedLock',
      icon: '🔒',
      explain: 'Trong Kubernetes/cluster, mỗi pod đều chạy @Scheduled riêng. ShedLock giải quyết bằng cách dùng một bảng DB (hoặc Redis) làm distributed lock: chỉ pod nào acquire được lock mới chạy task, các pod khác bỏ qua.',
      tip: 'Luôn cấu hình lockAtLeastFor và lockAtMostFor hợp lý: lockAtMostFor phải lớn hơn thời gian chạy tối đa bình thường để tránh 2 pod chạy chồng lên nhau nếu pod đầu bị treo.',
      example: '@Scheduled(cron = "0 0 2 * * *")\n@SchedulerLock(name = "eodJob", lockAtMostFor = "30m", lockAtLeastFor = "1m")'
    },
    {
      name: 'Quartz Clustered Locks',
      icon: '🕰️',
      explain: 'Khác với ShedLock (chỉ khóa tại thời điểm trigger), Quartz Clustered dùng JDBC JobStore với row-level lock (SELECT ... FOR UPDATE) để quản lý lịch trình phức tạp, misfire policy và failover giữa các node.',
      tip: 'Chọn ShedLock cho @Scheduled đơn giản; chọn Quartz khi cần tạo/sửa/xóa lịch động từ DB lúc runtime.',
      example: 'spring.quartz.job-store-type=jdbc\nspring.quartz.properties.org.quartz.jobStore.isClustered=true'
    },
    {
      name: 'Spring Batch Chunk-Oriented Processing',
      icon: '📦',
      explain: 'Spring Batch đọc dữ liệu từng phần qua ItemReader, biến đổi qua ItemProcessor, và ghi theo lô (chunk size, ví dụ 500 bản ghi/transaction) qua ItemWriter. Nhờ đó bộ nhớ luôn ổn định dù xử lý hàng chục triệu bản ghi.',
      tip: 'Dùng JdbcPagingItemReader hoặc Keyset Pagination thay vì OFFSET lớn để tránh chậm DB ở các trang cuối.',
      example: 'new StepBuilder("importStep", jobRepo)\n  .<RawRow, CleanRow>chunk(500, txManager)\n  .reader(reader).processor(processor).writer(writer).build();'
    },
    {
      name: 'Skip, Retry & JobRepository Restartability',
      icon: '♻️',
      explain: 'Spring Batch lưu ExecutionContext và tiến độ từng chunk vào JobRepository (DB). Nếu job lỗi ở chunk thứ 100, lần chạy lại sẽ resume từ chunk 100. Kết hợp .faultTolerant().skip(...) và .retry(...) để bỏ qua bản ghi bẩn hoặc thử lại lỗi mạng tạm thời.',
      tip: 'Chỉ cho phép skip các exception đã biết (ví dụ FlatFileParseException) với skipLimit rõ ràng, không skip Exception chung chung.',
      example: '.faultTolerant().retryLimit(3).retry(TransientDataAccessException.class).skipLimit(10)'
    },
    {
      name: 'Transactional Outbox Relay Workers',
      icon: '📤',
      explain: 'Thay vì gọi Kafka trực tiếp trong DB transaction (dễ lệch dữ liệu), service ghi event vào bảng outbox trong cùng transaction. Một Relay Worker (polling hoặc CDC Debezium) đọc các dòng chưa gửi, publish lên broker rồi đánh dấu đã gửi.',
      tip: 'Dùng SELECT ... FOR UPDATE SKIP LOCKED khi chạy nhiều Outbox Relay worker song song để tránh đọc trùng dòng.',
      example: 'SELECT * FROM outbox WHERE status = \'NEW\' ORDER BY id LIMIT 100 FOR UPDATE SKIP LOCKED'
    },
    {
      name: 'Durable Workflow Engines (Temporal)',
      icon: '🧬',
      explain: 'Với quy trình nhiều bước kéo dài hàng giờ/ngày (Saga đặt vé, KYC), Temporal lưu Event History của Workflow. Khi worker crash và khởi động lại, Temporal thực hiện Deterministic Replay để khôi phục đúng biến cục bộ và tiếp tục ở Activity đang dang dở.',
      tip: 'Code trong Temporal Workflow phải deterministic (không dùng System.currentTimeMillis(), Math.random() trực tiếp; phải dùng API của Workflow SDK).',
      example: 'Workflow.sleep(Duration.ofHours(24)); // Bền vững qua cả restart server'
    }
  ],
  demos: [
    {
      title: 'Java: Spring Batch StepBuilder + @SchedulerLock',
      language: 'java',
      code: `import net.javacrumbs.shedlock.spring.annotation.SchedulerLock;
import org.springframework.batch.core.Step;
import org.springframework.batch.core.repository.JobRepository;
import org.springframework.batch.core.step.builder.StepBuilder;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.transaction.PlatformTransactionManager;

public class ReconciliationConfig {

    public Step reconcileStep(JobRepository jobRepository,
                              PlatformTransactionManager txManager) {
        return new StepBuilder("reconcileStep", jobRepository)
                .<String, String>chunk(500, txManager)
                .reader(() -> null)
                .processor(item -> item.trim())
                .writer(items -> {})
                .faultTolerant()
                .skipLimit(10)
                .skip(IllegalArgumentException.class)
                .build();
    }

    @Scheduled(cron = "0 0 1 * * *")
    @SchedulerLock(name = "reconcileJob", lockAtMostFor = "20m", lockAtLeastFor = "1m")
    public void runNightly() {
        // Chỉ 1 pod trong cluster được phép chạy tại một thời điểm
    }
}`
    },
    {
      title: 'JS: Mô phỏng Chunk Processing với Checkpoint Resume',
      language: 'javascript',
      code: `function runBatchWithCheckpoint(items, chunkSize, failAtIndex, savedCheckpoint) {
  let processed = savedCheckpoint;
  const written = [];

  for (let i = savedCheckpoint; i < items.length; i += chunkSize) {
    const chunk = items.slice(i, i + chunkSize);
    if (failAtIndex >= i && failAtIndex < i + chunkSize) {
      return { status: 'FAILED', checkpoint: processed, written };
    }
    written.push(...chunk.map(x => x * 2));
    processed += chunk.length;
  }
  return { status: 'COMPLETED', checkpoint: processed, written };
}

const firstRun = runBatchWithCheckpoint([1, 2, 3, 4, 5], 2, 3, 0);
console.log('Run 1:', firstRun);
const resumeRun = runBatchWithCheckpoint([1, 2, 3, 4, 5], 2, -1, firstRun.checkpoint);
console.log('Run 2 (resumed):', resumeRun);`
    }
  ],
  codingChallenges: [
    {
      id: 'batch-chunk-checkpoint',
      title: 'Tính số Chunk và Checkpoint sau khi xử lý',
      task: 'Viết hàm computeBatchProgress(totalItems, chunkSize, startOffset, maxChunksToRun) trả về object { processedCount, nextOffset, completed }. Mỗi chunk xử lý tối đa chunkSize phần tử bắt đầu từ startOffset, chạy tối đa maxChunksToRun chunk. Nếu totalItems <= 0 hoặc startOffset >= totalItems thì trả về { processedCount: 0, nextOffset: startOffset, completed: true }.',
      fnName: 'computeBatchProgress',
      starterCode: `function computeBatchProgress(totalItems, chunkSize, startOffset, maxChunksToRun) {
  // TODO: Tính số phần tử đã xử lý và offset tiếp theo
  return { processedCount: 0, nextOffset: startOffset, completed: false };
}`,
      solution: `function computeBatchProgress(totalItems, chunkSize, startOffset, maxChunksToRun) {
  if (totalItems <= 0 || startOffset >= totalItems) {
    return { processedCount: 0, nextOffset: startOffset, completed: true };
  }
  const maxItems = chunkSize * maxChunksToRun;
  const remaining = totalItems - startOffset;
  const processedCount = Math.min(remaining, maxItems);
  const nextOffset = startOffset + processedCount;
  const completed = nextOffset >= totalItems;
  return { processedCount, nextOffset, completed };
}`,
      hint: 'Số phần tử tối đa có thể chạy là chunkSize * maxChunksToRun, lấy min với (totalItems - startOffset).',
      testCases: [
        { name: 'Chạy 2 chunk đầu của 10 items', args: [10, 3, 0, 2], expected: { processedCount: 6, nextOffset: 6, completed: false } },
        { name: 'Resume từ offset 6 và hoàn thành', args: [10, 3, 6, 2], expected: { processedCount: 4, nextOffset: 10, completed: true } },
        { name: 'Đã ở cuối danh sách', args: [10, 3, 10, 2], expected: { processedCount: 0, nextOffset: 10, completed: true } }
      ],
      java: {
        starterCode: `public class BatchProgress {
    public static int nextOffset(int totalItems, int chunkSize, int startOffset, int maxChunksToRun) {
        // TODO: Tính nextOffset sau khi chạy tối đa maxChunksToRun chunk
        return startOffset;
    }
}`,
        solution: `public class BatchProgress {
    public static int nextOffset(int totalItems, int chunkSize, int startOffset, int maxChunksToRun) {
        if (totalItems <= 0 || startOffset >= totalItems) {
            return startOffset;
        }
        int maxItems = chunkSize * maxChunksToRun;
        int remaining = totalItems - startOffset;
        int processed = Math.min(remaining, maxItems);
        return startOffset + processed;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Math', label: 'Sử dụng Math.min' },
            { pattern: 'remaining', label: 'Tính số phần tử còn lại' },
            { pattern: 'startOffset', label: 'Cộng dồn vào startOffset' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BatchProgressTest {
    @Test
    void testNextOffset() {
        assertEquals(6, BatchProgress.nextOffset(10, 3, 0, 2));
        assertEquals(10, BatchProgress.nextOffset(10, 3, 6, 2));
        assertEquals(10, BatchProgress.nextOffset(10, 3, 10, 2));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Cạm bẫy @Scheduled trên Kubernetes',
      body: 'Nếu deployment có 3 replicas, Spring @Scheduled sẽ chạy đúng 3 lần ở cả 3 pod. Luôn bọc bằng ShedLock hoặc tách thành Kubernetes CronJob.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Chunk Size bao nhiêu là tối ưu?',
      body: 'Chunk quá nhỏ (1-10) gây overhead commit transaction liên tục; quá lớn (50.000) tốn RAM và rollback lâu khi lỗi. Mức phổ biến là 100 - 1000 bản ghi.'
    }
  ],
  quiz: [
    {
      q: 'ShedLock giải quyết vấn đề gì trong hệ thống Spring Boot chạy nhiều pod?',
      options: [
        'Tăng tốc độ query Hibernate',
        'Đảm bảo tại một thời điểm chỉ có tối đa 1 pod thực thi @Scheduled task',
        'Tự động scale số lượng pod theo CPU',
        'Mã hóa dữ liệu trong JobRepository'
      ],
      answer: 1,
      explain: 'ShedLock sử dụng distributed lock (DB/Redis) để các pod khác bỏ qua nếu một pod đã giữ lock.'
    },
    {
      q: 'Trong Spring Batch Chunk-Oriented Processing, khi nào transaction được commit?',
      options: [
        'Sau mỗi bản ghi đơn lẻ',
        'Sau khi xử lý xong toàn bộ 10 triệu bản ghi',
        'Sau mỗi chunk (ví dụ 500 bản ghi)',
        'Không bao giờ commit tự động'
      ],
      answer: 2,
      explain: 'Mỗi chunk được bọc trong một transaction riêng, giúp kiểm soát bộ nhớ và hỗ trợ restart từ chunk lỗi.'
    },
    {
      q: 'Mục đích của mệnh đề FOR UPDATE SKIP LOCKED trong Outbox Relay Worker là gì?',
      options: [
        'Xóa toàn bộ bảng outbox',
        'Cho phép nhiều worker đọc các dòng chưa khóa song song mà không bị block hay đọc trùng',
        'Tự động tạo index cho bảng',
        'Chuyển dữ liệu sang MongoDB'
      ],
      answer: 1,
      explain: 'SKIP LOCKED giúp các worker bỏ qua những dòng đang được worker khác giữ lock, tăng throughput mà không bị duplicate.'
    },
    {
      q: 'Tại sao code bên trong Temporal Workflow phải mang tính deterministic?',
      options: [
        'Để Temporal có thể replay Event History và khôi phục chính xác trạng thái sau khi worker crash',
        'Để giảm dung lượng file JAR',
        'Vì Temporal không hỗ trợ Java',
        'Để bỏ qua bước unit test'
      ],
      answer: 0,
      explain: 'Temporal khôi phục state bằng cách chạy lại code Workflow dựa trên Event History đã ghi, nên không được phụ thuộc vào random hay giờ hệ thống trực tiếp.'
    },
    {
      q: 'Lợi thế của JdbcPagingItemReader so với việc load toàn bộ List bằng JPA findAll() là gì?',
      options: [
        'Tiêu thụ bộ nhớ ổn định (O(pageSize)) thay vì O(N) gây OutOfMemoryError',
        'Không cần kết nối database',
        'Tự động tạo giao diện web',
        'Bỏ qua mọi lỗi SQL'
      ],
      answer: 0,
      explain: 'PagingItemReader chỉ giữ một trang dữ liệu nhỏ trong RAM tại mỗi thời điểm.'
    }
  ]
};
