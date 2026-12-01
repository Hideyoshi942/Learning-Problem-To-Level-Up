export default {
  slug: 'linux-docker-containers',
  order: 11,
  emoji: '🐳',
  title: 'Linux, Docker & Containers',
  subtitle: 'Làm chủ tiến trình Linux, mạng container, Multi-stage Dockerfile cho Java/Spring & JVM memory',
  overview:
    'Hầu hết sự cố production của backend service (OOMKilled 137, 502 Bad Gateway khi deploy, container không tắt kịp, DNS timeout) đều bắt nguồn từ việc thiếu hiểu biết về Linux process signals, cgroups memory limits và cách đóng gói Docker image chuẩn.',
  concepts: [
    {
      title: '1. Linux Processes & SIGTERM Graceful Shutdown',
      summary:
        'Khi Kubernetes hoặc Docker dừng container, nó gửi SIGTERM (15) để app đóng kết nối đang chạy, rồi mới gửi SIGKILL (9) sau grace period (mặc định 10-30s).',
      keyPoints: [
        'PID 1 trong container chịu trách nhiệm nhận signal. Nếu dùng shell form (`CMD java -jar app.jar`), `/bin/sh` là PID 1 và không forward SIGTERM cho Java!',
        'Luôn dùng exec form: `ENTRYPOINT ["java", "-jar", "app.jar"]` để JVM là PID 1.',
        'Spring Boot 2.3+ hỗ trợ `server.shutdown=graceful` và `spring.lifecycle.timeout-per-shutdown-phase=20s` để hoàn thành request đang xử lý trước khi tắt.'
      ],
      tradeoff: 'Graceful shutdown kéo dài thời gian rolling update thêm vài giây, nhưng loại bỏ hoàn toàn lỗi 502/Connection Reset cho người dùng đang gửi request.'
    },
    {
      title: '2. Linux Networking Debug (ss, curl, dig)',
      summary:
        'Khi service không kết nối được DB hoặc API khác trong container, cần 3 công cụ cốt lõi: ss/netstat (port), dig/nslookup (DNS), curl -v (HTTP/TLS).',
      keyPoints: [
        '`ss -tulpn`: kiểm tra process nào đang listen trên port nào (ví dụ app bind `127.0.0.1:8080` thay vì `0.0.0.0:8080` khiến bên ngoài container không gọi được).',
        '`dig +short db.internal` hoặc `getent hosts db`: kiểm tra Docker/K8s DNS resolution.',
        '`curl -v --connect-timeout 3 http://service:8080/health`: tách biệt lỗi DNS, lỗi TCP handshake, lỗi TLS hay lỗi HTTP 5xx.'
      ],
      tradeoff: 'Image production tối giản (Distroless/Alpine) thường không cài sẵn curl/dig; có thể dùng `kubectl debug` ephemeral container hoặc `/dev/tcp` khi cần.'
    },
    {
      title: '3. Multi-stage Dockerfile cho Java / Spring Boot',
      summary:
        'Tách stage build (chứa JDK, Maven/Gradle, source code) khỏi stage runtime (chỉ chứa JRE/Distroless và file JAR) để giảm kích thước image từ ~800MB xuống ~180MB và giảm bề mặt tấn công.',
      keyPoints: [
        'Stage 1 (`builder`): copy `pom.xml` / `build.gradle` và tải dependencies trước khi copy `src/` để tận dụng Docker layer cache.',
        'Stage 2 (`runtime`): dùng `gcr.io/distroless/java21-debian12:nonroot` hoặc `eclipse-temurin:21-jre-alpine` với user non-root.',
        'Không bao giờ chạy container với `root` user trong production để hạn chế leo thang đặc quyền nếu app bị RCE.'
      ],
      tradeoff: 'Distroless không có shell (`/bin/sh`), an toàn hơn nhưng khó debug trực tiếp bằng `docker exec -it`.'
    },
    {
      title: '4. JVM Memory trong Container (-XX:MaxRAMPercentage)',
      summary:
        'JVM hiện đại (Java 11+) tự nhận diện cgroups memory limit, nhưng mặc định chỉ lấy tối đa ~25% RAM container cho Heap (`MaxRAMPercentage=25.0`), gây lãng phí lớn.',
      keyPoints: [
        'Đặt `-XX:MaxRAMPercentage=75.0` (hoặc 70-80%) để JVM dùng phần lớn RAM container cho Heap, chừa 20-25% cho Metaspace, Thread Stacks, Direct Memory và OS.',
        'Ví dụ container limit 1GB: Heap ~750MB, phần còn lại ~250MB cho non-heap. Nếu đặt 95%, app sẽ bị Linux OOM Killer giết (Exit Code 137).',
        'Luôn đặt `resources.limits.memory` trong Kubernetes/Docker Compose khớp với tính toán JVM.'
      ],
      tradeoff: 'Tăng MaxRAMPercentage giúp giảm tần suất GC nhưng nếu ứng dụng dùng nhiều Netty Direct Buffer hoặc nhiều thread, cần hạ xuống 65-70%.'
    },
    {
      title: '5. Docker Compose Healthchecks & Dependency Ordering',
      summary:
        '`depends_on: [postgres]` chỉ đợi container Postgres khởi động, KHÔNG đợi Postgres sẵn sàng nhận query. Cần `healthcheck` + `condition: service_healthy`.',
      keyPoints: [
        'Postgres healthcheck: `test: ["CMD-SHELL", "pg_isready -U postgres"]` với `interval: 5s`, `retries: 5`.',
        'App healthcheck: `GET /actuator/health/readiness` để orchestrator biết khi nào app thực sự sẵn sàng nhận traffic.',
        'Phân biệt Liveness probe (app còn sống không -> restart nếu treo) và Readiness probe (app đã sẵn sàng nhận request chưa -> gỡ khỏi Load Balancer nếu chưa).'
      ],
      tradeoff: 'Healthcheck quá dày (mỗi 1s) hoặc query DB nặng trong `/health` sẽ tự tạo tải giả lên hệ thống.'
    }
  ],
  demos: [
    {
      title: 'Multi-stage Dockerfile chuẩn Production cho Spring Boot (Java 21)',
      language: 'dockerfile',
      code: `# Stage 1: Build JAR
FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /app
COPY gradlew settings.gradle build.gradle ./
COPY gradle ./gradle
RUN ./gradlew dependencies --no-daemon

COPY src ./src
RUN ./gradlew bootJar --no-daemon

# Stage 2: Minimal Non-Root Runtime
FROM gcr.io/distroless/java21-debian12:nonroot
WORKDIR /app
COPY --from=builder /app/build/libs/*.jar app.jar

EXPOSE 8080
# Exec form ensures Java is PID 1 and receives SIGTERM
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-XX:+UseG1GC", "-jar", "app.jar"]`
    },
    {
      title: 'Mô phỏng Graceful Shutdown vs Abrupt Kill (JS Sync Demo)',
      language: 'javascript',
      code: `function simulateShutdown(inFlightRequests, gracePeriodMs, gracefulEnabled) {
  if (!gracefulEnabled) {
    return {
      exitCode: 137,
      droppedRequests: inFlightRequests.length,
      note: 'SIGKILL immediately dropped all active requests (502 Bad Gateway).'
    };
  }
  const completed = inFlightRequests.filter(r => r.remainingMs <= gracePeriodMs);
  const dropped = inFlightRequests.filter(r => r.remainingMs > gracePeriodMs);
  return {
    exitCode: 0,
    completedCount: completed.length,
    droppedRequests: dropped.length,
    note: dropped.length === 0 ? 'Clean graceful shutdown!' : 'Some slow requests exceeded grace period.'
  };
}

const active = [{ id: 'req-1', remainingMs: 400 }, { id: 'req-2', remainingMs: 1800 }];
console.log('Abrupt:', simulateShutdown(active, 5000, false));
console.log('Graceful:', simulateShutdown(active, 5000, true));`
    }
  ],
  interactive: {
    title: 'JVM Container Heap Calculator',
    description: 'Nhập tổng RAM của Container (MB, ví dụ: 512, 1024, 2048, 4096) để tính phân bổ Heap (-XX:MaxRAMPercentage=75.0) và vùng nhớ an toàn cho Non-Heap/OS:',
    placeholder: '1024',
    run: (val) => {
      const totalMb = Number(val);
      if (!Number.isFinite(totalMb) || totalMb < 128) {
        return 'Vui lòng nhập dung lượng RAM hợp lệ (>= 128 MB), ví dụ: 1024.';
      }
      const heapMb = Math.round(totalMb * 0.75);
      const nonHeapMb = totalMb - heapMb;
      const risk = totalMb < 512 ? '⚠️ RAM < 512MB dễ gặp OOMKilled với Spring Boot.' : '✅ Cấu hình an toàn cho production.';
      return `Container Limit: ${totalMb} MB\n- JVM Heap (75%): ${heapMb} MB (-XX:MaxRAMPercentage=75.0)\n- Non-Heap + Metaspace + OS (25%): ${nonHeapMb} MB\n${risk}`;
    }
  },
  codingChallenges: [
    {
      id: 'docker-jvm-shutdown-fix',
      fnName: 'buildContainerCommand',
      title: 'Sửa lỗi Graceful Shutdown & JVM Memory trong cấu hình Container',
      difficulty: 'Middle',
      description:
        'Hoàn thiện hàm `buildContainerCommand(memoryMb, gracefulTimeoutSec)` trả về cấu hình chuẩn: dùng exec form (mảng chuỗi), đặt `-XX:MaxRAMPercentage=75.0`, và bật `--server.shutdown=graceful` với `--spring.lifecycle.timeout-per-shutdown-phase=<sec>s`.',
      starterCode: `function buildContainerCommand(memoryMb, gracefulTimeoutSec) {
  // TODO: Trả về object { memoryLimitMb, cmd: [...], usesExecForm: true }
  return {
    memoryLimitMb: memoryMb,
    cmd: [],
    usesExecForm: false
  };
}`,
      solution: `function buildContainerCommand(memoryMb, gracefulTimeoutSec) {
  return {
    memoryLimitMb: memoryMb,
    cmd: [
      'java',
      '-XX:MaxRAMPercentage=75.0',
      '-jar',
      'app.jar',
      '--server.shutdown=graceful',
      \`--spring.lifecycle.timeout-per-shutdown-phase=\${gracefulTimeoutSec}s\`
    ],
    usesExecForm: true
  };
}`,
      testCases: [
        {
          name: 'Spring Boot 1024MB graceful 20s',
          args: [1024, 20],
          expected: {
            memoryLimitMb: 1024,
            cmd: [
              'java',
              '-XX:MaxRAMPercentage=75.0',
              '-jar',
              'app.jar',
              '--server.shutdown=graceful',
              '--spring.lifecycle.timeout-per-shutdown-phase=20s'
            ],
            usesExecForm: true
          }
        }
      ]
    }
  ],
  quiz: [
    {
      q: 'Vì sao dùng shell form `CMD java -jar app.jar` trong Dockerfile khiến ứng dụng không nhận được SIGTERM?',
      options: [
        'Java không hỗ trợ SIGTERM trên Linux',
        '/bin/sh trở thành PID 1 và không tự động forward SIGTERM xuống tiến trình Java con',
        'Docker không gửi SIGTERM cho container dùng CMD',
        'File JAR bị khóa bởi root user'
      ],
      answer: 1,
      explain: 'Khi dùng shell form, `/bin/sh -c` là PID 1. Docker gửi SIGTERM tới PID 1, và `/bin/sh` mặc định không chuyển tiếp signal đó tới child process.'
    },
    {
      q: 'Container có memory limit 2GB, không cấu hình `-XX:MaxRAMPercentage`. Mặc định JVM (Java 17/21) cấp tối đa bao nhiêu Heap?',
      options: ['Khoảng 25% (~512MB)', 'Khoảng 50% (~1GB)', 'Khoảng 75% (~1.5GB)', '100% (~2GB)'],
      answer: 0,
      explain: 'Mặc định JVM đặt MaxRAMPercentage=25.0, chỉ dùng 1/4 RAM của container cho Heap, gây lãng phí 75% RAM còn lại.'
    },
    {
      q: 'Lệnh nào giúp kiểm tra xem ứng dụng trong container có đang listen trên `0.0.0.0:8080` hay `127.0.0.1:8080`?',
      options: ['dig +short localhost', 'ss -tulpn', 'df -h', 'chmod +x'],
      answer: 1,
      explain: '`ss -tulpn` hiển thị các TCP/UDP socket đang listening kèm địa chỉ IP, port và PID/tên process.'
    },
    {
      q: 'Trong Docker Compose, thuộc tính nào đảm bảo app chỉ khởi động sau khi PostgreSQL thực sự sẵn sàng nhận query?',
      options: [
        'depends_on: [postgres]',
        'restart: always',
        'depends_on với condition: service_healthy kết hợp healthcheck pg_isready',
        'expose: ["5432"]'
      ],
      answer: 2,
      explain: '`depends_on` thông thường chỉ đợi container start; phải kết hợp `healthcheck` (`pg_isready`) và `condition: service_healthy`.'
    }
  ]
};
