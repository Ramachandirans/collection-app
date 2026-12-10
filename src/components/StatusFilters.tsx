import Button from './common/Button'
import type { CustomerStatusFilter } from '../types/collection'

const filters: CustomerStatusFilter[] = ['All', 'Pending', 'Partial', 'Paid']

interface StatusFiltersProps {
  value: CustomerStatusFilter
  onChange: (filter: CustomerStatusFilter) => void
}

function StatusFilters({ value, onChange }: StatusFiltersProps) {
  return (
    <div className="filter-pills" role="group" aria-label="Filter by customer payment status">
      {filters.map((filter) => (
        <Button
          key={filter}
          variant={value === filter ? 'secondary' : 'ghost'}
          size="sm"
          className="filter-pill"
          aria-pressed={value === filter}
          onClick={() => onChange(filter)}
        >
          {filter}
        </Button>
      ))}
    </div>
  )
}

export default StatusFilters
