// Sandboxed iframe runner – safe, synchronous execution of demo/exercise/coding-challenge code.
// Dùng base64 encoding để tránh conflict với template literals, quotes, HTML special chars.
// LƯU Ý: logs được thu ĐỒNG BỘ rồi postMessage ngay -> code phải đồng bộ (không async).

let _seq = 0

function encodeBase64Utf8(str) {
  return btoa(unescape(encodeURIComponent(str)))
}

function executeInIframe(html, runId, timeoutMs = 5000) {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe')
    iframe.style.display = 'none'
    iframe.sandbox = 'allow-scripts'
    document.body.appendChild(iframe)

    let settled = false
    const cleanup = () => {
      window.removeEventListener('message', handler)
      if (iframe.parentNode) document.body.removeChild(iframe)
    }

    const timer = setTimeout(() => {
      if (settled) return
      settled = true
      cleanup()
      resolve({ timeout: true, logs: ['⏱️  Timeout sau 5 giây – có thể có infinite loop?'] })
    }, timeoutMs)

    const handler = (e) => {
      if (e.source !== iframe.contentWindow) return
      if (e.data?.runId !== runId) return
      if (settled) return
      settled = true
      clearTimeout(timer)
      cleanup()
      resolve(e.data)
    }

    window.addEventListener('message', handler)
    iframe.srcdoc = html
  })
}

export function runInSandbox(code) {
  let b64
  try {
    b64 = encodeBase64Utf8(code)
  } catch {
    return Promise.resolve(['❌ Encode error: code chứa ký tự không hỗ trợ'])
  }

  const runId = `run_${++_seq}_${Date.now()}`
  const html = `<!DOCTYPE html><html><body><script>
    const _logs = [];
    const _timers = {};
    console.log = (...a) => _logs.push(
      a.map(x => typeof x === 'object' && x !== null ? JSON.stringify(x, null, 2) : String(x)).join(' ')
    );
    console.warn  = (...a) => _logs.push('⚠️  ' + a.map(String).join(' '));
    console.error = (...a) => _logs.push('❌ ' + a.map(String).join(' '));
    console.time  = (l) => { _timers[l] = performance.now(); };
    console.timeEnd = (l) => {
      const ms = _timers[l] != null ? (performance.now() - _timers[l]).toFixed(2) : '?';
      _logs.push(l + ': ' + ms + 'ms');
      delete _timers[l];
    };
    try {
      const code = decodeURIComponent(escape(atob('${b64}')));
      eval(code);
    } catch(e) {
      _logs.push('❌ ' + e.name + ': ' + e.message);
    }
    parent.postMessage({ type: 'done', runId: '${runId}', logs: _logs }, '*');
  </script></body></html>`

  return executeInIframe(html, runId).then((res) => res.logs || [])
}

export async function runTestSuite(code, { fnName, testCases = [] }) {
  let codeB64
  let casesB64
  try {
    codeB64 = encodeBase64Utf8(code)
    casesB64 = encodeBase64Utf8(JSON.stringify(testCases))
  } catch {
    return {
      ok: false,
      passedCount: 0,
      totalCount: testCases.length,
      results: [],
      logs: ['❌ Encode error: code hoặc test cases chứa ký tự không hỗ trợ'],
    }
  }

  const runId = `suite_${++_seq}_${Date.now()}`
  const html = `<!DOCTYPE html><html><body><script>
    const _logs = [];
    console.log = (...a) => _logs.push(
      a.map(x => typeof x === 'object' && x !== null ? JSON.stringify(x) : String(x)).join(' ')
    );
    console.warn = (...a) => _logs.push('⚠️ ' + a.map(String).join(' '));
    console.error = (...a) => _logs.push('❌ ' + a.map(String).join(' '));

    function canonical(v) {
      if (v === undefined) return '__UNDEFINED__';
      if (Number.isNaN(v)) return '__NAN__';
      if (v === null || typeof v !== 'object') return JSON.stringify(v);
      if (Array.isArray(v)) return '[' + v.map(canonical).join(',') + ']';
      const keys = Object.keys(v).sort();
      return '{' + keys.map(k => JSON.stringify(k) + ':' + canonical(v[k])).join(',') + '}';
    }

    const results = [];
    try {
      const userCode = decodeURIComponent(escape(atob('${codeB64}')));
      const cases = JSON.parse(decodeURIComponent(escape(atob('${casesB64}'))));
      const fnMatch = userCode.match(/function\\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\\s*\\(/);
      const resolvedFnName = '${fnName || ''}' || (fnMatch ? fnMatch[1] : '');
      const fn = resolvedFnName ? eval(userCode + '\\n; typeof ' + resolvedFnName + ' === "function" ? ' + resolvedFnName + ' : null;') : null;
      if (!fn && cases.some(c => !c.run)) {
        throw new Error('Không tìm thấy hàm ' + (resolvedFnName || '') + '(...). Hãy giữ nguyên tên hàm.');
      }
      if (cases.every(c => c.run)) {
        eval(userCode);
      }
      for (const tc of cases) {
        const t0 = performance.now();
        try {
          let actual;
          if (tc.run) {
            actual = eval(tc.run);
          } else {
            const rawArgs = tc.args !== undefined ? tc.args : (Array.isArray(tc.input) ? tc.input : []);
            const args = JSON.parse(JSON.stringify(rawArgs));
            actual = fn(...args);
          }
          const durationMs = +(performance.now() - t0).toFixed(2);
          let passed = false;
          if (tc.assertExpr) {
            passed = Boolean(new Function('actual', 'expected', 'return (' + tc.assertExpr + ')')(actual, tc.expected));
          } else {
            passed = canonical(actual) === canonical(tc.expected);
          }
          results.push({
            name: tc.name || 'Test case',
            passed,
            actual,
            expected: tc.expected,
            error: null,
            durationMs,
          });
        } catch (err) {
          results.push({
            name: tc.name || 'Test case',
            passed: false,
            actual: undefined,
            expected: tc.expected,
            error: err.name + ': ' + err.message,
            durationMs: +(performance.now() - t0).toFixed(2),
          });
        }
      }
    } catch (e) {
      _logs.push('❌ ' + e.name + ': ' + e.message);
    }

    const passedCount = results.filter(r => r.passed).length;
    parent.postMessage({
      type: 'suite',
      runId: '${runId}',
      ok: results.length > 0 && passedCount === results.length,
      passedCount,
      totalCount: results.length,
      results,
      logs: _logs,
    }, '*');
  </script></body></html>`

  const res = await executeInIframe(html, runId)
  if (res.timeout) {
    return {
      ok: false,
      passedCount: 0,
      totalCount: testCases.length,
      results: [],
      logs: res.logs,
    }
  }
  return {
    ok: Boolean(res.ok),
    passedCount: res.passedCount ?? 0,
    totalCount: res.totalCount ?? testCases.length,
    results: Array.isArray(res.results) ? res.results : [],
    logs: Array.isArray(res.logs) ? res.logs : [],
  }
}
