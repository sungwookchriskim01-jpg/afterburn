/**
 * AFTER BURN guest list
 * Lives inside your Google Sheet (Extensions > Apps Script).
 * Every sign-up on the site becomes one row in the tab called "Guest list".
 *
 * You can sort, colour, hide or delete rows freely. Just keep the headings in row 1.
 * "Board" is ticked by itself for everyone who signs up on a page that says so. Untick it to take a name off the team board.
 * It is blank for guests from before the board: they are counted, but were never told their name would show.
 * "Instagram" is the handle they typed in. It stays in this sheet and is never sent to the site.
 * "Paid" is left over from the entry fee and does nothing now.
 */
var TAB = 'Guest list';
var HEADINGS = ['No.', 'Arrived', 'Name', 'Phone', 'Email', 'Host', 'Language', 'Signed up', 'Check', 'Paid', 'Board', 'Instagram'];
var PAID = 9, BOARD = 10, INSTA = 11; // the tenth, eleventh and twelfth columns, counted from 0
var NAMES_ON_BOARD = 200; // the most names sent for each team, newest first
var MOST_PER_MINUTE = 200; // a flood faster than this is turned away for a minute

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.check) return answer(paidYet(d.no, d.phone)); // a guest's page asking whether their transfer has arrived
    var name = clean(d.name, 24), phone = clean(d.phone, 20), email = clean(d.email, 80).toLowerCase(), insta = handle(d.ig);
    var digits = justDigits(phone);
    if (!name || !fullPhone(digits) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || d.agreed !== true) return answer({ ok: false, why: 'details' });

    lock.waitLock(15000); // one guest at a time, so no two people share a number
    if (flooded()) return answer({ ok: false, why: 'busy' });

    var sheet = getTab(), last = sheet.getLastRow(), top = 0, note = [];
    var rows = last > 1 ? sheet.getRange(2, 1, last - 1, HEADINGS.length).getValues().map(function (r) { return r.map(function (v, k) { return k === PAID || k === BOARD ? v : String(v); }); }) : [];
    for (var i = 0; i < rows.length; i++) {
      var no = parseInt(rows[i][0], 10) || 0; top = Math.max(top, no);
      var samePhone = justDigits(rows[i][3]) === digits, sameEmail = rows[i][4].toLowerCase() === email, sameInsta = !!insta && handle(rows[i][INSTA]) === insta;
      if (samePhone + sameEmail + sameInsta >= 2 && no) { // two of the three match: already on the list, so they get the same ticket back
        if (d.show === true && rows[i][BOARD] === '') { var cell = sheet.getRange(i + 2, BOARD + 1); cell.insertCheckboxes(); cell.setValue(true); forgetBoard(); } // has now been told about the board
        if (insta && !rows[i][INSTA]) { sheet.getRange(i + 2, INSTA + 1).setValue(text(insta)); forgetBoard(); }
        return answer({ ok: true, no: no, paid: rows[i][PAID] === true });
      }
      if (samePhone) note.push('same phone as No. ' + no); else if (sameEmail) note.push('same email as No. ' + no);
    }
    // Robots are written down too, with a note, so a real guest is never lost.
    if (d.trap || !(d.took > 2500)) note.push('may be a robot');

    // Numbers are never reused, even if you delete a row.
    var props = PropertiesService.getScriptProperties();
    top = Math.max(top, parseInt(props.getProperty('last') || '0', 10)) + 1;
    var row = sheet.getLastRow() + 1;
    sheet.getRange(row, 1, 1, HEADINGS.length).setValues([[top, false, text(name), text(phone), text(email), d.host === 'flame' ? 'Flame' : 'Lion', d.lang === 'ko' ? 'Korean' : 'English', new Date(), text(note.join(', ')), false, d.show === true, text(insta)]]);
    sheet.getRange(row, 2).insertCheckboxes(); sheet.getRange(row, PAID + 1, 1, 2).insertCheckboxes();
    props.setProperty('last', String(top));
    SpreadsheetApp.flush(); forgetBoard();
    return answer({ ok: true, no: top, paid: false });
  } catch (err) {
    console.error(err);
    return answer({ ok: false, why: 'error' });
  } finally {
    lock.releaseLock();
  }
}

