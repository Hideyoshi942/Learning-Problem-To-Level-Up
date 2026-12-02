import { useId, useMemo, useState } from 'react'
import styles from './DiagramViewer.module.css'

const NODE_W = 196
const NODE_H = 74
const COL_GAP = 104
const ROW_GAP = 26
const PAD_X = 28
const PAD_Y = 52

function normalizeFlows(flows) {
  if (!Array.isArray(flows)) return []
  return flows
    .map((f) => {
      if (Array.isArray(f)) {
        return { from: f[0], to: f[1], label: f[2] || '' }
      }
      if (f && typeof f === 'object') {
        return { from: f.from, to: f.to, label: f.label || '' }
      }
      return null
    })
    .filter((f) => f && f.from && f.to)
}

function wrapSvgText(text, maxChars = 24, maxLines = 2) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  const lines = []
  let current = ''
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w
    if (candidate.length <= maxChars) {
      current = candidate
    } else {
      if (current) lines.push(current)
      current = w.length > maxChars ? `${w.slice(0, maxChars - 1)}…` : w
      if (lines.length === maxLines) break
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current)
  } else if (current && lines.length === maxLines) {
    const last = lines[maxLines - 1]
    if (!last.endsWith('…')) {
      lines[maxLines - 1] = `${last.slice(0, Math.max(1, maxChars - 1))}…`
    }
  }
  return lines
}

