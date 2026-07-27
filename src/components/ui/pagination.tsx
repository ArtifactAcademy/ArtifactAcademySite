import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from './button'

export function Pagination({
  onPageChange,
  page,
  pageSize,
  total,
}: {
  onPageChange: (page: number) => void
  page: number
  pageSize: number
  total: number
}) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-3 py-3">
      <p className="text-xs text-muted">
        Page <span className="font-semibold text-foreground">{page}</span> of {pageCount} · {total} results
      </p>
      <div className="flex gap-2">
        <Button aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)} size="sm" variant="ghost">
          <ChevronLeft aria-hidden="true" className="size-4" /> Previous
        </Button>
        <Button aria-label="Next page" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} size="sm" variant="ghost">
          Next <ChevronRight aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </nav>
  )
}
