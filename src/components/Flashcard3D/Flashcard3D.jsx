import { useState } from 'react'
import { Link } from 'react-router-dom'
import styles from './Flashcard3D.module.css'

export default function Flashcard3D({
  card,
  flipped,
  onFlip,
  accentColor,
  trackLabel,
  sourceLabel,
  topicLink,
  deckDepth = 0,
  direction = 'next',
  swapSides = false,
  compact = false,
}) {
  const [copied, setCopied] = useState(false)

  if (!card) return null

  const handleCardClick = (e) => {
    if (e.target.closest('button, a, pre, code, [data-no-flip]')) return
    const sel = window.getSelection?.()
    if (sel && sel.toString().length > 0) return
    onFlip?.()
  }

  const handleCopyExample = async (e) => {
    e.stopPropagation()
    if (!card.example) return
    try {
      await navigator.clipboard.writeText(card.example)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard API unavailable
    }
  }

  const dirClass = direction === 'prev' ? styles.enterPrev : styles.enterNext

  return (
    <div
      className={`${styles.stage} ${dirClass} ${compact ? styles.compact : ''}`}
      style={{ '--card-accent': accentColor || 'var(--accent)' }}
    >
      {deckDepth >= 2 && <div className={styles.stackPlate2} aria-hidden="true" />}
      {deckDepth >= 1 && <div className={styles.stackPlate1} aria-hidden="true" />}

      <div className={styles.scene}>
        <article
          className={`${styles.cardInner} ${flipped ? styles.isFlipped : ''}`}
          onClick={handleCardClick}
        >
          {/* FRONT FACE */}
          <section
            className={`${styles.face} ${styles.faceFront}`}
            inert={flipped || undefined}
          >
            <header className={styles.faceHead}>
              <div className={styles.pillGroup}>
                {trackLabel && <span className={styles.pillAccent}>{trackLabel}</span>}
                {sourceLabel && <span className={styles.pill}>{sourceLabel}</span>}
                {card.levelTag && <span className={styles.pill}>{card.levelTag}</span>}
              </div>
              <div className={styles.headActions}>
                {topicLink && (
                  <Link
                    to={topicLink}
                    className={styles.topicLink}
                    onClick={(e) => e.stopPropagation()}
                  >
                    📖 Bài học →
                  </Link>
                )}
                <button
                  type="button"
                  className={styles.cornerFlipBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onFlip?.()
                  }}
                >
                  ↻ Lật
                </button>
              </div>
            </header>

            <div className={styles.frontBody}>
              {card.subtitle && <div className={styles.cardSubtitle}>{card.subtitle}</div>}
              {swapSides ? (
                <p className={styles.frontSwapText}>{card.back}</p>
              ) : (
                <h2 className={styles.frontText}>{card.front}</h2>
              )}
            </div>

            <footer className={styles.faceFoot}>
              <span>
                Nhấn thẻ hoặc <kbd className={styles.kbd}>Space</kbd> để lật xem đáp án
              </span>
            </footer>
          </section>

          {/* BACK FACE */}
          <section
            className={`${styles.face} ${styles.faceBack}`}
            inert={!flipped || undefined}
          >
            <header className={styles.faceHead}>
              <div className={styles.backHeadLeft}>
                <span className={styles.answerBadge}>
                  ✓ {swapSides ? 'Thuật ngữ' : 'Đáp án'}
                </span>
                {!swapSides && (
                  <span className={styles.frontRecall} title={card.front}>
                    {card.front}
                  </span>
                )}
              </div>
              <div className={styles.headActions}>
                <button
                  type="button"
                  className={styles.cornerFlipBtn}
                  onClick={(e) => {
                    e.stopPropagation()
                    onFlip?.()
                  }}
                >
                  ↻ Mặt trước
                </button>
              </div>
            </header>

            <div className={styles.backBody}>
              {swapSides ? (
                <h2 className={styles.backSwapTerm}>{card.front}</h2>
              ) : (
                <p className={styles.backText}>{card.back}</p>
              )}

              {card.tip && (
                <div className={styles.tip}>
                  <span>💡</span>
                  <span>{card.tip}</span>
                </div>
              )}

              {card.example && (
                <div className={styles.exampleBox} data-no-flip="true">
                  <div className={styles.exampleHead}>
                    <span>Ví dụ minh họa</span>
                    <button
                      type="button"
                      className={styles.copyBtn}
                      onClick={handleCopyExample}
                    >
                      {copied ? '✓ Đã chép' : '📋 Copy'}
                    </button>
                  </div>
                  <pre className={styles.examplePre}>
                    <code>{card.example}</code>
                  </pre>
                </div>
              )}
            </div>

            <footer className={styles.faceFoot}>
              <span>
                Nhấn thẻ hoặc <kbd className={styles.kbd}>Space</kbd> để lật lại mặt trước
              </span>
            </footer>
          </section>
        </article>
      </div>
    </div>
  )
}
