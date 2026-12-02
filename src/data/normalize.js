export function extractFnName(code, explicit) {
  if (explicit) return explicit
  const src = String(code || '')
  const m = src.match(/function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/)
  if (m) return m[1]
  const arrow = src.match(/(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:\([^)]*\)|[a-zA-Z_$][\w$]*)\s*=>/)
  return arrow ? arrow[1] : null
}

function parseMermaidToNodesAndFlows(mermaidText, title = 'Sơ đồ kiến trúc', caption = '') {
  const lines = String(mermaidText || '').split('\n')
  const nodeMap = new Map()
  const flows = []

  const extractNode = (token) => {
    const clean = token.trim()
    const m = clean.match(/^([A-Za-z0-9_]+)\s*(?:\["?([^"\]]+)"?\]|\("?([^")]+)"?\)|\{\{?"?([^"}]+)"?\}?\})?/)
    if (!m) return { id: clean, label: clean }
    const id = m[1]
    const label = (m[2] || m[3] || m[4] || id).trim()
    return { id, label }
  }

  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line || line.startsWith('flowchart') || line.startsWith('graph') || line.startsWith('%%')) continue
    const edgeMatch = line.match(/^(.+?)\s*--+>(?:\|([^|]+)\|)?\s*(.+)$/)
    if (!edgeMatch) continue
    const left = extractNode(edgeMatch[1])
    const edgeLabel = (edgeMatch[2] || '').trim()
    const right = extractNode(edgeMatch[3])
    if (!nodeMap.has(left.id)) nodeMap.set(left.id, { id: left.id, label: left.label, desc: '', layer: '' })
    if (!nodeMap.has(right.id)) nodeMap.set(right.id, { id: right.id, label: right.label, desc: '', layer: '' })
    flows.push([left.label, right.label, edgeLabel])
  }

  return {
    title,
    caption,
    nodes: Array.from(nodeMap.values()),
    flows,
    rawMermaid: String(mermaidText || ''),
  }
}

export function normalizeDiagram(raw) {
  if (!raw) return null
  if (typeof raw === 'string') {
    return parseMermaidToNodesAndFlows(raw)
  }
  if (Array.isArray(raw.nodes)) {
    return {
      title: raw.title || 'Sơ đồ kiến trúc',
      caption: raw.caption || '',
      nodes: raw.nodes,
      flows: Array.isArray(raw.flows) ? raw.flows : [],
      rawMermaid: raw.mermaid || '',
    }
  }
  if (raw.mermaid) {
    return parseMermaidToNodesAndFlows(raw.mermaid, raw.title || 'Sơ đồ kiến trúc', raw.caption || '')
  }
  return null
}

