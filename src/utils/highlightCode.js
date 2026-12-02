const KEYWORDS = [
  'const', 'let', 'var', 'function', 'class', 'return', 'if', 'else', 'for',
  'while', 'new', 'this', 'true', 'false', 'null', 'undefined', 'of', 'in',
  'try', 'catch', 'throw', 'async', 'await', 'static', 'extends', 'switch',
  'case', 'break', 'continue', 'default', 'public', 'private', 'protected',
  'record', 'interface', 'implements', 'final', 'void', 'synchronized',
  'import', 'package', 'throws', 'boolean', 'int', 'long', 'double', 'float',
]

const BUILTINS = [
  'console', 'Math', 'Array', 'Object', 'Map', 'Set', 'JSON', 'Date',
  'Promise', 'parseInt', 'parseFloat', 'String', 'Number', 'Boolean',
  'performance', 'btoa', 'atob', 'Integer', 'Long', 'List', 'ArrayList',
  'HashMap', 'HashSet', 'Optional', 'Stream', 'CompletableFuture',
  'ReentrantLock', 'ResponseEntity', 'Executors', 'Collectors', 'Arrays',
]

export function highlightCode(code) {
  let s = String(code ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

  s = s.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, '<span class="sh-cmt">$1</span>')
  s = s.replace(
    /(<span class="sh-cmt">[\s\S]*?<\/span>)|(`[^`]*`|'[^']*'|"[^"]*")/g,
    (m, cmt, str) => cmt || `<span class="sh-str">${str}</span>`
  )

  for (const kw of KEYWORDS) {
    s = s.replace(new RegExp(`\\b(${kw})\\b(?![^<]*>)`, 'g'), '<span class="sh-kw">$1</span>')
  }

  s = s.replace(/(@[A-Za-z_][A-Za-z0-9_]*)(?![^<]*>)/g, '<span class="sh-fn">$1</span>')
  s = s.replace(/\b(\d[\d_]*(?:\.\d+)?n?)\b(?![^<]*>)/g, '<span class="sh-num">$1</span>')

  for (const b of BUILTINS) {
    s = s.replace(new RegExp(`\\b(${b})\\b(?![^<]*>)`, 'g'), '<span class="sh-cls">$1</span>')
  }

  if (s.endsWith('\n')) s += ' '
  return s
}
