// AppADay Sync -- one Apps Script Web App for every AppADay app that syncs.
//
// Each app gets its own plain JSON file inside an "AppADay Sync" folder in
// your Drive (plain text, never a Google Doc, since Docs curl straight
// quotes and corrupt JSON). The file is created on the first save, so there
// is no file ID to copy. App 163 Rule of Life Builder is the first user;
// later apps reuse this same deployment by sending their own app number.
//
// Contract (a home server can replace this script by honoring the same two
// calls, and the apps only need the new URL):
//   GET  ?app=163&pass=PASSPHRASE
//        -> {"rev":N,"updatedAt":"ISO","data":{...}|null}  or {"error":"..."}
//   POST body (sent as text/plain): {"app":"163","pass":"...","baseRev":N,"data":{...}}
//        -> {"ok":true,"rev":N+1}
//        -> {"error":"conflict","rev":M} when another device wrote since baseRev
//
// Setup steps are in the README of the app that uses it.

// Preferred: set the passphrase as a Script Property named SYNC_PASSPHRASE
// (Project Settings > Script Properties). The constant below is only a
// fallback for anyone who would rather keep it in the code.
var SYNC_PASSPHRASE = 'PASTE_YOUR_OWN_PASSPHRASE_HERE';
var FOLDER_NAME = 'AppADay Sync';

// Run once from the editor to authorize Drive access and create the folder.
function setup() {
  if (getPass_().length < 12) {
    throw new Error('Add a Script Property named SYNC_PASSPHRASE (12 characters or more) first.');
  }
  var folder = getFolder_();
  Logger.log('Ready. Sync files will live in the Drive folder: ' + folder.getName() + ' (' + folder.getUrl() + ')');
  Logger.log('Now Deploy > New deployment > Web app, Execute as Me, Who has access Anyone.');
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!checkPass_(p.pass)) return json_({ error: 'unauthorized' });
  var app = cleanApp_(p.app);
  if (!app) return json_({ error: 'bad app' });
  try {
    return json_(read_(app));
  } catch (err) {
    return json_({ error: String(err) });
  }
}

function doPost(e) {
  var body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ error: 'bad request body' }); }
  if (!checkPass_(body.pass)) return json_({ error: 'unauthorized' });
  var app = cleanApp_(body.app);
  if (!app) return json_({ error: 'bad app' });
  if (body.data === undefined) return json_({ error: 'no data' });
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return json_({ error: 'busy' });
  try {
    var cur = read_(app);
    if (typeof body.baseRev === 'number' && body.baseRev !== cur.rev) {
      return json_({ error: 'conflict', rev: cur.rev });
    }
    var next = { app: app, rev: cur.rev + 1, updatedAt: new Date().toISOString(), data: body.data };
    write_(app, next);
    return json_({ ok: true, rev: next.rev });
  } catch (err) {
    return json_({ error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function getPass_() {
  var p = PropertiesService.getScriptProperties().getProperty('SYNC_PASSPHRASE');
  if (p && p.trim()) return p.trim();
  return SYNC_PASSPHRASE.indexOf('PASTE_') === 0 ? '' : SYNC_PASSPHRASE;
}

function checkPass_(pass) {
  var real = getPass_();
  return typeof pass === 'string' && real.length >= 12 && pass === real;
}

function cleanApp_(app) {
  app = String(app || '');
  return /^\d{3,4}$/.test(app) ? app : '';
}

function getFolder_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('folderId');
  if (id) {
    try { return DriveApp.getFolderById(id); } catch (err) { /* deleted, make a new one */ }
  }
  var folder = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('folderId', folder.getId());
  return folder;
}

function getFile_(app, create) {
  var props = PropertiesService.getScriptProperties();
  var key = 'file_' + app;
  var id = props.getProperty(key);
  if (id) {
    try { var f = DriveApp.getFileById(id); if (!f.isTrashed()) return f; } catch (err) { /* gone */ }
  }
  if (!create) return null;
  var file = getFolder_().createFile('appaday-' + app + '-sync.json', JSON.stringify({ app: app, rev: 0, updatedAt: '', data: null }), MimeType.PLAIN_TEXT);
  props.setProperty(key, file.getId());
  return file;
}

function read_(app) {
  var file = getFile_(app, false);
  if (!file) return { app: app, rev: 0, updatedAt: '', data: null };
  var text = file.getBlob().getDataAsString();
  if (!text || !text.trim()) return { app: app, rev: 0, updatedAt: '', data: null };
  var o = JSON.parse(text);
  if (typeof o.rev !== 'number') o.rev = 0;
  return o;
}

function write_(app, obj) {
  getFile_(app, true).setContent(JSON.stringify(obj));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
