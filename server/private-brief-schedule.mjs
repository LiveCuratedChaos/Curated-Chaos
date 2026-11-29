import {validateBriefLayout} from '../src/private-brief-layout.mjs';

const eastern = new Intl.DateTimeFormat('en-US', {
 timeZone:'America/New_York', year:'numeric', month:'2-digit', day:'2-digit',
 hour:'2-digit', hourCycle:'h23',
});

// Closed-app execution requires an affirmative saved preference. The browser's
// default for older layouts does not authorize an unattended run.
export function duePrivateBriefSchedule(savedLayout, now) {
 if (savedLayout?.refresh?.morning !== true || !Number.isFinite(now)) return null;
 try {
  if (validateBriefLayout(savedLayout).refresh?.morning !== true) return null;
 } catch {
  return null;
 }
 const date = new Date(now);
 if (!Number.isFinite(date.getTime())) return null;
 const {year, month, day, hour} = Object.fromEntries(
  eastern.formatToParts(date).map(({type, value}) => [type, value]),
 );
 return Number(hour) >= 7 ? `${year}-${month}-${day}` : null;
}
