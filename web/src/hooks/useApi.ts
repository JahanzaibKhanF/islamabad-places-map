import { useCallback, useEffect, useState } from 'react'

export function useApi<T>(load: (signal: AbortSignal) => Promise<T>, initialData: T) {
  const [data, setData] = useState(initialData)
  const [error, setError] = useState<string>()
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()

    load(controller.signal)
      .then((result) => {
        setData(result)
        setError(undefined)
      })
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) setError(String(cause))
      })

    return () => controller.abort()
  }, [load, version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])

  return { data, error, reload }
}
