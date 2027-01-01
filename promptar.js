// Menyn "Skapa med AI": färdiga promptar som ger en kalenderfil att lägga till i hjulet.
// Ny mall = en rad till i rätt grupp:
//   [id, namn, område, [[fråga, exempel], ...högst två], vad kalendern ska innehålla, var uppgifterna finns]
// Frågor som lämnas tomma får AI:n ställa själv. Områden: Jobb, Privat, Fritid, Ledig.
window.arshjulPromptar = (() => {
  const ask = '';
  const GROUPS = [
    ['Studier', [
      ['hogskola', 'Högskola: ansökan och terminer', 'Jobb', [['Lärosäte', 'Uppsala universitet'], ['Program, kurs eller termin', 'Juristprogrammet, hösten 2027']],
        'Alla viktiga datum för den som söker till eller pluggar på högskola: när anmälan öppnar, sista anmälningsdag, sista dag för komplettering, antagningsbesked, sista svarsdag, sen anmälan, högskoleprovet med dess anmälningstid, terminernas start och slut, kursregistrering samt CSN:s ansökningstider.', 'lärosätets egen webbplats, antagning.se, studera.nu och csn.se'],
      ['skola', 'Skola: lov och lediga dagar', 'Ledig', [['Skola eller kommun', 'Uppsala kommun'], ['Årskurs eller program', 'Årskurs 4']],
        'Terminernas start och slut, alla lov, studiedagar och andra lediga dagar. Lägg varje lov som en händelse som varar hela perioden. Ta med nationella prov om skolan eller Skolverket har publicerat dem.', 'skolans eller kommunens webbplats och skolverket.se'],
      ['tenta', 'Kurs: prov och inlämningar', 'Jobb', [['Kurs', 'Matematik 3c'], ['Var datumen finns', 'Jag klistrar in kursplanen']],
        'Alla prov, tentor, inlämningar och redovisningar i kursen. Lägg även in en påminnelse två veckor före varje prov med rubriken "Plugga: " och provets namn.', ask]]],
    ['Arbete', [
      ['yrke', 'Mitt yrke: viktiga datum', 'Jobb', [['Jag jobbar som', 'Undersköterska'], ['Var eller i vilken bransch', 'Region Uppsala']],
        'Årets viktigaste datum för mig i mitt yrke: återkommande deadlines, branschens mässor och konferenser, regeländringar som börjar gälla och perioder som brukar ha hög belastning. Välj hellre 15 händelser som verkligen spelar roll än 50 som inte gör det.', 'myndigheter, fackförbund och branschorganisationer'],
      ['larare', 'Lärare: läsåret', 'Jobb', [['Skola eller kommun', 'Exempelskolan, Uppsala'], ['Ämnen och årskurser', 'Teknik, årskurs 1 och 2']],
        'Läsåret för en lärare: terminsstart och terminsslut, lov, studiedagar, nationella prov, betygssättning, utvecklingssamtal och andra fasta hållpunkter.', 'skolans eller kommunens webbplats och skolverket.se'],
      ['foretag', 'Eget företag: skatt och moms', 'Jobb', [['Företagsform', 'Enskild firma'], ['Moms och räkenskapsår', 'Moms en gång per år, kalenderår']],
        'Alla datum när något ska lämnas in eller betalas: moms, arbetsgivardeklaration om jag har anställda, preliminär skatt, inkomstdeklaration och årsredovisning om företagsformen kräver det. Skriv i beskrivningen vad som ska göras.', 'skatteverket.se, verksamt.se och bolagsverket.se'],
      ['schema', 'Arbetsschema', 'Jobb', [['Arbetsplats', 'Akademiska sjukhuset'], ['Så ser schemat ut', 'Jag klistrar in det eller tar en bild']],
        'Mina arbetspass med start- och sluttid. Döp passen efter typ, till exempel Dag, Kväll och Natt. Pass som går över midnatt ska sluta nästa dag.', ask]]],
    ['Familj och vänner', [
      ['fodelsedag', 'Födelsedagar', 'Privat', [['Namn och datum', 'Anna 14 mars, Olle 2 juni 1985'], ['Påminnelse före', 'En vecka före, för presenter']],
        'En heldagshändelse per person som upprepas varje år med RRULE:FREQ=YEARLY. Rubriken ska vara namnet följt av "fyller år". Om jag har angett födelseår skriver du det i beskrivningen. Räkna inte ut ålder i rubriken. Den som är född 29 februari läggs den 28 februari.', ask],
      ['familj', 'Familjens årsdagar och traditioner', 'Privat', [['Dagar att minnas', 'Bröllopsdag 6 augusti'], ['Fasta traditioner', 'Kräftskiva sista helgen i augusti']],
        'Familjens årsdagar och traditioner. Dagar med fast datum upprepas varje år. Traditioner som följer en viss helg läggs in med rätt datum för varje år.', ask],
      ['helgdag', 'Helgdagar och högtider', 'Ledig', [['Land', 'Sverige'], ['Fler högtider jag vill ha med', 'Påsk, midsommar, Eid, Diwali']],
        'Alla röda dagar i landet samt de aftnar då många är lediga. Ta också med högtiderna jag har räknat upp.', 'officiella helgdagslistor och de religiösa samfundens egna kalendrar']]],
    ['Hem och vardag', [
      ['hem', 'Hem, bil och ekonomi', 'Privat', [['Jag har', 'Villa, bil och sommarstuga'], ['Datum jag redan vet', 'Bilen besiktigades 12 maj']],
        'Sådant som återkommer under året: däckbyte och datum då vinterdäck krävs, besiktning, sotning, filterbyten, deklaration, skatteåterbäring och försäkringar som ska ses över. Lägg uppgifter utan fast datum på en lördag i rätt månad och skriv i beskrivningen att dagen är ett förslag.', 'transportstyrelsen.se, skatteverket.se och kommunens webbplats'],
      ['tradgard', 'Trädgård och odling', 'Fritid', [['Ort eller odlingszon', 'Uppsala, zon 3'], ['Det här odlar jag', 'Tomater, potatis, rosor']],
        'Årets sysslor för just det jag odlar: förså, plantera ut, beskära, gödsla och skörda. Lägg varje syssla som en period på en till tre veckor. Skriv i beskrivningen att tiderna är ungefärliga och beror på vädret.', 'svenska odlingsråd för min zon']]],
    ['Fritid', [
      ['lag', 'Matcher för mitt lag', 'Fritid', [['Lag', 'IK Sirius, herrar'], ['Serie eller säsong', 'Allsvenskan 2027']],
        'Lagets alla publicerade matcher med avsparkstid, motståndare och arena. Rubriken ska vara kort, till exempel "Sirius–AIK". Matcher utan bestämd tid läggs som heldag.', 'ligans och lagets egna webbplatser'],
      ['evenemang', 'Evenemang där jag bor', 'Fritid', [['Ort', 'Uppsala'], ['Jag gillar', 'Konserter, marknader, konst']],
        'De största återkommande evenemangen på orten och i närheten som passar mina intressen: festivaler, marknader, mässor och kulturdagar. Högst 30 stycken.', 'arrangörernas egna sidor och kommunens evenemangskalender'],
      ['hobby', 'Min hobby', 'Fritid', [['Hobby', 'Elbas'], ['Det vill jag ha koll på', 'Mässor, tävlingar, träningsmål']],
        'Det som är värt att hålla koll på under året i min hobby, både evenemang och egna hållpunkter som du föreslår. Skriv i beskrivningen vad som är ett förslag.', 'förbund, arrangörer och föreningar'],
      ['mal', 'Träna mot ett mål', 'Fritid', [['Mål och datum', 'Springa milen 5 september'], ['Dagar som passar', 'Tisdag, torsdag och söndag']],
        'En plan med korta pass på de dagar som passar mig, fram till målet. Fråga först vad jag klarar i dag och om det är något du behöver ta hänsyn till. Öka lugnt och lägg in lättare veckor. Mina pass ska vara 30 till 60 minuter om jag inte säger annat.', ask]]],
    ['Eget', [
      ['eget', 'Något helt annat', 'Privat', [['Kalendern ska handla om', 'Meteorregn och månförmörkelser'], ['Detta är viktigt', 'Bara det som syns från Sverige']],
        'De datum och perioder som är viktigast för ämnet.', 'officiella källor för ämnet']]]
  ];
  const all = GROUPS.flatMap((g) => g[1]), get = (id) => all.find((t) => t[0] === id) || all[0];
  const text = (id, svar, from, to, idag) => {
    const [, titel, , fragor, vad, kallor] = get(id), har = fragor.map(([f], i) => [f, (svar[i] || '').trim()]), fyllt = har.filter((x) => x[1]), tomt = har.filter((x) => !x[1]);
    // Kort svar i namnet, så att två lag eller två kurser blir två kalendrar
    const s1 = har[0][1], namn = titel.split(':')[0] + (s1 && s1.length < 31 && !/[,;]/.test(s1) && id !== 'fodelsedag' ? ' ' + s1 : '');
    return [
      `Skapa en kalenderfil (.ics) åt mig: ${titel}.`, '',
      `Dagens datum: ${idag}. Ta med händelser från ${from} till ${to}.`, '',
      ...(fyllt.length ? ['OM MIG', ...fyllt.map(([f, s]) => `${f}: ${s}`), ''] : []),
      ...(tomt.length ? ['FRÅGA MIG FÖRST', `Ställ de här frågorna i ett enda meddelande och vänta på mitt svar: ${tomt.map((x) => x[0].toLowerCase()).join('; ')}.`, ''] : []),
      'INNEHÅLL', vad, '',
      'SÅ TAR DU REDA PÅ DATUMEN',
      ...(kallor ? [`- Sök på webben. Använd i första hand ${kallor}.`, '- Gissa aldrig ett datum och utgå inte från förra årets. Hittar du inte rätt datum lämnar du ut händelsen.', '- Skriv källans webbadress i DESCRIPTION.', '- Kan du inte söka på webben säger du det i stället för att skapa filen.'] : ['- Använd bara uppgifter som jag har gett dig. Saknas något frågar du mig. Hitta aldrig på ett datum.']), '',
      'SÅ SKA FILEN SE UT',
      `- Giltig iCalendar (RFC 5545) med VERSION:2.0, PRODID och X-WR-CALNAME:${namn}`,
      '- Varje VEVENT har UID, DTSTAMP, DTSTART, DTEND och SUMMARY. Varje UID är unikt.',
      '- Heldag: DTSTART;VALUE=DATE:20270115 och DTEND;VALUE=DATE:20270116. DTEND är alltid dagen efter den sista dagen.',
      '- Klockslag: lokal tid utan tidszon, till exempel DTSTART:20270115T080000.',
      '- SUMMARY på svenska, högst 30 tecken, med det viktigaste ordet först.',
      '- Använd \\, för kommatecken och \\n för radbrytning inuti texter.', '',
      'SVARA SÅ HÄR',
      '1. Ge mig filen att ladda ner. Kan du inte skapa filer skriver du hela innehållet i ett enda kodblock, från BEGIN:VCALENDAR till END:VCALENDAR, utan att korta något.',
      '2. Skriv sedan en kort lista över det du lämnade ut eller är osäker på.'
    ].join('\n');
  };
  return { GROUPS, get, text };
})();
