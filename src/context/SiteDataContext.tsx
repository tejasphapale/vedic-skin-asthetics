import { createContext, useContext, useEffect, useState, ReactNode } from 'react'
import { fetchSiteData } from '../services/api'
import type { SiteData } from '../types'
import { DUMMY_DATA } from '../data/dummy'

interface SiteDataContextValue {
  data: SiteData
  loading: boolean
  refresh: () => void
}

const SiteDataContext = createContext<SiteDataContextValue>({
  data: DUMMY_DATA,
  loading: true,
  refresh: () => {},
})

export function SiteDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<SiteData>(DUMMY_DATA)
  const [loading, setLoading] = useState(true)

  const load = () => {
    setLoading(true)
    fetchSiteData()
      .then(setData)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <SiteDataContext.Provider value={{ data, loading, refresh: load }}>
      {children}
    </SiteDataContext.Provider>
  )
}

export const useSiteData = () => useContext(SiteDataContext)
