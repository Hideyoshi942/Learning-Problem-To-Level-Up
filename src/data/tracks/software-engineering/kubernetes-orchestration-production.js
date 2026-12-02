export default {
  slug: 'kubernetes-orchestration-production',
  order: 14,
  title: 'Kubernetes Orchestration & Production',
  emoji: '☸️',
  description: 'Vận hành ứng dụng trên Kubernetes chuẩn production: Control Plane & Pod Lifecycle, Deployments/Services/Ingress, Startup/Readiness/Liveness Probes cho Spring Boot, CPU CFS Throttling vs OOMKilled, HPA, PodDisruptionBudget, Graceful Shutdown và Helm/Kustomize.',
  project: 'Đóng gói và cấu hình Deployment chuẩn production cho microservice Spring Boot: zero-downtime rollout, tự động scale theo tải và không rớt request khi pod terminate.',
  problems: [
    'Liveness Probe kiểm tra downstream DB làm cả hệ thống restart hàng loạt (crash loop) khi DB chập chờn.',
    'CPU Limit quá thấp gây CFS Throttling làm p99 latency tăng vọt dù CPU trung bình thấp.',
    'Pod bị kill đột ngột khi rolling update khiến client nhận lỗi 502 Bad Gateway do request đang xử lý bị cắt ngang.'
  ],
  concepts: [
    {
      name: 'Control Plane & Pod Lifecycle',
      icon: '🧭',
      explain: 'Control Plane gồm kube-apiserver, etcd, kube-scheduler và controller-manager. Pod đi qua các pha: Pending -> Running -> Succeeded/Failed. Trong Running, container có thể ở trạng thái Waiting, Running hoặc Terminated.',
      tip: 'Không bao giờ tạo Pod trần (bare Pod) trên production; luôn dùng Deployment hoặc StatefulSet để có self-healing và rolling update.',
      example: 'kubectl get pods -w # Theo dõi chuyển pha Pending -> ContainerCreating -> Running'
    },
    {
      name: 'Deployments, Services & Ingress',
      icon: '🌐',
      explain: 'Deployment quản lý ReplicaSet và rolling update. Service (ClusterIP/NodePort/LoadBalancer) cung cấp DNS nội bộ ổn định trỏ tới các Pod qua label selector. Ingress (hoặc Gateway API) định tuyến HTTP/HTTPS từ bên ngoài vào Service.',
      tip: 'Dùng ReadinessGate hoặc EndpointSlice để đảm bảo Ingress chỉ gửi traffic tới Pod thực sự sẵn sàng.',
      example: 'spec:\n  selector:\n    matchLabels:\n      app: order-api'
    },
    {
      name: 'Probes cho Spring Boot (Startup, Readiness, Liveness)',
      icon: '🩺',
      explain: 'StartupProbe bảo vệ app khởi động chậm (JVM). ReadinessProbe quyết định Pod có được nhận traffic từ Service hay không (có thể check DB/Redis). LivenessProbe quyết định khi nào kubelet phải restart container.',
      tip: 'TUYỆT ĐỐI không check downstream DB/Kafka trong LivenessProbe! Nếu DB chết, Liveness fail sẽ restart toàn bộ pod một cách vô ích.',
      example: 'livenessProbe:\n  httpGet:\n    path: /actuator/health/liveness\n    port: 8080'
    },
    {
      name: 'CPU Requests/Limits (CFS Throttling) vs Memory OOMKilled',
      icon: '📊',
      explain: 'Requests dùng cho scheduler chọn Node; Limits đặt trần tài nguyên. Nếu vượt Memory Limit, kernel kill container ngay lập tức (OOMKilled - exit code 137). Nếu vượt CPU Limit, Linux CFS sẽ throttle (đóng băng thread đến chu kỳ tiếp theo) gây tăng latency.',
      tip: 'Với JVM, đặt -XX:MaxRAMPercentage=75.0 để chừa RAM cho metaspace/native memory, tránh bị OOMKilled.',
      example: 'resources:\n  requests: { cpu: "500m", memory: "512Mi" }\n  limits: { memory: "512Mi" }'
    },
    {
      name: 'HPA Autoscaling & PodDisruptionBudget',
      icon: '📈',
      explain: 'HorizontalPodAutoscaler (HPA) tự động tăng/giảm số replica dựa trên CPU/Memory hoặc custom metrics. PodDisruptionBudget (PDB) đảm bảo khi bảo trì node (drain), luôn có tối thiểu số pod khả dụng (minAvailable) để không sập dịch vụ.',
      tip: 'Luôn cấu hình PDB (ví dụ minAvailable: 2 hoặc maxUnavailable: 1) cho các service quan trọng.',
      example: 'kind: PodDisruptionBudget\nspec:\n  minAvailable: 2'
    },
    {
      name: 'Graceful Shutdown (preStop + SIGTERM)',
      icon: '🛑',
      explain: 'Khi xóa Pod, K8s gửi SIGTERM và đồng thời gỡ Pod khỏi Endpoints bất đồng bộ. Nếu app tắt ngay, request đang bay tới từ kube-proxy sẽ lỗi. Cần preStop sleep 5-10s để đợi Endpoints cập nhật xong, kết hợp server.shutdown=graceful trong Spring Boot.',
      tip: 'Đảm bảo terminationGracePeriodSeconds lớn hơn tổng thời gian preStop sleep + spring.lifecycle.timeout-per-shutdown-phase.',
      example: 'lifecycle:\n  preStop:\n    exec:\n      command: ["sh", "-c", "sleep 5"]'
    },
    {
      name: 'Helm & Kustomize',
      icon: '📦',
      explain: 'Helm là package manager dùng Go templates (values.yaml) để đóng gói và tái sử dụng chart. Kustomize có sẵn trong kubectl, dùng cơ chế overlay (base + dev/prod patches) không cần template phức tạp.',
      tip: 'Dùng Helm cho third-party stack (Prometheus, Redis); dùng Kustomize hoặc Helm chart nội bộ gọn nhẹ cho microservice của team.',
      example: 'kubectl apply -k overlays/production/'
    }
  ],
  demos: [
    {
      title: 'YAML: Spring Boot Production Deployment + Probes + preStop',
      language: 'java',
      code: `// application.yml (Spring Boot)
// server.shutdown: graceful
// spring.lifecycle.timeout-per-shutdown-phase: 20s
// management.endpoint.health.probes.enabled: true

/*
apiVersion: apps/v1
kind: Deployment
metadata:
  name: order-service
spec:
  replicas: 3
  template:
    spec:
      terminationGracePeriodSeconds: 30
      containers:
        - name: order-service
          image: ghcr.io/acme/order-service:1.4.0
          startupProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            failureThreshold: 30
            periodSeconds: 2
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            periodSeconds: 10
          lifecycle:
            preStop:
              exec:
                command: ["sh", "-c", "sleep 5"]
*/`
    },
    {
      title: 'JS: Mô phỏng công thức tính số Replica của HPA',
      language: 'javascript',
      code: `function calculateDesiredReplicas(currentReplicas, currentMetric, targetMetric, minReplicas, maxReplicas) {
  if (targetMetric <= 0) return currentReplicas;
  const raw = Math.ceil(currentReplicas * (currentMetric / targetMetric));
  return Math.max(minReplicas, Math.min(maxReplicas, raw));
}

console.log('CPU 90% / target 50% (cur=2):', calculateDesiredReplicas(2, 90, 50, 2, 10));
console.log('CPU 20% / target 50% (cur=4):', calculateDesiredReplicas(4, 20, 50, 2, 10));`
    }
  ],
  codingChallenges: [
    {
      id: 'k8s-hpa-replicas',
      title: 'Tính số Replica mong muốn cho Kubernetes HPA',
      task: 'Viết hàm calcHpaReplicas(currentReplicas, currentCpu, targetCpu, minReplicas, maxReplicas) theo công thức chuẩn của K8s HPA: desired = Math.ceil(currentReplicas * (currentCpu / targetCpu)), sau đó kẹp trong khoảng [minReplicas, maxReplicas]. Nếu targetCpu <= 0 hoặc currentReplicas <= 0 thì trả về minReplicas.',
      fnName: 'calcHpaReplicas',
      starterCode: `function calcHpaReplicas(currentReplicas, currentCpu, targetCpu, minReplicas, maxReplicas) {
  // TODO: Tính số replica theo công thức HPA và kẹp trong [minReplicas, maxReplicas]
  return minReplicas;
}`,
      solution: `function calcHpaReplicas(currentReplicas, currentCpu, targetCpu, minReplicas, maxReplicas) {
  if (targetCpu <= 0 || currentReplicas <= 0) {
    return minReplicas;
  }
  const desired = Math.ceil(currentReplicas * (currentCpu / targetCpu));
  return Math.max(minReplicas, Math.min(maxReplicas, desired));
}`,
      hint: 'Dùng Math.ceil(currentReplicas * (currentCpu / targetCpu)) rồi dùng Math.max(minReplicas, Math.min(maxReplicas, desired)).',
      testCases: [
        { name: 'Scale up khi CPU vượt target', args: [2, 90, 50, 2, 10], expected: 4 },
        { name: 'Bị chặn bởi maxReplicas', args: [6, 100, 50, 2, 10], expected: 10 },
        { name: 'Scale down nhưng không thấp hơn minReplicas', args: [4, 10, 50, 2, 10], expected: 2 },
        { name: 'targetCpu <= 0 trả về minReplicas', args: [4, 50, 0, 2, 10], expected: 2 }
      ],
      java: {
        starterCode: `public class HpaCalculator {
    public static int calcHpaReplicas(int currentReplicas, double currentCpu, double targetCpu, int minReplicas, int maxReplicas) {
        // TODO: Tính số replica theo công thức HPA
        return minReplicas;
    }
}`,
        solution: `public class HpaCalculator {
    public static int calcHpaReplicas(int currentReplicas, double currentCpu, double targetCpu, int minReplicas, int maxReplicas) {
        if (targetCpu <= 0 || currentReplicas <= 0) {
            return minReplicas;
        }
        int desired = (int) Math.ceil(currentReplicas * (currentCpu / targetCpu));
        return Math.max(minReplicas, Math.min(maxReplicas, desired));
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'Math', label: 'Sử dụng Math.ceil / Math.max / Math.min' },
            { pattern: 'desired', label: 'Tính biến desired' },
            { pattern: 'minReplicas', label: 'Giới hạn bởi minReplicas' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class HpaCalculatorTest {
    @Test
    void testHpaScaling() {
        assertEquals(4, HpaCalculator.calcHpaReplicas(2, 90, 50, 2, 10));
        assertEquals(10, HpaCalculator.calcHpaReplicas(6, 100, 50, 2, 10));
        assertEquals(2, HpaCalculator.calcHpaReplicas(4, 10, 50, 2, 10));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Không check Database trong Liveness Probe',
      body: 'Nếu Database gặp sự cố tạm thời 5 giây và Liveness Probe trả về DOWN, Kubernetes sẽ restart toàn bộ các Pod. Việc này không sửa được DB mà còn làm mất cache và tăng tải khởi động lại.'
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Graceful Shutdown cần cả preStop lẫn server.shutdown=graceful',
      body: 'preStop sleep giúp kube-proxy và Ingress kịp gỡ IP của Pod khỏi danh sách nhận traffic trước khi Spring Boot ngừng nhận connection mới.'
    }
  ],
  quiz: [
    {
      q: 'Probe nào của Kubernetes quyết định việc gỡ Pod ra khỏi Service Endpoints mà KHÔNG restart container?',
      options: [
        'LivenessProbe',
        'ReadinessProbe',
        'StartupProbe',
        'TerminationProbe'
      ],
      answer: 1,
      explain: 'ReadinessProbe fail sẽ tạm thời ngắt traffic vào Pod nhưng không restart container.'
    },
    {
      q: 'Điều gì xảy ra khi container sử dụng vượt quá Memory Limit trên Kubernetes?',
      options: [
        'Container bị throttle nhẹ giống CPU',
        'Kubernetes tự động tăng RAM cho Node',
        'Container bị kernel kill với trạng thái OOMKilled (exit code 137)',
        'Pod chuyển sang trạng thái Succeeded'
      ],
      answer: 2,
      explain: 'Memory là tài nguyên không thể nén; vượt limit sẽ bị OOMKiller chấm dứt ngay lập tức.'
    },
    {
      q: 'Tại sao cần thêm preStop sleep (ví dụ 5s) trước khi ứng dụng xử lý SIGTERM?',
      options: [
        'Để đợi Kubernetes cập nhật Endpoints/Ingress xong, tránh gửi request mới vào Pod đang tắt',
        'Để tăng tốc độ compile Java',
        'Để xóa log cũ trên đĩa',
        'Vì Kubernetes không hỗ trợ SIGTERM'
      ],
      answer: 0,
      explain: 'Việc gửi SIGTERM và cập nhật iptables/Endpoints diễn ra bất đồng bộ, nên sleep vài giây giúp tránh rớt request.'
    },
    {
      q: 'PodDisruptionBudget (PDB) dùng để làm gì?',
      options: [
        'Giới hạn chi phí hóa đơn cloud hàng tháng',
        'Đảm bảo số lượng Pod tối thiểu luôn khả dụng khi có sự kiện bảo trì chủ động như drain node',
        'Tự động build Docker image',
        'Thay thế HorizontalPodAutoscaler'
      ],
      answer: 1,
      explain: 'PDB bảo vệ tính sẵn sàng của dịch vụ trước các gián đoạn có chủ đích (voluntary disruptions).'
    },
    {
      q: 'Dấu hiệu phổ biến khi đặt CPU Limit quá chặt cho ứng dụng Java trên Kubernetes là gì?',
      options: [
        'CFS Throttling làm p99 latency tăng cao dù CPU trung bình trông vẫn thấp',
        'Container bị OOMKilled ngay lập tức',
        'Pod tự động đổi sang dùng UDP',
        'Helm chart không thể cài đặt'
      ],
      answer: 0,
      explain: 'Linux Completely Fair Scheduler (CFS) đóng băng tiến trình khi hết quota CPU trong chu kỳ 100ms, gây spike latency.'
    }
  ]
};
