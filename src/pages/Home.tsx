import { useNavigate } from 'react-router-dom'
import '../styles/Home.css'

function Home() {
  const navigate = useNavigate()

  return (
    <div className="app-container">
      <div className="book">
        <div className="book-cover">
          <div className="book-spine"></div>
          <div className="book-front">
            <div className="book-content">
              <h1 className="book-title">Dungeon Delver</h1>
              <p className="book-subtitle">Campaign Builder</p>
              <p className="book-divider">─────────────────</p>
              <div className="button-group">
                <button 
                  className="book-button primary"
                  onClick={() => navigate('/campaigns')}
                >
                  Pick a Campaign
                </button>
                <button 
                  className="book-button secondary"
                  onClick={() => navigate('/create')}
                >
                  Create Campaign
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home
