export default [
  {
    id: 'pm-1',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Khách hàng Enterprise liên tục yêu cầu xây dựng một tính năng phức tạp mất 2 tháng dev. Bạn sẽ xử lý thế nào?',
    questionEn: 'An Enterprise customer keeps requesting a complex feature that takes 2 months of engineering effort. How would you handle this?',
    topicRef: { trackId: 'product-management', slug: 'product-discovery' },
    timeLimitSec: 300,
    keyPoints: [
      'Không nhảy thẳng vào Solution Space; phỏng vấn khách hàng theo Mom Test để tìm vấn đề gốc (Problem Space).',
      'Kiểm tra xem bao nhiêu khách hàng khác cũng gặp nỗi đau tương tự (Market sizing / Reach).',
      'Đề xuất giải pháp thay thế nhẹ hơn (Workaround / 80-20 solution) hoặc kiểm chứng giả định trước khi cam kết.',
    ],
    redFlags: [
      'Đồng ý xây ngay chỉ vì khách hàng trả tiền nhiều.',
      'Từ chối thẳng thừng mà không tìm hiểu lý do đằng sau yêu cầu.',
    ],
    followUps: [
      'Nếu họ dọa hủy hợp đồng nếu không làm thì sao?',
      'Bạn sẽ đo lường thành công của giải pháp thay thế như thế nào?',
    ],
    sampleFramework: 'Problem Discovery (Mom Test) -> Impact Sizing -> Alternative / MVP -> Trade-off Alignment',
  },
  {
    id: 'pm-2',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Tỷ lệ kích hoạt người dùng mới (Activation Rate) của ứng dụng giảm từ 45% xuống 30% trong 2 tuần qua. Hãy trình bày cách điều tra.',
    questionEn: 'Your app Activation Rate dropped from 45% to 30% over the past 2 weeks. Walk me through how you would investigate.',
    topicRef: { trackId: 'product-management', slug: 'product-metrics-ab-testing' },
    timeLimitSec: 360,
    keyPoints: [
      'Kiểm tra tính toàn vẹn dữ liệu (Data integrity / Tracking bug) trước tiên.',
      'Phân tách (Segment) theo nền tảng (iOS/Android/Web), phiên bản app, nguồn traffic (Acquisition channel).',
      'Kiểm tra các thay đổi gần đây (Release mới, A/B test, sự cố API/3rd party) và xem lại phễu từng bước.',
    ],
    redFlags: [
      'Đoán mò nguyên nhân và đề xuất sửa UI ngay lập tức.',
      'Quên kiểm tra lỗi tracking hoặc yếu tố mùa vụ/nguồn traffic.',
    ],
    followUps: [
      'Nếu traffic từ một kênh quảng cáo mới tăng đột biến thì sao?',
      'Bạn cần phối hợp với ai để xác nhận lỗi kỹ thuật?',
    ],
    sampleFramework: 'Sanity Check (Data) -> Segmentation -> Funnel Breakdown -> Recent Changes -> Action Plan',
  },
  {
    id: 'pm-3',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Team Engineering muốn dành 100% thời gian của 2 Sprint tới để refactor hệ thống, trong khi Business cần ra mắt tính năng mới. Bạn xử lý thế nào?',
    questionEn: 'Engineering wants to spend 100% of the next 2 Sprints refactoring, while Business demands new features. How do you resolve this?',
    topicRef: { trackId: 'product-management', slug: 'stakeholder-tech-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Tìm hiểu rõ rủi ro thực sự của Tech Debt (độ ổn định, tốc độ phát triển, bảo mật).',
      'Dịch Tech Debt sang ngôn ngữ kinh doanh (rủi ro downtime, mất doanh thu, chậm tiến độ tương lai).',
      'Đề xuất phương án cân bằng (ví dụ: dành 20-30% capacity mỗi Sprint hoặc tách phần rủi ro nhất làm trước).',
    ],
    redFlags: [
      'Đứng hẳn về phía Business và ép Dev làm tính năng mới.',
      'Đứng hẳn về phía Dev và dừng toàn bộ roadmap kinh doanh 1 tháng.',
    ],
    followUps: [
      'Làm sao để tránh tình trạng Tech Debt tích tụ quá lớn trong tương lai?',
    ],
    sampleFramework: 'Understand Risk -> Translate to Business Impact -> Negotiate Hybrid Allocation (e.g., 80/20)',
  },
  {
    id: 'pm-4',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Bạn có 5 ý tưởng tính năng cho quý tới nhưng nguồn lực chỉ đủ làm 2. Bạn chọn bằng cách nào?',
    questionEn: 'You have 5 feature ideas for next quarter but capacity for only 2. How do you prioritize?',
    topicRef: { trackId: 'product-management', slug: 'prd-prioritization' },
    timeLimitSec: 300,
    keyPoints: [
      'Đối chiếu với mục tiêu chiến lược (OKR / North Star Metric) của quý.',
      'Áp dụng framework định lượng như RICE (Reach, Impact, Confidence, Effort) để giảm cảm tính.',
      'Xem xét Dependencies và rủi ro kỹ thuật cùng Tech Lead trước khi chốt.',
    ],
    redFlags: [
      'Chọn theo ý kiến người có chức vụ cao nhất (HiPPO).',
      'Chỉ nhìn vào Impact mà bỏ qua Effort và Confidence.',
    ],
    followUps: [
      'Nếu điểm RICE của 2 tính năng ngang nhau thì bạn chọn thế nào?',
    ],
    sampleFramework: 'Strategic Alignment -> RICE Scoring -> Dependency Check -> Stakeholder Buy-in',
  },
  {
    id: 'pm-5',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Khi nào bạn quyết định tự xây dựng (Build) một hệ thống thay vì mua giải pháp có sẵn (Buy SaaS)?',
    questionEn: 'When would you decide to Build a system in-house rather than Buy an existing SaaS solution?',
    topicRef: { trackId: 'product-management', slug: 'stakeholder-tech-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Chỉ Build khi đó là lợi thế cạnh tranh cốt lõi (Core Differentiator) của doanh nghiệp.',
      'Tính toán TCO (Total Cost of Ownership) trong 3-5 năm bao gồm chi phí bảo trì, không chỉ chi phí ban đầu.',
      'Cân nhắc Time-to-market, yêu cầu bảo mật/tuân thủ (Compliance) và khả năng tùy biến.',
    ],
    redFlags: [
      'Muốn tự build mọi thứ vì nghĩ "code của mình thì miễn phí".',
    ],
    followUps: [
      'Nếu giải pháp Buy đáp ứng 80% nhu cầu, 20% còn lại bạn xử lý sao?',
    ],
    sampleFramework: 'Core vs Context -> TCO (3-5 yrs) -> Time-to-Market -> Security/Compliance',
  },
  {
    id: 'pm-6',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Bạn chạy A/B test được 3 ngày và thấy nhóm B thắng với p-value = 0.03. Bạn có dừng test để ship ngay không?',
    questionEn: 'Your A/B test has been running for 3 days and Variant B is winning with p = 0.03. Do you stop and ship it now?',
    topicRef: { trackId: 'product-management', slug: 'product-metrics-ab-testing' },
    timeLimitSec: 240,
    keyPoints: [
      'Không dừng sớm vì sẽ mắc bẫy Peeking Trap, làm tăng mạnh tỷ lệ dương tính giả (False Positive).',
      'Cần chạy đủ cỡ mẫu (Sample Size) đã tính trước và đủ chu kỳ tuần (tối thiểu 1-2 tuần) để tránh nhiễu ngày thường/cuối tuần.',
      'Kiểm tra thêm Guardrail Metrics trước khi ra quyết định cuối cùng.',
    ],
    redFlags: [
      'Dừng ngay lập tức vì thấy p < 0.05.',
    ],
    followUps: [
      'Điều gì xảy ra nếu bạn quên kiểm tra Novelty Effect (hiệu ứng mới lạ)?',
    ],
    sampleFramework: 'Peeking Trap Warning -> Sample Size & Weekly Cycle -> Guardrail Check',
  },
  {
    id: 'pm-7',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Hãy kể về một lần bạn phải nói "Không" với một Stakeholder cấp cao. Bạn đã làm thế nào?',
    questionEn: 'Tell me about a time you had to say "No" to a senior stakeholder. How did you handle it?',
    topicRef: { trackId: 'product-management', slug: 'stakeholder-tech-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Lắng nghe để hiểu mục tiêu kinh doanh thực sự đằng sau yêu cầu của họ.',
      'Dùng dữ liệu và Trade-off minh bạch (chi phí cơ hội nếu làm yêu cầu đó).',
      'Đề xuất phương án thay thế hoặc đưa vào lộ trình Next/Later một cách tôn trọng.',
    ],
    redFlags: [
      'Nói xấu hoặc đổ lỗi cho team Engineering.',
      'Từ chối cảm tính không có dữ liệu.',
    ],
    followUps: [
      'Họ phản ứng thế nào sau cuộc nói chuyện đó?',
    ],
    sampleFramework: 'STAR (Situation, Task, Action with Data/Trade-off, Result)',
  },
  {
    id: 'pm-8',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Hãy xác định North Star Metric và Guardrail Metrics cho một ứng dụng giao đồ ăn (như GrabFood / ShopeeFood).',
    questionEn: 'Define the North Star Metric and Guardrail Metrics for a food delivery app.',
    topicRef: { trackId: 'product-management', slug: 'product-metrics-ab-testing' },
    timeLimitSec: 300,
    keyPoints: [
      'NSM phản ánh giá trị cho cả 3 bên (Người mua, Tài xế, Nhà hàng): ví dụ "Số đơn hàng giao thành công đúng giờ mỗi tuần".',
      'Guardrail Metrics: Tỷ lệ hủy đơn, Thời gian giao trung bình, Đánh giá sao của khách hàng, Chi phí khuyến mãi/đơn.',
    ],
    redFlags: [
      'Chọn "Tổng số lượt tải app" hoặc chỉ chọn "Doanh thu" mà bỏ qua trải nghiệm giao hàng.',
    ],
    followUps: [
      'Nếu NSM tăng nhưng tỷ lệ khách hàng quay lại giảm thì sao?',
    ],
    sampleFramework: 'Value Exchange (3-sided marketplace) -> NSM -> Guardrail Metrics',
  },
  {
    id: 'pm-9',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Làm thế nào để bạn viết một bản PRD đủ rõ ràng cho Engineering mà không mất quá nhiều thời gian?',
    questionEn: 'How do you write a PRD that is clear enough for Engineering without spending weeks on documentation?',
    topicRef: { trackId: 'product-management', slug: 'prd-prioritization' },
    timeLimitSec: 240,
    keyPoints: [
      'Dùng cấu trúc Lean PRD: Problem, Goals/Metrics, Non-Goals, User Flows, Acceptance Criteria.',
      'Nhấn mạnh phần Non-Goals để tránh Scope Creep.',
      'Review sớm với Tech Lead và Designer để phát hiện Edge Cases trước khi code.',
    ],
    redFlags: [
      'Viết tài liệu dài lê thê không ai đọc hoặc thiếu Acceptance Criteria.',
    ],
    followUps: [
      'Bạn xử lý thế nào khi yêu cầu thay đổi giữa Sprint?',
    ],
    sampleFramework: 'Lean PRD Structure -> Non-Goals -> Given-When-Then AC -> Early Tech Review',
  },
  {
    id: 'pm-10',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Technical',
    questionVi: 'Bạn chuẩn bị ra mắt một tính năng thanh toán mới có rủi ro cao. Kế hoạch Rollout của bạn là gì?',
    questionEn: 'You are about to launch a high-risk payment feature. What is your rollout plan?',
    topicRef: { trackId: 'product-management', slug: 'roadmapping-delivery' },
    timeLimitSec: 300,
    keyPoints: [
      'Sử dụng Feature Flags và Phased Rollout (Internal -> 5% -> 25% -> 100%).',
      'Thiết lập Monitoring & Alerting theo thời gian thực cho tỷ lệ lỗi và độ trễ.',
      'Chuẩn bị sẵn Rollback plan và thông báo cho đội CS/Support trước khi mở.',
    ],
    redFlags: [
      'Deploy thẳng 100% người dùng cùng lúc.',
      'Không có kế hoạch Rollback hoặc không báo cho CS.',
    ],
    followUps: [
      'Nếu ở mức 5% phát hiện lỗi 2%, bạn quyết định thế nào?',
    ],
    sampleFramework: 'Feature Flags -> Phased Rollout -> Real-time Monitoring -> Rollback & CS Readiness',
  },
  {
    id: 'pm-11',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Làm sao để kiểm chứng một ý tưởng tính năng mới trong 3 ngày mà không cần viết code backend?',
    questionEn: 'How can you validate a new feature idea in 3 days without writing any backend code?',
    topicRef: { trackId: 'product-management', slug: 'product-discovery' },
    timeLimitSec: 240,
    keyPoints: [
      'Xác định giả định rủi ro nhất (Riskiest Assumption) cần kiểm chứng.',
      'Áp dụng Fake Door test (nút bấm đo tỷ lệ click), Concierge MVP (làm thủ công phía sau), hoặc Interactive Prototype.',
      'Đặt tiêu chí thành công (Success threshold) rõ ràng trước khi test.',
    ],
    redFlags: [
      'Chỉ đi hỏi bạn bè/đồng nghiệp xem ý tưởng có hay không.',
    ],
    followUps: [
      'Làm sao để tránh làm người dùng khó chịu khi dùng Fake Door test?',
    ],
    sampleFramework: 'Riskiest Assumption -> Low-cost Experiment (Fake Door / Prototype) -> Success Criteria',
  },
  {
    id: 'pm-12',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Tại sao bạn nên dùng mô hình Now-Next-Later thay vì Gantt Chart cho Product Roadmap?',
    questionEn: 'Why should you use a Now-Next-Later roadmap instead of a traditional Gantt chart?',
    topicRef: { trackId: 'product-management', slug: 'roadmapping-delivery' },
    timeLimitSec: 240,
    keyPoints: [
      'Phần mềm có độ bất định cao; Gantt chart tạo ra lời hứa giả tạo về ngày hoàn thành xa.',
      'Now-Next-Later phản ánh đúng mức độ tự tin và tập trung vào Outcome thay vì Output.',
      'Giúp team linh hoạt điều chỉnh giải pháp khi có dữ liệu mới từ Discovery.',
    ],
    redFlags: [
      'Cho rằng không cần bất kỳ mốc thời gian nào cho các chiến dịch Marketing/Legal.',
    ],
    followUps: [
      'Nếu sếp vẫn đòi biết ngày ra mắt chính xác cho quý sau thì sao?',
    ],
    sampleFramework: 'Uncertainty Management -> Outcome Focus -> Flexibility vs Fixed Commitments',
  },
  {
    id: 'pm-13',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Hãy kể về một tính năng bạn từng ra mắt nhưng thất bại (không đạt metric kỳ vọng). Bạn học được gì?',
    questionEn: 'Tell me about a feature you launched that failed to meet its target metrics. What did you learn?',
    topicRef: { trackId: 'product-management', slug: 'product-discovery' },
    timeLimitSec: 300,
    keyPoints: [
      'Nhận trách nhiệm thẳng thắn, không đổ lỗi cho Dev hay Marketing.',
      'Phân tích nguyên nhân gốc (chọn sai vấn đề, thiếu discovery, hay thực thi kém).',
      'Nêu rõ bài học cụ thể đã áp dụng vào quy trình làm việc sau đó.',
    ],
    redFlags: [
      'Nói rằng mình chưa bao giờ thất bại.',
      'Đổ lỗi hoàn toàn cho người khác.',
    ],
    followUps: [
      'Sau khi thấy thất bại, bạn quyết định giữ lại, sửa hay xóa tính năng đó?',
    ],
    sampleFramework: 'Context -> What Failed (Metrics) -> Root Cause -> Actionable Learning',
  },
  {
    id: 'pm-14',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Đường cong Cohort Retention của sản phẩm đang giảm dần về 0% ở ngày thứ 30. Bạn sẽ làm gì?',
    questionEn: 'Your product Cohort Retention curve is trending down toward 0% by Day 30. What do you do?',
    topicRef: { trackId: 'product-management', slug: 'product-metrics-ab-testing' },
    timeLimitSec: 300,
    keyPoints: [
      'Nhận diện sản phẩm chưa đạt Product-Market Fit.',
      'Dừng việc đổ thêm tiền chạy quảng cáo (Acquisition) vì sẽ chỉ đốt tiền vào cái xô thủng.',
      'Phỏng vấn nhóm người dùng rời bỏ và nhóm ít ỏi còn ở lại để tìm giá trị cốt lõi thực sự.',
    ],
    redFlags: [
      'Tăng ngân sách Marketing để kéo thêm user mới bù vào.',
    ],
    followUps: [
      'Bạn phân biệt thế nào giữa vấn đề Onboarding và vấn đề Core Value?',
    ],
    sampleFramework: 'Stop Acquisition -> Diagnose Drop-off -> User Research (Churned vs Retained) -> Pivot/Iterate',
  },
  {
    id: 'pm-15',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Bạn làm thế nào để tạo sự đồng thuận giữa Engineering, Design và Marketing khi mọi người có ý kiến trái ngược?',
    questionEn: 'How do you align Engineering, Design, and Marketing when they have conflicting opinions?',
    topicRef: { trackId: 'product-management', slug: 'stakeholder-tech-tradeoffs' },
    timeLimitSec: 300,
    keyPoints: [
      'Đưa cuộc thảo luận quay về mục tiêu chung của người dùng và công ty.',
      'Dùng dữ liệu (analytics, user feedback) làm trọng tài thay vì tranh cãi cảm tính.',
      'Làm rõ phạm vi quyết định và chốt phương án thử nghiệm nhỏ nếu vẫn bất đồng.',
    ],
    redFlags: [
      'Tự ý quyết định một mình mà không giải thích lý do.',
    ],
    followUps: [
      'Nếu sau khi bàn bạc vẫn không thống nhất được thì sao?',
    ],
    sampleFramework: 'Shared Goal -> Data-driven Mediation -> Disagree and Commit / Experiment',
  },
  {
    id: 'pm-16',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Bạn đang xây dựng một AI Copilot cho bác sĩ. Làm thế nào để thiết kế UX giảm thiểu rủi ro ảo giác (hallucination)?',
    questionEn: 'You are building an AI Copilot for doctors. How would you design the UX to mitigate hallucination risks?',
    topicRef: { trackId: 'product-management', slug: 'ai-product-management' },
    timeLimitSec: 360,
    keyPoints: [
      'Áp dụng Human-in-the-Loop (HITL): AI chỉ gợi ý bản nháp (Draft), bác sĩ phải xác nhận trước khi lưu hồ sơ.',
      'Trust Calibration & Citations: hiển thị rõ nguồn trích dẫn y khoa và độ tự tin để bác sĩ kiểm chứng nhanh.',
      'Thiết kế cơ chế chỉnh sửa 1-click và thu thập feedback để cải thiện hệ thống evals.',
    ],
    redFlags: [
      'Để AI tự động kê đơn hoặc chẩn đoán mà không có bước bác sĩ duyệt.',
      'Không hiển thị nguồn tham chiếu khi AI đưa ra thông tin y khoa.',
    ],
    followUps: [
      'Bạn sẽ đo lường chất lượng AI trong production bằng chỉ số nào?',
    ],
    sampleFramework: 'Risk Assessment -> HITL Workflow -> Citations & Trust Calibration -> Eval Loop',
  },
  {
    id: 'pm-17',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Technical',
    questionVi: 'Tính năng AI mới ra mắt rất được yêu thích nhưng chi phí token đang ăn hết lợi nhuận. Bạn sẽ tối ưu thế nào?',
    questionEn: 'Your new AI feature is popular, but token costs are eating up all the profit. How would you optimize it?',
    topicRef: { trackId: 'product-management', slug: 'ai-product-management' },
    timeLimitSec: 300,
    keyPoints: [
      'Phân tích phân bổ sử dụng (Power Users vs Light Users) và chi phí theo từng loại tác vụ.',
      'Áp dụng Model Routing (model nhỏ cho tác vụ đơn giản, model lớn cho tác vụ phức tạp) và Semantic Caching.',
      'Điều chỉnh gói cước (usage limits, credit-based) để bảo vệ AI Gross Margin.',
    ],
    redFlags: [
      'Tắt hẳn tính năng AI hoặc tăng giá gấp đôi ngay lập tức mà không tối ưu kỹ thuật.',
    ],
    followUps: [
      'Làm sao để cắt giảm chi phí model mà không làm giảm chất lượng cảm nhận của user?',
    ],
    sampleFramework: 'Unit Cost Audit -> Model Routing & Caching -> Pricing / Quota Guardrails',
  },
  {
    id: 'pm-18',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Model AI mới có chất lượng tốt hơn 15% nhưng độ trễ (latency) tăng từ 1.5 giây lên 8 giây. Bạn có nên nâng cấp không?',
    questionEn: 'A new AI model is 15% more accurate but increases latency from 1.5s to 8s. Should you upgrade?',
    topicRef: { trackId: 'product-management', slug: 'ai-product-management' },
    timeLimitSec: 300,
    keyPoints: [
      'Đánh giá bản chất tác vụ: real-time chat cần nhanh, phân tích báo cáo chuyên sâu có thể chấp nhận chờ.',
      'Thử nghiệm giải pháp UX giảm cảm giác chờ (streaming, background job + notification).',
      'Chạy A/B test đo tác động thực tế lên Retention và Task Completion trước khi rollout 100%.',
    ],
    redFlags: [
      'Chỉ nhìn vào điểm benchmark mà bỏ qua trải nghiệm thời gian thực.',
    ],
    followUps: [
      'Bạn có thể kết hợp cả hai model cùng lúc được không?',
    ],
    sampleFramework: 'Use-case Latency Tolerance -> UX Mitigation (Streaming/Async) -> A/B Test',
  },
  {
    id: 'pm-19',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Công ty muốn chuyển từ thu phí cố định (Flat-rate) sang Usage-based Pricing. Bạn sẽ thiết kế lộ trình chuyển đổi ra sao?',
    questionEn: 'Your company wants to transition from Flat-rate to Usage-based Pricing. How would you plan the migration?',
    topicRef: { trackId: 'product-management', slug: 'business-model-unit-economics' },
    timeLimitSec: 360,
    keyPoints: [
      'Phân tích dữ liệu sử dụng lịch sử để mô phỏng tác động doanh thu và xác định nhóm khách hàng bị ảnh hưởng.',
      'Cân nhắc mô hình Hybrid (phí nền + usage tiers) để khách hàng dễ dự đoán chi phí.',
      'Áp dụng chính sách Grandfathering (giữ giá cũ một thời gian) cho khách hàng hiện tại và truyền thông minh bạch.',
    ],
    redFlags: [
      'Ép toàn bộ khách hàng cũ đổi giá đột ngột gây làn sóng hủy gói (churn).',
    ],
    followUps: [
      'Làm sao để xử lý nỗi lo "bill shock" của khách hàng khi dùng Usage-based?',
    ],
    sampleFramework: 'Usage Data Modeling -> Hybrid Tier Design -> Grandfathering & Rollout',
  },
  {
    id: 'pm-20',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Tỷ lệ LTV:CAC của sản phẩm hiện là 1.8:1 và CAC Payback là 20 tháng. Bạn ưu tiên cải thiện đòn bẩy nào trước?',
    questionEn: 'Your product has an LTV:CAC of 1.8:1 and a 20-month CAC Payback. Which levers would you prioritize first?',
    topicRef: { trackId: 'product-management', slug: 'business-model-unit-economics' },
    timeLimitSec: 300,
    keyPoints: [
      'Kiểm tra xem vấn đề nằm ở CAC quá cao (kênh quảng cáo kém hiệu quả) hay LTV quá thấp (churn cao, ARPU thấp).',
      'Thường ưu tiên giảm Churn và tăng Expansion (NDR) hoặc tối ưu Onboarding để rút ngắn Payback.',
      'Tạm dừng các kênh acquisition có CAC cao, tập trung vào kênh organic/referral hoặc PLG.',
    ],
    redFlags: [
      'Tiếp tục tăng ngân sách quảng cáo để mở rộng quy mô khi Unit Economics chưa khỏe.',
    ],
    followUps: [
      'Khi nào thì một công ty chấp nhận CAC Payback dài hơn 12 tháng?',
    ],
    sampleFramework: 'Diagnose CAC vs LTV -> Fix Retention/Churn -> Optimize Acquisition Channels',
  },
  {
    id: 'pm-21',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Net Dollar Retention (NDR) của sản phẩm B2B SaaS đang ở mức 94%. Làm thế nào để đưa NDR vượt mốc 110%?',
    questionEn: 'Your B2B SaaS Net Dollar Retention (NDR) is 94%. How would you get it above 110%?',
    topicRef: { trackId: 'product-management', slug: 'business-model-unit-economics' },
    timeLimitSec: 360,
    keyPoints: [
      'Tách bạch 2 vế: giảm Logo/Dollar Churn và tăng Expansion Revenue (upsell/cross-sell).',
      'Xây dựng value metric gắn với sự phát triển của khách hàng (seats, usage, add-ons).',
      'Phát hiện sớm tài khoản có nguy cơ rời bỏ (Health Score) và tạo luồng nâng cấp tự nhiên trong sản phẩm.',
    ],
    redFlags: [
      'Chỉ tập trung tìm khách hàng mới mà bỏ mặc khách hàng hiện tại.',
    ],
    followUps: [
      'Bạn sẽ chọn value metric nào cho một công cụ quản lý dự án?',
    ],
    sampleFramework: 'Churn Reduction + Expansion Triggers -> Value Metric Alignment -> Customer Health',
  },
  {
    id: 'pm-22',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Làm thế nào để xác định "Aha Moment" của một sản phẩm mới và rút ngắn Time-to-Value (TTV)?',
    questionEn: 'How do you identify the "Aha Moment" for a new product and shorten Time-to-Value (TTV)?',
    topicRef: { trackId: 'product-management', slug: 'growth-activation-retention' },
    timeLimitSec: 300,
    keyPoints: [
      'So sánh hành vi trong 7 ngày đầu giữa nhóm Retained Users và Churned Users để tìm tương quan.',
      'Phỏng vấn những người dùng trung thành để hiểu khoảnh khắc họ nhận ra giá trị.',
      'Loại bỏ các bước thiết lập không cần thiết, dùng template mẫu hoặc dữ liệu giả lập để user đạt Aha Moment nhanh nhất.',
    ],
    redFlags: [
      'Tự đoán Aha Moment theo cảm tính mà không kiểm chứng bằng dữ liệu cohort.',
    ],
    followUps: [
      'Làm sao phân biệt tương quan (correlation) và nhân quả (causation) khi tìm Aha Moment?',
    ],
    sampleFramework: 'Cohort Correlation -> Qualitative Validation -> Onboarding Friction Removal',
  },
  {
    id: 'pm-23',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Chi phí quảng cáo (Paid Ads) ngày càng đắt đỏ. Hãy thiết kế một Growth Loop tự nhiên cho sản phẩm của bạn.',
    questionEn: 'Paid ads are getting too expensive. Design an organic Growth Loop for your product.',
    topicRef: { trackId: 'product-management', slug: 'growth-activation-retention' },
    timeLimitSec: 360,
    keyPoints: [
      'Chọn loại loop phù hợp với bản chất sản phẩm: Viral Loop (chia sẻ/cộng tác) hoặc Content/SEO Loop.',
      'Đảm bảo đầu ra của user hiện tại tự nhiên tạo ra điểm chạm cho user mới (VD: link chia sẻ có gắn branding).',
      'Đo lường hiệu quả loop qua K-factor hoặc tỷ lệ chuyển đổi từ người xem sang người đăng ký.',
    ],
    redFlags: [
      'Ép người dùng mời bạn bè một cách phản cảm (spam) mà không mang lại giá trị cho người nhận.',
    ],
    followUps: [
      'Làm sao để tối ưu tỷ lệ chuyển đổi ở bước cuối của vòng lặp?',
    ],
    sampleFramework: 'Loop Type Selection -> Natural Sharing Trigger -> Conversion Optimization -> K-Factor',
  },
  {
    id: 'pm-24',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Biểu đồ Cohort Retention của bạn tụt từ 100% xuống 25% ở Tuần 1, nhưng sau đó đi ngang ở mức 20% đến Tuần 12. Bạn đọc dữ liệu này thế nào?',
    questionEn: 'Your Cohort Retention drops from 100% to 25% in Week 1, then flattens at 20% through Week 12. How do you interpret this?',
    topicRef: { trackId: 'product-management', slug: 'growth-activation-retention' },
    timeLimitSec: 300,
    keyPoints: [
      'Tin tốt: đường cong đi ngang (flattening) chứng tỏ sản phẩm có Product-Market Fit với nhóm 20% user trung thành.',
      'Vấn đề nằm ở Tuần 1 (Early Churn): Onboarding kém hoặc kỳ vọng từ Marketing chưa khớp với thực tế.',
      'Hành động: nghiên cứu nhóm 20% ở lại để tối ưu Activation, không nên vội đập đi xây lại core product.',
    ],
    redFlags: [
      'Kết luận sản phẩm thất bại hoàn toàn vì mất 75% user ở tuần đầu.',
    ],
    followUps: [
      'Nếu đường cong tiếp tục giảm đều về 0% ở Tuần 12 thì sao?',
    ],
    sampleFramework: 'Identify Flattening (PMF Signal) -> Diagnose W1 Drop -> Replicate Retained Behavior',
  },
  {
    id: 'pm-25',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Tỷ lệ rớt ở màn hình thanh toán (Checkout) là 40%. Bạn sẽ thực hiện Friction Audit như thế nào?',
    questionEn: 'Your Checkout screen has a 40% drop-off rate. How would you conduct a Friction Audit?',
    topicRef: { trackId: 'product-management', slug: 'ux-research-user-journey' },
    timeLimitSec: 300,
    keyPoints: [
      'Xem lại funnel chi tiết từng trường nhập liệu, session recordings và tốc độ tải trang.',
      'Phân loại điểm nghẽn: Cognitive (phí ẩn, lỗi khó hiểu), Interaction (quá nhiều bước, bắt đăng ký), Emotional (thiếu tin cậy).',
      'Ưu tiên sửa các điểm nghẽn có tần suất cao và mức độ nghiêm trọng lớn trước.',
    ],
    redFlags: [
      'Đổi màu nút "Thanh toán" và hy vọng tỷ lệ chuyển đổi tăng vọt.',
    ],
    followUps: [
      'Bạn sẽ dùng dữ liệu định lượng hay định tính trước?',
    ],
    sampleFramework: 'Funnel & Session Replay -> Categorize Friction -> Prioritize by Impact -> A/B Test',
  },
  {
    id: 'pm-26',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Team không có nhiều ngân sách và thời gian, nhưng cần kiểm chứng một luồng tính năng mới trước khi code. Bạn làm thế nào?',
    questionEn: 'Your team has limited budget and time, but needs to validate a new user flow before engineering starts. What do you do?',
    topicRef: { trackId: 'product-management', slug: 'ux-research-user-journey' },
    timeLimitSec: 300,
    keyPoints: [
      'Áp dụng 5-User Usability Testing trên Figma prototype (phát hiện ~85% lỗi nghiêm trọng).',
      'Thiết kế kịch bản Task-based và dùng kỹ thuật Think-Aloud để quan sát hành vi thực tế.',
      'Tổng hợp lỗi trong 1 ngày, sửa prototype và test nhanh lại nếu cần trước khi bàn giao cho Dev.',
    ],
    redFlags: [
      'Bỏ qua kiểm thử vì cho rằng team nội bộ đã dùng thử và thấy ổn.',
    ],
    followUps: [
      'Làm sao để tuyển đúng 5 người dùng đại diện một cách nhanh chóng?',
    ],
    sampleFramework: 'Clickable Prototype -> 5-User Test (Task-based + Think-Aloud) -> Rapid Synthesis',
  },
  {
    id: 'pm-27',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Khi nào bạn nên dùng Service Blueprint thay vì chỉ dùng User Journey Map?',
    questionEn: 'When should you use a Service Blueprint instead of just a User Journey Map?',
    topicRef: { trackId: 'product-management', slug: 'ux-research-user-journey' },
    timeLimitSec: 300,
    keyPoints: [
      'Khi trải nghiệm người dùng phụ thuộc lớn vào quy trình vận hành phía sau (Backstage), nhiều phòng ban hoặc hệ thống offline/CSKH.',
      'Service Blueprint giúp tìm ra nguyên nhân gốc rễ (VD: app báo chậm do quy trình duyệt thủ công ở Backoffice).',
      'Giúp căn chỉnh (align) giữa Product, Engineering và Operations trên cùng một bản đồ.',
    ],
    redFlags: [
      'Chỉ sửa giao diện Frontstage trong khi nút thắt nằm ở quy trình Backstage.',
    ],
    followUps: [
      'Hãy lấy một ví dụ thực tế về lỗi Frontstage bắt nguồn từ Backstage.',
    ],
    sampleFramework: 'Frontstage vs Backstage -> Cross-team Alignment -> Root-cause Operations Fix',
  },
  {
    id: 'pm-28',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Behavioral',
    questionVi: 'Kể về một lần bạn phải từ chối một tính năng mà sếp hoặc khách hàng lớn rất muốn làm. Bạn đã thuyết phục họ thế nào?',
    questionEn: 'Tell me about a time you had to say no to a feature requested by an executive or major client. How did you persuade them?',
    topicRef: { trackId: 'product-management', slug: 'prd-prioritization' },
    timeLimitSec: 300,
    keyPoints: [
      'Lắng nghe để hiểu mục tiêu kinh doanh/nỗi đau thực sự đằng sau yêu cầu đó.',
      'Dùng dữ liệu, chi phí cơ hội (Opportunity Cost) và mục tiêu OKR chung để giải thích.',
      'Đề xuất giải pháp thay thế nhẹ hơn hoặc đưa vào Non-Goals có lộ trình rõ ràng.',
    ],
    redFlags: [
      'Nói "Không có trong roadmap" một cách cứng nhắc mà không đưa ra lý do hoặc phương án thay thế.',
    ],
    followUps: [
      'Nếu họ vẫn khăng khăng muốn làm thì bạn xử lý tiếp ra sao?',
    ],
    sampleFramework: 'STAR -> Empathize Goal -> Data & Opportunity Cost -> Alternative Proposal',
  },
  {
    id: 'pm-29',
    role: 'Product Manager',
    level: 'Senior',
    round: 'Case',
    questionVi: 'Bạn vừa chạy một A/B test cho nút CTA mới: tỷ lệ click tăng 12% (p < 0.05) nhưng tỷ lệ hoàn tất mua hàng không đổi. Bạn quyết định thế nào?',
    questionEn: 'You ran an A/B test on a new CTA button: click-through rate increased 12% (p < 0.05), but purchase completion stayed flat. What do you do?',
    topicRef: { trackId: 'product-management', slug: 'product-metrics-ab-testing' },
    timeLimitSec: 300,
    keyPoints: [
      'Không vội ăn mừng vì CTR chỉ là vanity/intermediate metric; North Star / Primary metric là Purchase Completion.',
      'Kiểm tra xem nút mới có gây hiểu nhầm (clickbait) khiến user vào trang sau rồi thoát ra không.',
      'Phân tích bước tiếp theo trong phễu để tìm điểm nghẽn thực sự đang chặn chuyển đổi.',
    ],
    redFlags: [
      'Ship tính năng ngay chỉ vì CTR tăng có ý nghĩa thống kê.',
    ],
    followUps: [
      'Bạn có cần kiểm tra thêm Guardrail Metrics nào khác không?',
    ],
    sampleFramework: 'Primary vs Secondary Metric -> Check Downstream Drop-off -> Funnel Investigation',
  },
  {
    id: 'pm-30',
    role: 'Product Manager',
    level: 'Middle',
    round: 'Case',
    questionVi: 'Một tính năng đã ra mắt 3 tháng nhưng chỉ có 4% người dùng sử dụng. Bạn sẽ làm gì tiếp theo?',
    questionEn: 'A feature launched 3 months ago only has 4% adoption. What would you do next?',
    topicRef: { trackId: 'product-management', slug: 'product-discovery' },
    timeLimitSec: 300,
    keyPoints: [
      'Tìm hiểu nguyên nhân: người dùng không biết tính năng tồn tại (Discoverability) hay không thấy giá trị (Value)?',
      'Phân tích nhóm 4% đang dùng: họ là ai, có giữ chân tốt hơn không?',
      'Quyết định: cải thiện onboarding/UI nếu có giá trị cao, hoặc mạnh dạn Sunset (khai tử) để giảm nợ kỹ thuật.',
    ],
    redFlags: [
      'Để nguyên tính năng đó mãi mãi mà không đo lường hay dọn dẹp.',
    ],
    followUps: [
      'Bạn sẽ truyền thông thế nào nếu quyết định khai tử tính năng đó?',
    ],
    sampleFramework: 'Discoverability vs Value -> Segment 4% Users -> Iterate or Sunset',
  },
  {
    id: 'pm-31',
    role: 'product-management',
    level: 'mid',
    round: 'Product Strategy',
    questionVi: 'Khi thiết kế bảng giá (Pricing & Packaging) cho một sản phẩm B2B SaaS, bạn chọn Value Metric như thế nào (ví dụ: theo số ghế/seat, theo dung lượng sử dụng, hay theo tính năng)?',
    questionEn: 'When designing Pricing & Packaging for a B2B SaaS product, how do you choose the right Value Metric (e.g., per-seat, usage-based, or feature-tiered)?',
    topicRef: { trackId: 'product-management', slug: 'gtm-pricing-packaging' },
    timeLimitSec: 300,
    keyPoints: [
      'Value Metric tốt phải gắn trực tiếp với giá trị khách hàng nhận được, dễ hiểu, và tăng trưởng tự nhiên theo quy mô sử dụng của khách hàng (Net Dollar Retention).',
      'Per-seat phù hợp khi giá trị tăng theo số người cộng tác (Slack, Figma), nhưng có thể cản trở việc lan tỏa nếu khách hàng ngại mua thêm tài khoản.',
      'Usage-based phù hợp cho hạ tầng/API/AI, giúp giảm rào cản gia nhập ban đầu nhưng cần cơ chế dự báo/giới hạn chi phí để khách hàng không bị sốc hóa đơn.'
    ],
    redFlags: [
      'Copy y nguyên bảng giá của đối thủ mà không kiểm chứng willingness-to-pay của phân khúc khách hàng mình.',
      'Tạo ra quá nhiều gói (5-6 tiers) gây rối cho người mua (Paradox of Choice).'
    ],
    followUps: [
      'Làm sao áp dụng phương pháp Van Westendorp Price Sensitivity Meter để khảo sát mức giá hợp lý?',
      'Khi tăng giá sản phẩm, bạn xử lý với nhóm khách hàng cũ (Grandfathering) như thế nào?'
    ],
    sampleFramework: '1. Align with Customer Value -> 2. Seat vs Usage Trade-offs -> 3. Clear 3-Tier Packaging & Expansion.'
  },
  {
    id: 'pm-32',
    role: 'product-management',
    level: 'senior',
    round: 'Case',
    questionVi: 'Sản phẩm của bạn đang có gói Freemium nhưng tỷ lệ chuyển đổi sang trả phí (Free-to-Paid) chỉ đạt 0.8%. Bạn sẽ chẩn đoán và cải thiện như thế nào?',
    questionEn: 'Your product has a Freemium tier, but the Free-to-Paid conversion rate is only 0.8%. How would you diagnose and improve it?',
    topicRef: { trackId: 'product-management', slug: 'gtm-pricing-packaging' },
    timeLimitSec: 300,
    keyPoints: [
      'Kiểm tra xem gói Free có đang "quá hào phóng" không (giải quyết hết mọi nhu cầu khiến user không có động lực nâng cấp) hay sản phẩm chưa tạo được "Aha! moment" trước khi chạm paywall.',
      'Phân tích hành vi nhóm đã trả phí: họ chạm giới hạn nào trước khi nâng cấp? Đặt paywall đúng vào thời điểm user đã thấy giá trị (Usage limit hoặc Team collaboration).',
      'Thử nghiệm A/B testing Reverse Trial (cho dùng thử Pro 14 ngày rồi hạ xuống Free) để tăng nhận thức về giá trị gói trả phí.'
    ],
    redFlags: [
      'Khóa hết các tính năng cốt lõi ngay từ ngày đầu khiến user bỏ đi trước khi kịp hiểu sản phẩm.',
      'Chỉ tập trung gửi email spam giảm giá mà không sửa lại cấu trúc giá trị giữa các gói.'
    ],
    followUps: [
      'Khi nào nên bỏ hẳn Freemium để chuyển sang Free Trial (có hoặc không cần thẻ tín dụng)?',
      'Chỉ số CAC Payback Period ảnh hưởng thế nào đến quyết định giữ hay bỏ gói Free?'
    ],
    sampleFramework: '1. Diagnose Paywall Placement vs Value -> 2. Reverse Trial / Usage Gates -> 3. Measure Conversion & Retention.'
  },
  {
    id: 'pm-33',
    role: 'product-management',
    level: 'mid',
    round: 'Product Strategy',
    questionVi: 'Bạn chuẩn bị ra mắt một tính năng AI mới cho khách hàng doanh nghiệp. Kế hoạch Go-To-Market (GTM) của bạn gồm những bước nào?',
    questionEn: 'You are about to launch a new AI feature for enterprise customers. What are the key steps in your Go-To-Market (GTM) plan?',
    topicRef: { trackId: 'product-management', slug: 'gtm-pricing-packaging' },
    timeLimitSec: 270,
    keyPoints: [
      'Xác định ICP (Ideal Customer Profile) và thông điệp định vị (Positioning): tập trung vào ROI/bài toán giải quyết được thay vì chỉ quảng cáo công nghệ AI.',
      'Triển khai theo từng giai đoạn: Design Partners / Closed Beta (thu thập feedback, đo độ chính xác) -> General Availability (GA).',
      'Chuẩn bị Enablement cho Sales/CS (battlecards, demo script, FAQ về bảo mật dữ liệu/AI) và thiết lập chỉ số đo lường sau launch (Adoption, Retention, Support tickets).'
    ],
    redFlags: [
      'Ra mắt ồ ạt cho toàn bộ khách hàng Enterprise cùng lúc khi chưa kiểm chứng độ ổn định và chi phí token.',
      'Quên đào tạo đội Sales và Customer Success trước ngày công bố.'
    ],
    followUps: [
      'Làm sao xử lý lo ngại của khách hàng Enterprise về việc dữ liệu của họ bị dùng để train lại model?',
      'Nếu sau 2 tuần launch, Sales không bán được tính năng này, bạn kiểm tra khâu nào đầu tiên?'
    ],
    sampleFramework: '1. ICP & Value Positioning -> 2. Phased Rollout (Beta -> GA) -> 3. Sales Enablement & Success Metrics.'
  },
  {
    id: 'pm-34',
    role: 'product-management',
    level: 'senior',
    round: 'Product Strategy',
    questionVi: 'Làm sao xây dựng lợi thế cạnh tranh bền vững (Product Moat) cho một sản phẩm phần mềm trong kỷ nguyên AI khi mà tính năng dễ dàng bị đối thủ sao chép?',
    questionEn: 'How do you build a sustainable Product Moat for a software product in the AI era when features can be easily copied by competitors?',
    topicRef: { trackId: 'product-management', slug: 'product-strategy-moats-okrs' },
    timeLimitSec: 300,
    keyPoints: [
      'Không dựa vào việc gọi LLM API đơn thuần; tập trung vào Proprietary Data Flywheel (dữ liệu độc quyền từ hành vi người dùng giúp sản phẩm ngày càng thông minh hơn).',
      'Deep Workflow Integration & Switching Costs: tích hợp sâu vào hệ thống dữ liệu và quy trình vận hành hàng ngày của doanh nghiệp.',
      'Network Effects (hiệu ứng mạng lưới) hoặc Distribution advantage (tệp khách hàng sẵn có).'
    ],
    redFlags: [
      'Cho rằng "UI đẹp hơn" hoặc "Prompt hay hơn" là một lợi thế cạnh tranh dài hạn.',
      'Không phân biệt được tính năng (feature) và nền tảng/hệ sinh thái (moat).'
    ],
    followUps: [
      'Lấy ví dụ một sản phẩm bạn biết có Data Flywheel thực sự hiệu quả?',
      'Khi đối thủ lớn (incumbent) tích hợp tính năng tương tự miễn phí vào bộ sản phẩm của họ, startup nên phản ứng thế nào?'
    ],
    sampleFramework: '1. Proprietary Data Flywheel -> 2. Workflow Embedding (Switching Costs) -> 3. Network Effects & Distribution.'
  },
  {
    id: 'pm-35',
    role: 'product-management',
    level: 'mid',
    round: 'Product Strategy',
    questionVi: 'Làm sao viết OKRs cho team Product sao cho tập trung vào Outcome (kết quả tạo ra giá trị) thay vì Output (số lượng tính năng làm xong)?',
    questionEn: 'How do you write Product OKRs that focus on Outcomes (value created) rather than Outputs (number of features shipped)?',
    topicRef: { trackId: 'product-management', slug: 'product-strategy-moats-okrs' },
    timeLimitSec: 210,
    keyPoints: [
      'Objective mang tính định hướng truyền cảm hứng (ví dụ: "Giúp người dùng mới đạt giá trị ngay trong ngày đầu tiên").',
      'Key Results phải là chỉ số đo lường sự thay đổi hành vi người dùng hoặc kết quả kinh doanh (ví dụ: "Tăng tỷ lệ kích hoạt Day-1 từ 25% lên 40%"), KHÔNG phải "Ra mắt tính năng Onboarding mới".',
      'Kết hợp thêm Health/Guardrail Metrics (ví dụ: không làm tăng tỷ lệ hủy gói hoặc thời gian tải trang) để tránh tối ưu lệch lạc.'
    ],
    redFlags: [
      'Key Results chỉ là danh sách to-do list các tính năng cần code xong trong quý.',
      'Đặt quá nhiều Objectives (5-7 cái) khiến team bị phân tán nguồn lực.'
    ],
    followUps: [
      'Nếu cuối quý team đã ship tính năng đúng hạn nhưng Key Result không đạt, bạn đánh giá và rút kinh nghiệm thế nào?',
      'Làm sao căn chỉnh (align) OKR giữa team Product, Engineering và Marketing?'
    ],
    sampleFramework: '1. Inspiring Objective -> 2. Behavior/Business Outcome KRs -> 3. Guardrail Metrics.'
  },
  {
    id: 'pm-36',
    role: 'product-management',
    level: 'senior',
    round: 'Product Strategy',
    questionVi: 'Khi đối mặt với áp lực từ Sales muốn làm một tính năng riêng cho 1 khách hàng lớn, trong khi Roadmap chiến lược đang đi hướng khác, bạn xử lý thế nào?',
    questionEn: 'When Sales pressures you to build a custom feature for one large enterprise prospect while your strategic Roadmap points elsewhere, how do you handle it?',
    topicRef: { trackId: 'product-management', slug: 'product-strategy-moats-okrs' },
    timeLimitSec: 240,
    keyPoints: [
      'Đào sâu vào vấn đề gốc rễ (underlying problem) của khách hàng đó thay vì nhận nguyên yêu cầu giải pháp từ Sales.',
      'Đánh giá tính phổ quát: tính năng này có phục vụ được cho nhiều khách hàng khác trong phân khúc mục tiêu không, hay chỉ là one-off?',
      'Đưa ra quyết định minh bạch dựa trên dữ liệu (Opportunity Cost): có thể giải quyết tạm bằng workaround/API, hoặc đưa vào roadmap nếu khách hàng đồng ý đồng tài trợ/cam kết hợp đồng dài hạn.'
    ],
    redFlags: [
      'Từ chối thẳng thừng Sales mà không giải thích chi phí cơ hội, gây xung đột nội bộ.',
      'Chiều theo mọi yêu cầu custom của khách hàng lớn, biến sản phẩm SaaS thành phần mềm gia công (agency).'
    ],
    followUps: [
      'Bạn dùng khung đánh giá nào để so sánh giá trị của hợp đồng lớn đó với chi phí bảo trì dài hạn?',
      'Làm sao giữ mối quan hệ tốt với đội Sales khi phải nói "Không"?'
    ],
    sampleFramework: '1. Uncover Root Problem -> 2. Assess Market Generalizability -> 3. Communicate Opportunity Cost & Alternatives.'
  }
];
