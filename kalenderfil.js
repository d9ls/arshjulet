// Läser kalenderfiler (.ics) och gör om dem till samma form som Google Calendar använder.
// Återkommande händelser vecklas ut mellan två dagar. Allt sker i webbläsaren.
window.arshjulLasFil = (text, first, last, fallbackName) => {
  if (!/BEGIN:VCALENDAR/i.test(text)) throw new Error('Det här är ingen kalenderfil.');
  // AI-svar kan ha text eller kodstaket runt kalendern, och tomma rader eller indrag inuti den.
  text = text.slice(text.search(/BEGIN:VCALENDAR/i), text.toUpperCase().lastIndexOf('END:VCALENDAR') + 13 || undefined).replace(/\u00a0/g, ' ').split(/\r?\n/).filter((r) => r.trim() && !/^\s*```/.test(r)).map((r) => r.replace(/^\s+(?=(BEGIN|END|UID|DTSTAMP|DTSTART|DTEND|SUMMARY|DESCRIPTION|LOCATION|RRULE|VERSION|PRODID|STATUS)[:;])/, '')).join('\r\n');
  const root = ICAL.parse(text), all = Array.isArray(root[0]) ? root : [root];
  const events = [], from = new Date(first * 864e5), to = new Date(last * 864e5);
  let name = '';
  all.forEach((jcal) => {
    const cal = new ICAL.Component(jcal);
    name = name || cal.getFirstPropertyValue('x-wr-calname') || cal.getFirstPropertyValue('name') || '';
    cal.getAllSubcomponents('vtimezone').forEach((z) => ICAL.TimezoneService.register(z));
    const masters = new Map(), loose = [];
    cal.getAllSubcomponents('vevent').forEach((v) => {
      if (!v.getFirstProperty('dtstart')) return;
      const ev = new ICAL.Event(v);
      if (ev.isRecurrenceException()) loose.push(ev); else masters.set(ev.uid || masters.size, ev);
    });
    const add = (ev, start, end) => {
      const status = String(ev.component.getFirstPropertyValue('status') || '').toLowerCase();
      if (status === 'cancelled') return;
      const s = start.toJSDate(), e = (end || start).toJSDate();
      if (e < from || s > to) return;
      const at = (t, d) => (t.isDate ? { date: t.toString().slice(0, 10) } : { dateTime: d.toISOString() });
      events.push({ summary: ev.summary || '', location: ev.location || '', start: at(start, s), end: at(end || start, e) });
    };
    loose.forEach((ev) => { const m = masters.get(ev.uid); if (m) m.relateException(ev); else add(ev, ev.startDate, ev.endDate); });
    masters.forEach((ev) => {
      if (!ev.isRecurring()) { add(ev, ev.startDate, ev.endDate); return; }
      const it = ev.iterator(); let next, n = 0;
      while ((next = it.next()) && ++n < 20000) {
        if (next.toJSDate() > to) break;
        const o = ev.getOccurrenceDetails(next); add(o.item, o.startDate, o.endDate);
      }
    });
  });
  return { name: String(name || fallbackName || 'Kalender').trim().slice(0, 60), events };
};
