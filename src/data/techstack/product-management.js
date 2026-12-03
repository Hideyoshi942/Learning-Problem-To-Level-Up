export default {
  'product-management:product-discovery': [
    {
      name: 'Maze',
      category: 'Prototype & Usability Testing',
      whenToUse: 'Dùng khi cần kiểm chứng luồng Figma prototype với 5–15 user thật trước khi đội ngũ Engineering bắt đầu viết code, đo task completion rate và misclick rate.',
      usage: `// Gắn snippet Maze trên staging để trigger test đúng phân khúc user
window.mazeUniversalSnippetApi?.('identify', {
  userId: currentUser.id,
  plan: currentUser.plan,
  cohort: 'discovery_q4',
});`,
      pitfall: 'Không chỉ nhìn vào tỉ lệ hoàn thành task; người dùng thường đoán đúng nút nhờ wording gợi ý trong bài test. Luôn đọc session clips ở các bước có misclick > 20%.'
    },
    {
      name: 'Dovetail',
      category: 'User Research Repository',
      whenToUse: 'Dùng khi cần lưu trữ tập trung bản ghi phỏng vấn, tự động tag insight theo pain point và liên kết bằng chứng định tính trực tiếp vào opportunity backlog.',
      usage: `// Đẩy note phản hồi từ support/interview vào Dovetail qua REST API
await fetch('https://dovetail.com/api/v1/notes', {
  method: 'POST',
  headers: { Authorization: \`Bearer \${process.env.DOVETAIL_TOKEN}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Onboarding drop-off', projectId: 'proj_123', content: transcriptText }),
});`,
      pitfall: 'Tránh tạo quá 30–40 tags rời rạc khiến không ai tìm lại được insight. Quy chuẩn taxonomy theo cấu trúc Opportunity (Job-to-be-Done) thay vì tên tính năng.'
    },
    {
      name: 'Productboard',
      category: 'Opportunity & Feedback Hub',
      whenToUse: 'Dùng để gom yêu cầu từ Sales, CSKH, Intercom vào một phễu chung và chấm điểm User Impact Score theo phân khúc khách hàng mục tiêu.',
      usage: `// Đồng bộ feedback từ ticket CSKH thành Note gắn Customer Segment
await fetch('https://api.productboard.com/notes', {
  method: 'POST',
  headers: { Authorization: \`Bearer \${PB_TOKEN}\`, 'X-Version': '1', 'Content-Type': 'application/json' },
  body: JSON.stringify({ title: 'Bulk CSV export', content: quote, user: { email }, tags: ['enterprise'] }),
});`,
      pitfall: 'Đừng biến Productboard thành bãi rác feature request rồi cộng tổng số lượt vote thô — 50 user free vote không quan trọng bằng 3 khách hàng ICP churn vì cùng 1 blocker.'
    }
  ],

  'product-management:prd-prioritization': [
    {
      name: 'Linear',
      category: 'PRD & Priority Tracking',
      whenToUse: 'Dùng để quản lý Product Spec/Project gắn thẳng với Priority, RICE estimate và Cycle của team Engineering nhằm giữ liên kết chặt từ PRD đến PR code.',
      usage: `import { LinearClient } from '@linear/sdk';
const linear = new LinearClient({ apiKey: process.env.LINEAR_API_KEY });
await linear.createIssue({
  teamId: 'team_core', title: '[PRD-142] Smart Retry Checkout',
  priority: 2, estimate: 5, labelIds: ['lbl_rice_high'],
});`,
      pitfall: 'Viết PRD quá dài nhưng thiếu Acceptance Criteria và Edge Cases (empty, timeout, permission denied) khiến developer phải tự đoán hoặc hỏi lại giữa sprint.'
    },
    {
      name: 'Jira Product Discovery',
      category: 'RICE / WSJF Scoring',
      whenToUse: 'Dùng trong tổ chức nhiều squad đang chạy Jira Software để chấm điểm RICE/WSJF minh bạch với stakeholders trước khi chuyển idea thành Epic triển khai.',
      usage: `// Cập nhật điểm RICE và liên kết Jira Idea sang Delivery Epic
await fetch(\`\${JIRA_BASE}/rest/api/3/issue/\${epicKey}\`, {
  method: 'PUT',
  headers: { Authorization: \`Basic \${auth}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ fields: { customfield_rice_score: 84, customfield_confidence: 0.8 } }),
});`,
      pitfall: 'RICE rất dễ bị "chế số" (gaming the score) để hợp thức hóa ý kiến sếp. Bắt buộc ghi nguồn dữ liệu cho Reach và Confidence (ví dụ: log funnel 30 ngày hay phỏng vấn 8 user).'
    },
    {
      name: 'Figma Dev Mode',
      category: 'Design Spec & Handoff',
      whenToUse: 'Dùng khi chốt phạm vi giao diện trong PRD, đính kèm annotations về validation, loading/error states và responsive rules ngay trên design frame.',
      usage: `// Kiểm tra design tokens & annotations trước khi freeze scope PRD
const res = await fetch(\`https://api.figma.com/v1/files/\${FILE_KEY}/nodes?ids=\${NODE_ID}\`, {
  headers: { 'X-Figma-Token': process.env.FIGMA_TOKEN },
});
const { nodes } = await res.json();`,
      pitfall: 'Chỉ thiết kế "happy path" trên desktop trong Figma rồi mới phát hiện thiếu trạng thái lỗi API, quyền hạn hoặc mobile layout khi QA test cuối sprint.'
    }
  ],

  'product-management:product-metrics-ab-testing': [
    {
      name: 'PostHog',
      category: 'Analytics & Experimentation',
      whenToUse: 'Dùng cho sản phẩm cần gộp Product Analytics, Funnel, Session Replay và A/B Feature Flags vào một nền tảng duy nhất với chi phí tối ưu.',
      usage: `import posthog from 'posthog-js';
posthog.init(PH_KEY, { api_host: 'https://us.i.posthog.com' });
posthog.identify(user.id, { plan: user.plan, role: user.role });
const variant = posthog.getFeatureFlag('checkout-one-page-test');
posthog.capture('checkout_started', { variant, cart_value: total });`,
      pitfall: 'Gọi `getFeatureFlag` trước khi flag kịp load ở client gây hiện tượng flicker UI hoặc ghi nhận exposure sai. Luôn dùng `onFeatureFlags` callback hoặc evaluate ở server.'
    },
    {
      name: 'Amplitude',
      category: 'Behavioral Product Analytics',
      whenToUse: 'Dùng khi cần phân tích sâu retention cohort, pathfinder và correlation tới North Star Metric với tracking plan chuẩn Object-Action.',
      usage: `import * as amplitude from '@amplitude/analytics-browser';
amplitude.init(AMP_API_KEY, user.id);
amplitude.track('Subscription Upgraded', {
  from_plan: 'free', to_plan: 'pro', billing_cycle: 'annual', mrr_delta: 29,
});`,
      pitfall: 'Đặt tên event tự do không theo taxonomy (`clickBtn`, `btn_click`, `Clicked`) làm gãy toàn bộ dashboard sau 3 tháng. Khóa schema bằng Data Governance trước khi code.'
    },
    {
      name: 'Statsig',
      category: 'A/B Testing & Pulse Metrics',
      whenToUse: 'Dùng khi team cần chạy nhiều A/B test song song với kiểm định thống kê nghiêm ngặt (CUPED, SRM alert, guardrail metrics tự động).',
      usage: `await Statsig.initialize(STATSIG_SERVER_KEY);
const exp = Statsig.getExperimentSync(user, 'onboarding_checklist_v2');
const showVideo = exp.get('show_walkthrough_video', false);
Statsig.logEvent(user, 'onboarding_completed', 1, { variant: exp.getGroupName() });`,
      pitfall: 'Dừng experiment sớm ngay khi thấy p-value < 0.05 ở ngày thứ 2 ("peeking problem") dễ dẫn tới false positive. Chờ đủ sample size tối thiểu và ít nhất trọn 1–2 chu kỳ tuần.'
    }
  ],

  'product-management:roadmapping-delivery': [
    {
      name: 'Linear Roadmaps & Cycles',
      category: 'Outcome-based Roadmapping',
      whenToUse: 'Dùng để liên kết Roadmap Projects với Cycles 2 tuần của đội kỹ thuật, theo dõi burn-up progress và phát hiện scope creep sớm.',
      usage: `// Cập nhật trạng thái Project Milestone hằng tuần trên Linear
await linear.createProjectUpdate({
  projectId: 'proj_q4_checkout',
  health: 'atRisk',
  body: 'API đối tác thanh toán trễ 3 ngày; đã cắt scope Apple Pay sang Milestone 2.',
});`,
      pitfall: 'Biến roadmap thành biểu đồ Gantt cứng nhắc cam kết ngày giờ cho từng feature nhỏ thay vì cam kết outcome theo quý/tháng với phạm vi linh hoạt.'
    },
    {
      name: 'Jira Advanced Roadmaps',
      category: 'Cross-team Dependency Planning',
      whenToUse: 'Dùng khi điều phối nhiều squad (Frontend, Backend, Mobile, Data) cần nhìn rõ dependency chain và capacity allocation theo quý.',
      usage: `// Tạo liên kết dependency "blocks" giữa 2 Epic khác squad qua Jira API
await fetch(\`\${JIRA_BASE}/rest/api/3/issueLink\`, {
  method: 'POST',
  headers: { Authorization: \`Basic \${auth}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ type: { name: 'Blocks' }, inwardIssue: { key: 'API-44' }, outwardIssue: { key: 'WEB-108' } }),
});`,
      pitfall: 'Plan capacity 100% cho feature mới mà không chừa 15–20% buffer cho bug production, on-call và tech debt khiến toàn bộ chuỗi dependency sụp đổ dây chuyền.'
    },
    {
      name: 'LaunchDarkly',
      category: 'Decoupled Release & Rollout',
      whenToUse: 'Dùng để tách thời điểm merge code khỏi thời điểm ra mắt khách hàng, cho phép PM tự bật rollout 5% → 25% → 100% đúng ngày GTM.',
      usage: `// Đánh giá feature flag theo context user/org trong backend service
const context = { kind: 'organization', key: org.id, tier: org.plan };
const enabled = await ldClient.variation('ai-summary-ga', context, false);
if (enabled) return renderAISummary(doc);`,
      pitfall: 'Tích tụ hàng trăm stale feature flags không dọn sau khi rollout 100% gây phình logic nhánh `if/else` và lỗi khó tái hiện. Đặt hạn TTL xóa flag ngay trong ticket release.'
    }
  ],

  'product-management:stakeholder-tech-tradeoffs': [
    {
      name: 'LaunchDarkly',
      category: 'Kill-switch & Risk Mitigation',
      whenToUse: 'Dùng để thuyết phục stakeholders/Security cho phép ship nhanh tính năng mới nhờ cơ chế canary rollout và tắt tức thì (< 1s) nếu metric xấu.',
      usage: `// Theo dõi lỗi/latency gắn với flag để làm căn cứ quyết định rollback
const showNewSearch = await ldClient.variation('semantic-search-v2', userCtx, false);
ldClient.track('search_latency_ms', userCtx, null, elapsedMs);
await ldClient.flush();`,
      pitfall: 'Bật/tắt flag liên quan đến schema database mà không thiết kế backward-compatible migration khiến việc rollback flag làm hỏng dữ liệu đang ghi.'
    },
    {
      name: 'GrowthBook',
      category: 'Warehouse-native Trade-off Check',
      whenToUse: 'Dùng khi Data, Engineering và Business cần cùng nhìn một số liệu đọc trực tiếp từ Data Warehouse (BigQuery/Postgres/Snowflake) để tranh luận trade-off.',
      usage: `import { GrowthBook } from '@growthbook/growthbook';
const gb = new GrowthBook({
  apiHost: 'https://cdn.growthbook.io', clientKey: GB_CLIENT_KEY,
  trackingCallback: (exp, res) => analytics.track('Experiment Viewed', { exp: exp.key, var: res.key }),
});
await gb.init({ timeout: 2000 });`,
      pitfall: 'Tranh cãi giữa các phòng ban vì mỗi bên dùng một tool đếm conversion khác nhau (Stripe vs GA4 vs DB). Luôn thống nhất metric SQL definition tại warehouse trước khi review.'
    },
    {
      name: 'Sentry',
      category: 'Error Budget & Tech Debt Trade-off',
      whenToUse: 'Dùng để lượng hóa chi phí ổn định hệ thống (crash-free rate, p95 error spike) giúp PM và Tech Lead cân bằng giữa ship feature và trả tech debt.',
      usage: `Sentry.init({
  dsn: process.env.SENTRY_DSN,
  release: \`web@\${process.env.GIT_SHA}\`,
  tracesSampleRate: 0.2,
  initialScope: { tags: { squad: 'checkout', rollout_cohort: 'canary_10' } },
});`,
      pitfall: 'Chấp nhận đánh đổi chất lượng để chạy deadline mà không định nghĩa Error Budget rõ ràng — khi crash-free rate tụt dưới ngưỡng SLA, team mất gấp đôi thời gian chữa cháy.'
    }
  ],

  'product-management:ai-product-management': [
    {
      name: 'Langfuse',
      category: 'LLM Observability & Feedback',
      whenToUse: 'Dùng để theo dõi chất lượng câu trả lời AI, latency từng bước RAG/Agent, chi phí token theo user và thu thập thumbs-up/down làm eval dataset.',
      usage: `import { Langfuse } from 'langfuse';
const langfuse = new Langfuse();
const trace = langfuse.trace({ name: 'support-copilot', userId: user.id });
trace.generation({ name: 'draft-reply', model: 'gpt-4o-mini', input: prompt, output: reply });
await langfuse.score({ traceId: trace.id, name: 'user_thumbs', value: 1 });`,
      pitfall: 'Ra mắt tính năng AI chỉ test bằng vài câu prompt thủ công ("vibe check") mà không log trace và user feedback nên không biết model đang hallucinate ở ngữ cảnh nào.'
    },
    {
      name: 'Braintrust',
      category: 'AI Evals & Regression Gate',
      whenToUse: 'Dùng để xây bộ Golden Dataset và chạy automated evals mỗi khi đổi prompt, retriever hoặc model nhằm đảm bảo không bị regression trước khi release.',
      usage: `import { Eval } from 'braintrust';
import { Factuality } from 'autoevals';
Eval('contract-qa-v2', {
  data: () => goldenCases,
  task: async (input) => runRagPipeline(input.question),
  scores: [Factuality] });`,
      pitfall: 'Chấm điểm bằng LLM-as-a-judge nhưng không hiệu chỉnh với nhãn của chuyên gia (human SME calibration), dẫn đến chỉ số eval cao giả tạo trong khi user thật không hài lòng.'
    },
    {
      name: 'Helicone',
      category: 'AI Gateway & Cost Guardrails',
      whenToUse: 'Dùng để kiểm soát unit cost của tính năng AI (rate limit theo tenant/plan, semantic caching cho câu hỏi lặp lại, fallback đa provider).',
      usage: `const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: 'https://oai.helicone.ai/v1',
  defaultHeaders: { 'Helicone-Auth': \`Bearer \${HELICONE_KEY}\`, 'Helicone-User-Id': org.id, 'Helicone-Cache-Enabled': 'true' },
});`,
      pitfall: 'Bán gói Unlimited AI với giá cố định mà không đặt soft/hard token cap theo user — chỉ 1% power users hoặc bot có thể đốt sạch gross margin cả tháng.'
    }
  ],

  'product-management:business-model-unit-economics': [
    {
      name: 'Stripe Billing',
      category: 'Subscriptions & Usage Metering',
      whenToUse: 'Dùng để triển khai mô hình thu phí SaaS (seat-based, usage-based hoặc hybrid), tự động tính proration và retry thanh toán thất bại (dunning).',
      usage: `// Gửi usage event theo thời gian thực để Stripe tổng hợp hóa đơn cuối kỳ
await stripe.billing.meterEvents.create({
  event_name: 'ai_document_processed',
  payload: { stripe_customer_id: customer.stripeId, value: String(pageCount) },
  identifier: \`doc_\${docId}_\${attemptId}\`,
});`,
      pitfall: 'Thiếu `identifier` (idempotency key) khi gửi meter event lúc retry network sẽ làm tính tiền khách hàng gấp đôi — phải đảm bảo mọi billing event đều idempotent.'
    },
    {
      name: 'ChartMogul',
      category: 'SaaS Unit Economics & MRR',
      whenToUse: 'Dùng để theo dõi chính xác MRR Movements (New, Expansion, Contraction, Churn), LTV, Net Revenue Retention (NRR) và cohort payback period.',
      usage: `// Đồng bộ customer & metadata kênh acquisition để tính LTV/CAC theo kênh
await fetch('https://api.chartmogul.com/v1/customers', {
  method: 'POST',
  headers: { Authorization: \`Basic \${cmAuth}\`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ data_source_uuid: DS_UUID, external_id: org.id, attributes: { custom: [{ key: 'channel', value: 'plg_organic' }] } }),
});`,
      pitfall: 'Tính LTV bằng công thức thô `ARPA / Logo Churn` cho sản phẩm B2B có expansion mạnh hoặc churn lệch theo cohort sẽ thổi phồng LTV và dẫn tới đốt tiền CAC quá mức.'
    },
    {
      name: 'Lago',
      category: 'Real-time Metering & Margin',
      whenToUse: 'Dùng cho sản phẩm API/AI/Infra cần đo real-time usage quota, tính gross margin theo từng khách hàng và hỗ trợ gói trả trước credits (prepaid wallets).',
      usage: `// Ghi nhận sự kiện tiêu thụ tài nguyên gắn mã gói để kiểm tra vượt quota
await lagoClient.events.createEvent({
  event: { transaction_id: \`evt_\${requestId}\`, external_subscription_id: sub.id,
    code: 'gpu_seconds', properties: { seconds: durationSec, model_tier: 'pro' } },
});`,
      pitfall: 'Không tách rõ COGS biến đổi (LLM tokens, egress, third-party API) trên từng tier khách hàng khiến PM tăng trưởng volume càng mạnh thì lỗ ròng càng lớn.'
    }
  ],

  'product-management:growth-activation-retention': [
    {
      name: 'PostHog Funnels & Retention',
      category: 'Activation Funnel & Replays',
      whenToUse: 'Dùng để đo tỉ lệ chuyển đổi qua từng bước onboarding, xác định điểm rơi lớn nhất và xem ngay session replay của nhóm user bỏ cuộc.',
      usage: `// Track từng bước onboarding kèm thời gian hoàn tất để tìm điểm nghẽn
posthog.capture('onboarding_step_completed', {
  step_index: 2, step_name: 'connect_data_source',
  elapsed_seconds: 64, activation_achieved: false,
});`,
      pitfall: 'Đo activation chỉ bằng "user đăng ký xong" hoặc "login lần 2" thay vì hành động tạo giá trị cốt lõi (Aha! moment) như gửi báo cáo đầu tiên hoặc mời thành viên thứ 2.'
    },
    {
      name: 'Amplitude Cohorts',
      category: 'Behavioral Retention Analysis',
      whenToUse: 'Dùng để định nghĩa nhóm hành vi (Behavioral Cohort) đạt ngưỡng kích hoạt (ví dụ: ≥3 core actions trong 7 ngày đầu) và so sánh đường cong D7/D30 retention.',
      usage: `// Gắn user property tích lũy để phân tách cohort power user vs casual user
const identify = new amplitude.Identify().add('projects_created_count', 1).setOnce('first_activated_at', new Date().toISOString());
amplitude.identify(identify);
amplitude.track('Project Published', { template_used: true, collaborator_count: 3 });`,
      pitfall: 'Nhìn vào blended retention (trung bình mọi user) khiến team không thấy sự sụt giảm âm thầm của nhóm ICP mới khi lượng user vãng lai tăng đột biến.'
    },
    {
      name: 'Customer.io',
      category: 'Lifecycle & Triggered Nudges',
      whenToUse: 'Dùng để gửi email, in-app banner hoặc push notification dựa đúng trên trạng thái kích hoạt thực tế của user nhằm kéo quay lại hoàn tất setup.',
      usage: `// Gửi event sang Customer.io để dừng chuỗi email nhắc nếu user đã activate
await cio.track(user.id, {
  name: 'aha_moment_reached',
  data: { workspace_id: ws.id, time_to_value_hours: 3.5, source: 'template_gallery' },
});`,
      pitfall: 'Gửi email onboarding theo lịch cố định (Ngày 1, Ngày 3, Ngày 7) bất chấp user đã dùng thành thạo hoặc đã nâng cấp gói Pro gây spam và tăng tỉ lệ unsubscribe.'
    }
  ],

  'product-management:ux-research-user-journey': [
    {
      name: 'Maze',
      category: 'Usability & Tree Testing',
      whenToUse: 'Dùng để test Information Architecture (Tree Testing) và khả năng tự hoàn thành tác vụ (Unmoderated Usability) trên cả prototype lẫn trang web live.',
      usage: `// Gắn context journey vào Maze snippet để phân nhóm kết quả theo persona
window.mazeUniversalSnippetApi?.('setTags', {
  persona: user.role,
  journey_stage: 'first_time_setup',
  device_type: isMobile ? 'mobile' : 'desktop',
});`,
      pitfall: 'Đặt câu hỏi dẫn dắt trong nhiệm vụ test (dùng đúng từ khóa xuất hiện trên nút bấm ở UI) làm kết quả success rate cao ảo so với hành vi tự nhiên.'
    },
    {
      name: 'FullStory',
      category: 'Friction Signals & Heatmaps',
      whenToUse: 'Dùng để tự động phát hiện rage clicks, dead clicks, error clicks và form abandonment dọc theo toàn bộ user journey trên production.',
      usage: `// Che dữ liệu nhạy cảm và gắn metadata journey cho mỗi session replay
FS('setProperties', {
  type: 'user',
  properties: { plan_str: user.plan, onboarding_version_str: 'v3_checklist', account_age_int: daysSinceSignup },
});`,
      pitfall: 'Không cấu hình masking/privacy cho input nhạy cảm (thẻ tín dụng, PII, token) trước khi bật session replay dễ vi phạm GDPR/SOC2.'
    },
    {
      name: 'Figma FigJam',
      category: 'Journey Mapping & Pain Points',
      whenToUse: 'Dùng để cùng Design, Eng và CSKH dựng Service Blueprint / User Journey Map theo từng giai đoạn (Awareness → Onboarding → Habit → Expansion).',
      usage: `// Xuất design tokens/metadata từ Figma để đồng bộ UX copy và component states
const styles = await fetch(\`https://api.figma.com/v1/files/\${FILE_KEY}/variables/local\`, {
  headers: { 'X-Figma-Token': process.env.FIGMA_TOKEN },
});`,
      pitfall: 'Vẽ Journey Map một lần lúc kickoff rồi bỏ xó trong FigJam mà không gắn chỉ số thực tế (conversion, CSAT, ticket volume) vào từng chặng để cập nhật hàng quý.'
    }
  ],

  'product-management:gtm-pricing-packaging': [
    {
      name: 'Stripe Checkout & Portal',
      category: 'Pricing & Self-serve GTM',
      whenToUse: 'Dùng khi thử nghiệm bảng giá mới (tiered, per-seat, promo launch) và cho phép khách hàng tự nâng cấp/hạ gói qua Customer Portal không cần sales can thiệp.',
      usage: `// Tạo phiên thanh toán gắn Price ID theo gói và cho phép mã giảm giá GTM
const session = await stripe.checkout.sessions.create({
  mode: 'subscription', allow_promotion_codes: true,
  line_items: [{ price: process.env.STRIPE_PRO_ANNUAL_PRICE_ID, quantity: seatCount }],
  success_url: \`\${APP_URL}/billing/success?session_id={CHECKOUT_SESSION_ID}\`,
});`,
      pitfall: 'Sửa trực tiếp giá trên `Price` cũ hoặc gộp logic giá cứng (hardcode `$29`) ở frontend khiến khách hàng cũ bị lệch hóa đơn và không chạy được pricing experiment.'
    },
    {
      name: 'Stigg',
      category: 'Entitlements & Packaging',
      whenToUse: 'Dùng để quản lý ma trận quyền tính năng và hạn mức (Free/Pro/Enterprise, add-ons, soft paywall) tách rời hoàn toàn khỏi mã nguồn ứng dụng.',
      usage: `// Kiểm tra quyền truy cập tính năng và quota còn lại trước khi thực thi
const ent = await stiggClient.getMeteredEntitlement({
  customerId: org.id, featureId: 'feature-custom-reports', options: { requestedUsage: 1 },
});
if (!ent.hasAccess) return showUpgradePaywall(ent.accessDeniedReason);`,
      pitfall: 'Hardcode `if (user.plan === "pro")` rải rác khắp codebase — mỗi lần PM đổi packaging hoặc tặng trial enterprise cho 1 khách là phải nhờ dev sửa 15 file và deploy lại.'
    },
    {
      name: 'Statsig',
      category: 'Paywall & Trial Experimentation',
      whenToUse: 'Dùng để A/B test độ dài free trial (7 vs 14 ngày), reverse trial, hoặc thông điệp paywall, đo tác động tới conversion-to-paid và refund rate 30 ngày.',
      usage: `const paywallExp = Statsig.getExperimentSync(user, 'reverse_trial_gtm_v1');
const trialDays = paywallExp.get('trial_days', 14);
const ctaText = paywallExp.get('cta_copy', 'Start 14-day free trial');
Statsig.logEvent(user, 'paywall_viewed', 1, { trigger: 'export_limit_hit', trialDays });`,
      pitfall: 'Đánh giá A/B test pricing chỉ dựa trên tỉ lệ click nút "Upgrade" hoặc bắt đầu trial mà bỏ qua net paid retention sau kỳ gia hạn đầu tiên.'
    }
  ],

  'product-management:product-strategy-moats-okrs': [
    {
      name: 'Amplitude North Star',
      category: 'Metric Trees & Strategy',
      whenToUse: 'Dùng để chuyển hóa tầm nhìn sản phẩm thành cây chỉ số (North Star Metric + Input Metrics: Breadth, Depth, Frequency, Efficiency) gắn với từng team.',
      usage: `// Ghi nhận sự kiện đại diện cho giá trị cốt lõi (North Star Value Unit)
amplitude.track('Weekly Collaborative Value Delivered', {
  org_id: org.id, active_members_7d: activeMembersCount,
  shared_artifacts_count: sharedDocsCount, depth_score: integrationsConnected,
});`,
      pitfall: 'Chọn Vanity Metric làm North Star (ví dụ: Tổng lượt đăng ký hoặc Pageviews) khiến team tối ưu quảng cáo/clickbait ngắn hạn mà không tạo ra moat hay retention dài hạn.'
    },
    {
      name: 'Linear Initiatives',
      category: 'OKR-to-Execution Alignment',
      whenToUse: 'Dùng để liên kết từng Project của các squad lên Initiatives/OKRs chiến lược của công ty, giúp lãnh đạo nhìn rõ nguồn lực đang đổ vào trụ cột nào.',
      usage: `// Liên kết Project vào Strategic Initiative để đo tỷ trọng đầu tư kỹ thuật
await linear.createInitiativeToProject({
  initiativeId: 'init_enterprise_moat_2026',
  projectId: 'proj_sso_audit_logs',
  sortOrder: 1,
});`,
      pitfall: 'Viết Key Results theo dạng danh sách việc cần làm ("Ra mắt tính năng X trong Q3") thay vì kết quả kinh doanh/hành vi đo được ("Tăng tỉ lệ giữ chân khách hàng Enterprise từ 82% lên 90%").'
    },
    {
      name: 'Notion API',
      category: 'OKR Check-in & Strategy Docs',
      whenToUse: 'Dùng để duy trì trang Product Strategy One-pager, Competitive Moat matrix và tự động cập nhật tiến độ Key Results hàng tuần từ hệ thống dữ liệu.',
      usage: `// Tự động cập nhật % tiến độ Key Result vào Notion OKR Tracker
await notion.pages.update({
  page_id: krPageId,
  properties: { 'Current Value': { number: latestRetentionRate },
    'Confidence': { select: { name: latestRetentionRate >= 0.45 ? 'On Track' : 'At Risk' } } },
});`,
      pitfall: 'Viết OKR đầu quý rồi bỏ quên tới cuối quý mới chấm điểm — chiến lược chỉ hiệu quả khi có nhịp check-in hàng tuần/hai tuần gắn với decision log khi dữ liệu lệch kỳ vọng.'
    }
  ]
}
