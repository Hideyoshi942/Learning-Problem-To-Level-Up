export default {
  slug: 'object-storage-cdn-media-pipeline',
  order: 52,
  title: 'Object Storage, CDN & Media Pipeline',
  emoji: '☁️',
  description:
    'S3/MinIO Presigned URLs, Multipart Upload, CDN Cache-Control & Content-Hash Invalidation, Async Media Transcoding, Upload Security (Magic Bytes, Antivirus, Anti-SSRF, Bucket Isolation), Storage Classes & Lifecycle.',
  project: 'Thiết kế pipeline upload, kiểm duyệt bảo mật và phân phối media qua S3 + CDN',
  problems: [
    'Upload file lớn đi qua Backend API gây nghẽn RAM/CPU và timeout kết nối.',
    'Người dùng upload file giả mạo đuôi .jpg nhưng thực chất là script độc hại hoặc SVG chứa XSS.',
    'Cập nhật ảnh/video mới nhưng CDN vẫn trả về bản cũ do cache không bị invalidate.'
  ],
  concepts: [
    {
      name: 'S3 / MinIO Presigned URLs',
      icon: '🔐',
      explain:
        'Thay vì proxy file qua Backend, Backend cấp một Presigned URL có chữ ký HMAC và thời hạn ngắn (ví dụ 5 phút) để Client upload trực tiếp lên S3/MinIO. Backend chỉ lưu metadata và kiểm soát quyền trước khi cấp URL.',
      tip: 'Luôn ràng buộc `Content-Type` và `Content-Length-Range` trong policy của Presigned URL để client không thể upload file quá cỡ.',
      example: `// Java AWS SDK v2 tạo Presigned PUT URL
PutObjectRequest objectRequest = PutObjectRequest.builder()
    .bucket("app-uploads-quarantine")
    .key("users/101/avatar.jpg")
    .contentType("image/jpeg")
    .build();
PresignedPutObjectRequest presigned = presigner.presignPutObject(r -> r
    .signatureDuration(Duration.ofMinutes(5))
    .putObjectRequest(objectRequest));`
    },
    {
      name: 'Multipart Upload cho File Lớn',
      icon: '📦',
      explain:
        'Với file > 100MB (video, backup), Multipart Upload chia file thành nhiều phần (part, tối thiểu 5MB trừ part cuối), upload song song và có thể resume từng part nếu rớt mạng, sau đó gọi CompleteMultipartUpload để S3 ghép lại.',
      tip: 'Cấu hình Lifecycle Rule tự động hủy (AbortIncompleteMultipartUpload) sau 1-3 ngày để tránh tốn tiền lưu trữ các part rác.',
      example: `// Quy trình Multipart Upload:
// 1. CreateMultipartUpload -> nhận uploadId
// 2. UploadPart (partNumber=1..N) song song -> nhận ETag từng part
// 3. CompleteMultipartUpload(uploadId, [{partNumber, ETag}...])`
    },
    {
      name: 'CDN Cache-Control & Content-Hash Invalidation',
      icon: '⚡',
      explain:
        'Đặt `Cache-Control: public, max-age=31536000, immutable` cho tài sản tĩnh kèm Content-Hash trong tên file (ví dụ `banner.a8f91c.webp`). Khi nội dung đổi, hash đổi nên URL mới tự động bypass cache cũ mà không cần gọi API Purge CDN tốn kém.',
      tip: 'Với HTML hoặc manifest không có hash, dùng `Cache-Control: no-cache` (hoặc `s-maxage=60, stale-while-revalidate=300`) để luôn kiểm tra ETag.',
      example: `Cache-Control: public, max-age=31536000, immutable
ETag: "9b2cf535f27731c974343645a3985328"`
    },
    {
      name: 'Async Media Transcoding Pipeline',
      icon: '🎞️',
      explain:
        'Không resize ảnh hay transcode video đồng bộ trong HTTP request. Sau khi client upload lên bucket tạm (quarantine), S3 Event Notification đẩy message vào SQS/Kafka để Worker dùng FFmpeg/libvips xử lý, tạo nhiều độ phân giải (HLS/WebP) rồi đẩy sang bucket public.',
      tip: 'Luôn strip EXIF metadata (tọa độ GPS, thông tin thiết bị) khỏi ảnh người dùng trước khi đưa ra public.',
      example: `# Worker xử lý bất đồng bộ:
# S3 (quarantine) -> SQS -> Media Worker (FFmpeg / Sharp) -> S3 (public) -> CDN`
    },
    {
      name: 'Upload Security: Magic Bytes, Antivirus, Anti-SSRF & Bucket Isolation',
      icon: '🛡️',
      explain:
        'Không tin tưởng đuôi file hay header `Content-Type` từ client. Phải kiểm tra Magic Bytes (ví dụ JPEG bắt đầu bằng `FF D8 FF`, PNG là `89 50 4E 47`), quét virus (ClamAV) ở bucket quarantine, tách biệt bucket upload với domain chính để tránh XSS, và chặn SSRF nếu hỗ trợ upload từ URL.',
      tip: 'Phục vụ file user upload từ một domain riêng (ví dụ `usercontent.example.com`) với header `Content-Disposition: attachment` hoặc `X-Content-Type-Options: nosniff`.',
      example: `// Kiểm tra Magic Bytes PNG (89 50 4E 47)
boolean isPng = bytes.length >= 4
    && (bytes[0] & 0xFF) == 0x89
    && bytes[1] == 0x50
    && bytes[2] == 0x4E
    && bytes[3] == 0x47;`
    },
    {
      name: 'Storage Classes & Lifecycle Policies',
      icon: '🗄️',
      explain:
        'Dữ liệu nóng dùng S3 Standard; dữ liệu ít truy cập sau 30-90 ngày tự động chuyển sang Standard-IA hoặc Glacier Instant/Deep Archive để giảm 60-80% chi phí lưu trữ.',
      tip: 'Chú ý phí retrieval và minimum storage duration (30-180 ngày) của Glacier trước khi chuyển các file nhỏ hoặc hay bị xóa sớm.',
      example: `{
  "Rules": [{
    "ID": "ArchiveOldLogs",
    "Status": "Enabled",
    "Transitions": [{ "Days": 30, "StorageClass": "STANDARD_IA" }, { "Days": 90, "StorageClass": "GLACIER" }],
    "AbortIncompleteMultipartUpload": { "DaysAfterInitiation": 2 }
  }]
}`
    }
  ],
  demos: [
    {
      title: 'Java: Kiểm tra Magic Bytes & tạo Content-Hash Key',
      language: 'java',
      code: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;

public class UploadSecurityDemo {
    static String detectMimeByMagicBytes(byte[] header) {
        if (header.length >= 3 && (header[0] & 0xFF) == 0xFF && (header[1] & 0xFF) == 0xD8 && (header[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (header.length >= 4 && (header[0] & 0xFF) == 0x89 && header[1] == 0x50 && header[2] == 0x4E && header[3] == 0x47) {
            return "image/png";
        }
        return "application/octet-stream";
    }

    public static void main(String[] args) throws Exception {
        byte[] fakeJpg = new byte[] { 0x3C, 0x73, 0x76, 0x67 }; // "<svg"
        byte[] realPng = new byte[] { (byte) 0x89, 0x50, 0x4E, 0x47 };
        System.out.println("fake.jpg -> " + detectMimeByMagicBytes(fakeJpg));
        System.out.println("real.png -> " + detectMimeByMagicBytes(realPng));
    }
}`
    },
    {
      title: 'JavaScript: Tính Cache-Control & kiểm tra Policy Upload',
      language: 'javascript',
      code: `function buildAssetHeaders(filename, hasContentHash) {
  if (hasContentHash) {
    return {
      key: filename,
      cacheControl: 'public, max-age=31536000, immutable'
    };
  }
  return {
    key: filename,
    cacheControl: 'public, max-age=60, stale-while-revalidate=300'
  };
}

console.log(buildAssetHeaders('hero.9f8a12.webp', true));
console.log(buildAssetHeaders('config.json', false));`
    }
  ],
  codingChallenges: [
    {
      id: 'upload-policy-validator',
      title: 'Kiểm tra chính sách Upload & Magic Bytes',
      task:
        'Viết hàm validateUpload(file, policy) với file = { name, sizeBytes, magicHex } (ví dụ magicHex = "FFD8FF" hoặc "89504E47") và policy = { maxBytes, allowedMimes }. Xác định MIME thực tế từ magicHex ("FFD8FF" -> "image/jpeg", "89504E47" -> "image/png", "25504446" -> "application/pdf", khác -> "unknown"). Trả về { allowed: boolean, detectedMime: string, reason: string }.',
      fnName: 'validateUpload',
      starterCode: `function validateUpload(file, policy) {
  // TODO: Kiểm tra magicHex và sizeBytes theo policy
  return { allowed: false, detectedMime: 'unknown', reason: 'NOT_IMPLEMENTED' };
}`,
      solution: `function validateUpload(file, policy) {
  const hex = String(file.magicHex || '').toUpperCase();
  let detectedMime = 'unknown';
  if (hex.startsWith('FFD8FF')) detectedMime = 'image/jpeg';
  else if (hex.startsWith('89504E47')) detectedMime = 'image/png';
  else if (hex.startsWith('25504446')) detectedMime = 'application/pdf';

  if (detectedMime === 'unknown' || !policy.allowedMimes.includes(detectedMime)) {
    return { allowed: false, detectedMime, reason: 'INVALID_MIME' };
  }
  if (file.sizeBytes <= 0 || file.sizeBytes > policy.maxBytes) {
    return { allowed: false, detectedMime, reason: 'SIZE_EXCEEDED' };
  }
  return { allowed: true, detectedMime, reason: 'OK' };
}`,
      hint: 'Chuẩn hóa magicHex sang chữ hoa và dùng startsWith để nhận diện JPEG (FFD8FF), PNG (89504E47), PDF (25504446).',
      testCases: [
        {
          name: 'PNG hợp lệ trong giới hạn dung lượng',
          args: [
            { name: 'avatar.png', sizeBytes: 102400, magicHex: '89504E470D0A' },
            { maxBytes: 5242880, allowedMimes: ['image/jpeg', 'image/png'] }
          ],
          expected: { allowed: true, detectedMime: 'image/png', reason: 'OK' }
        },
        {
          name: 'File giả mạo đuôi .jpg nhưng magic bytes là SVG/HTML',
          args: [
            { name: 'evil.jpg', sizeBytes: 2048, magicHex: '3C737667' },
            { maxBytes: 5242880, allowedMimes: ['image/jpeg', 'image/png'] }
          ],
          expected: { allowed: false, detectedMime: 'unknown', reason: 'INVALID_MIME' }
        }
      ],
      java: {
        starterCode: `import java.util.*;

public class UploadPolicyValidator {
    public static Map<String, Object> validate(String magicHex, long sizeBytes, long maxBytes, List<String> allowedMimes) {
        // TODO: Validate magic bytes and file size
        return Map.of("allowed", false, "detectedMime", "unknown", "reason", "NOT_IMPLEMENTED");
    }
}`,
        solution: `import java.util.*;

public class UploadPolicyValidator {
    public static Map<String, Object> validate(String magicHex, long sizeBytes, long maxBytes, List<String> allowedMimes) {
        String hex = magicHex == null ? "" : magicHex.toUpperCase();
        String detectedMime = "unknown";
        if (hex.startsWith("FFD8FF")) detectedMime = "image/jpeg";
        else if (hex.startsWith("89504E47")) detectedMime = "image/png";
        else if (hex.startsWith("25504446")) detectedMime = "application/pdf";

        if (detectedMime.equals("unknown") || !allowedMimes.contains(detectedMime)) {
            return Map.of("allowed", false, "detectedMime", detectedMime, "reason", "INVALID_MIME");
        }
        if (sizeBytes <= 0 || sizeBytes > maxBytes) {
            return Map.of("allowed", false, "detectedMime", detectedMime, "reason", "SIZE_EXCEEDED");
        }
        return Map.of("allowed", true, "detectedMime", detectedMime, "reason", "OK");
    }
}`,
        checks: {
          mustContain: [
            { pattern: 'FFD8FF', label: 'Kiểm tra Magic Bytes JPEG' },
            { pattern: '89504E47', label: 'Kiểm tra Magic Bytes PNG' },
            { pattern: 'SIZE_EXCEEDED', label: 'Kiểm tra giới hạn dung lượng' }
          ]
        },
        junitTest: `import org.junit.jupiter.api.Test;
import java.util.*;
import static org.junit.jupiter.api.Assertions.*;

class UploadPolicyValidatorTest {
    @Test
    void rejectsSpoofedExtension() {
        Map<String, Object> res = UploadPolicyValidator.validate("3C737667", 1024, 5000000, List.of("image/jpeg", "image/png"));
        assertEquals(false, res.get("allowed"));
        assertEquals("INVALID_MIME", res.get("reason"));
    }
}`
      }
    }
  ],
  callouts: [
    {
      type: 'danger',
      icon: '🚨',
      title: 'Không bao giờ tin Content-Type từ Client',
      body: 'Kẻ tấn công có thể đổi tên file `payload.html` thành `avatar.jpg` và gửi `Content-Type: image/jpeg`. Luôn kiểm tra Magic Bytes ở worker và phục vụ file user upload từ domain riêng biệt (Bucket Isolation).'
    },
    {
      type: 'success',
      icon: '✅',
      title: 'Content-Hash + Immutable Cache',
      body: 'Đính kèm hash nội dung vào tên file giúp bạn đặt `max-age=31536000, immutable` để đạt cache hit rate > 99% trên CDN mà không bao giờ lo người dùng thấy file cũ khi deploy bản mới.'
    }
  ],
  quiz: [
    {
      q: 'Lợi ích chính của S3 Presigned URL trong kiến trúc upload là gì?',
      options: [
        'Client upload trực tiếp lên S3, không làm nghẽn băng thông và RAM của Backend',
        'Tự động nén ảnh sang WebP trước khi gửi',
        'Không cần cấu hình CORS trên S3',
        'Cho phép upload không giới hạn thời gian với 1 URL cố định'
      ],
      answer: 0,
      explain:
        'Presigned URL offload toàn bộ lưu lượng file khỏi Backend, giúp Backend chỉ xử lý auth và metadata nhẹ.'
    },
    {
      q: 'Tại sao cần cấu hình `AbortIncompleteMultipartUpload` trên S3 Lifecycle?',
      options: [
        'Để xóa các part rác khi client rớt mạng giữa chừng, tránh tốn tiền lưu trữ ẩn',
        'Để tăng tốc độ download qua CDN',
        'Để tự động chuyển file sang Glacier sau 1 ngày',
        'Để chống tấn công DDoS'
      ],
      answer: 0,
      explain:
        'Các part đã upload nhưng chưa CompleteMultipartUpload vẫn tính phí lưu trữ như bình thường nếu không có rule tự hủy.'
    },
    {
      q: 'Cách tốt nhất để tránh lỗi CDN trả về file cũ khi cập nhật ảnh/JS là gì?',
      options: [
        'Đưa Content-Hash vào tên file (ví dụ app.8f12a.js) và dùng Cache-Control: immutable',
        'Tắt hoàn toàn cache trên CDN',
        'Đặt max-age=1 giây cho mọi file',
        'Yêu cầu người dùng nhấn Ctrl+F5'
      ],
      answer: 0,
      explain:
        'Content-Hash tạo ra URL mới mỗi khi nội dung thay đổi, vừa giữ được cache dài hạn vừa cập nhật tức thì.'
    },
    {
      q: 'Kiểm tra Magic Bytes giúp ngăn chặn rủi ro nào?',
      options: [
        'File giả mạo đuôi mở rộng hoặc Content-Type (ví dụ file HTML/SVG/EXE đội lốt .jpg)',
        'Lỗi hết dung lượng ổ cứng',
        'Lỗi CDN không nén Gzip',
        'Lỗi timeout khi upload file 5GB'
      ],
      answer: 0,
      explain:
        'Magic Bytes đọc những byte đầu tiên của nội dung file thực tế, không thể bị giả mạo chỉ bằng cách đổi tên file.'
    },
    {
      q: 'Vì sao nên tách bucket `quarantine` và bucket `public` khi xử lý media?',
      options: [
        'Để quét virus, kiểm tra Magic Bytes và transcode/strip EXIF an toàn trước khi công khai',
        'Vì S3 không cho phép đọc và ghi trên cùng 1 bucket',
        'Để giảm 50% giá tiền S3',
        'Để bắt buộc phải dùng CloudFront'
      ],
      answer: 0,
      explain:
        'Quarantine bucket cô lập file chưa kiểm duyệt, chỉ sau khi worker xác nhận an toàn và xử lý xong mới copy sang public bucket.'
    }
  ]
};
