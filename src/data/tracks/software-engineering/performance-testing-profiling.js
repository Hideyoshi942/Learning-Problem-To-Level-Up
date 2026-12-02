export default {
  slug: 'performance-testing-profiling',
  order: 15,
  title: 'Performance Testing & Production Profiling',
  emoji: '⚡',
  description: 'Load/Stress/Soak/Spike testing, Little\'s Law, bottleneck triage, JFR & Async-Profiler flame graphs, heap & thread dump analysis.',
  project: 'Tối ưu & chẩn đoán hiệu năng hệ thống Java Spring Boot chịu tải cao',
  problems: [
    'Service chạy ổn ở môi trường dev nhưng sập hoặc p99 latency tăng vọt lên 5s khi production có flash sale.',
    'CPU chỉ 30% nhưng throughput bị nghẽn cứng, thread pool đầy và request timeout hàng loạt.',
    'Memory tăng dần theo thời gian (sawtooth không hạ đáy) dẫn đến OOMKill sau 3 ngày chạy liên tục.'
  ],
  concepts: [
    {
      name: 'Load vs Stress vs Soak vs Spike Testing',
      icon: '📊',
      explain: 'Bốn loại kiểm thử hiệu năng với mục tiêu khác nhau: Load test kiểm tra ở mức tải kỳ vọng (baseline + peak); Stress test đẩy vượt ngưỡng để tìm điểm gãy (breaking point); Soak (Endurance) test chạy tải ổn định nhiều giờ/ngày để phát hiện memory leak hoặc connection leak; Spike test giả lập lưu lượng tăng đột biến trong vài giây (flash sale).',
      tip: 'Luôn theo dõi p95/p99 latency thay vì average latency — trung bình đẹp có thể che giấu 1% user đang chờ 10 giây.',
      example: 'k6 run --vus 500 --duration 10m load-test.js'
    },
    {
      name: 'Little\'s Law (L = λ × W)',
      icon: '📐',
      explain: 'Định luật Little phát biểu: số request đang xử lý đồng thời trung bình (L — Concurrency) bằng tốc độ đến trung bình (λ — Throughput, req/s) nhân với thời gian xử lý trung bình (W — Latency, giây). Giúp tính toán capacity thread pool, DB connection pool và phát hiện sớm hiện tượng bão hòa.',
      tip: 'Nếu W tăng gấp đôi do DB chậm, L cũng tăng gấp đôi; khi L vượt quá max thread/connection pool, hàng đợi phình to và latency bùng nổ.',
      example: 'λ = 200 req/s, W = 0.05s (50ms) => L = 200 × 0.05 = 10 concurrent requests'
    },
    {
      name: 'Bottleneck Triage (CPU vs DB I/O vs Lock vs GC)',
      icon: '🔍',
      explain: 'Phân loại điểm nghẽn dựa trên triệu chứng: CPU-bound có CPU ~100% và thread ở trạng thái RUNNABLE; DB/Network I/O-bound có CPU thấp nhưng latency cao và thread ở WAITING/TIMED_WAITING; Lock contention có nhiều thread ở trạng thái BLOCKED chờ monitor; GC Pause gây đứng toàn bộ app (Stop-The-World) định kỳ.',
      tip: 'Đừng đoán mò bằng cách tăng heap hay tăng pod — hãy nhìn CPU utilization, thread states và GC pause trước.',
      example: 'CPU 20% + 180/200 Tomcat threads BLOCKED => Lock contention, không phải thiếu CPU.'
    },
    {
      name: 'JVM Production Profiling (JFR & Async-Profiler)',
      icon: '🔥',
      explain: 'Java Flight Recorder (JFR) tích hợp sẵn trong JVM với overhead < 1%, ghi lại CPU, allocation, lock, GC, I/O events. Async-Profiler dùng perf_events + AsyncGetCallTrace để vẽ Flame Graph chính xác (tránh safepoint bias) cho cả CPU và memory allocation.',
      tip: 'Trong Flame Graph, chiều rộng (width) của thanh biểu thị tỷ lệ thời gian/allocation; hãy tìm những đỉnh rộng (wide plateaus) ở trên cùng.',
      example: 'jcmd <pid> JFR.start name=prod duration=60s filename=/tmp/app.jfr'
    },
    {
      name: 'Heap Dump Analysis (Dominator Tree & Memory Leaks)',
      icon: '🧠',
      explain: 'Heap dump chụp toàn bộ object đang sống trên heap. Dùng Eclipse MAT hoặc VisualVM xem Dominator Tree để tìm object giữ nhiều memory nhất (Retained Heap), và Shortest Path to GC Roots để biết tại sao object không được thu gom (ví dụ: static Map, ThreadLocal không remove, listener chưa hủy).',
      tip: 'Bật -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps để tự động chụp heap dump ngay khi OOM xảy ra.',
      example: 'Retained Heap của CacheManager = 1.8 GB (90% heap) -> nghi ngờ cache không có eviction policy.'
    },
    {
      name: 'Thread Dump Analysis (BLOCKED / WAITING)',
      icon: '🧵',
      explain: 'Thread dump (lấy qua jstack hoặc jcmd Thread.print) cho thấy stack trace và trạng thái từng thread. Tìm chuỗi BLOCKED chờ cùng một lock address (deadlock hoặc lock contention), hoặc hàng loạt thread WAITING trên HikariPool.getConnection() (DB connection pool exhaustion).',
      tip: 'Luôn lấy 3-5 thread dumps cách nhau 5-10 giây để phân biệt thread bị kẹt thật sự hay chỉ đang chạy qua một hàm bình thường.',
      example: 'jcmd <pid> Thread.print > thread_dump_1.txt'
    }
  ],
  demos: [
    {
      title: 'JVM Production Profiling với JFR CLI & Spring Actuator Thread Metrics',
      language: 'java',
      code: `// 1. Chụp JFR recording 60s trên production với overhead < 1%
// jcmd 12345 JFR.start name=prod-profile settings=profile duration=60s filename=/tmp/prod.jfr
// jcmd 12345 Thread.print > /tmp/threads.txt

import io.micrometer.core.instrument.MeterRegistry;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.lang.management.ManagementFactory;
import java.lang.management.ThreadInfo;
import java.lang.management.ThreadMXBean;
import java.util.Arrays;
import java.util.Map;

@RestController
public class DiagnosticsController {
    private final ThreadMXBean threadBean = ManagementFactory.getThreadMXBean();

    @GetMapping("/internal/thread-states")
    public Map<Thread.State, Long> getThreadStates() {
        ThreadInfo[] infos = threadBean.dumpAllThreads(false, false);
        return Arrays.stream(infos)
            .collect(java.util.stream.Collectors.groupingBy(
                ThreadInfo::getThreadState,
                java.util.stream.Collectors.counting()
            ));
    }
}`
    },
    {
      title: 'Mô phỏng Little\'s Law & Capacity Planning bằng JavaScript',
      language: 'javascript',
      code: `function analyzeCapacity(throughputRps, avgLatencyMs, maxWorkers) {
  const latencySec = avgLatencyMs / 1000;
  const requiredConcurrency = throughputRps * latencySec;
  const utilization = requiredConcurrency / maxWorkers;
  const status = utilization > 1 ? 'SATURATED (Queueing!)' : utilization > 0.8 ? 'WARNING' : 'HEALTHY';
  return {
    throughputRps,
    avgLatencyMs,
    requiredConcurrency: Number(requiredConcurrency.toFixed(2)),
    maxWorkers,
    utilizationPct: Number((utilization * 100).toFixed(1)),
    status
  };
}

console.log('Normal:', analyzeCapacity(500, 40, 50));
console.log('DB Slowdown:', analyzeCapacity(500, 150, 50));`
    }
  ],
  codingChallenges: [
    {
      id: 'perf-capacity-littles-law',
      title: 'Capacity & Bottleneck Analyzer theo Little\'s Law',
      task: 'Viết hàm tính toán trạng thái capacity của hệ thống dựa trên Little\'s Law (L = λ × W). Nhận vào throughputRps (λ), avgLatencyMs (W tính bằng ms), và maxWorkers (số thread/worker tối đa). Trả về object gồm: concurrency (làm tròn 2 chữ số thập phân), utilizationPct (phần trăm sử dụng làm tròn 1 chữ số thập phân), và saturated (boolean: true nếu concurrency > maxWorkers).',
      fnName: 'evaluateCapacity',
      starterCode: `function evaluateCapacity(throughputRps, avgLatencyMs, maxWorkers) {
  // TODO: Tính concurrency = throughputRps * (avgLatencyMs / 1000)
  // Tính utilizationPct = (concurrency / maxWorkers) * 100
  // Trả về { concurrency, utilizationPct, saturated }
  return { concurrency: 0, utilizationPct: 0, saturated: false };
}`,
      solution: `function evaluateCapacity(throughputRps, avgLatencyMs, maxWorkers) {
  const concurrency = Number((throughputRps * (avgLatencyMs / 1000)).toFixed(2));
  const utilizationPct = Number(((concurrency / maxWorkers) * 100).toFixed(1));
  const saturated = concurrency > maxWorkers;
  return { concurrency, utilizationPct, saturated };
}`,
      hint: 'Đổi avgLatencyMs sang giây bằng cách chia cho 1000 trước khi nhân với throughputRps.',
      testCases: [
        {
          name: 'Hệ thống khỏe mạnh (40% utilization)',
          args: [500, 40, 50],
          expected: { concurrency: 20, utilizationPct: 40, saturated: false }
        },
        {
          name: 'Hệ thống bão hòa (150% utilization)',
          args: [500, 150, 50],
          expected: { concurrency: 75, utilizationPct: 150, saturated: true }
        },
        {
          name: 'Đúng ngưỡng tối đa (100% utilization)',
          args: [100, 200, 20],
          expected: { concurrency: 20, utilizationPct: 100, saturated: false }
        }
      ],
      java: {
        starterCode: `public class CapacityEvaluator {
    public record CapacityReport(double concurrency, double utilizationPct, boolean saturated) {}

    public static CapacityReport evaluateCapacity(double throughputRps, double avgLatencyMs, int maxWorkers) {
        // TODO: Implement Little's Law calculation
        return new CapacityReport(0.0, 0.0, false);
    }
}`,
        solution: `public class CapacityEvaluator {
    public record CapacityReport(double concurrency, double utilizationPct, boolean saturated) {}

    public static CapacityReport evaluateCapacity(double throughputRps, double avgLatencyMs, int maxWorkers) {
        double rawConcurrency = throughputRps * (avgLatencyMs / 1000.0);
        double concurrency = Math.round(rawConcurrency * 100.0) / 100.0;
        double utilizationPct = Math.round((concurrency / maxWorkers) * 1000.0) / 10.0;
        boolean saturated = concurrency > maxWorkers;
        return new CapacityReport(concurrency, utilizationPct, saturated);
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'rawConcurrency', label: 'Tính toán concurrency theo Little\'s Law' },
            { pattern: 'Math.round', label: 'Làm tròn số thập phân' },
            { pattern: 'saturated', label: 'Kiểm tra trạng thái bão hòa' }
          ]
        },
        junitTest: `@Test
void testEvaluateCapacity() {
    var report = CapacityEvaluator.evaluateCapacity(500, 150, 50);
    assertEquals(75.0, report.concurrency());
    assertEquals(150.0, report.utilizationPct());
    assertTrue(report.saturated());
}`
      }
    }
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh bẫy Average Latency',
      body: 'Một API có average latency 50ms nhưng p99 là 4.5s nghĩa là cứ 100 request thì có 1 request bị treo rất lâu. Luôn thiết lập SLO dựa trên p95/p99.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Profiling an toàn trên Production',
      body: 'JFR (Java Flight Recorder) và Async-Profiler được thiết kế cho production với overhead dưới 1-2%. Không bao giờ dùng các profiler instrument bytecode nặng trên production.'
    }
  ],
  quiz: [
    {
      q: 'Loại kiểm thử nào phù hợp nhất để phát hiện memory leak hoặc connection leak xảy ra chậm theo thời gian?',
      options: [
        'Spike Testing',
        'Soak (Endurance) Testing',
        'Smoke Testing',
        'Unit Testing'
      ],
      answer: 1,
      explain: 'Soak Testing chạy hệ thống ở mức tải ổn định trong thời gian dài (nhiều giờ hoặc nhiều ngày) để phát hiện các lỗi tích lũy như memory leak hoặc connection leak.'
    },
    {
      q: 'Theo Little\'s Law (L = λ × W), nếu hệ thống xử lý 400 req/s và latency trung bình là 250ms, số concurrent requests trung bình (L) là bao nhiêu?',
      options: [
        '16',
        '100',
        '160',
        '1000'
      ],
      answer: 1,
      explain: 'W = 250ms = 0.25s. L = 400 × 0.25 = 100 concurrent requests.'
    },
    {
      q: 'Trong thread dump, khi thấy 150/200 threads đang ở trạng thái BLOCKED chờ cùng một monitor lock, nguyên nhân gốc rễ là gì?',
      options: [
        'Thiếu CPU cores',
        'Lock contention (tranh chấp khóa)',
        'Memory leak',
        'DNS resolution chậm'
      ],
      answer: 1,
      explain: 'Trạng thái BLOCKED xảy ra khi thread đang chờ để vào synchronized block/lock mà một thread khác đang giữ.'
    },
    {
      q: 'Ưu điểm lớn nhất của Async-Profiler so với các profiler dựa trên safepoint truyền thống là gì?',
      options: [
        'Tự động sửa code bị chậm',
        'Tránh được safepoint bias nhờ dùng AsyncGetCallTrace và perf_events',
        'Không cần JVM để chạy',
        'Chỉ profile được GC'
      ],
      answer: 1,
      explain: 'Profiler truyền thống chỉ lấy mẫu tại safepoint gây sai lệch kết quả (safepoint bias); Async-Profiler lấy mẫu chính xác mọi thời điểm với overhead rất thấp.'
    },
    {
      q: 'Khi phân tích Heap Dump bằng Eclipse MAT, chỉ số nào cho biết tổng dung lượng bộ nhớ sẽ được giải phóng nếu object đó bị GC thu gom?',
      options: [
        'Shallow Heap',
        'Retained Heap',
        'Young Gen Size',
        'Metaspace'
      ],
      answer: 1,
      explain: 'Retained Heap là tổng bộ nhớ của chính object đó cộng với tất cả các object khác chỉ có thể truy cập thông qua nó.'
    }
  ]
};
