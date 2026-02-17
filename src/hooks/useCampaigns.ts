import { useState, useEffect, useCallback } from 'react'

export interface Encounter {
  id: string
  title: string
  description: string
  order: number
}

export interface Chapter {
  id: string
  title: string
  description: string
  map?: string
  encounters: Encounter[]
  order: number
}

export interface Campaign {
  id: string
  name: string
  description: string
  setting: string
  chapters: Chapter[]
  createdAt: number
}

const DB_NAME = 'DungeonDelverDB'
const STORE_NAME = 'campaigns'
const DB_VERSION = 1

let db: IDBDatabase | null = null

// Initialize IndexedDB
const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (db) {
      resolve(db)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => {
      db = request.result
      resolve(db)
    }

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
  })
}

// Get all campaigns
const getAllCampaigns = async (): Promise<Campaign[]> => {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.getAll()

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

// Add campaign
const addCampaign = async (campaign: Campaign): Promise<Campaign> => {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.add(campaign)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(campaign)
  })
}

// Delete campaign
const deleteCampaign = async (id: string): Promise<void> => {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.delete(id)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve()
  })
}

// Update campaign
const updateCampaign = async (campaign: Campaign): Promise<Campaign> => {
  const database = await initDB()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    const request = store.put(campaign)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(campaign)
  })
}

// Custom hook
export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Load campaigns on mount
  useEffect(() => {
    const loadCampaigns = async () => {
      try {
        setLoading(true)
        const data = await getAllCampaigns()
        setCampaigns(data)
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load campaigns')
      } finally {
        setLoading(false)
      }
    }

    loadCampaigns()
  }, [])

  // Create campaign
  const createCampaign = useCallback(
    async (name: string, description: string, setting: string) => {
      try {
        const newCampaign: Campaign = {
          id: Date.now().toString(),
          name,
          description,
          setting,
          chapters: [],
          createdAt: Date.now(),
        }

        await addCampaign(newCampaign)
        setCampaigns([newCampaign, ...campaigns])
        return newCampaign
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to create campaign'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Delete campaign
  const removeCampaign = useCallback(
    async (id: string) => {
      try {
        await deleteCampaign(id)
        setCampaigns(campaigns.filter((c) => c.id !== id))
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete campaign'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Update campaign
  const editCampaign = useCallback(
    async (updatedCampaign: Campaign) => {
      try {
        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === updatedCampaign.id ? updatedCampaign : c))
        )
        return updatedCampaign
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update campaign'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Add chapter to campaign
  const addChapter = useCallback(
    async (campaignId: string, title: string, description: string, map?: string) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')


        const chapters = campaign.chapters || [];
        const newChapter: Chapter = {
          id: Date.now().toString(),
          title,
          description,
          map,
          encounters: [],
          order: chapters.length,
        }

        const updatedCampaign = {
          ...campaign,
          chapters: [...chapters, newChapter],
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
        return newChapter
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to add chapter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Update chapter
  const updateChapter = useCallback(
    async (campaignId: string, updatedChapter: Chapter) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const updatedCampaign = {
          ...campaign,
          chapters: campaign.chapters.map((ch) =>
            ch.id === updatedChapter.id ? updatedChapter : ch
          ),
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
        return updatedChapter
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update chapter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Delete chapter
  const deleteChapter = useCallback(
    async (campaignId: string, chapterId: string) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const updatedCampaign = {
          ...campaign,
          chapters: campaign.chapters.filter((ch) => ch.id !== chapterId),
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete chapter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Add encounter to chapter
  const addEncounter = useCallback(
    async (
      campaignId: string,
      chapterId: string,
      title: string,
      description: string
    ) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const chapter = campaign.chapters.find((ch) => ch.id === chapterId)
        if (!chapter) throw new Error('Chapter not found')

        const newEncounter: Encounter = {
          id: Date.now().toString(),
          title,
          description,
          order: chapter.encounters.length,
        }

        const updatedChapter: Chapter = {
          ...chapter,
          encounters: [...chapter.encounters, newEncounter],
        }

        const updatedCampaign = {
          ...campaign,
          chapters: campaign.chapters.map((ch) =>
            ch.id === chapterId ? updatedChapter : ch
          ),
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
        return newEncounter
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to add encounter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Update encounter
  const updateEncounter = useCallback(
    async (
      campaignId: string,
      chapterId: string,
      updatedEncounter: Encounter
    ) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const chapter = campaign.chapters.find((ch) => ch.id === chapterId)
        if (!chapter) throw new Error('Chapter not found')

        const updatedChapter: Chapter = {
          ...chapter,
          encounters: chapter.encounters.map((enc) =>
            enc.id === updatedEncounter.id ? updatedEncounter : enc
          ),
        }

        const updatedCampaign = {
          ...campaign,
          chapters: campaign.chapters.map((ch) =>
            ch.id === chapterId ? updatedChapter : ch
          ),
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
        return updatedEncounter
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to update encounter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  // Delete encounter
  const deleteEncounter = useCallback(
    async (campaignId: string, chapterId: string, encounterId: string) => {
      try {
        const campaign = campaigns.find((c) => c.id === campaignId)
        if (!campaign) throw new Error('Campaign not found')

        const chapter = campaign.chapters.find((ch) => ch.id === chapterId)
        if (!chapter) throw new Error('Chapter not found')

        const updatedChapter: Chapter = {
          ...chapter,
          encounters: chapter.encounters.filter((enc) => enc.id !== encounterId),
        }

        const updatedCampaign = {
          ...campaign,
          chapters: campaign.chapters.map((ch) =>
            ch.id === chapterId ? updatedChapter : ch
          ),
        }

        await updateCampaign(updatedCampaign)
        setCampaigns(
          campaigns.map((c) => (c.id === campaignId ? updatedCampaign : c))
        )
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to delete encounter'
        setError(message)
        throw err
      }
    },
    [campaigns]
  )

  return {
    campaigns,
    loading,
    error,
    createCampaign,
    removeCampaign,
    editCampaign,
    addChapter,
    updateChapter,
    deleteChapter,
    addEncounter,
    updateEncounter,
    deleteEncounter,
  }
}
