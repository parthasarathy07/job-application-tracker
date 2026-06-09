import { MapPin, Calendar, Pencil, Trash2, Loader2 } from 'lucide-react'
import StatusDropdown from './StatusDropdown'
import styles from './JobCard.module.css'

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

export default function JobCard({ job, onEdit, onDelete, onStatusChange, updating }) {
  return (
    <div className={styles.card}>
      <div className={styles.body}>
        <div className={styles.top}>
          <span className={styles.company}>{job.company}</span>
          <StatusDropdown
            current={job.status || 'Applied'}
            onChange={(status) => onStatusChange(job.id, status)}
            disabled={updating}
          />
          {updating && <Loader2 size={14} className={styles.spinner} />}
        </div>

        {job.role && <div className={styles.role}>{job.role}</div>}

        <div className={styles.meta}>
          {job.location && (
            <span className={styles.metaItem}>
              <MapPin size={12} /> {job.location}
            </span>
          )}
          {job.appliedDate && (
            <span className={styles.metaItem}>
              <Calendar size={12} /> {formatDate(job.appliedDate)}
            </span>
          )}
        </div>

        {job.notes && <div className={styles.notes}>{job.notes}</div>}
      </div>

      <div className={styles.actions}>
        <button className={styles.editBtn} onClick={() => onEdit(job)} title="Edit">
          <Pencil size={14} />
        </button>
        <button className={styles.deleteBtn} onClick={() => onDelete(job.id)} title="Delete">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  )
}
