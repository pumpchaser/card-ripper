import { Route, Routes, useParams } from 'react-router-dom'

import { ProtectedRoute } from '@/components/ProtectedRoute'
import { CollectionPage } from '@/pages/CollectionPage'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { OpenPackPage } from '@/pages/OpenPackPage'
import { RegisterPage } from '@/pages/RegisterPage'

function OpenPackRoute() {
  const { setId } = useParams<{ setId: string }>()
  return <OpenPackPage setId={Number(setId)} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <HomePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/open/:setId"
        element={
          <ProtectedRoute>
            <OpenPackRoute />
          </ProtectedRoute>
        }
      />
      <Route
        path="/collection"
        element={
          <ProtectedRoute>
            <CollectionPage />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}
