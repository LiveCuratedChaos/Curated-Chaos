import {validDay} from './dev-brief-model.mjs';

const labels = {
 dueTasks:'Due and overdue tasks', upcomingTasks:'Upcoming tasks',
 undatedTasks:'Tasks without due dates', completedTasks:'Completed tasks',
 eventsToday:'Events on this date', upcomingEvents:'Upcoming events', notes:'Notes'
};
const validId = value => typeof value === 'string' &&
 /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value);
const validDateTime = value => typeof value === 'string' &&
 Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
const dateTime = value => new Date(value).toLocaleString('en-US', {timeZone:'America/New_York'});

export function createBriefHistoryPanel({client, render, focus, escape, currentDay, enabled}) {
 let generation = 0, pending = false, offset = 0, page = null, snapshot = null;
 let approvalDay = '', status = '';
 function reset() {
  generation++; pending = false; offset = 0; page = null; snapshot = null;
  approvalDay = ''; status = '';
 }
 async function run(action, value) {
  const sequence = ++generation;
  pending = true; snapshot = null; approvalDay = ''; status = '';
  if (action === 'list') page = null;
  render();
  try {
   if (action === 'capture') {
    const result = await client.briefHistoryCapture(value);
    if (sequence !== generation) return;
    if (!(result.saved === false || result.saved === true && validId(result.snapshotId))) throw Error();
    page = null;
    status = result.saved ? 'Snapshot saved. Browse saved snapshots to open it.' : 'No permitted counts could be saved.';
   } else if (action === 'list') {
    const result = await client.briefHistoryList(value);
    if (sequence !== generation) return;
    if (!Array.isArray(result.snapshots) || result.snapshots.length > 25 || typeof result.more !== 'boolean' ||
        !result.snapshots.every(row => validId(row?.snapshotId) && validDay(row.day) && validDateTime(row.capturedAt))) throw Error();
    page = result; offset = value;
   } else {
    const result = await client.briefHistoryRead(value);
    if (sequence !== generation) return;
    if (result.available === false) {
     page = null;
     status = 'This snapshot is unavailable. Browse saved snapshots to check access again.';
    } else {
     const data = result.snapshot;
     if (result.available !== true || !validDay(data?.day) || !validDateTime(data.capturedAt) ||
         !data.counts || !Object.entries(data.counts).every(([key,count]) =>
          Object.hasOwn(labels,key) && Number.isSafeInteger(count) && count >= 0 && count <= 2000)) throw Error();
     snapshot = data;
    }
   }
  } catch {
   if (sequence !== generation) return;
   page = null;
   status = action === 'capture'
    ? 'Capture could not be confirmed. Browse saved snapshots before trying again.'
    : 'Saved snapshots could not be checked. Try browsing again.';
  } finally {
   if (sequence === generation) {
    pending = false;
    focus(snapshot ? '#brief-history-details' : '#brief-history-title');
    render();
   }
  }
 }
 function click(event) {
  const button = event.target.closest('[data-brief-history]');
  if (!button) return false;
  if (!enabled() || pending) return true;
  const action = button.dataset.briefHistory;
  if (action === 'review' && validDay(currentDay())) {
   approvalDay = currentDay();
   focus('#brief-history-review');
   render();
  } else if (action === 'cancel') {
   approvalDay = '';
   focus('#brief-history-capture');
   render();
  } else if (action === 'approve' && approvalDay && approvalDay === currentDay()) {
   void run('capture', approvalDay);
  } else if (action === 'browse') {
   void run('list', 0);
  } else if (action === 'previous' && page && offset >= 25) {
   void run('list', offset-25);
  } else if (action === 'next' && page?.more && offset < 25000) {
   void run('list', offset+25);
  } else if (action === 'open' && page?.snapshots.some(row => row.snapshotId === button.value)) {
   void run('read', button.value);
  }
  return true;
 }
 function markup() {
  if (!enabled()) return '';
  return '<section class="panel" aria-labelledby="brief-history-title">' +
   '<h2 id="brief-history-title" tabindex="-1">Brief snapshot history</h2>' +
   '<button class="btn" type="button" data-brief-history="browse" '+(pending?'disabled':'')+'>Browse saved snapshots</button> ' +
   '<button class="btn" type="button" id="brief-history-capture" data-brief-history="review" '+(pending?'disabled':'')+'>Review snapshot capture</button>' +
   (approvalDay && approvalDay === currentDay() ? '<h3 id="brief-history-review" tabindex="-1">Capture snapshot for '+escape(approvalDay)+'?</h3>' +
    '<p>Save the permitted counts from your expanded Brief sections.</p>' +
    '<button class="btn" type="button" data-brief-history="approve">Approve snapshot capture</button> ' +
    '<button class="btn" type="button" data-brief-history="cancel">Cancel snapshot capture</button>' : '') +
   (pending || status ? '<p role="status">'+escape(pending?'Checking Brief snapshot history…':status)+'</p>' : '') +
   (page ? (page.snapshots.length ? '<ul>'+page.snapshots.map(row =>
    '<li><button class="btn" type="button" data-brief-history="open" value="'+escape(row.snapshotId)+'">Open snapshot for '+
    escape(row.day)+' · captured '+escape(dateTime(row.capturedAt))+' ET</button></li>').join('')+'</ul>' :
    '<p>No available snapshots on this page.</p>') +
    (offset ? '<button class="btn" type="button" data-brief-history="previous">Previous snapshots</button> ' : '') +
    (page.more && offset < 25000 ? '<button class="btn" type="button" data-brief-history="next">Next snapshots</button>' : '') : '') +
   (snapshot ? '<h3 id="brief-history-details" tabindex="-1">Historical counts for '+escape(snapshot.day)+'</h3>' +
    '<p>Captured '+escape(dateTime(snapshot.capturedAt))+' ET</p><dl>'+Object.entries(snapshot.counts).map(([key,count]) =>
     '<dt>'+escape(labels[key])+'</dt><dd>'+count+'</dd>').join('')+'</dl>' : '') + '</section>';
 }
 return {click, markup, reset};
}
