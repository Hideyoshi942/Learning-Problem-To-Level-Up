export default {
  slug: 'elasticsearch-search-internals',
  order: 48,
  title: 'Elasticsearch & Search Internals',
  emoji: '🔍',
  description:
    'Làm chủ cơ chế tìm kiếm quy mô lớn: Inverted Index & Lucene Segments, Analyzers/Tokenizers (tiếng Việt/ICU), BM25 Relevance Scoring, Shards/Replicas & refresh_interval, Deep Pagination (search_after + PIT), Zero-Downtime Reindexing và Hybrid BM25 + kNN Vector Search.',
  project: {
    name: 'E-Commerce Hybrid Search Engine',
    desc: 'Xây dựng hệ thống tìm kiếm sản phẩm hỗ trợ tiếng Việt có dấu/không dấu, phân trang sâu bằng search_after + PIT, reindex zero-downtime qua Alias và kết hợp BM25 + kNN Vector.',
  },
  problems: [
    'Truy vấn `from: 10000, size: 20` làm node Elasticsearch quá tải CPU/RAM và bị lỗi `max_result_window`.',
    'Thay đổi mapping hoặc analyzer của index đang chạy production mà không được phép downtime.',
    'Tìm kiếm tiếng Việt bị sai dấu hoặc không khớp từ ghép.',
    'Write throughput chậm do `refresh_interval` mặc định 1s tạo quá nhiều Lucene segments nhỏ.',
  ],
  concepts: [
    {
      name: 'Inverted Index & Lucene Segments',
      icon: '🗂️',
      explain:
        'Elasticsearch lưu dữ liệu dưới dạng các Lucene Segments bất biến (immutable). Mỗi segment chứa Inverted Index: ánh xạ từ Term -> danh sách Document IDs và tần suất xuất hiện. Khi có dữ liệu mới, segment mới được tạo ra và định kỳ merge ở background.',
      tip: 'Vì segment bất biến, thao tác Update thực chất là đánh dấu document cũ đã xóa (tombstone) và ghi document mới vào segment mới.',
      example: `// Cấu trúc khái niệm Inverted Index
// Term        -> [DocID (freq)]
// "dien"      -> [1 (2), 4 (1)]
// "thoai"     -> [1 (1), 2 (1), 4 (1)]`,
    },
    {
      name: 'Analyzers & Tokenizers (Vietnamese / ICU)',
      icon: '✂️',
      explain:
        'Analyzer gồm 3 bước: Character Filters (lọc HTML, chuẩn hóa ký tự) -> Tokenizer (tách từ, ví dụ `icu_tokenizer` hoặc `vi_tokenizer`) -> Token Filters (lowercase, `asciifolding` để tìm không dấu).',
      tip: 'Dùng `keyword` cho trường lọc chính xác (status, sku, categoryId) và `text` kèm analyzer cho trường tìm kiếm toàn văn.',
      example: `PUT /products
{
  "settings": {
    "analysis": {
      "analyzer": {
        "vi_fold": {
          "tokenizer": "icu_tokenizer",
          "filter": ["lowercase", "asciifolding"]
        }
      }
    }
  }
}`,
    },
    {
      name: 'BM25 Relevance Scoring',
      icon: '⚖️',
      explain:
        'Elasticsearch dùng thuật toán BM25 thay cho TF-IDF cổ điển. BM25 tính điểm dựa trên: Term Frequency (TF - có bão hòa để từ lặp lại 100 lần không thắng tuyệt đối), Inverse Document Frequency (IDF - từ hiếm có trọng số cao) và Field Length Normalization (từ xuất hiện ở title ngắn có điểm cao hơn body dài).',
      tip: 'Có thể boost trọng số trường quan trọng bằng cú pháp `fields: ["name^3", "description"]` trong multi_match.',
      example: `GET /products/_search
{
  "query": {
    "multi_match": {
      "query": "tai nghe bluetooth",
      "fields": ["name^3", "description"]
    }
  }
}`,
    },
    {
      name: 'Shards, Replicas & Near Real-Time (refresh_interval)',
      icon: '🧩',
      explain:
        'Mỗi Index chia thành Primary Shards (phân tán dữ liệu & tăng tốc ghi) và Replica Shards (tăng khả năng chịu lỗi & tăng throughput đọc). Dữ liệu mới ghi vào in-memory buffer, sau mỗi `refresh_interval` (mặc định 1s) mới được flush ra segment để tìm kiếm (Near Real-Time).',
      tip: 'Khi bulk import hàng triệu bản ghi, hãy tạm đặt `refresh_interval: -1` và `number_of_replicas: 0`, sau khi xong mới bật lại để tăng tốc gấp 5-10 lần.',
      example: `PUT /products/_settings
{
  "index": {
    "refresh_interval": "5s",
    "number_of_replicas": 1
  }
}`,
    },
    {
      name: 'Deep Pagination: search_after + PIT vs from/size',
      icon: '📄',
      explain:
        'Truy vấn `from + size` bắt mỗi shard phải sort và trả về `from + size` kết quả về coordinating node, gây tốn RAM theo cấp số nhân (giới hạn mặc định 10.000). Để phân trang sâu hoặc export dữ liệu, dùng `search_after` kết hợp Point In Time (PIT) và một tie-breaker field unique (như `_shard_doc` hoặc `id`).',
      tip: 'Luôn dùng PIT để đóng băng snapshot của index trong lúc user lướt trang, tránh bị nhảy/trùng item khi có dữ liệu mới.',
      example: `POST /products/_pit?keep_alive=1m
// Sau đó dùng pit.id + search_after: [lastScore, lastId]
GET /_search
{
  "size": 20,
  "pit": { "id": "46ToAwMD...", "keep_alive": "1m" },
  "sort": [{ "price": "asc" }, { "id": "asc" }],
  "search_after": [150000, "prod-992"]
}`,
    },
    {
      name: 'Zero-Downtime Reindexing & Hybrid BM25 + kNN Search',
      icon: '🚀',
      explain:
        'Không bao giờ để ứng dụng trỏ thẳng vào tên index vật lý (`products_v1`). Hãy trỏ vào Alias (`products_read`). Khi cần đổi mapping, tạo `products_v2`, chạy `_reindex`, rồi thực hiện atomic swap alias trong 1 request. Ngoài ra, Elasticsearch 8+ hỗ trợ Hybrid Search kết hợp từ khóa BM25 và kNN Vector Search (RRF).',
      tip: 'Atomic alias swap (`remove` v1 + `add` v2 trong cùng `/_aliases`) đảm bảo zero downtime và không mất request nào.',
      example: `POST /_aliases
{
  "actions": [
    { "remove": { "index": "products_v1", "alias": "products_read" } },
    { "add":    { "index": "products_v2", "alias": "products_read" } }
  ]
}`,
    },
  ],
  demos: [
    {
      title: 'Spring Data Elasticsearch: Zero-Downtime Alias Swap',
      language: 'java',
      code: `import org.springframework.data.elasticsearch.core.ElasticsearchOperations;
import org.springframework.data.elasticsearch.core.IndexOperations;
import org.springframework.data.elasticsearch.core.index.AliasAction;
import org.springframework.data.elasticsearch.core.index.AliasActionParameters;
import org.springframework.data.elasticsearch.core.index.AliasActions;
import org.springframework.data.elasticsearch.core.mapping.IndexCoordinates;
import org.springframework.stereotype.Service;

@Service
public class ZeroDowntimeReindexService {

    private final ElasticsearchOperations operations;

    public ZeroDowntimeReindexService(ElasticsearchOperations operations) {
        this.operations = operations;
    }

    public void swapAlias(String oldIndex, String newIndex, String aliasName) {
        IndexOperations indexOps = operations.indexOps(IndexCoordinates.of(newIndex));

        AliasActions actions = new AliasActions()
                .add(new AliasAction.Remove(
                        AliasActionParameters.builder().withIndices(oldIndex).withAliases(aliasName).build()))
                .add(new AliasAction.Add(
                        AliasActionParameters.builder().withIndices(newIndex).withAliases(aliasName).build()));

        indexOps.alias(actions);
    }
}`,
    },
    {
      title: 'Mô phỏng Inverted Index & tìm kiếm giao (AND) nhiều từ khóa',
      language: 'javascript',
      code: `function buildInvertedIndex(docs) {
  const index = {};
  for (const doc of docs) {
    const tokens = doc.text.toLowerCase().split(/\\s+/);
    for (const token of new Set(tokens)) {
      if (!index[token]) index[token] = [];
      index[token].push(doc.id);
    }
  }
  return index;
}

function searchAnd(index, query) {
  const terms = query.toLowerCase().split(/\\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  let result = new Set(index[terms[0]] || []);
  for (let i = 1; i < terms.length; i++) {
    const posting = new Set(index[terms[i]] || []);
    result = new Set([...result].filter((id) => posting.has(id)));
  }
  return [...result];
}

const idx = buildInvertedIndex([
  { id: 1, text: 'Tai nghe Bluetooth Sony' },
  { id: 2, text: 'Ban phim co Bluetooth' },
  { id: 3, text: 'Tai nghe co day' },
]);

console.log('Index:', JSON.stringify(idx));
console.log('Query "tai bluetooth":', searchAnd(idx, 'tai bluetooth'));`,
    },
  ],
  codingChallenges: [
    {
      id: 'es-search-after-page',
      title: 'Phân trang sâu kiểu search_after với tie-breaker',
      task: 'Viết hàm paginateSearchAfter(docs, sortField, searchAfter, size) nhận mảng docs đã có sẵn trường số sortField và trường chuỗi id. Sắp xếp docs tăng dần theo sortField, nếu bằng nhau thì tăng dần theo id. Nếu searchAfter là [lastVal, lastId], chỉ lấy các doc đứng SAU cặp (lastVal, lastId). Trả về { items, nextSearchAfter } với tối đa size phần tử; nextSearchAfter là [lastItem[sortField], lastItem.id] hoặc null nếu không có items.',
      fnName: 'paginateSearchAfter',
      starterCode: `function paginateSearchAfter(docs, sortField, searchAfter, size) {
  // TODO: Sắp xếp theo (sortField, id), lọc sau searchAfter và cắt theo size
  return { items: [], nextSearchAfter: null };
}`,
      solution: `function paginateSearchAfter(docs, sortField, searchAfter, size) {
  const sorted = [...docs].sort((a, b) => {
    if (a[sortField] !== b[sortField]) {
      return a[sortField] - b[sortField];
    }
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  const filtered = searchAfter
    ? sorted.filter((d) => {
        const [lastVal, lastId] = searchAfter;
        if (d[sortField] !== lastVal) return d[sortField] > lastVal;
        return d.id > lastId;
      })
    : sorted;

  const items = filtered.slice(0, size);
  const last = items[items.length - 1];
  const nextSearchAfter = last ? [last[sortField], last.id] : null;
  return { items, nextSearchAfter };
}`,
      hint: 'Dùng cặp (d[sortField], d.id) để so sánh thứ tự từ điển: d[sortField] > lastVal || (d[sortField] === lastVal && d.id > lastId).',
      testCases: [
        {
          name: 'Trang đầu tiên không có searchAfter',
          args: [
            [
              { id: 'b', price: 200 },
              { id: 'a', price: 200 },
              { id: 'c', price: 100 },
            ],
            'price',
            null,
            2,
          ],
          expected: {
            items: [
              { id: 'c', price: 100 },
              { id: 'a', price: 200 },
            ],
            nextSearchAfter: [200, 'a'],
          },
        },
        {
          name: 'Trang tiếp theo dùng searchAfter=[200, "a"]',
          args: [
            [
              { id: 'b', price: 200 },
              { id: 'a', price: 200 },
              { id: 'c', price: 100 },
            ],
            'price',
            [200, 'a'],
            2,
          ],
          expected: {
            items: [{ id: 'b', price: 200 }],
            nextSearchAfter: [200, 'b'],
          },
        },
        {
          name: 'Hết dữ liệu trả về rỗng và null',
          args: [[{ id: 'a', price: 100 }], 'price', [100, 'a'], 5],
          expected: { items: [], nextSearchAfter: null },
        },
      ],
      java: {
        starterCode: `public class ProductSearchQuery {
    public String buildAliasSwapPayload(String oldIdx, String newIdx, String alias) {
        // TODO: Trả về JSON actions remove oldIdx và add newIdx cho alias
        return "";
    }
}`,
        solution: `public class ProductSearchQuery {
    public String buildAliasSwapPayload(String oldIdx, String newIdx, String alias) {
        return "{\\"actions\\":[{\\"remove\\":{\\"index\\":\\"" + oldIdx + "\\",\\"alias\\":\\"" + alias
                + "\\"}},{\\"add\\":{\\"index\\":\\"" + newIdx + "\\",\\"alias\\":\\"" + alias + "\\"}}]}";
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'remove', label: 'Có action remove index cũ khỏi alias' },
            { pattern: 'add', label: 'Có action add index mới vào alias' },
          ],
        },
        junitTest: `@Test
void shouldContainRemoveAndAdd() {
    ProductSearchQuery q = new ProductSearchQuery();
    String json = q.buildAliasSwapPayload("p_v1", "p_v2", "products");
    assertTrue(json.contains("remove") && json.contains("add"));
}`,
      },
    },
  ],
  callouts: [
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Tránh from/size cho Deep Pagination',
      body: 'Elasticsearch giới hạn mặc định index.max_result_window = 10000. Không tăng giới hạn này lên hàng trăm nghìn vì sẽ gây OOM; hãy dùng search_after + PIT.',
    },
    {
      type: 'info',
      icon: '💡',
      title: 'Hybrid Search (BM25 + kNN Vector)',
      body: 'Kết hợp BM25 (khớp chính xác mã sản phẩm, tên thương hiệu) với kNN Vector Search (hiểu ngữ nghĩa câu hỏi) qua Reciprocal Rank Fusion (RRF) cho kết quả tìm kiếm vượt trội.',
    },
  ],
  quiz: [
    {
      q: 'Tại sao thao tác Update trong Elasticsearch thực chất tốn kém hơn Insert?',
      options: [
        'Vì Lucene Segments là bất biến (immutable), Update phải đánh dấu xóa bản cũ và ghi bản mới',
        'Vì Elasticsearch phải gọi SQLite',
        'Vì Update bắt buộc phải xóa toàn bộ index',
        'Vì Update không hỗ trợ JSON',
      ],
      answer: 0,
      explain:
        'Lucene segment không thể sửa trực tiếp; mọi bản cập nhật đều tạo segment mới và đánh dấu tombstone bản cũ.',
    },
    {
      q: 'Giải pháp nào phù hợp nhất để phân trang sâu (Deep Pagination) qua hàng triệu bản ghi?',
      options: [
        'Tăng index.max_result_window lên 1000000',
        'Dùng search_after kết hợp Point In Time (PIT)',
        'Dùng from=500000, size=20',
        'Dùng wildcard query *',
      ],
      answer: 1,
      explain:
        'search_after + PIT giữ chi phí bộ nhớ ổn định O(size) và đảm bảo dữ liệu nhất quán khi lướt trang.',
    },
    {
      q: 'Làm thế nào để đổi mapping của một index production mà không gây downtime?',
      options: [
        'Sửa trực tiếp mapping của trường cũ',
        'Tạo index mới với mapping mới, _reindex dữ liệu rồi atomic swap Index Alias',
        'Tắt toàn bộ cluster để sửa',
        'Xóa hết dữ liệu rồi import lại vào index cũ',
      ],
      answer: 1,
      explain:
        'Atomic swap trên `/_aliases` chuyển traffic từ index cũ sang index mới tức thì và không gián đoạn.',
    },
    {
      q: 'Tham số `refresh_interval` trong Elasticsearch ảnh hưởng đến điều gì?',
      options: [
        'Thời gian dữ liệu mới ghi trở nên có thể tìm kiếm được (Near Real-Time)',
        'Thời gian hết hạn của JWT token',
        'Số lượng bản sao Replica',
        'Kích thước tối đa của 1 document',
      ],
      answer: 0,
      explain:
        'refresh_interval quyết định tần suất flush in-memory buffer ra Lucene segment mới để phục vụ search.',
    },
    {
      q: 'Trong BM25, tại sao một từ xuất hiện ở tiêu đề ngắn thường có điểm cao hơn khi xuất hiện ở mô tả rất dài?',
      options: [
        'Nhờ Field Length Normalization',
        'Nhờ Heap Sort',
        'Nhờ Zstd compression',
        'Nhờ Replica Shards',
      ],
      answer: 0,
      explain:
        'BM25 chuẩn hóa theo độ dài trường (Field Length Normalization), nên match ở trường ngắn được đánh giá liên quan cao hơn.',
    },
  ],
};
