// Kalenderhämtare för Cloudflare Workers. Hämtar en kalenderlänk åt appen, eftersom webbläsaren inte får göra det själv.
// Ändra de två listorna innan du lägger upp den, annars släpper den inte igenom något.
const APPS = ['https://DITT-NAMN.github.io'];
const HOSTS = ['calendar.google.com', 'outlook.office365.com', 'outlook.live.com', 'www.facebook.com'];
const MAX = 5e6;

export default {
  async fetch(request) {
    const origin = request.headers.get('Origin') || '';
    if (!APPS.includes(origin)) return new Response('Nekad', { status: 403 });
    const headers = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin', 'Cache-Control': 'no-store' };
    if (request.method !== 'GET') return new Response('Nekad', { status: 405, headers });
    let url;
    try { url = new URL(new URL(request.url).searchParams.get('url')); } catch { return new Response('Fel länk', { status: 400, headers }); }
    for (let hop = 0; hop < 4; hop++) {
      if (url.protocol !== 'https:' || url.port || !HOSTS.includes(url.hostname)) return new Response('Adressen finns inte i listan', { status: 403, headers });
      const answer = await fetch(url, { redirect: 'manual' });
      if (answer.status >= 300 && answer.status < 400) { url = new URL(answer.headers.get('Location'), url); continue; }
      if (!answer.ok) return new Response('Kalendern svarade inte', { status: 502, headers });
      const text = await answer.text();
      if (text.length > MAX || !text.trimStart().startsWith('BEGIN:VCALENDAR')) return new Response('Ingen kalender', { status: 415, headers });
      return new Response(text, { headers: { ...headers, 'Content-Type': 'text/calendar; charset=utf-8' } });
    }
    return new Response('För många omvägar', { status: 502, headers });
  }
};
