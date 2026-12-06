import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../Sidebar/Sidebar'
import Topbar from './Topbar'
import SearchModal from '../SearchModal/SearchModal'
import BackupModal from '../BackupModal/BackupModal'
import PwaPrompt from '../PwaPrompt/PwaPrompt'
import useLearningStore from '../../store/useLearningStore'
import styles from './Layout.module.css'

export default function Layout() {
  const { theme, fontScale } = useLearningStore()
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth > 900 : true
  )
  const [searchOpen, setSearchOpen] = useState(false)
  const [backupOpen, setBackupOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    document.documentElement.dataset.theme = theme || 'dark'
    document.documentElement.dataset.font = fontScale || 'md'
    const themeColor = theme === 'light' ? '#ffffff' : '#0d0f1a'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', themeColor)
  }, [theme, fontScale])

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mq = window.matchMedia('(max-width: 900px)')
    const onChange = (e) => {
      if (e.matches) setSidebarOpen(false)
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined' || !sidebarOpen) return undefined
    const isMobile = window.innerWidth <= 900
    if (!isMobile) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e) => {
      if (e.key === 'Escape') setSidebarOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [sidebarOpen])

  // Global Ctrl+K / Cmd+K shortcut for Search
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // Close mobile drawer on route change
  const closeOnMobile = () => {
    if (typeof window !== 'undefined' && window.innerWidth <= 900) {
      setSidebarOpen(false)
    }
  }

  return (
    <div className={styles.root}>
      <Sidebar
        isOpen={sidebarOpen}
        onNavigate={closeOnMobile}
        onClose={() => setSidebarOpen(false)}
        onOpenBackup={() => setBackupOpen(true)}
      />
      {sidebarOpen && (
        <div
          className={styles.mobileBackdrop}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}
      <div className={`${styles.main} ${!sidebarOpen ? styles.full : ''}`}>
        <Topbar
          key={location.pathname}
          sidebarOpen={sidebarOpen}
          onMenuClick={() => setSidebarOpen((v) => !v)}
          onOpenSearch={() => setSearchOpen(true)}
        />
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <BackupModal open={backupOpen} onClose={() => setBackupOpen(false)} />
      <PwaPrompt />
    </div>
  )
}