// Only someone who knows both the ticket number and the phone number gets an answer, and the answer is only yes or no.
function paidYet(no, phone) {
  var n = parseInt(no, 10), digits = justDigits(phone), sheet = getTab(), last = sheet.getLastRow();
  if (!n || digits.length < 9 || last < 2) return { ok: false, why: 'missing' };
  var rows = sheet.getRange(2, 1, last - 1, HEADINGS.length).getValues();
  for (var i = 0; i < rows.length; i++) if (parseInt(rows[i][0], 10) === n && justDigits(rows[i][3]) === digits) return { ok: true, paid: rows[i][PAID] === true };
  return { ok: false, why: 'missing' };
}

// The team board on the site: how many in each team, and the names of guests whose Board box is ticked. Never a phone, email, Instagram handle or number.
function board() {
  var cache = CacheService.getScriptCache(), kept = cache.get('board'); if (kept) return JSON.parse(kept);
  var sheet = getTab(), last = sheet.getLastRow(), o = { ok: true, flame: 0, lion: 0, names: { flame: [], lion: [] } };
  var rows = last > 1 ? sheet.getRange(2, 1, last - 1, HEADINGS.length).getValues() : [];
  for (var i = rows.length - 1; i >= 0; i--) {
    var r = rows[i], team = r[5] === 'Flame' ? 'flame' : r[5] === 'Lion' ? 'lion' : ''; if (!r[0] || !team) continue;
    o[team]++;
    if (r[BOARD] === true && String(r[8]).indexOf('robot') < 0 && o.names[team].length < NAMES_ON_BOARD) o.names[team].push({ n: clean(r[2], 24) });
  }
  cache.put('board', JSON.stringify(o), 30); return o; // worked out at most twice a minute, however many are looking
}
function forgetBoard() { CacheService.getScriptCache().remove('board'); }

// Opening the web address in a browser shows this, so you can tell it works.
function doGet(e) {
  if (e && e.parameter && e.parameter.board) { try { return answer(board()); } catch (err) { console.error(err); return answer({ ok: false }); } }
  return ContentService.createTextOutput('The After Burn guest list is open.'); }

function getTab() {
  var book = SpreadsheetApp.getActiveSpreadsheet(), sheet = book.getSheetByName(TAB) || book.insertSheet(TAB, 0);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADINGS.length).setValues([HEADINGS]).setFontWeight('bold').setBackground('#35378c').setFontColor('#f0e8e2');
    sheet.setFrozenRows(1); sheet.setColumnWidths(3, 3, 170); sheet.getRange('H:H').setNumberFormat('d mmm, HH:mm');
  }
  if (!sheet.getRange(1, PAID + 1).getValue()) sheet.getRange(1, PAID + 1).setValue(HEADINGS[PAID]).setFontWeight('bold').setBackground('#e62b28').setFontColor('#f0e8e2'); // added to an older list
  if (!sheet.getRange(1, BOARD + 1).getValue()) sheet.getRange(1, BOARD + 1).setValue(HEADINGS[BOARD]).setFontWeight('bold').setBackground('#0da5d0').setFontColor('#f0e8e2');
  if (!sheet.getRange(1, INSTA + 1).getValue()) sheet.getRange(1, INSTA + 1).setValue(HEADINGS[INSTA]).setFontWeight('bold').setBackground('#e81e8c').setFontColor('#f0e8e2');
  return sheet;
}
function flooded() {
  var c = CacheService.getScriptCache(), k = 'm' + Math.floor(Date.now() / 60000), n = parseInt(c.get(k) || '0', 10) + 1;
  c.put(k, String(n), 120); return n > MOST_PER_MINUTE;
}
function clean(v, max) { return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max); }
function handle(v) { var h = clean(v, 90).replace(/^@+/, '').toLowerCase(); return /^[a-z0-9._]{1,30}$/.test(h) ? h : ''; } // an Instagram name, or nothing
function text(v) { return v ? "'" + v : ''; } // stored as plain text: keeps the first 0 and disarms formulas
function justDigits(v) { return String(v).replace(/\D/g, '').replace(/^82(?=1\d)/, '0').replace(/^820/, '0'); }
function fullPhone(d) { return /^01/.test(d) ? (/^010/.test(d) ? d.length === 11 : d.length === 10 || d.length === 11) : d.length >= 9 && d.length <= 15; } // a Korean mobile number has to be complete
function answer(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
