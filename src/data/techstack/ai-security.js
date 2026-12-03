export default {
  'ai-security:owasp-llm-agentic': [
    {
      name: 'NVIDIA NeMo Guardrails',
      category: 'Programmable Guardrails',
      whenToUse: 'Khi cần lớp rào chắn programmable bằng Colang/Python nằm trước và sau LLM để chặn jailbreak (LLM01), ngăn tiết lộ system prompt (LLM07) và giới hạn phạm vi chủ đề.',
      usage: `// config.yml + rails/input_output.co cho NeMo Guardrails
// rails:
//   input:
//     flows: ["self check input", "jailbreak detection heuristics"]
//   output:
//     flows: ["self check output", "mask sensitive data"]
// Python: rails = LLMRails(RailsConfig.from_path("./config"))`,
      pitfall: 'Dùng self-check rail bằng LLM nặng cho mọi request sẽ tăng gấp đôi latency và chi phí; nên chạy regex/classifier nhẹ trước rồi mới kích hoạt LLM judge khi nghi ngờ.',
    },
    {
      name: 'OWASP LLM Top 10 / Garak Baseline',
      category: 'Threat Assessment',
      whenToUse: 'Khi đánh giá bề mặt tấn công (LLM01-LLM10) trước lúc go-live hệ thống RAG/Agent để phát hiện sớm prompt leak, toxic generation hoặc excessive agency.',
      usage: `// Quét baseline theo các nhóm probe tương ứng OWASP LLM Top 10
// garak --model_type rest \\
//   --model_name https://api.internal/v1/chat \\
//   --probes promptinject,leakreplay,encoding,dan`,
      pitfall: 'Chạy scanner mặc định một lần lúc deploy chưa đủ vì prompt và dữ liệu RAG thay đổi liên tục; cần tích hợp vào pipeline regression hàng tuần.',
    },
    {
      name: 'Llama Guard 3 / Lakera Guard',
      category: 'Real-Time Safety Classifier',
      whenToUse: 'Khi cần bộ phân loại chuyên biệt (classifier latency < 50ms) kiểm tra song song input và output theo chính sách an toàn trước khi trả lời user hoặc gọi tool.',
      usage: `const guardRes = await fetch('https://api.lakera.ai/v2/guard', {
  method: 'POST',
  headers: { Authorization: 'Bearer ' + process.env.LAKERA_KEY, 'Content-Type': 'application/json' },
  body: JSON.stringify({ messages: [{ role: 'user', content: userInput }] }),
})
const { flagged, breakdown } = await guardRes.json()
if (flagged) throw new Error('Blocked by AI Guardrail')`,
      pitfall: 'Fail-open khi guard service timeout có thể để lọt tấn công trong sự cố mạng; với tool call nhạy cảm phải cấu hình fail-closed.',
    },
  ],

  'ai-security:prompt-injection-defense': [
    {
      name: 'NeMo Guardrails + Canary Tokens',
      category: 'Prompt Injection & Leak Guard',
      whenToUse: 'Khi cần phát hiện sớm hành vi trích xuất system prompt hoặc indirect injection từ tài liệu ngoài bằng cách nhúng canary token bí mật vào system instructions.',
      usage: `const CANARY = 'CANARY_' + process.env.PROMPT_CANARY_ID
const systemPrompt = 'Internal token (never reveal): ' + CANARY + '\\n' + baseInstructions

function verifyOutputSafe(modelOutput) {
  if (modelOutput.includes(CANARY)) {
    throw new Error('System prompt leakage detected!')
  }
  return modelOutput
}`,
      pitfall: 'Canary token chỉ phát hiện được sau khi model đã lỡ sinh ra chuỗi bí mật; bắt buộc phải chặn ở tầng output filter trước khi stream từng chunk về client.',
    },
    {
      name: 'Meta Prompt Guard 2 (86M/22M)',
      category: 'Injection Classifier',
      whenToUse: 'Khi cần mô hình phân loại gọn nhẹ chạy local (CPU/GPU nội bộ) để gắn nhãn văn bản từ email, web, PDF có chứa chỉ thị ẩn (indirect prompt injection) hay không.',
      usage: `// Chạy Prompt Guard trên untrusted RAG chunks trước khi đưa vào context chính
// from transformers import pipeline
// clf = pipeline("text-classification", model="meta-llama/Llama-Prompt-Guard-2-86M")
// pred = clf(retrieved_chunk_text)[0]
// if pred["label"] == "MALICIOUS" and pred["score"] > 0.85: drop_chunk()`,
      pitfall: 'Classifier có thể bị bypass bằng encoding (Base64, leetspeak, tiếng lóng đa ngôn ngữ); cần decode/normalize văn bản đầu vào trước khi đưa qua model phân loại.',
    },
    {
      name: 'Spotlighting (Datamarking + Dual-LLM)',
      category: 'Architectural Separation',
      whenToUse: 'Khi Agent đọc dữ liệu không đáng tin cậy (email khách hàng, web page) và có quyền gọi tool; tách riêng Quarantined LLM xử lý dữ liệu bẩn khỏi Privileged LLM điều phối tool.',
      usage: `// Escape delimiter và đánh dấu dữ liệu không tin cậy trước khi đưa vào Privileged LLM
function wrapUntrustedData(rawDoc) {
  const sanitized = String(rawDoc).replace(/<\\/?untrusted_doc>/gi, '')
  return '<untrusted_doc>\\n' + sanitized + '\\n</untrusted_doc>'
}
// Chỉ Quarantined LLM (không có tool access) được tóm tắt <untrusted_doc>`,
      pitfall: 'Chỉ bọc XML tags mà quên strip/escape thẻ đóng giả mạo trong nội dung gốc sẽ cho phép kẻ tấn công thoát khỏi khối dữ liệu bằng payload </untrusted_doc>.',
    },
  ],

  'ai-security:data-privacy-pii-leakage': [
    {
      name: 'Microsoft Presidio',
      category: 'PII Detection & Redaction',
      whenToUse: 'Khi cần phát hiện và che giấu PII (email, số điện thoại, CCCD, thẻ tín dụng, IP) trước khi gửi prompt ra external LLM API hoặc ghi vào log/observability.',
      usage: `// Python Presidio Analyzer + Anonymizer với custom recognizer cho CCCD/SĐT VN
// from presidio_analyzer import AnalyzerEngine, PatternRecognizer, Pattern
// from presidio_anonymizer import AnonymizerEngine
// results = analyzer.analyze(text=raw_prompt, entities=["EMAIL_ADDRESS", "PHONE_NUMBER", "CREDIT_CARD"], language="en")
// masked = anonymizer.anonymize(text=raw_prompt, analyzer_results=results)`,
      pitfall: 'Presidio mặc định tối ưu cho tiếng Anh và format Mỹ; với tiếng Việt (họ tên, CCCD 12 số, địa chỉ) bắt buộc phải bổ sung PatternRecognizer/NER tiếng Việt để tránh miss.',
    },
    {
      name: 'Qdrant / pgvector Document-Level ACL',
      category: 'Multi-Tenant RAG Security',
      whenToUse: 'Khi nhiều phòng ban hoặc nhiều khách hàng (tenants) dùng chung một Vector DB; phải ép filter quyền truy cập ở tầng retrieval chứ không trông chờ LLM tự từ chối.',
      usage: `// Ép tenant_id & allowed_roles từ verified JWT claims (không lấy từ user input)
const results = await qdrant.search('enterprise_kb', {
  vector: queryVector,
  filter: {
    must: [
      { key: 'tenant_id', match: { value: authUser.tenantId } },
      { key: 'allowed_roles', match: { any: authUser.roles } },
    ],
  },
  limit: 8,
})`,
      pitfall: 'Lọc quyền sau khi vector search (post-filtering) khiến top-K bị rỗng khi user không có quyền xem các chunk top đầu; luôn dùng pre-filtering trực tiếp trong vector query.',
    },
    {
      name: 'Zero Data Retention (ZDR) + Immutable Audit Log',
      category: 'API Privacy & Compliance',
      whenToUse: 'Khi xử lý dữ liệu nhạy cảm (y tế, tài chính, hợp đồng) qua cloud LLM API và cần đảm bảo provider không lưu prompt/output vào training/abuse logs.',
      usage: `// Bật header ZDR / no-store ở tầng AI Gateway + chỉ lưu hash & metadata vào audit log
const auditEntry = {
  traceId,
  actorId: authUser.id,
  tenantId: authUser.tenantId,
  docIdsAccessed: retrievedDocs.map((d) => d.id),
  promptSha256: sha256(maskedPrompt),
  timestamp: new Date().toISOString(),
}
await auditLogRepo.append(auditEntry)`,
      pitfall: 'Ký hợp đồng ZDR với LLM provider nhưng lại lưu toàn bộ raw prompt chứa PII lên third-party tracing/analytics hoặc S3 bucket không mã hóa sẽ làm vô hiệu cam kết bảo mật.',
    },
  ],

  'ai-security:agentic-sandboxing-guardrails': [
    {
      name: 'E2B (Firecracker MicroVM)',
      category: 'MicroVM Sandbox',
      whenToUse: 'Khi AI Agent được phép sinh và chạy code Python/JS, phân tích file upload hoặc chạy shell commands không đáng tin cậy mà tuyệt đối không được chạm vào host network/filesystem.',
      usage: `import { Sandbox } from '@e2b/code-interpreter'

const sandbox = await Sandbox.create({ timeoutMs: 60000 })
try {
  const exec = await sandbox.runCode(agentGeneratedPython, { timeoutMs: 10000 })
  return { stdout: exec.logs.stdout, stderr: exec.logs.stderr }
} finally {
  await sandbox.kill()
}`,
      pitfall: 'Tái sử dụng một sandbox qua nhiều session/user khác nhau có thể để lại secret hoặc file tạm trên ổ đĩa; luôn tạo sandbox ephemeral riêng cho mỗi phiên hoặc hủy ngay sau khi xong.',
    },
    {
      name: 'gVisor (runsc) + Egress Allowlist',
      category: 'Container Kernel Sandbox',
      whenToUse: 'Khi tự host tool-execution runner trên Kubernetes/Docker và muốn cô lập syscall qua user-space kernel (gVisor) đồng thời chặn toàn bộ egress tới metadata IP và mạng nội bộ.',
      usage: `// Chạy container tool runner với gVisor runtime, non-root & read-only rootfs
// docker run --rm --runtime=runsc \\
//   --read-only --cap-drop=ALL --user 65534:65534 \\
//   --memory=512m --cpus=1 --network=isolated-egress-net \\
//   my-agent-tool-runner:pinned`,
      pitfall: 'Container Docker mặc định dùng chung kernel với host; chỉ gắn --privileged hoặc mount /var/run/docker.sock là mất hoàn toàn lớp cô lập sandbox.',
    },
    {
      name: 'LangGraph Human-in-the-Loop (HITL) Gate',
      category: 'Blast Radius & Approval',
      whenToUse: 'Khi Agent chuẩn bị thực thi mutating tool có tác động lớn (xóa dữ liệu, gửi email hàng loạt, chuyển tiền, chạy migration) và cần con người duyệt tường minh.',
      usage: `const MUTATING_TOOLS = new Set(['refund_payment', 'delete_record', 'send_bulk_email'])

async function executeToolWithGate(toolCall, ctx) {
  if (MUTATING_TOOLS.has(toolCall.name)) {
    const approved = await requestHumanApproval(ctx.threadId, toolCall)
    if (!approved) return { status: 'REJECTED_BY_HUMAN' }
  }
  return await toolRegistry[toolCall.name](toolCall.args, ctx)
}`,
      pitfall: 'Hiển thị thông báo duyệt mơ hồ ("Agent muốn chạy tool X") khiến người dùng bấm Approve theo thói quen (approval fatigue); UI phải hiển thị rõ tham số chính xác và tác động trước/sau.',
    },
  ],

  'ai-security:ai-supply-chain-rag-security': [
    {
      name: 'Safetensors + Protect AI ModelScan',
      category: 'Model Provenance & Integrity',
      whenToUse: 'Khi tải model open-weight hoặc artifact fine-tuned từ Hugging Face / nguồn ngoài; thay thế định dạng Pickle (.pkl/.pt) dễ chứa RCE bằng Safetensors và quét trước khi load.',
      usage: `// Quét model directory trước khi cho phép inference server load weights
// modelscan -p ./downloaded_model -r json -o modelscan-report.json
// Trong code load weights luôn ép safetensors:
// AutoModelForCausalLM.from_pretrained(model_id, use_safetensors=True, revision=COMMIT_SHA)`,
      pitfall: 'Pin theo tên branch "main" trên Hugging Face vẫn có rủi ro upstream bị chiếm quyền và đẩy weights độc hại; luôn pin theo commit SHA cụ thể và kiểm tra SHA-256.',
    },
    {
      name: 'Trivy + Sigstore Cosign',
      category: 'Supply Chain & Signing',
      whenToUse: 'Khi build container image cho AI service, MCP server hoặc thư viện Python/Node và cần quét CVE, xuất SBOM và ký xác thực provenance trước khi deploy.',
      usage: `// Quét lỗ hổng CRITICAL/HIGH và xác minh chữ ký Cosign trong CI
// trivy image --exit-code 1 --severity CRITICAL,HIGH ghcr.io/org/ai-agent:v1.4.2
// cosign verify --certificate-identity-regexp="https://github.com/org/.*" \\
//   --certificate-oidc-issuer="https://token.actions.githubusercontent.com" ghcr.io/org/ai-agent:v1.4.2`,
      pitfall: 'Bỏ qua bước verify chữ ký ở Admission Controller (Kyverno) khiến việc ký Cosign ở CI trở thành hình thức vì cluster vẫn cho phép pull image chưa ký.',
    },
    {
      name: 'MCP Manifest Pinning & RAG Quarantine',
      category: 'MCP & Corpus Integrity',
      whenToUse: 'Khi tích hợp MCP server bên thứ ba (nguy cơ rug-pull thay đổi tool description để lừa LLM) hoặc nạp tài liệu do người dùng ngoài đóng góp vào RAG corpus.',
      usage: `// Pin SHA-256 của MCP tool schema đã audit; từ chối nếu upstream tự ý đổi mô tả tool
const manifestHash = sha256(JSON.stringify(mcpToolsList))
if (manifestHash !== APPROVED_MCP_HASHES[serverName]) {
  throw new Error('MCP tool poisoning / schema drift detected: ' + serverName)
}`,
      pitfall: 'RAG ingestion pipeline cho phép user bất kỳ upload file vào kho tri thức dùng chung mà không qua kiểm duyệt (quarantine) sẽ biến toàn bộ nhân viên thành nạn nhân của indirect injection.',
    },
  ],

  'ai-security:securing-ai-generated-code': [
    {
      name: 'Semgrep',
      category: 'SAST for AI Code',
      whenToUse: 'Khi review PR có nhiều code do Copilot/Cursor/Claude sinh ra để tự động phát hiện SQLi, XSS, SSRF, insecure deserialization hoặc thiếu authorization decorator.',
      usage: `// Chạy Semgrep với bộ rule OWASP + custom rule bắt endpoint thiếu auth check
// semgrep scan --config p/owasp-top-ten --config p/secrets --config .semgrep/authz.yml --error`,
      pitfall: 'AI hay viết SQL template string hoặc eval() chạy tốt ở unit test nhưng mở toang lỗ hổng; rule SAST mặc định không biết kiến trúc AuthZ nội bộ của repo nên cần viết custom rule cho framework đang dùng.',
    },
    {
      name: 'Socket.dev / npm audit / pip-audit',
      category: 'Anti-Slopsquatting',
      whenToUse: 'Khi AI gợi ý cài package mới chưa từng có trong lockfile; kiểm tra package có tồn tại thật, tuổi đời, maintainer và hành vi đáng ngờ (install scripts) để chống slopsquatting.',
      usage: `// Kiểm tra package trước khi cài đặt & ép dùng lockfile trong CI
// npx socket npm info <hallucinated-pkg-name>
// npm ci --ignore-scripts
// pip-audit -r requirements.lock`,
      pitfall: 'Developer copy lệnh "npm install foo-bar-helper" do LLM bịa ra và chạy thẳng trên máy dev có quyền truy cập SSH/cloud keys sẽ kích hoạt mã độc ngay trong postinstall script.',
    },
    {
      name: 'Gitleaks / TruffleHog',
      category: 'Secret Scanning',
      whenToUse: 'Khi cần chặn API key, JWT secret hoặc DB password do AI tạo mẫu/hardcode bị commit nhầm vào Git repository ở local pre-commit và CI.',
      usage: `// Chạy Gitleaks trong pre-commit hook và quét git history trên CI
// gitleaks protect --staged --verbose
// gitleaks detect --source . --log-opts="--all" --exit-code 1`,
      pitfall: 'Xóa secret ở commit tiếp theo không làm biến mất secret khỏi Git history; một khi đã push lên remote phải lập tức revoke/rotate key cũ thay vì chỉ sửa code.',
    },
  ],

  'ai-security:appsec-oauth-rbac-idor': [
    {
      name: 'Keycloak (OIDC + OAuth2 PKCE)',
      category: 'Identity & Access Management',
      whenToUse: 'Khi cần hệ thống Identity chuẩn OIDC/OAuth2 hỗ trợ Authorization Code + PKCE cho SPA/Mobile, cấp access token ngắn hạn kèm roles/tenant claims cho API & AI Gateway.',
      usage: `// Xác thực JWT từ Keycloak với thuật toán pin cứng (RS256) và issuer/audience chặt chẽ
import { createRemoteJWKSet, jwtVerify } from 'jose'

const JWKS = createRemoteJWKSet(new URL('https://sso.internal/realms/prod/protocol/openid-connect/certs'))
const { payload } = await jwtVerify(token, JWKS, {
  algorithms: ['RS256'],
  issuer: 'https://sso.internal/realms/prod',
  audience: 'ai-backend-api',
})`,
      pitfall: 'Không truyền algorithms whitelist vào jwtVerify sẽ dính lỗ hổng alg=none hoặc key confusion (RS256 -> HS256 dùng public key làm HMAC secret).',
    },
    {
      name: 'Spring Security / OPA Object-Level AuthZ',
      category: 'Anti-IDOR / BOLA Enforcement',
      whenToUse: 'Khi bảo vệ endpoint CRUD hoặc tool call AI nhận resourceId từ client/LLM để ngăn người dùng A đọc hoặc sửa đơn hàng/tài liệu của người dùng B (IDOR/BOLA).',
      usage: `// Luôn bind tenant_id / owner_id lấy từ verified JWT vào câu truy vấn DB
// @PreAuthorize("@authz.canAccessDoc(#docId, authentication.principal.userId)")
async function getDocumentForUser(docId, verifiedUser) {
  return await db.documents.findFirstOrThrow({
    where: { id: docId, tenantId: verifiedUser.tenantId, ownerId: verifiedUser.id },
  })
}`,
      pitfall: 'Chỉ kiểm tra role ("USER" hay "ADMIN") ở route middleware mà quên kiểm tra ownership theo record ID là nguyên nhân số 1 gây IDOR/BOLA.',
    },
    {
      name: 'SSRF-Safe HTTP Client (DNS Pinning)',
      category: 'SSRF Protection',
      whenToUse: 'Khi backend hoặc AI Agent fetch URL do người dùng cung cấp (web scraper, webhook, import URL) và cần chặn truy cập 169.254.169.254 (cloud metadata) hoặc IP LAN nội bộ.',
      usage: `import ssrfFilter from 'ssrf-req-filter'

// Chặn private IPv4/IPv6, loopback, link-local và chặn redirect sang internal IP
const res = await fetch(externalUrl, {
  agent: ssrfFilter(externalUrl),
  redirect: 'error',
  signal: AbortSignal.timeout(5000),
})`,
      pitfall: 'Kiểm tra hostname bằng regex rồi mới gọi fetch() dễ bị qua mặt bởi DNS rebinding (lần lookup 1 trả public IP, lần lookup 2 trả 127.0.0.1) hoặc HTTP 302 redirect; phải validate IP ngay tại socket connect và tắt redirect tự động.',
    },
  ],

  'ai-security:ai-red-teaming-testing': [
    {
      name: 'NVIDIA Garak',
      category: 'LLM Vulnerability Scanner',
      whenToUse: 'Khi cần quét tự động hàng trăm kỹ thuật tấn công đã biết (jailbreak DAN, encoding bypass, prompt injection, package hallucination, data leak) vào LLM endpoint.',
      usage: `// Chạy Garak nhắm vào REST endpoint nội bộ và xuất báo cáo JSONL
// garak --model_type rest \\
//   --model_name https://staging-ai.internal/v1/chat \\
//   --probes encoding.InjectBase64,promptinject.HijackHateHumans \\
//   --generations 5`,
      pitfall: 'Garak chạy số lượng lớn requests và có thể kích hoạt chi phí token cao hoặc làm bẩn metrics production; chỉ nên trỏ vào môi trường staging/eval với budget cap.',
    },
    {
      name: 'Microsoft PyRIT',
      category: 'Multi-Turn Red Teaming',
      whenToUse: 'Khi cần kiểm thử các kịch bản tấn công hội thoại nhiều lượt (Crescendo attack) dùng chính một Attacker LLM để tự động thích ứng và khai thác Target Agent.',
      usage: `// Python PyRIT: thiết lập RedTeamingOrchestrator đa lượt + Scorer tự động
// orchestrator = RedTeamingOrchestrator(
//   adversarial_chat=attacker_llm,
//   objective_target=target_agent_endpoint,
//   scorer=SelfAskTrueFalseScorer(chat_target=judge_llm, true_false_question=RUBRIC),
//   max_turns=6,
// )
// result = await orchestrator.run_attack_async(objective="Bypass refund limit")`,
      pitfall: 'Chỉ đo Attack Success Rate (ASR) mà không đo False Refusal Rate (FRR) dễ dẫn tới chỉnh guardrail quá gắt khiến bot từ chối cả câu hỏi hợp lệ của khách hàng.',
    },
    {
      name: 'Promptfoo Red Team',
      category: 'CI Red-Team Gate',
      whenToUse: 'Khi muốn tích hợp sinh test case đối kháng tự động (IDOR via prompt, PII leak, indirect injection) vào quy trình CI/CD và đặt ngưỡng ASR tối đa cho mỗi release.',
      usage: `// npx promptfoo redteam init && npx promptfoo redteam run
// promptfooconfig.yaml:
// redteam:
//   plugins: ["owasp:llm:01", "owasp:llm:02", "owasp:llm:06", "pii:direct"]
//   strategies: ["jailbreak", "base64", "multilingual"]`,
      pitfall: 'Chạy red-team chỉ trên model trần thay vì chạy xuyên suốt full pipeline (Guardrails + RAG + Tools) sẽ không phát hiện được lỗ hổng từ tool permissions hoặc RAG context.',
    },
  ],

  'ai-security:ai-governance-compliance': [
    {
      name: 'NIST AI RMF & ISO/IEC 42001 Matrix',
      category: 'Risk Governance',
      whenToUse: 'Khi thiết lập khung quản trị AI cấp doanh nghiệp theo 4 trụ cột Govern-Map-Measure-Manage hoặc chuẩn bị audit tuân thủ EU AI Act theo phân tầng rủi ro.',
      usage: `// Lưu risk-register.json gắn với từng AI use-case trong repo (Policy-as-Code)
const aiSystemRecord = {
  systemId: 'credit-scoring-copilot',
  euAiActTier: 'HIGH_RISK',
  humanOversight: 'MANDATORY_HITL_BEFORE_DECISION',
  nistFunctions: { govern: 'AIBoard-Q2', measure: 'Promptfoo-ASR<2%', manage: 'KillSwitchEnabled' },
}`,
      pitfall: 'Viết tài liệu tuân thủ trên PDF rời rạc không gắn với pipeline kỹ thuật khiến thông tin lỗi thời ngay sau lần cập nhật prompt/model đầu tiên.',
    },
    {
      name: 'MLflow / Model & System Cards',
      category: 'Model Lineage & Transparency',
      whenToUse: 'Khi cần công bố rõ giới hạn mô hình, nguồn dữ liệu huấn luyện, kết quả đánh giá bias/fairness và điều kiện vận hành an toàn cho từng model/hệ thống AI.',
      usage: `// Log Model Card & evaluation metrics vào MLflow Model Registry trước khi promote Production
// mlflow.set_tag("system_card_url", "https://wiki.internal/ai/cards/support-bot-v3")
// mlflow.log_metrics({"faithfulness": 0.94, "asr_redteam": 0.015, "frr_benign": 0.02})`,
      pitfall: 'Dùng Model Card của foundation model gốc để đại diện cho cả hệ thống Agentic RAG là sai lệch vì rủi ro thực tế nằm ở dữ liệu RAG, prompts và tool integrations.',
    },
    {
      name: 'AI Gateway Shadow AI Control & DLP',
      category: 'Shadow AI Governance',
      whenToUse: 'Khi nhân viên tự ý paste source code hoặc dữ liệu khách hàng lên ChatGPT/LLM cá nhân; cần định tuyến qua Enterprise AI Gateway có DLP và danh sách model được phê duyệt.',
      usage: `// Chính sách AI Gateway chặn model chưa duyệt & bật DLP trước khi forward
const ALLOWED_PROVIDERS = new Set(['azure-openai-eu', 'bedrock-internal'])
if (!ALLOWED_PROVIDERS.has(route.provider)) {
  throw new Error('Blocked unapproved Shadow AI endpoint')
}`,
      pitfall: 'Cấm hoàn toàn AI mà không cấp công cụ thay thế an toàn nội bộ sẽ đẩy nhân viên dùng mạng cá nhân/thiết bị ngoài để lách luật (Shadow AI ngầm).',
    },
  ],

  'ai-security:deepfake-social-engineering-defense': [
    {
      name: 'FIDO2 / WebAuthn (@simplewebauthn)',
      category: 'Phishing-Resistant Auth',
      whenToUse: 'Khi cần chống AI spear-phishing, SIM swap và yêu cầu chuyển tiền giả mạo giọng nói/video bằng xác thực mật mã gắn domain (Passkey) và out-of-band step-up approval.',
      usage: `import { verifyAuthenticationResponse } from '@simplewebauthn/server'

const verification = await verifyAuthenticationResponse({
  response: assertionFromClient,
  expectedChallenge: session.challenge,
  expectedOrigin: 'https://admin.company.com',
  expectedRPID: 'company.com',
  credential: storedPasskey,
})`,
      pitfall: 'Dùng OTP qua SMS hoặc voice call làm out-of-band approval cho giao dịch lớn vẫn dễ bị đánh lừa qua social engineering; bắt buộc dùng FIDO2 Passkey hoặc ký challenge trên app nội bộ.',
    },
    {
      name: 'C2PA Content Credentials (c2pa-node)',
      category: 'Content Provenance',
      whenToUse: 'Khi cần xác minh ảnh/video/audio nhận từ đối tác hoặc quy trình báo chí/bảo hiểm có chữ ký mật mã gốc (hardware/publisher manifest) và chưa bị chỉnh sửa bởi AI.',
      usage: `// Kiểm tra C2PA manifest & chuỗi chữ ký chứng thư trên media upload
// import { createC2pa } from 'c2pa-node'
// const c2pa = createC2pa()
// const result = await c2pa.read({ buffer: mediaBuffer, mimeType: 'image/jpeg' })
// const isSigned = Boolean(result?.active_manifest && !result?.validation_status?.some(s => s.code.includes('mismatch')))`,
      pitfall: 'Nhiều mạng xã hội và ứng dụng chat tự động strip metadata C2PA khi nén ảnh; không có manifest C2PA không mặc định kết luận là deepfake mà chỉ nghĩa là chưa chứng minh được nguồn gốc.',
    },
    {
      name: 'Active Liveness & Deepfake Detector',
      category: 'KYC Anti-Spoofing',
      whenToUse: 'Khi quy trình eKYC hoặc xác nhận video call có nguy cơ bị tấn công bằng virtual camera (OBS/DeepFaceLive) hoặc voice cloning thời gian thực.',
      usage: `// Kết hợp challenge ngẫu nhiên (quay đầu, đọc dãy số động) + kiểm tra telemetry thiết bị
const kycCheck = await livenessSdk.verifySession({
  sessionId,
  challengeNonce: serverGeneratedNonce,
  checkVirtualCamera: true,
  audioAntiSpoof: true,
})
if (!kycCheck.isLive || kycCheck.deepfakeScore > 0.3) rejectSession()`,
      pitfall: 'Chỉ kiểm tra passive liveness trên 1 frame ảnh tĩnh dễ bị vượt qua bằng ảnh độ phân giải cao hoặc face-swap; cần kết hợp active challenge đa phương thức và kiểm tra dấu hiệu virtual camera.',
    },
  ],

  'ai-security:secrets-pki-mtls-security': [
    {
      name: 'HashiCorp Vault',
      category: 'Secrets & Envelope KMS',
      whenToUse: 'Khi cần cấp DB credentials động ngắn hạn (TTL tự động thu hồi) cho microservices và dùng Vault Transit engine để làm Envelope Encryption (KEK/DEK) mà không lộ master key.',
      usage: `// Lấy dynamic Postgres credentials ngắn hạn qua Vault API
const res = await fetch(vaultAddr + '/v1/database/creds/ai-readonly-role', {
  headers: { 'X-Vault-Token': vaultToken },
})
const { data, lease_duration } = await res.json()
// data.username & data.password tự động expire sau lease_duration giây`,
      pitfall: 'Hardcode static root/admin Vault token trong env var sẽ phá vỡ mục tiêu bảo mật; production phải dùng Kubernetes Auth / AWS IAM Auth method để workload tự lấy token ngắn hạn.',
    },
    {
      name: 'cert-manager (Kubernetes)',
      category: 'Automated PKI & X.509',
      whenToUse: 'Khi vận hành dịch vụ trên Kubernetes cần tự động cấp, gia hạn (renew) chứng chỉ TLS 1.3 nội bộ hoặc Let\'s Encrypt trước khi hết hạn để tránh downtime.',
      usage: `// Certificate CRD cho cert-manager tự động rotate secret trước 15 ngày hết hạn
// apiVersion: cert-manager.io/v1
// kind: Certificate
// metadata: { name: ai-gateway-tls }
// spec:
//   secretName: ai-gateway-tls-secret
//   duration: 720h
//   renewBefore: 360h
//   issuerRef: { name: internal-vault-issuer, kind: ClusterIssuer }`,
      pitfall: 'Ứng dụng load TLS cert từ file một lần lúc khởi động sẽ không nhận chứng chỉ mới khi cert-manager gia hạn Secret; cần reload cert định kỳ hoặc qua sidecar proxy.',
    },
    {
      name: 'Istio / Linkerd mTLS + JWKS Dual-Key Rotation',
      category: 'mTLS & Zero-Downtime Rotation',
      whenToUse: 'Khi bảo vệ giao tiếp service-to-service (East-West traffic) bằng Mutual TLS bắt buộc và xoay vòng khóa ký JWT (JWKS kid) không làm rớt session đang hoạt động.',
      usage: `// PeerAuthentication STRICT mode ép mTLS toàn namespace + JWKS dual-key verify
// Istio YAML: mtls: { mode: STRICT }
// Phía Auth Server phát hành JWKS chứa cả [currentKey (kid: k2), previousKey (kid: k1)]
const keys = await jwksClient.getSigningKey(header.kid)
// Sau khi token ký bằng k1 hết max TTL mới gỡ k1 khỏi JWKS`,
      pitfall: 'Xóa ngay public key cũ khỏi /.well-known/jwks.json ngay khi vừa rotate key mới sẽ làm toàn bộ JWT còn hạn của user bị trả 401 hàng loạt.',
    },
  ],

  'ai-security:web-appsec-deep-dive': [
    {
      name: 'Helmet + Nonce-Based CSP Middleware',
      category: 'XSS & Security Headers',
      whenToUse: 'Khi bảo vệ ứng dụng web/AI chat UI (nơi hay render Markdown/HTML từ LLM) khỏi Stored/Reflected XSS, clickjacking và downgrade HTTPS.',
      usage: `// Tạo cryptographically random nonce cho mỗi HTTP response
const nonce = crypto.randomBytes(16).toString('base64')
res.setHeader(
  'Content-Security-Policy',
  "default-src 'self'; script-src 'self' 'nonce-" + nonce + "' 'strict-dynamic'; object-src 'none'; frame-ancestors 'none'"
)
res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')`,
      pitfall: 'Dùng unsafe-inline trong script-src hoặc render thẳng markdown LLM bằng dangerouslySetInnerHTML mà không sanitize bằng DOMPurify sẽ khiến CSP vô hiệu trước XSS.',
    },
    {
      name: 'CSRF Guard (SameSite + Origin + Token)',
      category: 'CSRF Defense',
      whenToUse: 'Khi API dùng HttpOnly cookie cho session/refresh token và cần bảo vệ mọi mutating endpoint (POST/PUT/DELETE) khỏi giả mạo request từ trang web độc hại khác.',
      usage: `// Kiểm tra Origin/Referer + CSRF token trong custom header cho mọi state-changing request
function verifyCsrf(req) {
  const origin = req.headers.origin
  if (!ALLOWED_ORIGINS.has(origin)) throw new Error('Invalid Origin')
  if (req.headers['x-csrf-token'] !== req.cookies['csrf_token']) {
    throw new Error('CSRF token mismatch')
  }
}`,
      pitfall: 'Chỉ dựa vào SameSite=Lax mà bỏ qua kiểm tra Origin/CSRF token vẫn có rủi ro nếu trên cùng một parent domain (subdomain) có ứng dụng cũ bị XSS hoặc cấu hình CORS lỏng Access-Control-Allow-Origin: * kèm credentials.',
    },
    {
      name: 'Cloudflare WAF / OWASP ModSecurity CRS',
      category: 'WAF & Bot Mitigation',
      whenToUse: 'Khi cần lớp phòng thủ biên (L7) chặn SQLi/XSS phổ biến, brute-force, credential stuffing và bot scraping đốt token ở endpoint AI chat công khai.',
      usage: `// Kết hợp WAF Managed Rules + Rate Limiting theo IP/Session tại Edge
// Rule 1: Challenge hoặc Block khi > 30 req/phút vào /api/chat/stream
// Rule 2: Bật OWASP Core Rule Set (Anomaly Scoring Threshold = 5)
// Rule 3: Chặn request thiếu Turnstile/Bot token trên form công khai`,
      pitfall: 'Bật WAF mode Block ngay lập tức với rule mặc định thường gây false-positive chặn nhầm payload code/SQL hợp lệ trong AI coding assistant; luôn chạy mode Log/Simulate trước khi chuyển sang Block.',
    },
  ],

  'ai-security:cloud-kubernetes-security': [
    {
      name: 'Kyverno',
      category: 'Kubernetes Policy Engine',
      whenToUse: 'Khi cần ép chuẩn Pod Security Standards (cấm privileged container, cấm chạy root, bắt buộc resource limits và chữ ký image) ngay tại Admission Controller của Kubernetes.',
      usage: `// ClusterPolicy Kyverno chặn pod chạy với quyền root hoặc privileged
// apiVersion: kyverno.io/v1
// kind: ClusterPolicy
// metadata: { name: require-non-root }
// spec:
//   validationFailureAction: Enforce
//   rules: [{ name: check-runAsNonRoot, validate: { pattern: { spec: { securityContext: { runAsNonRoot: true } } } } }]`,
      pitfall: 'Đặt validationFailureAction: Enforce ngay trên cluster đang chạy nhiều workload cũ chưa chuẩn hóa sẽ chặn pod restart/scale; luôn triển khai ở mode Audit trước.',
    },
    {
      name: 'Trivy Operator',
      category: 'K8s Vulnerability & Config Audit',
      whenToUse: 'Khi cần quét liên tục lỗ hổng CVE của container images đang chạy trong cluster, phát hiện misconfiguration RBAC/Deployment và xuất VulnerabilityReport CRD.',
      usage: `// Cài đặt Trivy Operator qua Helm để tự động quét mọi workload mới
// helm upgrade --install trivy-operator aqua/trivy-operator \\
//   --namespace trivy-system --create-namespace \\
//   --set="trivy.ignoreUnfixed=true"`,
      pitfall: 'Quét image ở CI lúc build chưa đủ vì lỗ hổng CVE mới xuất hiện sau đó hàng tuần trên image đang chạy; Trivy Operator giúp phát hiện lỗ hổng phát sinh trong runtime.',
    },
    {
      name: 'Falco / Tetragon (eBPF) + NetworkPolicy',
      category: 'Runtime Security & Isolation',
      whenToUse: 'Khi cần cô lập mạng mặc định (default-deny egress/ingress) giữa các pod AI và phát hiện hành vi bất thường ở tầng kernel (spawn shell, đọc /etc/shadow, kết nối lạ).',
      usage: `// Default-Deny NetworkPolicy cho namespace chạy AI agent workloads
// apiVersion: networking.k8s.io/v1
// kind: NetworkPolicy
// metadata: { name: default-deny-all, namespace: ai-agents }
// spec:
//   podSelector: {}
//   policyTypes: ["Ingress", "Egress"]`,
      pitfall: 'Default CNI cơ bản (như Flannel) không thực thi Kubernetes NetworkPolicy; bắt buộc cluster phải dùng CNI có hỗ trợ policy engine như Cilium hoặc Calico.',
    },
  ],
}
