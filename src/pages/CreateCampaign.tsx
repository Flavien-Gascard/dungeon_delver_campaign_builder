import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useCampaigns } from '../hooks/useCampaigns'
import '../styles/CreateCampaign.css'

function CreateCampaign() {
  const navigate = useNavigate()
  const { createCampaign } = useCampaigns()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    setting: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      if (!formData.name.trim()) {
        throw new Error('Campaign name is required')
      }

      await createCampaign(
        formData.name,
        formData.description,
        formData.setting
      )
      navigate('/campaigns')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create campaign')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="create-campaign-container">
      <div className="create-campaign-card">
        <header className="campaign-header">
          <button 
            className="back-button"
            onClick={() => navigate('/')}
            disabled={isLoading}
          >
            ← Back
          </button>
          <h1>Create New Campaign</h1>
        </header>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="campaign-form">
          <div className="form-group">
            <label htmlFor="name">Campaign Name *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g., Lost Mines of Phandalin"
              disabled={isLoading}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Tell the story of your campaign..."
              rows={4}
              disabled={isLoading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="setting">Setting/World</label>
            <input
              type="text"
              id="setting"
              name="setting"
              value={formData.setting}
              onChange={handleChange}
              placeholder="e.g., Forgotten Realms, Custom World"
              disabled={isLoading}
            />
          </div>

          <div className="form-actions">
            <button 
              type="button"
              className="form-button cancel"
              onClick={() => navigate('/')}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button 
              type="submit"
              className="form-button submit"
              disabled={isLoading}
            >
              {isLoading ? 'Creating...' : 'Create Campaign'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateCampaign
