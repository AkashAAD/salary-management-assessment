import { useSearchParams } from 'react-router'

const DEFAULT_SORT = { sort: 'full_name', direction: 'asc' }

/** Keeps search, filters, sorting and page in the URL so views can be shared. */
export function useListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const params = { ...DEFAULT_SORT, page: '1', ...Object.fromEntries(searchParams) }

  /** Any change other than paging returns to the first page. */
  function update(changes) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)

      next.delete('page')
      Object.entries(changes).forEach(([key, value]) => {
        if (value) next.set(key, value)
        else next.delete(key)
      })

      return next
    })
  }

  return { params, query: searchParams.toString(), update }
}
