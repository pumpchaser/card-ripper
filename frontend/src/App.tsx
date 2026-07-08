import { Route, Routes, useParams } from 'react-router-dom'

import { CollectionPage } from '@/pages/CollectionPage'
import { HomePage } from '@/pages/HomePage'
import { OpenPackPage } from '@/pages/OpenPackPage'

function OpenPackRoute() {
  const { setId } = useParams<{ setId: string }>()
  return <OpenPackPage setId={Number(setId)} />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/open/:setId" element={<OpenPackRoute />} />
      <Route path="/collection" element={<CollectionPage />} />
    </Routes>
  )
}
