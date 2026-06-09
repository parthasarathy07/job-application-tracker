// ════════════════════════════════════════════════════════════
//  JobTrack — Google Apps Script Web App
//  Paste this entire file into Extensions → Apps Script
//  Then: Deploy → New deployment → Web App
//        Execute as: Me | Who has access: Anyone
// ════════════════════════════════════════════════════════════

const SHEET_NAME = 'Jobs';
const COLUMNS    = ['id', 'company', 'role', 'location', 'status', 'appliedDate', 'notes'];

// ── Helpers ─────────────────────────────────────────────────

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(COLUMNS);                          // header row
    sheet.getRange(1, 1, 1, COLUMNS.length)
         .setFontWeight('bold')
         .setBackground('#6366F1')
         .setFontColor('#FFFFFF');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function rowToObj(row) {
  const obj = {};
  COLUMNS.forEach((col, i) => obj[col] = row[i] !== undefined ? String(row[i]) : '');
  return obj;
}

function jsonResponse(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

function corsResponse(data) {
  // Apps Script doesn't support custom headers natively,
  // but deployed with "Anyone" access it works without CORS headers.
  return jsonResponse(data);
}

// ── GET handler ─────────────────────────────────────────────

function doGet(e) {
  try {
    const action = (e.parameter.action || 'getAll').toString();
    if (action === 'getAll') return getAllJobs();
    return corsResponse({ error: 'Unknown action' });
  } catch (err) {
    return corsResponse({ error: err.message });
  }
}

function getAllJobs() {
  const sheet  = getSheet();
  const data   = sheet.getDataRange().getValues();
  if (data.length <= 1) return corsResponse({ jobs: [] });   // only header
  const jobs = data.slice(1).map(rowToObj).filter(j => j.id);
  return corsResponse({ jobs });
}

// ── POST handler ────────────────────────────────────────────

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    switch (body.action) {
      case 'create': return createJob(body.job);
      case 'update': return updateJob(body.id, body.job);
      case 'delete': return deleteJobById(body.id);
      default:       return corsResponse({ error: 'Unknown action' });
    }
  } catch (err) {
    return corsResponse({ error: err.message });
  }
}

function createJob(job) {
  const sheet = getSheet();
  const id    = 'job_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
  const row   = COLUMNS.map(col => col === 'id' ? id : (job[col] || ''));
  sheet.appendRow(row);
  return corsResponse({ job: { id, ...job } });
}

function updateJob(id, updates) {
  const sheet  = getSheet();
  const data   = sheet.getDataRange().getValues();
  const idCol  = COLUMNS.indexOf('id');

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      COLUMNS.forEach((col, j) => {
        if (col !== 'id' && updates[col] !== undefined) {
          sheet.getRange(i + 1, j + 1).setValue(updates[col]);
        }
      });
      const updated = rowToObj(sheet.getRange(i + 1, 1, 1, COLUMNS.length).getValues()[0]);
      return corsResponse({ job: updated });
    }
  }
  return corsResponse({ error: 'Record not found: ' + id });
}

function deleteJobById(id) {
  const sheet = getSheet();
  const data  = sheet.getDataRange().getValues();
  const idCol = COLUMNS.indexOf('id');

  for (let i = 1; i < data.length; i++) {
    if (String(data[i][idCol]) === String(id)) {
      sheet.deleteRow(i + 1);
      return corsResponse({ success: true });
    }
  }
  return corsResponse({ error: 'Record not found: ' + id });
}
