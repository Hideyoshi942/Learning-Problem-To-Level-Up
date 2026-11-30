import { useRegisterSW } from 'virtual:pwa-register/react'
import styles from './PwaPrompt.module.css'

export default function PwaPrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <div className={styles.text}>
        {needRefresh
          ? '🚀 Đã có phiên bản nội dung mới!'
          : '✅ Ứng dụng đã sẵn sàng học 100% offline.'}
      </div>
      <div className={styles.actions}>
        {needRefresh && (
          <button
            type="button"
            className={styles.updateBtn}
            onClick={() => updateServiceWorker(true)}
          >
            Cập nhật ngay
          </button>
        )}
        <button
          type="button"
          className={styles.dismissBtn}
          onClick={() => {
            setOfflineReady(false)
            setNeedRefresh(false)
          }}
        >
          Đóng
        </button>
      </div>
    </div>
  )
}
