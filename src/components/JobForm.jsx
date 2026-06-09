import { useState, useEffect } from 'react'
import { X, Loader2 } from 'lucide-react'
import { STATUS_KEYS } from './StatusDropdown'
import styles from './JobForm.module.css'

const empty = {
  company: '', role: '', location: '',
  status: 'Applied',
  appliedDate: new Date().toISOString().split('T')[0],
  notes: '',
}

export default function JobForm({ job, onSave, onClose, saving }) {
  const [form, setForm] = useState(empty)

  useEffect(() => {
    setForm(job ? { ...empty, ...job } : empty)
  }, [job])

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.company.trim()) return
    onSave(form)
  }

  return (
    <div className={styles.overlay} onClick={(e) => e.target === e.currentTarget && !saving && onClose()}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <h2 className={styles.title}>{job ? 'Edit Application' : 'Add Application'}</h2>
          <button className={styles.closeBtn} onClick={onClose} disabled={saving}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Company <span className={styles.required}>*</span></label>
            <input placeholder="e.g. TCS, Zoho, Infosys" value={form.company} onChange={set('company')} required />
          </div>

          <div className={styles.field}>
            <label>Role</label>
            <input placeholder="e.g. Software Engineer, Data Analyst" value={form.role} onChange={set('role')} />
          </div>

          <div className={styles.row2}>
            <div className={styles.field}>
              <label>Location</label>
              <input placeholder="City / Remote" value={form.location} onChange={set('location')} />
            </div>
            <div className={styles.field}>
              <label>Applied On</label>
              <input type="date" value={form.appliedDate} onChange={set('appliedDate')} />
            </div>
          </div>

          <div className={styles.field}>
            <label>Status</label>
            <select value={form.status} onChange={set('status')}>
              {STATUS_KEYS.map(k => <option key={k} value={k}>{k}</option>)}
            </select>
          </div>

          <div className={styles.field}>
            <label>Notes</label>
            <textarea
              placeholder="HR contact, referral link, JD URL..."
              value={form.notes}
              onChange={set('notes')}
              rows={3}
            />
          </div>

          <div className={styles.actions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className={styles.saveBtn} disabled={!form.company.trim() || saving}>
              {saving ? <><Loader2 size={15} className={styles.spinner} /> Saving…</> : job ? 'Save Changes' : 'Add Application'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
