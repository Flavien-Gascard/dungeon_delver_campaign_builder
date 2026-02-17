import { useNavigate } from 'react-router-dom'
import { useCampaigns } from '../hooks/useCampaigns'
import '../styles/CampaignsList.css'

function CampaignsList() {
  const navigate = useNavigate()
  const { campaigns, loading, removeCampaign } = useCampaigns()

  const handleDeleteCampaign = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"?`)) {
      try {
        await removeCampaign(id)
      } catch (error) {
        console.error('Failed to delete campaign:', error)
      }
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="campaigns-container">
      <header className="campaigns-header">
        <button 
          className="back-button"
          onClick={() => navigate('/')}
        >
          ← Back to Home
        </button>
        <h1>Your Campaigns</h1>
      </header>

      <div className="campaigns-content">
        {loading ? (
          <div className="loading-state">
            <p>Loading campaigns...</p>
          </div>
        ) : campaigns.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📖</div>
            <h2>No Campaigns Found</h2>
            <p>You haven't created any campaigns yet. Start your adventure!</p>
            <button 
              className="create-campaign-btn"
              onClick={() => navigate('/create')}
            >
              Create Campaign
            </button>
          </div>
        ) : (
          <div className="campaigns-grid">
            {campaigns.map((campaign) => (
              <div key={campaign.id} className="campaign-card">
                <div className="campaign-card-content">
                  <h3 className="campaign-name">{campaign.name}</h3>
                  {campaign.setting && (
                    <p className="campaign-setting">⚔️ {campaign.setting}</p>
                  )}
                  {campaign.description && (
                    <p className="campaign-description">{campaign.description}</p>
                  )}
                  <p className="campaign-date">
                    Created {formatDate(campaign.createdAt)}
                  </p>
                </div>
                <div className="campaign-actions">
                  <button 
                    className="campaign-action-btn play"
                    onClick={() => navigate(`/campaign/${campaign.id}`)}
                  >
                    Open
                  </button>
                  <button 
                    className="campaign-action-btn delete"
                    onClick={() => handleDeleteCampaign(campaign.id, campaign.name)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default CampaignsList
