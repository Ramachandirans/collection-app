import type { CollectionStatus, RecordState } from '../types/collection'

function StatusBadge({ status }: Readonly<{ status: CollectionStatus | RecordState | 'inactive' }>) {
  let label: string = status
  if (status === 'active') label = 'Active'
  if (status === 'reversed') label = 'Reversed'
  if (status === 'inactive') label = 'Inactive'
  return <span className={`status-badge status-${status.toLowerCase()}`}>{label}</span>
}

export default StatusBadge
