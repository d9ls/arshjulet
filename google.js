// Google Calendar för den fristående versionen. Bara läsning.
// Nyckeln från Google gäller ungefär en timme och ligger bara kvar tills fliken stängs.
(() => {
  const id = (window.ARSHJUL.googleClientId || '').trim(), SCOPE = 'https://www.googleapis.com/auth/calendar.readonly', KEY = 'arshjulet-google';
  let token = null; try { token = JSON.parse(sessionStorage.getItem(KEY)); } catch (e) { /* ingen */ }
  const save = (t) => { token = t; try { t ? sessionStorage.setItem(KEY, JSON.stringify(t)) : sessionStorage.removeItem(KEY); } catch (e) { /* privat läge */ } };
  const ok = () => token && token.until > Date.now();
  let lib; // laddas i förväg, så att inloggningsfönstret kan öppnas direkt vid trycket
  const load = () => (lib ||= new Promise((yes, no) => { const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.onload = yes; s.onerror = () => { lib = null; no(new Error('Kunde inte nå Google.')); }; document.head.append(s); }));
  if (id) load().catch(() => {});
  const get = async (path, q) => {
    const r = await fetch('https://www.googleapis.com/calendar/v3/' + path + '?' + new URLSearchParams(q), { headers: { Authorization: 'Bearer ' + token.value } });
    if (r.status === 401) { save(null); throw { code: 'needs_login' }; }
    if (!r.ok) throw { code: 'upstream_error', retryable: r.status === 429 || r.status >= 500 };
    return r.json();
  };
  window.arshjulGoogle = {
    ready: !!id, signedIn: ok,
    async login() {
      await load();
      return new Promise((yes, no) => google.accounts.oauth2.initTokenClient({
        client_id: id, scope: SCOPE,
        callback: (r) => { if (r.error || !google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return no(new Error('Årshjulet fick inte läsa kalendern.')); save({ value: r.access_token, until: Date.now() + (r.expires_in - 60) * 1000 }); yes(); },
        error_callback: () => no(new Error('Inloggningen avbröts.'))
      }).requestAccessToken({ prompt: '' }));
    },
    logout() { const t = token; save(null); if (t && window.google) google.accounts.oauth2.revoke(t.value, () => {}); },
    async call(tool, i) {
      if (!ok()) throw { code: 'needs_login' };
      if (tool === 'list_calendars') { const r = await get('users/me/calendarList', { maxResults: 250, ...(i.pageToken ? { pageToken: i.pageToken } : {}) }); return { calendars: (r.items || []).map((c) => ({ id: c.id, summary: c.summaryOverride || c.summary })), nextPageToken: r.nextPageToken }; }
      const r = await get('calendars/' + encodeURIComponent(i.calendarId) + '/events', { timeMin: new Date(i.startTime).toISOString(), timeMax: new Date(i.endTime).toISOString(), singleEvents: true, orderBy: 'startTime', maxResults: 2500, ...(i.pageToken ? { pageToken: i.pageToken } : {}) });
      return { events: (r.items || []).filter((e) => e.eventType !== 'workingLocation'), nextPageToken: r.nextPageToken };
    }
  };
})();
