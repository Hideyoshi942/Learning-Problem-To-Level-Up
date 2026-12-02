export default {
  'backend:sql': {
    mentalModel: {
      summary:
        'Dữ liệu trong cơ sở dữ liệu quan hệ được lưu trên đĩa cứng dưới dạng các trang (disk pages, thường 8KB hoặc 16KB mỗi trang) chứ không nằm rời rạc từng dòng. Khi không có index, database buộc phải thực hiện Sequential Scan — đọc tuần tự từng page từ đầu đến cuối bảng, khiến chi phí I/O tăng tuyến tính O(N) theo kích thước bảng. B-Tree Index là một cấu trúc cây cân bằng nhiều nhánh được sắp xếp sẵn, lưu trữ cặp (giá trị cột, con trỏ tới page dữ liệu) để rút ngắn đường đi tìm kiếm xuống còn O(log N) bước nhảy page. Hiểu được cách B-Tree duyệt qua các page, quy tắc leftmost prefix của composite index và cách Execution Plan ước lượng chi phí là nền tảng để tối ưu truy vấn SQL từ gốc.',
      analogyTitle: 'Mục lục sách giáo khoa nhiều tầng',
      analogy:
        'Hãy tưởng tượng một cuốn sách dày 10.000 trang không có mục lục: muốn tìm một khái niệm, bạn phải lật từng trang từ trang 1 (Sequential Scan). B-Tree Index giống như hệ thống mục lục phân tầng: trang đầu chỉ mục lục chương (Root), dẫn bạn đến mục lục từng phần (Branch), rồi chỉ chính xác số trang chứa nội dung (Leaf). Nếu bạn chỉ cần biết tiêu đề mục mà mục lục đã ghi sẵn, bạn không cần lật đến trang nội dung nữa (Index Only Scan).',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Phân tích cú pháp và lập Execution Plan',
        detail:
          'Query Planner nhận câu SQL, kiểm tra thống kê phân bố dữ liệu (statistics/histogram) của bảng để ước lượng số dòng trả về (cardinality) và chọn chiến lược rẻ nhất: Seq Scan, Index Scan hay Bitmap Index Scan.',
      },
      {
        step: 2,
        title: 'Duyệt cây B-Tree từ Root xuống Leaf',
        detail:
          'Engine đọc Root Page (thường nằm sẵn trong RAM/Buffer Pool), so sánh giá trị tìm kiếm để chọn nhánh con phù hợp, đi qua các Branch Page và dừng lại ở Leaf Page chứa khóa đã sắp xếp cùng con trỏ vật lý (CTID/RowID) trỏ tới Heap Page.',
      },
      {
        step: 3,
        title: 'Áp dụng quy tắc Leftmost Prefix cho Composite Index',
        detail:
          'Với index (A, B, C), dữ liệu được sắp xếp theo A trước, cùng A mới xét B, cùng B mới xét C. Truy vấn lọc theo A hoặc (A, B) tận dụng được cây sắp xếp; nhưng nếu chỉ lọc theo B mà bỏ qua A, cây không còn thứ tự liên tục nên thường không dùng được index.',
      },
      {
        step: 4,
        title: 'Truy xuất Heap hoặc thực hiện Index Only Scan',
        detail:
          'Ở Index Scan thông thường, engine dùng con trỏ từ Leaf Page nhảy sang Heap Page để lấy các cột còn lại (random I/O). Nếu mọi cột trong SELECT và WHERE đều nằm sẵn trong index (Covering Index) và Visibility Map xác nhận page đã sạch, engine trả kết quả ngay từ Leaf Page (Index Only Scan).',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược đọc dữ liệu phổ biến',
      headers: ['Tiêu chí', 'Sequential Scan', 'Index Scan', 'Index Only Scan'],
      rows: [
        [
          'Cách hoạt động',
          'Đọc toàn bộ các Heap Page của bảng từ đầu đến cuối',
          'Duyệt B-Tree lấy con trỏ rồi nhảy sang Heap Page đọc dòng',
          'Chỉ đọc Leaf Page của Index, bỏ qua bước truy cập Heap Page',
        ],
        [
          'Loại I/O chủ yếu',
          'Sequential I/O (đọc tuần tự rất nhanh trên đĩa)',
          'Random I/O (nhảy cóc nhiều page nếu kết quả rải rác)',
          'Ít I/O nhất, thường nằm gọn trong Buffer Pool',
        ],
        [
          'Hiệu quả khi',
          'Bảng nhỏ hoặc truy vấn lấy tỷ lệ lớn (>15-20%) số dòng',
          'Truy vấn có độ chọn lọc cao (lấy <5% số dòng)',
          'Dùng Covering Index (INCLUDE) và Visibility Map sạch',
        ],
        [
          'Rủi ro hiệu năng',
          'Chậm thảm hại khi bảng phình to hàng triệu dòng',
          'Chậm hơn Seq Scan nếu kết quả trả về quá nhiều dòng',
          'Vẫn phải chạm Heap nếu Visibility Map chưa được Vacuum cập nhật',
        ],
      ],
    },
    whenToUse: [
      'Đánh B-Tree Index cho các cột thường xuyên xuất hiện trong WHERE, JOIN ON, ORDER BY hoặc GROUP BY trên bảng lớn.',
      'Thiết kế Composite Index theo thứ tự: cột lọc bằng (=) đặt trước, cột lọc khoảng (>, <, BETWEEN) đặt sau để tuân thủ leftmost prefix.',
      'Dùng Covering Index (thêm cột vào mệnh đề INCLUDE) cho các truy vấn đọc tần suất cực cao để kích hoạt Index Only Scan.',
      'Luôn chạy EXPLAIN (ANALYZE, BUFFERS) để xác minh Execution Plan thực tế thay vì đoán mò.',
    ],
    whenNotToUse: [
      'Không đánh index tràn lan trên bảng nhỏ (vài trăm dòng) vì Seq Scan nhanh hơn cả việc duyệt cây.',
      'Tránh đánh index lên cột có độ phân biệt thấp (low cardinality như giới tính, boolean) trừ khi dùng Partial Index cho giá trị hiếm.',
      'Hạn chế thêm nhiều index trên bảng ghi/cập nhật liên tục (write-heavy), vì mỗi lệnh INSERT/UPDATE/DELETE phải cập nhật lại toàn bộ B-Tree.',
      'Không dùng hàm biến đổi trực tiếp lên cột trong WHERE (ví dụ: WHERE LOWER(email) = ...) nếu không có Functional Index tương ứng.',
    ],
    misconceptions: [
      {
        myth: 'Cứ tạo thật nhiều Index là truy vấn sẽ tự động nhanh hơn.',
        reality:
          'Mỗi index làm chậm thao tác ghi (INSERT/UPDATE/DELETE) và tốn thêm RAM/đĩa. Thậm chí quá nhiều index khiến Query Planner tốn thời gian chọn plan hoặc chọn nhầm index kém tối ưu.',
      },
      {
        myth: 'Index Scan lúc nào cũng nhanh hơn Sequential Scan.',
        reality:
          'Nếu truy vấn lấy về 30% số dòng của bảng, Index Scan phải thực hiện hàng loạt Random I/O nhảy qua lại giữa Index và Heap, chậm hơn nhiều so với việc đọc tuần tự một lượt bằng Sequential Scan.',
      },
      {
        myth: 'Đánh Composite Index (A, B) thì truy vấn lọc mỗi B cũng dùng được index này.',
        reality:
          'Theo quy tắc Leftmost Prefix, B chỉ được sắp xếp cục bộ bên trong từng giá trị A. Nếu thiếu điều kiện của A, database không thể dùng B-Tree để tìm kiếm nhị phân theo B.',
      },
    ],
    diagram: {
      title: 'Cơ chế Query Planner & B-Tree Index Lookup',
      caption: 'Luồng xử lý từ câu SQL tới B-Tree Index và Heap Page',
      nodes: [
        { id: 'sql', label: 'SQL Query', desc: 'WHERE user_id = 42', layer: 'query' },
        { id: 'plan', label: 'Query Planner', desc: 'Ước lượng cost & cardinality', layer: 'query' },
        { id: 'root', label: 'B-Tree Root/Branch', desc: 'Duyệt O(log N) trong Buffer Pool', layer: 'index' },
        { id: 'leaf', label: 'B-Tree Leaf Page', desc: 'Chứa key + con trỏ CTID', layer: 'index' },
        { id: 'heap', label: 'Heap Page (8KB)', desc: 'Đọc dữ liệu dòng thực tế', layer: 'storage' },
        { id: 'vmap', label: 'Visibility Map', desc: 'Cho phép Index-Only Scan', layer: 'storage' },
      ],
      flows: [
        ['sql', 'plan', 'Parse & Analyze'],
        ['plan', 'root', 'Chọn Index Scan'],
        ['root', 'leaf', 'Binary Search'],
        ['leaf', 'heap', 'Fetch Row (CTID)'],
        ['leaf', 'vmap', 'Covering Index Skip Heap'],
      ],
    },
  },

  'backend:transaction': {
    mentalModel: {
      summary:
        'Transaction là một đơn vị công việc logic gom nhiều thao tác đọc/ghi thành một khối bất khả phân: hoặc tất cả thành công, hoặc tất cả bị hủy bỏ. Để đảm bảo tính chất ACID ngay cả khi mất điện đột ngột hay có hàng nghìn người truy cập đồng thời, database dựa vào hai trụ cột: cơ chế ghi nhật ký trước (WAL - Write-Ahead Logging gồm Redo/Undo Log) để phục hồi dữ liệu, và cơ chế kiểm soát đồng thời (Locking hoặc MVCC) để cô lập các transaction. Isolation Level chính là thanh trượt đánh đổi giữa mức độ nhất quán dữ liệu và thông lượng xử lý song song.',
      analogyTitle: 'Bản nháp hợp đồng và két sắt ngân hàng',
      analogy:
        'Hãy hình dung việc chuyển tiền giữa hai tài khoản như việc sửa sổ cái ngân hàng: trước khi sửa con số chính thức, nhân viên ghi lại trạng thái cũ (Undo Log) và thao tác sắp làm (Redo Log) vào một cuốn sổ nhật ký chống cháy (WAL). Nếu cúp điện giữa chừng, họ dựa vào nhật ký để hoàn tác hoặc làm tiếp. Trong lúc đó, MVCC giống như việc phát cho mỗi khách hàng một bản photo của sổ cái tại thời điểm họ bước vào quầy để họ đọc thoải mái mà không bị người khác sửa đè lên.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Mở Transaction và cấp phát Snapshot/Lock',
        detail:
          'Khi chạy BEGIN, database gán một Transaction ID (XID) duy nhất. Tùy theo Isolation Level, hệ thống tạo một Snapshot (với MVCC) hoặc chuẩn bị cơ chế khóa dòng/khoảng (với Lock-based).',
      },
      {
        step: 2,
        title: 'Ghi Undo Log và cập nhật dữ liệu trong RAM',
        detail:
          'Trước khi thay đổi dữ liệu trong Buffer Pool, engine lưu lại giá trị cũ vào Undo Log (hoặc tạo phiên bản dòng mới trong MVCC) để sẵn sàng ROLLBACK nếu có lỗi hoặc xung đột.',
      },
      {
        step: 3,
        title: 'Ghi Redo Log (WAL) xuống đĩa trước khi Commit',
        detail:
          'Mọi thay đổi được ghi tuần tự vào Write-Ahead Log (WAL) trên đĩa cứng. Việc ghi tuần tự này cực nhanh và đảm bảo tính Durability: nếu hệ thống sập sau khi báo Commit thành công, database chỉ cần chạy lại WAL để khôi phục.',
      },
      {
        step: 4,
        title: 'Commit hoặc Rollback và giải phóng tài nguyên',
        detail:
          'Khi COMMIT được xác nhận, WAL được flush xuống đĩa (fsync), phiên bản dữ liệu mới trở nên hữu hình với các transaction khác, và mọi khóa (row locks) đang giữ được giải phóng.',
      },
    ],
    comparison: {
      title: 'So sánh các mức cô lập (Isolation Levels) theo chuẩn SQL',
      headers: ['Tiêu chí', 'Read Committed', 'Repeatable Read', 'Serializable'],
      rows: [
        [
          'Dirty Read (đọc dữ liệu chưa commit)',
          'Không xảy ra',
          'Không xảy ra',
          'Không xảy ra',
        ],
        [
          'Non-Repeatable Read (đọc 2 lần ra 2 giá trị)',
          'Có thể xảy ra',
          'Không xảy ra',
          'Không xảy ra',
        ],
        [
          'Phantom Read (xuất hiện dòng mới khi lọc khoảng)',
          'Có thể xảy ra',
          'Có thể xảy ra (trừ PostgreSQL MVCC chặn được)',
          'Không xảy ra',
        ],
        [
          'Độ đồng thời & Hiệu năng',
          'Cao nhất, ít xung đột khóa',
          'Trung bình, có thể gặp lỗi Serialization Failure',
          'Thấp nhất, dễ phải retry transaction khi xung đột',
        ],
      ],
    },
    whenToUse: [
      'Bắt buộc bọc các thao tác tài chính, trừ tồn kho, đặt vé hoặc cập nhật nhiều bảng liên quan trong cùng một Transaction.',
      'Dùng Read Committed (mặc định ở PostgreSQL) cho đa số tác vụ CRUD thông thường để đạt thông lượng cao.',
      'Nâng lên Repeatable Read hoặc Serializable khi cần tính toán báo cáo nhất quán tại một thời điểm hoặc chống race condition phức tạp.',
      'Kết hợp SELECT ... FOR UPDATE (Pessimistic Lock) khi hai request có xác suất cao cùng sửa một dòng nhạy cảm như số dư ví.',
    ],
    whenNotToUse: [
      'Không bao giờ giữ Transaction mở trong lúc gọi HTTP API bên ngoài, gửi email hoặc chờ user nhập liệu vì sẽ giữ lock và nghẽn connection pool.',
      'Tránh dùng Serializable cho toàn bộ hệ thống nếu không có cơ chế tự động retry khi gặp lỗi serialization.',
      'Không dùng Transaction cho các tác vụ chỉ đọc đơn lẻ không cần tính nhất quán giữa nhiều câu query.',
    ],
    misconceptions: [
      {
        myth: 'Dùng Transaction mặc định (Read Committed) là đã an toàn tuyệt đối khỏi mọi race condition.',
        reality:
          'Read Committed chỉ chặn Dirty Read. Hai request cùng đọc số dư = 100 rồi cùng trừ 80 vẫn có thể gây âm tiền nếu không dùng khóa (FOR UPDATE) hoặc cập nhật nguyên tử (UPDATE ... WHERE balance >= 80).',
      },
      {
        myth: 'MVCC giúp database không bao giờ bị khóa (lock) khi ghi.',
        reality:
          'MVCC chỉ giúp người đọc không chặn người ghi và người ghi không chặn người đọc. Hai transaction cùng UPDATE một dòng vẫn phải chờ nhau qua Row-level Lock.',
      },
      {
        myth: 'Rollback là database tự động chạy lệnh ngược lại để xóa dữ liệu vừa ghi.',
        reality:
          'Database dùng Undo Log (hoặc đánh dấu phiên bản dòng mới là aborted trong MVCC) để khôi phục trạng thái trước đó một cách nhất quán, không phải chạy câu SQL đảo ngược.',
      },
    ],
  },

  'backend:n1query': {
    mentalModel: {
      summary:
        'Bài toán N+1 Query xảy ra khi ứng dụng thực hiện 1 câu truy vấn để lấy danh sách N bản ghi cha, sau đó lại lặp qua từng bản ghi cha và gửi thêm N câu truy vấn riêng lẻ để lấy dữ liệu con liên quan. Nguyên nhân phổ biến nhất là cơ chế Lazy Loading mặc định của các ORM (Hibernate/JPA, Prisma, TypeORM, SQLAlchemy): chỉ tải dữ liệu con khi code chạm vào thuộc tính đó. Dù từng câu SQL đơn lẻ chạy rất nhanh (vài mili-giây), tổng độ trễ mạng (network round-trip) nhân lên N lần sẽ làm sập thời gian phản hồi và vắt kiệt connection pool.',
      analogyTitle: 'Đi siêu thị mua từng món một',
      analogy:
        'Thay vì cầm một danh sách 100 món hàng và đi siêu thị một lần (1 query), bạn chạy đến siêu thị mua đúng 1 quả táo rồi đi về nhà, sau đó lại chạy ra mua 1 hộp sữa rồi đi về, lặp lại 100 lần. Thời gian lấy hàng ở quầy rất nhanh, nhưng thời gian chạy đi chạy lại trên đường (network round-trip) mới là thứ giết chết hiệu năng.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Truy vấn danh sách cha (1 Query)',
        detail:
          'Code gọi lấy danh sách 50 đơn hàng: SELECT * FROM orders LIMIT 50. ORM chỉ nạp dữ liệu bảng orders vào bộ nhớ, còn thuộc tính order.customer được giữ ở trạng thái Proxy (chưa tải).',
      },
      {
        step: 2,
        title: 'Vòng lặp kích hoạt Lazy Loading (N Queries)',
        detail:
          'Khi serialize JSON hoặc lặp for (order of orders) để đọc order.customer.name, Proxy phát hiện dữ liệu chưa có và tự động bắn câu SELECT * FROM customers WHERE id = ? cho từng đơn hàng.',
      },
      {
        step: 3,
        title: 'Tích tụ độ trễ Network Round-Trip',
        detail:
          'Nếu mỗi lần gọi DB mất 2ms mạng + parse query, 500 đơn hàng sẽ tốn hơn 1.000ms chỉ để chờ mạng qua lại giữa App Server và Database, đồng thời làm tăng đột biến số lượng query/giây (QPS).',
      },
      {
        step: 4,
        title: 'Khắc phục bằng Eager Fetching (JOIN FETCH hoặc Batch IN)',
        detail:
          'Thay vì tải rời rạc, ta gom thành 1 câu JOIN FETCH (lấy cha + con trong 1 lượt) hoặc 2 câu query với Batch IN (SELECT * FROM customers WHERE id IN (1, 2, ..., 50)) rồi ghép lại trong RAM.',
      },
    ],
    comparison: {
      title: 'So sánh các chiến lược tải dữ liệu quan hệ',
      headers: ['Tiêu chí', 'N+1 (Lazy Loading)', 'JOIN FETCH', 'Batch IN (2 Queries)'],
      rows: [
        [
          'Số lượng câu SQL',
          '1 + N câu (tăng tuyến tính theo dữ liệu)',
          '1 câu duy nhất dùng LEFT/INNER JOIN',
          '2 câu cố định (1 lấy cha, 1 lấy con theo IN)',
        ],
        [
          'Dữ liệu dư thừa',
          'Không dư cột, nhưng dư cực nhiều round-trip',
          'Dữ liệu cha bị lặp lại nhiều lần nếu quan hệ 1-N',
          'Không bị lặp dữ liệu cha, băng thông tối ưu',
        ],
        [
          'Hỗ trợ Pagination (LIMIT/OFFSET)',
          'Hoạt động đúng nhưng cực chậm',
          'Dễ sai số lượng dòng khi JOIN với bảng 1-N',
          'Hoạt động chuẩn xác với LIMIT/OFFSET trên bảng cha',
        ],
        [
          'Độ phức tạp triển khai',
          'Mặc định của ORM (dễ mắc bẫy)',
          'Dễ viết, cần chú ý khi join nhiều bảng 1-N',
          'Chuẩn mực cho API danh sách có phân trang',
        ],
      ],
    },
    whenToUse: [
      'Dùng Batch IN (như @BatchSize trong Hibernate, include trong Prisma hoặc DataLoader trong GraphQL) cho các API trả về danh sách có phân trang.',
      'Dùng JOIN FETCH khi tải quan hệ 1-1 hoặc N-1, hoặc khi chắc chắn không cần phân trang theo số lượng bản ghi cha.',
      'Bật log SQL hoặc dùng công cụ APM/profiler ở môi trường dev để đếm số lượng query phát sinh trên mỗi API request.',
    ],
    whenNotToUse: [
      'Không dùng JOIN FETCH cùng lúc cho nhiều quan hệ 1-N (Cartesian Product) vì sẽ làm phình to kết quả trả về theo cấp số nhân.',
      'Không chuyển toàn bộ quan hệ sang Eager Loading ở cấp Entity vì sẽ kéo theo dữ liệu thừa ở những màn hình không cần dùng.',
    ],
    misconceptions: [
      {
        myth: 'Dùng ORM hiện đại (Prisma, Hibernate, TypeORM) thì không cần quan tâm đến N+1.',
        reality:
          'ORM chỉ là công cụ ánh xạ; nếu lập trình viên truy cập quan hệ trong vòng lặp hoặc cấu hình Lazy Loading thiếu kiểm soát, ORM vẫn sinh ra N+1 query như thường.',
      },
      {
        myth: 'Mỗi câu query chỉ mất 1ms thì 100 câu cũng chỉ mất 100ms, không đáng kể.',
        reality:
          'Khi có 50 user truy cập đồng thời, 100 câu query/request biến thành 5.000 QPS, làm bão hòa CPU database và gây nghẽn cổ chai connection pool.',
      },
      {
        myth: 'Chỉ cần dùng JOIN FETCH là giải quyết được mọi bài toán N+1.',
        reality:
          'JOIN FETCH kết hợp với LIMIT/OFFSET trên quan hệ 1-N sẽ khiến ORM phải tải toàn bộ bảng về RAM rồi mới phân trang (in-memory pagination), gây tràn bộ nhớ.',
      },
    ],
  },

  'backend:postgresql-internals-tuning': {
    mentalModel: {
      summary:
        'PostgreSQL vận hành dựa trên kiến trúc MVCC (Multi-Version Concurrency Control) thuần túy: khi bạn UPDATE hoặc DELETE một dòng, PostgreSQL không ghi đè tại chỗ mà tạo ra một phiên bản dòng mới (tuple) và đánh dấu phiên bản cũ là hết hạn thông qua hai trường ẩn xmin và xmax. Những phiên bản cũ không còn ai nhìn thấy gọi là Dead Tuples; nếu không được tiến trình Autovacuum dọn dẹp kịp thời, bảng và index sẽ phình to (Table/Index Bloat) làm giảm hiệu năng nghiêm trọng. Bên cạnh đó, vì mỗi connection trong PostgreSQL là một OS process riêng tốn RAM, hệ thống production cần kết hợp Connection Pool ở tầng ứng dụng (như HikariCP) và tầng proxy (PgBouncer).',
      analogyTitle: 'Cuốn sổ ghi chép không dùng bút xóa',
      analogy:
        'Hãy tưởng tượng một cuốn sổ kế toán không bao giờ được phép tẩy xóa: mỗi khi sửa số liệu, bạn gạch ngang dòng cũ (ghi xmax) và viết một dòng mới ở cuối trang (ghi xmin). Nhờ vậy, ai đang xem sổ từ trước vẫn đọc được số cũ mà không bị làm phiền. Tuy nhiên, nếu không có người dọn dẹp (Autovacuum) định kỳ cắt bỏ các dòng đã gạch hết hạn, cuốn sổ sẽ dày lên vô tận và bạn phải lật qua hàng đống giấy rác để tìm số liệu mới.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Kiểm tra khả năng hiển thị bằng xmin và xmax',
        detail:
          'Mỗi dòng (tuple) lưu xmin (XID của transaction tạo ra nó) và xmax (XID của transaction xóa/sửa nó). Khi đọc, transaction so sánh XID của mình với xmin/xmax để quyết định dòng đó có hiển thị với mình hay không.',
      },
      {
        step: 2,
        title: 'Phát sinh Dead Tuples khi UPDATE/DELETE',
        detail:
          'Lệnh UPDATE thực chất là INSERT dòng mới + đánh dấu xmax cho dòng cũ. Dòng cũ trở thành Dead Tuple, vẫn chiếm chỗ trên Heap Page cho đến khi mọi transaction cũ kết thúc.',
      },
      {
        step: 3,
        title: 'Autovacuum dọn dẹp và ngăn chặn Transaction ID Wraparound',
        detail:
          'Autovacuum chạy ngầm để đánh dấu không gian của Dead Tuples là tái sử dụng được (không trả lại đĩa cho OS ngay như VACUUM FULL), cập nhật Visibility Map cho Index Only Scan, và đóng băng (freeze) các XID quá cũ để tránh tràn bộ đếm 32-bit.',
      },
      {
        step: 4,
        title: 'Quản lý kết nối bằng HikariCP và PgBouncer',
        detail:
          'Mỗi kết nối PostgreSQL tốn ~5-10MB RAM và chi phí context switch. HikariCP giữ pool nhỏ ở tầng app, còn PgBouncer (Transaction Pooling mode) ghép hàng nghìn kết nối từ nhiều microservice vào một số ít kết nối thật tới PostgreSQL.',
      },
    ],
    comparison: {
      title: 'So sánh cơ chế dọn dẹp và quản lý kết nối',
      headers: ['Tiêu chí', 'VACUUM (Autovacuum)', 'VACUUM FULL', 'PgBouncer (Transaction Mode)'],
      rows: [
        [
          'Mục đích chính',
          'Đánh dấu Dead Tuples để tái sử dụng chỗ trống',
          'Viết lại toàn bộ bảng để thu hồi dung lượng đĩa cho OS',
          'Ghép nhiều kết nối client vào ít kết nối DB thật',
        ],
        [
          'Khóa bảng (Locking)',
          'Không khóa đọc/ghi thông thường (Non-blocking)',
          'Khóa độc quyền (AccessExclusiveLock) — chặn toàn bộ app',
          'Không liên quan đến khóa bảng, giảm tải process DB',
        ],
        [
          'Khi nào sử dụng',
          'Chạy tự động liên tục trên production',
          'Chỉ chạy khi bảo trì/downtime và bảng bị bloat quá nặng',
          'Bắt buộc khi có nhiều instance app hoặc serverless',
        ],
      ],
    },
    whenToUse: [
      'Tinh chỉnh thông số Autovacuum (autovacuum_vacuum_scale_factor) xuống thấp hơn (ví dụ 0.02 - 0.05) cho các bảng cực lớn có tần suất UPDATE/DELETE cao.',
      'Đặt PgBouncer ở chế độ Transaction Pooling trước PostgreSQL khi hệ thống có hàng trăm pod/container kết nối đồng thời.',
      'Theo dõi số lượng Dead Tuples (n_dead_tup) và độ trễ replication/WAL qua pg_stat_user_tables.',
    ],
    whenNotToUse: [
      'Tuyệt đối không tắt Autovacuum trên production; tắt đi sẽ dẫn đến phình bảng và nguy cơ dừng toàn bộ database do Transaction ID Wraparound.',
      'Không chạy VACUUM FULL định kỳ bằng cronjob trên hệ thống đang chạy vì sẽ gây downtime.',
      'Không mở max_connections lên hàng nghìn trên PostgreSQL thay cho việc dùng PgBouncer.',
    ],
    misconceptions: [
      {
        myth: 'Chạy DELETE xóa bớt dữ liệu là dung lượng ổ cứng của PostgreSQL sẽ giảm ngay lập tức.',
        reality:
          'DELETE chỉ đánh dấu Dead Tuples. Dung lượng file không tự thu nhỏ lại cho OS mà chỉ được VACUUM giải phóng nội bộ để tái sử dụng cho các lệnh INSERT/UPDATE sau này.',
      },
      {
        myth: 'Tăng max_connections lên 2000 giúp database phục vụ được nhiều người dùng hơn.',
        reality:
          'Quá nhiều process chạy song song gây tranh chấp CPU và khóa nội bộ (LWLock), làm hiệu năng tụt dốc. Số kết nối tối ưu thường chỉ gấp 2-4 lần số nhân CPU, phần còn lại phải qua PgBouncer.',
      },
      {
        myth: 'Long-running transaction chỉ làm chậm mỗi câu query đó.',
        reality:
          'Một transaction mở quá lâu (kể cả chỉ đọc) sẽ ngăn Autovacuum dọn dẹp các Dead Tuples phát sinh sau thời điểm nó bắt đầu, gây bloat cho toàn bộ database.',
      },
    ],
    diagram: {
      title: 'Kiến trúc Bộ nhớ, WAL & MVCC trong PostgreSQL',
      caption: 'Đường đi của lệnh ghi từ PgBouncer qua Shared Buffers xuống WAL và Checkpoint',
      nodes: [
        { id: 'pgb', label: 'PgBouncer Pool', desc: 'Ghép kết nối Transaction mode', layer: 'pool' },
        { id: 'sb', label: 'Shared Buffers', desc: 'Page 8KB trong RAM', layer: 'memory' },
        { id: 'wal', label: 'WAL Buffer & Disk', desc: 'Ghi tuần tự đảm bảo Durability', layer: 'wal' },
        { id: 'heap', label: 'MVCC Heap Tuples', desc: 'Tạo phiên bản mới + Dead Tuple', layer: 'storage' },
        { id: 'vac', label: 'Autovacuum', desc: 'Thu hồi Dead Tuples & chống Wraparound', layer: 'storage' },
      ],
      flows: [
        ['pgb', 'sb', 'SQL Write'],
        ['sb', 'wal', 'fsync WAL Record'],
        ['sb', 'heap', 'Checkpoint Flush'],
        ['heap', 'vac', 'Clean Dead Tuples'],
      ],
    },
  },

  'backend:redis-internals-production': {
    mentalModel: {
      summary:
        'Redis đạt được thông lượng hàng trăm nghìn request mỗi giây không phải nhờ đa luồng, mà nhờ kiến trúc Single-threaded Event Loop kết hợp I/O Multiplexing (epoll/kqueue) và việc lưu trữ toàn bộ dữ liệu trên RAM. Vì chỉ có một luồng chính thực thi lệnh tuần tự, Redis loại bỏ hoàn toàn chi phí lock và context switch giữa các CPU core. Để vận hành an toàn trên production, bạn cần hiểu cơ chế lưu trữ xuống đĩa (RDB Snapshot vs AOF Log) và chính sách giải phóng bộ nhớ (Eviction Policy) khi RAM chạm ngưỡng maxmemory.',
      analogyTitle: 'Quầy thu ngân siêu tốc một nhân viên',
      analogy:
        'Hãy tưởng tượng một quầy thu ngân chỉ có 1 nhân viên cực kỳ nhanh nhẹn (Single-threaded), làm việc ngay trên mặt bàn (RAM) chứ không cần chạy vào kho lấy đồ (Disk). Nhờ có hệ thống gọi số thông minh (I/O Multiplexing), nhân viên không bao giờ phải đứng chờ khách hàng móc ví; ai sẵn sàng thì xử lý ngay trong tích tắc. Tuy nhiên, nếu có một vị khách đòi đếm 1 triệu đồng tiền lẻ (lệnh O(N) như KEYS *), cả hàng người phía sau sẽ phải đứng chờ.',
    },
    howItWorks: [
      {
        step: 1,
        title: 'Tiếp nhận kết nối qua I/O Multiplexing',
        detail:
          'Hệ điều hành (epoll trên Linux) theo dõi hàng chục nghìn socket cùng lúc và chỉ đánh thức Redis Event Loop khi có socket thực sự có dữ liệu gửi đến.',
      },
      {
        step: 2,
        title: 'Thực thi lệnh tuần tự trên RAM',
        detail:
          'Luồng chính lấy từng lệnh từ hàng đợi, thao tác trực tiếp trên các cấu trúc dữ liệu tối ưu trong RAM (Hash Table, Skip List cho Sorted Set, SDS cho String) với độ phức tạp O(1) hoặc O(log N).',
      },
      {
        step: 3,
        title: 'Lưu trữ bền vững bằng RDB hoặc AOF',
        detail:
          'Redis dùng fork() tạo tiến trình con để chụp ảnh RAM định kỳ (RDB) hoặc ghi nối tiếp mọi lệnh ghi vào file nhật ký (AOF) mà không chặn luồng chính phục vụ request.',
      },
      {
        step: 4,
        title: 'Kích hoạt Eviction Policy khi đầy RAM',
        detail:
          'Khi bộ nhớ chạm ngưỡng maxmemory, Redis áp dụng chính sách đã cấu hình (như allkeys-lru, volatile-ttl, hoặc noeviction) để xóa bớt key cũ hoặc từ chối lệnh ghi mới.',
      },
    ],
    comparison: {
      title: 'So sánh cơ chế lưu trữ RDB và AOF trong Redis',
      headers: ['Tiêu chí', 'RDB (Snapshot)', 'AOF (Append-Only File)', 'Kết hợp RDB + AOF'],
      rows: [
        [
          'Cách thức hoạt động',
          'Chụp toàn bộ dữ liệu RAM thành file nhị phân theo chu kỳ',
          'Ghi lại từng lệnh thay đổi dữ liệu vào cuối file log',
          'Dùng RDB làm nền và AOF ghi phần thay đổi mới nhất',
        ],
        [
          'Rủi ro mất dữ liệu',
          'Mất dữ liệu từ lần snapshot cuối đến lúc sập',
          'Rất thấp (chỉ mất tối đa 1 giây với everysec)',
          'Rất thấp, gần như bảo toàn dữ liệu',
        ],
        [
          'Tốc độ khởi động lại',
          'Rất nhanh vì nạp thẳng file nhị phân vào RAM',
          'Chậm hơn vì phải chạy lại toàn bộ lệnh trong log',
          'Nhanh và an toàn nhất',
        ],
        [
          'Ảnh hưởng hiệu năng',
          'fork() có thể gây khựng nhẹ nếu RAM quá lớn',
          'Tốn I/O ghi đĩa liên tục và file log phình to (cần rewrite)',
          'Cân bằng tốt nhất cho môi trường production',
        ],
      ],
    },
    whenToUse: [
      'Dùng Redis làm Cache-aside, Session Store, Rate Limiter (Sliding Window), Distributed Lock hoặc Bảng xếp hạng (Sorted Set).',
      'Cấu hình maxmemory và chính sách allkeys-lru (hoặc allkeys-lfu) khi dùng Redis thuần làm Cache.',
      'Dùng SCAN thay thế hoàn toàn cho KEYS * khi cần duyệt key trên production.',
    ],
    whenNotToUse: [
      'Không dùng Redis làm cơ sở dữ liệu chính cho dữ liệu quan trọng không thể mất nếu không chấp nhận giới hạn RAM và chi phí.',
      'Tránh chạy các lệnh có độ phức tạp O(N) trên tập dữ liệu lớn (KEYS *, HGETALL trên hash triệu phần tử, SMEMBERS trên set khổng lồ) vì sẽ block toàn bộ Event Loop.',
      'Không lưu giá trị quá lớn (Big Key > vài MB) vào một key duy nhất vì gây nghẽn băng thông mạng và block luồng chính khi xóa.',
    ],
    misconceptions: [
      {
        myth: 'Redis đơn luồng nên không thể xử lý nhiều kết nối cùng lúc.',
        reality:
          'Nhờ I/O Multiplexing, Redis xử lý hàng chục nghìn kết nối đồng thời rất nhẹ nhàng; điểm nghẽn duy nhất là khi có lệnh chạy quá lâu làm chặn luồng chính.',
      },
      {
        myth: 'Set TTL (hết hạn) cho key là Redis sẽ xóa ngay lập tức đúng giây đó để trả RAM.',
        reality:
          'Redis dùng kết hợp Passive Expiration (xóa khi có người đọc trúng key hết hạn) và Active Expiration (lấy mẫu ngẫu nhiên vài key mỗi giây để dọn), nên key hết hạn vẫn có thể nằm trong RAM một lúc.',
      },
      {
        myth: 'Dùng Redis thì không bao giờ bị mất dữ liệu.',
        reality:
          'Mặc định Redis chỉ giữ dữ liệu trên RAM. Nếu không bật AOF/RDB hoặc dùng chính sách eviction không phù hợp, dữ liệu hoàn toàn có thể bị mất khi restart hoặc đầy RAM.',
      },
    ],
    diagram: {
      title: 'Kiến trúc Single-Thread Event Loop & Persistence của Redis',
      nodes: [
        { id: 'cli', label: 'App Clients', desc: 'Pipeline & Connection Pool', layer: 'client' },
        { id: 'ev', label: 'Event Loop (1 Thread)', desc: 'I/O Multiplexing epoll/kqueue', layer: 'core' },
        { id: 'ram', label: 'In-Memory Structures', desc: 'String, Hash, ZSet, Stream', layer: 'core' },
        { id: 'aof', label: 'AOF / RDB', desc: 'Lưu bền vững & fork() snapshot', layer: 'persist' },
        { id: 'rep', label: 'Replica + Sentinel', desc: 'Async replication & Auto Failover', layer: 'ha' },
      ],
      flows: [
        ['cli', 'ev', 'RESP Command'],
        ['ev', 'ram', 'O(1) / O(log N)'],
        ['ram', 'aof', 'fsync everysec'],
        ['ram', 'rep', 'Replicate Stream'],
      ],
    },
  },
};
