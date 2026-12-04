import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { TRACKS, TRACK_MAP, CATALOG, getTopicMeta, loadTopic } from '../data/registry'
import useLearningStore from '../store/useLearningStore'
import CodingChallenge from '../components/CodingChallenge/CodingChallenge'
import DebugExercise from '../components/DebugExercise/DebugExercise'
import DesignChallenge from '../components/DesignChallenge/DesignChallenge'
import CaseStudyLab from '../components/CaseStudyLab/CaseStudyLab'
import styles from './PracticeLabPage.module.css'

const TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'coding', label: '⚡ Coding / DSA' },
  { id: 'debug', label: '🐞 Debug Lab' },
  { id: 'design', label: '🏗️ System Design' },
  { id: 'case', label: '📋 Case Study' },
]

export default function PracticeLabPage() {
  const [searchParams] = useSearchParams()
  const initialTrack = searchParams.get('track') || 'all'
  const { isExerciseSolved, preferredCodeLang, setPreferredCodeLang } = useLearningStore()
  const [activeTab, setActiveTab] = useState('all')
  const [trackFilter, setTrackFilter] = useState(initialTrack)
  const [selectedItem, setSelectedItem] = useState(null)
  const [loadedTopic, setLoadedTopic] = useState(null)
  const [loading, setLoading] = useState(false)

  const items = CATALOG.practiceItems.filter((item) => {
    if (activeTab !== 'all' && item.type !== activeTab) return false
    if (trackFilter !== 'all' && item.trackId !== trackFilter) return false
    return true
  })

  const openWorkspace = async (item) => {
    setSelectedItem(item)
    setLoading(true)
    const topic = await loadTopic(item.trackId, item.slug)
    setLoadedTopic(topic)
    setLoading(false)
  }

  const selectedTopicMeta = selectedItem ? getTopicMeta(selectedItem.trackId, selectedItem.slug) : null

  return (
    <div className={`${styles.page} animate-fade-in`}>
      <div className={styles.header}>
        <div>
          <h1>💻 Phòng Thực Hành Toàn Diện</h1>
          <p>Luyện Coding/DSA &amp; Debug hệ thống bằng <strong>Java / Spring Boot</strong> hoặc JavaScript Auto-Grader, cùng System Design &amp; Case Study thực chiến.</p>
        </div>
        <div className={styles.langSwitch} role="tablist" aria-label="Ngôn ngữ thực hành mặc định">
          <button
            type="button"
            role="tab"
            aria-selected={preferredCodeLang === 'java'}
            className={styles.langSwitchBtn}
            onClick={() => setPreferredCodeLang('java')}
          >
            ☕ Java / Spring Boot
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={preferredCodeLang === 'javascript'}
            className={styles.langSwitchBtn}
            onClick={() => setPreferredCodeLang('javascript')}
          >
            ⚡ JavaScript
          </button>
        </div>
      </div>

      <div className={styles.controls}>
        <div className={styles.tablist} role="tablist" aria-label="Loại bài thực hành">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={styles.tab}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <select id="practice-track" name="practiceTrack" aria-label="Lọc bài thực hành theo mảng" className={styles.select} value={trackFilter} onChange={(e) => setTrackFilter(e.target.value)}>
          <option value="all">Tất cả {TRACKS.length} mảng ({CATALOG.totalPractice})</option>
          {TRACKS.map((t) => (
            <option key={t.id} value={t.id}>{t.emoji} {t.title}</option>
          ))}
        </select>
      </div>

      {selectedItem && (
        <div className={styles.workspace}>
          <div className={styles.wsHead}>
            <div>
              <span className={styles.wsBadge}>{selectedTopicMeta ? `${selectedTopicMeta.emoji} ${selectedTopicMeta.title}` : selectedItem.slug}</span>
              <h2>{selectedItem.title}</h2>
            </div>
            <div className={styles.wsActions}>
              <Link to={`/track/${selectedItem.trackId}/topic/${selectedItem.slug}`} className={styles.wsLink}>
                Mở bài học →
              </Link>
              <button type="button" className={styles.wsClose} onClick={() => setSelectedItem(null)}>✕ Đóng</button>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: 20, color: 'var(--text-secondary)' }}>⏳ Đang tải bài tập...</div>
          ) : loadedTopic ? (
            <div>
              {selectedItem.type === 'coding' && (
                <CodingChallenge
                  challenges={(loadedTopic.codingChallenges || []).filter((c) => c.id === selectedItem.itemId)}
                  trackId={selectedItem.trackId}
                  slug={selectedItem.slug}
                  levelColor={TRACK_MAP[selectedItem.trackId]?.color}
                />
              )}
              {selectedItem.type === 'debug' && (
                <DebugExercise
                  exercises={(loadedTopic.exercises || []).filter((e) => e.id === selectedItem.itemId)}
                  trackId={selectedItem.trackId}
                  slug={selectedItem.slug}
                  levelColor={TRACK_MAP[selectedItem.trackId]?.color}
                />
              )}
              {selectedItem.type === 'design' && loadedTopic.challenge && (
                <DesignChallenge
                  challenge={loadedTopic.challenge}
                  draftKey={`design:${selectedItem.trackId}:${selectedItem.slug}`}
                  levelColor={TRACK_MAP[selectedItem.trackId]?.color}
                />
              )}
              {selectedItem.type === 'case' && loadedTopic.caseStudy && (
                <CaseStudyLab
                  caseStudy={loadedTopic.caseStudy}
                  draftKey={`case:${selectedItem.trackId}:${selectedItem.slug}`}
                  levelColor={TRACK_MAP[selectedItem.trackId]?.color}
                />
              )}
            </div>
          ) : null}
        </div>
      )}

      <div className={styles.grid}>
        {items.map((item) => {
          const track = TRACK_MAP[item.trackId]
          const topicMeta = getTopicMeta(item.trackId, item.slug)
          const solved = isExerciseSolved(item.id)
          return (
            <div
              key={item.id}
              className={`${styles.card} ${solved ? styles.solved : ''}`}
              style={{ '--level-color': track?.color || 'var(--accent)' }}
            >
              <div className={styles.cardTop}>
                <span className={styles.typeTag}>{item.type.toUpperCase()}</span>
                {(item.type === 'coding' || item.type === 'debug') && (
                  <span className={styles.langTag}>☕ Java · JS</span>
                )}
                <span className={styles.trackTag}>{track?.shortTitle} · {item.levelTag}</span>
                {solved && <span className={styles.solvedMark}>✓</span>}
              </div>
              <h3 className={styles.cardTitle}>{item.title}</h3>
              <p className={styles.cardDesc}>{topicMeta ? `${topicMeta.emoji} ${topicMeta.title}${topicMeta.description ? ` — ${topicMeta.description}…` : ''}` : item.slug}</p>
              <button type="button" className={styles.startBtn} onClick={() => openWorkspace(item)}>
                ▶ Thực hành ngay
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}
