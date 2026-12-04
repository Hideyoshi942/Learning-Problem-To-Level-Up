export default {
  'java-mastery:java-core-string-bigdecimal-time': {
    mentalModel: {
      summary:
        'Java Core ổn định dựa trên 4 quy tắc bất biến: mọi tham số đều truyền tham trị (Pass-by-Value); `equals()` và `hashCode()` phải đồng bộ; tiền tệ bắt buộc dùng `BigDecimal("...")` với `RoundingMode.HALF_EVEN` và `compareTo()`; thời gian dùng `java.time.Instant` + `Clock` bất biến thay cho `Date`/`SimpleDateFormat`.',
      analogyTitle: 'Két sắt kế toán và Đồng hồ nguyên tử',
      analogy:
        'Dùng `double` tính tiền giống như cân vàng bằng cân đồng hồ lò xo bị rơ; dùng `BigDecimal` giống như cân tiểu ly điện tử chính xác từng miligram. Còn `java.time.Instant` là đồng hồ nguyên tử UTC đồng bộ toàn cầu, không bị lệch múi giờ như đồng hồ treo tường.',
    },
    howItWorks: [
      { step: 1, title: 'Pass-by-Value', detail: 'Copy giá trị primitive hoặc copy giá trị con trỏ reference vào Stack frame của method.' },
      { step: 2, title: 'Integer Cache & equals', detail: 'Wrapper cache `-128..127`; ngoài khoảng này luôn dùng `Objects.equals()`.' },
      { step: 3, title: 'Compact Strings', detail: '`String` lưu `byte[]` LATIN1 (1 byte) hoặc UTF16 (2 bytes) để tiết kiệm RAM.' },
      { step: 4, title: 'try-with-resources', detail: 'Tự đóng `AutoCloseable` theo thứ tự ngược lại và giữ Suppressed Exceptions.' },
      { step: 5, title: 'BigDecimal & java.time', detail: 'Khởi tạo từ String, chia với `HALF_EVEN`, so sánh bằng `compareTo() == 0`, lưu `Instant`.' },
    ],
    comparison: {
      title: 'So sánh công cụ Tiền tệ & Thời gian trong Java',
      headers: ['Bài toán', 'Cách chuẩn Production', 'Cách sai / Legacy'],
      rows: [
        ['Tính tiền tệ', '`BigDecimal("0.1")` + `HALF_EVEN`', '`double`/`float` hoặc `new BigDecimal(0.1)`'],
        ['So sánh BigDecimal', '`a.compareTo(b) == 0`', '`a.equals(b)` (lỗi khi `10.0` vs `10.00`)'],
        ['Timestamp lưu DB', '`java.time.Instant` (UTC)', '`java.util.Date` + `SimpleDateFormat`'],
        ['Nối chuỗi trong vòng lặp', '`StringBuilder`', 'Toán tử `+` hoặc `StringBuffer`'],
      ],
    },
    whenToUse: [
      'Dùng `Objects.equals()` và `Objects.hash()` (hoặc `record`) cho mọi value object.',
      'Dùng `BigDecimal` (khởi tạo từ String) hoặc minor units `long` cho tài chính.',
      'Inject `java.time.Clock` vào Service để test logic hết hạn dễ dàng.',
    ],
    whenNotToUse: [
      'Không dùng `==` để so sánh `Integer`, `Long`, `String`.',
      'Không dùng `SimpleDateFormat` làm biến `static` dùng chung đa luồng.',
      'Không nuốt exception rỗng `catch (Exception e) {}`.',
    ],
    misconceptions: [
      { myth: 'Java truyền object theo kiểu Pass-by-Reference.', reality: 'Java luôn Pass-by-Value: nó copy giá trị của reference, nên gán lại tham số trong hàm không đổi biến ngoài.' },
      { myth: '`BigDecimal.equals()` kiểm tra 2 số có bằng nhau về mặt toán học.', reality: '`10.0.equals(10.00)` trả về `false` vì khác scale; phải dùng `compareTo() == 0`.' },
      { myth: '`StringBuffer` nhanh hơn `StringBuilder`.', reality: '`StringBuffer` đồng bộ hóa mọi method nên chậm hơn; hãy dùng `StringBuilder`.' },
    ],
  },

  'java-mastery:java-collections-hashmap-internals': {
    mentalModel: {
      summary:
        '`HashMap` là mảng bucket kích thước lũy thừa 2 với `loadFactor = 0.75`. Khi collision vượt ngưỡng 8 và `table.length >= 64`, bucket tự chuyển thành Red-Black Tree (`O(log n)`). `ConcurrentHashMap` Java 8+ dùng CAS + khóa `synchronized` trên từng node đầu bucket.',
      analogyTitle: 'Tủ hồ sơ đánh số và Cây phân loại tự động',
      analogy:
        'Mỗi bucket của `HashMap` là một ngăn tủ. Nếu ngăn tủ quá chật (>= 8 hồ sơ và tủ đã đủ rộng >= 64 ngăn), nhân viên tự động sắp xếp ngăn đó thành cây tìm kiếm nhị phân (Red-Black Tree) để tìm nhanh thay vì lục từng tờ.',
    },
    howItWorks: [
      { step: 1, title: 'Hash Spreading', detail: '`h ^ (h >>> 16)` trộn bit cao xuống bit thấp trước khi `& (n - 1)`.' },
      { step: 2, title: 'Resize 2x', detail: 'Khi `size > capacity * 0.75`, tạo mảng mới gấp đôi và phân bổ lại node.' },
      { step: 3, title: 'Treeify', detail: 'Bucket >= 8 phần tử và `capacity >= 64` chuyển LinkedList thành Red-Black Tree.' },
      { step: 4, title: 'ConcurrentHashMap', detail: 'CAS cho slot trống; `synchronized (headNode)` khi ghi đụng độ.' },
      { step: 5, title: 'LRU LinkedHashMap', detail: '`accessOrder = true` + `removeEldestEntry()` tạo LRU Cache O(1).' },
    ],
    comparison: {
      title: 'Chọn đúng Collection theo Workload',
      headers: ['Collection', 'Độ phức tạp / Thread-safety', 'Use case chuẩn'],
      rows: [
        ['`HashMap` / `ArrayList`', 'O(1) lookup / Không thread-safe', 'Mặc định cho single-thread & local state'],
        ['`ConcurrentHashMap`', 'O(1) CAS + bin lock / Thread-safe', 'Shared in-memory map đa luồng (cấm null)'],
        ['`ArrayDeque`', 'O(1) 2 đầu / Không boxing overhead', 'Thay thế `Stack` và `LinkedList` cho Stack/Queue'],
        ['`EnumMap` / `EnumSet`', 'O(1) array/bitmask cực nhanh', 'Khi key/element là Java Enum'],
      ],
    },
    whenToUse: [
      'Dùng `HashMap.newHashMap(expectedSize)` khi biết trước kích thước để tránh resize.',
      'Dùng `ArrayDeque` cho Stack/Queue và `ArrayList` cho danh sách duyệt tuần tự.',
      'Dùng `EnumMap` khi key là Enum.',
    ],
    whenNotToUse: [
      'Không dùng object mutable làm key của `HashMap`.',
      'Không gọi đệ quy `computeIfAbsent()` trên `ConcurrentHashMap`.',
      'Không dùng `CopyOnWriteArrayList` nếu tần suất ghi cao.',
    ],
    misconceptions: [
      { myth: '`LinkedList` luôn nhanh hơn `ArrayList` khi thêm/xóa.', reality: 'Do phá vỡ CPU Cache Locality và tốn 24+ bytes/node, `LinkedList` thường chậm hơn `ArrayList`.' },
      { myth: '`HashMap` chuyển sang Red-Black Tree ngay khi bucket có 8 phần tử bất kể kích thước.', reality: 'Nếu `table.length < 64`, `HashMap` sẽ `resize()` thay vì treeify.' },
      { myth: '`ConcurrentHashMap` cho phép `null` value giống `HashMap`.', reality: 'Cấm tuyệt đối `null` key/value để tránh nhập nhằng trong môi trường đa luồng.' },
    ],
  },

  'java-mastery:java-functional-streams-optional': {
    mentalModel: {
      summary:
        'Lambda dựa trên `invokedynamic` giúp giảm cấp phát class, còn Stream xử lý **lazy theo chiều dọc** và short-circuit khi gặp terminal operation. Tuy nhiên `parallelStream()` dùng chung `ForkJoinPool.commonPool()` và `Optional.orElse()` đánh giá **eager** dễ gây bug nghiêm trọng.',
      analogyTitle: 'Dây chuyền lắp ráp kéo theo nhu cầu (Pull-based)',
      analogy:
        'Stream không chạy hết bước 1 cho cả 1 triệu món rồi mới sang bước 2; nó kéo từng món qua `filter -> map -> findFirst` và dừng ngay khi tìm thấy món đầu tiên đạt chuẩn.',
    },
    howItWorks: [
      { step: 1, title: 'invokedynamic', detail: '`LambdaMetafactory` liên kết Lambda lúc runtime, tránh sinh `.class` thừa.' },
      { step: 2, title: 'Effectively Final', detail: 'Biến local capture vào Lambda không được gán lại để an toàn Stack.' },
      { step: 3, title: 'Lazy Pipeline', detail: 'Intermediate ops chỉ xây dựng pipeline; Terminal op mới kích hoạt chạy.' },
      { step: 4, title: 'Collectors Merge', detail: '`Collectors.toMap(k, v, mergeFn)` tránh lỗi Duplicate key.' },
      { step: 5, title: 'Optional.orElseGet', detail: 'Dùng Supplier `orElseGet(() -> ...)` để chỉ chạy fallback khi rỗng.' },
    ],
    comparison: {
      title: 'So sánh các lựa chọn Stream & Optional',
      headers: ['Cặp so sánh', 'Lựa chọn an toàn', 'Bẫy cần tránh'],
      rows: [
        ['Optional fallback', '`orElseGet(() -> fn())` (Lazy)', '`orElse(fn())` (Eager luôn chạy `fn()`)'],
        ['`Collectors.toMap`', 'Truyền merge function `(a, b) -> a`', 'Thiếu merge function -> `Duplicate key`'],
        ['Xử lý I/O song song', 'Virtual Threads / Custom Executor', '`parallelStream()` (nghẽn `commonPool`)'],
        ['Biến đổi 1 -> N', '`flatMap` hoặc `mapMulti` (Java 16+)', 'Tạo nhiều Stream con không cần thiết'],
      ],
    },
    whenToUse: [
      'Đặt `filter()` trước `map()` trong Stream pipeline.',
      'Dùng `Optional` làm kiểu trả về của method tìm kiếm.',
      'Dùng `orElseGet()` cho mọi fallback cần tính toán hoặc gọi DB.',
    ],
    whenNotToUse: [
      'Không dùng `parallelStream()` cho tác vụ gọi DB/HTTP.',
      'Không dùng `Optional` làm field của Entity hoặc tham số method.',
      'Không mutate biến/collection bên ngoài trong `Stream.forEach()`.',
    ],
    misconceptions: [
      { myth: '`Optional.orElse(create())` chỉ gọi `create()` khi giá trị null.', reality: '`create()` luôn được gọi trước khi vào `orElse()`.' },
      { myth: '`parallelStream()` luôn nhanh hơn `stream()` thường.', reality: 'Với tập nhỏ hoặc có I/O blocking, `parallelStream()` chậm hơn và gây nghẽn `commonPool`.' },
      { myth: 'Lambda chỉ là syntactic sugar cho Anonymous Inner Class.', reality: 'Lambda dùng `invokedynamic`, khác hoàn toàn về bytecode và cấp phát bộ nhớ.' },
    ],
  },

  'java-mastery:java-generics-pecs-modern-serialization': {
    mentalModel: {
      summary:
        'Java Generics là **Invariant** lúc compile và bị **Type Erasure** lúc runtime. Nguyên tắc **PECS** (`? extends T` cho Producer đọc ra, `? super T` cho Consumer ghi vào) giúp thiết kế API linh hoạt mà vẫn an toàn kiểu. Về dữ liệu, tránh Java Native `Serializable` (RCE) và tận dụng `record`, `sealed`, FFM API.',
      analogyTitle: 'Giỏ trái cây chỉ đọc và Giỏ chỉ bỏ vào',
      analogy:
        'Nếu bạn có một giỏ `List<? extends Fruit>` (Producer), bạn chắc chắn lấy ra được `Fruit`, nhưng không thể bỏ `Apple` vào vì biết đâu đó là giỏ `Banana`. Ngược lại, `List<? super Apple>` (Consumer) cho phép bạn bỏ `Apple` vào an toàn.',
    },
    howItWorks: [
      { step: 1, title: 'Invariance', detail: '`List<Integer>` không phải subtype của `List<Number>` để bảo vệ heap.' },
      { step: 2, title: 'PECS Wildcards', detail: '`? extends T` để đọc `T`; `? super T` để ghi `T`.' },
      { step: 3, title: 'Bridge Methods', detail: 'Compiler sinh bridge method giữ đa hình sau khi Type Erasure.' },
      { step: 4, title: 'Serialization Security', detail: 'Loại bỏ `ObjectInputStream` để tránh Gadget Chain RCE.' },
      { step: 5, title: 'Modern Java 17-25', detail: '`sealed` + `record` exhaustiveness, unnamed `_`, FFM `Arena`/`MemorySegment`.' },
    ],
    comparison: {
      title: 'PECS Wildcards & Serialization Formats',
      headers: ['Khái niệm', 'Đặc điểm / An toàn', 'Ví dụ chuẩn'],
      rows: [
        ['`? extends T` (Producer)', 'Chỉ đọc ra `T`, không ghi được (trừ `null`)', '`List<? extends Number> src`'],
        ['`? super T` (Consumer)', 'Ghi được `T`, đọc ra chỉ là `Object`', '`List<? super Integer> dst`'],
        ['JSON / Protobuf', 'An toàn, đa ngôn ngữ, kiểm soát schema', 'Jackson / gRPC'],
        ['Java `Serializable`', 'Nguy cơ RCE cao qua Gadget Chains', 'Tránh dùng cho dữ liệu mạng'],
      ],
    },
    whenToUse: [
      'Áp dụng PECS (`? extends` / `? super`) khi viết utility/library method.',
      'Dùng `sealed interface` + `record` cho Domain Result/Error ADT.',
      'Dùng FFM API (`Arena`, `MemorySegment`) thay JNI ở Java 22+.',
    ],
    whenNotToUse: [
      'Không dùng `ObjectInputStream.readObject()` cho dữ liệu từ user/mạng.',
      'Không trả về mảng varargs `T[]` ra ngoài hàm `@SafeVarargs`.',
      'Không dùng raw type (`List` thay vì `List<T>`).',
    ],
    misconceptions: [
      { myth: 'Có thể tạo `new T()` hoặc `new T[10]` trong Java Generics.', reality: 'Type Erasure xóa `T` lúc runtime nên không thể khởi tạo trực tiếp.' },
      { myth: '`List<Object>` là cha của `List<String>`.', reality: 'Generics là Invariant; cha chung của mọi `List` là `List<?>`.' },
      { myth: 'Java `Serializable` an toàn nếu chỉ dùng nội bộ.', reality: 'Mọi dữ liệu qua mạng/queue đều có thể bị giả mạo nếu thiếu `ObjectInputFilter`.' },
    ],
  },

  'java-mastery:java-jvm-classloader-jit-jmh': {
    mentalModel: {
      summary:
        'JVM nạp class theo **Parent Delegation** (`Bootstrap -> Platform -> App`), chạy bytecode bằng **Interpreter** rồi nâng cấp các hot method qua **JIT C1 -> C2** (Method Inlining + Escape Analysis biến object ngắn hạn thành cấp phát trên Stack). Đo hiệu năng đúng bắt buộc dùng **JMH** (`Warmup` + `Blackhole`).',
      analogyTitle: 'Phiên dịch viên nâng cấp thành Nhà máy in tốc độ cao',
      analogy:
        'Interpreter giống người phiên dịch từng dòng; khi thấy một đoạn được đọc đi đọc lại 10.000 lần, JIT C2 biên dịch hẳn thành mã máy tối ưu và thậm chí gộp luôn các biến tạm vào thanh ghi CPU (Escape Analysis).',
    },
    howItWorks: [
      { step: 1, title: 'Parent Delegation', detail: 'ClassLoader con ủy quyền lên cha trước để bảo vệ `java.lang.*`.' },
      { step: 2, title: 'Tiered Compilation', detail: 'Interpreter (Tier 0) -> C1 (Tier 1-3) -> C2 (Tier 4).' },
      { step: 3, title: 'Escape Analysis', detail: 'Object không thoát khỏi method được Scalar Replacement trên Stack.' },
      { step: 4, title: 'Deoptimization', detail: 'Nếu giả định profiling thay đổi, JVM quay về Interpreter an toàn.' },
      { step: 5, title: 'Cleaner & JMH', detail: '`Cleaner` thay `finalize()`; JMH dùng `Blackhole` chống Dead Code Elimination.' },
    ],
    comparison: {
      title: 'Reference Types & Lỗi nạp Class',
      headers: ['Khái niệm', 'Cơ chế / Thời điểm', 'Ghi chú Production'],
      rows: [
        ['`ClassNotFoundException`', 'Checked Exception khi gọi `Class.forName()`', 'Thiếu class hoặc sai tên chuỗi'],
        ['`NoClassDefFoundError`', 'Error lúc runtime dù có lúc compile', 'Thiếu JAR hoặc lỗi `static {}` trước đó'],
        ['`WeakReference`', 'GC thu hồi ngay kỳ sau nếu không còn strong ref', 'Nền tảng `WeakHashMap`'],
        ['`PhantomReference` + `Cleaner`', 'Dọn tài nguyên native sau khi object chết', 'Thay thế `finalize()`'],
      ],
    },
    whenToUse: [
      'Dùng JMH (`@Warmup`, `Blackhole`) cho mọi microbenchmark.',
      'Dùng `Cleaner` + `AutoCloseable` nếu quản lý tài nguyên native.',
      'Giữ method nhỏ gọn để JIT C2 dễ Inlining.',
    ],
    whenNotToUse: [
      'Không đo hiệu năng bằng `System.nanoTime()` trong vòng `for` đơn giản.',
      'Không override `finalize()`.',
      'Không giữ tham chiếu static tới ClassLoader của plugin/webapp.',
    ],
    misconceptions: [
      { myth: 'Mọi `new Object()` trong Java đều tốn kém cấp phát Heap và GC.', reality: 'Nhờ Escape Analysis, nhiều object ngắn hạn được Scalar Replacement trên Stack với chi phí bằng 0.' },
      { myth: '`ClassNotFoundException` và `NoClassDefFoundError` là một.', reality: 'Một bên là Checked Exception khi nạp động, một bên là Error khi thiếu class lúc runtime.' },
      { myth: 'Code Java chạy chậm vì là ngôn ngữ thông dịch.', reality: 'HotSpot JIT C2 biên dịch hot-path thành native machine code tối ưu ngang C++.' },
    ],
  },

  'java-mastery:java-io-nio-offheap-build': {
    mentalModel: {
      summary:
        'Java I/O tiến hóa từ BIO blocking sang NIO/NIO.2 (`Path`/`Files`, `Selector` multiplexing) và **Direct `ByteBuffer` Off-Heap** + **Zero-Copy (`transferTo()`)**. Ở tầng Build/Deploy, phải tính cả Off-Heap vào RAM container và nắm quy tắc mediation của Maven (Nearest) vs Gradle (Highest).',
      analogyTitle: 'Băng chuyền thẳng từ Kho ra Xe tải (Zero-Copy)',
      analogy:
        'I/O thường giống việc bốc hàng từ kho (Disk) -> phòng kiểm tra (OS) -> văn phòng (JVM Heap) -> rồi mới ra xe tải (NIC). `transferTo()` đẩy thẳng từ kho/OS ra xe tải mà không cần đi qua văn phòng JVM.',
    },
    howItWorks: [
      { step: 1, title: 'NIO.2 & UTF-8', detail: '`Files.readString(Path.of(...))` dùng UTF-8 mặc định từ Java 18+.' },
      { step: 2, title: 'Direct ByteBuffer', detail: 'Cấp phát Off-Heap ngoài `-Xmx`, giới hạn bởi `-XX:MaxDirectMemorySize`.' },
      { step: 3, title: 'Zero-Copy transferTo', detail: 'Dùng `sendfile` đẩy dữ liệu thẳng từ OS Page Cache sang Socket.' },
      { step: 4, title: 'NIO Selector & HttpClient', detail: '1 thread giám sát nhiều channel; `java.net.http.HttpClient` hỗ trợ HTTP/2.' },
      { step: 5, title: 'Maven/Gradle & JPMS', detail: 'Dùng BOM khóa version; JPMS kiểm soát encapsulation (`--add-opens`).' },
    ],
    comparison: {
      title: 'Heap ByteBuffer vs Direct ByteBuffer & Maven vs Gradle',
      headers: ['Tiêu chí', 'Heap ByteBuffer / Maven', 'Direct ByteBuffer / Gradle'],
      rows: [
        ['Vị trí bộ nhớ', 'JVM Heap (chịu GC)', 'Off-Heap Native (`-XX:MaxDirectMemorySize`)'],
        ['Chi phí tạo & I/O', 'Tạo nhanh, nhưng phải copy khi gọi OS I/O', 'Tạo chậm hơn, I/O cực nhanh (nên pool lại)'],
        ['Dependency Mediation', 'Maven: Nearest-Definition Wins', 'Gradle: Highest Version Wins'],
        ['Đồng bộ Version', '`<dependencyManagement>` BOM', '`platform(...)` BOM + Lockfiles'],
      ],
    },
    whenToUse: [
      'Dùng `FileChannel.transferTo()` khi stream file lớn qua mạng.',
      'Đặt `-XX:MaxDirectMemorySize` và `-XX:MaxMetaspaceSize` khi chạy JVM trong Docker.',
      'Dùng `./mvnw` / `./gradlew` Wrapper + BOM cho mọi dự án.',
    ],
    whenNotToUse: [
      'Không cấp phát `ByteBuffer.allocateDirect()` liên tục cho buffer nhỏ mà không pool.',
      'Không đặt `-Xmx` bằng 100% RAM container (sẽ bị Linux OOMKiller giết).',
      'Không dùng `FileReader` thiếu charset trên Java < 18.',
    ],
    misconceptions: [
      { myth: 'Chỉ cần đặt `-Xmx` là JVM không bao giờ dùng quá mức RAM đó.', reality: 'JVM còn dùng Metaspace, Direct ByteBuffer, Thread Stacks và CodeCache ở Off-Heap.' },
      { myth: 'Maven luôn chọn phiên bản thư viện mới nhất khi có xung đột.', reality: 'Maven chọn bản gần root nhất (Nearest-Definition Wins), không phải bản mới nhất.' },
      { myth: 'Java `HttpClient` mới không hỗ trợ HTTP/2.', reality: '`java.net.http.HttpClient` (Java 11+) hỗ trợ sẵn HTTP/2 và `sendAsync()`.' },
    ],
  },
};
