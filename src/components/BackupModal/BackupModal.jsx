import { useEffect, useRef, useState } from 'react'
import useLearningStore from '../../store/useLearningStore'
import {
  decodeBackupCode,
  encodeBackupCode,
  exportLearningData,
  parseAndValidateBackup,
} from '../../utils/backup'
import styles from './BackupModal.module.css'

export default function BackupModal({ open, onClose }) {
  const dialogRef = useRef(null)
  const confirmRef = useRef(null)
  const store = useLearningStore()
  const [importMode, setImportMode] = useState('merge')
  const [status, setStatus] = useState(null)
  const [syncCodeInput, setSyncCodeInput] = useState('')

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  // Fallback light-dismiss for browsers without closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined
    const outside = (e) => {
      const r = dialog.getBoundingClientRect()
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
    }
    let pressedOutside = false
    const onDown = (e) => { pressedOutside = outside(e) }
    const onUp = (e) => { if (pressedOutside && outside(e)) dialog.close() }
    dialog.addEventListener('pointerdown', onDown)
    dialog.addEventListener('pointerup', onUp)
    return () => {
      dialog.removeEventListener('pointerdown', onDown)
      dialog.removeEventListener('pointerup', onUp)
    }
  }, [])

  const handleClose = () => {
    if (dialogRef.current) dialogRef.current.returnValue = ''
    setStatus(null)
    onClose?.()
  }

  const handleExport = () => {
    const payload = exportLearningData(store)
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `levelup-academy-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatus({ ok: true, msg: 'Đã tải xuống file sao lưu JSON.' })
  }

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const res = parseAndValidateBackup(text)
    if (!res.ok) {
      setStatus({ ok: false, msg: res.error })
      return
    }
    store.importBackup(res.data, importMode)
    setStatus({
      ok: true,
      msg: importMode === 'merge'
        ? 'Đã gộp dữ liệu sao lưu vào tiến độ hiện tại.'
        : 'Đã khôi phục (ghi đè) toàn bộ dữ liệu từ file sao lưu.',
    })
    e.target.value = ''
  }

  const handleResetConfirm = (e) => {
    const dialog = confirmRef.current
    if (!dialog) return
    const val = dialog.returnValue
    dialog.returnValue = ''
    if (val === 'confirm') {
      store.resetAllProgress()
      setStatus({ ok: true, msg: 'Đã xoá toàn bộ tiến độ học tập.' })
    }
    e.preventDefault?.()
  }

  const handleCopySyncCode = async () => {
    const code = encodeBackupCode(store)
    try {
      await navigator.clipboard.writeText(code)
      setStatus({ ok: true, msg: 'Đã copy Mã Đồng Bộ! Dán vào thiết bị khác để đồng bộ trong 5 giây.' })
    } catch {
      setSyncCodeInput(code)
      setStatus({ ok: true, msg: 'Đã tạo Mã Đồng Bộ trong ô bên dưới — hãy chọn tất cả và copy.' })
    }
  }

  const handleImportSyncCode = () => {
    const res = decodeBackupCode(syncCodeInput)
    if (!res.ok) {
      setStatus({ ok: false, msg: res.error })
      return
    }
    store.importBackup(res.data, importMode)
    setSyncCodeInput('')
    setStatus({
      ok: true,
      msg: importMode === 'merge'
        ? 'Đã gộp dữ liệu từ Mã Đồng Bộ vào tiến độ hiện tại.'
        : 'Đã khôi phục (ghi đè) toàn bộ dữ liệu từ Mã Đồng Bộ.',
    })
  }

  return (
    <>
      <dialog
        ref={dialogRef}
        closedby="any"
        aria-labelledby="backup-modal-title"
        className={styles.dialog}
        onClose={handleClose}
      >
        <div className={styles.box}>
          <div className={styles.header}>
            <h1 id="backup-modal-title" className={styles.title}>💾 Sao lưu & Khôi phục</h1>
            <form method="dialog">
              <button className={styles.closeBtn} value="close" aria-label="Đóng">✕</button>
            </form>
          </div>

          <p className={styles.desc}>
            Toàn bộ tiến độ học, thẻ SRS, bài tập đã giải và lịch sử phỏng vấn được lưu cục bộ trên trình duyệt.
            Hãy xuất file JSON để đồng bộ sang máy khác hoặc dự phòng.
          </p>

          <div className={styles.stats}>
            <span>✅ {store.completedTopics.length} bài học</span>
            <span>💻 {store.solvedExercises.length} bài tập</span>
            <span>🧠 {Object.keys(store.srsCards).length} thẻ SRS</span>
            <span>🎤 {store.interviewHistory.length} buổi mock</span>
            <span>📝 {Object.keys(store.topicNotes || {}).length} ghi chú</span>
            <span>✏️ {(store.customFlashcards || []).length} thẻ tự tạo</span>
          </div>

          <div className={styles.section}>
            <h3>⚡ Đồng bộ nhanh qua Mã (Sync Code)</h3>
            <p className={styles.syncHint}>
              Copy mã 1 chạm trên máy tính rồi dán sang điện thoại (hoặc ngược lại) để đồng bộ ngay không cần tải file.
            </p>
            <div className={styles.syncActions}>
              <button type="button" className={styles.primaryBtn} onClick={handleCopySyncCode}>
                📋 Copy Mã Đồng Bộ
              </button>
            </div>
            <textarea
              id="backup-sync-code"
              name="syncCode"
              className={styles.syncTextarea}
              rows={2}
              placeholder="Dán mã LUP2:... vào đây rồi bấm Nhập"
              value={syncCodeInput}
              onChange={(e) => setSyncCodeInput(e.target.value)}
            />
            <button
              type="button"
              className={styles.secondaryBtn}
              disabled={!syncCodeInput.trim()}
              onClick={handleImportSyncCode}
            >
              🔄 Nhập từ Mã Đồng Bộ
            </button>
          </div>

          <div className={styles.section}>
            <h3>1. Xuất dữ liệu (Export JSON)</h3>
            <button type="button" className={styles.primaryBtn} onClick={handleExport}>
              ⬇ Tải xuống file sao lưu
            </button>
          </div>

          <div className={styles.section}>
            <h3>2. Nhập dữ liệu (Import JSON)</h3>
            <div className={styles.modeRow}>
              <label>
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'merge'}
                  onChange={() => setImportMode('merge')}
                />
                Gộp thông minh (Merge)
              </label>
              <label>
                <input
                  type="radio"
                  name="importMode"
                  checked={importMode === 'replace'}
                  onChange={() => setImportMode('replace')}
                />
                Ghi đè toàn bộ (Replace)
              </label>
            </div>
            <input id="backup-import-file" name="backupFile" type="file" accept="application/json,.json" onChange={handleFileChange} className={styles.fileInput} />
          </div>

          {status && (
            <div className={`${styles.status} ${status.ok ? styles.ok : styles.err}`}>
              {status.msg}
            </div>
          )}

          <div className={styles.dangerZone}>
            <button
              type="button"
              className={styles.dangerBtn}
              onClick={() => confirmRef.current?.showModal()}
            >
              🗑️ Đặt lại toàn bộ tiến độ
            </button>
          </div>
        </div>
      </dialog>

      <dialog
        ref={confirmRef}
        aria-labelledby="reset-confirm-title"
        className={styles.confirmDialog}
        onClose={handleResetConfirm}
      >
        <div className={styles.box}>
          <h1 id="reset-confirm-title" className={styles.title}>Xác nhận đặt lại tiến độ?</h1>
          <p className={styles.desc}>
            Hành động này sẽ xoá toàn bộ bài học đã đánh dấu, lịch ôn tập SRS và ghi chú phỏng vấn trên trình duyệt này.
          </p>
          <form method="dialog" className={styles.confirmActions}>
            <button value="cancel" autoFocus className={styles.cancelBtn}>Huỷ bỏ</button>
            <button value="confirm" className={styles.dangerBtn}>Xoá toàn bộ</button>
          </form>
        </div>
      </dialog>
    </>
  )
}
