import styles from './SetupBanner.module.css'

export default function SetupBanner() {
  return (
    <div className={styles.banner}>
      <div className={styles.icon}>⚙️</div>
      <div className={styles.content}>
        <h3>Setup Required</h3>
        <p>Connect your Google Sheet to start tracking applications.</p>
        <ol>
          <li>Create a Google Sheet and open <strong>Extensions → Apps Script</strong></li>
          <li>Paste the Apps Script code from <code>SETUP.md</code></li>
          <li>Deploy as Web App → copy the URL</li>
          <li>Add <code>VITE_SCRIPT_URL=your_url</code> to <code>.env.local</code></li>
          <li>On Vercel: add it under <strong>Settings → Environment Variables</strong></li>
        </ol>
      </div>
    </div>
  )
}
