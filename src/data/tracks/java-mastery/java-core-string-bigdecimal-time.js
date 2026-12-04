export default {
  slug: 'java-core-string-bigdecimal-time',
  order: 1,
  title: 'Java Core Foundations: Equality, String Pool, Exceptions, BigDecimal & java.time',
  emoji: '☕',
  description:
    'Nền tảng Java Core chuẩn production: Pass-by-Value & Integer Cache (-128..127), hợp đồng equals/hashCode, String Pool & Compact Strings, try-with-resources, BigDecimal tiền tệ và java.time (Instant/ZonedDateTime/Clock).',
  project: {
    name: 'Financial Ledger & Multi-Timezone Invoice Formatter',
    desc: 'Xây dựng bộ tính tiền tệ chính xác bằng BigDecimal (HALF_EVEN) và chuẩn hóa timestamp đa múi giờ bằng Instant/ZonedDateTime/Clock.',
  },
  problems: [
    {
      icon: '💸',
      title: 'Dùng double/float tính tiền gây sai số 0.1 + 0.2 = 0.30000000000000004',
      desc: 'Thanh toán và đối soát kế toán bị lệch từng xu vì dùng kiểu dấu phẩy động nhị phân IEEE 754 hoặc khởi tạo `new BigDecimal(0.1)`.',
    },
    {
      icon: '🧩',
      title: 'So sánh Integer bằng `==` chạy đúng với 100 nhưng sai với 1000',
      desc: '`Integer.valueOf()` chỉ cache trong khoảng `-128..127`; ngoài khoảng này `==` so sánh tham chiếu object thay vì giá trị.',
    },
    {
      icon: '🕒',
      title: 'Dùng `SimpleDateFormat` static gây lỗi sai ngày giờ dưới tải đồng thời',
      desc: '`SimpleDateFormat` không thread-safe; nhiều thread dùng chung làm hỏng dữ liệu ngày tháng âm thầm.',
    },
  ],
  concepts: [
    {
      name: 'Pass-by-Value & Integer Cache (-128..127)',
      icon: '🎯',
      explain:
        'Java LUÔN truyền tham trị (Pass-by-Value): với primitive là copy giá trị, với object là copy giá trị của reference (không thể reassign biến ngoài hàm). `Integer` cache giá trị `-128..127`; ngoài khoảng này `a == b` trả `false`.',
      tip: 'Luôn dùng `.equals()` hoặc `Objects.equals(a, b)` khi so sánh wrapper (`Integer`, `Long`, `String`).',
      example: `Integer a = 127, b = 127; // a == b là true (cache)
Integer x = 200, y = 200; // x == y là false -> dùng Objects.equals(x, y)`,
    },
    {
      name: 'Hợp đồng equals() & hashCode()',
      icon: '🤝',
      explain:
        'Nếu `a.equals(b)` là `true` thì `a.hashCode() == b.hashCode()` BẮT BUỘC phải `true`. Nếu override `equals()` mà quên `hashCode()`, object sẽ bị mất khi bỏ vào `HashMap` hoặc `HashSet`.',
      tip: 'Dùng Java `record` hoặc `Objects.equals`/`Objects.hash` để tự động đảm bảo hợp đồng.',
      example: `@Override public int hashCode() { return Objects.hash(id, sku); }`,
    },
    {
      name: 'String Pool, Compact Strings & StringBuilder',
      icon: '🧵',
      explain:
        '`String` bất biến và dùng Compact Strings (mảng `byte[]` với coder `LATIN1` hoặc `UTF16` từ Java 9+, tiết kiệm ~50% RAM). String literal nằm trong String Pool; nối chuỗi trong vòng lặp phải dùng `StringBuilder` (không dùng `StringBuffer` đồng bộ chậm).',
      tip: 'Dùng Text Blocks `"""..."""` (Java 15+) cho SQL/JSON template dễ đọc.',
      example: `var sb = new StringBuilder();
for (var item : items) sb.append(item).append(',');`,
    },
    {
      name: 'Exceptions & try-with-resources',
      icon: '🛡️',
      explain:
        '`Throwable` chia thành `Error` (lỗi JVM như OOM, không catch) và `Exception` (Checked vs Unchecked `RuntimeException`). `try-with-resources` tự động gọi `close()` cho `AutoCloseable` và giữ nguyên Suppressed Exceptions.',
      tip: 'Trong hot-path hiệu năng cực cao, tránh tạo exception làm control flow vì `fillInStackTrace()` rất tốn CPU.',
      example: `try (var conn = ds.getConnection()) { /* tự đóng kể cả khi lỗi */ }`,
    },
    {
      name: 'BigDecimal cho Tiền tệ & RoundingMode',
      icon: '💰',
      explain:
        'Tuyệt đối không dùng `double`/`float` cho tiền. Khởi tạo bằng `new BigDecimal("0.1")` hoặc `BigDecimal.valueOf(0.1)` (cấm `new BigDecimal(0.1)`). Chia số phải chỉ định `RoundingMode.HALF_EVEN` (Banker’s rounding). Dùng `compareTo() == 0` thay `equals()` vì `equals` phân biệt scale (`1.0` != `1.00`).',
      tip: 'Hoặc lưu tiền dưới dạng `long` theo đơn vị nhỏ nhất (cents/đồng).',
      example: `BigDecimal fee = amount.multiply(new BigDecimal("0.025")).setScale(2, RoundingMode.HALF_EVEN);`,
    },
    {
      name: 'java.time (Instant, ZonedDateTime, Clock)',
      icon: '🕒',
      explain:
        'Thay thế hoàn toàn `java.util.Date` và `SimpleDateFormat` bằng `java.time` (immutable, thread-safe): dùng `Instant` cho timestamp UTC lưu DB, `ZonedDateTime` cho hiển thị theo múi giờ người dùng, và inject `Clock` để unit test thời gian xác định.',
      tip: 'Luôn lưu UTC (`Instant` / `OffsetDateTime`) ở DB và chỉ convert sang timezone user ở tầng hiển thị.',
      example: `Instant now = Instant.now(clock);
ZonedDateTime vn = now.atZone(ZoneId.of("Asia/Ho_Chi_Minh"));`,
    },
  ],
  diagram: {
    title: 'Java Core Pillars: Memory, Money & Time',
    caption: 'Wrapper Cache, Compact Strings, BigDecimal Scale & UTC Instant',
    nodes: [
      { id: 'eq', label: 'Objects.equals / hashCode', desc: 'An toàn ngoài [-128..127]', layer: 'l1' },
      { id: 'str', label: 'String Pool & StringBuilder', desc: 'Compact byte[] LATIN1/UTF16', layer: 'l2' },
      { id: 'money', label: 'BigDecimal("0.1")', desc: 'HALF_EVEN + compareTo()', layer: 'l3' },
      { id: 'time', label: 'Instant + Clock', desc: 'Immutable & Thread-safe', layer: 'l4' },
    ],
    flows: [
      ['eq', 'str', 'Immutable Keys'],
      ['str', 'money', 'String constructor'],
      ['money', 'time', 'Audit Ledger'],
    ],
  },
  demos: [
    {
      id: 'java-bigdecimal-time-demo',
      label: 'Java: BigDecimal HALF_EVEN & java.time.Instant',
      language: 'java',
      code: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.ZoneId;

public class InvoiceCalc {
    public static void main(String[] args) {
        var price = new BigDecimal("19.99");
        var tax = price.multiply(new BigDecimal("0.08")).setScale(2, RoundingMode.HALF_EVEN);
        System.out.println("Total: " + price.add(tax));
        System.out.println("VN Time: " + Instant.now().atZone(ZoneId.of("Asia/Ho_Chi_Minh")));
    }
}`,
    },
    {
      id: 'js-money-precision-sim',
      label: 'JS: Mô phỏng sai số Float vs Integer Minor Units',
      language: 'javascript',
      code: `console.log('Float 0.1 + 0.2 =', 0.1 + 0.2);
const minorTotal = 10 + 20; // 10 cents + 20 cents
console.log('Minor units =', (minorTotal / 100).toFixed(2));`,
    },
  ],
  exercises: [
    {
      id: 'fix-bigdecimal-equality',
      title: 'Sửa lỗi so sánh tiền tệ & sai số dấu phẩy động',
      task: 'Sửa hàm calcTotalCents(priceCents, qty, taxPct) tính tổng tiền theo đơn vị minor unit (cents) làm tròn chuẩn, tránh sai số float 0.1 + 0.2.',
      buggyCode: `function calcTotalCents(priceCents, qty, taxPct) {
  // Bug: dùng phép chia/nhân float chưa làm tròn nguyên
  return (priceCents * qty) * (1 + taxPct / 100);
}
console.log(calcTotalCents(1999, 1, 8));`,
      expectedOutput: '2159',
      solution: `function calcTotalCents(priceCents, qty, taxPct) {
  const sub = priceCents * qty;
  const tax = Math.round((sub * taxPct) / 100);
  return sub + tax;
}
console.log(calcTotalCents(1999, 1, 8));`,
      hint: 'Tính phần thuế nguyên bằng `Math.round((sub * taxPct) / 100)` rồi cộng vào `sub`.',
      java: {
        buggyCode: `import java.math.BigDecimal;

public class MoneyHelper {
    public boolean isSameAmount(BigDecimal a, BigDecimal b) {
        // Bug: equals() trả false với 10.0 và 10.00
        return a.equals(b);
    }
}`,
        solution: `import java.math.BigDecimal;

public class MoneyHelper {
    public boolean isSameAmount(BigDecimal a, BigDecimal b) {
        return a != null && b != null && a.compareTo(b) == 0;
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'compareTo\\(b\\)\\s*==\\s*0', label: 'Dùng compareTo() == 0 để so sánh giá trị BigDecimal' },
          ],
          mustNotContain: [
            { pattern: 'a\\.equals\\(b\\)', label: 'Không dùng BigDecimal.equals() vì phân biệt scale' },
          ],
        },
        junitTest: `@Test
void shouldIgnoreScaleWhenComparingMoney() {
    assertTrue(new MoneyHelper().isSameAmount(new BigDecimal("10.0"), new BigDecimal("10.00")));
}`,
      },
    },
  ],
  templates: [
    {
      id: 'java-bigdecimal-time-cheatsheet',
      title: 'Template: BigDecimal & java.time Production Cheat Sheet',
      filename: 'java-money-time-cheatsheet.md',
      content: `# Java Money & Time Rules
1. Tiền tệ: luôn dùng BigDecimal("0.1") hoặc BigDecimal.valueOf(0.1); CẤM new BigDecimal(double).
2. Chia / làm tròn: .setScale(2, RoundingMode.HALF_EVEN).
3. So sánh giá trị BigDecimal: a.compareTo(b) == 0 (KHÔNG dùng equals).
4. Thời gian: lưu Instant (UTC), hiển thị ZonedDateTime, inject Clock để test.`,
    },
  ],
  callouts: [
    {
      type: 'danger',
      icon: '💸',
      title: 'Cấm dùng double/float và BigDecimal.equals() cho tiền',
      body: 'new BigDecimal("10.0").equals(new BigDecimal("10.00")) trả về false vì khác scale! Luôn dùng compareTo() == 0.',
    },
    {
      type: 'info',
      icon: '🔗',
      title: 'Liên kết sang Spring Boot',
      body: 'Khi làm việc với @Entity JPA và Jackson DTO, luôn dùng Instant và BigDecimal để đồng bộ với cột NUMERIC/TIMESTAMPTZ.',
    },
  ],
  quiz: [
    {
      q: 'Kết quả của `new BigDecimal("10.0").equals(new BigDecimal("10.00"))` là gì?',
      options: [
        'true vì cùng giá trị 10',
        'false vì `BigDecimal.equals()` kiểm tra cả giá trị lẫn scale (1 vs 2)',
        'Ném ArithmeticException',
        'Lỗi compile',
      ],
      answer: 1,
      explain:
        '`BigDecimal.equals()` so sánh cả unscaled value và scale; muốn so sánh giá trị số phải dùng `compareTo() == 0`.',
    },
    {
      q: 'Vì sao `Integer.valueOf(100) == Integer.valueOf(100)` là `true` nhưng với `1000` lại là `false`?',
      options: [
        'Vì JVM chỉ hỗ trợ số <= 127',
        'Vì `IntegerCache` mặc định chỉ cache các giá trị từ -128 đến 127',
        'Vì 1000 là kiểu long',
        'Vì Garbage Collector xóa số 1000',
      ],
      answer: 1,
      explain:
        'Ngoài khoảng `-128..127`, `Integer.valueOf()` tạo object `Integer` mới trên Heap nên `==` (so sánh tham chiếu) trả về `false`.',
    },
    {
      q: 'Class nào trong `java.time` nên dùng để lưu timestamp sự kiện vào database theo chuẩn UTC?',
      options: [
        'java.util.Date',
        'java.time.Instant',
        'java.text.SimpleDateFormat',
        'java.time.LocalTime',
      ],
      answer: 1,
      explain:
        '`Instant` đại diện cho một điểm trên dòng thời gian UTC, bất biến và thread-safe.',
    },
    {
      q: 'Cơ chế Compact Strings từ Java 9+ giúp `String` tiết kiệm RAM bằng cách nào?',
      options: [
        'Nén chuỗi bằng GZIP',
        'Dùng mảng `byte[]` với coder `LATIN1` (1 byte/char) thay vì `char[]` (2 bytes/char) khi chuỗi chỉ chứa ASCII/Latin-1',
        'Xóa khoảng trắng tự động',
        'Lưu toàn bộ String ra ổ cứng',
      ],
      answer: 1,
      explain:
        'Compact Strings giảm gần một nửa bộ nhớ cho các chuỗi Latin-1 phổ biến.',
    },
    {
      q: 'Nếu override `equals()` nhưng quên override `hashCode()`, điều gì xảy ra khi đưa object vào `HashMap`?',
      options: [
        'Không có vấn đề gì',
        'Hai object bằng nhau theo `equals()` có `hashCode()` khác nhau nên rơi vào bucket khác nhau và không tìm thấy khi `get()`',
        'JVM tự động sinh `hashCode()` khớp với `equals()`',
        'HashMap tự chuyển sang TreeMap',
      ],
      answer: 1,
      explain:
        'Vi phạm hợp đồng `equals`/`hashCode` làm `HashMap`/`HashSet` hoạt động sai hoàn toàn.',
    },
  ],
};
