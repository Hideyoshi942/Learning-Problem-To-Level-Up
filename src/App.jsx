import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useParams } from 'react-router-dom'
import Layout from './components/Layout/Layout'
import Home from './pages/Home'

const LearnCatalogPage = lazy(() => import('./pages/LearnCatalogPage'))
const TrackPage = lazy(() => import('./pages/TrackPage'))
const TopicPage = lazy(() => import('./pages/TopicPage'))
const ReviewHubPage = lazy(() => import('./pages/ReviewHubPage'))
const PracticeLabPage = lazy(() => import('./pages/PracticeLabPage'))
const InterviewArenaPage = lazy(() => import('./pages/InterviewArenaPage'))
const RoadmapPage = lazy(() => import('./pages/RoadmapPage'))
const NotebookPage = lazy(() => import('./pages/NotebookPage'))

function PageFallback() {
  return (
    <div style={{ padding: 32, color: 'var(--text-secondary)' }}>
      ⏳ Đang tải trang...
    </div>
  )
}

function LegacyTopicRedirect() {
  const { topicSlug } = useParams()
  return <Navigate to={`/track/backend/topic/${topicSlug}`} replace />
}

export default function App() {
  return (
    <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="learn" element={<LearnCatalogPage />} />
          <Route path="track/:trackId" element={<TrackPage />} />
          <Route path="track/:trackId/topic/:topicSlug" element={<TopicPage />} />
          <Route path="review" element={<ReviewHubPage />} />
          <Route path="practice" element={<PracticeLabPage />} />
          <Route path="interview" element={<InterviewArenaPage />} />
          <Route path="roadmap" element={<RoadmapPage />} />
          <Route path="notes" element={<NotebookPage />} />

          {/* Legacy URL redirects */}
          <Route path="level/:levelId" element={<Navigate to="/track/backend" replace />} />
          <Route path="level/:levelId/topic/:topicSlug" element={<LegacyTopicRedirect />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </Suspense>
  )
}