export function normalizeTopic(raw, meta = {}) {
  if (!raw) return null

  const description = raw.description || raw.overview || raw.summary || raw.subtitle || ''

  const project =
    typeof raw.project === 'string'
      ? raw.project
      : raw.project && typeof raw.project === 'object'
        ? [raw.project.name || raw.project.title, raw.project.desc || raw.project.description]
            .filter(Boolean)
            .join(' — ')
        : ''

  const problems = Array.isArray(raw.problems)
    ? raw.problems.map((p, i) =>
        typeof p === 'string'
          ? { icon: '⚠️', title: `Vấn đề thực tế #${i + 1}`, desc: p }
          : {
              icon: p?.icon || '⚠️',
              title: p?.title || p?.name || `Vấn đề thực tế #${i + 1}`,
              desc: p?.desc || p?.description || '',
            }
      )
    : []

  const concepts = Array.isArray(raw.concepts)
    ? raw.concepts.map((c) => {
        if (typeof c === 'string') {
          return { name: c, icon: '📚', explain: '', tip: '', example: '' }
        }
        const baseExplain = c.explain || c.body || c.summary || ''
        const bullets = Array.isArray(c.keyPoints)
          ? c.keyPoints
          : Array.isArray(c.details)
            ? c.details
            : []
        const explain = bullets.length > 0
          ? `${baseExplain}${baseExplain ? '\n\n' : ''}${bullets.map((b) => `• ${b}`).join('\n')}`
          : baseExplain
        return {
          name: c.name || c.title || 'Khái niệm',
          icon: c.icon || '📚',
          explain,
          tip: c.tip || c.tradeoff || '',
          example: c.example || '',
        }
      })
    : []

  const demos = Array.isArray(raw.demos)
    ? raw.demos.map((d, i) => ({
        id: d.id || `demo-${i + 1}`,
        label: d.label || d.title || `Demo ${i + 1}`,
        language: d.language || 'javascript',
        description: d.description || '',
        code: d.code || '',
      }))
    : []

  const quiz = Array.isArray(raw.quiz)
    ? raw.quiz.map((q) => ({
        q: q.q || q.question || '',
        options: Array.isArray(q.options) ? q.options : [],
        answer: q.answer ?? q.correct ?? 0,
        explain: q.explain || '',
      }))
    : []

  const exercises = Array.isArray(raw.exercises)
    ? raw.exercises.map((ex, i) => ({
        id: ex.id || `ex-${i + 1}`,
        title: ex.title || 'Bài tập sửa lỗi',
        task: ex.task || ex.description || '',
        buggyCode: ex.buggyCode || '',
        expectedOutput: ex.expectedOutput || '',
        hint: ex.hint || '',
        solution: ex.solution || '',
        java: ex.java || null,
      }))
    : []

  const codingChallenges = Array.isArray(raw.codingChallenges)
    ? raw.codingChallenges.map((cc, i) => {
        const js = cc.js || cc.javascript || cc
        return {
          id: cc.id || `code-${i + 1}`,
          title: cc.title || 'Coding Challenge',
          task: cc.task || cc.description || js.task || '',
          fnName: extractFnName(js.starterCode || js.solution, js.fnName || js.functionName || cc.fnName || cc.functionName),
          starterCode: js.starterCode || '',
          solution: js.solution || '',
          hint: cc.hint || js.hint || '',
          java: cc.java || null,
          testCases: Array.isArray(js.testCases)
            ? js.testCases.map((tc, ti) => ({
                name: tc.name || `Test #${ti + 1}`,
                args: tc.args ?? (Array.isArray(tc.input) ? tc.input : undefined),
                run: tc.run,
                expected: tc.expected,
                assertExpr: tc.assertExpr,
              }))
            : [],
        }
      })
    : []

  const ch = raw.challenge
  const challenge = ch
    ? {
        title: ch.title || '',
        brief: ch.brief || ch.description || ch.title || '',
        scale: Array.isArray(ch.scale) ? ch.scale : ch.scale ? [String(ch.scale)] : [],
        requirements: Array.isArray(ch.requirements) ? ch.requirements : [],
        steps: (ch.steps || ch.hints || []).map((s, i) =>
          typeof s === 'string'
            ? { title: `Bước ${i + 1}`, prompt: s, hint: '' }
            : { title: s.title || `Bước ${i + 1}`, prompt: s.prompt || '', hint: s.hint || '' }
        ),
        rubric: Array.isArray(ch.rubric) ? ch.rubric : [],
      }
    : null

  const cs = raw.caseStudy
  const caseStudy = cs
    ? {
        id: cs.id || `case-${meta.slug || raw.slug || 'study'}`,
        title: cs.title || '',
        scenario: cs.scenario || cs.problem || '',
        context: Array.isArray(cs.context) ? cs.context : cs.context ? [String(cs.context)] : [],
        steps: Array.isArray(cs.steps)
          ? cs.steps
          : Array.isArray(cs.questions)
            ? cs.questions.map((q, i) =>
                typeof q === 'string'
                  ? { title: `Câu hỏi ${i + 1}`, prompt: q, hint: '' }
                  : { title: q.title || `Câu hỏi ${i + 1}`, prompt: q.prompt || q.q || '', hint: q.hint || '' }
              )
            : [
                {
                  title: 'Phân tích & Đề xuất giải pháp',
                  prompt: 'Ghi phân tích trade-off, rủi ro và phương án xử lý của bạn trước khi đối chiếu đáp án mẫu.',
                  hint: '',
                },
              ],
        expertAnalysis: cs.expertAnalysis || cs.analysis || cs.solution || '',
        rubric: Array.isArray(cs.rubric) ? cs.rubric : [],
      }
    : null

  const interactive = raw.interactive
    ? {
        ...raw.interactive,
        inputLabel: raw.interactive.inputLabel || raw.interactive.title || 'Nhập giá trị',
        inputType: raw.interactive.inputType || 'text',
        inputPlaceholder: raw.interactive.inputPlaceholder || raw.interactive.placeholder || '',
      }
    : null

  return {
    ...raw,
    trackId: meta.trackId ?? raw.trackId,
    stageId: meta.stageId ?? raw.stageId,
    levelTag: meta.levelTag ?? raw.levelTag,
    legacyLevelId: meta.legacyLevelId ?? raw.legacyLevelId ?? null,
    order: meta.order ?? raw.order,
    description,
    project,
    problems,
    concepts,
    demos,
    quiz,
    exercises,
    codingChallenges,
    challenge,
    caseStudy,
    diagram: normalizeDiagram(raw.diagram),
    interactive,
  }
}

export function normalizeInterviewQuestion(q, trackId) {
  return {
    ...q,
    trackId: q.trackId || trackId,
    keyPoints: Array.isArray(q.keyPoints) ? q.keyPoints : [],
    redFlags: Array.isArray(q.redFlags) ? q.redFlags : [],
    followUps: Array.isArray(q.followUps) ? q.followUps : [],
  }
}
