import { useNavigate, useParams } from 'react-router-dom'
import { useState } from 'react'
import { useCampaigns } from '../hooks/useCampaigns'
import '../styles/CampaignDetail.css'

type Section = 'overview' | 'chapters'

interface SectionItem {
  id: Section
  label: string
  icon: string
}

const sections: SectionItem[] = [
  { id: 'overview', label: 'Overview', icon: '📖' },
  { id: 'chapters', label: 'Chapters', icon: '📚' },
]

function CampaignDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { campaigns, editCampaign, addChapter, updateChapter, deleteChapter, addEncounter, deleteEncounter } = useCampaigns()
  const [activeSection, setActiveSection] = useState<Section>('overview')
  const [isEditing, setIsEditing] = useState(false)
  const [editData, setEditData] = useState({ setting: '', description: '' })
  const [isSaving, setIsSaving] = useState(false)

  // Chapter management state
  const [addingChapter, setAddingChapter] = useState(false)
  const [newChapterData, setNewChapterData] = useState({ title: '', description: '', map: '' as string | undefined })
  const [editingChapterId, setEditingChapterId] = useState<string | null>(null)
  const [editChapterData, setEditChapterData] = useState({ title: '', description: '', map: '' as string | undefined })
  
  // Encounter management state
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null)
  const [addingEncounterId, setAddingEncounterId] = useState<string | null>(null)
  const [newEncounterData, setNewEncounterData] = useState({ title: '', description: '' })

  const campaign = campaigns.find((c) => c.id === id)

  if (!campaign) {
    return (
      <div className="campaign-detail-container">
        <div className="not-found">
          <h2>Campaign Not Found</h2>
          <button onClick={() => navigate('/campaigns')}>Back to Campaigns</button>
        </div>
      </div>
    )
  }

  const handleEditStart = () => {
    setEditData({
      setting: campaign.setting || '',
      description: campaign.description || '',
    })
    setIsEditing(true)
  }

  const handleEditCancel = () => {
    setIsEditing(false)
    setEditData({ setting: '', description: '' })
  }

  const handleEditSave = async () => {
    setIsSaving(true)
    try {
      await editCampaign({
        ...campaign,
        setting: editData.setting,
        description: editData.description,
      })
      setIsEditing(false)
    } catch (error) {
      console.error('Failed to save changes:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const handleAddChapter = async () => {
    if (!newChapterData.title.trim()) return
    try {
      await addChapter(
        campaign.id,
        newChapterData.title,
        newChapterData.description,
        newChapterData.map || undefined
      )
      setNewChapterData({ title: '', description: '', map: '' })
      setAddingChapter(false)
    } catch (error) {
      console.error('Failed to add chapter:', error)
    }
  }

  const handleEditChapterStart = (chapter: any) => {
    setEditChapterData({
      title: chapter.title,
      description: chapter.description,
      map: chapter.map || '',
    })
    setEditingChapterId(chapter.id)
  }

  const handleEditChapterCancel = () => {
    setEditingChapterId(null)
    setEditChapterData({ title: '', description: '', map: '' })
  }

  const handleEditChapterSave = async (chapterId: string) => {
    if (!editChapterData.title.trim()) return
    try {
      const chapter = campaign.chapters.find((ch) => ch.id === chapterId)
      if (!chapter) return

      await updateChapter(campaign.id, {
        ...chapter,
        title: editChapterData.title,
        description: editChapterData.description,
        map: editChapterData.map || undefined,
      })
      setEditingChapterId(null)
      setEditChapterData({ title: '', description: '', map: '' })
    } catch (error) {
      console.error('Failed to update chapter:', error)
    }
  }

  const handleEditChapterMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result
        if (typeof result === 'string') {
          setEditChapterData({ ...editChapterData, map: result })
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDeleteChapter = async (chapterId: string) => {
    if (!window.confirm('Delete this chapter?')) return
    try {
      await deleteChapter(campaign.id, chapterId)
    } catch (error) {
      console.error('Failed to delete chapter:', error)
    }
  }

  const handleAddEncounter = async (chapterId: string) => {
    if (!newEncounterData.title.trim()) return
    try {
      await addEncounter(
        campaign.id,
        chapterId,
        newEncounterData.title,
        newEncounterData.description
      )
      setNewEncounterData({ title: '', description: '' })
      setAddingEncounterId(null)
    } catch (error) {
      console.error('Failed to add encounter:', error)
    }
  }

  const handleMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result
        if (typeof result === 'string') {
          setNewChapterData({ ...newChapterData, map: result })
        }
      }
      reader.readAsDataURL(file)
    }
  }

  const handleDeleteEncounter = async (chapterId: string, encounterId: string) => {
    if (!window.confirm('Delete this encounter?')) return
    try {
      await deleteEncounter(campaign.id, chapterId, encounterId)
    } catch (error) {
      console.error('Failed to delete encounter:', error)
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="content-section">
            <div className="section-header">
              <h2>{campaign.name}</h2>
              <button 
                className="edit-btn"
                onClick={isEditing ? handleEditCancel : handleEditStart}
                disabled={isSaving}
              >
                {isEditing ? '✕' : '✏️'}
              </button>
            </div>

            {isEditing ? (
              <div className="edit-form">
                <div className="form-group">
                  <label>Setting/World</label>
                  <input
                    type="text"
                    value={editData.setting}
                    onChange={(e) =>
                      setEditData({ ...editData, setting: e.target.value })
                    }
                    placeholder="e.g., Forgotten Realms"
                    disabled={isSaving}
                  />
                </div>

                <div className="form-group">
                  <label>Description</label>
                  <textarea
                    value={editData.description}
                    onChange={(e) =>
                      setEditData({ ...editData, description: e.target.value })
                    }
                    placeholder="Campaign story and details..."
                    rows={5}
                    disabled={isSaving}
                  />
                </div>

                <div className="edit-actions">
                  <button 
                    className="save-btn"
                    onClick={handleEditSave}
                    disabled={isSaving}
                  >
                    {isSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </div>
            ) : (
              <>
                {campaign.setting && (
                  <p><strong>Setting:</strong> {campaign.setting}</p>
                )}
                {campaign.description && <p>{campaign.description}</p>}
              </>
            )}

            <p className="meta">Created {new Date(campaign.createdAt).toLocaleDateString()}</p>
          </div>
        )
      case 'chapters':
        return (
          <div className="content-section">
            <div className="section-header">
              <h2>Chapters</h2>
              {!addingChapter && (
                <button 
                  className="add-btn"
                  onClick={() => setAddingChapter(true)}
                >
                  + Add Chapter
                </button>
              )}
            </div>

            {addingChapter && (
              <div className="form-section">
                <div className="form-group">
                  <label>Chapter Title</label>
                  <input
                    type="text"
                    value={newChapterData.title}
                    onChange={(e) =>
                      setNewChapterData({ ...newChapterData, title: e.target.value })
                    }
                    placeholder="e.g., The Lost Dungeon"
                  />
                </div>
                <div className="form-group">
                  <label>Chapter Description</label>
                  <textarea
                    value={newChapterData.description}
                    onChange={(e) =>
                      setNewChapterData({ ...newChapterData, description: e.target.value })
                    }
                    placeholder="Campaign chapter story and purpose..."
                    rows={3}
                  />
                </div>
                <div className="form-group">
                  <label>Chapter Map (Upload Image)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleMapUpload}
                  />
                  {newChapterData.map && (
                    <div className="map-preview">
                      <img src={newChapterData.map} alt="Map preview" />
                      <button
                        type="button"
                        className="remove-map-btn"
                        onClick={() => setNewChapterData({ ...newChapterData, map: '' })}
                      >
                        Remove Map
                      </button>
                    </div>
                  )}
                </div>
                <div className="form-actions">
                  <button 
                    className="save-btn"
                    onClick={handleAddChapter}
                  >
                    Create Chapter
                  </button>
                  <button 
                    className="cancel-btn"
                    onClick={() => {
                      setAddingChapter(false)
                      setNewChapterData({ title: '', description: '', map: '' })
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {(!campaign.chapters || campaign.chapters.length === 0) && !addingChapter ? (
              <p className="empty-section">No chapters added yet</p>
            ) : (
              <div className="chapters-list">
                {(campaign.chapters || []).map((chapter) => (
                  <div key={chapter.id} className="chapter-item" id={`chapter-${chapter.id}`}>
                    <div className="chapter-header">
                      <h3 onClick={() => 
                        setExpandedChapterId(expandedChapterId === chapter.id ? null : chapter.id)
                      }>
                        {chapter.title}
                      </h3>
                      <div className="chapter-actions">
                        <button 
                          className="edit-btn-small"
                          onClick={() => handleEditChapterStart(chapter)}
                          title="Edit chapter"
                        >
                          ✏️
                        </button>
                        <button 
                          className="delete-btn"
                          onClick={() => handleDeleteChapter(chapter.id)}
                          title="Delete chapter"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    {editingChapterId === chapter.id ? (
                      <div className="chapter-edit-form">
                        <div className="form-group">
                          <label>Chapter Title</label>
                          <input
                            type="text"
                            value={editChapterData.title}
                            onChange={(e) =>
                              setEditChapterData({ ...editChapterData, title: e.target.value })
                            }
                            placeholder="Chapter title..."
                          />
                        </div>
                        <div className="form-group">
                          <label>Chapter Description</label>
                          <textarea
                            value={editChapterData.description}
                            onChange={(e) =>
                              setEditChapterData({ ...editChapterData, description: e.target.value })
                            }
                            placeholder="Chapter description..."
                            rows={3}
                          />
                        </div>
                        <div className="form-group">
                          <label>Chapter Map (Upload Image)</label>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleEditChapterMapUpload}
                          />
                          {editChapterData.map && (
                            <div className="map-preview">
                              <img src={editChapterData.map} alt="Map preview" />
                              <button
                                type="button"
                                className="remove-map-btn"
                                onClick={() => setEditChapterData({ ...editChapterData, map: '' })}
                              >
                                Remove Map
                              </button>
                            </div>
                          )}
                        </div>
                        <div className="form-actions">
                          <button 
                            className="save-btn"
                            onClick={() => handleEditChapterSave(chapter.id)}
                          >
                            Save
                          </button>
                          <button 
                            className="cancel-btn"
                            onClick={handleEditChapterCancel}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : expandedChapterId === chapter.id ? (
                      <div className="chapter-content">
                        {chapter.description && (
                          <p className="chapter-description">{chapter.description}</p>
                        )}
                        {chapter.map && (
                          <div className="chapter-map">
                            <img src={chapter.map} alt={chapter.title + ' map'} />
                          </div>
                        )}

                        <div className="encounters-section">
                          <div className="encounters-header">
                            <h4>Encounters (Rooms/Areas)</h4>
                            {addingEncounterId !== chapter.id && (
                              <button 
                                className="add-btn-small"
                                onClick={() => setAddingEncounterId(chapter.id)}
                              >
                                + Add Encounter
                              </button>
                            )}
                          </div>

                          {addingEncounterId === chapter.id && (
                            <div className="encounter-form">
                              <div className="form-group">
                                <label>Encounter Title</label>
                                <input
                                  type="text"
                                  value={newEncounterData.title}
                                  onChange={(e) =>
                                    setNewEncounterData({ ...newEncounterData, title: e.target.value })
                                  }
                                  placeholder="e.g., Main Chamber"
                                />
                              </div>
                              <div className="form-group">
                                <label>Description</label>
                                <textarea
                                  value={newEncounterData.description}
                                  onChange={(e) =>
                                    setNewEncounterData({ ...newEncounterData, description: e.target.value })
                                  }
                                  placeholder="Room description and details..."
                                  rows={2}
                                />
                              </div>
                              <div className="form-actions">
                                <button 
                                  className="save-btn"
                                  onClick={() => handleAddEncounter(chapter.id)}
                                >
                                  Add Encounter
                                </button>
                                <button 
                                  className="cancel-btn"
                                  onClick={() => {
                                    setAddingEncounterId(null)
                                    setNewEncounterData({ title: '', description: '' })
                                  }}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}

                          {chapter.encounters.length === 0 ? (
                            <p className="empty-encounters">No encounters in this chapter</p>
                          ) : (
                            <div className="encounters-list">
                              {chapter.encounters.map((encounter) => (
                                <div key={encounter.id} className="encounter-item">
                                  <div className="encounter-header">
                                    <h5>{encounter.title}</h5>
                                    <button 
                                      className="delete-btn-small"
                                      onClick={() => handleDeleteEncounter(chapter.id, encounter.id)}
                                      title="Delete encounter"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                  {encounter.description && (
                                    <p className="encounter-description">{encounter.description}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="campaign-detail-container">
      <div className="campaign-book">
        {/* Left page - Glossary */}

        <div className="book-left-page">
          <div className="page-content">
            <h3 className="glossary-title">Contents</h3>
            <nav className="glossary-nav">
              {sections.map((section) => (
                <div key={section.id}>
                  <button
                    className={`glossary-item ${activeSection === section.id ? 'active' : ''}`}
                    onClick={() => setActiveSection(section.id)}
                  >
                    <span className="section-icon">{section.icon}</span>
                    <span className="section-label">{section.label}</span>
                  </button>
                  {/* Removed chapters hierarchy list from sidebar */}
                </div>
              ))}
            </nav>
          </div>
          <button className="back-to-campaigns" onClick={() => navigate('/campaigns')}>
            ← Back
          </button>
        </div>

        {/* Right page - Content */}
        <div className="book-right-page">
          <div className="page-content">
            {renderContent()}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CampaignDetail
