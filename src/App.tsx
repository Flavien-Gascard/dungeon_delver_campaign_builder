import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import CreateCampaign from './pages/CreateCampaign'
import CampaignsList from './pages/CampaignsList'
import CampaignDetail from './pages/CampaignDetail'
import NotFound from './pages/NotFound'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/create" element={<CreateCampaign />} />
      <Route path="/campaigns" element={<CampaignsList />} />
      <Route path="/campaign/:id" element={<CampaignDetail />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default App
