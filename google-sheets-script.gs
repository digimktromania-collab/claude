/**
 * 24 de daruri digitale cu Geo — primirea înscrierilor în Google Sheets
 *
 * Cum îl folosești:
 * 1. Deschide tabelul Google → Extensii → Apps Script.
 * 2. Șterge tot codul de acolo și lipește acest fișier.
 * 3. (Opțional) Scrie adresa ta la NOTIFY_EMAIL ca să primești un email la fiecare înscriere.
 * 4. Salvează → Implementează → Implementare nouă → Aplicație web
 *    · Execută ca: Eu   · Cine are acces: Oricine
 * 5. Copiază linkul care se termină cu /exec și pune-l în calendar (SHEETS_ENDPOINT).
 */

const SHEET_NAME = 'Inscrieri';
const NOTIFY_EMAIL = ''; // opțional: adresa ta de email, între ghilimele

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const nume = String(p.nume || '').trim().slice(0, 100);
    const email = String(p.email || '').trim().toLowerCase().slice(0, 200);
    const pagina = String(p.pagina || '').slice(0, 200);

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json({ ok: false, error: 'email' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEET_NAME);
    if (!sh) {
      sh = ss.insertSheet(SHEET_NAME);
      sh.appendRow(['Data', 'Prenume', 'Email', 'Pagina']);
      sh.setFrozenRows(1);
    }

    // nu adăuga de două ori același email
    const last = sh.getLastRow();
    if (last > 1) {
      const emails = sh.getRange(2, 3, last - 1, 1).getValues().map(function (r) { return String(r[0]).toLowerCase(); });
      if (emails.indexOf(email) !== -1) return json({ ok: true, duplicate: true });
    }

    sh.appendRow([new Date(), safe(nume), safe(email), safe(pagina)]);

    if (NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, 'Înscriere nouă · 24 de daruri digitale cu Geo',
        'Prenume: ' + nume + '\nEmail: ' + email + '\nPagina: ' + pagina);
    }
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// O verificare simplă: deschide linkul /exec în browser și vezi „funcționează”.
function doGet() {
  return json({ ok: true, mesaj: 'Funcționează. Înscrierile se trimit prin POST.' });
}

// Împiedică textul care începe cu =, +, - sau @ să fie interpretat ca formulă.
function safe(v) {
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
