import { useState, useEffect } from 'react'
import { RefreshCw, Plus, Search, Loader2, AlertCircle } from 'lucide-react'
import JobCard from './components/JobCard'
import JobForm from './components/JobForm'
import SetupBanner from './components/SetupBanner'
import { STATUS_CONFIG, STATUS_KEYS } from './components/StatusDropdown'
import * as api from './lib/api'
import styles from './App.module.css'

const SCRIPT_CONFIGURED = !!import.meta.env.VITE_SCRIPT_URL

export default function App() {
  const [jobs, setJobs]           = useState([])
  const [loading, setLoading]     = useState(false)
  const [saving, setSaving]       = useState(false)
  const [updating, setUpdating]   = useState(null) // job id being status-updated
  const [error, setError]         = useState('')
  const [showForm, setShowForm]   = useState(false)
  const [editJob, setEditJob]     = useState(null)
  const [filter, setFilter]       = useState('all')
  const [search, setSearch]       = useState('')

  async function load() {
    if (!SCRIPT_CONFIGURED) return
    setLoading(true)
    setError('')
    try {
      const data = await api.fetchJobs()
      setJobs(data)
    } catch (e) {
      setError(e.message)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleSave(form) {
    setSaving(true)
    setError('')
    try {
      if (editJob) {
        const updated = await api.updateJob(editJob.id, form)
        setJobs(prev => prev.map(j => j.id === editJob.id ? { ...j, ...updated } : j))
      } else {
        const created = await api.createJob(form)
        setJobs(prev => [created, ...prev])
      }
      setShowForm(false)
      setEditJob(null)
    } catch (e) {
      setError(e.message)
    }
    setSaving(false)
  }

  async function handleDelete(id) {
    if (!confirm('Delete this application?')) return
    setJobs(prev => prev.filter(j => j.id !== id))
    try {
      await api.deleteJob(id)
    } catch (e) {
      setError(e.message)
      load()
    }
  }

  async function handleStatusChange(id, status) {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status } : j))
    setUpdating(id)
    try {
      await api.updateStatus(id, status)
    } catch (e) {
      setError(e.message)
      load()
    }
    setUpdating(null)
  }

  function openAdd() { setEditJob(null); setShowForm(true) }
  function openEdit(job) { setEditJob(job); setShowForm(true) }
  function closeForm() { if (!saving) { setShowForm(false); setEditJob(null) } }

  const counts = Object.fromEntries(STATUS_KEYS.map(s => [s, jobs.filter(j => j.status === s).length]))

  const filtered = jobs.filter(j => {
    const matchStatus = filter === 'all' || j.status === filter
    const q = search.toLowerCase()
    const matchSearch = !q
      || (j.company || '').toLowerCase().includes(q)
      || (j.role || '').toLowerCase().includes(q)
      || (j.location || '').toLowerCase().includes(q)
    return matchStatus && matchSearch
  })

  return (
    <div className={styles.app}>
      {/* ── Header ── */}
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>📋</div>
            <div>
              <h1 className={styles.title}>JobTrack</h1>
              <p className={styles.subtitle}>
                {loading
                  ? 'Syncing with Google Sheets…'
                  : `${jobs.length} application${jobs.length !== 1 ? 's' : ''} · Google Sheets`}
              </p>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.iconBtn} onClick={load} disabled={loading || !SCRIPT_CONFIGURED} title="Refresh">
              {loading ? <Loader2 size={16} className={styles.spinner} /> : <RefreshCw size={16} />}
            </button>
            <button className={styles.addBtn} onClick={openAdd}>
              <Plus size={16} /> Add Job
            </button>
          </div>
        </div>

        {/* Filter chips */}
        <div className={styles.chips}>
          <button
            className={`${styles.chip} ${filter === 'all' ? styles.chipActive : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({jobs.length})
          </button>
          {STATUS_KEYS.map(key => counts[key] > 0 && (
            <button
              key={key}
              className={`${styles.chip} ${filter === key ? styles.chipActive : ''}`}
              onClick={() => setFilter(key)}
            >
              {key} ({counts[key]})
            </button>
          ))}
        </div>
      </header>

      {/* ── Body ── */}
      <main className={styles.body}>
        {!SCRIPT_CONFIGURED && <SetupBanner />}

        {error && (
          <div className={styles.errorBar}>
            <AlertCircle size={15} /> {error}
          </div>
        )}

        {/* Search */}
        <div className={styles.searchWrap}>
          <Search size={15} className={styles.searchIcon} />
          <input
            className={styles.searchInput}
            placeholder="Search company, role, or location…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Job list */}
        {loading && jobs.length === 0 ? (
          <div className={styles.empty}>
            <Loader2 size={32} className={styles.spinner} />
            <p>Loading from Google Sheets…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>{jobs.length === 0 ? '🚀' : '🔎'}</div>
            <p className={styles.emptyTitle}>
              {jobs.length === 0 ? 'Start tracking your applications' : 'No matching applications'}
            </p>
            <p className={styles.emptyHint}>
              {jobs.length === 0 ? "Hit '+ Add Job' to log your first one." : 'Try a different filter or search.'}
            </p>
          </div>
        ) : (
          filtered.map(job => (
            <JobCard
              key={job.id}
              job={job}
              onEdit={openEdit}
              onDelete={handleDelete}
              onStatusChange={handleStatusChange}
              updating={updating === job.id}
            />
          ))
        )}
      </main>

      {/* ── Form Modal ── */}
      {showForm && (
        <JobForm
          job={editJob}
          onSave={handleSave}
          onClose={closeForm}
          saving={saving}
        />
      )}
    </div>
  )
}
