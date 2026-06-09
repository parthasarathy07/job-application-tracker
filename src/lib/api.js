// ─── Google Sheets API via Apps Script Web App ───────────────────────────────
// Replace this with your deployed Apps Script Web App URL
const SCRIPT_URL = import.meta.env.VITE_SCRIPT_URL || ''

function checkConfig() {
  if (!SCRIPT_URL) {
    throw new Error('VITE_SCRIPT_URL is not set. Please add your Apps Script Web App URL to .env.local')
  }
}

function getBaseScriptUrl() {
  const url = new URL(SCRIPT_URL)
  url.searchParams.delete('action')
  return url.toString()
}

function getScriptUrl(action) {
  const url = new URL(getBaseScriptUrl())
  if (action) url.searchParams.set('action', action)
  return url.toString()
}

export async function fetchJobs() {
  checkConfig()
  const res = await fetch(getScriptUrl('getAll'))
  if (!res.ok) throw new Error('Failed to fetch jobs')
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.jobs || []
}

export async function createJob(job) {
  checkConfig()
  const res = await fetch(getBaseScriptUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' }, // Apps Script needs text/plain for POST
    body: JSON.stringify({ action: 'create', job }),
  })
  if (!res.ok) throw new Error('Failed to create job')
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.job
}

export async function updateJob(id, job) {
  checkConfig()
  const res = await fetch(getBaseScriptUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action: 'update', id, job }),
  })
  if (!res.ok) throw new Error('Failed to update job')
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return data.job
}

export async function deleteJob(id) {
  checkConfig()
  const res = await fetch(getBaseScriptUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ action: 'delete', id }),
  })
  if (!res.ok) throw new Error('Failed to delete job')
  const data = await res.json()
  if (data.error) throw new Error(data.error)
  return true
}

export async function updateStatus(id, status) {
  return updateJob(id, { status })
}
