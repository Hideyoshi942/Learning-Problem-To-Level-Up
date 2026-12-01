export default {
  slug: 'jpa-hibernate-performance',
  order: 41,
  title: 'JPA / Hibernate Performance & Concurrency Control',
  emoji: '🗄️',
  description:
    'Tối ưu Hibernate ở quy mô production: hiểu Persistence Context & Dirty Checking, tắt OSIV trap, triệt tiêu N+1 queries bằng @EntityGraph/JOIN FETCH/@BatchSize, dùng DTO Projections và @Version Optimistic Locking.',
  project:
    'Tối ưu Inventory & Order Query Engine giảm 95% số lượng SQL queries và chống overselling khi flash sale.',
  problems: [
    {
      icon: '💣',
      title: 'N+1 Queries làm sập Database',
      desc: 'Lấy danh sách 100 Orders rồi lặp qua order.getItems() khiến Hibernate bắn 1 + 100 = 101 câu SQL tuần tự, đẩy latency từ 15ms lên 1.2 giây.'
    },
    {
      icon: '🔌',
      title: 'Open Session In View (OSIV) giữ Connection tới tận lúc render JSON',
      desc: 'Spring Boot bật spring.jpa.open-in-view=true mặc định, giữ DB connection mở suốt vòng đời HTTP request ngay cả khi Controller đang serialize JSON hoặc gọi service khác.'
    },
    {
      icon: '⚔️',
      title: 'Lost Update khi 2 request cùng trừ tồn kho',
      desc: 'Hai request đọc stock = 10 cùng lúc, đều trừ 1 và ghi đè stock = 9 mà không có @Version hoặc Pessimistic Lock, gây sai lệch tồn kho.'
    }
  ],
  concepts: [
    {
      name: 'Persistence Context & Dirty Checking',
      icon: '🧬',
      explain:
        'Mọi Entity được load trong Transaction đều nằm trong Persistence Context (First-Level Cache). Hibernate tự động so sánh snapshot ban đầu với trạng thái hiện tại khi flush (Dirty Checking) và tự sinh câu UPDATE.',
      tip: 'Với các API chỉ đọc (GET), luôn dùng @Transactional(readOnly = true) để Hibernate bỏ qua Dirty Checking và tối ưu bộ nhớ.',
      example:
        '@Transactional(readOnly = true)\npublic List<OrderSummaryDto> listOrders() { ... }'
    },
    {
      name: 'OSIV Trap (spring.jpa.open-in-view)',
      icon: '🚪',
      explain:
        'OSIV mở Hibernate Session từ Filter/Interceptor tới tận lúc trả HTTP response để hỗ trợ Lazy Loading ở Controller/View. Điều này khiến DB connection bị giữ quá lâu.',
      tip: 'Luôn set `spring.jpa.open-in-view: false` trong production và chủ động fetch đủ dữ liệu ở tầng Service.',
      example: 'spring:\n  jpa:\n    open-in-view: false'
    },
    {
      name: 'Triệt tiêu N+1: @EntityGraph, JOIN FETCH, @BatchSize',
      icon: '🚀',
      explain:
        'Dùng `JOIN FETCH` trong JPQL hoặc `@EntityGraph(attributePaths = "items")` để load quan hệ trong 1 câu SQL. Với quan hệ nhiều-nhiều hoặc pagination, dùng `@BatchSize(size = 50)` để gom N query thành N/50 query dùng `WHERE id IN (...)`.',
      tip: 'Tránh kết hợp JOIN FETCH trên collection với Pageable vì Hibernate sẽ tải toàn bộ bảng vào RAM rồi mới phân trang (HHH90003004).',
      example:
        '@EntityGraph(attributePaths = {"items"})\nList<Order> findByCustomerId(Long customerId);'
    },
    {
      name: 'DTO Projections vs Entity',
      icon: '📦',
      explain:
        'Load cả Entity khi chỉ cần 3 cột (id, status, total) gây lãng phí RAM, CPU và network. Dùng Spring Data Interface Projection hoặc Constructor Expression (`SELECT new com.app.OrderDto(...)`) để chỉ select đúng cột cần thiết.',
      tip: 'DTO Projection không đi qua Persistence Context nên không tốn chi phí Dirty Checking.',
      example:
        '@Query("SELECT new com.app.OrderDto(o.id, o.total) FROM Order o WHERE o.status = :status")\nList<OrderDto> findSummaries(String status);'
    },
    {
      name: 'Optimistic (@Version) vs Pessimistic Locking',
      icon: '🛡️',
      explain:
        'Optimistic Lock dùng cột `@Version`: khi UPDATE sẽ kiểm tra `WHERE id = ? AND version = ?`. Nếu version đã đổi, Hibernate ném `ObjectOptimisticLockingFailureException`. Pessimistic Lock dùng `SELECT ... FOR UPDATE` khóa dòng trực tiếp ở DB.',
      tip: 'Dùng Optimistic Lock (@Version) cho đọc nhiều ghi ít; dùng Pessimistic Lock hoặc atomic SQL (`UPDATE stock = stock - ? WHERE stock >= ?`) cho hot-spot contention cao.',
      example:
        '@Version\nprivate Long version;'
    }
  ],
  demos: [
    {
      id: 'jpa-entitygraph-demo',
      label: 'Java: @EntityGraph & @Version Optimistic Locking',
      language: 'java',
      code: `import jakarta.persistence.*;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

@Entity
public class ProductStock {
    @Id
    private Long id;
    private int quantity;

    @Version
    private Long version;
}

public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"items"})
    List<Order> findByCustomerId(Long customerId);
}`
    },
    {
      id: 'js-optimistic-version-sim',
      label: 'JS Simulation: @Version Optimistic Locking',
      language: 'javascript',
      code: `function updateStock(dbRow, expectedVersion, delta) {
  if (dbRow.version !== expectedVersion) {
    throw new Error('OptimisticLockingFailureException');
  }
  return {
    id: dbRow.id,
    quantity: dbRow.quantity + delta,
    version: dbRow.version + 1
  };
}

let row = { id: 1, quantity: 10, version: 1 };
row = updateStock(row, 1, -2);
console.log('Updated:', row);`
    }
  ],
  codingChallenges: [
    {
      id: 'jpa-optimistic-update',
      title: 'Cập nhật Entity với Optimistic Locking (@Version)',
      difficulty: 'Medium',
      description:
        'Viết hàm `updateWithVersion(record, expectedVersion, newQuantity)` mô phỏng `@Version` của JPA. Nếu `record.version !== expectedVersion`, trả về `{ ok: false, error: "OPTIMISTIC_LOCK_CONFLICT", record }`. Nếu khớp, trả về `{ ok: true, record: { ...record, quantity: newQuantity, version: record.version + 1 } }`.',
      fnName: 'updateWithVersion',
      starterCode: `function updateWithVersion(record, expectedVersion, newQuantity) {
  // TODO: Kiểm tra version và cập nhật
  return { ok: false, error: 'NOT_IMPLEMENTED', record };
}`,
      solution: `function updateWithVersion(record, expectedVersion, newQuantity) {
  if (record.version !== expectedVersion) {
    return { ok: false, error: 'OPTIMISTIC_LOCK_CONFLICT', record };
  }
  return {
    ok: true,
    record: {
      ...record,
      quantity: newQuantity,
      version: record.version + 1
    }
  };
}`,
      testCases: [
        {
          name: 'Version khớp -> cập nhật thành công và tăng version',
          args: [{ id: 10, quantity: 50, version: 3 }, 3, 45],
          expected: {
            ok: true,
            record: { id: 10, quantity: 45, version: 4 }
          }
        },
        {
          name: 'Version lệch -> báo lỗi OPTIMISTIC_LOCK_CONFLICT',
          args: [{ id: 10, quantity: 50, version: 4 }, 3, 45],
          expected: {
            ok: false,
            error: 'OPTIMISTIC_LOCK_CONFLICT',
            record: { id: 10, quantity: 50, version: 4 }
          }
        }
      ],
      java: {
        starterCode: `import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class InventoryItem {
    @Id
    private Long id;
    private int quantity;
    // TODO: Thêm @Version để bật Optimistic Locking
    private Long version;
}`,
        solution: `import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Version;

@Entity
public class InventoryItem {
    @Id
    private Long id;
    private int quantity;

    @Version
    private Long version;
}`,
        checks: {
          mustContain: ['@Version', 'private Long version'],
          mustNotContain: ['synchronized']
        },
        junitTest: `@Test
void shouldIncrementVersionOnConcurrentUpdate() {
    assertThrows(ObjectOptimisticLockingFailureException.class, () -> {
        inventoryService.updateWithStaleVersion(1L, 0L, 10);
    });
}`
      }
    }
  ],
  quiz: [
    {
      q: 'Tại sao nên tắt spring.jpa.open-in-view=false trong production?',
      options: [
        'Vì OSIV làm tắt First-Level Cache',
        'Vì OSIV giữ DB connection mở suốt quá trình serialize JSON/render View, dễ gây cạn connection pool',
        'Vì OSIV không hỗ trợ PostgreSQL',
        'Vì OSIV tự động xóa dữ liệu cũ'
      ],
      answer: 1,
      explain:
        'Khi OSIV bật, Hibernate Session giữ physical DB connection cho tới tận khi HTTP response kết thúc.'
    },
    {
      q: 'Điều gì xảy ra nếu dùng JOIN FETCH trên một collection @OneToMany kết hợp với Pageable?',
      options: [
        'SQL chạy nhanh hơn gấp 10 lần',
        'Hibernate cảnh báo HHH90003004, tải toàn bộ dữ liệu vào RAM rồi mới phân trang trong bộ nhớ',
        'Spring Data JPA tự động chuyển sang Native Query',
        'Database tự động tạo index mới'
      ],
      answer: 1,
      explain:
        'JOIN FETCH làm nhân bản số dòng ở tầng SQL, nên Hibernate không thể dùng LIMIT/OFFSET chính xác ở DB và phải phân trang in-memory.'
    },
    {
      q: 'Lợi ích chính của @Transactional(readOnly = true) trong JPA là gì?',
      options: [
        'Cho phép ghi dữ liệu nhanh hơn',
        'Hibernate bỏ qua Dirty Checking snapshot, giảm RAM/CPU và có thể route sang Read Replica',
        'Tự động bật @Version',
        'Bỏ qua mọi ràng buộc khóa ngoại'
      ],
      answer: 1,
      explain:
        'readOnly = true báo cho Hibernate không cần giữ snapshot để so sánh Dirty Checking khi flush.'
    },
    {
      q: 'Khi có xung đột ghi đồng thời với @Version, Hibernate sẽ làm gì?',
      options: [
        'Tự động retry vô hạn',
        'Ném ObjectOptimisticLockingFailureException vì câu UPDATE ảnh hưởng 0 dòng',
        'Ghi đè dữ liệu mới nhất mà không báo lỗi',
        'Khóa toàn bộ bảng'
      ],
      answer: 1,
      explain:
        'Câu UPDATE có điều kiện `WHERE id = ? AND version = ?` trả về 0 rows updated, khiến Hibernate phát hiện xung đột và ném exception.'
    }
  ]
};