function computeGraphLayout(nodes, flows) {
  if (!nodes.length) {
    return { width: 400, height: 180, positions: {}, columns: [], edges: [] }
  }

  const hasLayers = nodes.some((n) => Boolean(n.layer))
  const colOf = new Map()

  if (hasLayers) {
    const layerOrder = []
    for (const n of nodes) {
      const l = n.layer || 'core'
      if (!layerOrder.includes(l)) layerOrder.push(l)
    }
    const layerIdx = new Map(layerOrder.map((l, i) => [l, i]))
    for (const n of nodes) {
      colOf.set(n.id, layerIdx.get(n.layer || 'core') ?? 0)
    }
  } else {
    const inDeg = new Map(nodes.map((n) => [n.id, 0]))
    const adj = new Map(nodes.map((n) => [n.id, []]))
    for (const f of flows) {
      if (adj.has(f.from) && inDeg.has(f.to) && f.from !== f.to) {
        adj.get(f.from).push(f.to)
        inDeg.set(f.to, (inDeg.get(f.to) || 0) + 1)
      }
    }
    const queue = nodes.filter((n) => inDeg.get(n.id) === 0).map((n) => n.id)
    if (queue.length === 0) queue.push(nodes[0].id)
    const visited = new Set(queue)
    for (const id of queue) colOf.set(id, 0)

    while (queue.length > 0) {
      const u = queue.shift()
      const c = colOf.get(u) || 0
      for (const v of adj.get(u) || []) {
        const nextC = Math.max(colOf.get(v) || 0, c + 1)
        colOf.set(v, nextC)
        if (!visited.has(v)) {
          visited.add(v)
          queue.push(v)
        }
      }
    }
    for (const n of nodes) {
      if (!colOf.has(n.id)) colOf.set(n.id, 0)
    }
  }

  const colBuckets = new Map()
  for (const n of nodes) {
    const c = colOf.get(n.id) || 0
    if (!colBuckets.has(c)) colBuckets.set(c, [])
    colBuckets.get(c).push(n)
  }

  const sortedCols = Array.from(colBuckets.keys()).sort((a, b) => a - b)
  const maxRows = Math.max(1, ...sortedCols.map((c) => colBuckets.get(c).length))
  const contentHeight = maxRows * NODE_H + (maxRows - 1) * ROW_GAP
  const width = Math.max(
    460,
    PAD_X * 2 + sortedCols.length * NODE_W + Math.max(0, sortedCols.length - 1) * COL_GAP
  )
  const height = PAD_Y + contentHeight + 36

  const positions = {}
  const columns = []

  sortedCols.forEach((colKey, visualColIdx) => {
    const bucket = colBuckets.get(colKey)
    const colH = bucket.length * NODE_H + (bucket.length - 1) * ROW_GAP
    const startY = PAD_Y + (contentHeight - colH) / 2
    const x = PAD_X + visualColIdx * (NODE_W + COL_GAP)
    const layerLabel = hasLayers ? bucket[0]?.layer || 'core' : `Bước ${visualColIdx + 1}`

    columns.push({
      key: String(colKey),
      label: layerLabel,
      x: x - 10,
      y: PAD_Y - 28,
      w: NODE_W + 20,
      h: contentHeight + 40,
    })

    bucket.forEach((n, rowIdx) => {
      const y = startY + rowIdx * (NODE_H + ROW_GAP)
      positions[n.id] = {
        x,
        y,
        cx: x + NODE_W / 2,
        cy: y + NODE_H / 2,
        col: visualColIdx,
      }
    })
  })

  const edges = flows
    .map((f, idx) => {
      const s = positions[f.from]
      const t = positions[f.to]
      if (!s || !t) return null

      let pathD
      let labelX
      let labelY

      if (t.col > s.col) {
        const x1 = s.x + NODE_W
        const y1 = s.cy
        const x2 = t.x - 4
        const y2 = t.cy
        const dx = Math.max(40, (x2 - x1) * 0.5)
        pathD = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`
        labelX = (x1 + x2) / 2
        labelY = (y1 + y2) / 2 - 8
      } else if (t.col < s.col) {
        const x1 = s.cx
        const y1 = s.y
        const x2 = t.cx
        const y2 = t.y - 4
        const arcY = Math.min(y1, y2) - 34
        pathD = `M ${x1} ${y1} C ${x1} ${arcY}, ${x2} ${arcY}, ${x2} ${y2}`
        labelX = (x1 + x2) / 2
        labelY = arcY + 8
      } else {
        const x1 = s.x + NODE_W
        const y1 = s.cy
        const x2 = t.x + NODE_W + 4
        const y2 = t.cy
        const curveX = x1 + 42
        pathD = `M ${x1} ${y1} C ${curveX} ${y1}, ${curveX} ${y2}, ${x2} ${y2}`
        labelX = curveX - 6
        labelY = (y1 + y2) / 2
      }

      return {
        id: `${f.from}->${f.to}:${idx}`,
        from: f.from,
        to: f.to,
        label: f.label,
        pathD,
        labelX,
        labelY,
      }
    })
    .filter(Boolean)

  return { width, height, positions, columns, edges }
}

export default function DiagramViewer({ diagram, levelColor }) {
  const markerId = useId().replace(/:/g, '')
  const [selectedId, setSelectedId] = useState(null)
  const [viewMode, setViewMode] = useState('svg') // 'svg' | 'list'

  const normalizedFlows = useMemo(
    () => normalizeFlows(diagram?.flows),
    [diagram?.flows]
  )

  const layout = useMemo(
    () => computeGraphLayout(diagram?.nodes || [], normalizedFlows),
    [diagram?.nodes, normalizedFlows]
  )

  if (!diagram) return null
  const { title, caption, nodes = [], rawMermaid } = diagram
  const labelMap = Object.fromEntries(nodes.map((n) => [n.id, n.label || n.id]))
  const selectedNode = nodes.find((n) => n.id === selectedId) || null

  const connectedNodeIds = new Set()
  if (selectedId) {
    connectedNodeIds.add(selectedId)
    for (const f of normalizedFlows) {
      if (f.from === selectedId) connectedNodeIds.add(f.to)
      if (f.to === selectedId) connectedNodeIds.add(f.from)
    }
  }

  return (
    <div className={styles.box} style={{ '--level-color': levelColor || 'var(--accent)' }}>
      <div className={styles.headerRow}>
        <div>
          {title && <div className={styles.title}>🗺️ {title}</div>}
          {caption && <p className={styles.caption}>{caption}</p>}
        </div>
        {nodes.length > 0 && (
          <div className={styles.modeToggle} role="tablist" aria-label="Chế độ xem sơ đồ">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'svg'}
              className={styles.modeBtn}
              onClick={() => setViewMode('svg')}
            >
              🗺️ Sơ đồ SVG
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'list'}
              className={styles.modeBtn}
              onClick={() => setViewMode('list')}
            >
              📋 Danh sách
            </button>
          </div>
        )}
      </div>

      {nodes.length > 0 && viewMode === 'svg' ? (
        <>
          <div className={styles.svgViewport}>
            <svg
              className={styles.svgCanvas}
              viewBox={`0 0 ${layout.width} ${layout.height}`}
              style={{ minWidth: `${Math.min(layout.width, 760)}px` }}
              role="img"
              aria-label={title || 'Sơ đồ kiến trúc'}
            >
              <defs>
                <marker
                  id={`arrow-${markerId}`}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="7"
                  markerHeight="7"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" />
                </marker>
              </defs>

              {/* Layer swimlanes */}
              {layout.columns.map((col) => (
                <g key={col.key}>
                  <rect
                    x={col.x}
                    y={col.y}
                    width={col.w}
                    height={col.h}
                    rx={12}
                    className={styles.swimlane}
                  />
                  <text x={col.x + col.w / 2} y={col.y + 16} textAnchor="middle" className={styles.swimlaneLabel}>
                    {String(col.label).toUpperCase()}
                  </text>
                </g>
              ))}

              {/* Edges */}
              {layout.edges.map((edge) => {
                const isConnected =
                  !selectedId || edge.from === selectedId || edge.to === selectedId
                const isActive =
                  selectedId && (edge.from === selectedId || edge.to === selectedId)
                return (
                  <g
                    key={edge.id}
                    className={`${styles.edgeGroup} ${isActive ? styles.edgeActive : ''} ${
                      !isConnected ? styles.dimmed : ''
                    }`}
                  >
                    <path
                      d={edge.pathD}
                      fill="none"
                      strokeWidth={isActive ? 2.4 : 1.7}
                      markerEnd={`url(#arrow-${markerId})`}
                      className={styles.edgePath}
                    />
                    {edge.label && (
                      <g transform={`translate(${edge.labelX}, ${edge.labelY})`}>
                        <rect
                          x={-Math.min(72, edge.label.length * 3.4 + 10)}
                          y={-10}
                          width={Math.min(144, edge.label.length * 6.8 + 20)}
                          height={18}
                          rx={9}
                          className={styles.edgeLabelBg}
                        />
                        <text textAnchor="middle" y={3} className={styles.edgeLabelText}>
                          {edge.label.length > 22 ? `${edge.label.slice(0, 21)}…` : edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}

              {/* Nodes */}
              {nodes.map((n) => {
                const pos = layout.positions[n.id]
                if (!pos) return null
                const isSelected = selectedId === n.id
                const isDimmed = selectedId && !connectedNodeIds.has(n.id)
                const titleLines = wrapSvgText(n.label || n.id, 22, 2)
                const descLines = wrapSvgText(n.desc || '', 26, 2)

                return (
                  <g
                    key={n.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    className={`${styles.nodeGroup} ${isSelected ? styles.nodeSelected : ''} ${
                      isDimmed ? styles.dimmed : ''
                    }`}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    aria-label={`${n.label || n.id}: ${n.desc || ''}`}
                    onClick={() => setSelectedId((prev) => (prev === n.id ? null : n.id))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        setSelectedId((prev) => (prev === n.id ? null : n.id))
                      }
                    }}
                  >
                    <rect width={NODE_W} height={NODE_H} rx={10} className={styles.nodeRect} />
                    <rect width={NODE_W} height={4} rx={2} className={styles.nodeTopBar} />
                    <text x={12} y={22} className={styles.svgNodeTitle}>
                      {titleLines.map((line, li) => (
                        <tspan key={li} x={12} dy={li === 0 ? 0 : 14}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                    {descLines.length > 0 && (
                      <text x={12} y={titleLines.length > 1 ? 50 : 40} className={styles.svgNodeDesc}>
                        {descLines.map((line, li) => (
                          <tspan key={li} x={12} dy={li === 0 ? 0 : 12}>
                            {line}
                          </tspan>
                        ))}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>

          <div className={styles.inspector}>
            {selectedNode ? (
              <>
                <div className={styles.inspectorHead}>
                  <strong>{selectedNode.label}</strong>
                  {selectedNode.layer && <span className={styles.layer}>{selectedNode.layer}</span>}
                  <button
                    type="button"
                    className={styles.clearBtn}
                    onClick={() => setSelectedId(null)}
                  >
                    Bỏ chọn ✕
                  </button>
                </div>
                {selectedNode.desc && <p className={styles.inspectorDesc}>{selectedNode.desc}</p>}
                <div className={styles.inspectorFlows}>
                  {normalizedFlows
                    .filter((f) => f.from === selectedNode.id || f.to === selectedNode.id)
                    .map((f, idx) => (
                      <span key={idx} className={styles.inspectorFlowChip}>
                        {labelMap[f.from] || f.from} → {f.label ? `[${f.label}] → ` : ''}
                        {labelMap[f.to] || f.to}
                      </span>
                    ))}
                </div>
              </>
            ) : (
              <span className={styles.inspectorHint}>
                💡 Bấm vào từng khối (node) trên sơ đồ để làm nổi bật luồng dữ liệu liên quan.
              </span>
            )}
          </div>
        </>
      ) : nodes.length > 0 ? (
        <>
          <div className={styles.nodes}>
            {nodes.map((n) => (
              <div key={n.id} className={styles.node}>
                {n.layer && <span className={styles.layer}>{n.layer}</span>}
                <div className={styles.nodeLabel}>{n.label}</div>
                {n.desc && <div className={styles.nodeDesc}>{n.desc}</div>}
              </div>
            ))}
          </div>
          {normalizedFlows.length > 0 && (
            <div className={styles.flows}>
              <div className={styles.flowsTitle}>Luồng dữ liệu / quyết định:</div>
              <div className={styles.flowList}>
                {normalizedFlows.map((f, i) => (
                  <div key={i} className={styles.flowItem}>
                    <span className={styles.flowNode}>{labelMap[f.from] || f.from}</span>
                    <span className={styles.flowArrow}>→ {f.label ? `(${f.label}) ` : ''}→</span>
                    <span className={styles.flowNode}>{labelMap[f.to] || f.to}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : rawMermaid ? (
        <pre className={styles.rawPre}>{rawMermaid}</pre>
      ) : null}
    </div>
  )
}
