import { useNavigate } from 'react-router-dom'
import '../styles/NotFound.css'

function NotFound() {
  const navigate = useNavigate()

  return (
    <div className="not-found-container">
      <div className="not-found-content">
        <h1>404</h1>
        <p>This page does not exist...</p>
        <button onClick={() => navigate('/')} className="return-home-btn">
          Return to Home
        </button>
      </div>
    </div>
  )
}

export default NotFound
