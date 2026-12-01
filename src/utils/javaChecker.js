// Offline Java / Spring Boot Static & Pattern Checker
// Kiểm tra cân bằng ngoặc (bỏ qua string/comment), chữ ký & pattern bắt buộc / anti-pattern.

function stripCommentsAndStrings(src) {
  let out = ''
  let i = 0
  const n = src.length
  while (i < n) {
    const ch = src[i]
    const next = src[i + 1]
    if (ch === '/' && next === '/') {
      while (i < n && src[i] !== '\n') i++
      continue
    }
    if (ch === '/' && next === '*') {
      i += 2
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++
      i += 2
      continue
    }
    if (ch === '"' || ch === "'") {
      const quote = ch
      i++
      while (i < n) {
        if (src[i] === '\\') {
          i += 2
          continue
        }
        if (src[i] === quote) {
          i++
          break
        }
        i++
      }
      out += ' '
      continue
    }
    out += ch
    i++
  }
  return out
}

function checkBalancedDelimiters(code) {
  const clean = stripCommentsAndStrings(code)
  const stack = []
  const pairs = { '}': '{', ')': '(', ']': '[' }
  for (const ch of clean) {
    if (ch === '{' || ch === '(' || ch === '[') {
      stack.push(ch)
    } else if (ch === '}' || ch === ')' || ch === ']') {
      if (stack.pop() !== pairs[ch]) {
        return { passed: false, detail: `Dấu '${ch}' không khớp cặp đóng/mở.` }
      }
    }
  }
  if (stack.length > 0) {
    return { passed: false, detail: `Thiếu dấu đóng cho '${stack[stack.length - 1]}'.` }
  }
  return { passed: true, detail: 'Cú pháp ngoặc { } ( ) [ ] cân bằng.' }
}

function testPattern(src, pattern) {
  try {
    return new RegExp(pattern, 'm').test(src)
  } catch {
    return src.includes(pattern)
  }
}

export function checkJavaCode(code, spec = {}) {
  const src = String(code || '')
  const checks = []

  const nonEmpty = src.trim().length > 0
  checks.push({
    label: 'Code không được để trống',
    passed: nonEmpty,
    detail: nonEmpty ? 'OK' : 'Hãy viết code Java trước khi kiểm tra.',
  })

  if (spec.starterCode) {
    const changed = src.trim() !== String(spec.starterCode).trim()
    checks.push({
      label: 'Đã chỉnh sửa từ starter code',
      passed: changed,
      detail: changed ? 'Đã có thay đổi so với code mẫu ban đầu.' : 'Bạn chưa sửa code mẫu ban đầu.',
    })
  }

  const bal = checkBalancedDelimiters(src)
  checks.push({
    label: 'Cân bằng ngoặc { } ( ) [ ]',
    passed: bal.passed,
    detail: bal.detail,
  })

  for (const rule of spec.checks?.mustContain || []) {
    const pat = typeof rule === 'string' ? rule : (rule.pattern || rule.regex || '')
    const lbl = typeof rule === 'string' ? rule : (rule.label || rule.message || pat)
    const passed = testPattern(src, pat)
    checks.push({
      label: lbl,
      passed,
      detail: passed ? 'Đạt' : `Chưa thấy pattern: ${lbl}`,
    })
  }

  for (const rule of spec.checks?.mustNotContain || []) {
    const pat = typeof rule === 'string' ? rule : (rule.pattern || rule.regex || '')
    const lbl = typeof rule === 'string' ? rule : (rule.label || rule.message || pat)
    const matched = testPattern(src, pat)
    checks.push({
      label: lbl,
      passed: !matched,
      detail: !matched ? 'An toàn' : `Phát hiện anti-pattern cần tránh: ${lbl}`,
    })
  }

  const passedCount = checks.filter((c) => c.passed).length
  return {
    ok: checks.length > 0 && passedCount === checks.length,
    passedCount,
    totalCount: checks.length,
    checks,
  }
}
