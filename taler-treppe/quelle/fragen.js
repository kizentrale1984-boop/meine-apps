/* ---------- Fragen ----------
   15 Stufen, je Stufe drei Themen: w = Allgemeinwissen, b = Börse und Geld, t = Tiere und Tiermedizin.
   Aufbau: ["Frage", ["richtige Antwort", "falsch", "falsch", "falsch"], "Erklärung", "Bild (nur bei Bilderrätseln)"]
   Die RICHTIGE Antwort steht immer zuerst. Das Spiel mischt sie selbst. */
const FRAGEN = [
{ // Stufe 1
w:[
["Welche Farbe entsteht, wenn man im Malkasten Blau und Gelb mischt?",["Grün","Orange","Lila","Rosa"],"Blau und Gelb ergeben Grün. Orange entsteht aus Rot und Gelb."],
["Wie viele Räder hat ein normales Fahrrad?",["2","1","3","4"],"Mit einem Rad heißt es Einrad, mit drei Rädern Dreirad."],
["Was zieht man an, wenn man in Pfützen springen will?",["Gummistiefel","Hausschuhe","Badelatschen","Schlittschuhe"],"Gummistiefel halten die Füße auch in tiefen Pfützen trocken."],
["Womit putzt man sich die Zähne?",["Zahnbürste","Haarbürste","Schuhbürste","Klobürste"],"Zahnärzte empfehlen, zweimal am Tag zu putzen."],
["Welcher Tag kommt nach dem Montag?",["Dienstag","Sonntag","Mittwoch","Freitag"],"Montag, Dienstag, Mittwoch: Und schon ist die halbe Schulwoche rum."],
["Bei welcher Ampelfarbe muss man stehen bleiben?",["Rot","Grün","Blau","Weiß"],"Rot ist an der Ampel immer oben. So erkennen es auch Menschen, die Farben schlecht unterscheiden."],
["Wie heißt diese Form?",["Dreieck","Kreis","Quadrat","Würfel"],"Drei Ecken, drei Seiten. Alle Winkel zusammen ergeben immer 180 Grad.","dreieck"]
],b:[
["Welches Tier steht als Spardose in vielen Kinderzimmern?",["Schwein","Schaf","Huhn","Pferd"],"Das Schwein gilt seit Langem als Zeichen für Glück und Wohlstand."],
["Womit bezahlt man im Supermarkt?",["Mit Geld","Mit Knöpfen","Mit Murmeln","Mit Kastanien"],"Früher bezahlte man an manchen Orten der Welt wirklich mit Muscheln."],
["Wo kann man sein Geld sicher aufheben lassen?",["Bei der Bank","Auf der Parkbank","Auf der Sandbank","Auf der Schulbank"],"Die Bank hat ihren Namen vom Tisch der Geldwechsler, auf Italienisch „banco“."],
["Was ist am meisten wert?",["Ein 10-Euro-Schein","Ein 5-Euro-Schein","Eine 2-Euro-Münze","Eine 1-Euro-Münze"],"Ein Zehner ist so viel wert wie fünf 2-Euro-Münzen."],
["Was bekommen viele Kinder regelmäßig von ihren Eltern?",["Taschengeld","Schmerzensgeld","Falschgeld","Bußgeld"],"Mit Taschengeld lernt man, sich Geld selbst einzuteilen."],
["Mit welchem Geld bezahlen wir in Deutschland?",["Euro","Dollar","Franken","Yen"],"Früher gab es hier sogar echte Taler. Vom Taler hat auch der Dollar seinen Namen."]
],t:[
["Wie heißt ein junger Hund?",["Welpe","Fohlen","Kalb","Küken"],"Fohlen sind junge Pferde, Kälber junge Rinder und Küken junge Vögel."],
["Welches Tier macht „Muh“?",["Kuh","Schaf","Huhn","Pferd"],"Eine Milchkuh kann mehr als 20 Liter Milch am Tag geben."],
["Welches Tier trägt sein Haus auf dem Rücken?",["Schnecke","Frosch","Maus","Regenwurm"],"Das Schneckenhaus wächst mit. Es besteht vor allem aus Kalk."],
["Welches Tier hat einen langen Rüssel?",["Elefant","Löwe","Giraffe","Zebra"],"Damit riecht, greift, trompetet und duscht er."],
["Was knabbert ein Kaninchen gern?",["Löwenzahn","Schnitzel","Schokolade","Fischstäbchen"],"Schokolade ist für Kaninchen giftig, genau wie für Hunde und Katzen."],
["Welches Tier legt das Ei für unser Frühstück?",["Huhn","Hase","Kuh","Katze"],"Mehr als etwa ein Ei am Tag schafft kein Huhn."],
["Wo schläft ein Hofhund?",["In der Hundehütte","Im Vogelnest","Im Aquarium","Im Bienenkorb"],"Eine gute Hütte ist trocken, zugfrei und nicht zu groß. Dann bleibt sie warm."]
]},
{ // Stufe 2
w:[
["In welcher Himmelsrichtung geht die Sonne auf?",["Osten","Westen","Süden","Norden"],"Die Erde dreht sich nach Osten, deshalb taucht die Sonne dort zuerst auf."],
["Wie viele Minuten hat eine Stunde?",["60","30","100","24"],"Die Einteilung in 60 geht auf die alten Babylonier zurück."],
["Welche Jahreszeit kommt nach dem Winter?",["Frühling","Sommer","Herbst","Advent"],"Im Kalender beginnt der Frühling bei uns um den 20. März."],
["Wie viele Buchstaben hat das Alphabet ohne Umlaute und ß?",["26","24","28","30"],"Mit Ä, Ö, Ü und ß kommt man im Deutschen auf 30 Zeichen."],
["Was ist gefrorenes Wasser?",["Eis","Dampf","Nebel","Tau"],"Eis ist leichter als Wasser. Deshalb schwimmen Eiswürfel oben."],
["Wer bringt in vielen Familien an Ostern die bunten Eier?",["Osterhase","Nikolaus","Zahnfee","Sandmann"],"Vom Osterhasen erzählt man sich schon seit mehr als 300 Jahren."],
["Zu welchem Land gehört diese Flagge?",["Deutschland","Belgien","Spanien","Österreich"],"Schwarz, Rot, Gold. Belgien hat ähnliche Farben, aber in senkrechten Streifen.","fl_de"]
],b:[
["Wie viele Cent sind ein Euro?",["100","10","50","1.000"],"Das Wort Cent kommt vom lateinischen „centum“, also hundert."],
["Welche dieser Münzen gibt es nicht?",["3 Cent","5 Cent","20 Cent","50 Cent"],"Es gibt 1, 2, 5, 10, 20 und 50 Cent sowie 1 und 2 Euro."],
["Welchen Zettel bekommt man nach dem Bezahlen an der Kasse?",["Kassenbon","Strafzettel","Fahrplan","Stundenplan"],"Aufheben lohnt sich: Ohne Bon wird das Umtauschen oft schwierig."],
["Was bekommt man zurück, wenn man mit einem zu großen Schein bezahlt?",["Wechselgeld","Falschgeld","Kopfgeld","Spielgeld"],"Kleiner Tipp: Das Wechselgeld gleich an der Kasse nachzählen."],
["Was bekommt man im Laden für leere Pfandflaschen?",["Geld zurück","Neue Schuhe","Einen Strafzettel","Eine Briefmarke"],"Für die meisten Einwegflaschen gibt es 25 Cent."],
["Was heißt „sparen“?",["Geld für später aufheben","Geld schnell ausgeben","Geld verlieren","Geld nachdrucken"],"Wer jede Woche 2 Euro zurücklegt, hat nach einem Jahr 104 Euro."]
],t:[
["Welches Insekt liefert uns den Honig fürs Frühstück?",["Biene","Marienkäfer","Ameise","Mücke"],"Honigbienen machen ihn aus Nektar und lagern ihn als Wintervorrat ein."],
["Wie heißt das Kind einer Katze?",["Kätzchen","Ferkel","Küken","Lamm"],"Neugeborene Kätzchen sind blind. Erst nach gut einer Woche öffnen sie die Augen."],
["Welches Tier kann seine Farbe wechseln?",["Chamäleon","Elefant","Igel","Pinguin"],"Damit zeigt es vor allem seine Stimmung, zum Beispiel Ärger."],
["Womit atmen Fische unter Wasser?",["Kiemen","Flossen","Schuppen","Gräten"],"Die Kiemen holen den Sauerstoff aus dem Wasser."],
["Welcher Vogel kann nicht fliegen, aber toll schwimmen?",["Pinguin","Adler","Spatz","Storch"],"Kaiserpinguine tauchen sogar über 500 Meter tief."],
["Welches Tier hat schwarz-weiße Streifen?",["Zebra","Panda","Giraffe","Leopard"],"Jedes Zebra hat sein eigenes Muster, so wie wir einen eigenen Fingerabdruck."],
["Zu welchem Tier gehört diese Spur?",["Hund","Pferd","Ente","Schlange"],"Vier Zehen mit Krallen. Bei Katzen sieht man die Krallen nicht.","sp_hund"]
]},
{ // Stufe 3
w:[
["Wie viele Bundesländer hat Deutschland?",["16","12","14","18"],"Seit der Wiedervereinigung 1990 sind es 16 Länder."],
["Wie heißt die Hauptstadt von Deutschland?",["Berlin","Hamburg","München","Köln"],"Mit über 3,5 Millionen Einwohnern ist Berlin auch die größte Stadt des Landes."],
["Welcher Planet wird „Roter Planet“ genannt?",["Mars","Venus","Saturn","Neptun"],"Rost im Staub färbt den Mars rötlich."],
["Wie viele Spieler einer Fußballmannschaft stehen beim Anpfiff auf dem Platz?",["11","9","10","12"],"Zehn Feldspieler und ein Torwart."],
["Welches Instrument hat schwarze und weiße Tasten?",["Klavier","Geige","Trompete","Trommel"],"Ein normales Klavier hat 88 Tasten: 52 weiße und 36 schwarze."],
["Welches Märchenmädchen trifft auf dem Weg zur Großmutter den Wolf?",["Rotkäppchen","Dornröschen","Schneewittchen","Rapunzel"],"Die Brüder Grimm nahmen das Märchen 1812 in ihre Sammlung auf."],
["Zu welchem Land gehört diese Flagge?",["Frankreich","Italien","Niederlande","Russland"],"Sie heißt Trikolore, das bedeutet „die Dreifarbige“.","fl_fr"]
],b:[
["Was zahlt man der Bank zusätzlich, wenn man sich Geld leiht?",["Zinsen","Trinkgeld","Pfand","Taschengeld"],"Zinsen sind der Preis dafür, dass man fremdes Geld benutzen darf."],
["Mit welcher Karte bezahlt man im Laden ohne Bargeld?",["Girokarte","Postkarte","Landkarte","Eintrittskarte"],"Viele sagen noch EC-Karte. Offiziell heißt sie schon seit 2007 nicht mehr so."],
["Welche Geheimzahl braucht man am Geldautomaten?",["PIN","PLZ","TÜV","ADAC"],"Die PIN geht niemanden etwas an. Auch die Bank fragt nie am Telefon danach."],
["Was macht man auf einem Flohmarkt?",["Gebrauchtes kaufen und verkaufen","Flöhe züchten","Geld wechseln","Steuern bezahlen"],"Der Name kommt wohl daher, dass in alten Kleidern früher oft Flöhe saßen."],
["Welcher Euro-Schein hat den kleinsten Wert?",["5 Euro","1 Euro","2 Euro","10 Euro"],"1 und 2 Euro gibt es nur als Münzen."],
["Was ist ein Kredit?",["Geliehenes Geld","Geschenktes Geld","Ein Rabatt","Eine seltene Münze"],"Man zahlt ihn zurück, und die Zinsen kommen noch obendrauf."]
],t:[
["Wie viele Beine hat eine Spinne?",["8","6","10","12"],"Insekten haben nur sechs Beine. Spinnen sind also keine Insekten."],
["Welches Tier läuft an Land am schnellsten?",["Gepard","Pferd","Hase","Löwe"],"Er schafft um die 100 km/h, aber nur auf kurzer Strecke."],
["Womit ist ein Schaf bedeckt?",["Wolle","Federn","Schuppen","Stacheln"],"Hausschafe müssen geschoren werden, sonst wird ihnen im Sommer viel zu warm."],
["Was wird aus einer Raupe?",["Schmetterling","Spinne","Ameise","Regenwurm"],"Dazwischen verwandelt sie sich in einer Puppe."],
["Welches Tier baut Dämme in Bäche und Flüsse?",["Biber","Fuchs","Otter","Reh"],"Mit seinen Zähnen fällt er ganze Bäume. Sie wachsen ein Leben lang nach."],
["Welches Haustier schnurrt?",["Katze","Hamster","Wellensittich","Goldfisch"],"Katzen schnurren nicht nur vor Glück, sondern manchmal auch bei Schmerzen."],
["Was darf ein Hund auf keinen Fall fressen?",["Schokolade","Möhren","Gekochtes Huhn","Reis"],"Das Theobromin im Kakao können Hunde kaum abbauen. Schon wenig ist gefährlich."]
]},
{ // Stufe 4
w:[
["Welcher Planet ist der größte in unserem Sonnensystem?",["Jupiter","Saturn","Erde","Mars"],"Sein Durchmesser ist rund elfmal so groß wie der unserer Erde."],
["Welches ist das größte Land der Erde?",["Russland","Kanada","China","USA"],"Russland erstreckt sich über elf Zeitzonen."],
["Wie viele Zähne hat ein vollständiges Gebiss bei Erwachsenen?",["32","28","30","36"],"Vier davon sind Weisheitszähne, die nicht jeder bekommt."],
["Welcher Ozean liegt zwischen Europa und Amerika?",["Atlantik","Pazifik","Indischer Ozean","Arktischer Ozean"],"1492 segelte Kolumbus darüber und landete in der Karibik."],
["Was misst ein Thermometer?",["Temperatur","Luftdruck","Gewicht","Geschwindigkeit"],"Den Luftdruck misst das Barometer."],
["Wie heißt der höchste Berg Deutschlands?",["Zugspitze","Brocken","Watzmann","Feldberg"],"Sie ist 2.962 Meter hoch und liegt an der Grenze zu Österreich."],
["Zu welchem Land gehört diese Flagge?",["Italien","Irland","Ungarn","Frankreich"],"Irlands Flagge sieht ähnlich aus, hat aber Orange statt Rot.","fl_it"]
],b:[
["Was besitzt man, wenn man eine Aktie kauft?",["Einen kleinen Anteil an einer Firma","Einen Goldbarren in einem Tresor","Ein Sparbuch mit festen Zinsen","Eine Versicherung für das Auto"],"Aktionäre sind Miteigentümer. Läuft es für die Firma schlecht, verlieren sie mit."],
["Warum kosten viele Dinge 9,99 Euro statt 10 Euro?",["Weil es billiger wirkt","Weil es das Gesetz vorschreibt","Weil Zehner selten sind","Weil man dann Pfand bekommt"],"Wir achten vor allem auf die erste Ziffer. Das nutzen Läden auf der ganzen Welt."],
["Was bedeuten 50 Prozent Rabatt?",["Man zahlt die Hälfte","Man zahlt das Doppelte","Man zahlt 50 Euro","Man bekommt 50 Cent zurück"],"Aus 40 Euro werden so 20 Euro."],
["Wofür verwendet der Staat Geld aus Steuern?",["Für Schulen und Straßen","Für den Lotto-Jackpot","Für private Urlaube","Für Pfandflaschen"],"Auch Polizei und Feuerwehr werden daraus bezahlt."],
["Aus welchem Edelmetall sind viele Eheringe?",["Gold","Zinn","Eisen","Aluminium"],"Reines Gold ist sehr weich. Für Schmuck mischt man andere Metalle dazu."],
["Wie nennt man jemanden, der nur sehr ungern Geld ausgibt?",["Geizhals","Glückspilz","Dickschädel","Goldfisch"],"Der berühmteste Geizhals der Literatur heißt Ebenezer Scrooge."]
],t:[
["Welches ist das größte Tier, das heute auf der Erde lebt?",["Blauwal","Afrikanischer Elefant","Walhai","Giraffe"],"Blauwale werden bis zu etwa 30 Meter lang und weit über 100 Tonnen schwer."],
["Welches Tier hat den längsten Hals?",["Giraffe","Kamel","Strauß","Schwan"],"Ihr Hals wird rund zwei Meter lang."],
["Wie nennt man eine Gruppe von Wölfen?",["Rudel","Schwarm","Herde","Kolonie"],"Meist ist das eine Familie: Eltern mit ihren Jungen."],
["Welches dieser Tiere kann im Stehen dösen?",["Pferd","Igel","Hamster","Katze"],"Für den richtigen Tiefschlaf legen sich aber auch Pferde hin."],
["Wie kühlt sich ein Hund ab?",["Er hechelt","Er schnurrt","Er niest","Er wedelt"],"Schwitzen können Hunde fast nur an den Pfoten."],
["Welcher Vogel legt seine Eier in fremde Nester?",["Kuckuck","Amsel","Storch","Uhu"],"Das Kuckucksküken wirft die anderen Eier danach oft aus dem Nest."],
["Welches Tier ist hier gelaufen?",["Ente","Huhn","Katze","Hase"],"Zwischen den Zehen siehst du die Schwimmhäute.","sp_ente"]
]},
{ // Stufe 5
w:[
["Wer malte die Mona Lisa?",["Leonardo da Vinci","Vincent van Gogh","Pablo Picasso","Albrecht Dürer"],"Leonardo begann das Bild um 1503. Heute hängt es im Louvre in Paris."],
["Welcher dieser Flüsse ist insgesamt der längste?",["Donau","Rhein","Elbe","Weser"],"Die Donau ist rund 2.850 Kilometer lang, der Rhein nur etwa 1.230."],
["Welches Gas aus der Luft brauchen wir zum Atmen?",["Sauerstoff","Stickstoff","Helium","Kohlendioxid"],"Nur etwa 21 Prozent der Luft sind Sauerstoff. Der größte Teil ist Stickstoff."],
["Wer erfand in Europa den Buchdruck mit beweglichen Lettern?",["Johannes Gutenberg","Martin Luther","Albert Einstein","Gottlieb Daimler"],"Um 1450 begann er damit in Mainz. Berühmt wurde seine Bibel."],
["In welcher Stadt steht der Eiffelturm?",["Paris","London","Rom","Brüssel"],"Er wurde 1889 zur Weltausstellung fertig."],
["Welches ist das größte Organ des Menschen?",["Haut","Leber","Lunge","Gehirn"],"Bei Erwachsenen misst sie etwa 1,5 bis 2 Quadratmeter."],
["Zu welchem Land gehört diese Flagge?",["Schweiz","Dänemark","Österreich","Georgien"],"Nur die Schweiz und der Vatikan haben eine quadratische Staatsflagge.","fl_ch"]
],b:[
["Welches Tier steht an der Börse für steigende Kurse?",["Bulle","Bär","Adler","Wolf"],"Der Bulle stößt mit den Hörnern nach oben. Der Bär steht für fallende Kurse."],
["Wie heißt der Ort, an dem Aktien gehandelt werden?",["Börse","Basar","Tresor","Flohmarkt"],"Die wichtigste deutsche Börse sitzt in Frankfurt am Main."],
["Wie viel sind 10 Prozent von 200 Euro?",["20 Euro","2 Euro","10 Euro","25 Euro"],"Der Trick: Für 10 Prozent rutscht das Komma eine Stelle nach links."],
["Was macht eine Versicherung?",["Sie zahlt bei bestimmten Schäden","Sie druckt Geldscheine","Sie verkauft Lottoscheine","Sie verleiht Autos"],"Viele zahlen wenig ein, damit einzelne im Ernstfall viel bekommen."],
["Womit bezahlte man in Deutschland vor dem Euro?",["D-Mark","Schilling","Gulden","Franc"],"Ein Euro entsprach 1,95583 Mark."],
["Eine fremde Nummer schreibt: „Hallo Mama, neues Handy, brauche Geld!“ Was tun?",["Unter der alten Nummer anrufen","Sofort überweisen","Die PIN schicken","Den Link anklicken"],"Das ist eine bekannte Betrugsmasche. Nie unter Druck zahlen."]
],t:[
["Welches dieser Tiere hält einen echten Winterschlaf?",["Igel","Eichhörnchen","Reh","Fuchs"],"Der Igel senkt seine Körpertemperatur stark ab. Eichhörnchen halten nur Winterruhe."],
["Welches Tier trägt sein Junges in einem Beutel?",["Känguru","Biber","Waschbär","Lama"],"Bei der Geburt ist ein Känguru nur etwa zwei Zentimeter groß."],
["Wie heißt ein weibliches Pferd?",["Stute","Hengst","Ricke","Sau"],"Der Hengst ist das Männchen, das Junge heißt Fohlen."],
["Welches Tier hilft im Garten gegen Blattläuse?",["Marienkäfer","Regenwurm","Weinbergschnecke","Maulwurf"],"Schon eine einzige Marienkäferlarve frisst mehrere Hundert Blattläuse."],
["Wie oft sollte ein gesunder Hund mindestens zur Vorsorge zum Tierarzt?",["Einmal im Jahr","Einmal im Leben","Alle zehn Jahre","Jeden Tag"],"Dabei werden auch die Zähne und der Impfpass geprüft."],
["Wie schläft eine Fledermaus?",["Kopfüber","Auf dem Rücken","Im Wasser","Im Flug"],"Ihre Krallen rasten beim Hängen ein. Das kostet sie keine Kraft."],
["Zu welchem Tier gehört dieser Abdruck?",["Pferd","Kuh","Wildschwein","Bär"],"Pferde laufen auf einem einzigen Zeh, dem Huf. Kühe haben zwei Klauen.","sp_pferd"]
]},
{ // Stufe 6
w:[
["In welchem Jahr fiel die Berliner Mauer?",["1989","1985","1991","1979"],"Am 9. November 1989 öffneten sich die Grenzübergänge."],
["Welches Bauwerk ist mehrere Tausend Kilometer lang?",["Chinesische Mauer","Berliner Mauer","Hadrianswall","Golden Gate Bridge"],"Vom Mond aus sieht man sie mit bloßem Auge trotzdem nicht."],
["Welches Land sieht auf der Landkarte aus wie ein Stiefel?",["Italien","Spanien","Griechenland","Portugal"],"Und die Insel Sizilien sieht aus wie der Ball davor."],
["Wie viele Saiten hat eine normale Gitarre?",["6","4","5","8"],"Eine Geige kommt mit vier Saiten aus."],
["Wer schrieb „Faust“?",["Johann Wolfgang von Goethe","Friedrich Schiller","Gotthold Ephraim Lessing","Heinrich Heine"],"An dem Stoff arbeitete er mit Pausen rund 60 Jahre lang."],
["Welches Sternbild ist das?",["Großer Wagen","Orion","Kreuz des Südens","Kassiopeia"],"Verlängert man die hintere Achse fünfmal, landet man beim Polarstern.","wagen"],
["Zu welchem Land gehört diese Flagge?",["Schweden","Finnland","Norwegen","Dänemark"],"Das liegende Kreuz haben alle nordischen Länder in ihrer Flagge.","fl_se"]
],b:[
["Welcher Aktienindex enthält 40 große deutsche Unternehmen?",["DAX","Dow Jones","Nikkei","FTSE 100"],"Bis September 2021 waren es im DAX nur 30 Unternehmen."],
["Wie viele verschiedene Euro-Münzen gibt es?",["8","6","7","10"],"1, 2, 5, 10, 20 und 50 Cent, dazu 1 und 2 Euro."],
["Wofür nutzt man ein Girokonto vor allem?",["Zum Bezahlen und Überweisen","Zum Aufbewahren von Gold","Zum Lottospielen","Zum Aktienhandel"],"Der Name kommt vom italienischen „giro“, also Kreislauf."],
["Wofür steht „AG“ hinter einem Firmennamen?",["Aktiengesellschaft","Arbeitgeber","Allgemeine Gruppe","Auslandsgeschäft"],"Ihr Kapital ist in viele einzelne Aktien aufgeteilt."],
["In welcher Stadt liegt die Wall Street?",["New York","Chicago","Washington","London"],"Dort steht die New York Stock Exchange, eine der größten Börsen der Welt."],
["Was zeigt diese Kurve?",["Einen Kurssturz","Einen Höhenflug","Einen Zinssatz von null","Einen Feiertag"],"Fällt der Kurs sehr schnell sehr tief, spricht man von einem Crash.","ku_sturz"]
],t:[
["Wie nennt man einen kastrierten Hengst?",["Wallach","Ochse","Hammel","Eber"],"Ein Ochse ist ein kastriertes Rind, ein Hammel ein kastriertes Schaf."],
["Welches ist das größte Landtier der Erde?",["Afrikanischer Elefant","Nashorn","Flusspferd","Giraffe"],"Ein Bulle wiegt rund sechs Tonnen, so viel wie vier Autos."],
["Wie heißt das Männchen beim Reh?",["Rehbock","Hirsch","Keiler","Elch"],"Der Hirsch ist nicht der Mann vom Reh. Das sind zwei verschiedene Tierarten."],
["Was fressen Koalas fast ausschließlich?",["Eukalyptusblätter","Bambus","Bananen","Fisch"],"Die Blätter geben wenig Kraft. Deshalb schlafen Koalas bis zu 20 Stunden am Tag."],
["Welches Tier hat unter seinem weißen Fell schwarze Haut?",["Eisbär","Schneehase","Hermelin","Angorakaninchen"],"Die Haare selbst sind durchsichtig und innen hohl."],
["Welches dieser Tiere ist ein Säugetier?",["Delfin","Hai","Pinguin","Krokodil"],"Delfine atmen mit Lungen und säugen ihre Jungen."],
["Welches Haustier war hier unterwegs?",["Katze","Hund","Kaninchen","Huhn"],"Vier Zehen ohne Krallen: Katzen ziehen sie beim Laufen ein.","sp_katze"]
]},
{ // Stufe 7
w:[
["Wie heißt die Hauptstadt von Australien?",["Canberra","Sydney","Melbourne","Perth"],"Sydney und Melbourne stritten um den Titel, also baute man eine neue Stadt dazwischen."],
["Welches ist das kleinste Land der Erde?",["Vatikanstadt","Monaco","San Marino","Liechtenstein"],"Es misst nicht einmal einen halben Quadratkilometer."],
["Wer vertonte die „Ode an die Freude“ in seiner 9. Sinfonie?",["Ludwig van Beethoven","Wolfgang Amadeus Mozart","Johann Sebastian Bach","Johannes Brahms"],"Bei der Uraufführung 1824 war er schon fast völlig taub."],
["Wie viele Planeten hat unser Sonnensystem?",["8","7","9","10"],"Pluto gilt seit 2006 nur noch als Zwergplanet."],
["Welches Vitamin bildet unsere Haut im Sonnenlicht?",["Vitamin D","Vitamin A","Vitamin C","Vitamin B12"],"Es ist wichtig für stabile Knochen."],
["Wer betrat als erster Mensch den Mond?",["Neil Armstrong","Juri Gagarin","Buzz Aldrin","Alexander Gerst"],"Das war im Juli 1969. Buzz Aldrin folgte knapp 20 Minuten später."],
["Zu welchem Land gehört diese Flagge?",["Norwegen","Island","Dänemark","Großbritannien"],"Bei Island sind Rot und Blau genau vertauscht.","fl_no"]
],b:[
["Wie heißt der Gewinnanteil, den eine Firma an ihre Aktionäre auszahlt?",["Dividende","Provision","Hypothek","Kaution"],"Eine Dividende ist freiwillig. Firmen können sie kürzen oder streichen."],
["Was ist eine IBAN?",["Internationale Kontonummer","Geheimzahl für Karten","Steuernummer","Name einer Bank"],"Eine deutsche IBAN beginnt mit DE und hat 22 Stellen."],
["Was sieht man auf deutschen 1- und 2-Euro-Münzen?",["Bundesadler","Brandenburger Tor","Eichenzweig","Kölner Dom"],"Das Brandenburger Tor ist auf 10, 20 und 50 Cent, der Eichenzweig auf 1, 2 und 5 Cent."],
["Was bedeutet „brutto“ beim Gehalt?",["Lohn vor allen Abzügen","Lohn nach allen Abzügen","Lohn ohne Überstunden","Lohn im ersten Jahr"],"Netto ist, was nach Steuern und Sozialabgaben übrig bleibt."],
["Welches Edelmetall hat das Zeichen Au?",["Gold","Silber","Platin","Kupfer"],"Au steht für „aurum“. Silber ist Ag, von „argentum“."],
["Was passiert mit Zinsen, die man auf dem Konto lässt?",["Sie bringen selbst Zinsen","Sie verfallen am Jahresende","Sie gehören der Bank","Sie werden halbiert"],"Das nennt man Zinseszins. Er braucht vor allem eines: Zeit."]
],t:[
["Wie viele Zähne hat ein ausgewachsener Hund normalerweise?",["42","28","32","50"],"28 Zähne hat das Milchgebiss eines Welpen, 32 hat ein erwachsener Mensch."],
["Wie lange ist eine Katze ungefähr trächtig?",["9 Wochen","3 Wochen","5 Monate","9 Monate"],"Bei Hunden dauert es fast genauso lange."],
["Welcher Vogel kann rückwärts fliegen?",["Kolibri","Adler","Schwalbe","Papagei"],"Kleine Arten schlagen bis zu 80-mal pro Sekunde mit den Flügeln."],
["Welches dieser Meerestiere ist kein Fisch?",["Tintenfisch","Seepferdchen","Hai","Aal"],"Er ist ein Weichtier, wie Schnecken und Muscheln. Seepferdchen sind echte Fische."],
["Welche Eltern hat ein Maultier?",["Eselhengst und Pferdestute","Zwei Esel","Ziege und Schaf","Zebra und Pony"],"Ist der Vater ein Pferd und die Mutter eine Eselin, heißt das Kind Maulesel."],
["Wo misst der Tierarzt bei Hund und Katze meist das Fieber?",["Im Po","Unter der Achsel","Auf der Stirn","An der Nase"],"Eine warme, trockene Nase sagt dagegen nichts über Fieber aus."],
["Wer ist hier durch den Wald gelaufen?",["Reh","Fuchs","Dachs","Hase"],"Zwei spitze Klauen pro Fuß sind typisch für Paarhufer.","sp_reh"]
]},
{ // Stufe 8
w:[
["Welches chemische Element hat das Symbol Fe?",["Eisen","Fluor","Blei","Silber"],"Fe steht für „ferrum“, das lateinische Wort für Eisen."],
["Wie heißt der höchste Berg Afrikas?",["Kilimandscharo","Mount Kenia","Tafelberg","Toubkal"],"Er steht in Tansania und ist 5.895 Meter hoch."],
["Welche Sprache spricht man in Brasilien?",["Portugiesisch","Spanisch","Brasilianisch","Englisch"],"Brasilien war lange eine Kolonie Portugals."],
["Wer malte die „Sternennacht“?",["Vincent van Gogh","Claude Monet","Edvard Munch","Gustav Klimt"],"Er malte sie 1889 während eines Klinikaufenthalts in Südfrankreich."],
["Wie viele Knochen hat ein erwachsener Mensch ungefähr?",["206","106","306","406"],"Babys haben rund 300. Viele wachsen später zusammen."],
["In welchem Jahr sank die Titanic?",["1912","1898","1905","1923"],"Sie stieß gleich auf ihrer ersten Fahrt mit einem Eisberg zusammen."],
["Zu welchem Land gehört diese Flagge?",["Griechenland","Uruguay","Israel","Finnland"],"Die neun Streifen deutet man oft als die neun Silben von „Freiheit oder Tod“ auf Griechisch.","fl_gr"]
],b:[
["Was bedeutet Inflation?",["Das Geld verliert an Kaufkraft","Die Banken senken ihre Gebühren","Der Staat schafft Steuern ab","Die Löhne werden eingefroren"],"Die Preise steigen allgemein, und für denselben Betrag bekommt man weniger."],
["Wem leiht man Geld, wenn man eine Bundesanleihe kauft?",["Dem deutschen Staat","Der eigenen Hausbank","Einer Versicherung","Dem Fußballbund"],"Dafür zahlt der Staat Zinsen und am Ende das Geld zurück."],
["Was bedeutet „diversifizieren“ bei der Geldanlage?",["Geld auf vieles verteilen","Alles auf eine Aktie setzen","Nur in Gold anlegen","Geld zu Hause lagern"],"Wie beim Einkaufen: nicht alle Eier in einen Korb legen."],
["In welcher Stadt sitzt die Europäische Zentralbank?",["Frankfurt am Main","Brüssel","Luxemburg","Paris"],"Ihre wichtigste Aufgabe sind stabile Preise."],
["Welche Farbe hat der 50-Euro-Schein?",["Orange","Grün","Blau","Rot"],"Rot ist der Zehner, Blau der Zwanziger und Grün der Hunderter."],
["Wie heißt diese Art, Kurse zu zeichnen?",["Kerzenchart","Tortendiagramm","Notenblatt","Landkarte"],"Jede Kerze zeigt Anfangs-, End-, Höchst- und Tiefstkurs eines Zeitraums.","ku_kerzen"]
],t:[
["Wie viele Herzen hat ein Oktopus?",["3","1","2","8"],"Zwei Herzen versorgen die Kiemen, das dritte den restlichen Körper."],
["Welcher Vogel ist der größte der Welt?",["Strauß","Emu","Kondor","Albatros"],"Er wird über 2,50 Meter groß und legt auch die größten Eier."],
["Welches dieser Tiere kann am ältesten werden?",["Riesenschildkröte","Elefant","Papagei","Pferd"],"Manche werden weit über 150 Jahre alt."],
["Wie nennt man eine Kuh, die noch kein Kalb hatte?",["Färse","Ricke","Geiß","Stute"],"Ricke heißt das weibliche Reh, Geiß die Ziege."],
["Wie verraten sich Bienen, wo es viel Futter gibt?",["Mit einem Tanz","Mit Pfeiftönen","Mit Farbwechsel","Mit Klopfzeichen"],"Der Schwänzeltanz zeigt Richtung und Entfernung an."],
["Im Impfpass steht „Felis catus“. Welches Tier sitzt beim Tierarzt?",["Katze","Hund","Pferd","Kaninchen"],"Der Hund heißt „Canis lupus familiaris“, also eigentlich Haus-Wolf."],
["Welche Blume in der Vase ist für Katzen lebensgefährlich?",["Lilie","Rose","Sonnenblume","Gerbera"],"Schon etwas Blütenstaub kann die Nieren zerstören. Dann sofort zum Tierarzt."]
]},
{ // Stufe 9
w:[
["Welcher ist der längste Knochen im menschlichen Körper?",["Oberschenkelknochen","Schienbein","Oberarmknochen","Wadenbein"],"Er macht etwa ein Viertel der Körpergröße aus."],
["Welcher Kontinent hat die meisten Länder?",["Afrika","Asien","Europa","Südamerika"],"54 Staaten in Afrika gehören den Vereinten Nationen an."],
["Wer entdeckte das Penicillin?",["Alexander Fleming","Robert Koch","Louis Pasteur","Marie Curie"],"1928 tötete ein Schimmelpilz zufällig die Bakterien in seiner Schale."],
["Wie heißt die Angst vor engen Räumen?",["Klaustrophobie","Arachnophobie","Akrophobie","Aquaphobie"],"Arachnophobie ist die Angst vor Spinnen, Akrophobie die vor der Höhe."],
["Welches Meer liegt zwischen Italien und Kroatien?",["Adria","Ägäis","Schwarzes Meer","Ligurisches Meer"],"Venedig, Rimini und Dubrovnik liegen an ihrer Küste."],
["Welches Metall ist bei Zimmertemperatur flüssig?",["Quecksilber","Blei","Zinn","Aluminium"],"Früher steckte es in fast jedem Fieberthermometer."],
["Zu welchem Land gehört diese Flagge?",["Jamaika","Südafrika","Ghana","Brasilien"],"Sie gilt als einzige Staatsflagge ganz ohne Rot, Weiß und Blau.","fl_jm"]
],b:[
["Was macht ein typischer ETF?",["Er bildet einen Börsenindex nach","Er garantiert einen festen Gewinn","Er versichert Geld auf dem Girokonto","Er tauscht Euro in Goldmünzen um"],"So verteilt man sein Geld auf viele Firmen. Fallen die Kurse, fällt der ETF aber mit."],
["Was ist ein Depot bei der Bank?",["Ein Konto für Wertpapiere","Ein Schließfach für Schmuck","Ein Kredit fürs Auto","Ein Konto für Kinder"],"Aktien darin gehören dir, auch wenn die Bank pleitegeht."],
["Welcher Index fasst rund 500 große US-Unternehmen zusammen?",["S&P 500","Dow Jones","Nasdaq 100","MDAX"],"Im Dow Jones sind es nur 30 Unternehmen."],
["Was ist eine Limit-Order an der Börse?",["Ein Auftrag mit Preisgrenze","Ein Auftrag ohne Gebühren","Ein Handelsverbot","Ein Auftrag für nur eine Aktie"],"Beim Kauf zahlt man höchstens den gesetzten Preis. Dafür wird sie manchmal nie ausgeführt."],
["Welche Blume löste im 17. Jahrhundert in den Niederlanden einen Kaufrausch aus?",["Tulpe","Rose","Orchidee","Nelke"],"1637 brachen die Preise für Tulpenzwiebeln plötzlich zusammen."],
["Ein Einkauf kostet 100 Euro. Was kostet er nach einem Jahr mit 2 Prozent Inflation?",["102 Euro","98 Euro","120 Euro","200 Euro"],"Etwa 2 Prozent ist auch das Ziel der Europäischen Zentralbank."]
],t:[
["Welches Vitamin müssen Meerschweinchen fressen, während Hunde es selbst herstellen?",["Vitamin C","Vitamin A","Vitamin D","Vitamin E"],"Fehlt es im Futter, bekommen Meerschweinchen Skorbut, genau wie wir Menschen."],
["Wie viele Magenabteilungen hat eine Kuh?",["4","1","2","6"],"Drei Vormägen und dahinter der eigentliche Magen, der Labmagen."],
["Welches Säugetier kann richtig fliegen?",["Fledermaus","Flughörnchen","Gleitbeutler","Flugdrache"],"Die anderen drei segeln nur. Mit Flügeln schlagen können sie nicht."],
["Was ist eine Magendrehung beim Hund?",["Ein lebensgefährlicher Notfall","Ein harmloses Magenknurren","Ein Kunststück","Eine Futtersorte"],"Der Bauch bläht sich auf, der Hund würgt ohne Erfolg. Sofort in die Tierklinik!"],
["Auf welchem Kontinent sind Lamas zu Hause?",["Südamerika","Afrika","Asien","Australien"],"Seit Jahrtausenden tragen sie dort Lasten über die Anden."],
["Welche Hunderasse ist für ihre blauschwarze Zunge bekannt?",["Chow-Chow","Dalmatiner","Labrador","Dackel"],"Auch der Shar-Pei hat eine dunkle Zunge."],
["Wer hoppelte hier von unten nach oben durch den Schnee?",["Hase","Fuchs","Reh","Marder"],"Die großen Hinterpfoten landen vor den kleinen Vorderpfoten.","sp_hase"]
]},
{ // Stufe 10
w:[
["Welches Land in Afrika hat die meisten Einwohner?",["Nigeria","Ägypten","Äthiopien","Südafrika"],"In Nigeria leben über 200 Millionen Menschen."],
["Welches Gas kommt in unserer Luft am häufigsten vor?",["Stickstoff","Sauerstoff","Kohlendioxid","Argon"],"Er macht rund 78 Prozent der Luft aus."],
["Wer komponierte „Die Zauberflöte“?",["Wolfgang Amadeus Mozart","Ludwig van Beethoven","Joseph Haydn","Giuseppe Verdi"],"Uraufführung war 1791, nur gut zwei Monate vor seinem Tod."],
["In welchem Gebirge liegt die Inkastadt Machu Picchu?",["Anden","Himalaya","Pyrenäen","Rocky Mountains"],"Die Inka bauten sie im 15. Jahrhundert auf rund 2.400 Metern Höhe."],
["Welche Blutgruppe kann im Notfall fast jeder als Spende bekommen?",["0 negativ","AB positiv","A positiv","B negativ"],"AB positiv ist umgekehrt der Universalempfänger."],
["Welche Jahreszahl steht hier?",["1984","1894","1964","2004"],"M = 1000, CM = 900, LXXX = 80 und IV = 4.","roemisch"],
["Zu welchem Land gehört diese Flagge?",["Island","Norwegen","Färöer","Finnland"],"Blau steht für das Meer, Weiß für das Eis und Rot für das Feuer der Vulkane.","fl_is"]
],b:[
["Seit welchem Jahr bezahlt man in Deutschland mit Euro-Bargeld?",["2002","1999","2000","2004"],"1999 startete der Euro nur auf Konten, Scheine und Münzen kamen 2002."],
["Mit welcher Währung bezahlt man in Japan?",["Yen","Yuan","Won","Baht"],"Yuan heißt sie in China, Won in Südkorea und Baht in Thailand."],
["Was bewirkt eine Stop-Loss-Order?",["Automatischer Verkauf bei Kursverlust","Garantierter Gewinn","Kauf zum Tageshoch","Sperre des Depots"],"Sie begrenzt Verluste, garantiert aber keinen festen Preis. Bei Kurssprüngen wird es oft schlechter."],
["Wie schwer ist eine Feinunze Gold ungefähr?",["31 Gramm","10 Gramm","50 Gramm","100 Gramm"],"Genau sind es 31,1 Gramm. In dieser Einheit wird Gold weltweit gehandelt."],
["Wofür steht die Abkürzung BIP?",["Bruttoinlandsprodukt","Börsen-Index-Punkte","Bank-Investitions-Plan","Basis-Inflations-Prozent"],"Es misst, was ein Land in einem Jahr an Waren und Dienstleistungen erzeugt."],
["Wie heißt ein Kredit, bei dem ein Haus als Sicherheit dient?",["Hypothek","Dispo","Leasing","Skonto"],"Zahlt man nicht zurück, kann die Bank das Haus versteigern lassen."]
],t:[
["Welche Körpertemperatur ist bei einem erwachsenen Hund in Ruhe normal?",["38 bis 39 °C","35 bis 36 °C","36 bis 37 °C","40 bis 41 °C"],"Hunde sind wärmer als wir. Was bei uns Fieber wäre, ist bei ihnen normal."],
["Welches Säugetier legt Eier?",["Schnabeltier","Gürteltier","Koala","Ameisenbär"],"Auch der Ameisenigel legt Eier. Mehr eierlegende Säugetiere gibt es nicht."],
["Welcher Vogel schafft im Sturzflug über 300 km/h?",["Wanderfalke","Steinadler","Mauersegler","Mäusebussard"],"Damit ist er das schnellste Tier der Welt."],
["Was ist eine Blindschleiche?",["Eine Echse ohne Beine","Eine Schlange","Ein Wurm","Ein Aal"],"Anders als Schlangen kann sie ihre Augenlider schließen."],
["Welches Organ macht vielen alten Katzen Probleme?",["Nieren","Milz","Lunge","Blinddarm"],"Viel Trinken und Abnehmen sind typische Warnzeichen."],
["Womit beschäftigt sich die Ornithologie?",["Mit Vögeln","Mit Insekten","Mit Fischen","Mit Schlangen"],"Insektenkunde heißt Entomologie, Fischkunde Ichthyologie."],
["Wie viele Augen hat eine Honigbiene?",["5","2","4","8"],"Zwei große Facettenaugen und drei kleine Punktaugen auf der Stirn."]
]},
{ // Stufe 11
w:[
["Wer erhielt als erste Person zwei Nobelpreise?",["Marie Curie","Albert Einstein","Linus Pauling","Wilhelm Conrad Röntgen"],"Sie bekam 1903 den Preis für Physik und 1911 den für Chemie."],
["Welches Element hat das Symbol Na?",["Natrium","Nickel","Neon","Stickstoff"],"Zusammen mit Chlor wird daraus Kochsalz."],
["Wer schrieb den Roman „Der Zauberberg“?",["Thomas Mann","Hermann Hesse","Franz Kafka","Günter Grass"],"1929 bekam er den Literaturnobelpreis, vor allem für die „Buddenbrooks“."],
["Wie heißt die Hauptstadt von Kanada?",["Ottawa","Toronto","Montreal","Vancouver"],"Königin Victoria legte sie 1857 fest."],
["Wie lange braucht das Licht von der Sonne bis zur Erde?",["Etwa 8 Minuten","Etwa 8 Sekunden","Etwa 8 Stunden","Etwa 8 Tage"],"Es legt dabei rund 150 Millionen Kilometer zurück."],
["Wie heißt dieses Sternbild?",["Kassiopeia","Orion","Löwe","Schwan"],"Wegen seiner Form nennt man es auch Himmels-W.","kassiopeia"],
["Zu welchem Land gehört diese Flagge?",["Estland","Lettland","Litauen","Botsuana"],"Lettland hat Dunkelrot mit weißem Streifen, Litauen Gelb, Grün und Rot.","fl_ee"]
],b:[
["Worauf setzt ein Leerverkäufer an der Börse?",["Auf fallende Kurse","Auf steigende Kurse","Auf hohe Dividenden","Auf niedrige Gebühren"],"Er verkauft geliehene Aktien und will sie billiger zurückkaufen. Steigt der Kurs, wird es sehr teuer."],
["Ab welchem Minus spricht man üblicherweise von einem Bärenmarkt?",["20 Prozent","5 Prozent","10 Prozent","50 Prozent"],"Ein Minus von 10 Prozent nennt man dagegen Korrektur."],
["Was ist ein Emittent?",["Herausgeber eines Wertpapiers","Käufer einer Aktie","Prüfer der Börse","Vermittler von Krediten"],"Bei einer Aktie ist das die Firma selbst, bei einer Bundesanleihe der Staat."],
["Wofür steht die Abkürzung ETF?",["Exchange Traded Fund","European Trading Fee","Extra Tax Free","Electronic Transfer Form"],"Auf Deutsch: börsengehandelter Fonds."],
["Was nennt man an der Börse einen „Blue Chip“?",["Aktie eines großen, stabilen Konzerns","Aktie eines Chip-Herstellers","Fast wertlose Aktie","Aktie kurz vor dem Börsengang"],"Der Name kommt vom Poker. Dort waren blaue Chips die wertvollsten."],
["Wie heißt diese bekannte Kursformation?",["Schulter-Kopf-Schulter","Doppelboden","Untertasse","Wimpel"],"Viele deuten sie als Warnung vor fallenden Kursen. Sicher ist das nicht.","ku_sks"]
],t:[
["Welcher Magen ist bei einer ausgewachsenen Kuh der größte?",["Pansen","Netzmagen","Blättermagen","Labmagen"],"Der Pansen fasst weit über 100 Liter. Darin zerlegen Bakterien das Gras."],
["Welcher ist der größte Zahnwal?",["Pottwal","Schwertwal","Blauwal","Buckelwal"],"Blau- und Buckelwal haben keine Zähne, sondern Barten."],
["Welches dieser Tiere hat die größten Augen?",["Riesenkalmar","Blauwal","Strauß","Elefant"],"Sie werden über 25 Zentimeter groß, größer als ein Fußball."],
["Wo sitzen bei Grillen die Ohren?",["An den Vorderbeinen","Am Kopf","Auf den Flügeln","An den Fühlern"],"Genauer gesagt knapp unter dem Knie."],
["Welche Krankheit können Zecken auch auf Hunde übertragen?",["Borreliose","Masern","Keuchhusten","Windpocken"],"Tägliches Absuchen und Mittel vom Tierarzt schützen."],
["Was ist ein Liger?",["Kind von Löwe und Tigerin","Eine Leopardenart","Ein Luchs aus Asien","Ein junger Tiger"],"Liger werden größer als beide Eltern. In freier Natur kommen sie nicht vor."],
["Welches Tier hat das dichteste Fell?",["Seeotter","Eisbär","Chinchilla","Biber"],"Bis zu 150.000 Haare auf einem Quadratzentimeter. Wir haben etwa so viele auf dem ganzen Kopf."]
]},
{ // Stufe 12
w:[
["Welcher See ist der tiefste der Erde?",["Baikalsee","Tanganjikasee","Oberer See","Victoriasee"],"Der Baikalsee in Sibirien ist rund 1.640 Meter tief."],
["Wie heißt die Hauptstadt der Mongolei?",["Ulan-Bator","Astana","Bischkek","Taschkent"],"Sie gilt als die kälteste Hauptstadt der Welt."],
["In welchem Jahr wurde Karl der Große zum Kaiser gekrönt?",["800","476","962","1066"],"An Weihnachten setzte ihm Papst Leo III. in Rom die Krone auf."],
["Von welchem Philosophen stammt „Ich denke, also bin ich“?",["René Descartes","Immanuel Kant","Sokrates","Platon"],"Auf Latein lautet der Satz „Cogito, ergo sum“."],
["Wie heißt der kleinste Knochen im menschlichen Körper?",["Steigbügel","Hammer","Nasenbein","Kniescheibe"],"Er sitzt im Mittelohr und ist nur rund drei Millimeter groß."],
["Wo liegt die tiefste Stelle der Weltmeere?",["Marianengraben","Tongagraben","Puerto-Rico-Graben","Sundagraben"],"Dort geht es rund 11.000 Meter hinab."],
["Zu welchem Land gehört diese Flagge?",["Nepal","Bhutan","Sri Lanka","Mongolei"],"Es ist die einzige Staatsflagge, die nicht rechteckig ist.","fl_np"]
],b:[
["Wofür steht bei Aktien die Abkürzung KGV?",["Kurs-Gewinn-Verhältnis","Kapital-Geld-Vergleich","Kauf-Gebühren-Verzeichnis","Konzern-Gesamt-Vermögen"],"Man teilt den Kurs durch den Gewinn je Aktie und sieht, wie teuer sie bewertet ist."],
["Was passiert meist mit dem Kurs alter Anleihen, wenn die Zinsen steigen?",["Er fällt","Er steigt","Er bleibt gleich","Er verdoppelt sich"],"Neue Anleihen bringen dann mehr Zinsen, die alten werden unattraktiver."],
["In welchem Monat begann 1929 der große Börsenkrach in New York?",["Oktober","März","Juli","Dezember"],"Der „Schwarze Donnerstag“ war der 24. Oktober."],
["Was erwirbt man mit einer Put-Option?",["Das Recht zu verkaufen","Das Recht zu kaufen","Die Pflicht zu kaufen","Einen Anteil am Gewinn"],"Das Recht zu kaufen heißt Call. Beide können am Ende wertlos verfallen."],
["Was beschreibt die Volatilität?",["Wie stark ein Kurs schwankt","Wie viel eine Firma verdient","Wie alt eine Aktie ist","Wie hoch die Dividende ist"],"Viel Auf und Ab bedeutet hohe Volatilität und damit mehr Risiko."],
["Was passiert bei einem Aktiensplit von 1 zu 4?",["Aus einer Aktie werden vier","Vier Aktien werden zu einer","Die Dividende wird geviertelt","Vier Firmen schließen sich zusammen"],"Der Kurs sinkt dabei auf ein Viertel. Am Wert ändert sich nichts."]
],t:[
["Welches Tier hinterlässt würfelförmigen Kot?",["Wombat","Koala","Dachs","Stachelschwein"],"Die Form entsteht durch unterschiedlich dehnbare Stellen in der Darmwand."],
["Welches Tier hat Fingerabdrücke, die unseren zum Verwechseln ähneln?",["Koala","Waschbär","Faultier","Fischotter"],"Selbst unter dem Mikroskop sind sie schwer zu unterscheiden."],
["Wie heißt das weibliche Wildschwein?",["Bache","Keiler","Frischling","Ricke"],"Der Keiler ist das Männchen, der Frischling das Junge."],
["Welcher Vogel brütet mitten im antarktischen Winter?",["Kaiserpinguin","Schneeeule","Albatros","Raubmöwe"],"Das Männchen trägt das Ei rund zwei Monate auf den Füßen und frisst dabei nichts."],
["Welchen Stoff brauchen Katzen unbedingt im Futter?",["Taurin","Koffein","Gluten","Zellulose"],"Fehlt er, können sie erblinden oder herzkrank werden. Hundefutter reicht deshalb nicht."],
["Welches Tier übersteht den Winter teilweise eingefroren?",["Waldfrosch in Nordamerika","Feldhase","Rotkehlchen","Eichhörnchen"],"Sein Herz steht wochenlang still. Zucker schützt die Zellen vor dem Frost."],
["Warum leuchten Katzenaugen im Scheinwerferlicht?",["Eine Schicht im Auge spiegelt","Die Pupille erzeugt Licht","Die Wimpern enthalten Phosphor","Das Fell lädt sich auf"],"Die Schicht wirft das Licht zurück. So nutzt das Auge es ein zweites Mal."]
]},
{ // Stufe 13
w:[
["Welches Land hat die meisten Zeitzonen, wenn man alle Außengebiete mitzählt?",["Frankreich","Russland","USA","China"],"Durch die Überseegebiete kommt Frankreich auf mindestens 12. Russland hat 11, China nur eine."],
["Wie heißt die Hauptstadt von Burkina Faso?",["Ouagadougou","Bamako","Niamey","Accra"],"Bamako gehört zu Mali, Niamey zu Niger und Accra zu Ghana."],
["Wer malte den „Wanderer über dem Nebelmeer“?",["Caspar David Friedrich","Albrecht Dürer","Carl Spitzweg","Max Liebermann"],"Das Bild entstand um 1817 und hängt in der Hamburger Kunsthalle."],
["Welche dieser Zahlen ist eine Primzahl?",["97","91","87","93"],"91 ist 7 mal 13, 87 ist 3 mal 29 und 93 ist 3 mal 31."],
["In welchem Jahr wurde das deutsche Grundgesetz verkündet?",["1949","1945","1919","1955"],"Am 23. Mai 1949 begann damit die Bundesrepublik."],
["Welches Element entdeckte man zuerst im Licht der Sonne?",["Helium","Wasserstoff","Neon","Xenon"],"Das war 1868. Der Name kommt von „helios“, dem griechischen Wort für Sonne."],
["Zu welchem Land gehört diese Flagge?",["Mauritius","Seychellen","Komoren","Madagaskar"],"Vier waagerechte Streifen in vier Farben, das hat sonst kein Land.","fl_mu"]
],b:[
["In welcher Stadt wurde ab 1602 erstmals in großem Stil mit Aktien gehandelt?",["Amsterdam","London","Venedig","Frankfurt am Main"],"Gehandelt wurden Anteile der Niederländischen Ostindien-Kompanie."],
["Nach wie vielen Jahren verdoppelt sich Geld bei 6 Prozent Zinsen im Jahr ungefähr?",["12 Jahre","6 Jahre","17 Jahre","24 Jahre"],"Faustregel: 72 geteilt durch den Zinssatz ergibt die Zahl der Jahre."],
["Welche US-Bank ging im September 2008 pleite und verschärfte die Finanzkrise?",["Lehman Brothers","Goldman Sachs","Morgan Stanley","Wells Fargo"],"Am 15. September 2008 meldete sie Insolvenz an."],
["Was ist der Spread an der Börse?",["Abstand von Kauf- und Verkaufskurs","Abstand zum Jahreshoch","Gewinn pro Aktie","Zahl der Aktionäre"],"Je größer der Spread, desto teurer wird das Handeln."],
["Welches Land gab 1661 die ersten Banknoten Europas aus?",["Schweden","England","Spanien","Portugal"],"Die Bank gab bald zu viele davon aus und brach nach wenigen Jahren zusammen."],
["Was ist eine Nullkuponanleihe?",["Anleihe ohne laufende Zinsen","Anleihe ohne Rückzahlung","Aktie ohne Stimmrecht","Kredit ohne Vertrag"],"Man kauft sie billiger, als man am Ende zurückbekommt. Die Differenz ist der Ertrag."]
],t:[
["Wie lange ist eine Elefantenkuh ungefähr trächtig?",["22 Monate","9 Monate","14 Monate","30 Monate"],"Das ist die längste Tragzeit aller heute lebenden Säugetiere."],
["Welches Tier stülpt beim Fressen seinen Magen nach außen?",["Seestern","Qualle","Krake","Seeigel"],"So verdaut er Muscheln direkt in ihrer eigenen Schale."],
["Wie viele Halswirbel hat eine Giraffe?",["7","14","21","28"],"Genauso viele wie wir. Nur ist jeder einzelne bis zu 25 Zentimeter lang."],
["Welcher Vogel hat die größte Flügelspannweite?",["Wanderalbatros","Andenkondor","Pelikan","Steinadler"],"Sie kann rund 3,50 Meter erreichen."],
["Gegen welche Viruskrankheit impft man Hunde schon als Welpen?",["Staupe","Räude","Grauer Star","Hüftdysplasie"],"Auch gegen Parvovirose und Leptospirose wird früh geimpft."],
["Womit schmecken Schmetterlinge?",["Mit den Füßen","Mit den Flügeln","Mit den Augen","Mit dem Hinterleib"],"So merken sie gleich bei der Landung, ob eine Pflanze für ihre Eier taugt."],
["Fünf Zehen und lange Krallen: Wer war das?",["Dachs","Fuchs","Luchs","Wildkatze"],"Fuchs, Luchs und Wildkatze zeigen in der Spur nur vier Zehen.","sp_dachs"]
]},
{ // Stufe 14
w:[
["Welches Metall hat den höchsten Schmelzpunkt?",["Wolfram","Titan","Platin","Osmium"],"Wolfram schmilzt erst bei rund 3.420 °C. Darum steckte es in Glühlampen."],
["Aus welchen Atomen besteht Ozon?",["Aus drei Sauerstoffatomen","Aus zwei Sauerstoffatomen","Aus Sauerstoff und Kohlenstoff","Aus Sauerstoff und Stickstoff"],"In großer Höhe schützt uns die Ozonschicht vor UV-Strahlung."],
["Welches Land hat die längste Küste der Welt?",["Kanada","Australien","Russland","Indonesien"],"Mit allen Inseln sind es mehr als 200.000 Kilometer."],
["Wie heißt der größte Mond des Saturn?",["Titan","Europa","Ganymed","Triton"],"Er hat eine dichte Atmosphäre und Seen aus flüssigem Methan."],
["Wer komponierte „Bilder einer Ausstellung“?",["Modest Mussorgski","Pjotr Tschaikowski","Sergei Prokofjew","Igor Strawinsky"],"Es ist eigentlich ein Klavierstück. Berühmt wurde Maurice Ravels Fassung für Orchester."],
["In welcher Stadt wurde neben Münster der Westfälische Friede ausgehandelt?",["Osnabrück","Dortmund","Bielefeld","Paderborn"],"1648 endete damit der Dreißigjährige Krieg."],
["Zu welchem Land gehört diese Flagge?",["Katar","Bahrain","Lettland","Oman"],"Weinrot mit neun Zacken. Bahrains Flagge ist heller und hat nur fünf.","fl_qa"]
],b:[
["Was misst der US-Börsenindex VIX?",["Die erwarteten Kursschwankungen","Die Preise für Wohnhäuser","Die Leitzinsen der Zentralbanken","Die Gewinne der größten Banken"],"Er wird aus Optionspreisen berechnet und heißt deshalb auch „Angstbarometer“."],
["Was bedeutet „Contango“ am Terminmarkt?",["Spätere Lieferung ist teurer","Spätere Lieferung ist billiger","Alle Kurse fallen zugleich","Der Handel ist ausgesetzt"],"Das Gegenteil heißt Backwardation."],
["In welcher Stadt wurde 1472 die Bank Monte dei Paschi gegründet?",["Siena","Florenz","Genua","Venedig"],"Sie gilt als die älteste Bank der Welt."],
["Wer schrieb 1776 „Der Wohlstand der Nationen“?",["Adam Smith","John Maynard Keynes","Karl Marx","David Ricardo"],"Berühmt ist daraus das Bild von der „unsichtbaren Hand“."],
["Was gibt das Beta einer Aktie an?",["Schwankung im Vergleich zum Markt","Gewinn je Aktie","Alter der Firma","Höhe der Dividende"],"Bei einem Beta von 2 schwankt sie im Schnitt doppelt so stark wie der Markt."],
["Von welchem Ort hat der Taler seinen Namen?",["Joachimsthal","Rosenthal","Wuppertal","Neandertal"],"Dort prägte man ab etwa 1520 die Joachimsthaler. Daraus wurde „Taler“ und später „Dollar“."]
],t:[
["Welche Farbe hat das sauerstoffreiche Blut des Pfeilschwanzkrebses?",["Blau","Rot","Grün","Gelb"],"Sein Blut transportiert Sauerstoff mit Kupfer statt mit Eisen."],
["Welcher Zahn ist beim Hund der Reißzahn im Oberkiefer?",["Der vierte Vorbackenzahn","Der Eckzahn","Der erste Schneidezahn","Der letzte Backenzahn"],"Der lange Eckzahn heißt dagegen Fangzahn."],
["Welches Tier hat den höchsten Blutdruck?",["Giraffe","Elefant","Blauwal","Gepard"],"Er ist etwa doppelt so hoch wie bei uns, damit das Blut bis in den Kopf kommt."],
["Welcher Fisch galt als ausgestorben, bis 1938 einer im Netz zappelte?",["Quastenflosser","Stör","Lungenfisch","Neunauge"],"Man kannte ihn nur von Versteinerungen, die über 65 Millionen Jahre alt sind."],
["Mit welchem Organ prüfen Katzen Gerüche bei offenem Maul?",["Jacobson-Organ","Corti-Organ","Zirbeldrüse","Schilddrüse"],"Es sitzt im Gaumen. Das komische Gesicht dabei heißt Flehmen."],
["Welches Säugetier kommt fast ein Leben lang ohne Trinken aus?",["Kängururatte","Wüstenfuchs","Dromedar","Erdmännchen"],"Ihr reicht das Wasser, das beim Verdauen trockener Samen entsteht."],
["Welches Tier kann sich vom Erwachsenen zurück in seine Jugendform verwandeln?",["Eine Quallenart","Eine Schneckenart","Eine Krebsart","Eine Tiefseefisch-Art"],"Die winzige Qualle Turritopsis dohrnii gilt deshalb als „unsterblich“."]
]},
{ // Stufe 15
w:[
["Welcher Buchstabe kommt in keinem Elementsymbol des Periodensystems vor?",["J","W","X","Y"],"W ist Wolfram, X steckt in Xe für Xenon, Y ist Yttrium. Außer dem J fehlt nur noch das Q."],
["Welches Land hat eine Flagge mit zwei verschiedenen Seiten?",["Paraguay","Uruguay","Bolivien","Saudi-Arabien"],"Vorn ist das Staatswappen, hinten das Siegel des Schatzamts mit einem Löwen."],
["Wie heißt die Angst vor der Zahl 13?",["Triskaidekaphobie","Koulrophobie","Hexaphobie","Numerophobie"],"Koulrophobie ist die Angst vor Clowns."],
["Wer zeigte 1676 als Erster, dass Licht Zeit für seinen Weg braucht?",["Ole Rømer","Galileo Galilei","Johannes Kepler","Tycho Brahe"],"Ihm fiel auf, dass sich der Jupitermond Io scheinbar verspätet."],
["Welche Stadt war 1861 die erste Hauptstadt des Königreichs Italien?",["Turin","Rom","Florenz","Mailand"],"Danach war es Florenz und seit 1871 Rom."],
["Welches Element kommt in der Erdkruste natürlich am seltensten vor?",["Astat","Rhodium","Iridium","Platin"],"Schätzungen zufolge sind es in der ganzen Erdkruste weniger als 30 Gramm."],
["Zu welchem Inselstaat gehört diese Flagge?",["Nauru","Tuvalu","Palau","Mikronesien"],"Der gelbe Strich ist der Äquator. Der Stern zeigt, dass Nauru knapp südlich davon liegt.","fl_nr"]
],b:[
["Welche Kennzahl zeigt, wie stark ein Optionspreis reagiert, wenn die Aktie um 1 Euro steigt?",["Delta","Theta","Vega","Rho"],"Theta misst den Zeitverlust, Vega die Schwankungsbreite und Rho den Einfluss der Zinsen."],
["Welche Kennzahl zeigt, wie schnell sich das Delta einer Option ändert?",["Gamma","Theta","Vega","Rho"],"Kurz vor dem Verfall kann das Gamma besonders groß werden."],
["Mit welchem Modell berechnet man seit 1973 faire Optionspreise?",["Black-Scholes-Modell","Fibonacci-Modell","Gordon-Modell","Pareto-Modell"],"Dafür gab es 1997 den Wirtschaftsnobelpreis."],
["Um welche Gesellschaft platzte 1720 in London eine berühmte Spekulationsblase?",["South Sea Company","East India Company","Hudson’s Bay Company","Virginia Company"],"Auch Isaac Newton soll dabei ein Vermögen verloren haben."],
["Welche Elliott-Welle darf nie die kürzeste der Wellen 1, 3 und 5 sein?",["Welle 3","Welle 1","Welle 5","Jede darf es sein"],"Das ist eine der drei festen Regeln. Ob die Theorie Kurse vorhersagt, ist umstritten."],
["Wie viel Papiermark war Ende 1923 eine neue Rentenmark wert?",["1 Billion","1 Million","1.000","1 Milliarde"],"Kurz davor kostete ein Brot Hunderte Milliarden Mark."]
],t:[
["Fast alle Säugetiere haben sieben Halswirbel. Welches dieser Tiere hat mehr?",["Dreifinger-Faultier","Giraffe","Blauwal","Fledermaus"],"Es hat meist neun und kann den Kopf dadurch besonders weit drehen."],
["Mit welchen Sinnesorganen spüren Haie elektrische Felder?",["Lorenzinische Ampullen","Malpighische Gefäße","Langerhans-Inseln","Haverssche Kanäle"],"So finden sie sogar Fische, die im Sand vergraben sind."],
["Was entzündet sich bei der Hufrehe des Pferdes?",["Die Huflederhaut","Das Strahlbein","Die Beugesehne","Der Fesselkopf"],"Auslöser ist oft zu viel energiereiches Gras. Die Krankheit ist sehr schmerzhaft."],
["Wie viele Chromosomen hat ein Hund?",["78","46","38","64"],"Die Katze hat 38, das Pferd 64 und der Mensch 46."],
["Wie heißt der kleinste Vogel der Welt?",["Bienenelfe","Goldhähnchen","Zaunkönig","Zebrafink"],"Der Kolibri aus Kuba wiegt nur etwa zwei Gramm."],
["Welches Säugetier hat einen Giftsporn am Hinterbein?",["Männliches Schnabeltier","Stinktier","Ameisenbär","Dachs"],"Für Menschen ist das Gift nicht tödlich, aber extrem schmerzhaft."],
["Welches Wirbeltier wird vermutlich am ältesten?",["Grönlandhai","Weißer Hai","Riesenschildkröte","Grönlandwal"],"Forscher schätzen ihn auf mindestens 270 Jahre. Erwachsen wird er erst mit rund 150."]
]}
];
