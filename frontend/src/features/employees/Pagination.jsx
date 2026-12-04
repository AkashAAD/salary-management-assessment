import { Button } from '@/components/ui/button'
import { formatNumber } from '@/lib/format'

export function Pagination({ meta, onPageChange }) {
  const { page, total, total_pages: totalPages } = meta

  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <p className="text-muted-foreground">
        {formatNumber(total)} employees · page {page} of {Math.max(totalPages, 1)}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}
