export default {
  slug: 'spring-data-transactions-jpa',
  order: 5,
  title: 'Spring Data Access, @Transactional, JPA Persistence Context, Locking & Flyway',
  emoji: '🗄️',
  description:
    'Làm chủ @Transactional & TransactionTemplate, Isolation Levels & Lost Update, HikariCP, JPA Persistence Context (Dirty Checking, L1 Cache), N+1 Query, Optimistic/Pessimistic Locking, Open-in-View và Flyway.',
  project: {
    name: 'Concurrency-Safe Wallet & Inventory Ledger',
    desc: 'Thiết kế hệ thống trừ số dư/tồn kho chống Lost Update bằng @Version (Optimistic Lock) hoặc PESSIMISTIC_WRITE, tối ưu N+1 và Flyway migration.',
  },
  problems: [
    {
      icon: '💸',
      title: 'Lost Update khi 2 request cùng đọc rồi ghi đè số dư ví',
      desc: 'Ở mức isolation READ_COMMITTED, 2 thread cùng đọc balance = 100, trừ 30 rồi ghi lại 70 khiến mất 1 giao dịch.',
    },
    {
      icon: '🐌',
      title: 'N+1 Query & Open-Session-in-View (OSIV) làm nghẽn DB Connection Pool',
      desc: 'spring.jpa.open-in-view=true mặc định giữ DB connection suốt quá trình render JSON ở Controller, kết hợp lazy loading gây hàng trăm query phụ.',
    },
    {
      icon: '🔥',
      title: 'Hibernate 1st-Level Cache gây OOM khi batch insert/update 100.000 dòng',
      desc: 'Không gọi entityManager.flush() và clear() theo từng batch khiến Persistence Context giữ toàn bộ 100.000 entity trong Heap.',
    },
  ],
  concepts: [
    {
      name: 'Persistence Context & Dirty Checking',
      icon: '🧠',
      explain:
        'EntityManager quản lý Persistence Context (L1 Cache trong phạm vi 1 transaction). Mọi entity ở trạng thái Managed được theo dõi snapshot; khi flush/commit, Hibernate tự động sinh câu UPDATE cho các field bị thay đổi (Dirty Checking).',
      tip: 'Với query chỉ đọc, dùng `@Transactional(readOnly = true)` để Hibernate bỏ qua snapshot/dirty checking và tối ưu hiệu năng.',
      example: `@Transactional(readOnly = true)
public List<OrderDto> findRecent() { ... }`,
    },
    {
      name: 'Isolation Levels & Chống Lost Update',
      icon: '🔒',
      explain:
        'READ_COMMITTED (mặc định Postgres/Oracle) không ngăn được Lost Update nếu đọc-rồi-ghi trong app. Giải pháp: (1) Atomic SQL `UPDATE account SET balance = balance - ? WHERE id = ? AND balance >= ?`; (2) Optimistic Locking (`@Version`); (3) Pessimistic Locking (`SELECT ... FOR UPDATE`).',
      tip: 'Ưu tiên Atomic UPDATE hoặc `@Version` cho contention thấp/trung bình; dùng `PESSIMISTIC_WRITE` khi contention cao và cần giữ thứ tự.',
      example: `@Version
private Long version; // Hibernate tự thêm WHERE id=? AND version=?`,
    },
    {
      name: 'N+1 Query & Giải pháp Fetch',
      icon: '⚡',
      explain:
        'Load N parent entity rồi truy cập lazy collection trên từng parent sinh ra 1 + N câu SQL. Khắc phục bằng `JOIN FETCH`, `@EntityGraph`, hoặc DTO Projection (chỉ SELECT cột cần thiết).',
      tip: 'Tắt `spring.jpa.open-in-view=false` để phát hiện sớm lỗi LazyInitializationException ngay ở tầng Service.',
      example: `@EntityGraph(attributePaths = {"items"})
List<Order> findByCustomerId(Long customerId);`,
    },
    {
      name: 'JPA Batching & Flush/Clear',
      icon: '📦',
      explain:
        'Bật `spring.jpa.properties.hibernate.jdbc.batch_size=50` và `order_inserts=true`. Lưu ý: `GenerationType.IDENTITY` vô hiệu hóa JDBC insert batching vì Hibernate phải lấy ID ngay sau mỗi INSERT; hãy dùng `SEQUENCE`.',
      tip: 'Trong vòng lặp lớn, gọi `em.flush(); em.clear();` sau mỗi 50-100 bản ghi để giải phóng L1 cache.',
      example: `if (i % 50 == 0) { entityManager.flush(); entityManager.clear(); }`,
    },
    {
      name: 'Flyway Schema Migration & Expand-Contract',
      icon: '🛫',
      explain:
        'Không dùng `ddl-auto=update` trên production. Dùng Flyway quản lý schema theo version (`V1__init.sql`, `V2__add_index.sql`). Khi đổi tên/kiểu cột zero-downtime, áp dụng chiến lược Expand-Contract qua nhiều bước deploy.',
      tip: 'Luôn kiểm tra Flyway migration trên Testcontainers Postgres thật trong CI.',
      example: `-- V2__add_order_status_idx.sql
CREATE INDEX CONCURRENTLY idx_orders_status ON orders(status);`,
    },
    {
      name: 'JdbcClient & Exception Translation',
      icon: '🔌',
      explain:
        'Với các truy vấn báo cáo phức tạp hoặc batch hiệu năng cao, `JdbcClient` (Spring 6.1+) cung cấp fluent API gọn nhẹ hơn `JdbcTemplate`. Spring tự động dịch `SQLException` của từng hãng DB thành hệ thống `DataAccessException` thống nhất.',
      tip: 'Dùng `JdbcClient` cho reporting/bulk SQL thay vì ép JPA load cả object graph.',
      example: `jdbcClient.sql("SELECT id, total FROM orders WHERE status = :st")
  .param("st", "PAID").query(OrderSummary.class).list();`,
    },
    {
      name: 'Spring Data Projections & Auditing',
      icon: '📋',
      explain:
        'Dùng Interface/Record Projection để chỉ SELECT đúng cột cần thiết thay vì load cả Entity. Bật `@EnableJpaAuditing` với `@CreatedDate` / `@LastModifiedDate` để tự động ghi dấu thời gian.',
      tip: 'Cẩn thận `equals()`/`hashCode()` trên `@Entity`: không dùng `@Id` tự sinh nếu entity được đưa vào `Set` trước khi persist.',
      example: `public record OrderView(Long id, BigDecimal total) {}
List<OrderView> findByCustomerId(Long customerId);`,
    },
    {
      name: 'Dynamic Queries: Specification, Querydsl & jOOQ',
      icon: '🔍',
      explain:
        'Khi màn hình tìm kiếm có 10+ bộ lọc tùy chọn, dùng `JpaSpecificationExecutor` (`Specification<T>`) hoặc **Querydsl** để ghép điều kiện type-safe. Với báo cáo/analytics SQL phức tạp (CTE, Window Functions), chọn **jOOQ**.',
      tip: 'Tránh nối chuỗi JPQL thủ công; dùng `Specification.allOf(...)` gọn và an toàn.',
      example: `repo.findAll(OrderSpecs.hasStatus(st).and(OrderSpecs.createdAfter(from)), pageable);`,
    },
    {
      name: 'Soft Delete (@SQLRestriction) & @TenantId',
      icon: '🏷️',
      explain:
        'Hibernate 6/7 dùng `@SQLDelete(sql = "UPDATE orders SET deleted = true WHERE id = ?")` kết hợp `@SQLRestriction("deleted = false")` để tự động lọc bản ghi đã xóa mềm. `@TenantId` tự động thêm `WHERE tenant_id = ?` cho Multi-Tenant SaaS.',
      tip: 'Với Soft Delete, tạo Partial Unique Index trên Postgres (`WHERE deleted = false`) để cho phép tái sử dụng email/SKU.',
      example: `@SQLDelete(sql = "UPDATE orders SET deleted = true WHERE id = ?")
@SQLRestriction("deleted = false")`,
    },
  ],
  diagram: {
    title: 'JPA Persistence Context & Locking Flow',
    caption: 'Transaction -> L1 Cache -> Dirty Checking / @Version -> DB Commit',
    nodes: [
      { id: 'tx', label: '@Transactional', desc: 'Mở Transaction & lấy HikariCP conn', layer: 'tx' },
      { id: 'pc', label: 'Persistence Context (L1)', desc: 'Quản lý Managed Entities & Snapshot', layer: 'jpa' },
      { id: 'lock', label: '@Version / FOR UPDATE', desc: 'Chống Lost Update khi ghi đồng thời', layer: 'lock' },
      { id: 'db', label: 'PostgreSQL / MySQL', desc: 'Flush SQL & Commit', layer: 'db' },
    ],
    flows: [
      ['tx', 'pc', 'Bind EntityManager'],
      ['pc', 'lock', 'Dirty Check + Version Check'],
      ['lock', 'db', 'Execute SQL & Commit'],
    ],
  },
  demos: [
    {
      id: 'spring-jpa-optimistic-demo',
      label: 'Java: Optimistic Locking với @Version & @EntityGraph',
      language: 'java',
      code: `import jakarta.persistence.*;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

@Entity
class Wallet {
    @Id @GeneratedValue(strategy = GenerationType.SEQUENCE)
    private Long id;
    private long balance;
    @Version
    private Long version;
}

interface WalletRepository extends JpaRepository<Wallet, Long> {
    @EntityGraph(attributePaths = {})
    Optional<Wallet> findById(Long id);
}`,
    },
    {
      id: 'js-optimistic-lock-sim',
      label: 'JS: Mô phỏng Optimistic Locking chống Lost Update',
      language: 'javascript',
      code: `const dbRow = { id: 1, balance: 100, version: 1 };

function updateWithVersion(expectedVersion, delta) {
  if (dbRow.version !== expectedVersion) {
    return 'OptimisticLockingFailureException';
  }
  dbRow.balance += delta;
  dbRow.version += 1;
  return 'OK balance=' + dbRow.balance + ' v=' + dbRow.version;
}

const vRead = dbRow.version;
console.log('Tx1:', updateWithVersion(vRead, -30));
console.log('Tx2 (stale):', updateWithVersion(vRead, -20));`,
    },
  ],
  exercises: [
    {
      id: 'fix-lost-update-version',
      title: 'Chống Lost Update bằng Optimistic Lock (@Version)',
      task: 'Sửa hàm debitWallet để kiểm tra `expectedVersion === row.version` trước khi trừ tiền; nếu lệch version trả về "CONFLICT", ngược lại cập nhật balance và tăng version lên 1.',
      buggyCode: `function debitWallet(row, expectedVersion, amount) {
  // Bug: ghi đè trực tiếp không kiểm tra version
  row.balance -= amount;
  return 'OK:' + row.balance;
}
const r = { balance: 100, version: 2 };
console.log(debitWallet(r, 1, 30));`,
      expectedOutput: 'CONFLICT',
      solution: `function debitWallet(row, expectedVersion, amount) {
  if (row.version !== expectedVersion) return 'CONFLICT';
  row.balance -= amount;
  row.version += 1;
  return 'OK:' + row.balance;
}
const r = { balance: 100, version: 2 };
console.log(debitWallet(r, 1, 30));`,
      hint: 'So sánh `row.version !== expectedVersion` trước khi thay đổi `row.balance`.',
      java: {
        buggyCode: `@Entity
public class AccountEntity {
    @Id
    private Long id;
    private long balance;
    // Bug: thiếu @Version nên dễ bị Lost Update
}`,
        solution: `@Entity
public class AccountEntity {
    @Id
    private Long id;
    private long balance;

    @Version
    private Long version;
}`,
        checks: {
          mustContain: [
            { pattern: '@Version', label: 'Khai báo @Version để bật Optimistic Locking' },
          ],
          mustNotContain: [
            { pattern: 'thiếu @Version', label: 'Đã bổ sung @Version' },
          ],
        },
        junitTest: `@Test
void shouldHaveVersionFieldForOptimisticLocking() throws NoSuchFieldException {
    assertTrue(AccountEntity.class.getDeclaredField("version").isAnnotationPresent(Version.class));
}`,
      },
    },
  ],
  templates: [
    {
      id: 'flyway-expand-contract-checklist',
      title: 'Template: Flyway Expand-Contract Zero-Downtime Checklist',
      filename: 'flyway-expand-contract.md',
      content: `# Expand-Contract Migration (Đổi tên/kiểu cột Zero-Downtime)
1. [Expand] V10__add_new_col.sql: Thêm cột mới (nullable) + giữ nguyên cột cũ.
2. [Dual-Write] Deploy App v2: Ghi cả cột cũ và cột mới; đọc ưu tiên cột mới.
3. [Backfill] Chạy batch/script copy dữ liệu cũ sang cột mới theo từng chunk.
4. [Switch] Deploy App v3: Chỉ đọc/ghi cột mới.
5. [Contract] V11__drop_old_col.sql: Xóa cột cũ sau khi chắc chắn không rollback.`,
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tắt Open-in-View trên Production',
      body: 'Luôn đặt spring.jpa.open-in-view=false để tránh giữ HikariCP connection suốt quá trình serialize JSON.',
    },
    {
      type: 'info',
      icon: '🔒',
      title: 'Chống Lost Update',
      body: 'Ở READ_COMMITTED, @Transactional không tự chống Lost Update. Hãy dùng @Version, PESSIMISTIC_WRITE hoặc Atomic SQL UPDATE.',
    },
  ],
  quiz: [
    {
      q: 'Vì sao nên tắt `spring.jpa.open-in-view=false` trên hệ thống production?',
      options: [
        'Vì OSIV làm tăng kích thước file JAR',
        'Vì OSIV giữ DB connection suốt quá trình render view/JSON ở Controller và che giấu lỗi N+1/Lazy loading',
        'Vì Hibernate không hỗ trợ PostgreSQL khi bật OSIV',
        'Vì OSIV vô hiệu hóa @Transactional',
      ],
      answer: 1,
      explain:
        'Open-in-View giữ kết nối HikariCP mở đến tận cuối HTTP request, dễ gây cạn connection pool khi traffic cao.',
    },
    {
      q: 'Chiến lược sinh ID nào của JPA vô hiệu hóa JDBC insert batching của Hibernate?',
      options: [
        'GenerationType.SEQUENCE',
        'GenerationType.UUID',
        'GenerationType.IDENTITY',
        'TableGenerator',
      ],
      answer: 2,
      explain:
        'IDENTITY yêu cầu DB thực thi INSERT ngay lập tức để lấy auto-increment ID, nên Hibernate không thể gom nhiều INSERT thành 1 batch.',
    },
    {
      q: 'Trong Hibernate, `@Transactional(readOnly = true)` mang lại lợi ích gì?',
      options: [
        'Tự động mã hóa dữ liệu trả về',
        'Bỏ qua dirty checking snapshot và tối ưu FlushMode cho các truy vấn chỉ đọc',
        'Cho phép ghi dữ liệu nhanh hơn',
        'Bỏ qua hoàn toàn connection pool',
      ],
      answer: 1,
      explain:
        'readOnly = true giúp Hibernate đặt FlushMode.MANUAL và không lưu snapshot để so sánh dirty checking, tiết kiệm CPU và RAM.',
    },
    {
      q: 'Khi dùng Flyway trên production, cấu hình `spring.jpa.hibernate.ddl-auto` nên đặt là gì?',
      options: [
        'create-drop',
        'update',
        'validate (hoặc none)',
        'create',
      ],
      answer: 2,
      explain:
        'Trên production, Flyway/Liquibase chịu trách nhiệm migrate schema; Hibernate chỉ nên đặt `validate` để kiểm tra khớp entity.',
    },
    {
      q: 'API nào được Spring Framework 6.1+ giới thiệu để viết truy vấn SQL thuần dạng fluent gọn nhẹ thay cho JdbcTemplate?',
      options: [
        'JdbcClient',
        'EntityManager2',
        'SqlRunner',
        'HibernateClient',
      ],
      answer: 0,
      explain:
        '`JdbcClient` cung cấp fluent API hiện đại bọc trên `JdbcTemplate` và `NamedParameterJdbcTemplate`.',
    },
    {
      q: 'Trong Hibernate 6/7, cặp annotation nào được dùng chuẩn để triển khai Soft Delete trên Entity?',
      options: [
        '@SoftDeleteOnly + @Where',
        '@SQLDelete + @SQLRestriction("deleted = false")',
        '@PreRemove + @PostLoad',
        '@Transient + @Version',
      ],
      answer: 1,
      explain:
        '`@SQLRestriction` (thay thế `@Where` cũ) tự động gắn điều kiện lọc vào mọi câu SELECT.',
    },
  ],
};
