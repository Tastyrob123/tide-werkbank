/* ohne-server.js · Guests startet auch ohne Server-Teil (Regel R25, stamm/sicher/SICHER.md; Prüfung 07.12.2026, reception-F26).
   GEBAUT von _bau/ohne_server_bau.py aus _bau/ohne-server-kern.js, den festen Beispielen (steckbrief.json, daten/wissen/stand.json) und den Wegen
   von Guests aus dem Unterbau (unterbau/weg/wege/00-allgemein.js, reception.js). Nicht von Hand ändern, sondern neu bauen.

   Wann: Liegt Guests nur als Dateien online (GitHub Pages, Cloudflare Pages ohne Worker) oder antwortet der Server-Teil nicht, schaltet reception.js
   dieses Stück ein (RE_OHNE.einschalten). Dann beantworten die Wege im Browser dieselben Adressen (api/…) wie reception.py; gespeichert wird über
   TS_SICHER.speicher im Browser (wirft nie, gesperrt oder voll läuft es im Arbeitsspeicher weiter). Die Beispiele stehen fest in dieser Datei,
   es wird beim Start nichts nachgeladen. Ändern sich die Beispiele, verwirft der Browser den alten Stand (Marke).
   Online mit Worker (window.HAUS_UNTERBAU, weg.js) und lokal mit Server bleibt es aus. */
