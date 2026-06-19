import { useState, useCallback, useRef, useEffect } from 'react'
import { rollbackDelete } from '../services/api.js'

export default function useRollback() {
  const [rollbackToken, setRollbackToken] = useState(null)
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isRollingBack, setIsRollingBack] = useState(false)
  const timerRef = useRef(null)
  const expiryRef = useRef(null)

  function startCountdown(token, expiresAt) {
    setRollbackToken(token)
    expiryRef.current = new Date(expiresAt).getTime()

    function tick() {
      const remaining = Math.max(0, Math.ceil((expiryRef.current - Date.now()) / 1000))
      setTimeRemaining(remaining)
      if (remaining <= 0) {
        clearInterval(timerRef.current)
        setRollbackToken(null)
      }
    }

    tick()
    timerRef.current = setInterval(tick, 1000)
  }

  useEffect(() => {
    return () => clearInterval(timerRef.current)
  }, [])

  const performRollback = useCallback(async () => {
    if (!rollbackToken) return null
    setIsRollingBack(true)
    try {
      const result = await rollbackDelete(rollbackToken)
      clearInterval(timerRef.current)
      setRollbackToken(null)
      setTimeRemaining(0)
      return result
    } finally {
      setIsRollingBack(false)
    }
  }, [rollbackToken])

  const dismiss = useCallback(() => {
    clearInterval(timerRef.current)
    setRollbackToken(null)
    setTimeRemaining(0)
  }, [])

  return {
    rollbackToken,
    timeRemaining,
    isRollingBack,
    startCountdown,
    performRollback,
    dismiss,
  }
}
