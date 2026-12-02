export default {
  slug: 'grpc-graphql-realtime-apis',
  order: 47,
  title: 'gRPC, GraphQL & Realtime APIs',
  emoji: '📡',
  description: 'So sánh chuyên sâu REST vs gRPC (HTTP/2 Multiplexing, Protocol Buffers, Streaming, Deadlines), GraphQL (Schema-first, N+1 & DataLoader Batching, Query Cost Limits), WebSockets vs Server-Sent Events (SSE cho LLM streaming), Backpressure và Multi-Instance Fanout với Redis Pub/Sub.',
  project: 'Xây dựng lớp API Gateway nội bộ hỗ trợ gRPC, GraphQL DataLoader chống N+1 và SSE Streaming đa instance qua Redis Pub/Sub',
  problems: [
    'Tại sao giao tiếp nội bộ microservice nên dùng gRPC thay vì REST/JSON?',
    'Làm thế nào GraphQL giải quyết bài toán N+1 query và ngăn chặn query lồng nhau gây sập server?',
    'Khi nào chọn Server-Sent Events (SSE) thay vì WebSockets cho tính năng AI/LLM streaming?',
    'Làm sao broadcast sự kiện realtime tới user đang kết nối ở nhiều server instance khác nhau?'
  ],
  concepts: [
    {
      name: 'REST vs gRPC (HTTP/2, Protobuf & Deadlines)',
      icon: '⚡',
      explain: 'gRPC sử dụng HTTP/2 Multiplexing (gửi nhiều request/response song song trên 1 kết nối TCP, tránh Head-of-Line blocking ở tầng HTTP) và Protocol Buffers (nhị phân, nhỏ gọn và parse nhanh hơn JSON). gRPC hỗ trợ 4 kiểu giao tiếp: Unary, Server Streaming, Client Streaming, Bidirectional Streaming, cùng cơ chế Deadline Propagation giúp hủy chuỗi request quá hạn.',
      tip: 'Luôn set Deadline (timeout) cho mọi lời gọi gRPC để tránh hiệu ứng domino (cascading failure) khi 1 service bị treo.',
      example: 'stub.withDeadlineAfter(500, TimeUnit.MILLISECONDS).getUser(request);'
    },
    {
      name: 'GraphQL: Schema-first, N+1 & DataLoader Batching',
      icon: '🕸️',
      explain: 'GraphQL cho phép client định nghĩa chính xác dữ liệu cần lấy qua một endpoint duy nhất, tránh over-fetching và under-fetching. Tuy nhiên, nếu resolver gọi DB cho từng phần tử trong list sẽ gây lỗi N+1 query. DataLoader giải quyết bằng cách gom (batch) tất cả ID trong cùng 1 tick/frame rồi gọi DB 1 lần (WHERE id IN (...)) và cache theo request.',
      tip: 'DataLoader chỉ nên sống trong phạm vi 1 HTTP request (request-scoped) để tránh rò rỉ dữ liệu giữa các user.',
      example: 'SELECT * FROM users WHERE id IN (101, 102, 103); // Thay vì 3 query riêng lẻ'
    },
    {
      name: 'GraphQL Security: Query Depth & Cost Limits',
      icon: '🛡️',
      explain: 'Vì client tự viết query, kẻ tấn công có thể gửi query lồng nhau sâu (ví dụ user -> friends -> friends -> ...) làm quá tải CPU/DB. Production GraphQL server bắt buộc phải cấu hình Max Query Depth, Query Complexity (Cost) Analysis, và tắt Introspection ở môi trường production.',
      tip: 'Áp dụng Persisted Queries (chỉ cho phép chạy các query đã đăng ký hash trước) cho các ứng dụng public.',
      example: 'maxDepth: 7, maxComplexity: 500'
    },
    {
      name: 'WebSockets vs Server-Sent Events (SSE)',
      icon: '🌊',
      explain: 'WebSockets cung cấp kênh giao tiếp 2 chiều (full-duplex) trên TCP, phù hợp cho chat, game, collaborative editing. Server-Sent Events (SSE) chạy trên HTTP chuẩn, chỉ đẩy 1 chiều từ Server -> Client, tự động reconnect và hỗ trợ Last-Event-ID. SSE là lựa chọn tiêu chuẩn cho LLM token streaming, live notifications và dashboard.',
      tip: 'SSE đi qua HTTP/2 và Load Balancer/Proxy dễ dàng hơn WebSockets vì không cần nâng cấp giao thức (Upgrade: websocket).',
      example: 'Content-Type: text/event-stream\ndata: {"token": "Hello"}\n\n'
    },
    {
      name: 'Backpressure & Heartbeats',
      icon: '💓',
      explain: 'Khi server đẩy dữ liệu nhanh hơn tốc độ client đọc (slow consumer), bộ nhớ server sẽ bị tràn nếu không có Backpressure (điều tiết tốc độ hoặc drop/buffer có giới hạn). Heartbeats (ping/pong hoặc comment `: keep-alive` trong SSE mỗi 15-30s) giúp phát hiện kết nối chết và ngăn Load Balancer/Nginx tự động đóng kết nối idle.',
      tip: 'Luôn cấu hình proxy_read_timeout cao hơn chu kỳ heartbeat trên Nginx/ALB khi chạy SSE hoặc WebSockets.',
      example: 'emitter.send(SseEmitter.event().comment("keep-alive"));'
    },
    {
      name: 'Multi-Instance Fanout với Redis Pub/Sub',
      icon: '📢',
      explain: 'Khi hệ thống chạy nhiều instance sau Load Balancer, User A kết nối SSE/WebSocket vào Instance 1, nhưng sự kiện lại phát sinh ở Instance 2. Giải pháp là dùng Redis Pub/Sub (hoặc Kafka): Instance 2 publish sự kiện lên channel, tất cả instance đều subscribe và chỉ instance nào đang giữ kết nối của User A mới đẩy xuống client.',
      tip: 'Nếu cần đảm bảo không mất tin nhắn khi client mất mạng tạm thời, hãy kết hợp Redis Streams thay vì chỉ dùng Pub/Sub thuần.',
      example: 'redisTemplate.convertAndSend("notifications:user:42", payload);'
    }
  ],
  demos: [
    {
      title: 'Spring Boot SSE Streaming (SseEmitter) & Heartbeat',
      language: 'java',
      code: `import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;
import java.io.IOException;
import java.util.concurrent.Executors;

@RestController
public class LlmStreamController {
    @GetMapping("/api/stream")
    public SseEmitter streamTokens() {
        SseEmitter emitter = new SseEmitter(60_000L);
        Executors.newSingleThreadExecutor().execute(() -> {
            try {
                String[] tokens = {"Xin", " chào", " từ", " SSE!"};
                for (String token : tokens) {
                    emitter.send(SseEmitter.event().name("token").data(token));
                    Thread.sleep(100);
                }
                emitter.complete();
            } catch (IOException | InterruptedException e) {
                emitter.completeWithError(e);
            }
        });
        return emitter;
    }
}`
    },
    {
      title: 'Mô phỏng GraphQL DataLoader Batching chống N+1',
      language: 'javascript',
      code: `function createBatchLoader(batchFn) {
  let queue = [];
  let scheduled = false;

  function load(key) {
    return { key, promiseId: queue.length };
  }

  function flushSync() {
    if (queue.length === 0) return {};
    const keys = [...new Set(queue)];
    const results = batchFn(keys);
    queue = [];
    scheduled = false;
    return results;
  }

  function enqueue(key) {
    queue.push(key);
    if (!scheduled) scheduled = true;
  }

  return { enqueue, flushSync, load };
}

const dbCalls = [];
const userLoader = createBatchLoader((ids) => {
  dbCalls.push(ids);
  const map = {};
  ids.forEach(id => { map[id] = { id, name: "User_" + id }; });
  return map;
});

[101, 102, 101, 103].forEach(id => userLoader.enqueue(id));
const users = userLoader.flushSync();
console.log("DB calls count:", dbCalls.length, "Batched IDs:", dbCalls[0]);
console.log("Loaded users:", users);`
    }
  ],
  codingChallenges: [
    {
      id: 'graphql-batch-loader',
      title: 'DataLoader Batching & Deduplication',
      task: 'Viết hàm batchLoadIds(requests, dbMap) mô phỏng DataLoader: nhận vào mảng requests (danh sách các ID cần load, có thể trùng lặp) và dbMap (object ánh xạ id -> value). Hàm phải: (1) Gom các ID duy nhất theo thứ tự xuất hiện đầu tiên thành uniqueIds, (2) Trả về object { uniqueIds, results } trong đó results là mảng giá trị tương ứng với từng phần tử trong requests (hoặc null nếu không có trong dbMap).',
      fnName: 'batchLoadIds',
      starterCode: `function batchLoadIds(requests, dbMap) {
  // TODO: Deduplicate IDs for batching and map results back to requests
  return { uniqueIds: [], results: [] };
}`,
      solution: `function batchLoadIds(requests, dbMap) {
  const uniqueIds = [];
  const seen = new Set();

  for (const id of requests) {
    if (!seen.has(id)) {
      seen.add(id);
      uniqueIds.push(id);
    }
  }

  const fetched = {};
  for (const id of uniqueIds) {
    fetched[id] = Object.prototype.hasOwnProperty.call(dbMap, id) ? dbMap[id] : null;
  }

  const results = requests.map(id => fetched[id]);
  return { uniqueIds, results };
}`,
      hint: 'Dùng Set để lọc uniqueIds giữ nguyên thứ tự, tra cứu 1 lần trên dbMap rồi map ngược lại mảng requests.',
      testCases: [
        {
          name: 'Gom ID trùng lặp và trả về đúng thứ tự',
          args: [[101, 102, 101, 103], { 101: 'Alice', 102: 'Bob', 103: 'Charlie' }],
          expected: { uniqueIds: [101, 102, 103], results: ['Alice', 'Bob', 'Alice', 'Charlie'] }
        },
        {
          name: 'Xử lý ID không tồn tại trả về null',
          args: [[1, 99, 1], { 1: 'One' }],
          expected: { uniqueIds: [1, 99], results: ['One', null, 'One'] }
        },
        {
          name: 'Danh sách rỗng',
          args: [[], { 1: 'One' }],
          expected: { uniqueIds: [], results: [] }
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class GraphQLBatchLoader {
    public static List<String> batchLoad(List<Integer> requests, Map<Integer, String> dbMap) {
        // TODO: Deduplicate requests, fetch once, and return results in request order
        return Collections.emptyList();
    }
}`,
        solution: `import java.util.*;

public class GraphQLBatchLoader {
    public static List<String> batchLoad(List<Integer> requests, Map<Integer, String> dbMap) {
        Set<Integer> uniqueIds = new LinkedHashSet<>(requests);
        Map<Integer, String> cache = new HashMap<>();
        for (Integer id : uniqueIds) {
            cache.put(id, dbMap.getOrDefault(id, null));
        }
        List<String> results = new ArrayList<>(requests.size());
        for (Integer id : requests) {
            results.add(cache.get(id));
        }
        return results;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'LinkedHashSet', label: 'Dùng LinkedHashSet để lọc ID duy nhất' },
            { pattern: 'getOrDefault', label: 'Tra cứu an toàn với getOrDefault' },
            { pattern: 'ArrayList', label: 'Trả về danh sách kết quả theo đúng thứ tự request' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class GraphQLBatchLoaderTest {
    @Test
    void testBatchLoad() {
        List<Integer> reqs = Arrays.asList(101, 102, 101);
        Map<Integer, String> db = Map.of(101, "Alice", 102, "Bob");
        assertEquals(Arrays.asList("Alice", "Bob", "Alice"), GraphQLBatchLoader.batchLoad(reqs, db));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'info',
      icon: '💡',
      title: 'Khi nào chọn SSE thay vì WebSockets?',
      body: 'Nếu chỉ cần đẩy dữ liệu 1 chiều từ Server xuống Client (LLM token streaming, thông báo, giá cổ phiếu), hãy ưu tiên SSE vì nó chạy trên HTTP chuẩn, tự động reconnect và không gặp rắc rối với firewall/proxy.'
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Cẩn thận N+1 Query trong GraphQL',
      body: 'Một query GraphQL trông rất gọn nhưng có thể sinh ra hàng trăm câu SQL nếu thiếu DataLoader. Luôn bật query logging trong môi trường dev để phát hiện sớm.'
    }
  ],
  quiz: [
    {
      q: 'gRPC đạt hiệu năng cao hơn REST/JSON nhờ yếu tố cốt lõi nào?',
      options: [
        'Sử dụng HTTP/1.0 và XML',
        'Sử dụng HTTP/2 Multiplexing và Protocol Buffers nhị phân',
        'Không cần kết nối TCP',
        'Tự động lưu cache toàn bộ response trên trình duyệt'
      ],
      answer: 1,
      explain: 'gRPC dùng HTTP/2 cho phép gửi nhiều stream song song trên 1 kết nối TCP và dùng Protobuf nhị phân nhỏ gọn, parse cực nhanh.'
    },
    {
      q: 'Công cụ nào được dùng để giải quyết bài toán N+1 query trong GraphQL?',
      options: [
        'GraphQL Introspection',
        'DataLoader (Batching & Request-scoped Caching)',
        'CORS Middleware',
        'gRPC Deadline'
      ],
      answer: 1,
      explain: 'DataLoader gom các ID từ nhiều resolver lại thành 1 lần gọi DB duy nhất (WHERE id IN (...)).'
    },
    {
      q: 'Điểm khác biệt lớn nhất giữa Server-Sent Events (SSE) và WebSockets là gì?',
      options: [
        'SSE chỉ hỗ trợ 1 chiều Server -> Client trên HTTP chuẩn, còn WebSockets hỗ trợ 2 chiều (full-duplex)',
        'SSE nhanh hơn WebSockets 10 lần',
        'WebSockets không chạy được trên trình duyệt',
        'SSE chỉ gửi được dữ liệu nhị phân'
      ],
      answer: 0,
      explain: 'SSE là giao thức 1 chiều (Server -> Client) chạy trên HTTP, rất phù hợp cho LLM streaming và notifications.'
    },
    {
      q: 'Tại sao cần gửi Heartbeat (keep-alive) định kỳ trong kết nối SSE hoặc WebSockets?',
      options: [
        'Để tăng tốc độ CPU',
        'Để ngăn Load Balancer/Proxy đóng kết nối idle và phát hiện client đã ngắt kết nối',
        'Để mã hóa dữ liệu',
        'Để xóa cache trên trình duyệt'
      ],
      answer: 1,
      explain: 'Các proxy như Nginx hay ALB thường có idle timeout (VD: 60s); heartbeat giữ kết nối luôn active.'
    },
    {
      q: 'Khi hệ thống có nhiều server instance sau Load Balancer, làm sao để push sự kiện realtime tới đúng user đang kết nối ở instance khác?',
      options: [
        'Dùng local HashMap trên từng instance',
        'Dùng Redis Pub/Sub (hoặc message broker) để fanout sự kiện tới tất cả các instance',
        'Tắt Load Balancer',
        'Yêu cầu client tự F5 mỗi giây'
      ],
      answer: 1,
      explain: 'Redis Pub/Sub giúp các instance giao tiếp với nhau: instance phát sinh sự kiện publish lên channel, instance đang giữ kết nối của user sẽ nhận và đẩy xuống client.'
    }
  ]
};
