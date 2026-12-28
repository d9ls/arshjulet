# Årshjulet

Hela året i ett hjul. Snurra hjulet med fingret och se dagen, veckan, tidslinjen och att göra-listan. Fungerar på telefon och dator, stående och liggande, och ingenting scrollar. På en stor skärm visas allt på en gång.

Appen är vanliga webbfiler. Inget behöver byggas eller installeras.

## Kom igång

1. Lägg filerna på en webbplats med https, till exempel GitHub Pages: **Settings > Pages > Deploy from a branch > main > / (root)**. Med ett gratiskonto måste repot vara publikt för att Pages ska fungera.
2. Öppna adressen på telefonen.
3. Välj **Lägg till på startskärmen** i webbläsarens meny. På Android öppnas appen sedan i helskärm.

Prova på din egen dator:

```sh
python3 -m http.server 8000
```

Öppna sedan <http://localhost:8000>.

## Lägg till kalendrar

Öppna **Anpassa > Kalendrar > Lägg till**.

| Sätt | Kräver | Uppdateras |
| --- | --- | --- |
| Kalenderfil (.ics) från Outlook, Apple, Facebook med flera | Ingenting | När du väljer en ny fil |
| Google-inloggning | Ett eget klient-id, se nedan | När appen öppnas |
| Kalenderlänk (https eller webcal) | Oftast en egen kalenderhämtare, se nedan | När appen öppnas |

Varje kalender får ett område: Jobb, Privat, Fritid, Ledig eller Av. Kalendrar från fil eller länk kan också tas bort i samma meny.

### Skapa en kalender med AI

Under **Lägg till > Skapa kalender med AI** finns färdiga promptar för studier, arbete, födelsedagar, hem och fritid. Välj en mall, fyll i det du vill, kopiera prompten till din egen AI och lägg sedan till filen eller klistra in svaret. Årshjulet skickar inget till någon AI.

AI:n behöver kunna söka på webben för att hitta rätt datum. Kontrollera alltid viktiga datum mot källan.

Nya mallar läggs till som en rad i `promptar.js`.

### Google Calendar

1. Skapa ett projekt i [Google Cloud Console](https://console.cloud.google.com/) och slå på **Google Calendar API**.
2. Fyll i **Google Auth platform > Branding**. Välj **External** under Audience om du använder ett privat Google-konto, och lägg till dig själv som testanvändare.
3. Gå till **Google Auth platform > Clients > Create client** och välj **Web application**.
4. Lägg till appens adress under **Authorized JavaScript origins**, till exempel `https://aftn.se`. Ta inte med något efter domänen. Lägg även till `http://localhost:8000` om du vill testa lokalt.
5. Klistra in klient-id:t i `config.js`. Det är inte hemligt. Ingen API-nyckel och ingen klienthemlighet behövs.

Appen ber bara om att få läsa kalendern. Googles nyckel gäller ungefär en timme. Därefter visas dina senast hämtade händelser, och en knapp för att logga in igen dyker upp högst upp.

### Kalenderlänkar

De flesta kalendertjänster låter inte en webbsida hämta länken direkt. Då behövs en liten mellanhand som du äger själv:

1. Skapa en Cloudflare Worker och klistra in `proxy/worker.js`.
2. Ändra `APPS` till appens adress och `HOSTS` till de kalendertjänster du använder.
3. Skriv in Workerns adress som `linkProxy` i `config.js`.

En hemlig kalenderlänk fungerar som ett lösord. Använd bara en mellanhand som du själv kontrollerar.

## Stor skärm

Tryck på **Zooma in** vid hjulet, eller rulla med mushjulet över det, för att se veckorna närmast. Tryck på **Ordna** för att flytta delarna och ändra storlek. De andra delarna knuffas undan. Under **Vy** finns färdiga vyer, och där kan du dölja delar och spara egna vyer. Håll pekaren över en händelse för att se var den ligger i hjulet, veckan, dagen och tidslinjen.

### Bakgrundsbild på datorn

Lägg till `?bakgrund` sist i adressen, till exempel `https://aftn.se/arshjulet/?bakgrund`. Då döljs knapparna tills du rör musen. Ställ in adressen i ett program som visar en webbsida som bakgrund, till exempel Lively Wallpaper på Windows eller Plash på Mac.

Bakgrundsprogrammet har eget minne, så kalendrarna behöver läggas till där också. Kalenderlänkar hämtas på nytt var femtonde minut. Google kräver ny inloggning efter ungefär en timme, så för en bakgrund passar en kalenderlänk bäst.

## Var sparas mina uppgifter?

I webbläsaren på din enhet: inställningar, att göra-lista, tillagda kalendrar och de senast hämtade händelserna. Inget skickas till någon annan server än Google och de länkar du själv lägger till. Uppgifterna följer inte med mellan enheter.

Lägg aldrig egna kalenderfiler i repot. `.gitignore` stoppar `.ics`-filer.

## Filer

| Fil | Innehåll |
| --- | --- |
| `index.html` | Hela appen |
| `config.js` | Dina inställningar |
| `google.js` | Google-inloggning och hämtning |
| `kalenderfil.js` | Läser `.ics` |
| `promptar.js` | Promptarna för att skapa kalendrar med AI |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installation och start utan nät |
| `proxy/worker.js` | Valfri kalenderhämtare |
| `vendor/` | [ical.js](https://github.com/kewisch/ical.js) 2.2.1, licens MPL 2.0 |
