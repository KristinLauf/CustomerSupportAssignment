import { useState, useEffect, useRef } from 'react'
import { fetchTeammates } from '../services/api.js'

let cachedTeammates = null

export default function useTeammates() {
  const [teammates, setTeammates] = useState(cachedTeammates || [])
  const [loading, setLoading] = useState(!cachedTeammates)
  const fetchedRef = useRef(false)

  useEffect(() => {
    if (cachedTeammates || fetchedRef.current) return
    fetchedRef.current = true

    setLoading(true)
    fetchTeammates().then(res => {
      cachedTeammates = res.teammates
      setTeammates(res.teammates)
      setLoading(false)
    })
  }, [])

  return { teammates, loading }
}
