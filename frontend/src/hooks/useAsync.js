import { useCallback, useEffect, useState } from 'react'

/**
 * Runs `load(signal)` whenever it changes, so wrap it in useCallback.
 * Previous data stays available while the next request is loading.
 */
export function useAsync(load) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    const settle = (outcome) => {
      if (!controller.signal.aborted) setResult({ load, version, ...outcome })
    }

    load(controller.signal).then(
      (data) => settle({ data }),
      (error) => settle({ error }),
    )

    return () => controller.abort()
  }, [load, version])

  const loading = result.load !== load || result.version !== version
  const reload = useCallback(() => setVersion((current) => current + 1), [])

  return { data: result.data, error: loading ? undefined : result.error, loading, reload }
}