(function () {
  'use strict';
  if (window.RE_OHNE) return;
  var BSP = {"steckbrief":{"stand":"2026-12-13","quellen":"TIDE-Website (website/*.html, sichtbarer Text; gebaut aus der Hausakte haus.py)","kontakt":{},"bereiche":[{"bereich":"Das Haus","gruppen":[{"gruppe":"Am Elbstrand","zeilen":[{"fid":"haus","was":"TIDE","angabe":"TIDE steht am Elbstrand von Övelgönne. Alle 32 Zimmer sehen auf die Elbe, ein Steg aus Teak führt 80 Meter ins Wasser zu vier Steghäusern und der Bar.","beleg":"TIDE steht am Elbstrand von Övelgönne. Alle 32 Zimmer sehen auf die Elbe, ein Steg aus Teak führt 80 Meter ins Wasser zu vier Steghäusern und der Bar.","mehr":[],"quelle":"Website index.html","woerter":["tide","hotel","haus","über","was","konzept","boutique","about","concept"],"link":{"text":"Startseite","href":"/tide-werkbank/werkzeuge/index.html"}},{"fid":"bau","was":"Ein langes, flaches Haus","angabe":"Das Hotel steht auf einer der alten Werftflächen am Strand. Es hat drei Geschosse, ist 140 Meter lang und richtet jede Glasfront zur Elbe.","beleg":"Das Hotel steht auf einer der alten Werftflächen am Strand. Es hat drei Geschosse, ist 140 Meter lang und richtet jede Glasfront zur Elbe.","mehr":[],"quelle":"Website index.html","woerter":["gebäude","geschosse","stockwerke","etagen","stock","lang","gross","werft","werftfläche","glasfront","building","floors","shipyard"]},{"fid":"bauweise","was":"Bauweise und Einrichtung","angabe":"Bauweise und Einrichtung kommen aus Siargao, der Surfinsel der Philippinen: Kalkputz mit Sand vom Ufer, Teak, Reet und Geflecht aus Pandanus.","beleg":"Bauweise und Einrichtung kommen aus Siargao, der Surfinsel der Philippinen: Kalkputz mit Sand vom Ufer, Teak, Reet und Geflecht aus Pandanus.","mehr":[],"quelle":"Website index.html","woerter":["bauweise","einrichtung","material","materialien","stil","design","siargao","philippinen","teak","reet","pandanus","kalkputz","interior","materials"]},{"fid":"gastgeber","was":"Wer das Haus führt","angabe":"Das Haus führen eine Bootsbauerin aus Hamburg und ein Surflehrer aus General Luna auf Siargao.","beleg":"Das Haus führen eine Bootsbauerin aus Hamburg und ein Surflehrer aus General Luna auf Siargao.","mehr":[],"quelle":"Website index.html","woerter":["gastgeber","gastgeberin","führen","führt","leitet","inhaber","besitzer","eigentümer","wer","bootsbauerin","surflehrer","owner","host","hosts","who"],"braucht":["gastgeber","gastgeberin","führen","führt","leitet","inhaber","besitzer","eigentümer","bootsbauerin","surflehrer","owner","owners","host","hosts"]},{"fid":"tide","was":"Die Tide","angabe":"Zweimal am Tag steigt und fällt die Elbe um rund 3,6 Meter.","beleg":"Zweimal am Tag steigt und fällt die Elbe um rund 3,6 Meter.","mehr":[],"quelle":"Website index.html","woerter":["tide","ebbe","flut","gezeiten","wasserstand","niedrigwasser","hochwasser","name","heisst","tides","low","high"],"braucht":["tide","ebbe","flut","gezeiten","wasserstand","niedrigwasser","hochwasser","tides"]}]},{"gruppe":"Anfrage","zeilen":[{"fid":"anfrage","was":"Anfrage an das Haus","angabe":"Ein Zimmer, ein Tisch in einem der drei Restaurants oder eine Nachricht an das Haus.","beleg":"Ein Zimmer, ein Tisch in einem der drei Restaurants oder eine Nachricht an das Haus.","mehr":[],"quelle":"Website kontakt.html","woerter":["anfrage","anfragen","nachricht","schreiben","formular","reservieren","reservierung","tisch","inquiry","message","form","reserve","reservation"],"link":{"text":"Zur Anfrage","href":"/tide-werkbank/werkzeuge/kontakt.html"}}]}]},{"bereich":"Zimmer","gruppen":[{"gruppe":"Vier Zimmerarten","zeilen":[{"fid":"zimmer","was":"Die Zimmer","angabe":"18 Elbzimmer, 8 Strandzimmer, 4 Steghäuser über dem Wasser und 2 Lotsensuiten im obersten Geschoss. Jedes sieht auf die Elbe und die Schiffe zum Hafen.","beleg":"18 Elbzimmer, 8 Strandzimmer, 4 Steghäuser über dem Wasser und 2 Lotsensuiten im obersten Geschoss. Jedes sieht auf die Elbe und die Schiffe zum Hafen.","mehr":[],"quelle":"Website zimmer.html","woerter":["zimmer","zimmerarten","zimmerart","schlafen","übernachten","übernachtung","blick","aussicht","elbblick","rooms","room","view","stay"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"elbzimmer","was":"Elbzimmer","angabe":"Erstes und zweites Geschoss · 18 Zimmer · 38 m² · Glasfront über die ganze Breite, Balkon mit Teakdeck, das Bett zum Fenster gestellt, freistehende Wanne am Glas. Beispielpreis ab 390 € je Nacht für zwei Personen mit Frühstück","beleg":"Erstes und zweites Geschoss · 18 Zimmer · 38 m²","mehr":["Glasfront über die ganze Breite, Balkon mit Teakdeck, das Bett zum Fenster gestellt, freistehende Wanne am Glas.","ab 390 € je Nacht für zwei Personen mit Frühstück"],"quelle":"Website zimmer.html","woerter":["elbzimmer","balkon","wanne","badewanne","glasfront","bett","balcony","bathtub"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"strandzimmer","was":"Strandzimmer","angabe":"Erdgeschoss · 8 Zimmer · 46 m² · Terrasse direkt auf dem Sand, Aussendusche aus Messing, Kopfteil aus Banig-Geflecht, Schiebeläden aus Capiz vor dem Glas. Beispielpreis ab 480 € je Nacht für zwei Personen mit Frühstück","beleg":"Erdgeschoss · 8 Zimmer · 46 m²","mehr":["Terrasse direkt auf dem Sand, Aussendusche aus Messing, Kopfteil aus Banig-Geflecht, Schiebeläden aus Capiz vor dem Glas.","ab 480 € je Nacht für zwei Personen mit Frühstück"],"quelle":"Website zimmer.html","woerter":["strandzimmer","strand","terrasse","sand","erdgeschoss","aussendusche","dusche","beach","terrace","shower"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"steghaus","was":"Steghaus","angabe":"Am Ende des Stegs · 4 Häuser · 72 m² · Am Ende des Stegs auf Pfählen über dem Wasser, unter Reet. Terrasse mit beheiztem Becken, Glasboden im Wohnraum, bei Niedrigwasser sieht man den Grund. Beispielpreis ab 950 € je Nacht für zwei Personen mit Frühstück","beleg":"Am Ende des Stegs · 4 Häuser · 72 m²","mehr":["Am Ende des Stegs auf Pfählen über dem Wasser, unter Reet. Terrasse mit beheiztem Becken, Glasboden im Wohnraum, bei Niedrigwasser sieht man den Grund.","ab 950 € je Nacht für zwei Personen mit Frühstück"],"quelle":"Website zimmer.html","woerter":["steghaus","steghäuser","pfählen","wasser","glasboden","becken","pool","beheizt","reet","overwater","villa","stilt"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"lotsensuite","was":"Lotsensuite","angabe":"Oberstes Geschoss · 2 Suiten · 110 m² · Oberstes Geschoss, Fenster nach drei Seiten: elbaufwärts zum Hafen, elbabwärts nach Blankenese. Dachterrasse, eigene Sauna, Fernglas am Fenster. Beispielpreis ab 1.800 € je Nacht für zwei Personen mit Frühstück","beleg":"Oberstes Geschoss · 2 Suiten · 110 m²","mehr":["Oberstes Geschoss, Fenster nach drei Seiten: elbaufwärts zum Hafen, elbabwärts nach Blankenese. Dachterrasse, eigene Sauna, Fernglas am Fenster.","ab 1.800 € je Nacht für zwei Personen mit Frühstück"],"quelle":"Website zimmer.html","woerter":["lotsensuite","lotsensuiten","suite","suiten","dachterrasse","fernglas","blankenese","grösste","rooftop"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"preise","was":"Zimmer und Preise","angabe":"Beispielpreise je Nacht für zwei Personen mit Frühstück.\n- Elbzimmer: 38 m² · 18 Zimmer · ab 390 €\n- Strandzimmer: 46 m² · 8 Zimmer · ab 480 €\n- Steghaus: 72 m² · 4 Häuser · ab 950 €\n- Lotsensuite: 110 m² · 2 Suiten · ab 1.800 €","beleg":"Preise je Nacht für zwei Personen mit Frühstück.","mehr":[],"quelle":"Website index.html","woerter":["preis","preise","kosten","kostet","kosta","teuer","günstig","euro","nacht","übernachtung","inklusive","price","prices","cost","rate","rates","night"],"link":{"text":"Die Zimmer","href":"/tide-werkbank/werkzeuge/zimmer.html"}},{"fid":"anfrage-zimmer","was":"Ein Zimmer anfragen","angabe":"Anreise, Nächte und Zimmerart wählen Sie im Formular.","beleg":"Anreise, Nächte und Zimmerart wählen Sie im Formular.","mehr":[],"quelle":"Website zimmer.html","woerter":["buchen","buchung","anfragen","anfrage","reservieren","verfügbar","frei","formular","nächte","book","booking","availability","available"],"link":{"text":"Zur Anfrage","href":"/tide-werkbank/werkzeuge/kontakt.html"}}]},{"gruppe":"Licht","zeilen":[{"fid":"licht-abend","was":"Licht am Abend","angabe":"Die Sonne geht elbabwärts unter. Danach brennen Leuchten in Sitzhöhe mit 2.700 Kelvin, an der Decke hängen keine Strahler. Am Steg stehen Laternen alle zehn Meter.","beleg":"Die Sonne geht elbabwärts unter. Danach brennen Leuchten in Sitzhöhe mit 2.700 Kelvin, an der Decke hängen keine Strahler. Am Steg stehen Laternen alle zehn Meter.","mehr":[],"quelle":"Website zimmer.html","woerter":["licht","abend","sonnenuntergang","leuchten","lampen","laternen","light","evening","sunset","lamps"],"braucht":["licht","leuchten","lampen","kelvin","strahler","laternen","light","lamps"]},{"fid":"licht-nacht","was":"In der Nacht","angabe":"Schiffe und Terminal gegenüber sind die ganze Nacht beleuchtet. Die Zimmer haben gefütterte Leinenvorhänge zum Verdunkeln und Leselampen an Messingarmen.","beleg":"Schiffe und Terminal gegenüber sind die ganze Nacht beleuchtet. Die Zimmer haben gefütterte Leinenvorhänge zum Verdunkeln und Leselampen an Messingarmen.","mehr":[],"quelle":"Website zimmer.html","woerter":["nacht","dunkel","verdunkeln","verdunkelung","vorhänge","vorhang","schlafen","ruhig","leselampe","dark","curtains","blackout","sleep"],"braucht":["dunkel","verdunkeln","verdunkelung","vorhänge","vorhang","leselampe","leselampen","beleuchtet","dark","curtains","blackout"]}]},{"gruppe":"Bäder","zeilen":[{"fid":"baeder","was":"Bäder aus Naturstein","angabe":"An den Wänden Kalkputz mit Sand vom Ufer, er nimmt Feuchtigkeit auf und gibt sie wieder ab. Tücher und Bettwäsche aus ungefärbtem Leinen.\n- Zwei Steinbecken vor dem Fenster zur Elbe.\n- Waschtisch aus Fels mit Lichtfuge.\n- Dusche aus Naturstein.","beleg":"An den Wänden Kalkputz mit Sand vom Ufer, er nimmt Feuchtigkeit auf und gibt sie wieder ab. Tücher und Bettwäsche aus ungefärbtem Leinen.","mehr":[],"quelle":"Website spa.html","woerter":["bad","bäder","badezimmer","naturstein","leinen","bettwäsche","handtücher","tücher","bathroom","linen","towels"],"braucht":["bad","bäder","badezimmer","naturstein","leinen","bettwäsche","handtücher","tücher","waschtisch","bathroom","linen","towels"]}]}]},{"bereich":"Restaurants","gruppen":[{"gruppe":"Drei Restaurants","zeilen":[{"fid":"restaurants","was":"Drei Restaurants","angabe":"KINILAW, MARISMA und ARVE kochen im Haus, jedes mit eigener Küche: roher Fisch aus Nord- und Ostsee, Tapas an der Marmortheke, ein Menü am Abend zwischen Arvenholz.","beleg":"KINILAW, MARISMA und ARVE kochen im Haus, jedes mit eigener Küche: roher Fisch aus Nord- und Ostsee, Tapas an der Marmortheke, ein Menü am Abend zwischen Arvenholz.","mehr":[],"quelle":"Website restaurants.html","woerter":["restaurant","restaurants","essen","küche","abendessen","speisen","gastronomie","restaurant","food","dinner","eat","dining"],"link":{"text":"Restaurants","href":"/tide-werkbank/werkzeuge/restaurants.html"}}]},{"gruppe":"KINILAW","zeilen":[{"fid":"kinilaw","was":"KINILAW","angabe":"KINILAW. Philippinisch. Roher Fisch aus Nord- und Ostsee, mariniert mit Calamansi, Kokosessig und Kokosmilch, angerichtet in weiten Steinzeugschalen. Tische unter den Arkaden, im Sommer auch auf dem Sand.","beleg":"KINILAW. Philippinisch.","mehr":["Roher Fisch aus Nord- und Ostsee, mariniert mit Calamansi, Kokosessig und Kokosmilch, angerichtet in weiten Steinzeugschalen.","Tische unter den Arkaden, im Sommer auch auf dem Sand."],"quelle":"Website index.html","woerter":["kinilaw","philippinisch","philippinen","roh","roher","fisch","calamansi","kokos","arkaden","filipino","raw","fish"],"link":{"text":"Zu KINILAW","href":"/tide-werkbank/werkzeuge/restaurants.html"}},{"fid":"kinilaw-karte","was":"Die Karte von KINILAW","angabe":"Auf der Karte:\n- CLOUD 9: Tuba\n- JACKING HORSE: Sinuglaw\n- ÖVELGÖNNE: Gata\n- LANDUNGSBRÜCKEN: Kilawen\n- ROCK ISLAND: Puso\n- TUASON: Kurat","beleg":"Die Karte.","mehr":[],"quelle":"Website restaurants.html","woerter":["karte","speisekarte","gerichte","gericht","kinilaw","menu","dishes"],"link":{"text":"Zu KINILAW","href":"/tide-werkbank/werkzeuge/restaurants.html"}},{"fid":"kinilaw-namen","was":"Die Namen der Gerichte","angabe":"Die Gerichte heissen nach Orten auf Siargao und in Hamburg, von CLOUD 9 bis ÖVELGÖNNE.","beleg":"Die Gerichte heissen nach Orten auf Siargao und in Hamburg, von CLOUD 9 bis ÖVELGÖNNE.","mehr":[],"quelle":"Website restaurants.html","woerter":["namen","name","heissen","heisst","benannt","names","called"],"braucht":["namen","name","heissen","heisst","benannt","names","called"]}]},{"gruppe":"MARISMA","zeilen":[{"fid":"marisma","was":"MARISMA","angabe":"MARISMA. Spanisch. Spanisch für das Marschland am Meer, das die Tide überflutet. Tapas an einer langen Theke aus Marmor: Jamón ibérico vom Messer, Gambas al ajillo, Pulpo, Croquetas, dazu Sherry aus dem Fass.","beleg":"MARISMA. Spanisch. Spanisch für das Marschland am Meer, das die Tide überflutet.","mehr":["Tapas an einer langen Theke aus Marmor: Jamón ibérico vom Messer, Gambas al ajillo, Pulpo, Croquetas, dazu Sherry aus dem Fass."],"quelle":"Website index.html","woerter":["marisma","spanisch","spanien","tapas","theke","jamón","jamon","gambas","pulpo","croquetas","sherry","spanish"],"link":{"text":"Zu MARISMA","href":"/tide-werkbank/werkzeuge/restaurants.html"}},{"fid":"marisma-raum","was":"Der Raum von MARISMA","angabe":"Räuchereiche, Terrakotta, grüne Fliesen.","beleg":"Räuchereiche, Terrakotta, grüne Fliesen.","mehr":[],"quelle":"Website restaurants.html","woerter":["raum","einrichtung","fliesen","terrakotta","räuchereiche","marisma","room","interior"],"braucht":["raum","räume","einrichtung","fliesen","terrakotta","räuchereiche","aussehen","room","interior"]}]},{"gruppe":"ARVE","zeilen":[{"fid":"arve","was":"ARVE","angabe":"ARVE. Schweiz. Sieben Tische, ein Menü am Abend, Käsewagen mit Gruyère und Tête de Moine, Weine vom Genfersee und aus dem Wallis, Schokolade zum Schluss.","beleg":"ARVE. Schweiz. Sieben Tische, ein Menü am Abend, Käsewagen mit Gruyère und Tête de Moine, Weine vom Genfersee und aus dem Wallis, Schokolade zum Schluss.","mehr":[],"quelle":"Website index.html","woerter":["arve","schweiz","schweizer","menü","käse","käsewagen","gruyère","gruyere","wein","weine","schokolade","swiss","cheese","wine"],"link":{"text":"Zu ARVE","href":"/tide-werkbank/werkzeuge/restaurants.html"}},{"fid":"arve-name","was":"Der Name ARVE","angabe":"Benannt nach der Arve, der Zirbelkiefer der Alpen; ihr Holz täfelt den Raum.","beleg":"Benannt nach der Arve, der Zirbelkiefer der Alpen; ihr Holz täfelt den Raum.","mehr":[],"quelle":"Website restaurants.html","woerter":["arve","name","benannt","zirbe","zirbelkiefer","holz","alpen","raum","pine","wood"],"braucht":["name","heisst","benannt","zirbe","zirbelkiefer","arvenholz","named","pine"]}]},{"gruppe":"Frühstück","zeilen":[{"fid":"fruehstueck","was":"Frühstück auf der Strandterrasse","angabe":"Zum Frühstück gibt es Franzbrötchen. Vor dem Tisch fahren die Schiffe zum Hafen.","beleg":"Zum Frühstück gibt es Franzbrötchen. Vor dem Tisch fahren die Schiffe zum Hafen.","mehr":[],"quelle":"Website restaurants.html","woerter":["frühstück","frühstücken","franzbrötchen","strandterrasse","morgens","breakfast"],"link":{"text":"Restaurants","href":"/tide-werkbank/werkzeuge/restaurants.html"},"braucht":["frühstück","frühstücken","franzbrötchen","breakfast"]}]}]},{"bereich":"Bar am Steg","gruppen":[{"gruppe":"Am Ende des Stegs","zeilen":[{"fid":"bar","was":"Die Bar am Steg","angabe":"Unter Reet am Ende des Stegs, 80 Meter draussen auf der Elbe. 24 Plätze an einem Tresen aus Teak, geöffnet von 16 Uhr bis Mitternacht.","beleg":"Unter Reet am Ende des Stegs, 80 Meter draussen auf der Elbe. 24 Plätze an einem Tresen aus Teak, geöffnet von 16 Uhr bis Mitternacht.","mehr":[],"quelle":"Website bar.html","woerter":["bar","tresen","plätze","sitzplätze","reet","steg","drink","drinks","seats"],"link":{"text":"Zur Bar","href":"/tide-werkbank/werkzeuge/bar.html"}},{"fid":"bar-zeiten","was":"Von 16 Uhr bis Mitternacht","angabe":"Von 16 Uhr bis Mitternacht. Die Bar öffnet am Nachmittag und schliesst um Mitternacht.","beleg":"Von 16 Uhr bis Mitternacht.","mehr":["Die Bar öffnet am Nachmittag und schliesst um Mitternacht."],"quelle":"Website bar.html","woerter":["offen","geöffnet","öffnungszeiten","öffnen","öffnet","schliessen","schliesst","geschlossen","uhr","uhrzeit","wann","zeit","zeiten","bis","open","opening","hours","close","closing","closed","time","when","until","bar","mitternacht","nachmittag","abends","heute","midnight","tonight"],"link":{"text":"Zur Bar","href":"/tide-werkbank/werkzeuge/bar.html"},"braucht":["bar","tresen"]},{"fid":"getraenke","was":"Am Tresen","angabe":"Getränke von den Philippinen und aus Hamburg.\n- Calamansi: Getränke mit Calamansi\n- Kokoswasser: Frisches Kokoswasser\n- Tuba: Palmwein, wie er auf Siargao getrunken wird\n- Rum: Philippinischer Rum\n- Bier: Aus Hamburger Brauereien\n- Lambanog: Kokosschnaps aus Quezon\n- Salabat: Heisser Ingwertee\n- Sago't Gulaman: Braunzucker, Tapioka und Gelee auf Eis","beleg":"Getränke von den Philippinen und aus Hamburg.","mehr":[],"quelle":"Website bar.html","woerter":["getränke","getränk","trinken","karte","bier","rum","schnaps","tee","kokoswasser","calamansi","tuba","drinks","beer"],"link":{"text":"Zur Bar","href":"/tide-werkbank/werkzeuge/bar.html"}},{"fid":"glaswaende","was":"Zum Sonnenuntergang","angabe":"Die Sonne geht elbabwärts unter. Zum Sonnenuntergang schiebt die Bar ihre Glaswände ganz auf.","beleg":"Die Sonne geht elbabwärts unter. Zum Sonnenuntergang schiebt die Bar ihre Glaswände ganz auf.","mehr":[],"quelle":"Website bar.html","woerter":["sonnenuntergang","sonne","glaswände","glas","draussen","abend","sunset","outside"],"braucht":["sonnenuntergang","glaswände","sunset"]}]}]},{"bereich":"Spa","gruppen":[{"gruppe":"Das Spa","zeilen":[{"fid":"spa","was":"Das Spa","angabe":"Ein Becken unter dem Gewölbe, eine Sauna am Steg und ein Aussenbad unter Segeltuch.","beleg":"Ein Becken unter dem Gewölbe, eine Sauna am Steg und ein Aussenbad unter Segeltuch.","mehr":[],"quelle":"Website spa.html","woerter":["spa","wellness","entspannen","entspannung","relax"],"link":{"text":"Zum Spa","href":"/tide-werkbank/werkzeuge/spa.html"}},{"fid":"raeume","was":"Die Räume","angabe":"Sechs Räume vom Becken unter dem Gewölbe bis zum Steg. Von der Sauna, der Fitness und vom Steg sieht man die Elbe.\n- Becken unter dem Gewölbe\n- Sauna am Steg\n- Aussenbad\n- Behandlungsraum\n- Fitness\n- Am Steg","beleg":"Sechs Räume vom Becken unter dem Gewölbe bis zum Steg. Von der Sauna, der Fitness und vom Steg sieht man die Elbe.","mehr":[],"quelle":"Website spa.html","woerter":["räume","raum","spa","wellness","rooms"],"link":{"text":"Zum Spa","href":"/tide-werkbank/werkzeuge/spa.html"}},{"fid":"schwimmen","was":"Schwimmen im Haus","angabe":"In der Elbe zu schwimmen ist wegen Strömung und Schiffswellen gefährlich. Geschwommen wird im Becken unter dem Gewölbe aus Kalkputz. Die vier Steghäuser haben auf ihrer Terrasse ein beheiztes Becken über dem Wasser.","beleg":"In der Elbe zu schwimmen ist wegen Strömung und Schiffswellen gefährlich. Geschwommen wird im Becken unter dem Gewölbe aus Kalkputz. Die vier Steghäuser haben auf ihrer Terrasse ein beheiztes Becken über dem Wasser.","mehr":[],"quelle":"Website index.html","woerter":["schwimmen","baden","elbe","pool","becken","schwimmbad","strömung","swim","swimming"],"link":{"text":"Zum Spa","href":"/tide-werkbank/werkzeuge/spa.html"}},{"fid":"lotsensauna","was":"Eine Sauna für sich","angabe":"Die zwei Lotsensuiten im obersten Geschoss haben eine eigene Sauna, eine Dachterrasse und Fenster nach drei Seiten.","beleg":"Die zwei Lotsensuiten im obersten Geschoss haben eine eigene Sauna, eine Dachterrasse und Fenster nach drei Seiten.","mehr":[],"quelle":"Website spa.html","woerter":["sauna","eigene","privat","private","lotsensuite","lotsensuiten","suite"],"link":{"text":"Lotsensuite","href":"/tide-werkbank/werkzeuge/zimmer.html"}}]},{"gruppe":"Sechs Räume","zeilen":[{"fid":"becken","was":"Becken unter dem Gewölbe","angabe":"Spa-Becken innen, das Gewölbe aus Kalkputz. Der Putz nimmt Feuchtigkeit auf und gibt sie wieder ab.","beleg":"Spa-Becken innen, das Gewölbe aus Kalkputz. Der Putz nimmt Feuchtigkeit auf und gibt sie wieder ab.","mehr":[],"quelle":"Website spa.html","woerter":["becken","pool","schwimmbad","schwimmbecken","innen","gewölbe","indoor"]},{"fid":"sauna","was":"Sauna am Steg","angabe":"Glasfront zur Elbe, vor der Scheibe fahren die Schiffe zum Hafen.","beleg":"Glasfront zur Elbe, vor der Scheibe fahren die Schiffe zum Hafen.","mehr":[],"quelle":"Website spa.html","woerter":["sauna","saunen","schwitzen","steg"]},{"fid":"aussenbad","was":"Aussenbad","angabe":"Steinwanne und Olivenbaum unter Segeltuch.","beleg":"Steinwanne und Olivenbaum unter Segeltuch.","mehr":[],"quelle":"Website spa.html","woerter":["aussenbad","draussen","steinwanne","segeltuch","outdoor","bath"]},{"fid":"behandlung","was":"Behandlungsraum","angabe":"Ein Raum mit rundem Fenster ins Grüne.","beleg":"Ein Raum mit rundem Fenster ins Grüne.","mehr":[],"quelle":"Website spa.html","woerter":["behandlung","behandlungen","behandlungsraum","treatment","treatments"]},{"fid":"fitness","was":"Fitness","angabe":"Geräte aus Holz vor dem Glas zur Elbe.","beleg":"Geräte aus Holz vor dem Glas zur Elbe.","mehr":[],"quelle":"Website spa.html","woerter":["fitness","fitnessraum","fitnessstudio","gym","sport","training","trainieren","geräte","workout"]},{"fid":"am-steg","was":"Am Steg","angabe":"Matten auf den Planken am Morgen, die Elbe im Dunst.","beleg":"Matten auf den Planken am Morgen, die Elbe im Dunst.","mehr":[],"quelle":"Website spa.html","woerter":["matten","matte","morgen","planken","mat"],"braucht":["matten","matte","mat","mats"]}]}]},{"bereich":"Steg","gruppen":[{"gruppe":"80 Meter in die Elbe","zeilen":[{"fid":"steg","was":"Der Steg","angabe":"80 Meter Steg aus Teak, ohne Lack verlegt. An der Luft werden die Planken silbergrau.","beleg":"Meter Steg aus Teak, ohne Lack verlegt. An der Luft werden die Planken silbergrau.","mehr":[],"quelle":"Website index.html","woerter":["steg","teak","planken","lang","meter","pier","jetty","boardwalk"]},{"fid":"steghaeuser","was":"Neben der Bar schlafen","angabe":"Die vier Steghäuser stehen neben der Bar auf Pfählen über dem Wasser, mit Terrasse und beheiztem Becken.","beleg":"Die vier Steghäuser stehen neben der Bar auf Pfählen über dem Wasser, mit Terrasse und beheiztem Becken.","mehr":[],"quelle":"Website bar.html","woerter":["steghaus","steghäuser","neben","bar","pfählen","wasser","terrasse"],"link":{"text":"Steghaus ansehen","href":"/tide-werkbank/werkzeuge/zimmer.html"},"braucht":["steghaus","steghäuser","neben"]},{"fid":"laternen","was":"Laternen am Steg","angabe":"10 Meter liegen zwischen zwei Laternen, am Abend leuchten sie den Steg entlang.","beleg":"Meter liegen zwischen zwei Laternen, am Abend leuchten sie den Steg entlang.","mehr":[],"quelle":"Website index.html","woerter":["laternen","laterne","licht","abend","beleuchtet","lanterns","lights"],"braucht":["laternen","laterne","lanterns"]}]}]},{"bereich":"Anreise","gruppen":[{"gruppe":"Drei Wege zum Strand","zeilen":[{"fid":"lage","was":"Lage","angabe":"Am Elbstrand von Övelgönne, Hamburg-Othmarschen","beleg":"Am Elbstrand von Övelgönne, Hamburg-Othmarschen","mehr":[],"quelle":"Website kontakt.html","woerter":["wo","lage","liegt","liegen","ort","stadtteil","othmarschen","övelgönne","hamburg","where","location","located","area"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"},"braucht":["wo","lage","liegt","liegen","stadtteil","othmarschen","where","location","located"]},{"fid":"faehre","was":"Mit der Fähre","angabe":"HADAG-Fähre 62 ab Landungsbrücken bis zum Anleger Neumühlen/Övelgönne, von dort wenige Minuten zu Fuss am Strand entlang.","beleg":"HADAG-Fähre 62 ab Landungsbrücken bis zum Anleger Neumühlen/Övelgönne, von dort wenige Minuten zu Fuss am Strand entlang.","mehr":[],"quelle":"Website anreise.html","woerter":["fähre","faehre","schiff","hadag","62","landungsbrücken","anleger","neumühlen","anreise","anreisen","kommen","hinkommen","ankommen","weg","ferry","boat","arrive","get","getting"],"link":{"text":"Anreise","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"bus","was":"Mit dem Bus","angabe":"Bus 112 hält ebenfalls in Neumühlen. Von dort geht es wie von der Fähre zu Fuss weiter.","beleg":"Bus 112 hält ebenfalls in Neumühlen. Von dort geht es wie von der Fähre zu Fuss weiter.","mehr":[],"quelle":"Website anreise.html","woerter":["bus","112","haltestelle","neumühlen","öffentlich","öffentliche","nahverkehr","anreise","public","transport"],"link":{"text":"Anreise","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"zu-fuss","was":"Zu Fuss am Strand","angabe":"Vom Anleger Neumühlen elbabwärts den Strand entlang, wenige Minuten bis zum Haus.","beleg":"Vom Anleger Neumühlen elbabwärts den Strand entlang, wenige Minuten bis zum Haus.","mehr":[],"quelle":"Website anreise.html","woerter":["fuss","laufen","gehen","spazieren","minuten","weit","entfernt","strand","walk","walking","far"],"link":{"text":"Anreise","href":"/tide-werkbank/werkzeuge/anreise.html"},"braucht":["fuss","laufen","gehen","spazieren","weit","entfernt","walk","walking","far"]}]}]},{"bereich":"Umgebung","gruppen":[{"gruppe":"Am Ufer der Elbe","zeilen":[{"fid":"umgebung","was":"Övelgönne, am Elbstrand","angabe":"Elbabwärts vom Museumshafen Oevelgönne und dem Anleger Neumühlen, gegenüber der Containerterminal Burchardkai. Die Schiffe zum und vom Hafen fahren direkt vor dem Strand vorbei.","beleg":"Elbabwärts vom Museumshafen Oevelgönne und dem Anleger Neumühlen, gegenüber der Containerterminal Burchardkai. Die Schiffe zum und vom Hafen fahren direkt vor dem Strand vorbei.","mehr":[],"quelle":"Website index.html","woerter":["umgebung","nähe","gegend","schiffe","hafen","strand","elbstrand","nearby","around","surroundings"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"museumshafen","was":"Museumshafen Oevelgönne","angabe":"Am Anleger Neumühlen liegt der Museumshafen mit historischen Schiffen.","beleg":"Am Anleger Neumühlen liegt der Museumshafen mit historischen Schiffen.","mehr":[],"quelle":"Website anreise.html","woerter":["museumshafen","museum","historische","schiffe","oevelgönne","ship","ships"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"lotsenhaeuser","was":"Lotsenhäuser","angabe":"Am Fussweg Övelgönne stehen Häuser, in denen lange Lotsen und Kapitäne wohnten, manche mehrere hundert Jahre alt.","beleg":"Am Fussweg Övelgönne stehen Häuser, in denen lange Lotsen und Kapitäne wohnten, manche mehrere hundert Jahre alt.","mehr":[],"quelle":"Website anreise.html","woerter":["lotsenhäuser","lotsen","kapitäne","häuser","alt","fussweg","captains"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"himmelsleiter","was":"Himmelsleiter","angabe":"Eine Treppe mit 126 Stufen führt vom Strand den Geesthang hinauf zur Elbchaussee. Oben liegen Parks, Villen und die Restaurants der Elbvororte.","beleg":"Eine Treppe mit 126 Stufen führt vom Strand den Geesthang hinauf zur Elbchaussee. Oben liegen Parks, Villen und die Restaurants der Elbvororte.","mehr":[],"quelle":"Website anreise.html","woerter":["himmelsleiter","treppe","stufen","elbchaussee","parks","villen","elbvororte","stairs"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"}},{"fid":"werften","was":"Alte Werften","angabe":"Am Strand von Övelgönne lagen früher Schiffswerften. Bei Niedrigwasser sieht man noch die Holzstämme, über die die Schiffe zu Wasser gelassen wurden.","beleg":"Am Strand von Övelgönne lagen früher Schiffswerften. Bei Niedrigwasser sieht man noch die Holzstämme, über die die Schiffe zu Wasser gelassen wurden.","mehr":[],"quelle":"Website anreise.html","woerter":["werft","werften","schiffswerften","geschichte","früher","holzstämme","history","shipyard"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"},"braucht":["werft","werften","schiffswerften","holzstämme","shipyard","shipyards"]},{"fid":"burchardkai","was":"Burchardkai","angabe":"Am anderen Ufer liegt der Containerterminal Burchardkai mit 30 Containerbrücken. Die Schiffe zum und vom Hafen fahren direkt vor dem Strand vorbei.","beleg":"Am anderen Ufer liegt der Containerterminal Burchardkai mit 30 Containerbrücken. Die Schiffe zum und vom Hafen fahren direkt vor dem Strand vorbei.","mehr":[],"quelle":"Website anreise.html","woerter":["burchardkai","container","containerterminal","containerbrücken","terminal","gegenüber","kräne","cranes"],"link":{"text":"Anreise und Umgebung","href":"/tide-werkbank/werkzeuge/anreise.html"}}]}]}]},"haus":{"_hinweis":"Hausangaben für Guests (gelesen über _bau/hausdatei.py von reception.py, _bau/haus_js_bau.py, _bau/ohne_server_bau.py). Prüfung 07.12.2026 reception-F71: vorher fest im Code. reception-F75: Name und Ansprechperson stehen nur in der gemeinsamen Hausdatei ../_haus/haus.json (Abschnitt «haus»); hier steht, was Guests allein braucht.","zeitzone":"Europe/Berlin","bereich_antworten":"Vom Haus beantwortet","karten_start":[{"titel":"Zimmer","zeile":"Vier Zimmerarten","frage":"Welche Zimmer gibt es?"},{"titel":"Bar am Steg","zeile":"16 bis 24 Uhr","frage":"Wann hat die Bar geöffnet?"},{"titel":"Restaurants","zeile":"KINILAW · MARISMA · ARVE","frage":"Welche Restaurants gibt es?"},{"titel":"Anreise","zeile":"Fähre 62 und Bus 112","frage":"Wie komme ich zu Ihnen?"}],"chat_start":"Zimmer und Preise, die drei Restaurants, die Bar am Steg, das Spa und die Anreise.","themen":[["Feiern","feier|hochzeit|geburtstag|jubiläum|firmenfeier|tagung|veranstaltung|\\bevent|mieten|gesellschaft|party|wedding|birthday|celebrat|conference"],["Zimmer","zimmer|steghaus|steghäus|suite|übernacht|\\bnacht\\b|nächte|\\bbett|kinder|\\bkind|baby|hund|haustier|check-?in|check-?out|\\broom|\\bstay|\\bnights?\\b|\\bbed\\b|\\bkids?\\b|child|\\bdog|\\bpets?\\b"],["Restaurants","kinilaw|marisma|\\barve|restaurant|essen|frühstück|\\btisch|menü|speisekarte|gericht|tapas|vegan|vegetar|allerg|gluten|breakfast|dinner|lunch|\\bfood|\\beat\\b|\\btable"],["Anreise","fähre|faehre|\\bbus\\b|bahn|anreise|anfahrt|parken|parkpl|\\bauto\\b|taxi|flughafen|\\bwo\\b|adresse|ferry|parking|\\bcar\\b|airport|address|direction|get there"],["Bar & Steg","\\bbar\\b|\\bsteg|cocktail|getränk|\\bbier|\\bwein|trinken|\\bdrinks?\\b|\\bbeer|\\bwine"],["Spa","\\bspa\\b|sauna|becken|\\bpool|schwimm|massage|behandlung|fitness|wellness|\\bswim|\\bgym|treatment"],["Buchung & Preise","buch|reserv|preis|kost|zahl|storn|gutschein|\\bbook|price|\\bcost|\\bpay|cancel|voucher"],["Kontakt","telefon|anruf|e-?mail|nummer|erreich|\\bphone|\\bcall\\b|contact"]],"fotos":{"_hinweis":"Fotos der Website (website/assets/bild/bNN-<breite>.webp) für Guests; reception-F72: vorher fest in reception.js. pool = Reihe für Bilder ohne Thema; ansicht = Kopf-Foto je Ansicht; thema = drei Fotos je Thema der Fragen (das erste ist das Foto des Themas); bereich = Foto und Zeichen je Bereich des Grundwissens. bereich_frei = Fotos für neue Bereiche, die das Haus anlegt.","pool":["b08","b25","b27","b09","b18","b19","b29","b24","b31","b10","b02","b05","b04","b06","b07","b12","b14","b16","b34","b36","b30","b01","b13","b17","b22","b28","b33","b03","b11","b15","b20","b21","b23","b26","b32","b35"],"ansicht":{"eingang":"b25-800","gefragt":"b30-800","nachgetragen":"b10-1200","wissen":"b24-1200","chat":"b09-1200"},"thema":{"Feiern":["b09","b34","b12"],"Zimmer":["b25","b05","b19"],"Restaurants":["b02","b16","b14"],"Anreise":["b31","b27","b24"],"Bar & Steg":["b04","b07","b18"],"Spa":["b29","b30","b06"],"Buchung & Preise":["b10","b08","b36"],"Kontakt":["b18","b10","b22"],"Other questions":["b24","b33","b28"]},"bereich":{"Das Haus":"b08","Zimmer":"b05","Restaurants":"b02","Bar am Steg":"b09","Spa":"b29","Steg":"b04","Anreise":"b31","Umgebung":"b24","Vom Haus beantwortet":"b10"},"bereich_zeichen":{"Das Haus":"haus","Zimmer":"bett","Restaurants":"menu","Bar am Steg":"glas","Spa":"welle","Steg":"steg","Anreise":"boot","Umgebung":"pin"},"bereich_frei":["b06","b07","b12","b14","b16","b18","b30","b36"],"stellen":{"_hinweis":"Feste Stellen in Guests (reception-F72 Nachprüfung): start = Kopf von Overview, wartet/ohne_antwort = Karten «Waiting for you», antworten/fassungen/veroeffentlichen = drei Wege unten, weg = fünf Schritte «How a question travels», vorschlaege = Tafel Suggestions, ersatz = Kopf ohne eigenes Foto, standard = Bild ohne Thema, zeilen = Foto je Zeile des Grundwissens. Werte unverändert aus reception.js übernommen.","start":"b27-1800","wartet":"b18","ohne_antwort":"b19","antworten":"b34","fassungen":"b12","veroeffentlichen":"b33","weg":["b36","b16","b14","b10","b07"],"vorschlaege":"b18","ersatz":"b08-1200","standard":"b08","zeilen":{"haus":"b08","bau":"b24","bauweise":"b30","gastgeber":"b10","tide":"b31","anfrage":"b18","zimmer":"b25","elbzimmer":"b05","strandzimmer":"b06","steghaus":"b04","lotsensuite":"b19","preise":"b36","anfrage-zimmer":"b10","licht-abend":"b27","licht-nacht":"b09","baeder":"b29","restaurants":"b02","kinilaw":"b34","kinilaw-karte":"b01","kinilaw-namen":"b13","marisma":"b12","marisma-raum":"b16","arve":"b14","arve-name":"b17","fruehstueck":"b36","bar":"b09","bar-zeiten":"b27","getraenke":"b07","glaswaende":"b04","spa":"b29","raeume":"b30","schwimmen":"b31","lotsensauna":"b19","becken":"b29","sauna":"b04","aussenbad":"b30","behandlung":"b10","fitness":"b08","am-steg":"b27","steg":"b27","laternen":"b09","steghaeuser":"b04","lage":"b24","faehre":"b31","bus":"b27","zu-fuss":"b18","umgebung":"b24","museumshafen":"b31","lotsenhaeuser":"b08","himmelsleiter":"b30","werften":"b18","burchardkai":"b34"},"_hinweis_tide":"TIDE 13.12.2026: Fotoplätze bNN zeigen TIDE-Fotos (werk/fotos.py). In der Übersicht steht kein Foto zweimal."}},"_hinweis_tide":"TIDE 13.12.2026: Themen der Fragen wie in der Zentrale (Anreise, Zimmer, Restaurants, Feiern, dazu Bar & Steg, Spa, Buchung & Preise, Kontakt), Bereiche und Fotos für TIDE. Ansprechperson nicht belegt: Bereich der eigenen Antworten ohne Namen. Zeitzone Hamburg.","leiste_fakten":[["pin","Övelgönne, am Elbstrand"],["boot","Fähre 62 bis Neumühlen/Övelgönne"]]},"zahlen":"beispiel","stand":{"zeit":"2026-12-13T07:58:22+01:00","fassung":0,"notiz":"Erste Veröffentlichung: Antworten der Website","daten":{"team":{},"eintraege":[],"nachgetragen":[],"karten":[{"titel":"Zimmer","zeile":"Vier Zimmerarten","frage":"Welche Zimmer gibt es?"},{"titel":"Bar am Steg","zeile":"16 bis 24 Uhr","frage":"Wann hat die Bar geöffnet?"},{"titel":"Restaurants","zeile":"KINILAW · MARISMA · ARVE","frage":"Welche Restaurants gibt es?"},{"titel":"Anreise","zeile":"Fähre 62 und Bus 112","frage":"Wie komme ich zu Ihnen?"}]}}};
  var LS = null;
  try { if (window.TS_SICHER && TS_SICHER.speicher) LS = TS_SICHER.speicher('tide-reception-ohne:'); } catch (e) { LS = null; }
  var MEM = {};
  function sk(k) { return 'tide-reception-ohne:' + k; }
  function ablage(k) { if (MEM[k] !== undefined) return MEM[k]; var v = null; try { v = LS ? LS.getItem(sk(k)) : null; } catch (e) { v = null; } return v; }
  /* Prüfung 07.12.2026 reception-N2: während eines Schreibwegs merkt sich JOURNAL den alten Wert jedes Schlüssels. Behält der Browser die Änderung nicht
     (Speicher voll oder gesperrt, TS_SICHER meldet dauerhaft() = false), wird alles zurückgesetzt und der Weg antwortet mit STORAGE statt «Saved». */
  var JOURNAL = null;
  function ablegen(k, v) {
    if (JOURNAL && !(k in JOURNAL)) JOURNAL[k] = k in MEM ? MEM[k] : (function () { try { return LS ? LS.getItem(sk(k)) : null; } catch (e) { return null; } })();
    MEM[k] = v; try { if (LS) { if (v === null) LS.removeItem(sk(k)); else LS.setItem(sk(k), v); } } catch (e) { /* nie blockieren */ }
  }
  function dauerhaft() { try { return !!(LS && LS.dauerhaft()); } catch (e) { return false; } }
  function zurueck(j, b) {
    Object.keys(j).forEach(function (k) {
      var v = j[k]; MEM[k] = v;
      try { if (LS) { if (v === null) LS.removeItem(sk(k)); else LS.still(sk(k), v); } } catch (e) { /* */ }
    });
    Object.keys(b).forEach(function (r) { if (b[r] === undefined) delete BLOBS[r]; else BLOBS[r] = b[r]; });
  }
  function allesWeg() { MEM = {}; try { if (LS) LS.leeren(); } catch (e) { /* */ } }

  // Marke der Beispiele: passt sie nicht (neuer Stand des Werkzeugs), gilt der alte Stand im Browser nicht mehr
  function kennung(d, laenge) {
    var s = JSON.stringify(sortiert(d === undefined ? null : d)), h1 = 0x811c9dc5, h2 = 0x01000193, h3 = 0x2545f491, h4 = 0x9e3779b9;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2246822507); h3 = Math.imul(h3 ^ c, 3266489909); h4 = Math.imul(h4 ^ c, 668265263); }
    return [h1, h2, h3, h4].map(function (h) { return ('0000000' + (h >>> 0).toString(16)).slice(-8); }).join('').slice(0, laenge || 16);
  }
  function sortiert(x) { if (Array.isArray(x)) return x.map(sortiert); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { o[k] = sortiert(x[k]); }); return o; } return x; }
  var MARKE = kennung(BSP, 12);
  function markePruefen() { if (ablage('marke') !== MARKE) { allesWeg(); ablegen('marke', MARKE); } }

  // ------------------------------------------------------------------ Schnittstelle wie weg.js (window.HAUS_WEG), Speicher im Browser
  var echtFetch = null, BASIS = '';
  function kopie(x) { return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function lies(k) { var v = ablage('e:' + k); if (v == null) return undefined; try { return JSON.parse(v); } catch (e) { return undefined; } }   // unlesbar: wie leer, die Beispiele kommen neu
  function schreib(k, wert) { ablegen('e:' + k, wert === undefined ? null : JSON.stringify(wert)); return true; }
  function weg(k) { ablegen('e:' + k, null); }
  var BLOBS = {};
  function dataZuBlob(d) {
    var m = /^data:([^;,]*)(;base64)?,(.*)$/.exec(d || ''); if (!m) return new Blob([]);
    var roh = m[2] ? atob(m[3]) : decodeURIComponent(m[3]), a = new Uint8Array(roh.length);
    for (var i = 0; i < roh.length; i++) a[i] = roh.charCodeAt(i);
    return new Blob([a], { type: m[1] || 'application/octet-stream' });
  }
  function alsDataUrl(blob) { return new Promise(function (ok, nein) { var r = new FileReader(); r.onload = function () { ok(r.result); }; r.onerror = nein; r.readAsDataURL(blob); }); }
  var BLOB_JOURNAL = null;
  function dateiAblegen(rel, blob, art) {
    if (BLOB_JOURNAL && !(rel in BLOB_JOURNAL)) BLOB_JOURNAL[rel] = BLOBS[rel];
    if (!(blob instanceof Blob)) blob = typeof blob === 'string' && /^data:/.test(blob) ? dataZuBlob(blob) : new Blob([blob], { type: art || 'application/octet-stream' });
    BLOBS[rel] = blob;
    return alsDataUrl(blob).then(function (d) { ablegen('f:' + rel, d); return true; }, function () { return true; });
  }
  function dateiHolen(rel) {
    if (BLOBS[rel]) return Promise.resolve(BLOBS[rel]);
    var d = ablage('f:' + rel);
    return Promise.resolve(d ? (BLOBS[rel] = dataZuBlob(d)) : null);
  }
  function dateiWeg(rel) { if (BLOB_JOURNAL && !(rel in BLOB_JOURNAL)) BLOB_JOURNAL[rel] = BLOBS[rel]; delete BLOBS[rel]; ablegen('f:' + rel, null); return Promise.resolve(true); }
  function antwort(daten, status, art) {
    status = status || 200;
    if (status === 204) return new Response(null, { status: 204 });
    if (daten instanceof Blob) return new Response(daten, { status: status, headers: { 'Content-Type': daten.type || art || 'application/octet-stream' } });
    if (typeof daten === 'string') return new Response(daten, { status: status, headers: { 'Content-Type': art || 'text/plain; charset=utf-8' } });
    return new Response(JSON.stringify(daten == null ? {} : daten), { status: status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
  }
  function fehler(status, stichwort, text, mehr) { var d = { ok: false, fehler: text, stichwort: stichwort }; for (var k in mehr || {}) d[k] = mehr[k]; return antwort(d, status); }
  function setzeStand(rel, daten) { schreib('stand:' + rel, daten); }
  function hashBytes(blob, laenge) {
    return blob.arrayBuffer().then(function (buf) {
      if (!(window.crypto && crypto.subtle)) { var u = new Uint8Array(buf), s = ''; for (var i = 0; i < u.length; i += 997) s += u[i]; return kennung(s + u.length, 40); }
      return crypto.subtle.digest('SHA-1', buf).then(function (d) { return Array.prototype.map.call(new Uint8Array(d), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); });
    }).then(function (h) { return h.slice(0, laenge || 40); });
  }
  function z2(n) { return ('0' + n).slice(-2); }
  function jetzt() { var d = new Date(); return d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate()) + 'T' + z2(d.getHours()) + ':' + z2(d.getMinutes()) + ':' + z2(d.getSeconds()); }
  function heute() { return jetzt().slice(0, 10); }
  /* Wege ab /tide-werkbank/werkzeuge/_werkzeuge/reception/, auch wenn das Werkzeug unter einer Unteradresse liegt (z. B. GitHub Pages /<repo>/…) */
  var STAMM = '/tide-werkbank/werkzeuge/_werkzeuge/reception/';
  function relativ(url) { var p = url.pathname; try { p = decodeURIComponent(p); } catch (e) { /* */ } var i = p.indexOf(STAMM); return i > 0 ? p.slice(i) : p; }
  function absolut(rel) { return BASIS + rel; }
  /* feste Beispiele statt Nachladen: steckbrief.json und der veröffentlichte Grundstand */
  function bspFetch(rel) {
    if (rel === STAMM + 'haus.json') return Promise.resolve(antwort(kopie(BSP.haus)));
    if (rel === '/tide-werkbank/werkzeuge/_werkzeuge/_haus/haus.json') return Promise.resolve(antwort({ zahlen: BSP.zahlen }));
    if (rel === STAMM + 'steckbrief.json') return Promise.resolve(antwort(kopie(BSP.steckbrief)));
    if (rel === STAMM + 'daten/wissen/stand.json') return Promise.resolve(antwort(kopie(BSP.stand)));
    return null;
  }
  var routen = [];
  function route(methode, muster, fn) { routen.push({ m: methode, re: muster, fn: fn }); }
  function hinweis() { /* der Hinweis steht im Werkzeug (reception.js) */ }
  var D = {
    aktiv: true, kurz: 'tide', basis: '', speicher: true, online: false,
    route: route, durchlassen: function () {}, antwort: antwort, fehler: fehler, stand: function (rel, ersatz) { var s = lies('stand:' + rel); return Promise.resolve(s !== undefined ? kopie(s) : kopie(ersatz)); },
    setzeStand: setzeStand, lies: lies, schreib: schreib, weg: weg, kopie: kopie, hinweis: hinweis, T: function (de, en) { return en; },
    dateiAblegen: dateiAblegen, dateiHolen: dateiHolen, dateiWeg: dateiWeg, alsDataUrl: alsDataUrl, dataZuBlob: dataZuBlob, dateien: function () { return Object.keys(BLOBS); },
    kennung: kennung, hashBytes: hashBytes, jetzt: jetzt, heute: heute, sortiert: sortiert,
    absolut: absolut, relativ: relativ, echtFetch: function (u, o) { var b = bspFetch(relativ(new URL(u, location.href))); return b || echtFetch(u, o); },
    schluessel: function () { return []; }, bereit: function () { return Promise.resolve(); }, senden: function () { return Promise.resolve({ ok: true }); },
    zuruecksetzen: function () { allesWeg(); return Promise.resolve(); }
  };

  function wegFetch(eingabe, optionen) {
    var anf;
    try { anf = (typeof Request !== 'undefined' && eingabe instanceof Request) ? eingabe : new Request(eingabe, optionen); }
    catch (e) { return echtFetch(eingabe, optionen); }
    var url = new URL(anf.url, location.href);
    if (url.origin !== location.origin) return echtFetch(eingabe, optionen);
    var methode = (anf.method || 'GET').toUpperCase(), rel = relativ(url), r = null, treffer = null;
    for (var i = 0; i < routen.length; i++) if ((routen[i].m === methode || (routen[i].m === 'GET' && methode === 'HEAD')) && (treffer = routen[i].re.exec(rel))) { r = routen[i]; break; }
    if (!r) {
      if (methode === 'GET') { var s = lies('stand:' + rel); if (s !== undefined) return Promise.resolve(antwort(s)); }
      return echtFetch(eingabe, optionen);
    }
    var schreibt = !(methode === 'GET' || methode === 'HEAD');
    var lesen = schreibt ? anf.text() : Promise.resolve('');
    var j = {}, bj = {};
    return lesen.then(function (t) {
      if (schreibt) { JOURNAL = j; BLOB_JOURNAL = bj; }
      var json = null; if (t) { try { json = JSON.parse(t); } catch (e) { /* */ } }
      var a = { methode: methode, pfad: rel, url: url, suche: url.searchParams, rumpf: t || '', json: json, formular: null, blob: null, treffer: treffer, kopf: anf.headers };
      return Promise.resolve().then(function () { return r.fn(a); }).then(function (erg) { return erg instanceof Response ? erg : antwort(erg); },
        function (e) { if (e instanceof Response) return e; try { console.warn('[ohne-server]', methode, rel, e); } catch (x) { /* */ } return fehler(500, 'weg', String(e && e.message || e)); })
        .then(function (res) {
          if (!schreibt) return res;
          JOURNAL = null; BLOB_JOURNAL = null;
          if (res.ok && (Object.keys(j).length || Object.keys(bj).length) && !dauerhaft()) {
            zurueck(j, bj);
            return antwort({ ok: false, stichwort: 'STORAGE', fehler: 'STORAGE · Not saved. This browser does not keep changes (its storage is full or blocked). Your text is still here: copy it before you leave the page.' }, 507);
          }
          return res;
        });
    });
  }

  function wegeLaden() {
    /* ---- Kopie aus unterbau/weg/wege/00-allgemein.js ---- */
  /* Allgemein: Fehlermelder der Werkzeuge (api/fehler, /studio/api/fehler) nehmen an und verwerfen, wie ein Server, der nur mitschreibt. */
  D.route('POST', /^\/studio\/api\/fehler$/, function () { return D.antwort(null, 204); });
  D.route('POST', /^\/_werkzeuge\/[a-z-]+\/api\/(fehler|fehler_leeren)$/, function () { return { ok: true }; });
  D.route('POST', /^\/api\/fehler$/, function () { return { ok: true }; });

/* ---- Kopie aus unterbau/weg/wege/reception.js ---- */
  /* Guests (reception) und der Chat der Gäste auf der Website: reception.py im Browser nachgebaut (29.11.2026).
     Ein Speicher für Werkzeug und Website (gleiche Adresse): Fragen aus dem Website-Chat (POST /reception/api/formular, Standard-ZIEL von chat.js)
     liegen unter «reception:fragen» / «reception:anfragen» und erscheinen im Werkzeug. «Publish» legt chat/antworten.json mit D.setzeStand ab;
     der Website-Chat liest ab dann diesen Stand. Fotos liegen im Demo-Cache unter api/bild?id=<id> (Vorschau) und nach «Publish» unter
     chat/bilder/<id>.jpg (Website-Chat). Kein Versand: der Antworttext an einen Gast wird nur gespeichert, wie am Server.
     Ausgangsdaten: steckbrief.json und daten/wissen/stand.json des statischen Stands (Ersatz: api/wissen und api/ueberblick). */
  (function () {
    var R = '/tide-werkbank/werkzeuge/_werkzeuge/reception/';
    var NAME = "TIDE", PERSON = "", ZONE_U = "Europe/Berlin", ZONE = ZONE_U || 'Europe/Berlin';
    /* Hausangaben wie reception.py (hausdatei.py): Bereich der eigenen Antworten, Themen der Fragen und Zeitzone aus reception/haus.json,
       Zahlen-Schalter aus _haus/haus.json; gesetzt in basis(). Ohne Datei: «Answered by …» und keine Themen (alles «Other questions»), wie am Server. */
    var BEREICH_ANTWORTEN = 'Answered by ' + (PERSON || NAME), THEMEN = [], ZAHLEN = 'echt';
    /* Muster der Themen sind Python-re-Muster: \b ist dort eine Unicode-Wortgrenze (ß, ä … sind Wortzeichen), in JS ohne Umbau nur ASCII.
       Darum \b als Umschau mit \p{L}; kann der Browser keine Umschau, gilt das Muster wie es ist. */
    var WZ = '[\\p{L}\\p{N}\\p{M}_]';
    function pyMuster(q) {
      try { return new RegExp(String(q).replace(/\\b/g, '(?:(?<=' + WZ + ')(?!' + WZ + ')|(?<!' + WZ + ')(?=' + WZ + '))'), 'u'); }
      catch (e) { try { return new RegExp(q); } catch (x) { return null; } }
    }

    function Fehler(m) { this.m = m; }
    function raus(m) { throw new Fehler(m); }

    // ---------------------------------------------------------------- Zeit wie der Server (Zeitzone des Hauses, ISO mit Versatz)
    function z2(n) { return ('0' + n).slice(-2); }
    function teile(ms) {
      var d = new Date(ms);
      try {
        var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
          .formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
        var t = { j: +p.year, m: +p.month, t: +p.day, h: +p.hour % 24, mi: +p.minute, s: +p.second };
        t.versatz = Math.round((Date.UTC(t.j, t.m - 1, t.t, t.h, t.mi, t.s) - Math.floor(ms / 1000) * 1000) / 60000);
        return t;
      } catch (e) {
        return { j: d.getFullYear(), m: d.getMonth() + 1, t: d.getDate(), h: d.getHours(), mi: d.getMinutes(), s: d.getSeconds(), versatz: -d.getTimezoneOffset() };
      }
    }
    function iso(t) {
      var v = Math.abs(t.versatz);
      return t.j + '-' + z2(t.m) + '-' + z2(t.t) + 'T' + z2(t.h) + ':' + z2(t.mi) + ':' + z2(t.s) + (t.versatz < 0 ? '-' : '+') + z2(Math.floor(v / 60)) + ':' + z2(v % 60);
    }
    function zeit() { return iso(teile(Date.now())); }
    function heute() { return zeit().slice(0, 10); }
    function zeitVor(tage, h, m) {   // _zeit_vor: vor «tage» Kalendertagen um h:m (Versatz dieses Tages, wie ZoneInfo), nie in der Zukunft
      var ms = Date.now(), j = teile(ms);
      function an(d) {
        var u = new Date(Date.UTC(j.j, j.m - 1, j.t - d, h, m, 0)), wand = u.getTime(), v = j.versatz;
        for (var i = 0; i < 2; i++) v = teile(wand - v * 60000).versatz;
        return { t: { j: u.getUTCFullYear(), m: u.getUTCMonth() + 1, t: u.getUTCDate(), h: h, mi: m, s: 0, versatz: v }, ms: wand - v * 60000 };
      }
      var x = an(tage);
      if (x.ms > ms) x = an(tage + 1);
      return iso(x.t);
    }
    function hex(n) { var s = ''; while (s.length < n) s += Math.floor(Math.random() * 16).toString(16); return s; }
    function tag(d) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(d || ''));
      return m ? (+m[3]) + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m[2] - 1] + ' ' + m[1] : String(d);
    }

    // ---------------------------------------------------------------- Eingaben wie reception.py
    function text(x, n) { return String(x == null ? '' : x).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '').trim().slice(0, n); }
    function datum(x) {
      x = String(x == null ? '' : x).trim();
      if (!x) return null;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(x)) raus('DATE · Please pick a date from the calendar.');
      var j = +x.slice(0, 4), m = +x.slice(5, 7), t = +x.slice(8, 10), d = new Date(Date.UTC(j, m - 1, t));
      if (!j || d.getUTCFullYear() !== j || d.getUTCMonth() !== m - 1 || d.getUTCDate() !== t) raus('DATE · This date does not exist.');
      return x;
    }
    function woerter(x) {
      if (typeof x === 'string') x = x.split(/[,;\n]+/);
      if (!Array.isArray(x)) return [];
      return x.slice(0, 40).map(function (w) { return text(w, 40).toLowerCase(); }).filter(Boolean);
    }
    function fassungVon(d) { return typeof d.fassung === 'number' && Math.floor(d.fassung) === d.fassung ? d.fassung : null; }
    function themaVon(t) {
      t = String(t || '').toLowerCase();
      for (var i = 0; i < THEMEN.length; i++) if (THEMEN[i][1].test(t)) return THEMEN[i][0];
      return 'Other questions';
    }

    // ---------------------------------------------------------------- Ausgangsdaten (einmal je Seite)
    var basisLaden = null, SB = null, STAND0 = null;
    function holeJson(rel) { return D.echtFetch(D.absolut(rel), { cache: 'no-store' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
    function basis() {
      if (!basisLaden) basisLaden = Promise.all([
        holeJson(R + 'steckbrief.json').catch(function () { return holeJson(R + 'api/wissen').then(function (w) { return { bereiche: w.steckbrief || [], kontakt: w.kontakt || {} }; }); }),
        holeJson(R + 'haus.json').catch(function () { return {}; }),
        holeJson('/tide-werkbank/werkzeuge/_werkzeuge/_haus/haus.json').catch(function () { return {}; }),
        holeJson(R + 'daten/wissen/stand.json').catch(function () {
          return Promise.all([holeJson(R + 'api/wissen'), holeJson(R + 'api/ueberblick').catch(function () { return {}; })]).then(function (x) {
            return x[1].stand_zeit ? { zeit: x[1].stand_zeit, notiz: '', daten: { team: x[0].team || {}, eintraege: x[0].eintraege || [], nachgetragen: x[0].nachgetragen || [] } } : null;
          }).catch(function () { return null; });
        })
      ]).then(function (x) {
        SB = x[0] || { bereiche: [], kontakt: {} }; SB.bereiche = SB.bereiche || []; SB.kontakt = SB.kontakt || {}; STAND0 = x[3];
        var h = x[1] && typeof x[1] === 'object' ? x[1] : {}, g = x[2] && typeof x[2] === 'object' ? x[2] : {};
        ZONE = ZONE_U || h.zeitzone || 'Europe/Berlin';
        BEREICH_ANTWORTEN = h.bereich_antworten || ('Answered by ' + (PERSON || (g.haus || {}).ansprechperson || NAME || (g.haus || {}).name || ''));
        THEMEN = (Array.isArray(h.themen) ? h.themen : []).map(function (t) { var re = Array.isArray(t) ? pyMuster(t[1]) : null; return re ? [String(t[0]), re] : null; }).filter(Boolean);
        ZAHLEN = g.zahlen || 'echt';
        KARTEN_START = Array.isArray(h.karten_start) ? h.karten_start : []; CHAT_START = typeof h.chat_start === 'string' ? h.chat_start : '';
      },
        function (e) { basisLaden = null; throw e; });
      return basisLaden;
    }

    // ---------------------------------------------------------------- Ablage (Demo-Speicher)
    function lies(k, std) { var v = D.lies('reception:' + k); return v === undefined ? std : v; }
    function schreib(k, v) { D.schreib('reception:' + k, v); }
    function sammlung(art) { return lies(art, {}); }
    function gueltig(id, art) { return new RegExp('^' + art + '/\\d{4}-\\d{2}-\\d{2}/[\\w.-]+\\.json$').test(id || '') && Object.prototype.hasOwnProperty.call(sammlung(art), id); }
    function alle(art) {
      var s = sammlung(art);
      return Object.keys(s).sort().reverse().map(function (id) { var d = D.kopie(s[id]); d.id = id; return d; });
    }
    function setze(id, d) { var art = id.split('/')[0], s = sammlung(art); var x = D.kopie(d); delete x.id; s[id] = x; schreib(art, s); }
    function loesche(id) { var art = id.split('/')[0], s = sammlung(art); delete s[id]; schreib(art, s); }
    function status() { return lies('status', {}); }

    var BEISPIEL_STAND = 5;   // TIDE 13.12.2026 wie reception.py
    function beispieleWeg() {   // wie der Worker: Zahlen-Schalter nicht «beispiel» → Probedaten auf einmal weg, eigene Einträge des Hauses bleiben
      var weg = {};
      ['anfragen', 'fragen'].forEach(function (art) {
        var s = sammlung(art), n = 0;
        Object.keys(s).forEach(function (id) { if (s[id] && s[id].beispiel) { delete s[id]; weg[id] = 1; n++; } });
        if (n) schreib(art, s);
      });
      if (lies('entwurf', null)) {
        var e = entwurf();
        e.nachgetragen = e.nachgetragen.filter(function (x) { return !x.beispiel; });
        e.aenderungen = (e.aenderungen || []).filter(function (x) { return !x.beispiel; });
        schreib('entwurf', e);
      }
      var st = status();
      if ((st.fragen_erledigt || []).some(function (i) { return weg[i]; })) { st.fragen_erledigt = st.fragen_erledigt.filter(function (i) { return !weg[i]; }); schreib('status', st); }
      schreib('beispiele', { stand: 'weg', zeit: zeit() });
    }
    function beispiele() {   // wie reception.py beispiele() (Stand 5): einmal anlegen, Marke «reception:beispiele»
      var m = lies('beispiele', {}) || {};
      if (ZAHLEN !== 'beispiel') { if (m.stand !== 'weg') beispieleWeg(); return; }
      if (m.stand === BEISPIEL_STAND) return;
      ['anfragen', 'fragen'].forEach(function (art) {   // Probedaten einer älteren Runde
        var s = sammlung(art), n = 0;
        Object.keys(s).forEach(function (id) { if (s[id] && s[id].beispiel) { delete s[id]; n++; } });
        if (n) schreib(art, s);
      });
      // die sechs Gästefragen der TIDE-Zentrale, die die Website nicht beantwortet
      [[[0, 9, 48], 'Kann man die Bar am Steg für eine Feier mieten?', 'gast@example.com'], [[0, 7, 30], 'Gibt es Parkplätze am Hotel?', ''],
       [[1, 12, 21], 'Ist KINILAW am Montagabend geöffnet?', ''], [[2, 17, 5], 'Darf unser Hund mit ins Elbzimmer?', '+49 40 000 000 00'],
       [[3, 10, 40], 'Können wir mit zwei Kindern im Steghaus übernachten?', 'gast@example.com'], [[4, 8, 12], 'Fährt die Fähre 62 auch am Sonntag bis Övelgönne?', '']].forEach(function (b) {
        var t = b[0][0], z = zeitVor(t, b[0][1], b[0][2]), stamm = z.slice(0, 10) + '/' + z.slice(11, 19).replace(/:/g, '-') + '-beispiel.json';
        var fid = 'fragen/' + stamm;
        var f = { zeit: z, frage: b[1], thema: themaVon(b[1]), name: '', kontakt: b[2], seite: '/tide-werkbank/werkzeuge/index.html', beispiel: true, anfrage: '' };
        if (b[2]) {
          var aid = 'anfragen/' + stamm;
          setze(aid, { zeit: z, art: 'frage', frage: b[1], name: '', kontakt: b[2], seite: '/tide-werkbank/werkzeuge/index.html', status: t === 0 ? 'neu' : t >= 5 ? 'erledigt' : 'gelesen', antwort: { text: '', fassung: 0 }, frage_id: fid, beispiel: true });
          f.anfrage = aid;
        }
        setze(fid, f);
      });
      // Antworten des Hauses: Text wörtlich aus steckbrief.json (belegt), nie in die Antwortdatei des Website-Chats
      var fakten = {}; zeilen().forEach(function (x) { fakten[x.z.fid] = x.z; });
      var ALT = ['is there parking?', 'gibt es parkplätze in der nähe?'];
      var e = entwurf();
      e.nachgetragen = e.nachgetragen.filter(function (x) { return !x.beispiel && ALT.indexOf(String(x.frage || '').trim().toLowerCase()) < 0; });
      e.aenderungen = (e.aenderungen || []).filter(function (x) { return !x.beispiel && ALT.indexOf(String(x.titel || '').trim().toLowerCase()) < 0; });
      [[[1, 9, 30], 'Bis wann hat die Bar am Steg geöffnet?', 'bar-zeiten', 'bar, geöffnet, mitternacht'], [[1, 14, 0], 'Kann man im Hotel schwimmen?', 'schwimmen', 'schwimmen, becken, pool'],
       [[2, 10, 20], 'Hat die Lotsensuite eine eigene Sauna?', 'lotsensauna', 'sauna, lotsensuite'], [[2, 15, 40], 'Was kostet eine Nacht im Steghaus?', 'steghaus', 'steghaus, preis, nacht'],
       [[3, 12, 10], 'Was gibt es zum Frühstück?', 'fruehstueck', 'frühstück, franzbrötchen'], [[4, 16, 0], 'Wie komme ich mit der Fähre zu Ihnen?', 'faehre', 'fähre, anreise, landungsbrücken']].forEach(function (b, i) {
        var z = fakten[b[2]]; if (!z) return;
        var zt = zeitVor(b[0][0], b[0][1], b[0][2]);
        e.nachgetragen.push({ nid: 'beispiel-' + (i + 1), zeit: zt, geaendert: zt, frage: b[1], antwort: z.angabe, woerter: woerter(b[3]), bis: null, beispiel: true });
        e.aenderungen.push({ zeit: zt, art: 'nachgetragen', titel: b[1], bereich: BEREICH_ANTWORTEN, beispiel: true });
      });
      e.aenderungen = e.aenderungen.sort(function (a, b) { return String(b.zeit || '').localeCompare(String(a.zeit || '')); }).slice(0, 80);
      schreib('entwurf', e);
      schreib('beispiele', { stand: BEISPIEL_STAND, zeit: zeit() });
    }

    // ---------------------------------------------------------------- Wissen: Entwurf, Stand, Verlauf
    var KARTEN_START = [], CHAT_START = '';   // aus reception/haus.json, gesetzt in basis() wie reception.py
    function leer() { return { fassung: 0, team: {}, eintraege: [], nachgetragen: [], aenderungen: [], karten: D.kopie(KARTEN_START) }; }
    function karten(daten) { var k = (daten || {}).karten; return Array.isArray(k) ? k : D.kopie(KARTEN_START); }
    function kartenListe(daten) { return karten(daten).map(function (k) { return [k.titel, k.zeile || '', k.frage]; }); }
    function bereicheListe(e) { var l = SB.bereiche.map(function (b) { return b.bereich; }); (e || entwurf()).eintraege.forEach(function (x) { if (x.bereich && l.indexOf(x.bereich) < 0 && x.bereich !== 'Your answers') l.push(x.bereich); }); return l; }
    function stand() { var s = lies('stand', undefined); return s === undefined ? D.kopie(STAND0) : s; }
    function entwurf() {
      var e = lies('entwurf', null);
      if (!e) { e = leer(); var st = stand(); if (st) { var d = D.kopie(st.daten || {}); for (var k in d) e[k] = d[k]; } }
      var l = leer(); for (var k2 in l) if (e[k2] === undefined || e[k2] === null) e[k2] = l[k2];
      return e;
    }
    function inhalt(e) { return { team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen, karten: karten(e) }; }
    function merke(e, art, titel, bereich) { e.aenderungen = [{ zeit: zeit(), art: art, titel: String(titel).slice(0, 160), bereich: bereich || '' }].concat(e.aenderungen || []).slice(0, 80); }
    function speichere(e, fassung, art, titel, bereich) {
      if (fassung !== null && fassung !== (e.fassung || 0)) raus('CONFLICT · Someone changed the answers in another window. Your text is still here. Copy it, reload and add it again.');
      e.fassung = (e.fassung || 0) + 1;
      merke(e, art, titel, bereich);
      schreib('entwurf', e);
      return e.fassung;
    }
    function zeilen() { var l = []; SB.bereiche.forEach(function (b) { (b.gruppen || []).forEach(function (g) { (g.zeilen || []).forEach(function (z) { l.push({ b: b, z: z }); }); }); }); return l; }
    function flach(daten) {
      daten = daten || {};
      var team = daten.team || {}, aus = [];
      zeilen().forEach(function (x) {
        var z = x.z, t = team[z.fid] || {};
        var a = { id: 'f:' + z.fid, bereich: x.b.bereich, frage: z.was, antwort: t.angabe || z.angabe, woerter: z.woerter || [], bis: t.bis || null, aus: !!t.aus };
        if (z.link) a.link = z.link;
        if (z.braucht) a.braucht = z.braucht;
        aus.push(a);
      });
      (daten.eintraege || []).forEach(function (x) {
        var a = { id: 'e:' + x.wid, bereich: x.bereich || NAME, frage: x.titel || '', antwort: x.text || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus };
        if (x.bild) a.bild = 'bilder/' + x.bild + '.jpg';
        aus.push(a);
      });
      (daten.nachgetragen || []).forEach(function (x) {
        if (x.beispiel) return;   // Probedaten nie in die Antwortdatei des Website-Chats
        aus.push({ id: 'n:' + x.nid, bereich: BEREICH_ANTWORTEN, frage: x.frage || '', antwort: x.antwort || '', woerter: x.woerter || [], bis: x.bis || null, aus: !!x.aus });
      });
      return aus.filter(function (a) { return !a.aus; }).map(function (a) { delete a.aus; if (!a.bis) delete a.bis; return a; });
    }
    function gleich(a, b) { return JSON.stringify(D.sortiert(a)) === JSON.stringify(D.sortiert(b)); }
    function unterschiede() {
      var alt = {}, neu = {}, l = [];
      flach((stand() || {}).daten || leer()).forEach(function (a) { alt[a.id] = a; });
      var neuListe = flach(entwurf());
      neuListe.forEach(function (a) { neu[a.id] = a; });
      neuListe.forEach(function (a) {
        var v = alt[a.id];
        if (!v) l.push({ id: a.id, art: 'neu', frage: a.frage, nachher: a.antwort, vorher: '' });
        else if (!gleich(a, v)) l.push({ id: a.id, art: 'geaendert', frage: a.frage, nachher: a.antwort + (a.bis ? ' (valid until ' + tag(a.bis) + ')' : ''), vorher: v.antwort + (v.bis ? ' (valid until ' + tag(v.bis) + ')' : '') });
      });
      Object.keys(alt).forEach(function (i) { if (!neu[i]) l.push({ id: i, art: 'weg', frage: alt[i].frage, vorher: alt[i].antwort, nachher: '' }); });
      var ka = karten((stand() || {}).daten), kn = karten(entwurf()), fr = function (k) { return k.map(function (x) { return [x.titel, x.zeile, x.frage].filter(Boolean).join(' / '); }).join(' · ') || 'none'; };
      if (!gleich(ka, kn)) l.push({ id: 'karten', art: 'geaendert', frage: 'Suggestions in the chat', vorher: fr(ka), nachher: fr(kn) });
      return l;
    }
    function wissen() {
      var e = entwurf(), h = heute();
      e.eintraege.forEach(function (x) { x.abgelaufen = !!(x.bis && x.bis < h); });
      return { steckbrief: SB.bereiche, kontakt: SB.kontakt, team: e.team, eintraege: e.eintraege, nachgetragen: e.nachgetragen, verlauf: (e.aenderungen || []).slice(0, 20),
        fassung: e.fassung, heute: h, bereiche: bereicheListe(e), karten: karten(e) };
    }
    function verlaufListe() {
      var v = lies('verlauf', {}), s = stand();
      return { stand: s ? { zeit: s.zeit, notiz: s.notiz || '', zahl: flach(s.daten).length } : null,
        verlauf: Object.keys(v).sort().reverse().slice(0, 30).map(function (vid) { return { vid: vid, zeit: v[vid].zeit, notiz: v[vid].notiz || '', zahl: flach(v[vid].daten || {}).length }; }),
        ursprung: flach(leer()).length };
    }
    function ueberblick() {
      var an = alle('anfragen'), fr = alle('fragen'), erl = status().fragen_erledigt || [], e = entwurf(), s = stand();
      return { anfragen_neu: an.filter(function (a) { return a.status === 'neu'; }).length, anfragen_offen: an.filter(function (a) { return a.status !== 'erledigt'; }).length,
        anfragen_gesamt: an.length, fragen_gesamt: fr.length, ohne_antwort: fr.filter(function (f) { return erl.indexOf(f.id) < 0; }).length,
        letzte_frage: fr.length ? fr[0].zeit : '', nachgetragen_gesamt: e.nachgetragen.length,
        entwurf: unterschiede().length, stand_zeit: s ? s.zeit : '', fassung: e.fassung, antworten: flach(e).length };
    }
    function mit(a, b) { for (var k in b) a[k] = b[k]; return a; }

    // ---------------------------------------------------------------- Fotos
    function bildWeg(bid) { return R + 'api/bild?id=' + bid; }
    function bildDa(bid) { return /^[0-9a-f]{16}$/.test(bid || '') ? D.dateiHolen(bildWeg(bid)) : Promise.resolve(null); }
    function bild(d) {
      var roh = String(d.daten || ''), m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(roh);
      if (!m) raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
      var b;
      try { var s = atob(m[2].replace(/\s+/g, '')); b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); }
      catch (e) { raus('PHOTO · This photo could not be read.'); }
      if (b.length > 6 * 1024 * 1024) raus('PHOTO · This photo is too large, even after making it smaller.');
      var sig = function (o, t) { for (var j = 0; j < t.length; j++) if (b[o + j] !== t.charCodeAt(j)) return false; return true; };
      if (!((b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) || (b[0] === 0x89 && sig(1, 'PNG\r\n\x1a\n')) || (sig(0, 'RIFF') && sig(8, 'WEBP')))) raus('PHOTO · This file is not a photo. Please choose a JPG, PNG or WebP photo.');
      var blob = new Blob([b], { type: 'image/' + m[1] });
      return D.hashBytes(blob, 16).then(function (bid) { return D.dateiAblegen(bildWeg(bid), blob, 'image/jpeg').then(function () { return { bild: bid }; }); });
    }

    // ---------------------------------------------------------------- Veröffentlichen und Zurückholen
    var laeuft = false;
    function veroeffentlichen(notiz, fassung) {
      if (laeuft) raus('BUSY · Publishing is already running. Please wait a moment.');
      laeuft = true;
      return Promise.resolve().then(function () {
        var e = entwurf();
        if (Number.isInteger(fassung) && fassung !== e.fassung) raus('CONFLICT · The answers were changed in another window. Reload to see the changes, then publish.');
        if (!unterschiede().length && stand()) raus('NOTHING · Nothing changed, nothing published.');
        var liste = flach(e), z = zeit();
        var daten = { haus: NAME, start: CHAT_START, stand: z, kontakt: SB.kontakt, antworten: liste, karten: kartenListe(e) };
        var fotos = liste.filter(function (a) { return a.bild; });
        return Promise.all(fotos.map(function (a) { return bildDa(a.bild.slice(7, -4)); })).then(function (bl) {
          if (bl.some(function (x) { return !x; })) raus('PHOTO · A photo of an answer is missing. Please add it again.');
          return Promise.all(fotos.map(function (a, i) { return D.dateiAblegen(R + 'chat/' + a.bild, bl[i], 'image/jpeg'); }));
        }).then(function () {
          if (entwurf().fassung !== e.fassung) raus('CONFLICT · The answers were changed in another window. Reload to see the changes, then publish.');
          D.setzeStand(R + 'chat/antworten.json', daten);   // liest der Website-Chat (chat.js) ab jetzt
          var alt = stand();
          if (alt) {
            var v = lies('verlauf', {}), vid = String(alt.zeit).replace(/:/g, '-').slice(0, 19);
            if (Number.isSafeInteger(alt.fassung)) vid += '-' + String(alt.fassung).padStart(16, '0');
            v[vid] = alt;
            schreib('verlauf', v);
          }
          schreib('stand', { zeit: z, fassung: e.fassung, notiz: text(notiz, 300), daten: D.kopie(inhalt(e)) });
          return { ok: true, zahl: liste.length, zeit: z };
        });
      }).then(function (x) { laeuft = false; return x; }, function (f) { laeuft = false; throw f; });
    }
    function zurueckholen(vid, fassung) {
      var e = entwurf(), daten, titel;
      if (vid === 'ursprung') { daten = leer(); titel = 'Original state'; }
      else if (vid === 'stand') { var s = stand(); if (!s) raus('HISTORY · Nothing has been published yet.'); daten = s.daten; titel = 'Published state'; }
      else {
        if (!/^[0-9T-]{19}(?:-[0-9]{16})?$/.test(vid || '')) raus('HISTORY · This version does not exist.');
        var v = lies('verlauf', {})[vid];
        if (!v) raus('HISTORY · This version does not exist.');
        daten = v.daten; titel = 'Version of ' + String(v.zeit).slice(0, 16).replace('T', ' ');
      }
      ['team', 'eintraege', 'nachgetragen'].forEach(function (k) { e[k] = D.kopie(daten[k] || leer()[k]); });
      e.karten = D.kopie(karten(daten));
      speichere(e, fassung, 'zurueck', titel);
      return { ok: true, fassung: e.fassung };
    }

    // ---------------------------------------------------------------- GET
    function get(was) {
      beispiele();
      if (was === 'ueberblick') return ueberblick();
      if (was === 'anfragen') return mit({ anfragen: alle('anfragen') }, ueberblick());
      if (was === 'fragen') {
        var erl = status().fragen_erledigt || [];
        var fr = alle('fragen').map(function (f) { f.erledigt = erl.indexOf(f.id) >= 0; f.belegt = false; f.gruppe = themaVon(f.frage); return f; });
        return mit({ fragen: fr, nachgetragen: entwurf().nachgetragen }, ueberblick());
      }
      if (was === 'wissen') return wissen();
      if (was === 'entwurf_antworten') return { antworten: flach(entwurf()), kontakt: SB.kontakt, karten: kartenListe(entwurf()) };
      if (was === 'unterschiede') return { liste: unterschiede(), stand_zeit: (stand() || {}).zeit || '' };
      if (was === 'verlauf') return verlaufListe();
      raus('REQUEST · Unknown view.');
    }

    // ---------------------------------------------------------------- POST
    function formular(d) {   // die Frage eines Gastes aus dem Chat der Website (chat/chat.js) oder aus «Try the chat»
      if (d.website) return { ok: true };
      var frage = text(d.frage, 1200);
      if (frage.length < 2) raus('FORM · Bitte schreiben Sie Ihre Frage.');
      var name = text(d.name, 120), kontakt = text(d.kontakt, 160);
      if (kontakt && !/^(?:[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}|\+?[\d\s/().-]{7,24}|@?[A-Za-z0-9._]{2,40})$/.test(kontakt)) raus('FORM · Bitte prüfen Sie Telefonnummer oder E-Mail.');
      var seite = String(d.seite || '').slice(0, 160);
      seite = seite.charAt(0) === '/' ? seite.replace(/[^\w./?#=&%-]/g, '') : '';
      var z = zeit(), fid = 'fragen/' + z.slice(0, 10) + '/' + z.slice(11, 19).replace(/:/g, '-') + '-' + ('00000' + Math.floor(Math.random() * Math.pow(36, 6)).toString(16)).slice(-6) + '.json';
      var f = { zeit: z, frage: frage, thema: themaVon(frage), name: name, kontakt: kontakt, seite: seite, anfrage: '' };
      if (d.probe === true) { f.probe = true; f.beispiel = true; }
      if (name || kontakt) {
        var aid = fid.replace('fragen/', 'anfragen/');
        var a = { zeit: z, art: 'frage', frage: frage, name: name, kontakt: kontakt, seite: seite, status: 'neu', antwort: { text: '', fassung: 0 }, frage_id: fid };
        if (f.probe) { a.probe = true; a.beispiel = true; }
        setze(aid, a);
        f.anfrage = aid;
      }
      setze(fid, f);
      return { ok: true };
    }
    function post(was, d) {
      beispiele();
      var e, x, f, neu, id, st;
      if (was === 'formular') return formular(d);
      if (was === 'anfrage') {
        id = d.id;
        if (!gueltig(id, 'anfragen')) raus('REQUEST · This inquiry no longer exists.');
        var a = sammlung('anfragen')[id];
        a.antwort = a.antwort || { text: '', fassung: 0 };
        if (typeof d.antwort_text === 'string') {
          if (typeof d.fassung === 'number' && Math.floor(d.fassung) === d.fassung && d.fassung !== (a.antwort.fassung || 0)) raus('CONFLICT · This reply was changed in another window. Your text is still here. Copy it, reload and add it again.');
          a.antwort = { text: text(d.antwort_text, 5000), fassung: (a.antwort.fassung || 0) + 1, geaendert: zeit() };
        }
        if (['neu', 'gelesen', 'erledigt'].indexOf(d.status) >= 0) a.status = d.status;
        setze(id, a);
        return mit(ueberblick(), { ok: true, antwort_fassung: a.antwort.fassung || 0 });
      }
      if (was === 'weg') {
        id = String(d.id || '');
        var art = id.split('/')[0];
        if ((art !== 'anfragen' && art !== 'fragen') || !gueltig(id, art)) raus('REQUEST · This entry no longer exists.');
        x = sammlung(art)[id];
        loesche(id);
        var partner = art === 'anfragen' ? x.frage_id : x.anfrage;
        if (partner && gueltig(partner, art === 'anfragen' ? 'fragen' : 'anfragen') && d.beide === true) loesche(partner);
        return mit({ ok: true }, ueberblick());
      }
      if (was === 'frage') {
        id = String(d.id || '');
        if (!gueltig(id, 'fragen')) raus('REQUEST · This question no longer exists.');
        st = status();
        var l = (st.fragen_erledigt || []).filter(function (y) { return y !== id; });
        if (d.erledigt === undefined || d.erledigt) l.push(id);
        st.fragen_erledigt = l.sort();
        schreib('status', st);
        return mit({ ok: true }, ueberblick());
      }
      if (was === 'nachtragen') {
        var frage = text(d.frage, 300), antwort = text(d.antwort, 5000);
        if (frage.length < 2) raus('INPUT · Please write the question.');
        if (antwort.length < 2) raus('INPUT · Please write the answer.');
        e = entwurf();
        x = d.nid ? e.nachgetragen.filter(function (y) { return y.nid === d.nid; })[0] : null;
        neu = !x;
        if (neu) { x = { nid: hex(10), zeit: zeit() }; e.nachgetragen.push(x); }
        mit(x, { frage: frage, antwort: antwort, woerter: woerter(d.woerter), bis: datum(d.bis), geaendert: zeit() });
        delete x.beispiel;   // vom Haus geändert: ab jetzt seine Antwort
        if ('aus' in d) x.aus = d.aus === true;
        var quelle = d.quelle && gueltig(d.quelle, 'fragen') ? d.quelle : '';
        if (quelle) x.quelle = quelle;
        f = speichere(e, fassungVon(d), neu ? 'nachgetragen' : 'geaendert', frage, BEREICH_ANTWORTEN);
        if (quelle) {   // wie reception.py reception-F29: erst nach dem Speichern gilt die Frage als beantwortet (bei KONFLIKT bleibt sie offen)
          st = status();
          var s2 = (st.fragen_erledigt || []).slice(); if (s2.indexOf(quelle) < 0) s2.push(quelle);
          st.fragen_erledigt = s2.sort();
          schreib('status', st);
        }
        return mit({ ok: true, nid: x.nid, fassung: f }, ueberblick());
      }
      if (was === 'nachtragen_weg') {
        e = entwurf();
        x = e.nachgetragen.filter(function (y) { return y.nid === d.nid; })[0];
        if (!x) raus('INPUT · This answer no longer exists.');
        e.nachgetragen.splice(e.nachgetragen.indexOf(x), 1);
        f = speichere(e, fassungVon(d), 'entfernt', x.frage, BEREICH_ANTWORTEN);
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'wissen_fakt') {
        var fid = d.fid, z = (zeilen().filter(function (y) { return y.z.fid === fid; })[0] || {}).z, artW;
        if (!z) raus('INPUT · This line no longer exists.');
        e = entwurf();
        if (d.zurueck) { delete e.team[fid]; artW = 'zurueck'; }
        else {
          var t = D.kopie(e.team[fid] || {}), warAus = !!t.aus;
          if (typeof d.angabe === 'string') {
            var ang = text(d.angabe, 5000);
            if (ang.length < 2) raus('INPUT · Please write what the chat should say, or choose «Hide».');
            if (ang === z.angabe) delete t.angabe; else t.angabe = ang;
          }
          if ('bis' in d) t.bis = datum(d.bis);
          if ('aus' in d) t.aus = d.aus === true;
          Object.keys(t).forEach(function (k) { if (t[k] === null || t[k] === undefined || t[k] === false || t[k] === '' || t[k] === 0) delete t[k]; });
          artW = t.aus && !warAus ? 'aus' : warAus && !t.aus ? 'an' : 'geaendert';
          if (Object.keys(t).length) { t.zeit = zeit(); e.team[fid] = t; } else delete e.team[fid];
        }
        f = speichere(e, fassungVon(d), artW, z.was);
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'wissen_eintrag') {
        var titel = text(d.titel, 200), inhaltT = text(d.text, 5000);
        if (titel.length < 2) raus('INPUT · Please write a title, the way a guest would ask.');
        if (inhaltT.length < 2) raus('INPUT · Please write what the chat should know.');
        var bereich = text(d.bereich, 40).replace(/\s+/g, ' ').trim() || NAME;   // wie reception.py: neue Bereiche sind erlaubt
        if (['your answers', 'answered by julie'].indexOf(bereich.toLowerCase()) >= 0) raus('INPUT · Please choose another name for the area.');
        if (bereich.length < 2) raus('INPUT · Please write a name for the new area.');
        var bekannt = {}; bereicheListe().forEach(function (b) { bekannt[b.toLowerCase()] = b; }); bereich = bekannt[bereich.toLowerCase()] || bereich;
        var bid = d.bild;
        return (bid ? bildDa(bid) : Promise.resolve(true)).then(function (da) {
          if (bid && !da) raus('PHOTO · This photo is missing. Please add it again.');
          var e2 = entwurf();
          var y = d.wid ? e2.eintraege.filter(function (q) { return q.wid === d.wid; })[0] : null, ist = !y;
          if (ist) { y = { wid: hex(10), zeit: zeit() }; e2.eintraege.push(y); }
          mit(y, { bereich: bereich, titel: titel, text: inhaltT, woerter: woerter(d.woerter), bis: datum(d.bis), bild: bid || null, geaendert: zeit() });
          if ('aus' in d) y.aus = d.aus === true;
          var f2 = speichere(e2, fassungVon(d), ist ? 'neu' : 'geaendert', titel, bereich);
          return mit({ ok: true, wid: y.wid, fassung: f2 }, ueberblick());
        });
      }
      if (was === 'wissen_eintrag_weg') {
        e = entwurf();
        x = e.eintraege.filter(function (y) { return y.wid === d.wid; })[0];
        if (!x) raus('INPUT · This entry no longer exists.');
        e.eintraege.splice(e.eintraege.indexOf(x), 1);
        f = speichere(e, fassungVon(d), 'entfernt', x.titel, x.bereich || '');
        return mit({ ok: true, fassung: f }, ueberblick());
      }
      if (was === 'bild') return bild(d);
      if (was === 'veroeffentlichen') return veroeffentlichen(d.notiz || '', fassungVon(d)).then(function (r) { return mit(r, ueberblick()); });
      if (was === 'zurueckholen') return mit(zurueckholen(String(d.vid || ''), fassungVon(d)), ueberblick());
      if (was === 'karten') {   // Vorschläge im Chat wie reception.py: höchstens acht, je Titel und Frage (in den Entwurf; gilt nach «Publish»)
        var roh = d.karten;
        if (!Array.isArray(roh) || roh.length > 8) raus('INPUT · At most eight suggestions.');
        var kl = roh.map(function (k) { k = k && typeof k === 'object' ? k : {}; var t = text(k.titel, 40), zl = text(k.zeile, 40), fr = text(k.frage, 200);
          if (t.length < 2 || fr.length < 2) raus('INPUT · Each suggestion needs a title and the question a guest asks.'); return { titel: t, zeile: zl, frage: fr }; });
        e = entwurf();
        var altK = karten(e);
        e.karten = kl;
        f = speichere(e, fassungVon(d), kl.length > altK.length ? 'neu' : kl.length < altK.length ? 'entfernt' : 'geaendert', 'Suggestions in the chat');
        return mit({ ok: true, fassung: f, karten: kl }, ueberblick());
      }
      raus('REQUEST · Unknown action.');
    }

    // ---------------------------------------------------------------- «Download all data» (pruefung.html, api/export): ZIP wie export_zip() des Servers, im Browser gebaut
    var CRC = (function () { var t = [], c; for (var n = 0; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
    function crc32(a) { var c = 0xffffffff; for (var i = 0; i < a.length; i++) c = CRC[(c ^ a[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
    function zip(dateien) {   // [{name, daten: Uint8Array}] → Blob, ungepackt (ZIP «stored»)
      var teile = [], verz = [], ort = 0, d = new Date();
      var zt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
      function kopf(len) { var b = new DataView(new ArrayBuffer(len)); return b; }
      dateien.forEach(function (f) {
        var name = new TextEncoder().encode(f.name), c = crc32(f.daten), n = f.daten.length;
        var l = kopf(30); l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint16(8, 0, true); l.setUint16(10, zt, true); l.setUint16(12, dt, true);
        l.setUint32(14, c, true); l.setUint32(18, n, true); l.setUint32(22, n, true); l.setUint16(26, name.length, true); l.setUint16(28, 0, true);
        teile.push(l.buffer, name, f.daten);
        var z = kopf(46); z.setUint32(0, 0x02014b50, true); z.setUint16(4, 20, true); z.setUint16(6, 20, true); z.setUint16(8, 0x0800, true); z.setUint16(10, 0, true); z.setUint16(12, zt, true); z.setUint16(14, dt, true);
        z.setUint32(16, c, true); z.setUint32(20, n, true); z.setUint32(24, n, true); z.setUint16(28, name.length, true); z.setUint32(42, ort, true);
        verz.push(z.buffer, name);
        ort += 30 + name.length + n;
      });
      var groesse = verz.reduce(function (s, x) { return s + (x.byteLength || x.length); }, 0);
      var e = kopf(22); e.setUint32(0, 0x06054b50, true); e.setUint16(8, dateien.length, true); e.setUint16(10, dateien.length, true); e.setUint32(12, groesse, true); e.setUint32(16, ort, true);
      return new Blob(teile.concat(verz, [e.buffer]), { type: 'application/zip' });
    }
    function exportZip() {
      return basis().then(function () {
        beispiele();
        var T = function (x) { return new TextEncoder().encode(typeof x === 'string' ? x : JSON.stringify(x, null, 1)); }, l = [], bilder = {};
        var dazu = function (name, x) { l.push({ name: 'Anfragen-Postfach/' + name, daten: T(x) }); };
        var fotos = function (daten) { ((daten || {}).eintraege || []).forEach(function (x) { if (x.bild) bilder[x.bild] = 1; }); };
        ['anfragen', 'fragen'].forEach(function (art) { var s = sammlung(art); Object.keys(s).sort().forEach(function (id) { dazu(id, s[id]); }); });
        dazu('beispiele.json', lies('beispiele', {}));
        if (lies('status', null)) dazu('status.json', status());
        var e = lies('entwurf', null); if (e) { dazu('wissen/entwurf.json', e); fotos(e); }
        var s = stand(); if (s) { dazu('wissen/stand.json', s); fotos(s.daten); }
        var v = lies('verlauf', {}); Object.keys(v).sort().forEach(function (vid) { dazu('wissen/verlauf/' + vid + '.json', v[vid]); fotos(v[vid].daten); });
        return Promise.all(Object.keys(bilder).sort().map(function (bid) {
          return bildDa(bid).then(function (b) { return b ? b.arrayBuffer().then(function (a) { l.push({ name: 'Anfragen-Postfach/wissen/bilder/' + bid + '.jpg', daten: new Uint8Array(a) }); }) : null; });
        })).then(function () {
          var zeit = new Intl.DateTimeFormat('de-DE', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date());   // TIDE-Fehlerjagd 14.12.2026: wie ohne-server.js
          dazu('LIESMICH.txt', 'Anfragen-Postfach · ' + NAME + '\nDatenexport vom ' + zeit + ' Uhr\n\n' +
            'anfragen/ · Anfragen mit Ihren persönlichen Antworten\n' +
            'fragen/ · Fragen aus dem Chat der letzten zwölf Monate\n' +
            'wissen/ · Entwurf, veröffentlichter Stand, frühere Fassungen und Fotos\n');
          return zip(l);
        });
      });
    }
    function exportName() { return 'Anfragen-Postfach-' + (NAME || 'Haus').replace(/&/g, 'and').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') + '-' + heute() + '.zip'; }
    // Der Link ist ein <a href="api/export" download>: kein fetch, also hier abfangen und die Datei im Browser übergeben
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest && ev.target.closest('a[href]');
      if (!a || ev.defaultPrevented) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
      if (u.origin !== location.origin || D.relativ(u) !== R + 'api/export') return;
      ev.preventDefault();
      exportZip().then(function (blob) {
        var link = document.createElement('a'), url = URL.createObjectURL(blob);
        link.href = url; link.download = exportName(); link.setAttribute('data-haus-demo', ''); document.body.appendChild(link); link.click();
        setTimeout(function () { URL.revokeObjectURL(url); link.remove(); }, 4000);
      }, function (x) { console.warn('[Demo] export', x); });
    }, true);

    // Fehler in der Form des Servers: {fehler: 'STICHWORT · Text'}, 409 bei CONFLICT, sonst 422
    function antwortAus(fn) {
      return basis().then(fn).catch(function (e) {
        if (!(e instanceof Fehler)) throw e;
        var st = (/^([A-ZÄÖÜ-]+) · /.exec(e.m) || [])[1] || '';
        return D.fehler(e.m.indexOf('CONFLICT') === 0 ? 409 : 422, st, e.m);
      });
    }

    D.route('GET', /^\/_werkzeuge\/reception\/api\/export$/, function () {
      return exportZip().then(function (blob) { return new Response(blob, { status: 200, headers: { 'Content-Type': 'application/zip', 'Content-Disposition': 'attachment; filename="' + exportName() + '"' } }); });
    });
    D.route('GET', /^\/_werkzeuge\/reception\/api\/bild$/, function (a) {
      return bildDa(a.suche.get('id') || '').then(function (b) { return b ? D.antwort(b, 200, 'image/jpeg') : D.antwort('Not found', 404); });
    });
    D.route('GET', /^\/_werkzeuge\/reception\/api\/(ueberblick|anfragen|fragen|wissen|entwurf_antworten|unterschiede|verlauf)$/, function (a) {
      return antwortAus(function () { return get(a.treffer[1]); });
    });
    // Fragen an das Haus: Weg des Werkzeugs, Standard-ZIEL des Website-Chats (/reception/api/formular) und die Online-Wege (api/frage, api/anfrage)
    D.route('POST', /^\/(_werkzeuge\/reception\/api\/formular|reception\/api\/formular|api\/frage|api\/anfrage)$/, function (a) {
      return antwortAus(function () {
        var d = !a.rumpf ? {} : a.json && typeof a.json === 'object' && !Array.isArray(a.json) ? a.json : raus('INPUT · The request is not valid JSON.');
        d.probe = d.probe === true || /(^|[?&])probe=1(&|$)/.test(location.search.slice(1));
        return formular(d);
      });
    });
    D.route('POST', /^\/_werkzeuge\/reception\/api\/([a-z_]+)$/, function (a) {
      return antwortAus(function () {
        var d = !a.rumpf ? {} : a.json && typeof a.json === 'object' && !Array.isArray(a.json) ? a.json : raus(a.json === null ? 'INPUT · The request is not valid JSON.' : 'INPUT · Not an object.');
        return post(a.treffer[1], d);
      });
    });
  })();


  }

  var an = false;
  var LOKAL = /^(127\.0\.0\.1|localhost|\[::1\])$|\.localhost$|\.test$/.test(location.hostname);
  window.RE_OHNE = {
    get an() { return an; },
    /* nur ohne Unterbau (weg.js) und nur einmal je Seite */
    /* reception-N1: nur, wenn der Server-Teil ganz fehlt (online nur Dateien, kein Worker). Auf dem Rechner (localhost, 127.0.0.1, *.localhost, *.test) gibt es
       ihn immer; antwortet er dort nicht, ist er gestört, und Guests zeigt das statt Beispielen (Ausnahme zum Prüfen: ?ohne_server in der Adresse). */
    moeglich: function () { return !window.HAUS_UNTERBAU && !!window.fetch && (!LOKAL || /[?&]ohne_server\b/.test(location.search)); },
    lokal: function () { return LOKAL; },
    dauerhaft: dauerhaft,
    einschalten: function () {
      if (an) return true;
      an = true;
      var i = location.pathname.indexOf(STAMM); BASIS = i > 0 ? location.pathname.slice(0, i) : '';
      echtFetch = window.fetch.bind(window);
      markePruefen();
      wegeLaden();
      window.fetch = wegFetch;
      return true;
    },
    zuruecksetzen: function () { allesWeg(); ablegen('marke', MARKE); }
  };
})();
