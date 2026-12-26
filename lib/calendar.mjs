// A private feed any calendar app can subscribe to. All-day events, with a nag three days out and on the day.
import { addDays } from './deadline.mjs';

const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const fold = (l) => { // 75 bytes a line, never splitting a letter
  const out = []; let cur = ''; let n = 0;
  for (const ch of l) { const b = Buffer.byteLength(ch); if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; }
  return [...out, cur].join('\r\n');
};
const alarm = (trigger, text) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `TRIGGER:${trigger}`, `DESCRIPTION:${esc(text)}`, 'END:VALARM'];

export function feed(desk) {
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, '');
  const events = desk.returns.filter((r) => r.deadline.date && !r.done).flatMap((r) => [
    'BEGIN:VEVENT', `UID:${r.id}-${desk.calendar.slice(0, 8)}@merry-returnmas`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${r.deadline.date.replaceAll('-', '')}`, `DTEND;VALUE=DATE:${addDays(r.deadline.date, 1).replaceAll('-', '')}`,
    `SUMMARY:${esc(`Last day to return the ${r.item}${r.store ? ` to ${r.store}` : ''}`)}`,
    `DESCRIPTION:${esc(`Flo says: go.${r.deadline.source?.url ? `\nPolicy: ${r.deadline.source.url}` : ''}`)}`,
    'TRANSP:TRANSPARENT', ...alarm('-P3D', `Three days left to return the ${r.item}`), ...alarm('PT9H', `Today is the last day for the ${r.item}`), 'END:VEVENT',
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Merry Returnmas//North Pole FL//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Merry Returnmas deadlines', 'REFRESH-INTERVAL;VALUE=DURATION:PT6H', ...events, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
