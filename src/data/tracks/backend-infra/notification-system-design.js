export default {
  slug: 'notification-system-design',
  order: 61,
  title: 'System Design: Multi-Channel Notification System',
  emoji: '🔔',
  description:
    'Thiết kế hệ thống thông báo đa kênh (Push APNs/FCM, Email, SMS) quy mô lớn: Priority Queues (OTP vs Marketing), Per-User Rate Limit, Deduplication & Multi-Vendor Failover.',
  project: {
    name: 'Omnichannel Notification Platform',
    desc: 'Thiết kế hệ thống gửi 50 triệu thông báo/ngày đảm bảo OTP < 2s, chống spam người dùng và tự động failover nhà cung cấp.',
  },
  problems: [
    'Chiến dịch Marketing gửi 5 triệu email làm tắc nghẽn hàng đợi, khiến mã OTP đăng nhập bị trễ 10 phút.',
    'Worker retry khi mạng chập chờn làm người dùng nhận 3 tin nhắn SMS giống hệt nhau.',
    'Nhà cung cấp SMS chính bị sập hoặc nghẽn cục bộ nhưng hệ thống không tự chuyển sang nhà cung cấp dự phòng.',
  ],
  concepts: [
    {
      name: 'Priority Queues (Cô lập P0 OTP khỏi P3 Marketing)',
      icon: '🚦',
      explain:
        'Tuyệt đối không dùng chung 1 queue cho mọi loại thông báo. Tách thành các topic/queue độc lập theo độ ưu tiên: P0 (OTP, Cảnh báo bảo mật), P1 (Giao dịch đơn hàng), P2 (Tương tác xã hội), P3 (Marketing/Promo) với worker pool riêng biệt.',
      tip: 'Cấp SLA riêng cho P0 (< 2 giây) và có auto-scaling worker tách biệt hoàn toàn với P3.',
      example: `Topics: notif.p0.critical | notif.p1.transactional | notif.p3.marketing`,
    },
    {
      name: 'Per-User Rate Limiting & Quiet Hours',
      icon: '🔕',
      explain:
        'Để tránh spam làm người dùng tắt thông báo (opt-out), kiểm tra User Preferences (kênh bật/tắt), Quiet Hours (không gửi promo lúc 23h–7h theo múi giờ user) và Per-User Frequency Cap (ví dụ tối đa 3 push marketing/ngày) bằng Redis.',
      tip: 'Luôn cho phép P0 (OTP/Bảo mật) bỏ qua Quiet Hours và Frequency Cap.',
      example: `String key = "notif:cap:" + userId + ":" + today;
// Redis INCR + EXPIRE 86400`,
    },
    {
      name: 'Deduplication (Idempotency) & Exponential Retry',
      icon: '🛡️',
      explain:
        'Mỗi yêu cầu gửi thông báo phải kèm `notification_id` (hoặc `event_id`). Worker kiểm tra Redis/DB trước khi gọi vendor để chống gửi trùng khi retry. Nếu vendor trả lỗi 5xx/timeout, đẩy sang Delayed Retry Queue với exponential backoff.',
      tip: 'Lưu trạng thái gửi (`PENDING -> SENT -> DELIVERED/FAILED`) để hỗ trợ audit và tránh gửi lại.',
      example: `Boolean firstTime = redis.setIfAbsent("dedup:" + notifId, "1", Duration.ofHours(24));`,
    },
    {
      name: 'Multi-Vendor Failover & Circuit Breaker',
      icon: '🔀',
      explain:
        'Không phụ thuộc 1 nhà cung cấp duy nhất (ví dụ SMS: Twilio + Vonage; Email: SES + SendGrid). Bọc mỗi vendor bằng Circuit Breaker (Resilience4j) và Weighted Router: nếu vendor chính lỗi > 5%, tự động chuyển traffic sang vendor dự phòng.',
      tip: 'Theo dõi Delivery Rate theo từng vendor + quốc gia vì có vendor mạnh ở VN nhưng yếu ở US/EU.',
      example: `if (twilioBreaker.getState() == State.OPEN) { return vonageClient.send(msg); }`,
    },
    {
      name: 'Template Versioning & Localization (i18n)',
      icon: '📝',
      explain:
        'Tách nội dung ra khỏi code bằng Template Service hỗ trợ biến động (`{{otp}}`, `{{orderId}}`), đa ngôn ngữ (`vi`, `en`) và phiên bản hóa. Render template ở worker ngay trước khi gửi hoặc cache template đã compile.',
      tip: 'Validate đủ biến bắt buộc ngay ở Notification API trước khi đẩy vào queue để fail-fast.',
      example: `Template("otp_login", "vi", "Ma OTP cua ban la {{code}}, het han sau 3 phut.")`,
    },
    {
      name: 'Delivery Tracking & Bounce/Feedback Loop',
      icon: '📈',
      explain:
        'Nhận Webhook từ APNs/FCM/SES để ghi nhận `Delivered`, `Opened`, `Bounced`, `Unsubscribed`. Tự động đánh dấu invalid device token hoặc hard-bounce email để ngừng gửi, bảo vệ uy tín IP/Domain (Sender Reputation).',
      tip: 'Gửi lặp lại vào email hard-bounce quá nhiều sẽ khiến domain của bạn bị Gmail/Outlook cho vào hòm Spam.',
      example: `if (webhook.type == HARD_BOUNCE) userContactRepo.markEmailInvalid(webhook.email);`,
    },
  ],
  diagram: {
    title: 'Kiến trúc Multi-Channel Notification System',
    caption: 'Từ API Validation qua Priority Queues, Rate Limit/Dedup tới Multi-Vendor Adapters',
    nodes: [
      { id: 'api', label: 'Notification API', desc: 'Validate Template & Dedup Key', layer: 'ingest' },
      { id: 'pq', label: 'Priority Queues (P0..P3)', desc: 'Cô lập OTP khỏi Marketing', layer: 'queue' },
      { id: 'wrk', label: 'Channel Workers', desc: 'Check Prefs, Quiet Hours & Cap', layer: 'worker' },
      { id: 'ven', label: 'Vendor Router (CB)', desc: 'APNs/FCM, SES/SendGrid, Twilio', layer: 'vendor' },
      { id: 'trk', label: 'Tracking & Bounce DB', desc: 'Webhook Analytics & Token Cleanup', layer: 'data' },
    ],
    flows: [
      ['api', 'pq', 'Route by Priority'],
      ['pq', 'wrk', 'Consume P0 First'],
      ['wrk', 'ven', 'Send + Failover'],
      ['ven', 'trk', 'Delivery Webhook'],
    ],
  },
  demos: [
    {
      id: 'notif-failover-java',
      label: 'Java: Multi-Vendor Failover & Dedup Guard',
      language: 'java',
      code: `public class NotificationSender {
  public String sendWithDedup(String notifId, boolean alreadySent, boolean primaryHealthy) {
    if (alreadySent) return "SKIPPED_DUPLICATE";
    if (primaryHealthy) return "SENT_PRIMARY";
    return "SENT_FALLBACK";
  }
}`,
    },
    {
      id: 'notif-dispatch-js',
      label: 'JS: Lọc trùng, kiểm tra Opt-out & Sắp xếp ưu tiên P0..P3',
      language: 'javascript',
      code: `function dispatch(items, optedOutUsers) {
  const seen = new Set();
  const out = [];
  for (const it of items) {
    if (seen.has(it.id)) continue;
    seen.add(it.id);
    if (it.priority > 0 && optedOutUsers.includes(it.userId)) continue;
    out.push(it);
  }
  return out.sort((a, b) => a.priority - b.priority);
}

console.log(JSON.stringify(dispatch([
  { id: "n1", userId: "u1", priority: 3 },
  { id: "n2", userId: "u1", priority: 0 },
  { id: "n1", userId: "u1", priority: 3 },
], ["u1"])));`,
    },
  ],
  codingChallenges: [
    {
      id: 'notification-priority-dispatcher',
      title: 'Notification Priority & Dedup Dispatcher',
      task: 'Viết hàm dispatchNotifications(items, optedOutUsers) nhận danh sách `{ id, userId, priority }` (0 = P0 OTP, 1..3 = thấp hơn). Loại bỏ phần tử trùng `id` (giữ bản đầu tiên), bỏ qua các thông báo có `priority > 0` nếu `userId` nằm trong `optedOutUsers`, rồi trả về mảng `id` đã sắp xếp theo `priority` tăng dần (giữ nguyên thứ tự gốc nếu cùng priority).',
      fnName: 'dispatchNotifications',
      starterCode: `function dispatchNotifications(items, optedOutUsers) {
  // TODO: dedup theo id, lọc opt-out (trừ priority === 0), sort theo priority tăng dần, trả về mảng id
  return [];
}`,
      solution: `function dispatchNotifications(items, optedOutUsers) {
  const seen = new Set();
  const optedOut = new Set(optedOutUsers || []);
  const valid = [];
  for (const it of items) {
    if (seen.has(it.id)) continue;
    seen.add(it.id);
    if (it.priority > 0 && optedOut.has(it.userId)) continue;
    valid.push(it);
  }
  valid.sort((a, b) => a.priority - b.priority);
  return valid.map((x) => x.id);
}`,
      hint: 'P0 (priority === 0) là thông báo bảo mật/OTP nên luôn được gửi kể cả khi user đã opt-out marketing.',
      testCases: [
        {
          name: 'Dedup, bypass P0 opt-out, sort P0 first',
          args: [
            [
              { id: 'm1', userId: 'u1', priority: 3 },
              { id: 'otp1', userId: 'u1', priority: 0 },
              { id: 'm1', userId: 'u1', priority: 3 },
              { id: 't1', userId: 'u2', priority: 1 },
            ],
            ['u1'],
          ],
          expected: ['otp1', 't1'],
        },
      ],
      java: {
        starterCode: `import java.util.*;

public class NotificationDispatcher {
  public List<String> dispatchNotifications(List<String[]> items, Set<String> optedOutUsers) {
    // items: [id, userId, priorityStr]
    return new ArrayList<>();
  }
}`,
        solution: `import java.util.*;

public class NotificationDispatcher {
  public List<String> dispatchNotifications(List<String[]> items, Set<String> optedOutUsers) {
    Set<String> seen = new HashSet<>();
    List<String[]> valid = new ArrayList<>();
    for (String[] it : items) {
      String id = it[0], userId = it[1];
      int prio = Integer.parseInt(it[2]);
      if (!seen.add(id)) continue;
      if (prio > 0 && optedOutUsers != null && optedOutUsers.contains(userId)) continue;
      valid.add(it);
    }
    valid.sort(Comparator.comparingInt(a -> Integer.parseInt(a[2])));
    List<String> res = new ArrayList<>();
    for (String[] it : valid) res.add(it[0]);
    return res;
  }
}`,
        junitTest: `@Test
void testDispatch() {
  var d = new NotificationDispatcher();
  var res = d.dispatchNotifications(
      List.of(new String[]{"m1","u1","3"}, new String[]{"otp1","u1","0"}),
      Set.of("u1")
  );
  assertEquals(List.of("otp1"), res);
}`,
        checks: {
          mustContain: [
            { pattern: 'seen\\.add|contains\\(', label: 'Chống trùng lặp theo id' },
            { pattern: 'sort\\(', label: 'Sắp xếp theo độ ưu tiên priority' },
          ],
          mustNotContain: [
            { pattern: 'Thread\\.sleep', label: 'Không dùng Thread.sleep' },
          ],
        },
      },
    },
  ],
  quiz: [
    {
      q: 'Giải pháp quan trọng nhất để chiến dịch Marketing không làm chậm tin nhắn OTP là gì?',
      options: [
        'Tăng kích thước DB lên gấp đôi',
        'Tách Priority Queues và Worker Pool riêng biệt (P0 OTP vs P3 Marketing)',
        'Tắt hoàn toàn retry cho OTP',
        'Dùng chung 1 queue nhưng tăng prefetch',
      ],
      answer: 1,
      explain: 'Cô lập hàng đợi và worker theo độ ưu tiên (Bulkhead) đảm bảo P3 không thể làm nghẽn P0.',
    },
    {
      q: 'Thông báo nào nên được phép bỏ qua Quiet Hours và Opt-out Marketing?',
      options: [
        'Thông báo giảm giá cuối tuần',
        'P0: Mã OTP đăng nhập và cảnh báo bảo mật tài khoản',
        'Bản tin tuần',
        'Gợi ý kết bạn',
      ],
      answer: 1,
      explain: 'Thông báo bảo mật/OTP (P0) bắt buộc phải gửi ngay để người dùng đăng nhập hoặc bảo vệ tài khoản.',
    },
    {
      q: 'Vì sao cần xử lý Webhook Hard-Bounce từ nhà cung cấp Email (SES/SendGrid)?',
      options: [
        'Để xóa tài khoản người dùng ngay lập tức',
        'Ngừng gửi vào địa chỉ email không tồn tại nhằm bảo vệ Sender Reputation tránh bị đánh dấu Spam',
        'Để giảm kích thước template',
        'Để bỏ qua bước Deduplication',
      ],
      answer: 1,
      explain: 'Tỷ lệ bounce cao khiến IP/Domain bị Gmail/Outlook chặn hoặc đưa vào thư mục Spam.',
    },
    {
      q: 'Cơ chế nào giúp tránh gửi trùng 2 SMS giống nhau khi worker bị timeout và retry?',
      options: [
        'Lưu Idempotency / Deduplication key theo notification_id trong Redis/DB trước khi gọi vendor',
        'Giảm số lượng worker xuống 1',
        'Chuyển sang dùng UDP',
        'Tăng timeout lên 10 phút',
      ],
      answer: 0,
      explain: 'Deduplication key giúp phát hiện notification_id đã được xử lý và bỏ qua an toàn.',
    },
  ],
  callouts: [
    {
      type: 'info',
      icon: '🔔',
      title: 'Bulkhead theo Priority',
      body: 'Luôn tách riêng Queue + Worker + Vendor Quota cho P0 (OTP) và P3 (Marketing).',
    },
    {
      type: 'warning',
      icon: '⚠️',
      title: 'Đừng quên Sender Reputation',
      body: 'Tự động vô hiệu hóa device token hết hạn và email hard-bounce dựa trên webhook phản hồi từ vendor.',
    },
  ],
}
