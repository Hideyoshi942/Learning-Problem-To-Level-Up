export default {
  slug: 'monitoring-alerting-opentelemetry',
  order: 44,
  title: 'Monitoring, Alerting & OpenTelemetry',
  emoji: '📡',
  description:
    'Xây dựng hệ thống Observability chuẩn production: Prometheus Pull Model, PromQL, Grafana Golden Signals (RED/USE), Spring Boot Actuator + Micrometer, OpenTelemetry Collector & W3C traceparent, Loki/ELK và Multi-Window Burn-Rate Alerts.',
  project: {
    name: 'Full-Stack Observability & SLO Alerting',
    desc: 'Thiết lập pipeline thu thập Metrics, Distributed Traces (W3C traceparent) và Structured Logs gắn Correlation ID, kèm cảnh báo SLO Burn-Rate đa cửa sổ.',
  },
  problems: [
    'Sự cố production xảy ra nhưng không biết service nào chậm trong chuỗi 8 microservices.',
    'Alert bắn liên tục (alert fatigue) vì đặt ngưỡng tĩnh CPU > 80% thay vì dựa trên SLO.',
    'Log rời rạc giữa các pod, không thể trace một request từ API Gateway tới Database.',
    'Histogram bucket cấu hình sai khiến P99 latency bị sai lệch hoàn toàn.',
  ],
  concepts: [
    {
      name: 'Prometheus Pull Model & Metric Types',
      icon: '📊',
      explain:
        'Prometheus chủ động scrape `/actuator/prometheus` theo chu kỳ (scrape_interval). 4 loại metric cốt lõi: Counter (chỉ tăng, dùng rate()), Gauge (tăng/giảm như active connections), Histogram (phân phối theo buckets để tính P95/P99 trên server), Summary (tính quantile ở client, không cộng gộp được giữa nhiều pod).',
      tip: 'Luôn ưu tiên Histogram thay vì Summary trong hệ thống nhiều replica vì Histogram có thể aggregate bằng sum(rate(..._bucket[5m])) trên PromQL.',
      example: `# prometheus.yml
scrape_configs:
  - job_name: 'order-service'
    metrics_path: '/actuator/prometheus'
    scrape_interval: 15s
    static_configs:
      - targets: ['order-service:8080']`,
    },
    {
      name: 'PromQL: rate() & histogram_quantile()',
      icon: '📈',
      explain:
        'rate() tính tốc độ tăng trung bình mỗi giây của Counter trong khoảng thời gian (tự xử lý counter reset khi pod restart). histogram_quantile(0.99, sum by (le) (rate(http_server_requests_seconds_bucket[5m]))) tính P99 latency chuẩn xác trên toàn bộ cụm.',
      tip: 'Khoảng thời gian trong rate([5m]) nên lớn hơn ít nhất 2-4 lần scrape_interval (ví dụ scrape 15s thì dùng [1m] hoặc [5m]).',
      example: `# P99 Latency của HTTP 2xx trong 5 phút gần nhất
histogram_quantile(
  0.99,
  sum by (le, uri) (
    rate(http_server_requests_seconds_bucket{status=~"2.."}[5m])
  )
)`,
    },
    {
      name: 'Golden Signals, RED & USE Dashboards',
      icon: '🎯',
      explain:
        'Google SRE Golden Signals gồm: Latency, Traffic, Errors, Saturation. Với Microservices dùng phương pháp RED (Rate, Errors, Duration); với Hạ tầng/CPU/Disk dùng USE (Utilization, Saturation, Errors).',
      tip: 'Đặt 4 biểu đồ Golden Signals ở hàng đầu tiên của mỗi Grafana dashboard để on-call engineer nắm tình hình trong 5 giây.',
      example: `# Error Rate (%) theo RED method
sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
/
sum(rate(http_server_requests_seconds_count[5m])) * 100`,
    },
    {
      name: 'Spring Boot Actuator + Micrometer',
      icon: '🌱',
      explain:
        'Micrometer là facade metrics mặc định của Spring Boot 3+. Chỉ cần thêm `micrometer-registry-prometheus`, dùng `@Observed` hoặc `MeterRegistry` để đo custom business metrics (ví dụ: `orders.created.total`) và bật histogram buckets.',
      tip: 'Không đưa high-cardinality tags (như userId, orderId, IP) vào Micrometer tags vì sẽ làm bùng nổ số lượng time series và sập Prometheus.',
      example: `management:
  endpoints:
    web:
      exposure:
        include: health,info,prometheus
  metrics:
    distribution:
      percentiles-histogram:
        http.server.requests: true`,
    },
    {
      name: 'OpenTelemetry Collector, W3C traceparent & Tail Sampling',
      icon: '🕸️',
      explain:
        'OpenTelemetry chuẩn hóa context propagation qua HTTP header `traceparent` (W3C Trace Context). Thay vì Head Sampling (quyết định lưu trace ngay từ đầu), OTel Collector hỗ trợ Tail Sampling: giữ lại 100% trace bị lỗi (status=ERROR) hoặc chậm (> 500ms) và chỉ sample 5% trace bình thường.',
      tip: 'Tail Sampling giúp tiết kiệm 80-90% chi phí lưu trữ Tempo/Jaeger mà không bao giờ bỏ sót trace lỗi.',
      example: `# otel-collector-config.yaml (Tail Sampling)
processors:
  tail_sampling:
    decision_wait: 10s
    policies:
      - name: errors-policy
        type: status_code
        status_code: { status_codes: [ERROR] }
      - name: slow-traces
        type: latency
        latency: { threshold_ms: 500 }`,
    },
    {
      name: 'Centralized Logging (Loki/ELK) & Multi-Window Burn-Rate Alerts',
      icon: '🔥',
      explain:
        'Structured JSON logs phải chứa `traceId` và `spanId` (tự động qua MDC của Micrometer Tracing) để nhảy thẳng từ Grafana Logs sang Trace. Thay vì alert theo ngưỡng tĩnh, dùng Multi-Window Burn-Rate (ví dụ: đốt hết 2% Error Budget trong 1 giờ VÀ 5 phút gần nhất) để báo động chính xác.',
      tip: 'Mỗi alert gửi tới PagerDuty/Slack bắt buộc phải gắn link Runbook hướng dẫn xử lý từng bước.',
      example: `# SLO 99.9% => Error Budget = 0.1% (0.001)
# Burn Rate = 14.4x sẽ đốt hết budget 30 ngày trong 2 ngày
(
  sum(rate(http_server_requests_seconds_count{status=~"5.."}[1h]))
  / sum(rate(http_server_requests_seconds_count[1h]))
) > (14.4 * 0.001)`,
    },
  ],
  demos: [
    {
      title: 'Spring Boot 3 Micrometer MeterRegistry + @Observed',
      language: 'java',
      code: `import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;
import io.micrometer.core.instrument.Timer;
import io.micrometer.observation.annotation.Observed;
import org.springframework.stereotype.Service;

@Service
public class PaymentMetricsService {

    private final Counter paymentSuccessCounter;
    private final Timer paymentLatencyTimer;

    public PaymentMetricsService(MeterRegistry registry) {
        this.paymentSuccessCounter = Counter.builder("payments.processed.total")
                .description("Total processed payments")
                .tag("provider", "stripe")
                .register(registry);

        this.paymentLatencyTimer = Timer.builder("payments.gateway.duration")
                .publishPercentileHistogram(true)
                .register(registry);
    }

    @Observed(name = "payment.execute", contextualName = "execute-payment")
    public String executePayment(String orderId) {
        return paymentLatencyTimer.record(() -> {
            // Giả lập gọi payment gateway
            paymentSuccessCounter.increment();
            return "PAID:" + orderId;
        });
    }
}`,
    },
    {
      title: 'Tính SLO Error Budget & Burn Rate đa cửa sổ',
      language: 'javascript',
      code: `function evaluateBurnRate(sloTarget, errorRate1h, errorRate5m) {
  const errorBudget = 1 - sloTarget;
  const burnRate1h = errorRate1h / errorBudget;
  const burnRate5m = errorRate5m / errorBudget;

  // Page-level alert: burn rate >= 14.4x ở cả cửa sổ 1h và 5m
  const shouldPage = burnRate1h >= 14.4 && burnRate5m >= 14.4;

  return {
    errorBudgetPct: +(errorBudget * 100).toFixed(3),
    burnRate1h: +burnRate1h.toFixed(2),
    burnRate5m: +burnRate5m.toFixed(2),
    shouldPage,
  };
}

console.log('Normal:', JSON.stringify(evaluateBurnRate(0.999, 0.0005, 0.0004)));
console.log('Incident:', JSON.stringify(evaluateBurnRate(0.999, 0.018, 0.022)));`,
    },
  ],
  codingChallenges: [
    {
      id: 'slo-burn-rate-alert',
      title: 'Đánh giá Multi-Window SLO Burn-Rate Alert',
      task: 'Viết hàm checkBurnRateAlert(sloTarget, longWindowErrorRate, shortWindowErrorRate) với sloTarget (vd 0.999). Tính errorBudget = 1 - sloTarget, longBurn = longWindowErrorRate / errorBudget, shortBurn = shortWindowErrorRate / errorBudget. Trả về { severity } là "PAGE" nếu cả longBurn >= 14.4 và shortBurn >= 14.4; "TICKET" nếu cả hai >= 6; ngược lại "OK".',
      fnName: 'checkBurnRateAlert',
      starterCode: `function checkBurnRateAlert(sloTarget, longWindowErrorRate, shortWindowErrorRate) {
  // TODO: Tính burn rate 2 cửa sổ và phân loại PAGE / TICKET / OK
  return { severity: 'OK' };
}`,
      solution: `function checkBurnRateAlert(sloTarget, longWindowErrorRate, shortWindowErrorRate) {
  const errorBudget = 1 - sloTarget;
  const longBurn = longWindowErrorRate / errorBudget;
  const shortBurn = shortWindowErrorRate / errorBudget;

  if (longBurn >= 14.4 && shortBurn >= 14.4) {
    return { severity: 'PAGE' };
  }
  if (longBurn >= 6 && shortBurn >= 6) {
    return { severity: 'TICKET' };
  }
  return { severity: 'OK' };
}`,
      hint: 'Tính errorBudget = 1 - sloTarget, sau đó chia mỗi errorRate cho errorBudget để ra burn rate. Kiểm tra ngưỡng 14.4 trước, rồi đến 6.',
      testCases: [
        {
          name: 'Cả 2 cửa sổ vượt 14.4x -> PAGE',
          args: [0.999, 0.02, 0.015],
          expected: { severity: 'PAGE' },
        },
        {
          name: 'Cả 2 cửa sổ vượt 6x nhưng dưới 14.4x -> TICKET',
          args: [0.999, 0.008, 0.007],
          expected: { severity: 'TICKET' },
        },
        {
          name: 'Chỉ 1 cửa sổ cao (spike ngắn đã qua) -> OK',
          args: [0.999, 0.02, 0.001],
          expected: { severity: 'OK' },
        },
      ],
      java: {
        starterCode: `import io.micrometer.core.instrument.MeterRegistry;

public class CheckoutMetrics {
    public CheckoutMetrics(MeterRegistry registry) {
        // TODO: Đăng ký Counter checkout.orders.total
    }
}`,
        solution: `import io.micrometer.core.instrument.Counter;
import io.micrometer.core.instrument.MeterRegistry;

public class CheckoutMetrics {
    private final Counter orderCounter;

    public CheckoutMetrics(MeterRegistry registry) {
        this.orderCounter = Counter.builder("checkout.orders.total")
                .register(registry);
    }

    public void recordOrder() {
        orderCounter.increment();
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Counter', label: 'Sử dụng Micrometer Counter' },
            { pattern: 'increment', label: 'Gọi increment() để tăng metric' },
          ],
        },
        junitTest: `@Test
void shouldIncrementCounter() {
    CheckoutMetrics m = new CheckoutMetrics(new io.micrometer.core.instrument.simple.SimpleMeterRegistry());
    m.recordOrder();
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Cẩn thận High-Cardinality Labels',
      body: 'Tuyệt đối không gắn userId, requestId hoặc email vào Prometheus/Micrometer metric labels. Mỗi giá trị unique tạo ra 1 time-series mới, dễ làm Prometheus OOM.',
    },
    {
      type: 'success',
      icon: '✅',
      title: 'Correlation ID xuyên suốt Logs & Traces',
      body: 'Khi dùng Micrometer Tracing + OpenTelemetry, traceId tự động được đưa vào SLF4J MDC, giúp bạn click từ dòng log lỗi trong Grafana Loki sang ngay Waterfall Trace.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao nên dùng Histogram thay vì Summary để đo latency trên cụm nhiều pods?',
      options: [
        'Histogram không tốn RAM ở Prometheus server',
        'Histogram có thể cộng gộp (aggregate) các buckets trên nhiều pods bằng PromQL histogram_quantile()',
        'Summary chỉ hoạt động với Python',
        'Histogram tự động gửi cảnh báo qua Slack',
      ],
      answer: 1,
      explain:
        'Summary tính quantile ở phía client nên không thể tính trung bình/cộng gộp chính xác giữa nhiều pods.',
    },
    {
      q: 'Header chuẩn W3C dùng để truyền Trace Context giữa các microservices là gì?',
      options: ['X-Request-Source', 'traceparent', 'X-Prometheus-Id', 'Authorization'],
      answer: 1,
      explain: 'W3C Trace Context sử dụng header `traceparent` chứa version, trace-id, parent-id và trace-flags.',
    },
    {
      q: 'Tail Sampling trong OpenTelemetry Collector giải quyết vấn đề gì?',
      options: [
        'Giữ lại 100% trace lỗi hoặc chậm và giảm tỉ lệ lưu trace bình thường để tối ưu chi phí',
        'Tăng tốc độ compile Java',
        'Thay thế hoàn toàn Prometheus',
        'Tự động restart pod khi CPU cao',
      ],
      answer: 0,
      explain:
        'Tail Sampling đợi trace kết thúc mới quyết định giữ hay bỏ, nên không bỏ sót trace lỗi/chậm.',
    },
    {
      q: '4 thành phần của Google SRE Golden Signals là gì?',
      options: [
        'CPU, RAM, Disk, Network',
        'Latency, Traffic, Errors, Saturation',
        'Logs, Metrics, Traces, Profiles',
        'Read, Write, Update, Delete',
      ],
      answer: 1,
      explain: 'Golden Signals gồm Latency, Traffic, Errors và Saturation.',
    },
    {
      q: 'Tại sao Multi-Window Burn-Rate Alert yêu cầu cả cửa sổ dài (1h) và cửa sổ ngắn (5m) cùng vượt ngưỡng?',
      options: [
        'Để tránh alert giả khi sự cố vừa kết thúc ở cửa sổ ngắn nhưng cửa sổ dài vẫn còn cao',
        'Vì Prometheus không hỗ trợ 1 điều kiện',
        'Để tăng số lượng alert gửi đi',
        'Để giảm độ chính xác của SLO',
      ],
      answer: 0,
      explain:
        'Kiểm tra cả cửa sổ ngắn giúp alert tự động resolve nhanh ngay khi sự cố đã được khắc phục.',
    },
  ],
};
