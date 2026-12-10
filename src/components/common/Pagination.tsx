import Button from './Button'

export const ITEMS_PER_PAGE = 20

interface PaginationProps {
  totalItems: number
  page: number
  onPageChange: (page: number) => void
  label: string
}

function Pagination({ totalItems, page, onPageChange, label }: Readonly<PaginationProps>) {
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const start = Math.max(1, Math.min(page - 2, totalPages - 4))
  const end = Math.min(totalPages, start + 4)

  return (
    <nav className="pagination" aria-label={`${label} pages`}>
      <span className="pagination-summary">
        {totalItems === 0
          ? 'No items'
          : `${(page - 1) * ITEMS_PER_PAGE + 1}–${Math.min(page * ITEMS_PER_PAGE, totalItems)} of ${totalItems}`}
      </span>
      <div className="pagination-controls">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </Button>
        {Array.from({ length: end - start + 1 }, (_, index) => start + index).map((pageNumber) => (
          <Button
            key={pageNumber}
            variant={pageNumber === page ? 'secondary' : 'ghost'}
            size="sm"
            aria-current={pageNumber === page ? 'page' : undefined}
            aria-label={`Page ${pageNumber}`}
            onClick={() => onPageChange(pageNumber)}
          >
            {pageNumber}
          </Button>
        ))}
        <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          Next
        </Button>
      </div>
    </nav>
  )
}

export default Pagination
