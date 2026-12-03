export default {
  'solution-architect:architecture-styles': [
    {
      name: 'ArchUnit',
      category: 'Architecture Testing',
      whenToUse: 'Dùng trong Modular Monolith hoặc Hexagonal Architecture để kiểm chứng ranh giới module và chiều phụ thuộc (dependency rule) tự động trong CI.',
      usage: `slices().matching("com.app.modules.(*)..")
  .should().notDependOnEachOther()
  .check(importedClasses);
layeredArchitecture().consideringAllDependencies()
  .layer("Domain").definedBy("..domain..")
  .whereLayer("Domain").mayNotAccessAnyLayer();`,
      pitfall: 'Chỉ cấu hình rule trên package tên chung mà không gắn vào CI gate sẽ khiến dev vô tình gọi chéo internal repository giữa các module.',
    },
    {
      name: 'Spring Modulith',
      category: 'Modular Monolith',
      whenToUse: 'Phù hợp khi xây Modular Monolith trên JVM cần cô lập package nội bộ, giao tiếp qua Domain Event trong transaction và sẵn sàng tách thành microservice sau này.',
      usage: `@ApplicationModule(allowedDependencies = { "shared", "inventory::api" })
@ApplicationModuleListener
void on(OrderPaidEvent event) {
  shipmentService.schedule(event.orderId());
}`,
      pitfall: 'Quên tách DB schema/table ownership theo từng module hoặc vẫn JOIN trực tiếp bảng của module khác sẽ làm mất khả năng tách dịch vụ về sau.',
    },
    {
      name: 'Dapr (Distributed Application Runtime)',
      category: 'Microservices Sidecar',
      whenToUse: 'Dùng cho kiến trúc Microservices/Event-Driven đa ngôn ngữ muốn chuẩn hóa Pub/Sub, State Store, Retry và Service Invocation qua sidecar API.',
      usage: `apiVersion: dapr.io/v1alpha1
kind: Component
metadata: { name: order-pubsub }
spec:
  type: pubsub.kafka
  version: v1`,
      pitfall: 'Thêm sidecar cho mọi service nhỏ làm tăng network hop và overhead RAM/CPU; không nên dùng Dapr nếu team chỉ dùng thuần 1 stack đồng nhất.',
    },
  ],

  'solution-architect:nfr-capacity-tradeoffs': [
    {
      name: 'OpenSLO',
      category: 'SLO Specification',
      whenToUse: 'Dùng để định nghĩa SLI, SLO và Error Budget dưới dạng YAML versioned trong Git thay vì chỉ ghi trên slide hoặc Confluence rời rạc.',
      usage: `apiVersion: openslo/v1
kind: SLO
metadata: { name: checkout-availability }
spec:
  budgetingMethod: Occurrences
  objectives: [{ target: 0.999, timeWindow: [{ duration: 30d }] }]`,
      pitfall: 'Đặt SLO 99.99% theo cảm tính cho mọi service sẽ đốt chi phí Multi-Region và chặn tốc độ release khi hết Error Budget.',
    },
    {
      name: 'Sloth (Prometheus SLO Generator)',
      category: 'Error Budget Alerting',
      whenToUse: 'Sinh tự động Prometheus Multi-window Multi-burn-rate alerts để cảnh báo đúng lúc Error Budget bị tiêu hao bất thường mà không gây alert fatigue.',
      usage: `sloth generate -i ./slos/checkout.yml -o ./rules/checkout-alerts.yml
# Sinh rule burn-rate: page ngay khi đốt 2% budget trong 1h
# hoặc tạo ticket khi đốt 5% budget trong 6h`,
      pitfall: 'Alert dựa trên static CPU > 80% thay vì SLO burn rate khiến team on-call bị đánh thức liên tục dù user không hề gặp lỗi.',
    },
    {
      name: 'Grafana k6',
      category: 'Capacity & Tail Latency Test',
      whenToUse: 'Dùng để kiểm chứng capacity model, p95/p99 tail latency và ngưỡng bão hòa (saturation point) trước các đợt peak traffic.',
      usage: `export const options = {
  scenarios: { peak: { executor: 'constant-arrival-rate', rate: 500, duration: '5m', preAllocatedVUs: 100 } },
  thresholds: { http_req_duration: ['p(99)<350'], http_req_failed: ['rate<0.001'] },
};`,
      pitfall: 'Chạy load test từ cùng 1 subnet với server hoặc dùng payload quá nhỏ sẽ cho kết quả p99 ảo, bỏ sót nghẽn network và connection pool.',
    },
  ],

  'solution-architect:cloud-infra-architecture': [
    {
      name: 'AWS VPC Multi-Tier (Terraform)',
      category: 'Cloud Networking',
      whenToUse: 'Thiết kế hạ tầng VPC chuẩn Zero-Trust phân tách Public Subnet (ALB/NAT), Private Subnet (App) và Isolated Subnet (DB không ra internet).',
      usage: `module "vpc" {
  source             = "terraform-aws-modules/vpc/aws"
  azs                = ["ap-southeast-1a", "ap-southeast-1b", "ap-southeast-1c"]
  private_subnets    = ["10.0.11.0/24", "10.0.12.0/24", "10.0.13.0/24"]
  database_subnets   = ["10.0.21.0/24", "10.0.22.0/24", "10.0.23.0/24"]
  enable_nat_gateway = true
}`,
      pitfall: 'Dùng 1 NAT Gateway duy nhất cho cả 3 AZ (single_nat_gateway = true) trên production tạo Single Point of Failure và phát sinh phí cross-AZ data transfer.',
    },
    {
      name: 'CloudFront + Origin Access Control (OAC)',
      category: 'CDN & Edge Caching',
      whenToUse: 'Giảm 60-80% tải cho Origin và cải thiện TTFB toàn cầu bằng cách cache static assets/read API tại Edge PoPs, chặn truy cập trực tiếp vào Origin.',
      usage: `resource "aws_cloudfront_origin_access_control" "assets" {
  name                              = "prod-assets-oac"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}`,
      pitfall: 'Quên đặt Cache-Control phù hợp hoặc để lẫn header Authorization/Cookie vào cache key sẽ làm Cache Hit Ratio tụt xuống gần 0%.',
    },
    {
      name: 'AWS Route 53 Health Check & Failover',
      category: 'Multi-Region Routing',
      whenToUse: 'Điều hướng DNS tự động giữa Primary Region và Secondary Region khi triển khai mô hình Active-Passive hoặc Geo-Latency routing.',
      usage: `resource "aws_route53_record" "api_primary" {
  zone_id        = var.zone_id
  name           = "api.example.com"
  type           = "A"
  set_identifier = "primary-ap-southeast-1"
  failover_routing_policy { type = "PRIMARY" }
  health_check_id = aws_route53_health_check.primary.id
}`,
      pitfall: 'Đặt DNS TTL quá cao (300s-3600s) khiến client cache IP cũ rất lâu sau khi Route 53 đã chuyển failover, làm tăng RTO thực tế.',
    },
  ],

  'solution-architect:adr-rfc-tech-spec': [
    {
      name: 'MADR / adr-tools',
      category: 'ADR Management',
      whenToUse: 'Lưu Architecture Decision Records dạng Markdown ngay trong thư mục docs/adr của repository để mọi quyết định kiến trúc đều được review qua PR.',
      usage: `adr init docs/adr
adr new "Use Transactional Outbox with Debezium for Order Events"
adr new -s 0003 "Migrate Session Store from Sticky Session to Redis"
# Status: Proposed -> Accepted -> Superseded by ADR-0007`,
      pitfall: 'Sửa đè hoặc xóa ADR cũ khi đổi kiến trúc làm mất lịch sử bối cảnh; luôn giữ ADR cũ và đánh dấu Superseded by ADR mới.',
    },
    {
      name: 'Structurizr DSL (C4 Model)',
      category: 'Architecture as Code',
      whenToUse: 'Vẽ sơ đồ System Context, Container và Component bằng code trong Git để đồng bộ tài liệu kiến trúc khi hệ thống thay đổi.',
      usage: `workspace {
  model {
    user = person "Customer"
    sys = softwareSystem "Payment Platform" {
      api = container "Payment API" "Spring Boot"
      db = container "Ledger DB" "PostgreSQL"
      api -> db "Reads/Writes via JDBC"
    }
  }
}`,
      pitfall: 'Vẽ sơ đồ chi tiết đến từng class/method trong C4 làm tài liệu lỗi thời chỉ sau vài tuần; chỉ nên dừng ở mức Container/Component cốt lõi.',
    },
    {
      name: 'Backstage TechDocs & Catalog',
      category: 'RFC & Architecture Portal',
      whenToUse: 'Tập trung RFC, Tech Spec, API docs (OpenAPI/AsyncAPI) và Ownership metadata của toàn tổ chức vào một Developer Portal thống nhất.',
      usage: `apiVersion: backstage.io/v1alpha1
kind: Component
metadata:
  name: billing-service
  annotations: { backstage.io/techdocs-ref: dir:. }
spec: { type: service, lifecycle: production, owner: squad-payments }`,
      pitfall: 'Không gắn RFC/ADR với team owner rõ ràng dẫn đến "tài liệu mồ côi" không ai cập nhật hoặc duyệt các thay đổi breaking change.',
    },
  ],

  'solution-architect:legacy-migration': [
    {
      name: 'NGINX / Envoy Strangler Proxy',
      category: 'Strangler Fig Pattern',
      whenToUse: 'Chuyển dần từng route hoặc feature từ Legacy Monolith sang Service mới ở lớp biên mà không làm gián đoạn client hay phải Big Bang Rewrite.',
      usage: `location /api/v2/invoices {
  proxy_pass http://new-invoice-service;
}
location / {
  proxy_pass http://legacy-monolith;
}`,
      pitfall: 'Chuyển route sang service mới nhưng cả Legacy và Service mới vẫn cùng ghi vào 1 bảng DB chia sẻ mà không có ownership ranh giới dữ liệu.',
    },
    {
      name: 'Flyway (Expand-and-Contract)',
      category: 'Zero-Downtime DB Migration',
      whenToUse: 'Thực hiện đổi tên/tách cột hoặc đổi kiểu dữ liệu trên bảng lớn production qua các bước Expand -> Backfill -> Dual-Write -> Contract.',
      usage: `-- V12__expand_customer_full_name.sql (Non-blocking)
ALTER TABLE customers ADD COLUMN full_name VARCHAR(255) NULL;
-- Chi DROP cot cu (Contract) o V15 sau khi 100% app instances da deploy ban moi
CREATE INDEX CONCURRENTLY idx_customers_email ON customers(email);`,
      pitfall: 'Chạy ALTER TABLE ADD COLUMN NOT NULL DEFAULT hoặc CREATE INDEX không có CONCURRENTLY trên bảng triệu dòng gây lock toàn bảng và downtime.',
    },
    {
      name: 'OpenFeature (Feature Flag SDK)',
      category: 'Branch by Abstraction',
      whenToUse: 'Bọc abstraction quanh legacy logic, bật implementation mới theo % traffic hoặc danh sách tenant thử nghiệm và rollback tức thì nếu có lỗi.',
      usage: `const client = OpenFeature.getClient('pricing-engine');
const useNewEngine = await client.getBooleanValue('use-v2-pricing', false, {
  targetingKey: tenantId,
  tier: 'canary',
});`,
      pitfall: 'Không dọn dẹp feature flags cũ sau khi migrate xong tạo ra hàng trăm nhánh rẽ chết (flag debt) khiến code khó bảo trì và test.',
    },
  ],

  'solution-architect:data-architecture-streaming': [
    {
      name: 'Debezium PostgreSQL Connector',
      category: 'Change Data Capture (CDC)',
      whenToUse: 'Stream thay đổi dữ liệu (INSERT/UPDATE/DELETE) từ Write-Ahead Log (WAL) của OLTP PostgreSQL sang Kafka theo thời gian thực không gây tải query.',
      usage: `{
  "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
  "plugin.name": "pgoutput",
  "slot.name": "debezium_orders_slot",
  "table.include.list": "public.orders,public.outbox_events"
}`,
      pitfall: 'Không giám sát kích thước replication slot khi connector bị chết lâu ngày sẽ làm WAL phình đầy ổ đĩa và làm sập Primary PostgreSQL.',
    },
    {
      name: 'Confluent Schema Registry',
      category: 'Streaming Data Governance',
      whenToUse: 'Ép data contract giữa Producers và Consumers trong Kafka bằng Avro/Protobuf với chế độ kiểm tra tương thích BACKWARD hoặc FULL.',
      usage: `curl -X PUT http://schema-registry:8081/config/orders-events-value \\
  -H "Content-Type: application/vnd.schemaregistry.v1+json" \\
  -d '{"compatibility": "BACKWARD_TRANSITIVE"}'`,
      pitfall: 'Tắt compatibility check hoặc xóa field bắt buộc trong event đang chạy sẽ làm gãy toàn bộ downstream Flink/Spark và OLAP consumers.',
    },
    {
      name: 'Apache Iceberg',
      category: 'Data Lakehouse Format',
      whenToUse: 'Lưu trữ dữ liệu phân tích quy mô PB trên Object Storage (S3/GCS) với ACID transactions, schema evolution và time travel query.',
      usage: `CREATE TABLE lakehouse.orders_fact (
  order_id STRING, tenant_id STRING, total DECIMAL(12,2), created_at TIMESTAMP
) USING iceberg
PARTITIONED BY (days(created_at), bucket(16, tenant_id));`,
      pitfall: 'Streaming ghi file liên tục tạo hàng triệu small files (Parquet) nếu không chạy compaction job định kỳ sẽ khiến query Trino/Spark chậm đi hàng chục lần.',
    },
  ],

  'solution-architect:multi-tenant-saas-architecture': [
    {
      name: 'PostgreSQL Row-Level Security (RLS)',
      category: 'Tenant Data Isolation',
      whenToUse: 'Áp dụng cho mô hình Pool (shared DB/shared table) để database tự động chặn rò rỉ dữ liệu chéo ngay cả khi code tầng app quên WHERE tenant_id.',
      usage: `ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON invoices
  USING (tenant_id = current_setting('app.current_tenant', true)::uuid);`,
      pitfall: 'Kết nối DB bằng user là table owner/superuser (khi quên FORCE) hoặc quên RESET/SET lại app.current_tenant khi dùng connection pool sẽ gây rò rỉ dữ liệu giữa các tenant.',
    },
    {
      name: 'PgBouncer (Transaction Pooling)',
      category: 'Connection Isolation',
      whenToUse: 'Quản lý hàng nghìn kết nối từ microservices tới PostgreSQL trong kiến trúc Multi-Tenant Pool hoặc Bridge mà không làm cạn max_connections.',
      usage: `[pgbouncer]
pool_mode = transaction
max_client_conn = 5000
default_pool_size = 50
reserve_pool_size = 10`,
      pitfall: 'Dùng SET SESSION app.current_tenant ở chế độ transaction pooling của PgBouncer sẽ làm biến session bị dính sang request của tenant khác; phải dùng SET LOCAL trong transaction.',
    },
    {
      name: 'Envoy Global Rate Limit + Redis',
      category: 'Noisy Neighbor Protection',
      whenToUse: 'Bảo vệ hạ tầng dùng chung khỏi 1 tenant gửi request ồ ạt bằng quota động theo Tenant ID và gói cước (Free/Pro/Enterprise).',
      usage: `descriptors:
  - key: tenant_id
    value: enterprise-acme
    rate_limit: { unit: minute, requests_per_unit: 10000 }
  - key: tenant_id
    rate_limit: { unit: minute, requests_per_unit: 300 }`,
      pitfall: 'Chỉ giới hạn RPS ở API Gateway mà không giới hạn worker queue concurrency hoặc DB query timeout vẫn khiến 1 job nặng làm nghẽn toàn bộ tenant khác.',
    },
  ],

  'solution-architect:zero-trust-security-architecture': [
    {
      name: 'SPIFFE / SPIRE',
      category: 'Workload Identity & mTLS',
      whenToUse: 'Cấp định danh mật mã chuẩn (X.509 SVID ngắn hạn) cho từng pod/service trong Zero-Trust mesh thay cho IP whitelist hoặc static secret.',
      usage: `spire-server entry create \\
  -spiffeID spiffe://prod.internal/ns/payments/sa/checkout \\
  -parentID spiffe://prod.internal/spire/agent/k8s_psat/eks-prod \\
  -selector k8s:ns:payments -selector k8s:sa:checkout`,
      pitfall: 'Chỉ kiểm tra chứng chỉ mTLS hợp lệ (AuthN) mà không kiểm tra SPIFFE ID cụ thể (AuthZ) vẫn cho phép 1 service bị chiếm quyền gọi sang service nhạy cảm khác.',
    },
    {
      name: 'HashiCorp Vault (Dynamic Secrets)',
      category: 'Secrets Management',
      whenToUse: 'Loại bỏ mật khẩu DB tĩnh trong .env bằng cách cấp credentials động theo TTL ngắn (1h-24h) và tự động thu hồi khi pod tắt.',
      usage: `vault write database/roles/checkout-rw \\
  db_name=orders-postgres \\
  creation_statements="CREATE ROLE \\"{{name}}\\" WITH LOGIN PASSWORD '{{password}}' VALID UNTIL '{{expiration}}';" \\
  default_ttl="1h" max_ttl="24h"`,
      pitfall: 'Ứng dụng không xử lý reload credentials khi lease hết hạn hoặc cache connection pool giữ mật khẩu cũ mãi sẽ gây lỗi authentication hàng loạt sau TTL.',
    },
    {
      name: 'Kyverno (Policy as Code)',
      category: 'Kubernetes Zero-Trust Guardrail',
      whenToUse: 'Cưỡng chế các nguyên tắc bảo mật tại Admission Control: bắt buộc non-root container, cấm privileged mode và xác thực chữ ký image.',
      usage: `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: { name: disallow-privileged-containers }
spec:
  validationFailureAction: Enforce
  rules: [{ name: check-privileged, match: { any: [{ resources: { kinds: [Pod] } }] } }]`,
      pitfall: 'Bật Enforce ngay lập tức trên cluster đang chạy nhiều workload cũ mà chưa chạy Audit mode trước sẽ chặn các deployment đang vận hành.',
    },
  ],

  'solution-architect:api-gateway-bff-service-mesh': [
    {
      name: 'Kong / Envoy Gateway',
      category: 'API Gateway (North-South)',
      whenToUse: 'Xử lý tập trung TLS termination, JWT verification, WAF và Rate Limiting tại biên hệ thống trước khi request đi vào microservices nội bộ.',
      usage: `plugins:
  - name: jwt
  - name: rate-limiting
    config: { minute: 1200, policy: redis }
  - name: correlation-id
    config: { header_name: X-Request-Id, generator: uuid }`,
      pitfall: 'Nhúng business logic, gọi DB trực tiếp hoặc gộp nghiệp vụ phức tạp vào plugin Gateway biến Gateway thành Monolith khó test và khó scale.',
    },
    {
      name: 'Apollo GraphQL Federation (BFF)',
      category: 'Backend-for-Frontend',
      whenToUse: 'Tối ưu dữ liệu cho từng loại client (Mobile BFF vs Web BFF) bằng cách tổng hợp nhiều microservice calls trong một round-trip.',
      usage: `type Order @key(fields: "id") {
  id: ID!
  status: OrderStatus!
  customer: CustomerSummary! # Resolve tu Customer Subgraph
  shipment: ShipmentTracking # Loc bo field thua cho Mobile
}`,
      pitfall: 'Dùng chung 1 GraphQL BFF cho cả Admin Web, Mobile App và Third-party Partner làm schema phình to và tăng blast radius khi một client đổi yêu cầu.',
    },
    {
      name: 'Istio Service Mesh',
      category: 'East-West Traffic & mTLS',
      whenToUse: 'Áp đặt STRICT mTLS, Circuit Breaking, Retry/Timeout và Distributed Tracing đồng nhất cho giao tiếp East-West giữa các microservices đa ngôn ngữ.',
      usage: `apiVersion: security.istio.io/v1beta1
kind: PeerAuthentication
metadata: { name: default, namespace: payments }
spec:
  mtls: { mode: STRICT }`,
      pitfall: 'Bật retry mặc định ở cả tầng Service Mesh lẫn tầng HTTP client app sẽ tạo ra Retry Storm (nhân cấp số nhân traffic) khi service đích đang quá tải.',
    },
  ],

  'solution-architect:disaster-recovery-chaos-engineering': [
    {
      name: 'Aurora Global Database',
      category: 'Multi-Region DR (RPO/RTO)',
      whenToUse: 'Triển khai Warm Standby / Pilot Light Multi-Region cho hệ thống quan trọng cần RPO dưới 1 giây và RTO vài phút khi cả 1 AWS Region gặp sự cố.',
      usage: `aws rds failover-global-cluster \\
  --global-cluster-identifier prod-wallet-global \\
  --target-db-cluster-identifier arn:aws:rds:ap-southeast-2:123456:cluster:wallet-dr`,
      pitfall: 'Chỉ cấu hình DB Global replication mà quên replicate KMS keys, Secrets Manager, AMIs hoặc quota EC2/EKS ở Region dự phòng khiến failover bị kẹt giữa chừng.',
    },
    {
      name: 'Velero',
      category: 'Kubernetes DR Backup',
      whenToUse: 'Sao lưu định kỳ toàn bộ Kubernetes manifests và PersistentVolume snapshots sang Object Storage khác region để phục hồi cluster nhanh.',
      usage: `velero schedule create prod-daily \\
  --schedule="0 */4 * * *" \\
  --include-namespaces payments,orders \\
  --snapshot-volumes=true --ttl 720h0m0s`,
      pitfall: 'Có lịch backup chạy hàng ngày nhưng chưa từng diễn tập restore trên cluster mới; khi sự cố xảy ra mới phát hiện CRD hoặc StorageClass không khớp.',
    },
    {
      name: 'Chaos Mesh',
      category: 'Chaos Engineering & Game Day',
      whenToUse: 'Tổ chức Game Day tiêm lỗi có kiểm soát (mất 1 AZ, tăng network latency, drop packet) để chứng minh hệ thống tự phục hồi đúng thiết kế.',
      usage: `apiVersion: chaos-mesh.org/v1alpha1
kind: NetworkChaos
metadata: { name: simulate-az-degradation }
spec:
  action: delay
  mode: all
  delay: { latency: "250ms", jitter: "50ms" }`,
      pitfall: 'Tiêm chaos trực tiếp lên production mà chưa định nghĩa Blast Radius nhỏ, Steady-State Hypothesis và nút Abort khẩn cấp.',
    },
  ],

  'solution-architect:iac-terraform-gitops-devsecops': [
    {
      name: 'Terraform Remote State + OIDC',
      category: 'Infrastructure as Code',
      whenToUse: 'Quản lý hạ tầng cloud theo nhóm với remote state locking, drift detection định kỳ và xác thực CI/CD không dùng static IAM keys.',
      usage: `terraform {
  backend "s3" {
    bucket       = "acme-tfstate-prod"
    key          = "network/terraform.tfstate"
    encrypt      = true
    use_lockfile = true
  }
}`,
      pitfall: 'Cho phép kỹ sư sửa tay trực tiếp trên Cloud Console tạo ra configuration drift, dẫn đến lần terraform apply tiếp theo vô tình xóa hoặc ghi đè cấu hình đang chạy.',
    },
    {
      name: 'ArgoCD (GitOps)',
      category: 'Continuous Reconciliation',
      whenToUse: 'Tự động kéo trạng thái khai báo từ Git về Kubernetes cluster và tự sửa (self-heal) nếu có thay đổi trái phép trên cluster.',
      usage: `apiVersion: argoproj.io/v1alpha1
kind: Application
spec:
  syncPolicy:
    automated: { prune: true, selfHeal: true }
    syncOptions: [CreateNamespace=true]`,
      pitfall: 'Dùng GitOps cho Kubernetes nhưng vẫn sửa ConfigMap/HPA bằng kubectl trực tiếp; khi selfHeal bật, ArgoCD sẽ lập tức revert các hotfix thủ công.',
    },
    {
      name: 'Trivy + Cosign (Sigstore)',
      category: 'DevSecOps Supply Chain',
      whenToUse: 'Quét lỗ hổng CVE trong container image/IaC, tạo SBOM và ký số artifact (keyless OIDC) trước khi cho phép deploy lên production.',
      usage: `trivy image --exit-code 1 --severity CRITICAL,HIGH ghcr.io/acme/api:v1.4.2
trivy sbom --format cyclonedx --output sbom.json ghcr.io/acme/api:v1.4.2
cosign sign --yes ghcr.io/acme/api@sha256:9f86d081884c`,
      pitfall: 'Ký và verify container theo tag mutable (như :latest) thay vì immutable digest (@sha256:...) tạo lỗ hổng thay tráo image sau bước scan.',
    },
  ],

  'solution-architect:domain-driven-design-ddd': [
    {
      name: 'Context Mapper (CML)',
      category: 'Strategic DDD Modeling',
      whenToUse: 'Mô hình hóa Bounded Contexts và các mối quan hệ Context Mapping (ACL, OHS, Customer-Supplier) bằng DSL để đồng bộ giữa Architect và Dev.',
      usage: `ContextMap ECommerceMap {
  contains OrderContext, InventoryContext, LegacyERP
  OrderContext [D,ACL]<-[U,OHS] InventoryContext
  OrderContext [D,ACL]<-[U] LegacyERP
}`,
      pitfall: 'Chia Bounded Context theo bảng database hoặc theo phòng ban kỹ thuật (UI Context, DB Context) thay vì theo ngữ nghĩa nghiệp vụ và Ubiquitous Language.',
    },
    {
      name: 'Transactional Outbox Pattern',
      category: 'Domain Events Reliability',
      whenToUse: 'Đảm bảo cập nhật Aggregate Root trong DB và phát Domain Event sang message broker luôn nhất quán (tránh Dual-Write loss).',
      usage: `BEGIN;
UPDATE orders SET status = 'CONFIRMED' WHERE id = $1 AND version = $2;
INSERT INTO outbox_events (id, aggregate_id, event_type, payload)
VALUES ($3, $1, 'OrderConfirmed', $4);
COMMIT;`,
      pitfall: 'Phát event trực tiếp lên Kafka trước hoặc sau DB commit mà không qua Outbox sẽ gây mất event hoặc phát event ma khi transaction rollback.',
    },
    {
      name: 'Anti-Corruption Layer (ACL)',
      category: 'Context Isolation',
      whenToUse: 'Bảo vệ domain model sạch của Core Domain khi bắt buộc phải tích hợp với Legacy ERP hoặc API bên thứ ba có schema lộn xộn.',
      usage: `export class LegacyErpOrderAdapter implements InventoryPort {
  async reserveStock(cmd: ReserveStockCommand): Promise<ReservationResult> {
    const legacyReq = toErpXmlPayload(cmd); // Dich sang model ERP cu
    return fromErpResponse(await this.erpClient.post('/SOAP/Stock', legacyReq));
  }
}`,
      pitfall: 'Để DTO hoặc mã lỗi thô của hệ thống bên ngoài thấm thẳng vào Entity/Aggregate của Core Domain làm hỏng Ubiquitous Language.',
    },
  ],
}
