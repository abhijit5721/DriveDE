/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 *
 * curriculumData.ts
 *
 * Lesson text (steps, tips, scenarios, glossary) in German and English.
 * Kept out of translations.ts so the app entry chunk does not carry it:
 * only the lazy curriculum views import this file (through curriculum.ts).
 */

export const CURRICULUM_DATA = {
  de: {
            lessons: {
              'basics-0': {
                title: 'Schnellstart Deutschland',
                description: 'Kompakter Einstieg für Umschreiber: deutsche Prüfungslogik, Schulterblick, Vorfahrt, Prüferanweisungen und typische Prüfungsfallen.',
                tips: [
                  { id: 'qs-tip1', title: 'Winterreifen', content: 'Es gibt kein festes Datum. Winterreifen sind Pflicht, sobald Glätte, Schnee oder Matsch herrschen.', type: 'info' }
                ],
              },
              'basics-1': {
                title: 'Sitzposition & Spiegel',
                description: 'Die richtige Einstellung für sicheres Fahren',
                tips: [
                  { id: 'seat-tip1', title: 'Alles im Griff', content: 'Prüfen Sie vor Fahrtbeginn, ob Sie die Kupplung ganz durchtreten können, ohne das Bein ganz durchzustrecken.', type: 'info' },
                  { id: 'seat-tip2', title: 'Einstellen in der Prüfung', content: 'In der Prüfung gehört das Einstellen zur fahrtechnischen Vorbereitung. Nimm dir Zeit dafür, das wirkt sicher und nicht langsam.', type: 'info' }
                ]
              },
              'basics-1b': {
                title: 'Schulterblick: Pflichtsituationen',
                description: 'Die wichtigste Beobachtungsroutine für Anfahren, Abbiegen, Spurwechsel, Vorbeifahren und Parken.',
                tips: [
                  { id: 'sb-tip1', title: 'Sichtbarkeit zählt', content: 'Der Schulterblick muss für den Prüfer deutlich als Kopfbewegung erkennbar sein.', type: 'warning' },
                  { id: 'sb-tip2', title: 'Prüfungsbewertung', content: 'In der Prüfung zählt ein fehlender Schulterblick zur Verkehrsbeobachtung. Wie schwer er wiegt, hängt davon ab, ob jemand gefährdet wurde. Mach ihn deutlich sichtbar.', type: 'info' }
                ]
              },
              'basics-1a': {
                title: 'Fahrzeugcheck & Technikfragen',
                description: 'Motorraum, Reifen, Warnleuchten, Beleuchtung und typische Prüfungsfragen',
                scenarioSectionTitle: 'Typische Prüfungsfragen & technische Situationen',
                scenarioSectionSubtitle: 'Schritt-für-Schritt für häufige Technikfragen in der praktischen Prüfung'
              },
              'basics-2': {
                title: 'Anfahren & Anhalten (Schaltgetriebe)',
                description: 'Motor starten, Kupplung bedienen, losfahren und sicher anhalten',
                tips: [
                  { id: 'start-tip1', title: 'Gefühlvoll einkuppeln', content: 'Suchen Sie den Schleifpunkt und geben Sie dabei nur ganz leicht Gas.', type: 'info' },
                  { id: 'start-tip2', title: 'Abwürgen', content: 'Abwürgen passiert jedem. Ruhig bleiben, Kupplung treten, neu starten und erneut schauen, bevor du losfährst.', type: 'info' }
                ]
              },
              'basics-2a': {
                title: 'Anfahren & Anhalten (Automatik)',
                description: 'Motor starten, Wählhebel bedienen, losfahren und sicher anhalten',
                tips: [
                  { id: 'start-auto-tip1', title: 'Wählhebelstellungen', content: 'P = Parken, R = Rückwärts, N = Neutral, D = Drive (Vorwärts). Immer mit Fuß auf der Bremse schalten!', type: 'info' },
                  { id: 'start-auto-tip2', title: 'Kriechfunktion', content: 'Automatik-Fahrzeuge rollen in D oder R langsam ohne Gas (Kriechfunktion). Bremse halten beim Stehen!', type: 'warning' },
                  { id: 'start-auto-tip3', title: 'Schlüsselzahl 78', content: 'Machst du die Prüfung auf Automatik, steht im Führerschein die Schlüsselzahl 78 (nur Automatik). Mit B197 und Schaltschulung in der Fahrschule entfällt diese Einschränkung.', type: 'info' }
                ]
              },
              'basics-3': {
                title: 'Schalten & Kupplungstechnik',
                description: 'Gangwechsel, Kupplungstechnik und Drehzahlgefühl',
                tips: [
                  { id: 'shift-tip1', title: 'Wann schalten?', content: 'Früh hochschalten, etwa bei 2000 bis 2500 U/min. Runterschalten, wenn der Motor ruckelt oder du Kraft brauchst.', type: 'info' },
                  { id: 'shift-tip2', title: 'Schaltfehler vermeiden', content: 'Kupplung immer ganz durchtreten! Nie mit der Kupplung "schleifen" lassen. Das verschleißt die Kupplung.', type: 'warning' }
                ]
              },
              'basics-3a': {
                title: 'Fahrmodi & Tiptronic',
                description: 'Automatik-Modi, Sport-Modus und manuelles Eingreifen',
                tips: [
                  { id: 'mode-tip1', title: 'Fahrmodi verstehen', content: 'D = Normal, S = Sport (höhere Drehzahlen), manche Autos haben Eco-Modus für Kraftstoffsparen.', type: 'info' }
                ]
              },
              'basics-4': {
                title: 'Lenkradführung',
                description: 'Richtige Handhaltung und Lenktechnik',
                tips: [
                  { id: 'steer-tip1', title: '9-und-3-Uhr-Stellung', content: 'Halten Sie das Lenkrad immer mit beiden Händen in der 9-und-3-Uhr-Stellung für maximale Kontrolle.', type: 'info' }
                ]
              },
              'basics-5': {
                title: 'Anfahren am Berg (Schaltgetriebe)',
                description: 'Berganfahren ohne Zurückrollen mit Handbremse oder Fußbremse',
                tips: [
                  { id: 'hill-tip1', title: 'Schleifpunkt halten', content: 'Kupplung zum Schleifpunkt bringen, bis sich das Motorgeräusch ändert und das Auto leicht "zieht", dann Handbremse lösen.', type: 'info' },
                  { id: 'hill-tip2', title: 'Prüfungsrelevant!', content: 'Anfahren am Berg ist keine eigene Grundfahraufgabe. Liegt ein Berg auf der Prüfungsstrecke, musst du es aber sicher können. Übe beide Methoden.', type: 'warning' }
                ]
              },
              'basics-5a': {
                title: 'Anfahren am Berg (Automatik)',
                description: 'Berganfahren mit Automatikgetriebe und Hill-Hold-Assistent',
                tips: [
                  { id: 'hill-auto-tip1', title: 'Hill-Hold-Assist', content: 'Viele moderne Automatik-Fahrzeuge haben Hill-Hold-Assist, der das Auto für einige Sekunden hält, je nach Hersteller.', type: 'info' },
                  { id: 'hill-auto-tip2', title: 'Ohne Hill-Hold', content: 'Bremse halten, dann zügig Gas geben. Die Kriechfunktion verhindert meist starkes Zurückrollen.', type: 'info' }
                ]
              },
              'maneuver-1': {
                title: 'Einparken längs (Parallel)',
                description: 'Seitliches Einparken zwischen zwei Fahrzeugen',
                scenarioSectionTitle: 'Park-Herausforderungen',
                scenarioSectionSubtitle: 'Häufige Situationen beim Längsparken',
                tips: [
                  { id: 'park-tip1', title: 'Bezugspunkte nutzen', content: 'Nutzen Sie die Rückleuchten oder B-Säule des stehenden Autos als Orientierung zum Einlenken.', type: 'info' }
                ]
              },
              'maneuver-2': {
                title: 'Einparken rückwärts',
                description: 'Rückwärts in eine Parkbox einfahren',
                tips: [
                  { id: 'park-rev-tip1', title: 'Bezugspunkte nutzen', content: 'Bei 45 Grad einlenken, wenn der eigene Außenspiegel die Rückleuchte des stehenden Autos passiert.', type: 'info' }
                ]
              },
              'maneuver-3': {
                title: 'Umkehren & Wenden',
                description: 'Die richtige Wende-Art wählen und sicher ausführen',
                tips: [
                  { id: 'turn-tip1', title: 'Langsam rollen, schnell lenken', content: 'Fahrzeug im Stand oder sehr langsam rollen lassen und dabei zügig lenken.', type: 'info' }
                ]
              },
              'maneuver-4': {
                title: 'Gefahrenbremsung (Schaltgetriebe)',
                description: 'Vollbremsung aus Tempo 30 - Kupplung + Bremse',
                tips: [
                  { id: 'brake-tip1', title: 'Volle Kraft!', content: 'Bei der Prüfung wird erwartet, dass Sie wirklich VOLL bremsen. Keine halben Sachen!', type: 'warning' },
                  { id: 'brake-tip2', title: 'Bremse zuerst, Kupplung gegen Abwürgen', content: 'Zuerst voll bremsen. Die Kupplung trittst du, damit der Motor nicht abstirbt. Den genauen Zeitpunkt übst du mit deinem Fahrlehrer.', type: 'warning' }
                ]
              },
              'maneuver-4a': {
                title: 'Gefahrenbremsung (Automatik)',
                description: 'Vollbremsung aus Tempo 30 - Nur Bremse',
                tips: [
                  { id: 'brake-auto-tip1', title: 'Volle Kraft!', content: 'Bei der Prüfung wird erwartet, dass Sie wirklich VOLL bremsen. Keine halben Sachen!', type: 'warning' },
                  { id: 'brake-auto-tip2', title: 'Nur Bremse!', content: 'Beim Automatik-Fahrzeug entfällt das Kuppeln. Konzentrieren Sie sich voll auf den Bremsdruck.', type: 'info' }
                ]
              },
              'city-1': {
                title: 'Rechts vor Links',
                description: 'Vorfahrt an Kreuzungen ohne Schilder (§ 8 StVO)',
                tips: [
                  { id: 'rvl-tip1', title: 'Überall möglich!', content: 'An Kreuzungen OHNE Ampel, Schilder oder Polizei. Auch in 30er-Zonen und verkehrsberuhigten Bereichen! Beim Verlassen eines verkehrsberuhigten Bereichs gilt aber § 10: Du wartest.', type: 'info' },
                  { id: 'rvl-tip2', title: '§ 10 StVO-Ausnahmen beachten!', content: 'Wer aus Grundstücken, Fußgängerzonen, verkehrsberuhigten Bereichen, Feld-/Waldwegen oder über einen abgesenkten Bordstein auf die Fahrbahn einfährt, muss allen anderen Vorrang gewähren.', type: 'warning' }
                ],
                scenarioSectionTitle: 'Spezielle Rechts-vor-Links Situationen',
                scenarioSectionSubtitle: 'Wichtige Einzelfälle, die in der Prüfung oft vorkommen'
              },
              'city-2': {
                title: 'Abbiegen (Links)',
                description: 'Linksabbiegen mit Gegenverkehr, Ampelphasen und Einordnung',
                scenarioSectionTitle: 'Typische Abbiegesituationen',
                scenarioSectionSubtitle: 'Schritt-fÃ¼r-Schritt-Anleitung fÃ¼r sicheres Linksabbiegen',
                tips: [
                  { id: 'amp-tip1', title: 'Grünpfeilschild ≠ grüner Pfeil als Lichtzeichen', content: 'Das Grünpfeilschild (Zeichen 720) ist ein Blechschild an der roten Ampel: erst vollständig anhalten, dann vortasten und allem Verkehr Vorrang geben. Der grüne Pfeil als Lichtzeichen in der Ampel ist dagegen eine geschützte Freigabe ohne zusätzlichen Pflichtstopp.', type: 'warning' },
                  { id: 'amp-tip2', title: 'Haltlinie ist nicht Sichtlinie', content: 'Beim Grünpfeilschild muss das Fahrzeug zuerst wirklich an der Haltlinie stillstehen. Erst danach darf man sich langsam zur besseren Sicht vortasten.', type: 'info' },
                  { id: 'amp-tip3', title: 'Hinweis für Radverkehr', content: 'Es gibt inzwischen auch Grünpfeil-Regelungen nur für Radfahrer. Für Autofahrer bleibt entscheidend: Schild und Lichtsignal klar unterscheiden.', type: 'info' }
                ],
                glossary: [
                  { id: 'lt-green-arrow-light', term: 'Grünpfeilampel', note: 'Geschützte Linksabbiegephase innerhalb der Ampel. Gegenverkehr hat in der Regel Rot.' },
                  { id: 'lt-green-arrow-sign', term: 'Grüner Blechpfeil', note: 'Nur nach vollständigem Halt an der Haltlinie und anschließendem vorsichtigen Vorrollen zulässig.' },
                  { id: 'lt-tangential', term: 'Tangentiales Abbiegen', note: 'Wenn beide entgegenkommenden Fahrzeuge links abbiegen, drehen sie meist voreinander ab.' }
                ],
                examinerCommands: [
                  { id: 'lt-cmd-left', command: 'An der nächsten Ampel bitte links abbiegen.', note: '' },
                  { id: 'lt-cmd-arrow', command: 'Bitte folgen Sie dem Verlauf der Vorfahrtstraße.', note: '' }
                ]
              },
              'city-3': {
                title: 'Kreisverkehr',
                description: 'Einfahren, Blinkzeichen und Vorfahrt im Kreisverkehr',
                scenarioSectionTitle: 'Kreisverkehr-Szenarien',
                scenarioSectionSubtitle: 'Alles zum Thema Kreisverkehr und Vorfahrt',
                tips: [
                  { id: 'kreis-tip1', title: 'Beim Einfahren nicht blinken', content: 'Im Kreisverkehr mit Schild (Kreisverkehrszeichen und Vorfahrt gewähren) ist Blinken beim Einfahren unzulässig (§ 8 Abs. 1a StVO).', type: 'warning' },
                  { id: 'kreis-tip2', title: 'Beim Ausfahren blinken!', content: 'Nach Passieren der vorherigen Ausfahrt RECHTS blinken um das Verlassen anzuzeigen.', type: 'info' },
                  { id: 'kreis-tip3', title: 'Vorfahrt im Kreisel', content: 'Mit Kreisverkehrszeichen und Vorfahrt gewähren hat der Verkehr im Kreis Vorfahrt. Fehlen diese Schilder, ist es kein Kreisverkehr im Sinne der StVO: dann gilt in der Regel rechts vor links, und du blinkst wie beim normalen Abbiegen.', type: 'warning' }
                ]
              },
              'city-4': {
                title: 'Zebrastreifen',
                description: 'Richtiges Verhalten am Fußgängerüberweg',
                scenarioSectionTitle: 'Fußgänger-Interaktionen',
                scenarioSectionSubtitle: 'Sicherer Umgang mit Fußgängern am Zebrastreifen',
                tips: [
                  { id: 'zebra-tip1', title: 'Vorrang für Fußgänger', content: 'Wer erkennbar über den Zebrastreifen will, muss ihn überqueren können. Fahr mäßig heran und warte, wenn nötig (§ 26 StVO). Radfahrer haben nur Vorrang, wenn sie schieben.', type: 'warning' }
                ]
              },
              'city-5': {
                title: 'Rechtsabbiegen',
                description: 'Sicher rechts abbiegen mit Blick auf Radfahrer, Fußgänger und Ampelsituationen',
                scenarioSectionTitle: 'Sicheres Rechtsabbiegen',
                scenarioSectionSubtitle: 'Herausforderungen wie Radwege und Fußgänger meistern',
                tips: [
                  { id: 'right-tip1', title: 'Radfahrer nicht abschneiden', content: 'Vor dem Abbiegen noch einmal nach hinten rechts schauen (§ 9 Abs. 1 StVO). Radfahrer, die geradeaus fahren, haben Vorrang.', type: 'warning' }
                ]
              },
              'city-5a': {
                title: 'Verkehrsberuhigter Bereich & Zone 30',
                description: 'Die oft verwechselten Unterschiede zwischen Spielstraße/verkehrsberuhigtem Bereich und 30er-Zone.',
                guidedPoints: [
                  { id: 'vb-gp1', title: 'Schrittgeschwindigkeit im VBB', content: 'In einem verkehrsberuhigten Bereich (Zeichen 325.1) gilt Schrittgeschwindigkeit für alle, auch für Radfahrer.' },
                  { id: 'vb-gp2', title: 'Vorfahrt beim Verlassen', content: 'Wer aus einem verkehrsberuhigten Bereich herausfährt, muss allen anderen Verkehrsteilnehmern Vorrang gewähren (§ 10 StVO). In der 30er-Zone gilt meist Rechts-vor-Links.' },
                  { id: 'vb-gp3', title: 'Engstelle vor T-Kreuzung richtig lösen', content: 'In 30er-Zonen gibt es häufig parkende Fahrzeuge direkt vor oder nach einer Kreuzung. Dann geht es nicht nur um Rechts-vor-Links, sondern auch um Raum schaffen, Blickführung und korrekte Blinker.' }
                ],
                scenarios: [
                  {
                    id: 'vb-sc1',
                    title: 'Die Kreuzungstasche in der 30er-Zone',
                    situation: 'Ein parkendes Fahrzeug blockiert Ihre Spur kurz vor einer T-Kreuzung. Von rechts kommt eine Seitenstraße. Direkt nach der Kreuzung blockiert ein weiteres Fahrzeug Ihre Spur und es kommt Gegenverkehr. Viele Fahrschüler blinken hier falsch oder blockieren die Kreuzung.',
                    steps: [
                      { id: 1, title: 'Links blinken für erste Engstelle', description: 'Links blinken, Innen- und Außenspiegel prüfen, Schulterblick links und am ersten parkenden Fahrzeug vorbeifahren. Das zeigt klar: Ich weiche wegen des Hindernisses zur Fahrbahnmitte aus.', icon: 'ArrowLeft' },
                      { id: 2, title: 'In die Kreuzungstasche einfahren: OHNE Rechtsblinker', description: 'An der T-Kreuzung angekommen, ziehen Sie leicht nach rechts in die Mündung der Seitenstraße, um Raum zu schaffen. Beachten Sie Rechts-vor-Links. Blinken Sie NICHT rechts, da Sie nicht abbiegen. Ein falscher Rechtsblinker könnte den Verkehr von rechts täuschen.', icon: 'ArrowRight' },
                      { id: 3, title: 'Fahrzeug von rechts herauslassen', description: 'Warten Sie ruhig in Ihrer Ausweichposition und lassen Sie das Fahrzeug von rechts abbiegen oder einfädeln. Sie blockieren nicht die Kreuzung, sondern schaffen bewusst Platz für den Verkehrsfluss.', icon: 'Shield' },
                      { id: 4, title: 'Auf zweite Engstelle mit Linksblinker vorbereiten', description: 'Wenn das Fahrzeug von rechts weg ist, schauen Sie nach vorn: Wenn direkt nach der Kreuzung wieder ein Hindernis auf Ihrer Seite steht und Gegenverkehr kommt, setzen Sie den Linksblinker. Das sagt dem Gegenverkehr: Ich habe dich gesehen und warte, bis ich am zweiten Hindernis vorbeifahren darf.', icon: 'ArrowLeft' },
                      { id: 5, title: 'Gegenverkehr durchlassen, dann sauber vorbeifahren', description: 'Da das zweite parkende Fahrzeug auf Ihrer Seite steht, hat der Gegenverkehr Vorrang. Warten Sie, bis die Straße frei ist, dann prüfen Sie erneut Spiegel und linken Schulterblick und fahren kontrolliert am zweiten Hindernis vorbei.', icon: 'Eye' }
                    ]
                  }
                ],
                tips: [
                  { id: 'vb-tip1', title: 'Klassische Prüfungsfalle', content: 'Viele Umschreiber behandeln einen verkehrsberuhigten Bereich wie eine normale Straße. Das ist falsch.', type: 'warning' },
                  { id: 'vb-tip2', title: 'Blinkerfalle in der Kreuzungstasche', content: 'Blinken Sie nicht rechts, wenn Sie nur kurz in die Seitenstraßenmündung einfahren, um Platz zu schaffen. Ein Rechtsblinker würde ein echtes Abbiegen vortäuschen und könnte andere Verkehrsteilnehmer täuschen.', type: 'warning' },
                  { id: 'vb-tip3', title: 'Typische Fehler', content: 'Typische Fehler sind das Blockieren der Kreuzung, kein Platz lassen für den Verkehr von rechts oder das Vergessen des Gegenverkehrs und des erneuten Schulterblicks links beim zweiten Hindernis.', type: 'warning' }
                ]
              },
              'city-5b': {
                title: 'Reißverschlussverfahren',
                description: 'Einfädeln bei Fahrstreifenreduzierung (§ 7 StVO)',
                guidedPoints: [
                  { id: 'zip-gp1', title: 'Bis zum Ende mitfahren', content: 'Nicht schon 100 Meter vorher panisch wechseln. Die endende Spur wird bis kurz vor das Hindernis genutzt.' },
                  { id: 'zip-gp2', title: 'Abwechselnd einfädeln', content: 'Ein Fahrzeug aus der weiterführenden Spur, dann ein Fahrzeug aus der endenden Spur, wie ein Reißverschluss.' }
                ],
                tips: [
                  { id: 'zip-tip1', title: 'Nicht zu früh wechseln', content: 'Früh einfädeln ist nicht verboten, aber unnötig. Wer bis zur Engstelle fährt, macht es richtig.', type: 'warning' }
                ]
              },
              'city-5c': {
                title: 'Linienbusse & Haltestellen',
                description: 'Verhalten bei Bussen mit Warnblinklicht (§ 20 StVO)',
                guidedPoints: [
                  { id: 'bus-gp1', title: 'Warnblinker am Bus ernst nehmen', content: 'Wenn ein Linienbus an der Haltestelle Warnblinker eingeschaltet hat, darf nur mit Schrittgeschwindigkeit vorbeigefahren werden.' },
                  { id: 'bus-gp2', title: 'Auch Gegenverkehr betroffen', content: 'Die Vorsicht gilt je nach Situation auch für Fahrzeuge in der Gegenrichtung. Kinder können jederzeit auftauchen.' }
                ],
                tips: [
                  { id: 'bus-tip1', title: 'Keine Eile an der Haltestelle', content: 'Fahrgäste laufen oft vor oder hinter dem Bus über die Straße. Rechne an jeder Haltestelle damit.', type: 'warning' }
                ]
              },
              'city-6': {
                title: 'Fahrstreifenwechsel',
                description: 'Spiegel, Blinker und Schulterblick im Stadtverkehr',
                tips: [
                  { id: 'spur-tip1', title: 'Reihenfolge beachten!', content: '1. Innenspiegel 2. Außenspiegel 3. Blinker 4. Schulterblick (Toter Winkel!) 5. Spurwechsel', type: 'info' }
                ]
              },
              'city-7': {
                title: 'Halten & Parken',
                description: 'Rechtliche Grundlagen und Beschilderung (§ 12 StVO)',
                guidedPoints: [
                  { id: 'stoppark-gp1', title: '3-Minuten-Regel kennen', content: 'Wer länger als drei Minuten hält oder das Fahrzeug verlässt, parkt im rechtlichen Sinn.' },
                  { id: 'stoppark-gp2', title: 'Zeichen und Bordsteinbereiche lesen', content: 'Absolutes Halteverbot, eingeschränktes Halteverbot, Bushaltestellen, Kreuzungsnähe und Einfahrten sauber unterscheiden.' },
                  { id: 'stoppark-gp3', title: 'Parken in Einbahnstraßen', content: 'In Einbahnstraßen dürfen Sie ausnahmsweise auch auf der LINKEN Seite parken, sofern keine Verbotsschilder dagegen sprechen.' }
                ],
                tips: [
                  { id: 'stoppark-tip1', title: 'Unterwegs üben', content: 'Frag dich bei jedem Schild: Darf ich hier halten? Darf ich parken? Und warum?', type: 'info' }
                ]
              },
              'city-8': {
                title: 'Einfahren & Ausfahren',
                description: 'Verhalten bei Grundstücken und Parkflächen (§ 10 StVO)',
                guidedPoints: [
                  { id: 'prop-gp1', title: 'Allen Vorrang gewähren', content: 'Beim Einfahren auf die Straße aus Grundstücken, Parkflächen, Tankstellen oder verkehrsberuhigten Bereichen gilt § 10 StVO: andere nicht gefährden und allen Vorrang gewähren.' },
                  { id: 'prop-gp2', title: 'Blinken und Schulterblick nicht vergessen', content: 'Auch beim Herausfahren gilt: Beobachten, Absicht klar anzeigen und unmittelbar vor der seitlichen Bewegung den Schulterblick zeigen.' }
                ]
              },
              'city-9': {
                title: 'Bahnübergang',
                description: 'Sicheres Verhalten am Andreaskreuz (§ 19 StVO)',
                tips: [
                  { id: 'rail-tip1', title: 'Der Zug kann nicht ausweichen', content: 'Ein Zug braucht bei Tempo 100 rund einen Kilometer zum Anhalten. Er kann dir nicht ausweichen.', type: 'info' }
                ],
                guidedPoints: [
                  { id: 'rail-gp1', title: 'Andreaskreuz ernst nehmen', content: 'Am Andreaskreuz hat der Schienenverkehr Vorrang. Niemals dicht auffahren oder auf den Gleisen anhalten.' },
                  { id: 'rail-gp2', title: 'Blink- oder Schrankenanlage beachten', content: 'Bei rotem Blinklicht oder sich senkender Schranke ist vor dem Übergang anzuhalten. Nicht überholen und keine Eile.' }
                ]
              },
              'city-10': {
                title: 'Einsatzfahrzeuge',
                description: 'Blaulicht und Martinshorn (§ 38 StVO)',
                guidedPoints: [
                  { id: 'ev-gp1', title: 'Ruhe bewahren und Platz schaffen', content: 'Früh erkennen, wohin Sie sicher ausweichen können. Nach rechts orientieren, ggf. anhalten, aber niemals Schutzwege oder Gleise blockieren.' }
                ]
              },
              'city-11': {
                title: 'Baustellen & Engstellen',
                description: 'Einspurige Verkehrsführung und Hindernisse (§ 6 StVO)',
                tips: [
                  { id: 'cs-tip1', title: 'Breite beachten', content: 'Das Schild mit der Breitenangabe meint die tatsächliche Breite inklusive Spiegel.', type: 'warning' },
                  { id: 'cs-tip2', title: 'Abstand halten', content: 'In Baustellen bremst der Verkehr oft plötzlich. Mehr Abstand als sonst.', type: 'info' }
                ],
              },
              'city-12': {
                title: 'Stoppschild & Vorfahrtzeichen',
                description: 'Verhalten an Stoppschildern (§ 8 StVO) und Vorfahrtregelungen.',
                guidedPoints: [
                  { id: 'stop-gp1', title: 'Das achteckige Stoppschild', content: 'An einem Stoppschild müssen Sie das Fahrzeug zum vollständigen Stillstand bringen, auch wenn kein anderes Auto kommt.' },
                  { id: 'stop-gp2', title: 'Bewusst anhalten', content: 'Eine feste Sekundenzahl schreibt kein Gesetz vor. Fahrschulen raten zu etwa drei Sekunden, damit der Stillstand deutlich erkennbar ist.' },
                  { id: 'stop-gp3', title: 'Haltlinie vs. Sichtlinie', content: 'Zuerst an der Haltlinie stoppen. Wenn man dort nichts sieht, muss man sich vorsichtig zur Sichtlinie vortasten und ggf. erneut stoppen.' }
                ],
                tips: [
                  { id: 'stop-tip1', title: 'Rollen ist kein Halt', content: 'Alle Räder müssen stillstehen. Rollst du über die Haltlinie, gilt das in der Prüfung als schwerer Fehler und kann zum Nichtbestehen führen.', type: 'warning' }
                ]
              },
              'city-13': {
                title: 'Einbahnstraße: Regeln & Schilder',
                description: 'Beschilderung (§ 41), Einordnen (§ 9) und Parken (§ 12) in der Einbahnstraße.',
                guidedPoints: [
                  { id: 'ow-gp1', title: 'Schilder erkennen', content: 'Achten Sie auf das blaue quadratische Schild mit weißem Pfeil (Zeichen 220). Am anderen Ende steht das "Einfahrt verboten" (Zeichen 267).' },
                  { id: 'ow-gp2', title: 'Linksabbiegen = Links einordnen', content: 'Wollen Sie aus einer Einbahnstraße links abbiegen, müssen Sie sich so weit wie möglich LINKS einordnen.' },
                  { id: 'ow-gp3', title: 'Parken auf beiden Seiten', content: 'In Einbahnstraßen darf sowohl rechts als auch links geparkt werden, sofern Platz bleibt und keine Schilder es verbieten.' },
                  { id: 'ow-gp4', title: 'Radfahrer-Ausnahme', content: 'Achten Sie auf das Zusatzschild "Radfahrer frei". Hier dürfen Radfahrer entgegen der Fahrtrichtung kommen!' }
                ],
                tips: [
                  { id: 'ow-tip1', title: 'Linksabbiegen aus der Einbahnstraße', content: 'Ordne dich möglichst weit links ein, nicht in der Mitte (§ 9 Abs. 1 StVO).', type: 'warning' }
                ]
              },
              'special-1': {
                title: 'Überlandfahrt (Landstraße)',
                description: 'Höhere Geschwindigkeiten, Überholen und Alleen',
                scenarioSectionTitle: 'Landstraßen-Szenarien',
                scenarioSectionSubtitle: 'Gefahren und Besonderheiten außerorts meistern',
                tips: [
                  { id: 'country-tip1', title: 'Durchgezogene Linie', content: 'Du darfst sie nicht überfahren, auch nicht teilweise. Ein Überholen, bei dem du die Linie kreuzen müsstest, ist damit verboten.', type: 'warning' }
                ]
              },
              'special-2': {
                title: 'Autobahn (Autobahnfahrt)',
                description: 'Auffahren, Abfahren, Spurwechsel bei hohen Geschwindigkeiten und Rettungsgasse',
                scenarioSectionTitle: 'Autobahn-Szenarien',
                scenarioSectionSubtitle: 'Sicherer Umgang mit hohen Geschwindigkeiten',
                tips: [
                  { id: 'highway-tip1', title: 'Beschleunigungsstreifen nutzen', content: 'Auf dem Beschleunigungsstreifen Gas geben und Fließverkehr beachten.', type: 'info' }
                ]
              },
              'special-2a': {
                title: 'Autobahn-Sonderregeln',
                description: 'Rettungsgasse, Beschleunigungsstreifen und typische Autobahn-Fehler in der Prüfung.',
                glossary: [
                  { id: 'motorway-ret', term: 'Rettungsgasse', note: 'Bei Stau: linke Spur nach links, alle anderen nach rechts.' },
                  { id: 'motorway-acc', term: 'Beschleunigungsstreifen', note: 'Zum Angleichen an die Geschwindigkeit des fließenden Verkehrs nutzen, nicht zum frühzeitigen Bremsen.' }
                ],
                guidedPoints: [
                  { id: 'motorway-gp1', title: 'Rettungsgasse sofort bilden', content: 'Sobald der Verkehr stockt, bilden Sie die Gasse, nicht erst, wenn das Blaulicht sichtbar ist.' },
                  { id: 'motorway-gp2', title: 'Am Ende des Beschleunigungsstreifens nicht unnötig bremsen', content: 'Auf dem Beschleunigungsstreifen aktiv beschleunigen, Lücke suchen und entschlossen einfädeln. Bremsen am Ende ist ein häufiger Prüfungsfehler.' }
                ],
                tips: [
                  { id: 'motorway-tip1', title: 'Links schafft Platz, rechts ebenso', content: 'Die Rettungsgasse entsteht immer zwischen der linken Spur und allen übrigen Spuren rechts davon.', type: 'info' }
                ]
              },
              'special-3': {
                title: 'Nachtfahrt (Beleuchtung)',
                description: 'Lichtfunktionen, Sichtweiten und Wildgefahr in der Dunkelheit',
                scenarioSectionTitle: 'Nacht-Szenarien',
                scenarioSectionSubtitle: 'Herausforderungen bei Dunkelheit und schlechter Sicht',
                scenarios: [
                  {
                    id: 'night-pedestrian',
                    title: 'Schlecht sichtbarer Fußgänger',
                    situation: 'Innerorts taucht ein dunkel gekleideter Fußgänger nahe eines geparkten Autos auf.',
                    steps: [
                      { id: 1, title: 'Geschwindigkeit anpassen', description: 'Früh verlangsamen, weil Ihre Sicht eingeschränkt ist.', icon: 'Circle' },
                      { id: 2, title: 'Blick an Fahrbahnrand', description: 'Bewegungen am Fahrbahnrand aktiv suchen, besonders bei Bushaltestellen und parkenden Autos.', icon: 'Eye', critical: true },
                      { id: 3, title: 'Bremsbereit bleiben', description: 'Halten Sie genügend Reserve, um vor einem plötzlich querenden Fußgänger sicher anzuhalten.', icon: 'AlertTriangle', critical: true }
                    ]
                  }
                ],
                tips: [
                  { id: 'night-tip1', title: 'Fernlicht richtig nutzen', content: 'Fernlicht ist verboten, wo die Straße durchgehend ausreichend beleuchtet ist, auch innerorts nicht nur außerorts. Abblenden, sobald jemand entgegenkommt oder dicht vor dir fährt (§ 17 Abs. 2 StVO).', type: 'warning' }
                ]
              },
              'special-4': {
                title: 'Gefahrenlehre & defensives Fahren',
                description: 'Gefahren früh erkennen: Kinder, Lieferwagen, Wetter, Sichtbehinderung und typische Überraschungen im deutschen Straßenverkehr.',
                guidedPoints: [
                  { id: 'haz-gp1', title: 'Nicht nur Regeln, sondern Hinweise lesen', content: 'Ball auf der Fahrbahn, Eiswagen, geöffnete Lieferwagenschiebetür oder suchender Blick eines Radfahrers sind Warnzeichen für die nächste Gefahr.' },
                  { id: 'haz-gp2', title: 'Geschwindigkeit proaktiv anpassen', content: 'Defensives Fahren heißt: lieber früh entschärfen als später hart reagieren.' }
                ]
              },
              'exam-1': {
                title: 'Prüfungsreife & Checkliste',
                description: 'Letzte Kontrolle vor der praktischen Prüfung.',
                scenarios: [
                  {
                    id: 'exam-first-minutes',
                    title: 'Die ersten Minuten',
                    situation: 'Der Prüfer stellt sich vor, kontrolliert den Ausweis und stellt ggf. technische Fragen zum Fahrzeug.',
                    steps: [
                      { id: 1, title: 'Dokumente bereithalten', description: 'Lichtbildausweis oder Reisepass griffbereit haben.', icon: 'FileText' },
                      { id: 2, title: 'Sitz & Spiegel einstellen', description: 'Auch wenn es schon passt: Kurz prüfen und ggf. nachstellen, um Sorgfalt zu zeigen.', icon: 'Settings' },
                      { id: 3, title: 'Gurt anlegen', description: 'Nicht vergessen, bevor der Motor gestartet wird!', icon: 'CheckCircle' }
                    ]
                  }
                ],
                tips: [
                  { id: 'check-tip1', title: 'Mitbringen zur Prüfung', content: 'Amtlicher Ausweis (Personalausweis oder Reisepass). Die Ausbildungsbescheinigung muss vorliegen: kläre mit der Fahrschule, wer sie mitbringt. Brille oder Kontaktlinsen, wenn du sie zum Fahren brauchst.', type: 'warning' },
                  { id: 'check-tip2', title: 'Prüfungsdauer', content: 'Die Prüfung dauert für Klasse B mindestens 55 Minuten, davon mindestens 30 Minuten reine Fahrzeit. Drei Grundfahraufgaben sind dabei.', type: 'info' }
                ],
                guidedPoints: [
                  { id: 'exam-gp-breath', title: 'Einatmen, Ausatmen', content: 'Nutzen Sie die Atemtechnik, um Prüfungsstress abzubauen. Ein ruhiger Körper sorgt für einen wachen Geist und bessere Verkehrsbeobachtung.' }
                ]
              },
              'exam-1a': {
                title: 'Fahrzeug sicher verlassen (Holländischer Griff)',
                description: 'Sicheres Türöffnen am Ende der Prüfung und im Alltag.',
                glossary: [
                  { term: 'Holländischer Griff', note: 'Die Tür mit der weiter entfernten Hand öffnen, damit sich der Oberkörper automatisch dreht und der Schulterblick leichter fällt.' }
                ],
                guidedPoints: [
                  { id: 'exit-gp1', title: 'Vor dem Öffnen Spiegel prüfen', content: 'Blick in den Innenspiegel und linken Außenspiegel.' },
                  { id: 'exit-gp2', title: 'Schulterblick nach hinten', content: 'Prüfen, ob ein Radfahrer oder Pkw von hinten kommt.' },
                  { id: 'exit-gp3', title: 'Tür nur einen Spalt öffnen', content: 'Zuerst nur kurz öffnen, um erneut zu sichern, bevor man ganz aussteigt.' }
                ]
              },
              'exam-2': {
                title: 'Prüfungsangst bewältigen',
                description: 'Tipps gegen Nervosität am Prüfungstag.',
                tips: [
                  { id: 'anxiety-tip1', title: 'Ein Fehler ist nicht das Ende', content: 'Der Prüfer bewertet die ganze Fahrt nach festen Kriterien. Ein kleiner Fehler beendet die Prüfung nicht automatisch. Abhaken und auf die nächste Situation konzentrieren.', type: 'success' },
                  { id: 'anxiety-tip2', title: 'Ausreichend Schlaf', content: 'Gehen Sie früh ins Bett und verzichten Sie auf zu viel Koffein vor der Prüfung.', type: 'info' }
                ]
              },
              'exam-2a': {
                title: 'Top-Gründe für das Nichtbestehen',
                description: 'Die wichtigsten Situationen, die in der praktischen Prüfung direkt zum Nichtbestehen führen können.',
                guidedPoints: [
                  { id: 'fail-gp1', title: 'Gefährdung geht immer vor Formfehler', content: 'Wer Vorfahrt nimmt, Fußgänger gefährdet, rote Ampeln missachtet oder massiv unsicher fährt, fällt in der Regel sofort durch.' },
                  { id: 'fail-gp2', title: 'Schulterblick kann entscheidend sein', content: 'Einmal vergessen ist oft kein Problem, aber mehrmaliges Ignorieren des Schulterblicks (z.B. beim Abbiegen) führt zum Nichtbestehen.' },
                  { id: 'fail-gp3', title: 'Zu schnell oder zu zögerlich', content: 'Tempo nicht an Situation, Sicht und Wetter anpassen ist ein häufiger Grund. Fahre zügig, aber immer so, dass du jederzeit sicher anhalten kannst.' },
                  { id: 'fail-gp4', title: 'Beobachtung und Absicherung fehlen', content: 'Spiegel, Schulterblick und Rundum-Blick vor Abbiegen, Spurwechsel und Rückwärtsfahren klar zeigen. Der Prüfer bewertet, was er sehen kann.' }
                ]
              },
              'exam-3': {
                title: 'Umweltbewusstes Fahren',
                description: 'Spritsparendes Fahren und niedrige Drehzahlen.',
                tips: [
                  { id: 'eco-tip1', title: 'Früh hochschalten', content: 'Früh hochschalten, etwa bei 2000 U/min (ADAC).', type: 'info' },
                  { id: 'eco-tip2', title: 'Vorausschauend fahren', content: 'Siehst du eine rote Ampel, nimm früh den Fuß vom Gas und lass das Auto im Gang rollen. Dann spritzt der Motor keinen Kraftstoff ein (Schubabschaltung).', type: 'info' }
                ]
              },
              'exam-sim': {
                title: 'Prüfungssimulation',
                description: 'Realistische Simulation mit Zeitdruck und Feedback.'
              }
            },
            basics0Steps: [
              { title: 'Rechts vor links', description: 'Ohne Schilder, Ampel oder Polizei hat Vorfahrt, wer von rechts kommt. Das gilt auch in Wohngebieten und Tempo-30-Zonen.' },
              { title: 'Rot heißt Halt', description: 'Rechts abbiegen bei Rot ist verboten. Nur mit dem grünen Pfeilschild darfst du, und zwar erst nach vollständigem Halt und nur vom rechten Fahrstreifen.' },
              { title: 'Tempo', description: 'Innerorts 50 km/h, außerorts 100 km/h, wenn nichts anderes ausgeschildert ist. Auf der Autobahn gibt es oft kein festes Limit, achte auf die Schilder.' },
              { title: 'Probezeit und Alkohol', description: 'Neue Führerscheine haben zwei Jahre Probezeit. In der Probezeit und unter 21 gilt ein absolutes Alkoholverbot am Steuer.' },
              { title: 'Handy', description: 'Das Handy in der Hand ist verboten, auch an der roten Ampel. Erlaubt ist nur Sprachsteuerung oder ein kurzer Blick auf ein fest angebrachtes Gerät.' },
              { title: 'Rettungsgasse und Ausrüstung', description: 'Stockt der Verkehr auf Autobahn oder mehrspuriger Landstraße, bildest du sofort eine Rettungsgasse zwischen dem linken und dem nächsten Fahrstreifen. Warnweste, Warndreieck und Verbandkasten gehören immer ins Auto.' },
            ],
            city8Steps: [
              { title: 'Situation erkennen', description: 'Du kommst aus einer Einfahrt, einem Parkplatz, über einen abgesenkten Bordstein oder aus einem verkehrsberuhigten Bereich. Dann hast du keine Vorfahrt (§ 10 StVO).' },
              { title: 'Ankündigen', description: 'Blinke rechtzeitig und deutlich.' },
              { title: 'Langsam vortasten', description: 'Fahr langsam bis zur Sichtlinie vor, achte auf Fußgänger und Radfahrer auf Gehweg und Radweg.' },
              { title: 'Niemanden gefährden', description: 'Du fährst erst, wenn eine Gefährdung anderer ausgeschlossen ist. Siehst du nicht genug, lass dich einweisen.' },
              { title: 'Hineinfahren', description: 'Auch beim Abbiegen in ein Grundstück darfst du niemanden gefährden. Blinker, Spiegel, Schulterblick, dann langsam einfahren (§ 9 Abs. 5 StVO).' },
            ],
            city9Steps: [
              { title: 'Ankündigung erkennen', description: 'Baken mit drei, zwei und einem Streifen kündigen den Übergang an, etwa 240, 160 und 80 m vorher.' },
              { title: 'Mäßig heranfahren', description: 'Fahr mit mäßiger Geschwindigkeit heran. Ab den Baken darfst du nicht überholen.' },
              { title: 'Züge haben Vorrang', description: 'Am Andreaskreuz haben Schienenfahrzeuge immer Vorrang.' },
              { title: 'Wann warten', description: 'Vor dem Andreaskreuz warten bei rotem Blinklicht, gelbem oder rotem Licht, sich senkenden oder geschlossenen Schranken oder wenn ein Zug kommt.' },
              { title: 'Nur fahren, wenn frei', description: 'Fahr nur über die Gleise, wenn du dahinter sicher Platz hast. Auf dem Übergang darfst du nicht halten.' },
              { title: 'Im Notfall', description: 'Bleibst du auf den Gleisen stehen: sofort aussteigen, alle raus, weg vom Übergang, dann 112 anrufen.' },
            ],
            city10Steps: [
              { title: 'Blaulicht und Martinshorn', description: 'Beides zusammen heißt: sofort freie Bahn schaffen (§ 38 StVO).' },
              { title: 'Nur Blaulicht', description: 'Blaulicht ohne Horn ist eine Warnung, zum Beispiel an einer Unfallstelle. Langsam und vorsichtig vorbeifahren.' },
              { title: 'Platz machen, ohne zu gefährden', description: 'Rechts ran, langsamer werden, notfalls anhalten. Gefährde dabei niemanden.' },
              { title: 'Rettungsgasse', description: 'Auf Autobahn und mehrspurigen Außerortsstraßen bildest du die Gasse schon bei stockendem Verkehr: zwischen dem linken und dem nächsten Fahrstreifen.' },
              { title: 'Bus mit Warnblinker', description: 'Ein Linien- oder Schulbus, der mit Warnblinker eine Haltestelle anfährt, darf nicht überholt werden. Steht er mit Warnblinker, fährst du nur mit Schrittgeschwindigkeit vorbei, auch im Gegenverkehr.' },
            ],
            special4Steps: [
              { title: 'Ständige Vorsicht', description: 'Die Grundregel heißt: ständige Vorsicht und gegenseitige Rücksicht (§ 1 StVO).' },
              { title: 'Weit vorausschauen', description: 'Schau weit nach vorn und auf Hinweise: Ball auf der Straße, Lieferwagen mit Warnblinker, Bus an der Haltestelle.' },
              { title: 'Kinder, Ältere, Hilfsbedürftige', description: 'Siehst du sie, verringerst du die Geschwindigkeit und bist bremsbereit (§ 3 Abs. 2a StVO).' },
              { title: 'Abstand halten', description: 'Der Abstand muss reichen, um anzuhalten, wenn der Vordermann bremst. Faustregel außerorts: halber Tacho in Metern.' },
              { title: 'Anhalteweg kennen', description: 'Anhalteweg ist Reaktionsweg plus Bremsweg. Bei 50 km/h sind das rund 40 m, bei Nässe deutlich mehr.' },
              { title: 'Mit Fehlern anderer rechnen', description: 'Plane ein, dass andere Fehler machen. Bremsbereit sein ist besser als im Recht sein.' },
            ],
            exam1aSteps: [
              { title: 'Anhalten und sichern', description: 'Feststellbremse, Gang raus oder P, Motor aus. Das Fahrzeug gegen unbefugte Benutzung sichern.' },
              { title: 'Spiegel prüfen', description: 'Innen- und Außenspiegel: Kommt jemand von hinten, vor allem Radfahrer?' },
              { title: 'Holländischer Griff', description: 'Öffne die Fahrertür mit der rechten Hand. Dein Oberkörper dreht sich dabei mit, und du schaust automatisch nach hinten.' },
              { title: 'Erst einen Spalt', description: 'Öffne die Tür zuerst nur einen Spalt und schau noch einmal.' },
              { title: 'Niemanden gefährden', description: 'Beim Aussteigen muss eine Gefährdung anderer ausgeschlossen sein (§ 14 StVO). Das gilt auch für Beifahrer.' },
            ],
            exam2aSteps: [
              { title: 'Die Zahlen', description: '2025 haben 37 % die praktische Prüfung Klasse B nicht bestanden. 65 % bestehen im ersten Versuch (TÜV-Verband, Februar 2026).' },
              { title: 'Gefährdung ist das Hauptproblem', description: 'Wer andere gefährdet, riskiert den Abbruch. Wie schwer ein Fehler wiegt, hängt vor allem davon ab, ob jemand gefährdet wurde.' },
              { title: 'Vorfahrt und Beobachtung', description: 'Vorfahrtsfehler und fehlende Beobachtung, etwa ein vergessener Schulterblick, gehören zu den häufig genannten Gründen.' },
              { title: 'Tempo passend wählen', description: 'Zu schnell ist gefährlich, zu zögerlich behindert andere. Fahr so, wie es Schild und Situation verlangen.' },
              { title: 'Rote Ampel und Stoppschild', description: 'Rot überfahren oder am Stoppschild nicht vollständig anhalten sind schwere Fehler.' },
            ],
            city3Steps: [
              { title: 'Schilder prüfen', description: 'Kreisverkehrszeichen und Vorfahrt gewähren an der Einfahrt heißen: Der Verkehr im Kreis hat Vorfahrt.' },
              { title: 'Ohne Blinker einfahren', description: 'Beim Einfahren blinkst du nicht. Lass den Verkehr im Kreis vorbei, dann fährst du ein.' },
              { title: 'Rechts herum', description: 'Du fährst immer rechts herum. Die Mittelinsel darfst du nicht überfahren, auch wenn sie nur aufgemalt ist.' },
              { title: 'Nicht halten', description: 'Im Kreisverkehr darfst du auf der Fahrbahn nicht halten.' },
              { title: 'Ausfahren ankündigen', description: 'Blinke rechts, wenn du die Ausfahrt nimmst. Achte auf Radfahrer rechts neben dir.' },
              { title: 'Fußgänger an der Ausfahrt', description: 'Fußgänger an der Ausfahrt haben Vorrang vor dir, wenn du ausfährst.' },
            ],
            city4Steps: [
              { title: 'Früh erkennen', description: 'Schild Fußgängerüberweg und Zebrastreifen früh erkennen, bremsbereit sein.' },
              { title: 'Mäßig heranfahren', description: 'Will jemand erkennbar hinüber, fährst du mäßig heran und wartest, wenn nötig.' },
              { title: 'Nicht überholen', description: 'An Zebrastreifen darfst du nicht überholen.' },
              { title: 'Nicht draufstellen', description: 'Stockt der Verkehr, fährst du nicht auf den Zebrastreifen, wenn du dort warten müsstest. Halten ist auf ihm und bis 5 m davor verboten.' },
              { title: 'Radfahrer und Bahnen', description: 'Fährt ein Radfahrer über den Zebrastreifen, hat er keinen Vorrang. Straßenbahnen haben am Zebrastreifen Vorrang vor Fußgängern.' },
            ],
            city5Steps: [
              { title: 'Früh ankündigen', description: 'Spiegel, Blinker rechts, rechtzeitig und deutlich.' },
              { title: 'Rechts einordnen', description: 'Ordne dich möglichst weit rechts ein.' },
              { title: 'Noch einmal schauen', description: 'Vor dem Einordnen und noch einmal vor dem Abbiegen auf den Verkehr hinter dir achten, besonders auf Radfahrer rechts (§ 9 Abs. 1 StVO).' },
              { title: 'Radfahrer und Fußgänger zuerst', description: 'Radfahrer, die geradeaus fahren, haben Vorrang. Auf Fußgänger nimmst du besondere Rücksicht und wartest, wenn nötig.' },
              { title: 'Grünpfeilschild', description: 'Mit dem grünen Pfeilschild darfst du bei Rot rechts abbiegen, aber erst nach einem vollständigen Halt.' },
            ],
            city5aSteps: [
              { title: 'Verkehrsberuhigter Bereich erkennen', description: 'Blaues Schild mit Haus, Kind und Auto. Ab hier gilt Schrittgeschwindigkeit.' },
              { title: 'Schrittgeschwindigkeit', description: 'Kein Gesetz nennt eine Zahl. Gerichte sehen Schrittgeschwindigkeit bei etwa 7 bis höchstens 10 km/h.' },
              { title: 'Fußgänger überall', description: 'Fußgänger dürfen die ganze Straße nutzen, Kinder dürfen überall spielen. Parken nur auf markierten Flächen.' },
              { title: 'Ausfahren', description: 'Beim Verlassen des Bereichs musst du allen Vorrang gewähren (§ 10 StVO).' },
              { title: 'Tempo-30-Zone', description: 'Schild mit 30 in der Zone. Hier gilt grundsätzlich rechts vor links, Ampeln gibt es in der Regel nicht.' },
              { title: 'Ende der Zone', description: 'Die Zone endet erst am Schild Ende Tempo-30-Zone.' },
            ],
            city5bSteps: [
              { title: 'Verengung erkennen', description: 'Ein Schild zeigt, dass ein Fahrstreifen endet. Bleib auf deinem Fahrstreifen.' },
              { title: 'Bis zur Engstelle', description: 'Fahr bis kurz vor die Verengung. Das ist richtig und kein Drängeln.' },
              { title: 'Abwechselnd einfädeln', description: 'Unmittelbar vor der Verengung wechselt ihr ab: immer ein Auto aus jedem Fahrstreifen (§ 7 Abs. 4 StVO).' },
              { title: 'Lücke lassen', description: 'Fährst du auf dem durchgehenden Fahrstreifen, lässt du ein Auto vor dir einfädeln.' },
              { title: 'Nicht erzwingen', description: 'Blinker, Spiegel, Schulterblick. Einfädeln nur, wenn Platz ist, nicht erzwingen.' },
            ],
            city5cSteps: [
              { title: 'Bus mit Warnblinker kommt an', description: 'Fährt ein Linienbus mit Warnblinklicht an eine Haltestelle heran, darfst du ihn nicht überholen (§ 20 Abs. 3 StVO).' },
              { title: 'Haltender Bus mit Warnblinker', description: 'Steht er mit Warnblinklicht, fährst du nur mit Schrittgeschwindigkeit vorbei. Das gilt auch für den Gegenverkehr (§ 20 Abs. 4 StVO).' },
              { title: 'Abstand und warten', description: 'Halte so viel Abstand, dass du Fahrgäste nicht gefährdest. Wenn nötig, wartest du.' },
              { title: 'Bus ohne Warnblinker', description: 'Auch an haltenden Bussen ohne Warnblinklicht fährst du nur vorsichtig vorbei, auch im Gegenverkehr (§ 20 Abs. 1 StVO).' },
              { title: 'Bus abfahren lassen', description: 'Will der Bus von der Haltestelle abfahren, lässt du ihn. Wenn nötig, wartest du (§ 20 Abs. 5 StVO).' },
              { title: 'Nicht an der Haltestelle parken', description: 'Bis je 15 m vor und hinter dem Haltestellenschild darfst du nicht parken.' },
            ],
            city6Steps: [
              { title: 'Früh planen', description: 'Wechsle rechtzeitig, nicht erst kurz vor der Kreuzung.' },
              { title: 'Spiegel', description: 'Erst Innenspiegel, dann Außenspiegel auf der Seite, auf die du willst.' },
              { title: 'Blinken', description: 'Jeden Fahrstreifenwechsel kündigst du rechtzeitig und deutlich mit dem Blinker an (§ 7 Abs. 5 StVO).' },
              { title: 'Schulterblick', description: 'Direkt vor dem Wechsel schaust du über die Schulter in den toten Winkel.' },
              { title: 'Nur ohne Gefährdung wechseln', description: 'Du wechselst nur, wenn eine Gefährdung anderer ausgeschlossen ist. Sonst wartest du.' },
              { title: 'Linien beachten', description: 'Eine durchgezogene Linie zwischen Fahrstreifen darfst du nicht überfahren. Nach dem Wechsel Blinker aus.' },
            ],
            city7Steps: [
              { title: 'Halten oder Parken', description: 'Wer sein Auto verlässt oder länger als 3 Minuten hält, parkt (§ 12 Abs. 2 StVO).' },
              { title: 'Absolutes Haltverbot', description: 'Rundes Schild, rot umrandet, rotes Kreuz auf Blau: Hier darfst du nicht halten.' },
              { title: 'Eingeschränktes Haltverbot', description: 'Rundes Schild mit einem roten Schrägstrich: höchstens 3 Minuten halten, ausgenommen zum Ein- und Aussteigen oder Be- und Entladen.' },
              { title: 'Abstand zu Kreuzungen', description: 'Bis 5 m vor und hinter Kreuzungen und Einmündungen darfst du nicht parken. Ist rechts ein Radweg baulich angelegt, vor der Kreuzung bis 8 m (§ 12 Abs. 3 StVO).' },
              { title: 'Richtige Seite', description: 'Du hältst und parkst am rechten Fahrbahnrand. In Einbahnstraßen auch links (§ 12 Abs. 4 StVO).' },
              { title: 'Weitere Parkverbote', description: 'Nicht vor Grundstückseinfahrten parken. An engen und unübersichtlichen Stellen und in scharfen Kurven darfst du nicht einmal halten.' },
            ],
            city13Steps: [
              { title: 'Schild erkennen', description: 'Blaues Schild mit weißem Pfeil: Du fährst nur in Pfeilrichtung.' },
              { title: 'Verbot der Einfahrt', description: 'Rundes rotes Schild mit weißem Balken: Von dieser Seite darfst du nicht einfahren.' },
              { title: 'Linksabbiegen', description: 'Zum Linksabbiegen ordnest du dich möglichst weit links ein (§ 9 Abs. 1 StVO).' },
              { title: 'Rechtsabbiegen', description: 'Zum Rechtsabbiegen ordnest du dich rechts ein, wie sonst auch.' },
              { title: 'Parken', description: 'Parken ist rechts und links erlaubt, wenn kein Schild etwas anderes sagt.' },
              { title: 'Radfahrer frei', description: 'Mit dem Zusatzzeichen Radfahrer frei kommen dir Radfahrer entgegen. Lass ihnen genug Platz.' },
            ],
            special2Steps: [
              { title: 'Beschleunigen', description: 'Auf dem Beschleunigungsstreifen gibst du zügig Gas und passt dich dem Tempo auf der Autobahn an.' },
              { title: 'Einfädeln', description: 'Spiegel, Blinker links, Schulterblick links. Der Verkehr auf der Autobahn hat Vorfahrt (§ 18 Abs. 3 StVO).' },
              { title: 'Rechts fahren', description: 'Fahr rechts, überhol links. Ohne Tempolimit gilt die Richtgeschwindigkeit 130 km/h.' },
              { title: 'Verboten auf der Autobahn', description: 'Wenden, Rückwärtsfahren und Halten sind verboten, auch auf dem Seitenstreifen (§ 18 StVO).' },
              { title: 'Ausfahren', description: 'Früh rechts einordnen, rechtzeitig blinken. Bremsen erst auf dem Ausfädelungsstreifen.' },
              { title: 'Ausfahrt verpasst', description: 'Fahr ruhig weiter bis zur nächsten Ausfahrt.' },
            ],
            special2aSteps: [
              { title: 'Rettungsgasse sofort', description: 'Sobald der Verkehr nur noch Schrittgeschwindigkeit fährt oder steht, bildest du die Rettungsgasse, nicht erst beim Blaulicht (§ 11 Abs. 2 StVO).' },
              { title: 'Wo die Gasse ist', description: 'Zwischen dem ganz linken und dem Fahrstreifen rechts daneben. Linke Spur nach links, alle anderen nach rechts.' },
              { title: 'Stauende', description: 'Am Stauende darfst du den Warnblinker einschalten, um die Fahrzeuge hinter dir zu warnen (§ 16 Abs. 2 StVO).' },
              { title: 'Panne', description: 'Warnblinker, auf den Seitenstreifen, Warnweste an, hinter die Schutzplanke. Warndreieck mindestens 150 m dahinter aufstellen (ADAC).' },
              { title: 'Seitenstreifen', description: 'Der Seitenstreifen ist kein Fahrstreifen. Du fährst nur darauf, wenn Schilder ihn freigeben.' },
              { title: 'Keine Lücke', description: 'Findest du auf dem Beschleunigungsstreifen keine Lücke, bremst du rechtzeitig und wartest notfalls am Ende. Erzwingen ist keine Option.' },
            ],
            special3Steps: [
              { title: 'Licht an', description: 'Bei Dunkelheit fährst du mit Abblendlicht. Nur mit Standlicht darfst du nicht fahren (§ 17 Abs. 2 StVO).' },
              { title: 'Fahren auf Sicht', description: 'Fahr nur so schnell, dass du innerhalb der Strecke anhalten kannst, die du überblickst (§ 3 Abs. 1 StVO). Nachts ist das oft nur der Lichtkegel.' },
              { title: 'Fernlicht', description: 'Fernlicht darfst du nutzen, wo die Straße nicht ausreichend beleuchtet ist.' },
              { title: 'Abblenden', description: 'Blende rechtzeitig ab, wenn jemand entgegenkommt oder dicht vor dir fährt.' },
              { title: 'Geblendet', description: 'Schau an den rechten Fahrbahnrand und nimm Tempo raus.' },
              { title: 'Fußgänger und Wild', description: 'Dunkel gekleidete Fußgänger und Radfahrer siehst du spät. Steht Wild am Rand: abblenden, hupen, bremsbereit sein.' },
            ],
            exam1Steps: [
              { title: 'Mitbringen', description: 'Personalausweis oder Reisepass. Die Ausbildungsbescheinigung muss vorliegen. Brille, wenn du sie zum Fahren brauchst.' },
              { title: 'Dauer', description: 'Mindestens 55 Minuten insgesamt, davon mindestens 30 Minuten reine Fahrzeit.' },
              { title: 'Drei Grundfahraufgaben', description: 'Eine Aufgabe zum Rückwärtsfahren oder Längsparken, dazu zwei aus: Umkehren, Einparken quer oder schräg, Gefahrbremsung.' },
              { title: 'Sonderfahrten erledigt', description: 'Vor der Prüfung brauchst du 12 Sonderfahrten: 5 Überland, 4 Autobahn, 3 bei Dunkelheit.' },
              { title: 'Vor dem Losfahren', description: 'Sitz, Spiegel und Gurt einstellen, in Ruhe. Das gehört zur Fahrt.' },
              { title: 'Nachfragen erlaubt', description: 'Hast du eine Anweisung nicht verstanden, frag nach.' },
            ],
            exam2Steps: [
              { title: 'Probeprüfung', description: 'Mach mit deinem Fahrlehrer eine Probeprüfung unter echten Bedingungen. Bekanntes macht weniger Angst.' },
              { title: 'Schlaf', description: 'Geh am Abend vorher früh ins Bett und trink wenig Kaffee.' },
              { title: 'Früh da sein', description: 'Plane Zeit ein, damit du nicht abgehetzt ankommst.' },
              { title: 'Atmen', description: 'Atme langsam ein und noch langsamer aus. Das beruhigt den Puls.' },
              { title: 'Fehler abhaken', description: 'Ist dir etwas passiert, denk nicht mehr daran. Konzentrier dich auf die nächste Situation.' },
              { title: 'Nachfragen', description: 'Nicht verstanden? Frag nach. Das ist kein Fehler.' },
            ],
            exam3Steps: [
              { title: 'Früh hochschalten', description: 'Schalte früh hoch, etwa bei 2000 U/min (ADAC).' },
              { title: 'Nicht untertourig', description: 'Ruckelt das Auto, ist der Gang zu hoch. Dann einen Gang runter.' },
              { title: 'Im Gang rollen', description: 'Rote Ampel voraus? Früh vom Gas und im Gang rollen lassen. Dann spritzt der Motor keinen Kraftstoff ein.' },
              { title: 'Motor aus', description: 'Lass den Motor nicht unnötig laufen, auch nicht zum Warmlaufen im Stand (§ 30 Abs. 1 StVO). Bei langen Wartezeiten Motor aus.' },
              { title: 'Reifen und Ballast', description: 'Richtiger Reifendruck, kein unnötiges Gepäck, Dachbox ab, wenn du sie nicht brauchst.' },
              { title: 'Gleichmäßig fahren', description: 'Gleichmäßiges Tempo und Abstand sparen mehr als ständiges Gasgeben und Bremsen.' },
            ],
            city1Steps: [
              { title: 'Kreuzung erkennen', description: 'Keine Ampel, kein Vorfahrtsschild, keine Polizei: Dann gilt rechts vor links (§ 8 StVO). Auch in Tempo-30-Zonen.' },
              { title: 'Früh vom Gas', description: 'Wer warten muss, zeigt das durch mäßige Geschwindigkeit. Fahr so heran, dass du sicher anhalten kannst.' },
              { title: 'Nach rechts schauen', description: 'Rechts zuerst, dann links. Verdeckt etwas die Sicht, tastest du dich langsam vor.' },
              { title: 'Vorfahrt gewähren', description: 'Kommt jemand von rechts, lässt du ihn fahren. Er darf weder gefährdet noch wesentlich behindert werden.' },
              { title: 'Ausnahmen', description: 'Wer aus Feld- oder Waldwegen, Grundstücken, Fußgängerzonen oder verkehrsberuhigten Bereichen kommt, muss immer warten, auch wenn er von rechts kommt.' },
              { title: 'Alle gleichzeitig', description: 'Kommen von allen Seiten Autos, verständigt ihr euch, zum Beispiel per Handzeichen. Wer zuerst da war, hat keinen Vorrang.' },
            ],
            city2Steps: [
              { title: 'Früh ankündigen', description: 'Spiegel, Blinker links, rechtzeitig und deutlich.' },
              { title: 'Einordnen', description: 'Schulterblick links, dann bis zur Fahrbahnmitte einordnen, in Einbahnstraßen möglichst weit links. Auf Schienen nur, wenn keine Bahn behindert wird.' },
              { title: 'Gegenverkehr hat Vorrang', description: 'Lass Gegenverkehr durch, der geradeaus fährt oder rechts abbiegt, auch Radfahrer, E-Scooter und Straßenbahnen.' },
              { title: 'In der Kreuzung warten', description: 'Bei Grün fährst du in die Kreuzung ein und wartest dort mit geraden Rädern, bis eine Lücke kommt.' },
              { title: 'Voreinander abbiegen', description: 'Biegen dir Autos ebenfalls links ab, fahrt ihr in der Regel voreinander vorbei, wenn Markierungen oder die Lage nichts anderes vorgeben.' },
              { title: 'Fußgänger beachten', description: 'Überqueren Fußgänger die Straße, in die du abbiegst, wartest du. Danach zügig abbiegen.' },
            ],
            city12Steps: [
              { title: 'Schild erkennen', description: 'Achteckig, rot, STOP: Du musst immer anhalten, auch wenn niemand kommt.' },
              { title: 'Wo anhalten', description: 'An der Haltlinie. Ohne Haltlinie dort, wo du die Straße einsehen kannst, nicht am Schild.' },
              { title: 'Vollständig stehen', description: 'Alle Räder stehen still. Rollen zählt nicht als Halt.' },
              { title: 'Vortasten', description: 'Siehst du an der Haltlinie nicht genug, tastest du dich danach langsam bis zur Sichtlinie vor. Ist dort frei, darfst du ohne zweiten Stopp einfahren.' },
              { title: 'Was geht vor?', description: 'Polizei vor Ampel, Ampel vor Schildern, Schilder vor rechts vor links.' },
            ],
            special1Steps: [
              { title: 'Tempo', description: 'Außerorts max. 100 km/h für Pkw, wenn nichts anderes ausgeschildert ist. Bei Sicht unter 50 m durch Nebel, Schnee oder Regen max. 50 km/h.' },
              { title: 'Halte die Sichtweite ein', description: 'Fahr nur so schnell, dass du innerhalb der Strecke anhalten kannst, die du überblickst.' },
              { title: 'Rechts fahren', description: 'Rechtsfahrgebot gilt immer, besonders in Kurven und vor Kuppen.' },
              { title: 'Kurven', description: 'Vor der Kurve bremsen, in der Kurve gleichmäßig fahren, den Blick zum Kurvenausgang.' },
              { title: 'Überholen', description: 'Nur, wenn du die ganze Strecke überblickst, der Gegenverkehr nicht behindert wird und du deutlich schneller bist. Zu Radfahrern mindestens 2 m Abstand.' },
              { title: 'Licht', description: 'Fernlicht nur ohne Gegenverkehr und nicht auf durchgehend beleuchteten Straßen. Bei Gegenverkehr rechtzeitig abblenden.' },
            ],
            city11Steps: [
              { title: 'Früh erkennen', description: 'Baustellenschilder, Leitbaken und Tempolimits ankündigen. Geschwindigkeit rechtzeitig anpassen.' },
              { title: 'Wer wartet?', description: 'Liegt das Hindernis auf deiner Seite, lässt du den Gegenverkehr zuerst durch (§ 6 StVO).' },
              { title: 'Schilder gehen vor', description: 'Das Schild mit rotem und schwarzem Pfeil heißt: Gegenverkehr hat Vorrang. Das Schild mit weißem und rotem Pfeil heißt: Du hast Vorrang.' },
              { title: 'Vorbeifahren ankündigen', description: 'Ausscheren und Wiedereinordnen wie beim Überholen: Spiegel, Blinker, Schulterblick.' },
              { title: 'Gelb vor Weiß', description: 'Gelbe Baustellenmarkierungen gelten vor den weißen. Folge den gelben Linien. (§ 39 StVO)' },
              { title: 'Reißverschluss', description: 'Endet ein Fahrstreifen, fährst du bis zum Beginn der Verengung und fädelst dort abwechselnd ein.' },
            ],
            basics1Steps: [
              { title: 'Sitzabstand', description: 'Tritt Kupplung (oder Bremse) ganz durch. Dein Knie soll dabei noch leicht gebeugt sein, nicht durchgestreckt.' },
              { title: 'Rückenlehne', description: 'Lehne möglichst aufrecht, Schulterblätter liegen an. Zum Airbag bleiben etwa 25 bis 30 cm.' },
              { title: 'Sitzhöhe', description: 'Deine Augen sind etwa auf halber Höhe der Windschutzscheibe, und du siehst alle Anzeigen.' },
              { title: 'Kopfstütze', description: 'So hoch wie möglich, die Oberkante höchstens auf Höhe deines Scheitels. Bei einem Auffahrunfall schützt sie deinen Nacken.' },
              { title: 'Lenkrad', description: 'Schultern an der Lehne, Arm ausstrecken: Das Handgelenk liegt oben auf dem Lenkradkranz. Gefahren wird mit beiden Händen auf 9 und 3 Uhr.' },
              { title: 'Gurt', description: 'Der Gurt läuft über die Schultermitte, nicht am Hals, und das Beckenband tief über dem Becken.' },
              { title: 'Spiegel', description: 'Erst einstellen, wenn du sitzt und angeschnallt bist. Innenspiegel: die ganze Heckscheibe. Außenspiegel: ein schmaler Streifen vom eigenen Auto, der Rest Straße. Den toten Winkel deckt kein Spiegel ab, dafür gibt es den Schulterblick.' },
            ],
            basics1bSteps: [
              { title: 'Warum?', description: 'Jeder Außenspiegel hat einen toten Winkel. Radfahrer, Roller oder ein Auto daneben siehst du dort nur mit einem Blick über die Schulter.' },
              { title: 'Reihenfolge', description: 'Innenspiegel, Außenspiegel, Blinker, Schulterblick. Erst dann lenkst du.' },
              { title: 'Anfahren vom Rand', description: 'Blinker links und Blick über die linke Schulter, bevor du losfährst. Wer vom Rand anfährt, darf niemanden gefährden (§ 10 StVO).' },
              { title: 'Fahrstreifenwechsel und Überholen', description: 'Blick auf die Seite, auf die du wechselst. Ein Wechsel ist nur erlaubt, wenn eine Gefährdung ausgeschlossen ist (§ 7 StVO).' },
              { title: 'Abbiegen', description: 'Vor dem Einordnen und noch einmal vor dem Abbiegen auf den Verkehr hinter dir achten (§ 9 StVO). Beim Rechtsabbiegen besonders auf Radfahrer rechts neben dir.' },
              { title: 'Aussteigen', description: 'Vor dem Öffnen der Tür nach hinten schauen. Tipp: mit der rechten Hand öffnen (Holländischer Griff), dann dreht sich dein Oberkörper automatisch mit.' },
            ],
            basics2Steps: [
              { title: 'Vorbereiten', description: 'Kupplung ganz durchtreten, ersten Gang einlegen. Der rechte Fuß steht auf der Bremse.' },
              { title: 'Schauen und Blinken', description: 'Innenspiegel, linker Außenspiegel, Blinker links, Schulterblick links. Beim Anfahren vom Rand ist der Blinker Pflicht (§ 10 StVO).' },
              { title: 'Schleifpunkt finden', description: 'Kupplung langsam kommen lassen, bis das Auto leicht zieht und der Motor etwas tiefer brummt. Der Punkt ist bei jedem Auto etwas anders.' },
              { title: 'Losfahren', description: 'Am Schleifpunkt Handbremse lösen, etwas Gas geben und die Kupplung gefühlvoll ganz kommen lassen. Den Blinker wieder ausschalten.' },
              { title: 'Am Berg', description: 'Handbremse angezogen lassen, bis du am Schleifpunkt merkst, dass das Auto zieht. Erst dann lösen, so rollst du nicht zurück.' },
              { title: 'Anhalten', description: 'Spiegel, rechts blinken, gleichmäßig bremsen. Kurz bevor das Auto steht, Kupplung durchtreten, damit der Motor nicht ausgeht.' },
              { title: 'Sichern', description: 'Handbremse anziehen, Gang heraus (Leerlauf), dann Füße von den Pedalen. Beim Abstellen am Berg zusätzlich einen Gang einlegen.' },
            ],
            basics2aSteps: [
              { title: 'Starten', description: 'Rechter Fuß fest auf der Bremse. Der Motor startet nur in P oder N.' },
              { title: 'Nur der rechte Fuß', description: 'Gas und Bremse bedienst du nur mit dem rechten Fuß. Der linke bleibt ruhig auf der Fußstütze.' },
              { title: 'Fahrstufe wählen', description: 'Mit dem Fuß auf der Bremse auf D (vorwärts) oder R (rückwärts) schalten. Nur im Stand wechseln.' },
              { title: 'Schauen und Blinken', description: 'Spiegel, Blinker links, Schulterblick links. Beim Anfahren vom Rand ist der Blinker Pflicht (§ 10 StVO).' },
              { title: 'Losfahren', description: 'Feststellbremse lösen und die Bremse langsam freigeben. Das Auto kriecht los, dann vorsichtig Gas geben. Mit Autohold fährt das Auto erst los, wenn du Gas gibst.' },
              { title: 'Anhalten', description: 'Spiegel, rechts blinken, gleichmäßig bremsen und auf der Bremse bleiben. Der Wagen kriecht sonst weiter.' },
              { title: 'Sichern', description: 'Im Stand auf P schalten und die Feststellbremse anziehen. Erst dann den Fuß von der Bremse nehmen.' },
            ],
            basics3Steps: [
              { title: 'Kupplung ganz durch', description: 'Zum Schalten trittst du die Kupplung immer ganz durch.' },
              { title: 'Gang wechseln', description: 'Gas weg, Kupplung treten, Gang wechseln, Kupplung gefühlvoll kommen lassen, wieder Gas.' },
              { title: 'Früh hochschalten', description: 'Schalte etwa bei 2000 bis 2500 U/min hoch. Das spart Sprit und ist umweltschonend, beides gehört zur Ausbildung.' },
              { title: 'Gänge überspringen', description: 'Beim Hochschalten darfst du Gänge überspringen, zum Beispiel von 2 in 4. Beim Runterschalten nur, wenn das Tempo passt.' },
              { title: 'Bergab Motorbremse', description: 'Bergab bleibst du im Gang und nutzt die Motorbremse. Bei starkem Gefälle einen kleineren Gang wählen.' },
              { title: 'Fuß weg von der Kupplung', description: 'Lass den Fuß nicht auf der Kupplung ruhen. Das verschleißt sie.' },
            ],
            basics3aSteps: [
              { title: 'Die Fahrstufen', description: 'P Parken, R Rückwärts, N Neutral, D Fahren. Manche Autos haben S (Sport) oder M mit + und - zum manuellen Schalten.' },
              { title: 'Nur im Stand wechseln', description: 'Zwischen D und R und auf P schaltest du nur, wenn das Auto steht.' },
              { title: 'Kickdown', description: 'Gaspedal ganz durchtreten löst den Kickdown aus. Das Getriebe schaltet zurück und beschleunigt kräftig, zum Beispiel beim Überholen.' },
              { title: 'Bergab manuell eingreifen', description: 'Auf langen Gefällstrecken wählst du per Tiptronic, S oder B einen kleineren Gang. So bremst der Motor mit.' },
              { title: 'An der Ampel', description: 'Bleib in D und auf der Bremse, statt das Auto kriechen zu lassen.' },
            ],
            basics4Steps: [
              { title: '9 und 3 Uhr', description: 'Beide Hände auf 9 und 3 Uhr, Arme leicht gebeugt. So hast du die beste Kontrolle.' },
              { title: 'Nicht oben greifen', description: 'Greifst du oben auf 12 Uhr, kann der Airbag deinen Arm ins Gesicht schlagen.' },
              { title: 'Abstand zum Airbag', description: 'Zwischen Brust und Lenkrad etwa 25 bis 30 cm.' },
              { title: 'Eine Hand nur kurz', description: 'Beim Schalten oder Blinken lenkt eine Hand kurz allein. Danach sofort wieder beide Hände ans Lenkrad.' },
              { title: 'Blick führt', description: 'Schau dorthin, wo du hinfahren willst, nicht auf das Hindernis. Die Hände folgen dem Blick.' },
            ],
            basics5Steps: [
              { title: 'Handbremse hält', description: 'Am Berg hält die Handbremse das Auto, solange du anfährst.' },
              { title: 'Gang und Schleifpunkt', description: 'Kupplung treten, ersten Gang einlegen, Kupplung bis zum Schleifpunkt kommen lassen und etwas mehr Gas als in der Ebene geben.' },
              { title: 'Handbremse lösen', description: 'Erst wenn du merkst, dass das Auto zieht, löst du die Handbremse. So rollst du nicht zurück.' },
              { title: 'Losfahren', description: 'Kupplung weiter langsam kommen lassen, Gas halten. Nicht abwürgen: lieber etwas mehr Gas.' },
              { title: 'Mit Berganfahrhilfe', description: 'Viele Autos halten am Berg kurz die Bremse, nachdem du sie loslässt. Das dauert nur wenige Sekunden und ist kein Ersatz für die Handbremse.' },
              { title: 'Am Berg abstellen', description: 'Handbremse fest, Gang einlegen. Zeigt die Front bergab, Räder zum Bordstein drehen; zeigt das Heck bergab, vom Bordstein weg.' },
            ],
            basics5aSteps: [
              { title: 'Bremse halten', description: 'Am Berg hältst du das Auto mit der Bremse, Fahrstufe D.' },
              { title: 'Zügig umsteigen', description: 'Wechsle zügig von der Bremse aufs Gas. Die Kriechfunktion allein reicht an steilen Stellen oft nicht.' },
              { title: 'Auto Hold nutzen', description: 'Mit Auto Hold hält das Auto von selbst und fährt los, sobald du Gas gibst.' },
              { title: 'Elektrische Feststellbremse', description: 'Viele Autos lösen die elektrische Feststellbremse automatisch beim Gasgeben. Prüf das in der Anleitung deines Autos.' },
              { title: 'Am Berg abstellen', description: 'Auf P schalten und die Feststellbremse anziehen. Räder wie beim Schaltwagen zum oder vom Bordstein drehen.' },
            ],
            parallelParkingSteps: [
              { title: 'Parklücke bewusst auswählen', description: 'Fahren Sie langsam und wählen Sie eine Lücke, die realistisch groß genug ist. Im Zweifel lieber weiterfahren als hektisch eine zu enge Lücke erzwingen.' },
              { title: 'Neben dem vorderen Fahrzeug anhalten', description: 'Rechts blinken und parallel neben dem vorderen Fahrzeug anhalten. Ein praxistauglicher Referenzpunkt ist oft: Ihr rechter Außenspiegel steht ungefähr auf Höhe von dessen B-Säule oder hinterem Türbereich.' },
              { title: 'Rundum-Blick vor dem ersten Rückwärtsweg', description: 'Vor dem ersten Rückwärtsrollen den Verkehrsraum vollständig sichern: links prüfen, Spiegel kontrollieren, rechts prüfen und den Heckraum durch Seiten- und Heckscheiben absichern.' },
              { title: 'Mit rechtem Schulterblick in die Lücke einlenken', description: 'Langsam rückwärts rollen. Unmittelbar vor dem Einschlagen den rechten Schulterblick klar zeigen, um Radfahrer und Fußgänger auf der Bordsteinseite zu sichern. Dann voll nach rechts einschlagen. Ein fahrzeugnaher Referenzpunkt kann mit dem Fahrlehrer kalibriert werden, zum Beispiel wenn das vordere Fahrzeug im rechten Spiegel eine bestimmte Position erreicht.' },
              { title: 'Gegenlenkpunkt aus Fahrerperspektive nutzen', description: 'Wenn der Einlenkwinkel erreicht ist und Sie im Spiegel bzw. Seitenfenster den passenden Gegenlenkpunkt erkennen, voll nach links gegenlenken. Typische Referenzen sind immer fahrzeugabhängig und müssen im Fahrschulauto geübt werden.' },
              { title: 'Parallel ausrichten und Bordsteinabstand prüfen', description: 'Richten Sie das Fahrzeug parallel zum Bordstein aus. Prüfen Sie über Spiegel und Sicht nach vorne/hinten den Abstand, Ziel in der Prüfung: sauber parallel und höchstens etwa 30 cm vom Bordstein entfernt.' },
              { title: 'Bei Vorwärtskorrektur linken Schulterblick', description: 'Wenn Sie zur Korrektur wieder vorwärts fahren müssen, sichern Sie die Fahrbahnseite mit Spiegeln und linkem Schulterblick, bevor Sie nach vorne ziehen. Danach bei weiterem Rückwärtsweg erneut rundum sichern.' }
            ],
            reverseParkingSteps: [
              { title: 'Startposition sauber vorbereiten', description: 'Fahren Sie an der Ziel-Parkbox vorbei und stellen Sie Ihr Fahrzeug parallel mit etwa 0,8 bis 1,0 m Abstand auf. Die genaue Startposition und Referenzpunkte müssen mit dem Fahrschulauto geübt werden.' },
              { title: 'Rundum-Blick vor dem Rückwärtsfahren', description: 'Vor dem Rückwärtsweg alle Spiegel prüfen und mit Rundum-Blick beide Seiten sowie den Bereich hinter dem Fahrzeug absichern.' },
              { title: 'Am fahrzeugbezogenen Punkt einlenken', description: 'Rollen Sie sehr langsam rückwärts. Sobald Ihr im Fahrschulauto geübter Einlenkpunkt erreicht ist, zum Beispiel Schulter, Spiegel oder hintere Seitenscheibe auf Höhe einer Parklinien-Markierung, lenken Sie zügig ein.' },
              { title: 'Linien in beiden Spiegeln kontrollieren', description: 'Beobachten Sie beide Seitenlinien in den Außenspiegeln. Das Fahrzeug soll gleichmäßig in die Box laufen und nicht eine Linie schneiden.' },
              { title: 'Zum richtigen Zeitpunkt gerade stellen', description: 'Wenn das Fahrzeug nahezu parallel zu den Parklinien steht, das Lenkrad zügig gerade stellen und weiter langsam zurücksetzen.' },
              { title: 'Endposition prüfen und zentrieren', description: 'Endkontrolle: Fahrzeug gerade, mittig in der Parkbox, mit ähnlichem Abstand zu beiden Linien und ohne vorne oder hinten herauszuragen.' }
            ],
            threePointTurnSteps: [
              { title: 'Verkehr beobachten', description: 'Rundum-Blick! Ist die Straße frei in beide Richtungen? Kein Wendeverbote?' },
              { title: 'Blinker links', description: 'Links blinken, Spiegel- und Schulterblick links, langsam anfahren. Voll nach links einschlagen.' },
              { title: 'Vor dem Bordstein stoppen', description: 'Kurz vor dem gegenüberliegenden Bordstein anhalten.' },
              { title: 'Schulterblick & Rückwärts', description: 'Rückwärtsgang einlegen, Blinker RECHTS, Rundum-Blick! Voll nach rechts einschlagen und rückwärts fahren.' },
              { title: 'Erneut stoppen', description: 'Kurz vor dem Bordstein hinter Ihnen anhalten.' },
              { title: 'Vorwärts ausfahren', description: 'Ersten Gang einlegen, Blinker links, Schulterblick. Nach links einschlagen und in die neue Fahrtrichtung ausfahren.' }
            ],
            emergencyBrakingStepsManual: [
              { title: 'Geschwindigkeit: ca. 30 km/h', description: 'Die Gefahrenbremsung wird aus ca. 30 km/h durchgeführt. Der Fahrlehrer gibt das Kommando.' },
              { title: 'Kein Schulterblick vor der Bremsung', description: 'WICHTIG: Bei der Gefahrenbremsung sichert der Fahrlehrer den rückwärtigen Verkehr. Sie reagieren sofort nach vorn.' },
              { title: 'Zuerst hart bremsen', description: 'Sofort mit voller Kraft auf das Bremspedal. Ziel ist maximale Verzögerung bei stabiler Spurhaltung.' },
              { title: 'Kupplung erst danach treten', description: 'Die Kupplung erst nach Beginn der Vollbremsung bzw. kurz vor dem Abwürgen treten, damit der Motor nicht abstirbt.' },
              { title: 'Lenkrad fest und gerade halten', description: 'Mit beiden Händen festhalten, gerade bleiben und nur ausweichen, wenn der Fahrlehrer dies ausdrücklich trainiert.' },
              { title: 'ABS-Pulsieren akzeptieren', description: 'Wenn das Pedal pulsiert, arbeitet das ABS. Den Bremsdruck nicht wieder lösen.' },
              { title: 'Vor erneutem Anfahren absichern', description: 'Nach dem Stillstand: Fahrzeug sichern und vor dem erneuten Anfahren Spiegel und linken Schulterblick durchführen.' }
            ],
            emergencyBrakingStepsAutomatic: [
              { title: 'Geschwindigkeit: ca. 30 km/h', description: 'Die Gefahrenbremsung wird aus ca. 30 km/h durchgeführt. Der Fahrlehrer gibt das Kommando.' },
              { title: 'Kein Schulterblick vor der Bremsung', description: 'WICHTIG: Bei der Gefahrenbremsung sichert der Fahrlehrer den rückwärtigen Verkehr. Sie reagieren sofort nach vorn.' },
              { title: 'Nur Bremse: volle Kraft', description: 'Bei Automatik sofort mit voller Kraft auf das Bremspedal. Kein Kupplungsvorgang nötig.' },
              { title: 'Lenkrad fest und gerade halten', description: 'Mit beiden Händen festhalten, gerade bleiben und nicht hektisch ausweichen.' },
              { title: 'ABS-Pulsieren akzeptieren', description: 'Wenn das Pedal pulsiert, arbeitet das ABS. Den Bremsdruck nicht wieder lösen.' },
              { title: 'Vor erneutem Anfahren absichern', description: 'Nach dem Stillstand Fahrzeug sichern und vor dem erneuten Anfahren Spiegel und linken Schulterblick durchführen.' }
            ],
            maneuverTips: [
              { title: 'Rundum-Blick nicht vergessen!', content: 'Der häufigste Fehler bei der Prüfung! Vor jedem Rückwärtsfahren Rundum-Blick durchführen und bei jedem Richtungswechsel den passenden Schulterblick klar zeigen.' },
              { title: 'Langsam fahren (1-3 km/h)', content: 'Bei Manövern extrem langsam fahren: 1-3 km/h. Im Schaltwagen mit Kupplung und Bremse fein dosieren, im Automatikfahrzeug mit Kriechgeschwindigkeit und leichtem Bremseinsatz arbeiten.' },
              { title: 'Wenige Korrekturen', content: 'Eine feste Zahl erlaubter Korrekturzüge steht nicht in der Prüfungsrichtlinie. Übe, mit wenigen Zügen auszukommen, und sichere vor jeder Korrektur neu ab.' },
              { title: 'Abstand zum Bordstein', content: 'Beim Längsparken: Max. 30cm zum Bordstein (etwa DIN A4 Breite). Näher = besser!' },
              { title: 'Verkehr beachten', content: 'Andere Verkehrsteilnehmer haben Vorrang. Blickkontakt aufnehmen und ggf. vorbeiwinken.' }
            ],
            wendenGuidedPoints: [
              { title: 'Die Wahl der Wende-Art wird mitgeprüft', content: 'Der Prüfer sagt meist nur: "Bitte wenden Sie bei der nächsten Gelegenheit." Welche Methode du wählst, ist Teil der Aufgabe: Nimm die sicherste, die die Situation erlaubt.' },
              { title: '1. Wahl: Wenden in einem Zug', content: 'Nur wenn die Straße breit genug ist und du freie Sicht in beide Richtungen hast: Blinker links, Spiegel- und Schulterblick, dann in einem Bogen wenden. Wer die Breite falsch einschätzt, muss improvisieren, im Zweifel eine andere Methode wählen.' },
              { title: '2. Wahl: Zurückstoßen in eine Einmündung', content: 'Der Favorit vieler Prüfer: Rückwärts in eine Einmündung oder Einfahrt auf der rechten Seite stoßen, dann vorwärts in die neue Richtung ausfahren. Vorteil: Du fährst immer vorwärts in den fließenden Verkehr ein.' },
              { title: '3. Wahl: Wenden in drei Zügen', content: 'Für enge Straßen ohne Einmündungen, genau die Schrittfolge aus der Animation oben. Langsam rangieren, schnell lenken, vor jedem Richtungswechsel Rundum-Blick.' },
              { title: 'Vermeide: rückwärts in den Verkehr', content: 'Vorwärts in eine Einfahrt und rückwärts auf die Straße hinaus ist die schwächste Variante, du stößt rückwärts in den fließenden Verkehr. Nur wählen, wenn nichts anderes geht, und dann mit Einweiser-Niveau an Beobachtung.' },
              { title: 'Wo Wenden verboten ist', content: 'Niemals wenden: auf Autobahn und Kraftfahrstraße (lebensgefährlich!), in Einbahnstraßen, in Tunneln, auf Bahnübergängen, bei Zeichen 272 (Wendeverbot) und überall, wo die Sicht nicht ausreicht.' },
              { title: 'Die Alternative: Block umfahren', content: 'Wenn Wenden verboten oder unübersichtlich ist: einfach den Block umfahren (dreimal abbiegen). Sag dem Prüfer ruhig an, was du vorhast, souveräne Planung gibt Pluspunkte.' }
            ],
            leftTurnGuidedPoints: [
              { title: 'Frühzeitig einordnen', content: 'Rechtzeitig links einordnen, Geschwindigkeit reduzieren und den rückwärtigen Verkehr im Innen- und Außenspiegel prüfen.' },
              { title: 'Blickführung', content: 'Beobachten Sie Gegenverkehr, querende Fußgänger, Radfahrer auf Radwegen und Fahrzeuge, die Sie überholen könnten.' },
              { title: 'Unterscheide geschützte und ungeschützte Abbiegung', content: 'Bei normalem Grün müssen Sie in der Regel dem Gegenverkehr und querenden Fußgängern/Radfahrern Vorrang geben. Bei grünem Linksabbiegepfeil haben Gegenverkehr und querende Fußgänger meist Rot.' },
              { title: 'Einbahnstraße korrekt nutzen', content: 'Aus einer Einbahnstraße vor dem Linksabbiegen möglichst weit links einordnen. Beim Einbiegen in eine Einbahnstraße trotzdem die richtige Spur wählen und das Rechtsfahrgebot beachten.' },
              { title: 'Abknickende Vorfahrt vollständig verstehen', content: 'Folgen Sie der abknickenden Vorfahrt, blinken Sie in Richtung des Straßenverlaufs. Verlassen Sie die Vorfahrtstraße durch ein echtes Abbiegen, müssen Sie ebenfalls blinken. Zusätzlich müssen Fahrzeuge, die die Vorfahrtstraße verlassen, untereinander auf Vorfahrt und gegenseitige Behinderung achten.' },
              { title: 'Straßenbahn und Mehrspuren ernst nehmen', content: 'Straßenbahnen haben praktisch oft Vorrang und sollten nicht geschnitten werden. Bei mehrspurigen Linksabbiegern müssen Sie Ihre Spur exakt halten und Leitlinien sauber folgen.' },
              { title: 'Prüfungsblick', content: 'Der Prüfer achtet darauf, dass Sie kurz vor dem Abbiegen noch einmal nach links-rechts-vorn prüfen und ruhig abbiegen.' },
              { title: 'Positionierung an Mittelinseln', content: 'Wenn Sie über eine breite Straße mit Mittelinsel (bauliche Trennung) abbiegen, ordnen Sie sich auf der RECHTEN Seite der Lücke ein, um den Gegenverkehr nicht zu blockieren.' },
              { title: 'Warten in der Kreuzungsmitte', content: 'Wenn Sie in der Kreuzungsmitte auf eine Lücke im Gegenverkehr warten: Beachten Sie auch Fahrzeuge, die von RECHTS kommen könnten, falls sich die Ampelphase ändert oder andere Vorrangregeln gelten.' }
            ],
            glossary: [
              { term: 'Schulterblick', note: 'In Deutschland in sehr vielen Prüfsituationen sichtbar gefordert.' },
              { term: 'Vorfahrt', note: 'Nicht nur Regeln kennen, sondern aktiv anwenden und notfalls warten.' },
              { term: 'Gefahrenbremsung', note: 'Sofort bremsen, Fahrzeug stabil halten, danach vor erneutem Anfahren absichern.' },
              { term: 'Rundum-Blick', note: 'Vor jedem Rückwärtsfahren und vor jedem Herausfahren den Raum um das Auto aktiv sichern.' },
              { term: 'Rettungsgasse', note: 'Auf Autobahnen und Außerortsstraßen mit mehreren Spuren Pflicht bei stockendem Verkehr.' }
            ],
            examinerCommands: [
              { command: 'Fahren Sie bitte rechts ran.', note: 'Ruhig geeignete Stelle suchen, Spiegel, blinken, Schulterblick, dann anhalten.' },
              { command: 'An der nächsten Kreuzung bitte links.', note: 'Frühzeitig einordnen und Verkehrsraum links/rechts/vorne beobachten.' },
              { command: 'Wir folgen der abknickenden Vorfahrtstraße.', note: 'Blinken und beobachten: Vorrangregeln gegenüber Abbiegern beachten.' },
              { command: 'Fahren Sie in Richtung Autobahn.', note: 'Ausschilderung beachten, rechtzeitig einordnen und Abbiege-Routine (Spiegel, Blinken, Schulterblick).' },
              { command: 'Wir machen jetzt eine Gefahrenbremsung.', note: 'Sofort auf das Kommando reagieren, nicht vorher Schulterblick machen.' },
              { command: 'Bitte zeigen Sie mir die Warnblinkanlage.', note: 'Im Technikteil ruhig zeigen und kurz erklären, statt auswendig aufzusagen.' }
            ],
            trafficSigns: {
              greenArrow: {
                title: 'Grünpfeilschild',
                description: 'Kleines Blechschild neben der roten Ampel. Nur nach vollständigem Halt an der Haltlinie erlaubt. Danach vorsichtig vortasten und absolut allem Verkehr Vorrang gewähren.'
              },
              greenArrowSignal: {
                title: 'Grüner Pfeil als Lichtsignal',
                description: 'Leuchtender Pfeil in der Ampelanlage. Kein zusätzlicher Halt nötig; er gibt die Fahrtrichtung geschützt frei.'
              },
              oneWay: {
                title: 'Einbahnstraße',
                description: 'Blaues quadratisches Schild mit weißem Pfeil (Zeichen 220). Schreibt die Fahrtrichtung vor.'
              },
              noEntry: {
                title: 'Verbot der Einfahrt',
                description: 'Roter Kreis mit weißem Balken (Zeichen 267). Keine Einfahrt aus dieser Richtung erlaubt.'
              },
              cyclistsAllowed: {
                title: 'Radfahrer frei',
                description: 'Zusatzschild, das Radfahrern das Befahren der Einbahnstraße entgegen der Fahrtrichtung erlaubt.'
              }
            },
            guidedPoints: {
              laneChange: [
                { title: 'Feste Reihenfolge', content: 'Innenspiegel → Außenspiegel → Blinker → Schulterblick → Spurwechsel.' },
                { title: 'Seitlichen Abstand einschätzen', content: 'Prüfen Sie, ob Motorrad, Fahrrad oder schneller Pkw im toten Winkel auftauchen könnten.' },
                { title: 'Spurwechsel nicht erzwingen', content: 'Wenn die Lücke zu klein ist, bleiben Sie ruhig auf Ihrer Spur und versuchen es später erneut.' }
              ],
              rightBeforeLeft: [
                { title: 'Früh vom Gas', content: 'Bei unübersichtlichen Kreuzungen frühzeitig Geschwindigkeit abbauen und bremsbereit bleiben.' },
                { title: 'Rechts aktiv suchen', content: 'Der Prüfungsfehler ist oft nicht die Regel selbst, sondern dass der Blick nach rechts zu spät kommt.' },
                { title: '§ 10 StVO verstehen, nicht nur den Bordstein', content: 'Rechts-vor-links gilt nicht für Fahrzeuge, die aus Grundstücken, Fußgängerzonen, verkehrsberuhigten Bereichen, Feld-/Waldwegen oder über einen abgesenkten Bordstein auf die Fahrbahn einfahren. Diese müssen allen anderen Vorrang gewähren.' }
              ],
              roundabout: [
                { title: 'Vor dem Einfahren Zeichen prüfen', content: 'Achten Sie vor dem Kreisverkehr auf Zeichen 205 und 215. Mit beiden Schildern hat der Verkehr IM Kreisverkehr Vorfahrt.' },
                { title: 'Beim Einfahren nicht blinken', content: 'Beim Einfahren in den Kreisverkehr wird in Deutschland grundsätzlich nicht geblinkt.' },
                { title: 'Ausfahrt rechtzeitig ankündigen', content: 'Nach der Ausfahrt davor rechts blinken und gleichzeitig Fußgänger sowie Radfahrer an der Ausfahrt prüfen.' },
                { title: 'Blickführung im Kreisverkehr', content: 'Blick in Einfahrtsbereich, dann in den Kreisel, dann zur nächsten Ausfahrt. Geschwindigkeit ruhig und gleichmäßig halten.' }
              ],
              zebra: [
                { title: 'Früh erkennen und bremsbereit werden', content: 'Vor Zebrastreifen rechtzeitig Tempo reduzieren und den Bereich links und rechts aktiv absuchen.' },
                { title: 'Vorrang für Fußgänger', content: 'Schon erkennbar querungsbereite Fußgänger haben Vorrang, nicht erst, wenn sie mitten auf dem Streifen stehen.' },
                { title: 'Radfahrer und verdeckte Personen beachten', content: 'Besondere Vorsicht bei Kindern, E-Scootern, parkenden Autos und Bushaltestellen nahe am Zebrastreifen.' }
              ],
              priority: [
                { title: 'Das achteckige Stoppschild', content: 'An einem Stoppschild müssen Sie das Fahrzeug zum vollständigen Stillstand bringen, auch wenn kein anderes Auto kommt.' },
                { title: 'Bewusst anhalten', content: 'Eine feste Sekundenzahl schreibt kein Gesetz vor. Fahrschulen raten zu etwa drei Sekunden, damit der Stillstand deutlich erkennbar ist.' },
                { title: 'Abknickende Vorfahrt verstehen', content: 'Folgen Sie der dicken Linie, müssen Sie blinken. Fahren Sie geradeaus (verlassen die Vorfahrt), dürfen Sie nicht blinken. Achten Sie auf Vorrang gegenüber anderen Abbiegern.' },
                { title: 'Haltlinie vs. Sichtlinie', content: 'Zuerst an der Haltlinie stoppen. Wenn man dort nichts sieht, muss man sich vorsichtig zur Sichtlinie vortasten und ggf. erneut stoppen.' },
                { title: 'Warten an der Nebenstraße', content: 'Wenn Sie von der dünnen Linie in die abknickende Vorfahrt einfahren, müssen Sie allen auf der Hauptstraße (dicke Linie) Vorrang gewähren.' }
              ],
              rightTurn: [
                { title: 'Früh rechts einordnen', content: 'Ordnen Sie sich rechtzeitig möglichst weit rechts ein, ohne Radfahrstreifen zu blockieren.' },
                { title: 'Blick auf Fußgänger und Radfahrer', content: 'Vor dem Einlenken müssen querende Fußgänger und parallel fahrende Radfahrer kontrolliert werden.' },
                { title: 'Nicht zu eng und nicht zu schnell', content: 'Fahren Sie kontrolliert in die rechte Fahrbahnhälfte der Zielstraße ein und bleiben Sie jederzeit anhaltebereit.' }
              ],
              parking: [
                { title: 'Erst Verkehrsraum sichern, dann rangieren', content: 'Vor jedem Rückwärtsfahren den Bereich rund um das Auto aktiv sichern. In der Prüfung ist die sichtbare Rundumbeobachtung wichtiger als Perfektion beim Einlenken.' },
                { title: 'Schulterblick passend zur Bewegungsrichtung', content: 'Vor dem Rückwärts-Einlenken in die Lücke ist vor allem der rechte Schulterblick wichtig. Vor jeder Vorwärtskorrektur muss die Fahrbahnseite mit linkem Schulterblick abgesichert werden.' },
                { title: 'Langsam und korrigierbar fahren', content: 'Rangieren Sie sehr langsam, damit Korrekturen möglich bleiben und Ihre Beobachtung sichtbar ist.' },
                { title: 'Parkverbote und Sicht beachten', content: 'Nicht in Halteverbotszonen, vor Einfahrten, zu nah an Kreuzungen oder auf Radwegen anhalten/einparken.' }
              ],
              countryRoad: [
                { title: 'Rechtsfahrgebot', content: 'Besonders in Kurven und an Kuppen strikt rechts fahren.' },
                { title: 'Geschwindigkeit anpassen', content: 'Die zulässigen 100 km/h sind oft zu viel für enge oder Waldstrecken.' },
                { title: 'Überholen nur bei Sicherheit', content: 'Nur überholen, wenn die Strecke weit einsehbar ist und kein Verbot besteht.' }
              ],
              nightDriving: [
                { title: 'Sichtweite = Geschwindigkeit', content: 'Fahren Sie nur so schnell, dass Sie innerhalb der überschaubaren Strecke anhalten können.' },
                { title: 'Abblenden nicht vergessen', content: 'Bei Gegenverkehr oder knappem Hinterherfahren rechtzeitig auf Abblendlicht schalten.' },
                { title: 'Wildgefahr', content: 'In Waldstücken besonders auf den Fahrbahnrand achten (leuchtende Augen).' }
              ],
              examChecklist: [
                { title: 'Die ersten 5 Minuten sind entscheidend', content: 'Ruhiges Anfahren, saubere Spiegelarbeit und frühe Beobachtung geben dem Prüfer sofort ein sicheres Bild.' },
                { title: 'Lieber defensiv als hektisch', content: 'Wenn eine Situation unklar ist, lieber kurz warten als mit Unsicherheit hineinrollen.' },
                { title: 'Fehler abhaken', content: 'Ein kleiner Fehler bedeutet nicht automatisch durchgefallen. Konzentrieren Sie sich sofort auf die nächste Situation.' }
              ],
              vehicleCheck: [
                { title: 'Motorraum ruhig und systematisch erklären', content: 'In der Prüfung reicht meist kein bloßes Zeigen. Benennen Sie Bauteile sauber: Motoröl, Kühlmittel, Scheibenwaschwasser, Batterie, Bremsflüssigkeit, soweit im Fahrzeug sichtbar und zugänglich.' },
                { title: 'Ölstand mit dem Peilstab prüfen', content: 'Fahrzeug auf möglichst ebener Fläche abstellen, Motor aus, kurz warten, Peilstab herausziehen, abwischen, erneut einstecken, wieder herausziehen und den Stand zwischen Min und Max ablesen.' },
                { title: 'Reifen: Profil, Schäden, Luftdruck', content: 'Prüfen Sie Profil, sichtbare Beschädigungen, Fremdkörper und den allgemeinen Zustand. Gesetzlich sind mindestens 1,6 mm vorgeschrieben, sicherheitsrelevant empfohlen sind deutlich mehr.' },
                { title: 'Beleuchtung vollständig prüfen', content: 'Abblendlicht, Fernlicht, Blinker, Warnblinkanlage, Bremslicht, Rücklicht, Rückfahrlicht, Kennzeichenbeleuchtung und (soweit vorhanden) Nebelschlussleuchte kennen und erklären können.' },
                { title: 'Warnleuchten im Cockpit einordnen', content: 'Grün/Blau bedeutet meist Funktion aktiv, Gelb warnt, Rot bedeutet: sofort aufmerksam werden und je nach Symbol anhalten bzw. nicht weiterfahren.' },
                { title: 'Bremsen, Lenkung und Sichtfelder erklären', content: 'Prüfer fragen oft nicht nur nach Flüssigkeiten. Auch Reifenalter, Scheibenwischer, freie Sicht, Hupe, Feststellbremse und die Wirkung der Fußbremse können Thema sein.' },
                { title: 'Warndreieck, Warnweste und Verbandskasten kennen', content: 'Typische Prüfungsfrage: Wo befinden sich Warndreieck, Warnweste und Verbandskasten? Sie sollten den Ort im Fahrzeug zeigen oder wenigstens plausibel benennen können.' }
              ],
              zipper: [
                { title: 'Bis zum Ende mitfahren', content: 'Nicht schon 100 Meter vorher panisch wechseln. Die endende Spur wird bis kurz vor das Hindernis genutzt.' },
                { title: 'Abwechselnd einfädeln', content: 'Ein Fahrzeug aus der weiterführenden Spur, dann ein Fahrzeug aus der endenden Spur, wie ein Reißverschluss.' }
              ],
              trafficCalmed: [
                { title: 'Schrittgeschwindigkeit einhalten', content: 'In verkehrsberuhigten Bereichen (Spielstraße) gilt: Schrittgeschwindigkeit (ca. 4-7 km/h), nicht schneller.' },
                { title: 'In die Kreuzungstasche einrollen: OHNE Rechtsblinker', content: 'Wenn Sie die T-Kreuzung erreichen, lenken Sie leicht nach rechts in den Einmündungsbereich, um Platz zu schaffen. Rechts vor Links beachten! Benutzen Sie dabei KEINEN rechten Blinker.' },
                { title: 'Fahrzeug von rechts ausfahren lassen', content: 'Bleiben Sie ruhig in Ihrer Ausweichposition und ermöglichen Sie dem Fahrzeug von rechts, links abzubiegen.' },
                { title: 'Zweite Engstelle mit Blinker links vorbereiten', content: 'Sobald das Fahrzeug von rechts passiert hat, schauen Sie nach vorne auf weitere Hindernisse.' },
                { title: 'Gegenverkehr durchlassen, dann sauber vorbeifahren', content: 'Da das zweite parkende Fahrzeug auf Ihrer Seite steht, hat der Gegenverkehr Vorrang.' }
              ],
              bus: [
                { title: 'Warnblinker am Bus ernst nehmen', content: 'Wenn ein Linienbus an der Haltestelle Warnblinker eingeschaltet hat, darf nur mit Schrittgeschwindigkeit vorbeigefahren werden.' },
                { title: 'Auch Gegenverkehr betroffen', content: 'Die Vorsicht gilt je nach Situation auch für Fahrzeuge in der Gegenrichtung. Kinder können jederzeit auftauchen.' }
              ],
              stoppingParking: [
                { title: '3-Minuten-Regel kennen', content: 'Wer länger als drei Minuten hält oder das Fahrzeug verlässt, parkt im rechtlichen Sinn.' },
                { title: 'Zeichen und Bordsteinbereiche lesen', content: 'Absolutes Halteverbot, eingeschränktes Halteverbot, Bushaltestellen, Kreuzungsnähe und Einfahrten sauber unterscheiden.' }
              ],
              properties: [
                { title: 'Allen Vorrang gewähren', content: 'Beim Einfahren auf die Straße aus Grundstücken, Parkflächen, Tankstellen oder verkehrsberuhigten Bereichen gilt § 10 StVO: andere nicht gefährden und allen Vorrang gewähren.' },
                { title: 'Blinken und Schulterblick nicht vergessen', content: 'Auch beim Herausfahren gilt: Beobachten, Absicht klar anzeigen und unmittelbar vor der seitlichen Bewegung den Schulterblick zeigen.' }
              ],
              railway: [
                { title: 'Andreaskreuz ernst nehmen', content: 'Am Andreaskreuz hat der Schienenverkehr Vorrang. Niemals dicht auffahren oder auf den Gleisen anhalten.' },
                { title: 'Blink- oder Schrankenanlage beachten', content: 'Bei rotem Blinklicht oder sich senkender Schranke ist vor dem Übergang anzuhalten. Nicht überholen und keine Eile.' }
              ],
              emergency: [
                { title: 'Ruhe bewahren und Platz schaffen', content: 'Früh erkennen, wohin Sie sicher ausweichen können. Nach rechts orientieren, ggf. anhalten, aber niemals Schutzwege oder Gleise blockieren.' }
              ],
              cyclists: [
                { title: 'Mindestabstand einhalten', content: 'Innerorts mindestens 1,5 m, außerorts mindestens 2,0 m Seitenabstand. Reicht der Platz nicht, wird nicht überholt.' }
              ],
              motorway: [
                { title: 'Rettungsgasse sofort bilden', content: 'Sobald der Verkehr stockt, bilden Sie die Gasse, nicht erst, wenn das Blaulicht sichtbar ist.' },
                { title: 'Am Ende des Beschleunigungsstreifens nicht unnötig bremsen', content: 'Auf dem Beschleunigungsstreifen aktiv beschleunigen, Lücke suchen und entschlossen einfädeln. Bremsen am Ende ist ein häufiger Prüfungsfehler.' }
              ],
              hazards: [
                { title: 'Nicht nur Regeln, sondern Hinweise lesen', content: 'Ball auf der Fahrbahn, Eiswagen, geöffnete Lieferwagenschiebetür oder suchender Blick eines Radfahrers sind Warnzeichen für die nächste Gefahr.' },
                { title: 'Geschwindigkeit proaktiv anpassen', content: 'Defensives Fahren heißt: lieber früh entschärfen als später hart reagieren.' }
              ],
              exit: [
                { title: 'Rechtzeitig einordnen', content: 'Vor dem Abbiegen oder Autobahnausfahrten frühzeitig die Spur wechseln. Zögern führt oft zu gefährlichen Manövern.' },
                { title: 'Geschwindigkeit erst auf dem Verzögerungsstreifen senken', content: 'Nicht schon auf der Autobahn bremsen, sondern erst auf dem Ausfahrtstreifen die Verzögerung einleiten.' }
              ],
              fail: [
                { title: 'Vorfahrt missachtet', content: 'Das Übersehen eines "Vorfahrt gewähren"-Schildes oder eines Fahrzeugs von rechts ist der häufigste Grund für ein sofortiges Ende.' },
                { title: 'Schulterblick vergessen', content: 'Besonders beim Abbiegen oder Spurwechsel ist der fehlende Schulterblick ein k.o.-Kriterium.' },
                { title: 'Rote Ampel oder Stoppschild', content: 'Überfahren einer roten Ampel oder nicht vollständiges Anhalten am Stoppschild.' }
              ]
            },
            quizzes: {
              basics: [
                {
                  id: 'quiz-seat',
                  question: 'Wie prüfen Sie die richtige Entfernung zum Lenkrad?',
                  options: [
                    { id: 'a', text: 'Arme voll durchgestreckt' },
                    { id: 'b', text: 'Handgelenke liegen bei gestreckten Armen oben auf dem Lenkradkranz auf' },
                    { id: 'c', text: 'Oberkörper so nah wie möglich am Lenkrad' }
                  ],
                  explanation: 'Die Handgelenke sollten bei gestreckten Armen oben auf dem Kranz liegen, damit die Arme beim Greifen in der 9-und-3-Uhr-Stellung leicht gebeugt sind.'
                }
              ],
              mirror: [
                {
                  id: 'quiz-sb',
                  question: 'Wann ist ein Schulterblick in Deutschland zwingend erforderlich?',
                  options: [
                    { id: 'a', text: 'Nur beim Rückwärtsfahren' },
                    { id: 'b', text: 'Vor jedem Abbiegen, Fahrstreifenwechsel und beim Anfahren' },
                    { id: 'c', text: 'Gar nicht, wenn die Spiegel groß sind' }
                  ],
                  explanation: 'Der Schulterblick sichert den "Toten Winkel" ab, den Spiegel nicht erfassen können.'
                }
              ],
              tech: [
                {
                  id: 'quiz-oil',
                  question: 'Wie prüfen Sie den Motorölstand korrekt?',
                  options: [
                    { id: 'a', text: 'Bei laufendem Motor' },
                    { id: 'b', text: 'Auf ebener Fläche, Motor aus, kurz warten, Peilstab nutzen' },
                    { id: 'c', text: 'Nur wenn die Warnleuchte brennt' }
                  ],
                  explanation: 'Für eine genaue Messung muss das Öl in die Wanne zurücklaufen und das Fahrzeug gerade stehen.'
                }
              ],
              maneuver: [
                {
                  id: 'quiz-park-1',
                  question: 'Wie viele Korrekturzüge sind beim Einparken in der Prüfung erlaubt?',
                  options: [
                    { id: 'a', text: 'Maximal 2' },
                    { id: 'b', text: 'Beliebig viele' },
                    { id: 'c', text: 'Keine' }
                  ],
                  explanation: 'In der praktischen Prüfung sind pro Grundfahraufgabe maximal 2 Korrekturzüge zulässig.'
                }
              ],
              emergencyBrake: [
                {
                  id: 'quiz-eb-1',
                  question: 'Was ist bei der Gefahrenbremsung im Schaltwagen entscheidend?',
                  options: [
                    { id: 'a', text: 'Sanft bremsen' },
                    { id: 'b', text: 'Kupplung und Bremse schlagartig gleichzeitig voll durchtreten' },
                    { id: 'c', text: 'Erst Schulterblick machen' }
                  ],
                  explanation: 'Sofortige maximale Verzögerung ist das Ziel. Der Fahrlehrer sichert nach hinten ab.'
                }
              ],
              city: [
                {
                  id: 'quiz-rvl',
                  question: 'Wo gilt die Regel "Rechts vor Links"?',
                  options: [
                    { id: 'a', text: 'An allen Kreuzungen' },
                    { id: 'b', text: 'An Kreuzungen ohne vorfahrtregelnde Verkehrszeichen oder Ampeln' },
                    { id: 'c', text: 'Nur in Sackgassen' }
                  ],
                  explanation: 'Rechts vor Links (§ 8 StVO) gilt immer dann, wenn keine andere Regelung (Schilder, Ampeln, Polizei) vorhanden ist.'
                },
                {
                  id: 'quiz-roundabout',
                  question: 'Wann müssen Sie im Kreisverkehr (Zeichen 215) blinken?',
                  options: [
                    { id: 'a', text: 'Beim Einfahren' },
                    { id: 'b', text: 'Beim Ausfahren' },
                    { id: 'c', text: 'Beides' }
                  ],
                  explanation: 'In Deutschland wird beim Einfahren in den Kreisel NICHT geblinkt. Erst beim Verlassen ist das Blinken nach rechts Pflicht.'
                }
              ]
            },
            scenarios: [
              {
                id: 'left-turn-unprotected-green',
                title: 'Ungeschütztes Linksabbiegen bei Grün',
                situation: 'Sie haben ein normales grünes Licht, aber der Gegenverkehr ebenfalls. Das ist die klassische Kreuzung mit ungeschütztem Linksabbiegen.',
                steps: [
                  { title: 'Spiegel, Blinker, Einordnen', description: 'Innen- und Außenspiegel prüfen, links blinken und sauber zur Mitte hin einordnen.', icon: 'AlignCenter' },
                  { title: 'Mit geraden Rädern zur Kreuzungsmitte rollen', description: 'Fahren Sie vorsichtig bis zur Kreuzungsmitte vor und halten Sie die Räder gerade, damit Sie bei einem Auffahrunfall nicht in den Gegenverkehr geschoben werden.', icon: 'ArrowUp' },
                  { title: 'Gegenverkehr durchlassen', description: 'Alle entgegenkommenden Geradeausfahrer und Rechtsabbieger zuerst fahren lassen.', icon: 'AlertTriangle', critical: true },
                  { title: 'Fußgänger und Radfahrer prüfen', description: 'Bevor Sie einlenken, querende Fußgänger und Radfahrer auf der Zielstraße kontrollieren.', icon: 'Eye', critical: true },
                  { title: 'Ruhig in die Zielspur abbiegen', description: 'Mit ruhiger Lenkbewegung in die richtige Fahrbahnhälfte der neuen Straße einfahren.', icon: 'CornerDownRight' }
                ],
                mistakes: [
                  { title: 'Zu früh diagonal schneiden', content: 'Nicht zu früh ziehen. Das gefährdet den Gegenverkehr und führt oft zur falschen Spurwahl.' },
                  { title: 'Räder eingeschlagen stehen lassen', content: 'Wenn Sie in der Kreuzung warten, Räder gerade halten - sonst werden Sie bei einem Heckaufprall in den Gegenverkehr geschoben.' }
                ]
              },
              {
                id: 'left-turn-protected-arrow',
                title: 'Geschütztes Linksabbiegen mit Grünpfeilampel',
                situation: 'Sie haben einen grünen Linksabbiegepfeil. Gegenverkehr und querende Fußgänger haben normalerweise Rot.',
                steps: [
                  { title: 'Kreuzungsbereich trotzdem prüfen', description: 'Auch beim geschützten Pfeil kurz kontrollieren, ob niemand unerwartet in den Kreuzungsbereich läuft oder fährt.', icon: 'Eye' },
                  { title: 'Ohne Zwischenstopp abbiegen', description: 'Sie dürfen die Kurve direkt durchfahren und müssen nicht erst in der Kreuzungsmitte warten.', icon: 'CornerDownRight' },
                  { title: 'Spur sauber halten', description: 'Trotz Vorfahrt exakt in der passenden Zielspur landen und nicht unnötig weit ziehen.', icon: 'AlignCenter' }
                ]
              },
              {
                id: 'left-turn-one-way-from',
                title: 'Linksabbiegen aus Einbahnstraße',
                situation: 'Sie fahren in einer Einbahnstraße und wollen links abbiegen.',
                steps: [
                  { title: 'Möglichst weit links einordnen', description: 'Vor dem Abbiegen möglichst weit links einordnen, sofern Markierungen nichts anderes vorgeben.', icon: 'AlignCenter' },
                  { title: 'Linken toten Winkel prüfen', description: 'Besonders auf Radfahrer, E-Scooter oder andere Überholer achten.', icon: 'Eye', critical: true },
                  { title: 'Nicht aus der Straßenmitte abbiegen', description: 'Ein Linksabbiegen aus der Mitte oder rechten Seite der Einbahnstraße ist in der Prüfung ein schwerer Fehler.', icon: 'AlertTriangle', critical: true },
                  { title: 'Sauber in Zielspur einfahren', description: 'Nicht zu weit ausholen und direkt in die richtige Fahrbahnhälfte der Zielstraße fahren.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'left-turn-tangential',
                title: 'Tangentiales Linksabbiegen',
                situation: 'Sie und das entgegenkommende Fahrzeug wollen beide links abbiegen. Der Regelfall in Deutschland ist das tangentiale Voreinanderabbiegen.',
                steps: [
                  { title: 'Kreuzungsmitte sauber anfahren', description: 'Nicht früh diagonal schneiden, sondern kontrolliert in den Kreuzungsbereich vorrollen.', icon: 'ArrowUp' },
                  { title: 'Regelfall: voreinander abbiegen', description: 'Im Regelfall biegen beide Linksabbieger tangential voreinander ab. Dadurch bleiben die Wege kurz, klar und konfliktarm.', icon: 'CornerDownRight', critical: true },
                  { title: 'Ausnahme erkennen', description: 'Wenn die Fahrbahnmarkierungen, versetzte Fahrstreifen oder die konkrete Verkehrslage das Voreinanderabbiegen nicht zulassen, kann ausnahmsweise hintereinander abgebogen werden.', icon: 'Info' },
                  { title: 'Zielspur sauber treffen', description: 'Unabhängig von der Methode am Ende in der richtigen Fahrbahnhälfte der Zielstraße landen.', icon: 'AlignCenter' }
                ],
                mistakes: [
                  { title: 'Den Regelfall nicht kennen', content: 'Viele Prüflinge zögern, obwohl in der Standardsituation tangential voreinander abgebogen werden soll.' },
                  { title: 'Ausnahme trotz Markierungen übersehen', content: 'Wenn die Kreuzungsgeometrie oder Markierungen eine andere Führung verlangen, muss diese erkannt und übernommen werden.' }
                ]
              },
              {
                id: 'rvl-hidden-right',
                title: 'Verdeckte Rechts-vor-Links-Einmündung',
                situation: 'In engen Wohngebieten oder 30er-Zonen sind Einmündungen von rechts oft durch parkende Autos oder Hecken verdeckt. Wer hier zu schnell fährt, riskiert eine Vorfahrtsverletzung.',
                steps: [
                  { title: 'Annähern mit reduzierter Geschwindigkeit', description: 'Frühzeitig den Fuß vom Gas nehmen und bremsbereit sein.', icon: 'ArrowDown' },
                  { title: 'Aktives Hineinschauen nach rechts', description: 'Den Blick deutlich nach rechts wenden, auch wenn die Einmündung noch verdeckt scheint.', icon: 'Eye', critical: true },
                  { title: 'Vorfahrt gewähren', description: 'Bei Fahrzeugen von rechts anhalten und sie passieren lassen.', icon: 'AlertTriangle', critical: true }
                ]
              },
              {
                id: 'left-turn-one-way-into',
                title: 'Linksabbiegen in Einbahnstraße',
                situation: 'Sie biegen links in eine Einbahnstraße ein. Dort gibt es keinen Gegenverkehr, aber die Spurwahl bleibt wichtig.',
                steps: [
                  { title: 'Einfahrt beobachten', description: 'Vergewissern Sie sich anhand von Beschilderung und Markierung, dass die Zielstraße tatsächlich Einbahnstraße ist.', icon: 'Info' },
                  { title: 'Rechtsfahrgebot beachten', description: 'Auch ohne Gegenverkehr nicht links kleben, sondern in die passende rechte Spur beziehungsweise rechte Fahrbahnhälfte einfahren.', icon: 'AlignCenter', critical: true },
                  { title: 'Nach Radverkehr und Fußgängern schauen', description: 'Vor allem an der Einmündung auf querende oder parallel fahrende Verkehrsteilnehmer achten.', icon: 'Eye' }
                ]
              },
              {
                id: 'left-turn-multi-lane',
                title: 'Mehrspuriges paralleles Linksabbiegen',
                situation: 'Zwei oder mehr Spuren biegen gleichzeitig links ab. Leitlinien sind vorhanden.',
                steps: [
                  { title: 'Eigene Spur eindeutig wählen', description: 'Schon vor der Kreuzung korrekt einordnen und die passende Abbiegespur nutzen.', icon: 'AlignCenter' },
                  { title: 'Leitlinien folgen', description: 'Beim Abbiegen exakt den gestrichelten Leitlinien folgen.', icon: 'ArrowUp' },
                  { title: 'Spur halten - nicht driften', description: 'Innen nicht zu weit nach außen treiben und außen nicht die Kurve schneiden.', icon: 'AlertTriangle', critical: true },
                  { title: 'Spur-zu-Spur ankommen', description: 'Aus der linken Abbiegespur in den linken Fahrstreifen der Zielstraße, aus der rechten in den rechten. Erst danach mit Blinker und Schulterblick wechseln, falls nötig.', icon: 'CornerDownRight', critical: true }
                ],
                mistakes: [
                  { title: 'Nach dem Abbiegen die Spur wechseln, ohne es zu merken', content: 'Wer aus der rechten Abbiegespur im linken Fahrstreifen landet, hat einen unangezeigten Spurwechsel gemacht. In der Prüfung ist das ein Fehler, an einer belebten Kreuzung ein gefährlicher.' },
                  { title: 'Zu spät einordnen', content: 'Die Wahl der Abbiegespur fällt vor der Kreuzung, nicht in ihr. Ein Spurwechsel in der Kreuzung ist unzulässig.' }
                ]
              },
              {
                id: 'left-turn-into-multi-lane',
                title: 'Linksabbiegen auf eine mehrspurige Straße',
                situation: 'Sie biegen aus einer einzelnen Abbiegespur links ab. Die Zielstraße hat in Ihrer Richtung zwei Fahrstreifen.',
                steps: [
                  { title: 'Zielspur vor dem Abbiegen festlegen', description: 'Im Regelfall gilt das Rechtsfahrgebot: Sie fahren in den rechten Fahrstreifen der Zielstraße, es sei denn, Markierungen oder Leitlinien geben etwas anderes vor.', icon: 'AlignCenter', critical: true },
                  { title: 'Markierungen lesen', description: 'Leitlinien, Pfeile auf der Fahrbahn und ein zweiter Abbiegestreifen legen die Zielspur fest. Wo eine Leitlinie in einen bestimmten Fahrstreifen führt, gilt sie.', icon: 'Info' },
                  { title: 'Ohne Zwischenstopp durchziehen', description: 'In einem Bogen in die Zielspur einfahren, nicht diagonal über beide Fahrstreifen und nicht in der Kreuzung anhalten, um die Spur zu wechseln.', icon: 'CornerDownRight' },
                  { title: 'Spurwechsel erst danach', description: 'Brauchen Sie den linken Fahrstreifen, wechseln Sie nach dem Abbiegen mit Spiegel, Blinker und Schulterblick.', icon: 'ArrowUp' }
                ],
                mistakes: [
                  { title: 'Direkt in den linken Fahrstreifen ziehen', content: 'Ohne Markierung, die das vorgibt, ist das ein Verstoß gegen das Rechtsfahrgebot. Prüfer werten es als Fehler beim Einordnen.' },
                  { title: 'Zwischen den Fahrstreifen ankommen', content: 'Wer auf der Leitlinie landet, hat keine Spur gewählt. Ziel ist eine klare Position in einem Fahrstreifen.' }
                ]
              },
              {
                id: 'left-turn-right-before-left',
                title: 'Linksabbiegen an unmarkierter Rechts-vor-Links-Kreuzung',
                situation: 'Keine Schilder, keine Ampeln - nur eine ruhige Wohngebietskreuzung. Sie möchten links abbiegen.',
                steps: [
                  { title: 'Frühzeitig abbremsen', description: 'An unübersichtlichen Kreuzungen langsam heranfahren und bremsbereit bleiben.', icon: 'Circle' },
                  { title: 'Fahrzeuge von rechts beachten', description: 'Fahrzeuge von rechts haben Vorrang - auch wenn Sie links abbiegen wollen.', icon: 'Shield', critical: true },
                  { title: 'Auch Gegenverkehr durchlassen', description: 'Zusätzlich müssen Sie den Gegenverkehr durchlassen, der geradeaus fährt.', icon: 'AlertTriangle', critical: true },
                  { title: 'Erst dann links abbiegen', description: 'Sie stehen in dieser Situation fast ganz unten in der Vorrangordnung - fahren Sie nur, wenn wirklich alles frei ist.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'left-turn-bending-priority-follow',
                title: 'Abknickende Vorfahrt nach links folgen',
                situation: 'Die dicke schwarze Linie auf dem Vorfahrtzeichen knickt nach links ab und Sie wollen der Vorfahrtstraße folgen.',
                steps: [
                  { title: 'Vorfahrtzeichen früh erkennen', description: 'Rechtzeitig erkennen, wohin die bevorrechtigte Straße führt.', icon: 'Info' },
                  { title: 'Links blinken', description: 'Auch wenn Sie auf der Hauptstraße bleiben: Weil Ihr Fahrzeug nach links lenkt, müssen Sie links blinken.', icon: 'ArrowLeft', critical: true },
                  { title: 'Nebenrichtungen beobachten', description: 'Trotz Vorfahrt aufmerksam auf wartepflichtige Fahrzeuge und Fußgänger achten.', icon: 'Eye' }
                ]
              },
              {
                id: 'left-turn-bending-priority-leave',
                title: 'Abknickende Vorfahrt verlassen',
                situation: 'Die Hauptstraße knickt links ab, Sie wollen aber geradeaus weiterfahren oder scheinbar leicht nach rechts aus der Vorfahrt heraus.',
                steps: [
                  { title: 'Verkehr auf der Vorfahrtstraße erkennen', description: 'Fahrzeuge, die der Hauptstraße nach links folgen, bleiben bevorrechtigt.', icon: 'Shield' },
                  { title: 'Nicht falsch links blinken', description: 'Wenn Sie die Vorfahrtstraße verlassen, dürfen Sie nicht so tun, als würden Sie ihr nach links folgen.', icon: 'AlertTriangle', critical: true },
                  { title: 'Bevorrechtigte Fahrzeuge durchlassen', description: 'Warten Sie, wenn nötig, auf Fahrzeuge, die der Hauptstraße links folgen.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'bending-priority-entry',
                title: 'Einfahren in abknickende Vorfahrt',
                situation: 'Sie kommen aus einer untergeordneten Straße (Vorfahrt gewähren oder Stopp) an eine abknickende Vorfahrtstraße.',
                steps: [
                  { title: 'Beide Richtungen der Hauptstraße prüfen', description: 'Sie müssen sowohl Fahrzeugen folgen, die der Vorfahrtstraße folgen, als auch denen, die sie verlassen.', icon: 'Eye', critical: true },
                  { title: 'Blinker setzen je nach Ziel', description: 'Blinken Sie links oder rechts, je nachdem in welche Richtung Sie die Kreuzung verlassen wollen.', icon: 'ArrowLeft' },
                  { title: 'Lücke abwarten', description: 'Erst fahren, wenn eine ausreichend große Lücke in beiden Richtungen der Hauptstraße vorhanden ist.', icon: 'Shield', critical: true }
                ]
              },
              {
                id: 'bending-priority-right-turn',
                title: 'Rechts abbiegen aus abknickender Vorfahrt',
                situation: 'Die Hauptstraße knickt links ab, Sie wollen aber nach rechts abbiegen.',
                steps: [
                  { title: 'Rechts blinken', description: 'Da Sie die Fahrtrichtung nach rechts ändern, müssen Sie den rechten Blinker setzen.', icon: 'ArrowRight', critical: true },
                  { title: 'Vorrang beachten', description: 'Sie verlassen die Vorfahrtstraße. Achten Sie auf Fahrzeuge, die der Vorfahrtstraße nach links folgen.', icon: 'AlertTriangle' },
                  { title: 'Schulterblick rechts', description: 'Achten Sie auf Radfahrer oder Fußgänger, die parallel zu Ihnen unterwegs sein könnten.', icon: 'Eye', critical: true }
                ]
              },
              {
                id: 'left-turn-tram',
                title: 'Linksabbiegen an Straßenbahngleisen',
                situation: 'Sie wollen links über Straßenbahngleise abbiegen und eine Straßenbahn nähert sich.',
                steps: [
                  { title: 'Straßenbahn früh erkennen', description: 'Schon beim Annähern prüfen, ob eine Straßenbahn kommt oder aus einer Haltestelle anfährt.', icon: 'Search' },
                  { title: 'Vor den Gleisen warten', description: 'Wenn eine Straßenbahn naht, vor den Gleisen anhalten und sie zuerst passieren lassen.', icon: 'Square', critical: true },
                  { title: 'Nicht auf Zeit spekulieren', description: 'Straßenbahnen sind lang, schwer und können oft nicht ausweichen - nicht knapp davor links abbiegen.', icon: 'AlertTriangle', critical: true },
                  { title: 'Erst danach den Turn abschließen', description: 'Nach dem Passieren der Bahn erneut rundum prüfen und erst dann sicher links abbiegen.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'rb-standard-entry',
                title: 'Standard-Kreisel mit Vorfahrt im Kreis',
                situation: 'Sie nähern sich einem Kreisverkehr mit Zeichen 205 und 215 und wollen die zweite Ausfahrt nehmen.',
                steps: [
                  { title: 'Früh Geschwindigkeit reduzieren', description: 'Nehmen Sie vor der Einfahrt deutlich Tempo raus und machen Sie sich bremsbereit.', icon: 'Circle' },
                  { title: 'Links in den Kreisel prüfen', description: 'Achten Sie auf Fahrzeuge, die bereits im Kreisverkehr fahren.', icon: 'Eye', critical: true },
                  { title: 'Ohne Blinken einfahren', description: 'Fahren Sie ein, sobald frei ist. Beim Einfahren nicht blinken.', icon: 'ArrowRight', critical: true },
                  { title: 'Vor der gewünschten Ausfahrt rechts blinken', description: 'Nach Passieren der ersten Ausfahrt rechts blinken und an Fußgänger/Radfahrer denken.', icon: 'CheckCircle' }
                ],
                mistakes: [
                  { title: 'Zu früh blinken', content: 'Blinken beim Einfahren ist ein klassischer Prüfungsfehler.' }
                ]
              },
              {
                id: 'rb-no-signs',
                title: 'Kleiner Kreisel ohne Beschilderung',
                situation: 'Sie kommen an einen kleinen Kreisverkehr ohne Zeichen 205/215.',
                steps: [
                  { title: 'Situation neu bewerten', description: 'Ohne die üblichen Schilder gilt nicht automatisch Vorfahrt im Kreis.', icon: 'Info' },
                  { title: 'Rechts-vor-Links beachten', description: 'Prüfen Sie genau, wer von rechts kommt und ob Sie warten müssen.', icon: 'Shield', critical: true }
                ]
              },
              {
                id: 'zebra-child-waiting',
                title: 'Kind wartet am Zebrastreifen',
                situation: 'Ein Kind steht am Bordstein in der Nähe des Zebrastreifens und schaut zur Fahrbahn.',
                steps: [
                  { title: 'Tempo deutlich senken', description: 'Nehmen Sie früh Tempo heraus, um jederzeit anhalten zu können.', icon: 'Circle' },
                  { title: 'Bremsbereit bleiben', description: 'Kinder sind schwer berechenbar und können plötzlich loslaufen.', icon: 'AlertTriangle', critical: true },
                  { title: 'Anhalten und Vorrang gewähren', description: 'Sobald erkennbar ist, dass das Kind queren will, halten Sie vor dem Streifen an.', icon: 'CheckCircle', critical: true }
                ]
              },
              {
                id: 'zebra-hidden-pedestrian',
                title: 'Verdeckter Fußgänger hinter Lieferwagen',
                situation: 'Ein Lieferwagen verdeckt die Sicht auf den Zebrastreifen.',
                steps: [
                  { title: 'Sichtbehinderung ernst nehmen', description: 'Fahren Sie langsam genug, um sofort anhalten zu können.', icon: 'Eye', critical: true },
                  { title: 'Bereich links und rechts prüfen', description: 'Rechnen Sie mit Personen, die plötzlich hinter dem Fahrzeug hervortreten.', icon: 'Search' }
                ]
              },
              {
                id: 'rt-bike-lane',
                title: 'Rechtsabbiegen mit Radfahrer neben Ihnen',
                situation: 'Sie möchten rechts abbiegen, rechts neben Ihrem Fahrzeug befindet sich ein Radfahrer.',
                steps: [
                  { title: 'Früh blinken und einordnen', description: 'Rechts blinken und Ihre Position so wählen, dass Ihre Absicht klar erkennbar ist.', icon: 'ArrowRight' },
                  { title: 'Spiegel + Schulterblick rechts', description: 'Kontrollieren Sie den Bereich rechts hinten unmittelbar vor dem Abbiegen.', icon: 'Eye', critical: true },
                  { title: 'Radfahrer durchlassen', description: 'Wenn der Radfahrer Vorrang hat oder weiter geradeaus fährt, warten Sie.', icon: 'AlertTriangle', critical: true }
                ]
              },
              {
                id: 'rt-pedestrian-green',
                title: 'Rechtsabbiegen bei Grün mit Fußgängern',
                situation: 'Sie haben grün, aber Fußgänger queren die Zielstraße.',
                steps: [
                  { title: 'Grün bedeutet nicht freie Fahrt', description: 'Auch bei grüner Ampel müssen Sie querenden Fußgängern Vorrang gewähren.', icon: 'Info' },
                  { title: 'Vor dem Einlenken stoppen, wenn nötig', description: 'Bleiben Sie ruhig stehen, bis die Querung frei ist.', icon: 'CheckCircle', critical: true }
                ]
              },
              {
                id: 'rt-multi-lane',
                title: 'Mehrspuriges Rechtsabbiegen',
                situation: 'Zwei Fahrstreifen biegen gleichzeitig rechts ab, oder Sie biegen aus einer Abbiegespur auf eine Straße mit zwei Fahrstreifen ein. Leitlinien führen durch die Kreuzung.',
                steps: [
                  { title: 'Abbiegespur vor der Kreuzung wählen', description: 'Rechtzeitig einordnen. Von der rechten Abbiegespur geht es in den rechten Fahrstreifen der Zielstraße, von der linken in den linken.', icon: 'AlignCenter', critical: true },
                  { title: 'Radweg und Gehweg vor dem Einlenken prüfen', description: 'Schulterblick rechts, auch aus der linken Abbiegespur: Radfahrer und Fußgänger queren die Zielstraße parallel zu Ihnen und haben Vorrang.', icon: 'Eye', critical: true },
                  { title: 'Leitlinien folgen', description: 'Den gestrichelten Linien exakt folgen, weder in die Nachbarspur treiben noch die Kurve schneiden.', icon: 'ArrowUp' },
                  { title: 'Aus einer einzelnen Abbiegespur: rechts ankommen', description: 'Hat nur ein Fahrstreifen die Abbiegepfeile, fahren Sie in den rechten Fahrstreifen der Zielstraße (Rechtsfahrgebot). Der linke wird erst nach dem Abbiegen mit Blinker und Schulterblick gewechselt.', icon: 'CornerDownRight', critical: true }
                ],
                mistakes: [
                  { title: 'Aus der linken Abbiegespur nach rechts driften', content: 'Die innere Spur wird in der Kurve gern zu weit gezogen. Wer dabei in die rechte Spur gerät, nimmt dem Nachbarn den Platz.' },
                  { title: 'Schulterblick nur aus der rechten Spur', content: 'Auch die linke Abbiegespur kreuzt den Radweg der Zielstraße. Ohne Schulterblick rechts endet die Prüfung hier häufig.' }
                ]
              },
              {
                id: 'park-tight-space',
                title: 'Enge Lücke beim Parallelparken',
                situation: 'Die Parklücke ist knapp, aber noch realistisch prüfbar.',
                steps: [
                  { title: 'Lücke bewusst bewerten', description: 'Entscheiden Sie ruhig, ob die Lücke geeignet ist. Im Zweifel lieber weiterfahren als hektisch scheitern.', icon: 'Search' },
                  { title: 'Beobachtung sichtbar zeigen', description: 'Vor dem Rückwärtsfahren deutlich Spiegel und Schulterblick durchführen.', icon: 'Eye', critical: true },
                  { title: 'Notfalls korrigieren', description: 'Eine saubere Korrektur ist besser als einmal falsch hineinzuzwingen.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'park-no-stopping-zone',
                title: 'Freie Lücke im Halteverbot',
                situation: 'Sie sehen eine freie Lücke, dort steht aber ein absolutes Halteverbot.',
                steps: [
                  { title: 'Verkehrszeichen priorisieren', description: 'Auch wenn die Lücke perfekt aussieht, dürfen Sie dort nicht anhalten.', icon: 'Slash', critical: true },
                  { title: 'Alternative suchen', description: 'Fahren Sie ruhig weiter und nennen Sie dem Prüfer den Grund.', icon: 'Navigation' }
                ]
              },
              {
                id: 'hwy-strong-acceleration',
                title: 'Zügiges Auffahren auf die Autobahn',
                situation: 'Sie befinden sich auf dem Beschleunigungsstreifen.',
                steps: [
                  { title: 'Abstand zum Vordermann', description: 'Lassen Sie genug Platz, um selbst beschleunigen zu können.', icon: 'ArrowUp' },
                  { title: 'Blinker links und Vollgas', description: 'Nutzen Sie den Streifen zum Beschleunigen auf Autobahntempo.', icon: 'Zap', critical: true },
                  { title: 'Spiegel und Schulterblick', description: 'Prüfen Sie die linke Spur und fädeln Sie flüssig ein.', icon: 'Eye', critical: true }
                ]
              },
              {
                id: 'hwy-missed-exit',
                title: 'Ausfahrt auf der Autobahn verpasst',
                situation: 'Sie haben Ihre geplante Ausfahrt gerade verpasst.',
                steps: [
                  { title: 'Niemals anhalten oder wenden', description: 'Auf der Autobahn ist das Anhalten oder Rückwärtsfahren lebensgefährlich.', icon: 'AlertTriangle', critical: true },
                  { title: 'Weiterfahren bis zur nächsten Ausfahrt', description: 'Bleiben Sie ruhig und nehmen Sie einfach die nächste reguläre Ausfahrt.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'country-forest-area',
                title: 'Waldstrecke mit Wildwechsel-Gefahr',
                situation: 'Sie fahren auf einer Landstraße durch ein Waldstück.',
                steps: [
                  { title: 'Geschwindigkeit anpassen', description: 'Fahren Sie besonders in der Dämmerung vorsichtiger.', icon: 'Circle' },
                  { title: 'Fahrbahnrand beobachten', description: 'Achten Sie auf leuchtende Augen oder Bewegungen im Gebüsch.', icon: 'Search' },
                  { title: 'Fernlicht bei Gegenverkehr abblenden', description: 'Blenden Sie rechtzeitig ab, um andere nicht zu gefährden.', icon: 'Eye' }
                ]
              },
              {
                id: 'country-narrow-curve',
                title: 'Unübersichtliche Kurve auf der Landstraße',
                situation: 'Vor Ihnen liegt eine enge, nicht einsehbare Rechtskurve.',
                steps: [
                  { title: 'Tempo vor der Kurve drosseln', description: 'Bremsen Sie rechtzeitig ab, bevor Sie in die Kurve einfahren.', icon: 'Circle' },
                  { title: 'Rechtsfahrgebot strikt einhalten', description: 'Bleiben Sie weit rechts, falls Gegenverkehr die Kurve schneidet.', icon: 'ArrowRight', critical: true }
                ]
              },
              {
                id: 'vc-engine-hood',
                title: 'Öffnen der Motorhaube',
                situation: 'Der Prüfer bittet Sie, die Motorhaube zu öffnen.',
                steps: [
                  { title: 'Entriegelung im Innenraum', description: 'Ziehen Sie den Hebel (meist links unten beim Fahrer), um die Haube zu entriegeln.', icon: 'Settings' },
                  { title: 'Sicherung vorn lösen', description: 'Greifen Sie unter die leicht geöffnete Haube und betätigen Sie den Sicherungshaken.', icon: 'CheckCircle', critical: true },
                  { title: 'Haube sicher fixieren', description: 'Haube mit dem Stab sichern oder prüfen, ob sie von Gasdruckfedern gehalten wird.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'vc-tire-check',
                title: 'Prüfen der Bereifung',
                situation: 'Prüfen Sie den Zustand der Reifen.',
                steps: [
                  { title: 'Profiltiefe (Min. 1,6 mm)', description: 'Prüfen Sie das Profil (Tipp: 1,6 mm ist Gesetz, 3-4 mm wird empfohlen).', icon: 'Settings' },
                  { title: 'Beschädigungen suchen', description: 'Achten Sie auf Risse, Beulen oder Fremdkörper im Reifen.', icon: 'Eye', critical: true },
                  { title: 'Luftdruck erwähnen', description: 'Nennen Sie, dass der Druck regelmäßig im kalten Zustand geprüft werden muss.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'city-lane-change-dense',
                title: 'Spurwechsel im dichten Verkehr',
                situation: 'Viel Verkehr, kleine Lücken. Sie müssen die Spur wechseln, um abzubiegen.',
                steps: [
                  { title: 'Frühzeitig blinken', description: 'Geben Sie anderen Verkehrsteilnehmern Zeit, Ihre Absicht zu erkennen.', icon: 'ArrowLeft' },
                  { title: 'Geschwindigkeit anpassen', description: 'Versuchen Sie, die Geschwindigkeit der Zielspur zu erreichen.', icon: 'Activity' },
                  { title: 'Schulterblick!', description: 'Unmittelbar vor dem Wechsel den toten Winkel prüfen.', icon: 'Eye', critical: true },
                  { title: 'Zügig rüberziehen', description: 'Nutzen Sie die Lücke entschlossen, sobald sie groß genug ist.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'hwy-short-ramp',
                title: 'Kurzer Beschleunigungsstreifen',
                situation: 'Die Auffahrt ist extrem kurz. Sie müssen schnell auf Autobahntempo kommen.',
                steps: [
                  { title: 'Schon in der Kurve Gas geben', description: 'Nutzen Sie jede Möglichkeit, um frühzeitig Tempo aufzubauen.', icon: 'Zap' },
                  { title: 'Frühzeitig beobachten', description: 'Schon vor dem Streifen den Verkehr auf der Autobahn scannen.', icon: 'Search', critical: true },
                  { title: 'Volle Beschleunigung', description: 'Nutzen Sie den gesamten Streifen, um das Tempo anzupassen.', icon: 'ArrowUp', critical: true }
                ]
              },
              {
                id: 'hwy-truck-right-lane',
                title: 'Lkw auf der rechten Spur',
                situation: 'Ein Lkw fährt rechts. Sie müssen entscheiden: davor oder dahinter einfädeln?',
                steps: [
                  { title: 'Geschwindigkeit des Lkw schätzen', description: 'Fährt der Lkw langsam oder mit Tempomat 80?', icon: 'Search' },
                  { title: 'Lücke wählen', description: 'Entscheiden Sie sich frühzeitig für "vor" oder "hinter" den Lkw.', icon: 'CheckCircle', critical: true },
                  { title: 'Abstand halten', description: 'Nach dem Einfädeln sofort den Sicherheitsabstand prüfen.', icon: 'AlertTriangle' }
                ]
              }
            ],
            vehicleCheckVisuals: [
              {
                id: 'visual-dipstick',
                code: 'CHECK',
                title: 'Ölmessstab / Peilstab',
                description: 'Motorölstand zwischen Min und Max prüfen. Messung auf möglichst ebener Fläche und bei abgestelltem Motor erklären.'
              },
              {
                id: 'visual-tyre',
                code: '1.6 MM',
                title: 'Reifenprofil',
                description: 'Gesetzliches Mindestprofil: 1,6 mm. In der Prüfung zusätzlich Zustand, Beschädigungen und Luftdruck erwähnen.'
              },
              {
                id: 'visual-dashboard',
                code: 'ROT / GELB',
                title: 'Warnleuchten',
                description: 'Grün/Blau = aktiv, Gelb = Warnung, Rot = sofort reagieren. Prüfer fragen oft nach Bedeutung und Verhalten.'
              },
              {
                id: 'visual-lights',
                code: 'LIGHTS',
                title: 'Beleuchtungscheck',
                description: 'Abblendlicht, Blinker, Bremslicht, Warnblinker und Nebelschlussleuchte kennen und ihre Prüfung erklären können.'
              }
            ],
            vehicleCheckScenarios: [
              {
                id: 'vehicle-check-oil-dipstick',
                title: 'Prüfer fragt: „Zeigen Sie mir, wie Sie den Ölstand prüfen.“',
                situation: 'Sie stehen am Fahrzeug und sollen den Ölstand fachlich korrekt erklären und zeigen.',
                steps: [
                  { title: 'Haube öffnen und sichern', description: 'Entriegelung im Innenraum betätigen, Sicherheitshebel unter der Haube lösen und die Haube sicher öffnen bzw. mit Stütze sichern.' },
                  { title: 'Peilstab nennen und herausziehen', description: 'Den Ölmessstab lokalisieren, vollständig herausziehen und mit einem Tuch abwischen.' },
                  { title: 'Erneut einstecken und ablesen', description: 'Peilstab ganz einstecken, wieder herausziehen und prüfen, ob der Stand zwischen Minimum und Maximum liegt.' },
                  { title: 'Richtig erklären', description: 'Zusätzlich sagen: Zu wenig Öl schadet dem Motor, zu viel Öl ist ebenfalls problematisch. Gegebenenfalls passendes Motoröl nach Herstellervorgabe nachfüllen.' }
                ],
                mistakes: [
                  { id: 'oil-mistake-1', title: 'Nur auf den Behälter zeigen', content: 'Der Prüfer erwartet meist eine kurze Erklärung des Ablaufs, nicht nur ein stummes Zeigen.' }
                ]
              },
              {
                id: 'vehicle-check-tyres',
                title: 'Prüfer fragt nach Reifenprofil und Zustand',
                situation: 'Sie sollen erklären, worauf man am Reifen achtet und welches Mindestprofil vorgeschrieben ist.',
                steps: [
                  { title: 'Profil benennen', description: 'Erklären Sie: Gesetzlich mindestens 1,6 mm Profil. Für Sicherheit bei Nässe sind deutlich mehr sinnvoll.' },
                  { title: 'Auf Schäden achten', description: 'Prüfen auf Risse, Beulen, eingefahrene Gegenstände und ungleichmäßigen Abrieb.' },
                  { title: 'Luftdruck erwähnen', description: 'Luftdruck muss zur Beladung und Herstellerangabe passen. Zu niedriger oder zu hoher Druck verschlechtert Fahrverhalten und Bremsweg.' }
                ]
              },
              {
                id: 'vehicle-check-dashboard',
                title: 'Prüfer fragt nach Warnleuchten im Cockpit',
                situation: 'Sie sitzen im Fahrzeug und sollen typische Kontroll- und Warnleuchten erklären.',
                steps: [
                  { title: 'Farben richtig deuten', description: 'Grün/Blau = Funktion aktiv, Gelb = Warnhinweis, Rot = akutes Problem bzw. sofortige Reaktion nötig.' },
                  { title: 'Beispiele nennen', description: 'Zum Beispiel: Blinker, Fernlicht, Motorkontrollleuchte, Öldruck, Batterie, ABS, Bremssystem, Airbag.' },
                  { title: 'Rote Leuchten ernst nehmen', description: 'Erklären Sie, dass man bei roten Warnleuchten die Situation prüfen und je nach Symbol nicht einfach weiterfahren darf.' }
                ]
              },
              {
                id: 'vehicle-check-lights',
                title: 'Prüfer fragt: „Wie prüfen Sie die Beleuchtung?“',
                situation: 'Sie sollen beschreiben, wie Sie die Beleuchtung kontrollieren, auch wenn Sie allein sind.',
                steps: [
                  { title: 'Bedienelemente kennen', description: 'Zeigen Sie, wo Lichtschalter, Nebelschlussleuchte, Warnblinker und ggf. Leuchtweitenregulierung bedient werden.' },
                  { title: 'Außenkontrolle erklären', description: 'Abblendlicht, Blinker, Bremslicht und Rücklicht kann man mit Helfer oder durch Spiegelung an einer Wand/Schaufenster kontrollieren.' },
                  { title: 'Saubere Leuchten erwähnen', description: 'Leuchten müssen nicht nur funktionieren, sondern auch sauber und nicht beschädigt sein.' }
                ]
              },
              {
                id: 'vehicle-check-safety-equipment',
                title: 'Prüfer fragt nach Warndreieck und Verbandskasten',
                situation: 'Sie sollen Sicherheitsausrüstung im Fahrzeug benennen und zeigen.',
                steps: [
                  { title: 'Ort benennen', description: 'Nennen oder zeigen Sie den Aufbewahrungsort von Warndreieck, Warnwesten und Verbandskasten.' },
                  { title: 'Zweck erklären', description: 'Erklären Sie kurz, wofür die Gegenstände gedacht sind und dass sie im Notfall schnell erreichbar sein sollten.' },
                  { title: 'Ruhe bewahren', description: 'Wenn Ihr Fahrschulauto die Gegenstände an ungewöhnlicher Stelle hat, ruhig nachdenken und systematisch suchen statt hektisch zu raten.' }
                ]
              }
            ],
  },
  en: {
            lessons: {
              'basics-0': {
                title: 'Germany Quickstart',
                description: 'Essential rules for license conversion candidates: German exam logic, shoulder checks, priority rules, examiner commands, and typical traps.',
                tips: [
                  { id: 'qs-tip1', title: 'Winter tyres', content: 'There is no fixed date. Winter tyres are required whenever there is ice, snow or slush.', type: 'info' }
                ],
              },
              'basics-1': {
                title: 'Seating Position & Mirrors',
                description: 'The correct setup for safe driving',
                tips: [
                  { id: 'seat-tip1', title: 'Everything in Reach', content: 'Check before driving if you can fully depress the clutch without fully extending your leg.', type: 'info' },
                  { id: 'seat-tip2', title: 'Setup in the Exam', content: 'In the exam, setting up the car is part of the technical preparation. Take your time, it looks confident, not slow.', type: 'info' }
                ]
              },
              'basics-1b': {
                title: 'Shoulder Check: Mandatory Situations',
                description: 'The most important observation routine for moving off, turning, lane changes, passing obstacles, and parking.',
                tips: [
                  { id: 'sb-tip1', title: 'Visibility Matters', content: 'The shoulder check must be clearly recognizable to the examiner as a head movement.', type: 'warning' },
                  { id: 'sb-tip2', title: 'How It Is Rated', content: 'In the exam a missing shoulder check counts under traffic observation. How serious it is depends on whether anyone was put at risk. Make it clearly visible.', type: 'info' }
                ]
              },
              'basics-1a': {
                title: 'Vehicle Check & Technical Questions',
                description: 'Engine bay, tyres, warning lights, lighting, and typical exam questions',
                scenarioSectionTitle: 'Typical Exam Questions & Technical Situations',
                scenarioSectionSubtitle: 'Step-by-step guidance for common technical questions in the practical exam'
              },
              'basics-2': {
                title: 'Starting & Stopping (Manual)',
                description: 'Starting engine, using clutch, moving off and stopping safely',
                tips: [
                  { id: 'start-tip1', title: 'Clutch with Feeling', content: 'Find the biting point and give only very slight gas.', type: 'info' },
                  { id: 'start-tip2', title: 'Stalling', content: 'Everyone stalls sometimes. Stay calm, press the clutch, restart, and check again before you move off.', type: 'info' }
                ]
              },
              'basics-2a': {
                title: 'Starting & Stopping (Automatic)',
                description: 'Starting engine, using gear selector, moving off and stopping safely',
                tips: [
                  { id: 'start-auto-tip1', title: 'Gear Selector Positions', content: 'P = Park, R = Reverse, N = Neutral, D = Drive (Forward). Always shift with foot on brake!', type: 'info' },
                  { id: 'start-auto-tip2', title: 'Creep Function', content: 'Automatic vehicles slowly roll in D or R without gas (creep function). Hold brake when stationary!', type: 'warning' },
                  { id: 'start-auto-tip3', title: 'Code 78', content: 'If you take the exam in an automatic, your licence gets code 78 (automatic only). With B197 and manual training at the driving school, that restriction does not apply.', type: 'info' }
                ]
              },
              'basics-3': {
                title: 'Shifting Gears & Clutch Technique',
                description: 'Gear changes, clutch technique and RPM awareness',
                tips: [
                  { id: 'shift-tip1', title: 'When to shift?', content: 'Shift up early, at around 2000 to 2500 rpm. Shift down when the engine judders or you need power.', type: 'info' },
                  { id: 'shift-tip2', title: 'Avoid Shifting Mistakes', content: 'Always fully depress the clutch! Never ride the clutch. This wears out the clutch.', type: 'warning' }
                ]
              },
              'basics-3a': {
                title: 'Drive Modes & Tiptronic',
                description: 'Automatic modes, sport mode and manual override',
                tips: [
                  { id: 'mode-tip1', title: 'Understanding Drive Modes', content: 'D = Normal, S = Sport (higher RPMs), some cars have Eco mode for fuel saving.', type: 'info' }
                ]
              },
              'basics-4': {
                title: 'Steering Wheel Control',
                description: 'Correct hand position and steering technique',
                tips: [
                  { id: 'steer-tip1', title: '9 and 3 o\'clock position', content: 'Always hold the steering wheel with both hands at the 9 and 3 o\'clock position for maximum control.', type: 'info' }
                ]
              },
              'basics-5': {
                title: 'Hill Starts (Manual)',
                description: 'Moving off uphill without rolling back',
                tips: [
                  { id: 'hill-tip1', title: 'Hold the Biting Point', content: 'Bring the clutch to the biting point until the engine sound changes and the car slightly "pulls", then release the handbrake.', type: 'info' },
                  { id: 'hill-tip2', title: 'Exam Relevant!', content: 'A hill start is not a separate basic manoeuvre in the exam. If the route has a hill, you need to master it. Practise both methods.', type: 'warning' }
                ]
              },
              'basics-5a': {
                title: 'Hill Starts (Automatic)',
                description: 'Moving off uphill with automatic transmission and Hill-Hold Assist',
                tips: [
                  { id: 'hill-auto-tip1', title: 'Hill Hold Assist', content: 'Many modern automatic vehicles have Hill Hold Assist that holds the car for a few seconds, depending on the make.', type: 'info' },
                  { id: 'hill-auto-tip2', title: 'Without Hill Hold', content: 'Hold brake, then promptly add gas. The creep function usually prevents strong rolling back.', type: 'info' }
                ]
              },
              'maneuver-1': {
                title: 'Parallel Parking',
                description: 'Side parking between two vehicles',
                scenarioSectionTitle: 'Typical Parking Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'park-tip1', title: 'Use Reference Points', content: 'Use the taillights or B-pillar of the parked car as a guide for when to steer.', type: 'info' }
                ]
              },
              'maneuver-2': {
                title: 'Reverse Bay Parking',
                description: 'Reversing into a parking bay',
                scenarioSectionTitle: 'Typical Parking Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'park-rev-tip1', title: 'Use Reference Points', content: 'Turn at 45 degrees when your side mirror passes the taillight of the parked car.', type: 'info' }
                ]
              },
              'maneuver-3': {
                title: 'Turning Around (U-Turns)',
                description: 'Choose the right turning method and execute it safely',
                tips: [
                  { id: 'turn-tip1', title: 'Slow Roll, Fast Steer', content: 'Let the vehicle roll very slowly or stay stationary while steering quickly.', type: 'info' }
                ]
              },
              'maneuver-4': {
                title: 'Emergency Braking (Manual)',
                description: 'Full braking from 30 km/h - Clutch + Brake',
                tips: [
                  { id: 'brake-tip1', title: 'Full Force!', content: 'In the exam, you are expected to brake with FULL force. No half measures!', type: 'warning' },
                  { id: 'brake-tip2', title: 'Brake first, clutch against stalling', content: 'Brake fully first. You press the clutch so the engine doesn\'t stall. Practise the exact timing with your instructor.', type: 'warning' }
                ]
              },
              'city-1': {
                title: 'Right Before Left',
                description: 'Priority at intersections without signs (§ 8 StVO)',
                tips: [
                  { id: 'rvl-tip1', title: 'Possible Everywhere!', content: 'At intersections WITHOUT traffic lights, signs or police. Also in 30-zones and traffic-calmed areas! When you leave a traffic-calmed area, § 10 applies instead: you wait.', type: 'info' },
                  { id: 'rvl-tip2', title: 'Note the § 10 StVO exceptions!', content: 'Anyone entering the road from properties, pedestrian zones, traffic-calmed areas, field/forest tracks, or over a lowered curb must yield to all other traffic.', type: 'warning' }
                ],
                scenarioSectionTitle: 'Special Right-before-Left Situations',
                scenarioSectionSubtitle: 'Important cases that frequently appear in the exam'
              },
              'city-2': {
                title: 'Turning (Left)',
                description: 'Turning left with oncoming traffic, traffic light phases, and positioning',
                scenarioSectionTitle: 'Typical Driving Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'amp-tip1', title: 'Green arrow sign ≠ green arrow traffic signal', content: 'The green arrow sign (sign 720) is a metal sign at a red light: first stop completely, then creep forward and yield to all traffic. The illuminated green arrow in the traffic signal is a protected movement and does not require an additional stop.', type: 'warning' },
                  { id: 'amp-tip2', title: 'The stop line is not the sight line', content: 'With the green arrow sign, the vehicle must first come to a real stop at the stop line. Only afterwards may you creep forward for better visibility.', type: 'info' },
                  { id: 'amp-tip3', title: 'Note for cyclists', content: 'There are now also green-arrow rules intended only for cyclists. For car drivers, the key point is to clearly distinguish the metal sign from the illuminated signal arrow.', type: 'info' }
                ],
                glossary: [
                  { id: 'lt-green-arrow-light', term: 'Protected green arrow signal', note: 'Protected left-turn phase within the traffic-light system. Oncoming traffic usually has red.' },
                  { id: 'lt-green-arrow-sign', term: 'Green arrow sign on red light', note: 'Permitted only after a complete stop at the stop line and then a careful creep forward.' },
                  { id: 'lt-tangential', term: 'Tangential left turning', note: 'When two opposing vehicles both turn left, they usually turn in front of one another.' }
                ],
                examinerCommands: [
                  { id: 'lt-cmd-left', command: 'At the next traffic light, please turn left.', note: '' },
                  { id: 'lt-cmd-arrow', command: 'Please follow the course of the priority road.', note: '' }
                ]
              },
              'city-3': {
                title: 'Roundabout',
                description: 'Rules for entering and exiting roundabouts',
                scenarioSectionTitle: 'Typical Driving Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'kreis-tip1', title: 'No indicator on entry', content: 'At a signed roundabout (roundabout sign plus give-way sign), indicating on entry is not allowed (§ 8 Abs. 1a StVO).', type: 'warning' },
                  { id: 'kreis-tip2', title: 'Signal when exiting!', content: 'After passing the previous exit, signal RIGHT to indicate you are leaving.', type: 'info' },
                  { id: 'kreis-tip3', title: 'Priority in Roundabout', content: 'With the roundabout sign and a give-way sign, traffic on the circle has priority. Without these signs it is not a roundabout under the StVO: right before left normally applies, and you indicate as for a normal turn.', type: 'warning' }
                ]
              },
              'city-4': {
                title: 'Zebra Crossing',
                description: 'Correct behavior at pedestrian crossings',
                scenarioSectionTitle: 'Typical Driving Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'zebra-tip1', title: 'Pedestrians first', content: 'Anyone who clearly wants to cross must be able to. Approach at moderate speed and wait if needed (§ 26 StVO). Cyclists only have priority when they push their bike.', type: 'warning' }
                ]
              },
              'maneuver-4a': {
                title: 'Emergency Braking (Automatic)',
                description: 'Full braking from 30 km/h - Brake only',
                tips: [
                  { id: 'brake-auto-tip1', title: 'Full Force!', content: 'In the exam, you are expected to brake with FULL force. No half measures!', type: 'warning' },
                  { id: 'brake-auto-tip2', title: 'Brake Only!', content: 'In an automatic vehicle, there is no clutching. Focus entirely on braking pressure.', type: 'info' }
                ]
              },
              'city-5': {
                title: 'Turning Right',
                description: 'Safely turning right with attention to cyclists, pedestrians, and traffic signals',
                scenarioSectionTitle: 'Typical Driving Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'right-tip1', title: 'Do not cut off cyclists', content: 'Check behind you on the right once more just before turning (§ 9 Abs. 1 StVO). Cyclists going straight ahead have priority.', type: 'warning' }
                ]
              },
              'city-5a': {
                title: 'Traffic-Calmed Area & Zone 30',
                description: 'The often-confused differences between a traffic-calmed area and a 30-zone.',
                guidedPoints: [
                  { id: 'vb-gp1', title: 'Walking speed in TCA', content: 'In a traffic-calmed area (Sign 325.1), walking speed applies to everyone, including cyclists.' },
                  { id: 'vb-gp2', title: 'Priority when leaving', content: 'When leaving a traffic-calmed area, you must yield to all other traffic (§ 10 StVO). In a 30-zone, right-before-left usually applies.' },
                  { id: 'vb-gp3', title: 'Handle a bottleneck before a T-junction correctly', content: 'In 30-zones, parked vehicles often create bottlenecks directly before or after an intersection. Then it is not only about right-before-left, but also about creating space, scanning correctly, and using indicators properly.' }
                ],
                scenarios: [
                  {
                    id: 'vb-sc1',
                    title: 'The intersection pocket in a 30-zone',
                    situation: 'A parked vehicle blocks your lane just before a T-junction. A side street enters from the right. Immediately after the junction, another parked vehicle blocks your lane and oncoming traffic approaches. Many learners use the wrong indicators here or block the junction.',
                    steps: [
                      { id: 1, title: 'Signal left for the first bottleneck', description: 'Signal left, check interior and exterior mirrors, do a left shoulder check, and pass the first parked vehicle. This clearly shows that you are moving toward the middle of the road because of the obstacle.', icon: 'ArrowLeft' },
                      { id: 2, title: 'Move into the intersection pocket: WITHOUT a right indicator', description: 'When you reach the T-junction, steer slightly right into the mouth of the side street to create space. Observe right-before-left. Do NOT use the right indicator, because you are not actually turning right. A false right signal could mislead traffic coming from the right.', icon: 'ArrowRight' },
                      { id: 3, title: 'Let the vehicle from the right come out', description: 'Wait calmly in your refuge position and allow the vehicle from the right to turn left or join the road. You are not blocking the junction; you are deliberately creating space for traffic flow.', icon: 'Shield' },
                      { id: 4, title: 'Prepare for the second bottleneck with a left indicator', description: 'Once the vehicle from the right has passed, look ahead: if another obstacle blocks your side immediately after the junction and oncoming traffic is coming, use the left indicator. This tells oncoming traffic: I have seen you and I am waiting until I may move out past the second obstacle.', icon: 'ArrowLeft' },
                      { id: 5, title: 'Let oncoming traffic pass, then move out cleanly', description: 'Because the second parked vehicle is on your side, oncoming traffic has priority. Wait until the road is clear, then check mirrors and the left shoulder again and pass the second obstacle in a controlled way.', icon: 'Eye' }
                    ]
                  }
                ],
                tips: [
                  { id: 'vb-tip1', title: 'Classic exam trap', content: 'Many conversion students treat a traffic-calmed area like a normal street. That is wrong.', type: 'warning' },
                  { id: 'vb-tip2', title: 'Indicator trap in the intersection pocket', content: 'Do not signal right when you are only tucking briefly into the side street mouth to create space. A right indicator would falsely suggest a real right turn and could mislead other road users.', type: 'warning' },
                  { id: 'vb-tip3', title: 'Typical mistakes', content: 'Typical mistakes are blocking the junction, leaving no room for traffic from the right, or forgetting the oncoming traffic and the renewed left shoulder check at the second obstacle.', type: 'warning' }
                ]
              },
              'city-5b': {
                title: 'Zipper Merge',
                description: 'Merging where lanes are reduced (§ 7 StVO)',
                guidedPoints: [
                  { id: 'zip-gp1', title: 'Use the lane until the end', content: 'Do not panic and merge far too early. The ending lane is used until shortly before the obstacle.' },
                  { id: 'zip-gp2', title: 'Merge one by one', content: 'One vehicle from the continuing lane, then one from the ending lane, like a zipper.' }
                ],
                tips: [
                  { id: 'zip-tip1', title: 'Do not merge too early', content: 'Merging early is not forbidden, just unnecessary. Driving up to the narrowing is the correct way.', type: 'warning' }
                ]
              },
              'city-5c': {
                title: 'Public Buses & Stops',
                description: 'Correct behavior with buses using hazard lights (§ 20 StVO)',
                guidedPoints: [
                  { id: 'bus-gp1', title: 'Take bus hazard lights seriously', content: 'If a public bus has hazard lights on at the stop, you may only pass at walking speed.' },
                  { id: 'bus-gp2', title: 'Applies in both directions', content: 'Depending on the situation, this caution also affects traffic coming the other way. Children may appear at any time.' }
                ],
                tips: [
                  { id: 'bus-tip1', title: 'Do not rush past bus stops', content: 'Passengers often cross in front of or behind the bus. Expect it at every stop.', type: 'warning' }
                ]
              },
              'city-6': {
                title: 'Lane Change',
                description: 'Mirrors, indicators, and shoulder checks in city traffic',
                scenarioSectionTitle: 'Typical Driving Scenarios',
                scenarioSectionSubtitle: 'Step-by-step guidance for tricky practical situations',
                tips: [
                  { id: 'spur-tip1', title: 'Follow the sequence!', content: '1. Interior mirror 2. Side mirror 3. Signal 4. Shoulder check (blind spot!) 5. Change lanes', type: 'info' }
                ]
              },
              'city-7': {
                title: 'Stopping & Parking',
                description: 'Legal basis and signage (§ 12 StVO)',
                guidedPoints: [
                  { id: 'stoppark-gp1', title: 'Know the 3-minute rule', content: 'If you stop for more than three minutes or leave the vehicle, it legally counts as parking.' },
                  { id: 'stoppark-gp2', title: 'Read the signs and curb zones', content: 'Distinguish clearly between no stopping, restricted stopping, bus stops, areas near intersections, and driveways.' },
                  { id: 'stoppark-gp3', title: 'Parking in One-Way Streets', content: 'In one-way streets, you are exceptionally allowed to park on the LEFT side, provided no prohibition signs state otherwise.' }
                ],
                tips: [
                  { id: 'stoppark-tip1', title: 'Practise on the road', content: 'At every sign ask yourself: may I stop here? May I park? And why?', type: 'info' }
                ]
              },
              'city-8': {
                title: 'Entering & Exiting',
                description: 'Behavior at properties and parking areas (§ 10 StVO)',
                guidedPoints: [
                  { id: 'prop-gp1', title: 'Yield to everyone', content: 'When entering the road from properties, parking areas, petrol stations, or traffic-calmed areas, § 10 StVO applies: do not endanger others and yield to everyone.' },
                  { id: 'prop-gp2', title: 'Do not forget signal and shoulder check', content: 'When pulling out, the same rule applies: observe, signal clearly, and immediately before the lateral movement perform the shoulder check.' }
                ]
              },
              'city-9': {
                title: 'Railway Crossing',
                description: 'Safe behavior at St. Andrew’s Cross (§ 19 StVO)',
                tips: [
                  { id: 'rail-tip1', title: 'A train cannot swerve', content: 'A train at 100 km/h needs around a kilometre to stop. It can\'t swerve around you.', type: 'info' }
                ],
                guidedPoints: [
                  { id: 'rail-gp1', title: 'Take the railway crossing sign seriously', content: 'At the St. Andrew’s cross, rail traffic has priority. Never queue onto the tracks or stop on them.' },
                  { id: 'rail-gp2', title: 'Observe flashing lights and barriers', content: 'If red flashing lights appear or barriers are lowering, stop before the crossing. No overtaking and no rushing.' }
                ]
              },
              'city-10': {
                title: 'Emergency Vehicles',
                description: 'Blue lights and sirens (§ 38 StVO)',
                guidedPoints: [
                  { id: 'ev-gp1', title: 'Stay calm and create space', content: 'Recognise early where you can safely move. Move right and stop if necessary, but never block crosswalks or tracks.' }
                ]
              },
              'city-11': {
                title: 'Construction Sites & Bottlenecks',
                description: 'Single-lane traffic and obstacles (§ 6 StVO)',
                tips: [
                  { id: 'cs-tip1', title: 'Mind the width', content: 'The width sign gives the real width including mirrors.', type: 'warning' },
                  { id: 'cs-tip2', title: 'Keep your distance', content: 'Traffic often brakes suddenly in roadworks. Keep more distance than usual.', type: 'info' }
                ],
              },
              'city-12': {
                title: 'Stop Sign & Priority Signs',
                description: 'Behavior at stop signs (§ 8 StVO) and priority regulations.',
                guidedPoints: [
                  { id: 'stop-gp1', title: 'The octagonal Stop sign', content: 'At a Stop sign, you must bring the vehicle to a complete standstill, even if no other car is coming.' },
                  { id: 'stop-gp2', title: 'Stop on purpose', content: 'No law sets a number of seconds. Driving schools suggest about three seconds so the full stop is clearly visible.' },
                  { id: 'stop-gp3', title: 'Stop line vs. Line of sight', content: 'First stop at the stop line. If you can\'t see anything from there, you must creep forward to the line of sight and stop again if necessary.' }
                ],
                tips: [
                  { id: 'stop-tip1', title: 'Rolling is not stopping', content: 'All wheels must come to a standstill. Rolling over the stop line counts as a serious error in the exam and can make you fail.', type: 'warning' }
                ]
              },
              'city-13': {
                title: 'One-Way Street: Rules & Signs',
                description: 'Signage (§ 41), positioning (§ 9), and parking (§ 12) in one-way streets.',
                guidedPoints: [
                  { id: 'ow-gp1', title: 'Recognize the signs', content: 'Look for the blue square sign with a white arrow (Sign 220). At the other end is the "No Entry" sign (Sign 267).' },
                  { id: 'ow-gp2', title: 'Turn left = Position left', content: 'If you want to turn left out of a one-way street, you must position yourself as far LEFT as possible.' },
                  { id: 'ow-gp3', title: 'Parking on both sides', content: 'In one-way streets, you may park on both the right and left sides, provided space remains and no signs prohibit it.' },
                  { id: 'ow-gp4', title: 'Cyclist exception', content: 'Watch for the supplementary sign "Radfahrer frei". Here, cyclists may come from the opposite direction!' }
                ],
                tips: [
                  { id: 'ow-tip1', title: 'Turning left from a one-way street', content: 'Move as far left as possible, not to the middle (§ 9 Abs. 1 StVO).', type: 'warning' }
                ]
              },
              'special-1': {
                title: 'Country Road Driving',
                description: 'Higher speeds, overtaking, and tree-lined avenues',
                scenarioSectionTitle: 'Country Road Scenarios',
                scenarioSectionSubtitle: 'Mastering hazards and specifics outside built-up areas',
                tips: [
                  { id: 'country-tip1', title: 'Solid line', content: 'You must not cross it, not even partly. Any overtaking that would need you to cross it is therefore not allowed.', type: 'warning' }
                ]
              },
              'special-2': {
                title: 'Motorway (Highway Driving)',
                description: 'Merging, exiting, lane changes at high speeds, and emergency corridors',
                scenarioSectionTitle: 'Motorway Scenarios',
                scenarioSectionSubtitle: 'Safely handling high speeds',
                tips: [
                  { id: 'highway-tip1', title: 'Use Acceleration Lane', content: 'Accelerate on the ramp and watch the flowing traffic.', type: 'info' }
                ]
              },
              'special-2a': {
                title: 'Motorway Special Rules',
                description: 'Emergency corridor, acceleration lane use, and typical motorway mistakes in the exam.',
                glossary: [
                  { id: 'motorway-ret', term: 'Emergency corridor', note: 'In stop-and-go traffic: the far-left lane moves left, all others move right.' },
                  { id: 'motorway-acc', term: 'Acceleration lane', note: 'Use it to match the speed of flowing traffic, not to brake too early.' }
                ],
                guidedPoints: [
                  { id: 'motorway-gp1', title: 'Create emergency corridor immediately', content: 'As soon as traffic slows down, form the corridor, don\'t wait until sirens are audible.' },
                  { id: 'motorway-gp2', title: 'Do not brake unnecessarily at the end of the acceleration lane', content: 'Accelerate actively on the ramp, look for a gap, and merge decisively. Braking at the end is a common exam mistake.' }
                ],
                tips: [
                  { id: 'motorway-tip1', title: 'Left creates space, so does right', content: 'The emergency corridor is always formed between the far-left lane and all other lanes to the right.', type: 'info' }
                ]
              },
              'special-3': {
                title: 'Night Driving (Lighting)',
                description: 'Lighting features, visibility ranges, and wildlife hazards in the dark',
                scenarioSectionTitle: 'Night Scenarios',
                scenarioSectionSubtitle: 'Challenges in the dark and poor visibility',
                scenarios: [
                  {
                    id: 'night-pedestrian',
                    title: 'Poorly Visible Pedestrian',
                    situation: 'In town, a pedestrian in dark clothing appears near a parked car.',
                    steps: [
                      { id: 1, title: 'Adjust speed', description: 'Slow down early because your visibility is limited.', icon: 'Circle' },
                      { id: 2, title: 'Scan roadside', description: 'Actively look for movement at the edge of the road, especially at bus stops and parked cars.', icon: 'Eye', critical: true },
                      { id: 3, title: 'Stay ready to brake', description: 'Maintain enough reserve to stop safely if a pedestrian suddenly crosses.', icon: 'AlertTriangle', critical: true }
                    ]
                  }
                ],
                tips: [
                  { id: 'night-tip1', title: 'Use high beams correctly', content: 'High beam is banned where the road is continuously and adequately lit, so it is not simply \'outside towns only\'. Dip as soon as someone comes towards you or drives close ahead (§ 17 Abs. 2 StVO).', type: 'warning' }
                ]
              },
              'special-4': {
                title: 'Hazard Perception & Defensive Driving',
                description: 'Recognize hazards early: children, delivery vans, weather, restricted visibility, and typical surprises on German roads.',
                guidedPoints: [
                  { id: 'haz-gp1', title: 'Read clues, not just rules', content: 'A ball in the road, an ice cream truck, an open delivery van door, or a cyclist looking over their shoulder are warning signs of the next hazard.' },
                  { id: 'haz-gp2', title: 'Adjust speed proactively', content: 'Defensive driving means reducing the risk early rather than reacting harshly later.' }
                ]
              },
              'exam-1': {
                title: 'Exam Readiness & Checklist',
                description: 'Final check before the practical driving exam.',
                scenarios: [
                  {
                    id: 'exam-first-minutes',
                    title: 'The First Minutes',
                    situation: 'The examiner introduces themselves, checks your ID, and may ask technical questions about the vehicle.',
                    steps: [
                      { id: 1, title: 'Have documents ready', description: 'Have your photo ID or passport ready.', icon: 'FileText' },
                      { id: 2, title: 'Adjust seat & mirrors', description: 'Even if it already fits: check and adjust if necessary to show care.', icon: 'Settings' },
                      { id: 3, title: 'Fasten seatbelt', description: 'Don’t forget before the engine is started!', icon: 'CheckCircle' }
                    ]
                  }
                ],
                tips: [
                  { id: 'check-tip1', title: 'Bring to the exam', content: 'Official ID (ID card or passport). Your training certificate must be there: check with your driving school who brings it. Glasses or contact lenses if you need them to drive.', type: 'warning' },
                  { id: 'check-tip2', title: 'Exam duration', content: 'The class B test lasts at least 55 minutes, with at least 30 minutes of actual driving. It includes three basic manoeuvres.', type: 'info' }
                ],
                guidedPoints: [
                  { id: 'exam-gp-breath', title: 'Breathe in, breathe out', content: 'Use this breathing technique to reduce exam stress. A calm body ensures a sharp mind and better traffic observation.' }
                ]
              },
              'exam-1a': {
                title: 'Exiting the Vehicle Safely (Dutch Reach)',
                description: 'Safe door opening at the end of the exam and in everyday driving.',
                glossary: [
                  { term: 'Dutch Reach', note: 'Open the door with the far hand so the upper body turns automatically and the shoulder check becomes more natural.' }
                ],
                guidedPoints: [
                  { id: 'exit-gp1', title: 'Check mirrors before opening', content: 'Look in the interior mirror and left side mirror.' },
                  { id: 'exit-gp2', title: 'Shoulder check to the rear', content: 'Check if a cyclist or car is coming from behind.' },
                  { id: 'exit-gp3', title: 'Open door only a crack', content: 'Open only a little bit first to check again before getting out completely.' }
                ]
              },
              'exam-2': {
                title: 'Handling Exam Anxiety',
                description: 'Tips against nervousness on exam day.',
                tips: [
                  { id: 'anxiety-tip1', title: 'One mistake is not the end', content: 'The examiner assesses the whole drive against fixed criteria. A small mistake does not end the test automatically. Let it go and focus on the next situation.', type: 'success' },
                  { id: 'anxiety-tip2', title: 'Get enough sleep', content: 'Go to bed early and avoid too much caffeine before the exam.', type: 'info' }
                ]
              },
              'exam-2a': {
                title: 'Top Reasons for Failing',
                description: 'The most important situations that can lead to an immediate fail in the practical exam.',
                guidedPoints: [
                  { id: 'fail-gp1', title: 'Danger to others matters more than style mistakes', content: 'Taking priority, endangering pedestrians, running a red light, or driving with serious insecurity usually leads to immediate failure.' },
                  { id: 'fail-gp2', title: 'A missing shoulder check can be decisive', content: 'Forgetting once is often no problem, but repeatedly ignoring the shoulder check (e.g. when turning) leads to failure.' },
                  { id: 'fail-gp3', title: 'Too fast or too hesitant', content: 'Not adapting speed to the situation, visibility and weather is a common reason. Drive briskly, but always so you can stop safely at any time.' },
                  { id: 'fail-gp4', title: 'Missing observation and securing', content: 'Show mirrors, shoulder check and all-round check clearly before turning, changing lanes and reversing. The examiner grades what they can see.' }
                ]
              },
              'exam-3': {
                title: 'Eco-Friendly Driving',
                description: 'Fuel-efficient driving and low RPMs.',
                tips: [
                  { id: 'eco-tip1', title: 'Shift up early', content: 'Shift up early, at about 2000 rpm (ADAC).', type: 'info' },
                  { id: 'eco-tip2', title: 'Drive anticipatively', content: 'When you see a red light ahead, lift off early and let the car roll in gear. The engine then injects no fuel (fuel cut-off).', type: 'info' }
                ]
              },
              'exam-sim': {
                title: 'Exam Simulation',
                description: 'Realistic simulation with time pressure and feedback.'
              }
            },
            basics0Steps: [
              { title: 'Right before left', description: 'Without signs, lights or police, whoever comes from the right has priority. That includes residential areas and Tempo 30 zones.' },
              { title: 'Red means stop', description: 'Turning right on red is not allowed. Only with the green arrow sign may you, and only after a full stop and from the right-hand lane.' },
              { title: 'Speed', description: '50 km/h in towns, 100 km/h outside, unless signed otherwise. Motorways often have no fixed limit, watch the signs.' },
              { title: 'Probation and alcohol', description: 'New licences come with a two-year probation period. During probation and under 21, drinking any alcohol before driving is banned.' },
              { title: 'Phone', description: 'Holding your phone is banned, even at a red light. Only voice control or a quick glance at a mounted device is allowed.' },
              { title: 'Emergency lane and equipment', description: 'If traffic slows to a crawl on a motorway or multi-lane country road, form an emergency lane between the far-left lane and the next one right away. A hi-vis vest, warning triangle and first-aid kit must always be in the car.' },
            ],
            city8Steps: [
              { title: 'Spot the situation', description: 'You\'re coming out of a driveway, a car park, over a lowered kerb or out of a traffic-calmed area. Then you have no priority (§ 10 StVO).' },
              { title: 'Signal', description: 'Indicate early and clearly.' },
              { title: 'Edge forward slowly', description: 'Edge forward slowly until you can see, watching for pedestrians and cyclists on the pavement and cycle lane.' },
              { title: 'Do not endanger anyone', description: 'Only go once you can rule out putting anyone at risk. If you can\'t see enough, have someone guide you out.' },
              { title: 'Turning in', description: 'Turning into a property, you must not put anyone at risk either. Indicator, mirror, shoulder check, then turn in slowly (§ 9 Abs. 5 StVO).' },
            ],
            city9Steps: [
              { title: 'Spot the announcement', description: 'Countdown posts with three, two and one stripe announce the crossing, about 240, 160 and 80 m ahead.' },
              { title: 'Approach moderately', description: 'Approach at a moderate speed. From the countdown posts on, you must not overtake.' },
              { title: 'Trains have priority', description: 'At the St Andrew\'s cross, rail vehicles always have priority.' },
              { title: 'When to wait', description: 'Wait before the St Andrew\'s cross when there\'s a red flashing light, a yellow or red light, barriers lowering or closed, or a train coming.' },
              { title: 'Only go if clear', description: 'Only cross the tracks if there\'s room for you on the other side. You must not stop on the crossing.' },
              { title: 'In an emergency', description: 'If you get stuck on the tracks: get out at once, everyone out, away from the crossing, then call 112.' },
            ],
            city10Steps: [
              { title: 'Blue light and siren', description: 'Both together mean: clear the way immediately (§ 38 StVO).' },
              { title: 'Blue light only', description: 'Blue light without siren is a warning, for example at an accident. Pass slowly and carefully.' },
              { title: 'Make room safely', description: 'Move right, slow down, stop if needed. Don\'t put anyone at risk while doing it.' },
              { title: 'Emergency lane', description: 'On motorways and multi-lane roads outside towns, form the lane as soon as traffic slows: between the far-left lane and the next one.' },
              { title: 'Bus with hazard lights', description: 'A route or school bus approaching a stop with hazard lights on must not be overtaken. If it\'s stopped with hazards on, pass only at walking pace, from the opposite direction too.' },
            ],
            special4Steps: [
              { title: 'Constant care', description: 'The basic rule: constant care and mutual consideration (§ 1 StVO).' },
              { title: 'Look far ahead', description: 'Look far ahead and read the hints: a ball on the road, a van with hazards on, a bus at a stop.' },
              { title: 'Children, elderly, people in need of help', description: 'When you see them, slow down and be ready to brake (§ 3 Abs. 2a StVO).' },
              { title: 'Keep your distance', description: 'Keep enough distance to stop if the car ahead brakes. Rule of thumb outside towns: half your speed in metres.' },
              { title: 'Know your stopping distance', description: 'Stopping distance is reaction distance plus braking distance. At 50 km/h that\'s about 40 m, much more in the wet.' },
              { title: 'Expect others\' mistakes', description: 'Expect others to make mistakes. Being ready to brake beats being in the right.' },
            ],
            exam1aSteps: [
              { title: 'Stop and secure', description: 'Parking brake, neutral or P, engine off. Secure the car against unauthorised use.' },
              { title: 'Check mirrors', description: 'Interior and side mirror: is anyone coming from behind, especially cyclists?' },
              { title: 'Dutch Reach', description: 'Open the driver\'s door with your right hand. Your upper body turns with it and you look back automatically.' },
              { title: 'Crack first', description: 'Open the door just a crack first and look again.' },
              { title: 'Do not endanger anyone', description: 'Getting out must not put anyone at risk (§ 14 StVO). That applies to passengers too.' },
            ],
            exam2aSteps: [
              { title: 'The numbers', description: 'In 2025, 37% failed the Class B practical exam. 65% pass at the first attempt (TÜV-Verband, February 2026).' },
              { title: 'Endangering is the main problem', description: 'Putting others at risk can end the exam. How serious an error is depends mainly on whether anyone was put at risk.' },
              { title: 'Priority and observation', description: 'Priority errors and missing observation, like a forgotten shoulder check, are among the most often named reasons.' },
              { title: 'Choose the right speed', description: 'Too fast is dangerous, too hesitant holds others up. Drive as the signs and situation require.' },
              { title: 'Red light and stop sign', description: 'Running a red light or not stopping fully at a stop sign are serious errors.' },
            ],
            city3Steps: [
              { title: 'Check the signs', description: 'A roundabout sign plus give-way sign at the entry means: traffic on the circle has priority.' },
              { title: 'Enter without indicating', description: 'Don\'t indicate as you enter. Let the traffic on the circle pass, then go in.' },
              { title: 'Drive to the right', description: 'Always drive round to the right. You must not drive over the central island, even if it\'s only painted.' },
              { title: 'Do not stop', description: 'You must not stop on the roundabout carriageway.' },
              { title: 'Signal your exit', description: 'Indicate right when you take your exit. Watch for cyclists on your right.' },
              { title: 'Pedestrians at the exit', description: 'Pedestrians at the exit have priority over you as you leave.' },
            ],
            city4Steps: [
              { title: 'Spot it early', description: 'Spot the crossing sign and stripes early and be ready to brake.' },
              { title: 'Approach at moderate speed', description: 'If someone clearly wants to cross, approach at moderate speed and wait if needed.' },
              { title: 'No overtaking', description: 'No overtaking at zebra crossings.' },
              { title: 'Do not block it', description: 'If traffic is queuing, don\'t drive onto the crossing if you\'d have to wait on it. Stopping is banned on it and up to 5 m before it.' },
              { title: 'Cyclists and trams', description: 'A cyclist riding across has no priority. Trams keep priority over pedestrians at a zebra crossing.' },
            ],
            city5Steps: [
              { title: 'Signal early', description: 'Mirror, right indicator, early and clearly.' },
              { title: 'Position to the right', description: 'Move as far to the right as possible.' },
              { title: 'Look once more', description: 'Check traffic behind you before moving over and again just before turning, especially cyclists on your right (§ 9 Abs. 1 StVO).' },
              { title: 'Cyclists and pedestrians first', description: 'Cyclists going straight have priority. Take special care of pedestrians and wait if needed.' },
              { title: 'Green arrow sign', description: 'With the green arrow sign you may turn right on red, but only after a full stop.' },
            ],
            city5aSteps: [
              { title: 'Recognise the calmed zone', description: 'Blue sign with a house, child and car. From here on, walking pace applies.' },
              { title: 'Walking pace', description: 'No law gives a number. Courts treat walking pace as about 7, at most 10 km/h.' },
              { title: 'Pedestrians everywhere', description: 'Pedestrians may use the whole street and children may play anywhere. Park only in marked spaces.' },
              { title: 'Leaving the area', description: 'When you leave the area, you give way to everyone (§ 10 StVO).' },
              { title: '30 km/h zone', description: 'Sign with 30 inside a zone. Right before left applies in principle, and there are normally no traffic lights.' },
              { title: 'End of the zone', description: 'The zone only ends at the end-of-zone sign.' },
            ],
            city5bSteps: [
              { title: 'Spot the narrowing', description: 'A sign shows that a lane is ending. Stay in your lane.' },
              { title: 'Drive up to it', description: 'Drive up to just before the narrowing. That\'s correct, not pushing in.' },
              { title: 'Merge in turn', description: 'Right before the narrowing you alternate: one car from each lane at a time (§ 7 Abs. 4 StVO).' },
              { title: 'Leave a gap', description: 'If you\'re in the continuing lane, let one car merge in front of you.' },
              { title: 'Do not force it', description: 'Indicator, mirror, shoulder check. Merge only when there\'s room, don\'t force it.' },
            ],
            city5cSteps: [
              { title: 'Bus arrives with hazard lights', description: 'If a service bus approaches a stop with hazard lights on, you must not overtake it (§ 20 Abs. 3 StVO).' },
              { title: 'Stopped bus with hazard lights', description: 'If it is stopped with hazard lights on, pass only at walking pace. This also applies to oncoming traffic (§ 20 Abs. 4 StVO).' },
              { title: 'Keep distance and wait', description: 'Keep enough distance not to endanger passengers. Wait if necessary.' },
              { title: 'Bus without hazard lights', description: 'Even at stopped buses without hazard lights, pass only with care, also as oncoming traffic (§ 20 Abs. 1 StVO).' },
              { title: 'Let the bus pull away', description: 'If the bus wants to pull away from the stop, let it. Wait if necessary (§ 20 Abs. 5 StVO).' },
              { title: 'Do not park at the stop', description: 'You must not park within 15 m before or after the bus stop sign.' },
            ],
            city6Steps: [
              { title: 'Plan early', description: 'Change lanes in good time, not just before the junction.' },
              { title: 'Mirrors', description: 'Interior mirror first, then the door mirror on the side you\'re moving to.' },
              { title: 'Indicate', description: 'Signal every lane change early and clearly with the indicator (§ 7 Abs. 5 StVO).' },
              { title: 'Shoulder check', description: 'Right before you move, look over your shoulder into the blind spot.' },
              { title: 'Change only without danger', description: 'Change only if any danger to others is ruled out. Otherwise wait.' },
              { title: 'Respect lane markings', description: 'You must not cross a solid line between lanes. Indicator off after the change.' },
            ],
            city7Steps: [
              { title: 'Stopping or parking', description: 'If you leave your car or stop for more than 3 minutes, you are parking (§ 12 Abs. 2 StVO).' },
              { title: 'No stopping', description: 'Round sign with red border and red cross on blue: no stopping here.' },
              { title: 'Restricted stopping', description: 'Round sign with one red diagonal: stop for at most 3 minutes, except to let people in or out or to load and unload.' },
              { title: 'Distance to junctions', description: 'No parking within 5 m before or after junctions. If there is a built cycle path on the right, up to 8 m before the junction (§ 12 Abs. 3 StVO).' },
              { title: 'Right side', description: 'Stop and park at the right edge of the road. In one-way streets also on the left (§ 12 Abs. 4 StVO).' },
              { title: 'Other parking bans', description: 'Don\'t park in front of driveways. At narrow or blind spots and in sharp bends you must not even stop.' },
            ],
            city13Steps: [
              { title: 'Recognise the sign', description: 'Blue sign with a white arrow: drive only in the arrow\'s direction.' },
              { title: 'No entry', description: 'Round red sign with a white bar: no entry from this side.' },
              { title: 'Turning left', description: 'To turn left, move as far left as possible (§ 9 Abs. 1 StVO).' },
              { title: 'Turning right', description: 'To turn right, move to the right as usual.' },
              { title: 'Parking', description: 'Parking is allowed on the right and left unless a sign says otherwise.' },
              { title: 'Cyclists allowed', description: 'With the \'cyclists allowed\' plate, cyclists may come towards you. Give them enough room.' },
            ],
            special2Steps: [
              { title: 'Accelerate', description: 'On the acceleration lane, speed up briskly to match the motorway traffic.' },
              { title: 'Merging', description: 'Mirror, left indicator, left shoulder check. Traffic on the motorway has priority (§ 18 Abs. 3 StVO).' },
              { title: 'Keep right', description: 'Keep right, overtake on the left. Where there is no limit, the recommended speed is 130 km/h.' },
              { title: 'Banned on the motorway', description: 'Turning round, reversing and stopping are banned, also on the hard shoulder (§ 18 StVO).' },
              { title: 'Exiting', description: 'Move right early and indicate in time. Brake only once you are on the exit lane.' },
              { title: 'Missed the exit', description: 'Calmly continue to the next exit.' },
            ],
            special2aSteps: [
              { title: 'Emergency corridor at once', description: 'As soon as traffic slows to walking pace or stops, form the emergency corridor, not only when you see blue lights (§ 11 Abs. 2 StVO).' },
              { title: 'Where the corridor goes', description: 'Between the far left lane and the lane next to it. Left lane moves left, all others move right.' },
              { title: 'End of the queue', description: 'At the end of a queue you may switch on hazard lights to warn the cars behind you (§ 16 Abs. 2 StVO).' },
              { title: 'Breakdown', description: 'Hazard lights, onto the hard shoulder, high-vis vest on, get behind the crash barrier. Place the warning triangle at least 150 m behind (ADAC).' },
              { title: 'Hard shoulder', description: 'The hard shoulder is not a lane. Drive on it only when signs open it.' },
              { title: 'No gap', description: 'If you find no gap on the acceleration lane, brake in time and wait at the end if you must. Never force your way in.' },
            ],
            special3Steps: [
              { title: 'Lights on', description: 'In the dark, drive with dipped headlights. Driving on sidelights alone is not allowed (§ 17 Abs. 2 StVO).' },
              { title: 'Driving to what you can see', description: 'Only drive as fast as lets you stop within the distance you can see (§ 3 Abs. 1 StVO). At night that is often just your headlight beam.' },
              { title: 'High beam', description: 'You may use high beam where the road is not adequately lit.' },
              { title: 'Dipping', description: 'Dip in good time when someone comes towards you or drives close ahead.' },
              { title: 'Dazzled', description: 'Look at the right edge of the road and slow down.' },
              { title: 'Pedestrians and animals', description: 'You see pedestrians and cyclists in dark clothes late. If animals are at the roadside: dip, honk, be ready to brake.' },
            ],
            exam1Steps: [
              { title: 'What to bring', description: 'ID card or passport. Your training certificate must be there. Glasses if you need them to drive.' },
              { title: 'Duration', description: 'At least 55 minutes in total, with at least 30 minutes of actual driving.' },
              { title: 'Three basic manoeuvres', description: 'One reversing or parallel parking task, plus two of: turning round, bay or angled parking, emergency stop.' },
              { title: 'Special drives done', description: 'Before the test you need 12 special drives: 5 country road, 4 motorway, 3 in the dark.' },
              { title: 'Before setting off', description: 'Adjust seat, mirrors and belt calmly. That is part of the drive.' },
              { title: 'Asking is allowed', description: 'If you didn\'t understand an instruction, ask.' },
            ],
            exam2Steps: [
              { title: 'Mock test', description: 'Do a mock test with your instructor under real conditions. Familiar things are less scary.' },
              { title: 'Sleep', description: 'Go to bed early the night before and keep coffee low.' },
              { title: 'Arrive in time', description: 'Allow time so you don\'t arrive rushed.' },
              { title: 'Breathing', description: 'Breathe in slowly and out even more slowly. It calms your pulse.' },
              { title: 'Let mistakes go', description: 'If something went wrong, let it go. Focus on the next situation.' },
              { title: 'Ask', description: 'Didn\'t understand? Ask. That is not a mistake.' },
            ],
            exam3Steps: [
              { title: 'Shift up early', description: 'Shift up early, at about 2000 rpm (ADAC).' },
              { title: 'Not too low', description: 'If the car judders, the gear is too high. Shift down one.' },
              { title: 'Roll in gear', description: 'Red light ahead? Lift off early and roll in gear. The engine then uses no fuel.' },
              { title: 'Engine off', description: 'Don\'t let the engine run unnecessarily, not even to warm up while parked (§ 30 Abs. 1 StVO). Engine off during long waits.' },
              { title: 'Tyres and load', description: 'Correct tyre pressure, no unnecessary load, remove the roof box when you don\'t need it.' },
              { title: 'Drive smoothly', description: 'Steady speed and distance save more than constant accelerating and braking.' },
            ],
            city1Steps: [
              { title: 'Spot the junction', description: 'No lights, no priority sign, no police: right before left applies (§ 8 StVO). Tempo 30 zones too.' },
              { title: 'Ease off early', description: 'If you have to wait, show it by approaching at a moderate speed, slow enough to stop safely.' },
              { title: 'Look right', description: 'Right first, then left. If something blocks your view, edge forward slowly.' },
              { title: 'Give way', description: 'If someone comes from the right, let them go. They must not be endangered or significantly held up.' },
              { title: 'Exceptions', description: 'Anyone coming out of a farm or forest track, a driveway, a pedestrian zone or a traffic-calmed area always waits, even from the right.' },
              { title: 'Everyone at once', description: 'If cars arrive from every side, agree among yourselves, for example by hand signal. Being there first gives no priority.' },
            ],
            city2Steps: [
              { title: 'Signal early', description: 'Mirror, left indicator, early and clearly.' },
              { title: 'Position', description: 'Left shoulder check, then move to the centre of the road, in one-way streets as far left as possible. Onto tram rails only if no tram is held up.' },
              { title: 'Oncoming has priority', description: 'Let oncoming traffic go straight or turn right first, including cyclists, e-scooters and trams.' },
              { title: 'Wait in the junction', description: 'On green, move into the junction and wait there with straight wheels until there is a gap.' },
              { title: 'Turn in front', description: 'If oncoming cars also turn left, you normally pass in front of each other, unless markings or the situation say otherwise.' },
              { title: 'Watch pedestrians', description: 'If pedestrians cross the street you turn into, you wait. Then complete the turn smoothly.' },
            ],
            city12Steps: [
              { title: 'Recognise the sign', description: 'Octagonal, red, STOP: you must always stop, even if nobody is coming.' },
              { title: 'Where to stop', description: 'At the stop line. Without one, where you can see the crossing road, not at the sign post.' },
              { title: 'Full stop', description: 'All wheels stand still. Rolling does not count as stopping.' },
              { title: 'Edge forward', description: 'If you can\'t see enough at the line, edge forward slowly to where you can. If it\'s clear, you may go without a second stop.' },
              { title: 'What wins?', description: 'Police beat traffic lights, lights beat signs, signs beat right before left.' },
            ],
            special1Steps: [
              { title: 'Speed', description: 'Outside towns max 100 km/h for cars unless signed otherwise. Under 50 m visibility in fog, snow or rain, max 50 km/h.' },
              { title: 'Within sight', description: 'Only drive fast enough to stop within the distance you can see.' },
              { title: 'Keep right', description: 'Keep right at all times, especially in bends and before crests.' },
              { title: 'Bends', description: 'Brake before the bend, drive steadily through it, look towards the exit.' },
              { title: 'Overtaking', description: 'Only if you can see the whole distance, oncoming traffic isn\'t held up and you\'re clearly faster. Keep at least 2 m from cyclists.' },
              { title: 'Lights', description: 'High beam only without oncoming traffic and not on continuously lit roads. Dip in good time for oncoming traffic.' },
            ],
            city11Steps: [
              { title: 'Spot it early', description: 'Signs, delineator posts and speed limits announce it. Adjust your speed in time.' },
              { title: 'Who waits?', description: 'If the obstacle is on your side, let oncoming traffic through first (§ 6 StVO).' },
              { title: 'Signs override', description: 'Sign with a red and a black arrow: oncoming traffic has priority. Sign with a white and a red arrow: you have priority.' },
              { title: 'Signal the move', description: 'Pulling out and back in work like overtaking: mirror, indicator, shoulder check.' },
              { title: 'Yellow beats white', description: 'Yellow roadwork markings override white ones. Follow the yellow lines. (§ 39 StVO)' },
              { title: 'Zip merge', description: 'When a lane ends, drive up to where it narrows and merge alternately there.' },
            ],
            basics1Steps: [
              { title: 'Seat distance', description: 'Press the clutch (or brake) all the way down. Your knee should still be slightly bent, not locked straight.' },
              { title: 'Backrest', description: 'Backrest as upright as you can, shoulder blades touching it. Keep about 25 to 30 cm to the airbag.' },
              { title: 'Seat height', description: 'Your eyes are about halfway up the windscreen and you can see all the dials.' },
              { title: 'Head restraint', description: 'As high as possible, top edge at most level with the top of your head. In a rear-end crash it protects your neck.' },
              { title: 'Steering wheel', description: 'Shoulders on the backrest, stretch out your arm: your wrist rests on top of the rim. Drive with both hands at 9 and 3 o\'clock.' },
              { title: 'Seat belt', description: 'The belt runs across the middle of your shoulder, not your neck, and the lap part sits low across your hips.' },
              { title: 'Mirrors', description: 'Adjust them only once you are seated and buckled up. Interior mirror: the whole rear window. Side mirrors: a thin strip of your own car, the rest road. No mirror covers the blind spot, that is what the shoulder check is for.' },
            ],
            basics1bSteps: [
              { title: 'Why?', description: 'Every side mirror has a blind spot. A cyclist, scooter or car right next to you only shows up when you look over your shoulder.' },
              { title: 'Order', description: 'Interior mirror, side mirror, indicator, shoulder check. Only then do you steer.' },
              { title: 'Moving off from the kerb', description: 'Indicate left and look over your left shoulder before you pull away. Moving off from the kerb must not endanger anyone (§ 10 StVO).' },
              { title: 'Lane change and overtaking', description: 'Look to the side you are moving into. A lane change is only allowed if nobody can be endangered (§ 7 StVO).' },
              { title: 'Turning', description: 'Check traffic behind you before you move over and again just before you turn (§ 9 StVO). When turning right, watch for cyclists on your right.' },
              { title: 'Getting out', description: 'Look back before you open the door. Tip: open it with your right hand (Dutch Reach), so your upper body turns with it.' },
            ],
            basics2Steps: [
              { title: 'Prepare', description: 'Press the clutch fully down and select first gear. Your right foot is on the brake.' },
              { title: 'Look and indicate', description: 'Interior mirror, left mirror, left indicator, look over your left shoulder. Indicating is required when moving off from the kerb (§ 10 StVO).' },
              { title: 'Find the biting point', description: 'Let the clutch up slowly until the car starts to pull and the engine note drops a little. The point is slightly different in every car.' },
              { title: 'Pull away', description: 'At the biting point release the handbrake, add a little gas and let the clutch up smoothly. Switch the indicator off.' },
              { title: 'On a hill', description: 'Keep the handbrake on until you feel the car pull at the biting point. Release it only then, so you don\'t roll back.' },
              { title: 'Stopping', description: 'Mirror, indicate right, brake smoothly. Just before the car stops, press the clutch so the engine doesn\'t stall.' },
              { title: 'Secure the car', description: 'Pull the handbrake, shift to neutral, then take your feet off the pedals. When parking on a hill, also leave it in gear.' },
            ],
            basics2aSteps: [
              { title: 'Start', description: 'Right foot firmly on the brake. The engine only starts in P or N.' },
              { title: 'Right foot only', description: 'You work gas and brake with your right foot only. The left foot rests on the footrest.' },
              { title: 'Select a gear', description: 'With your foot on the brake, select D (forward) or R (reverse). Only change while stopped.' },
              { title: 'Look and indicate', description: 'Mirror, left indicator, look over your left shoulder. Indicating is required when moving off from the kerb (§ 10 StVO).' },
              { title: 'Pull away', description: 'Release the parking brake and ease off the brake. The car creeps forward, then add gas gently. With Autohold the car only moves once you press the gas.' },
              { title: 'Stopping', description: 'Mirror, indicate right, brake smoothly and keep your foot on the brake. Otherwise the car keeps creeping.' },
              { title: 'Secure the car', description: 'Once stopped, shift to P and set the parking brake. Only then take your foot off the brake.' },
            ],
            basics3Steps: [
              { title: 'Clutch all the way down', description: 'Always press the clutch all the way down to change gear.' },
              { title: 'Changing gear', description: 'Off the gas, clutch down, change gear, let the clutch up smoothly, back on the gas.' },
              { title: 'Shift up early', description: 'Shift up at around 2000 to 2500 rpm. It saves fuel and is kinder to the environment, both are part of your training.' },
              { title: 'Skipping gears', description: 'You may skip gears when shifting up, for example 2 to 4. When shifting down, only if your speed suits the gear.' },
              { title: 'Engine braking downhill', description: 'Downhill, stay in gear and use engine braking. On steep slopes pick a lower gear.' },
              { title: 'Foot off the clutch', description: 'Don\'t rest your foot on the clutch. It wears it out.' },
            ],
            basics3aSteps: [
              { title: 'The drive positions', description: 'P park, R reverse, N neutral, D drive. Some cars add S (sport) or M with + and - for manual shifting.' },
              { title: 'Change only when stationary', description: 'Switch between D and R, or into P, only when the car is stationary.' },
              { title: 'Kickdown', description: 'Pressing the pedal all the way down triggers kickdown. The gearbox shifts down for strong acceleration, for example when overtaking.' },
              { title: 'Take over manually downhill', description: 'On long downhill stretches pick a lower gear with Tiptronic, S or B, so the engine helps you brake.' },
              { title: 'At the traffic light', description: 'Stay in D with your foot on the brake instead of letting the car creep.' },
            ],
            basics4Steps: [
              { title: '9 and 3 o\'clock', description: 'Both hands at 9 and 3, arms slightly bent. That gives you the best control.' },
              { title: 'Don\'t grip at the top', description: 'If you grip at 12 o\'clock, the airbag can throw your arm into your face.' },
              { title: 'Distance to the airbag', description: 'About 25 to 30 cm between your chest and the wheel.' },
              { title: 'One hand only briefly', description: 'When shifting or indicating, one hand steers briefly. Then both hands back on the wheel right away.' },
              { title: 'Your eyes lead', description: 'Look where you want to go, not at the obstacle. Your hands follow your eyes.' },
            ],
            basics5Steps: [
              { title: 'The handbrake holds', description: 'On a hill, the handbrake holds the car while you pull away.' },
              { title: 'Gear and biting point', description: 'Clutch down, first gear, bring the clutch to the biting point and give a little more gas than on the flat.' },
              { title: 'Release the handbrake', description: 'Release the handbrake only when you feel the car pull. That way you don\'t roll back.' },
              { title: 'Moving off', description: 'Keep letting the clutch up slowly and hold the gas. Rather a bit more gas than stalling.' },
              { title: 'With hill-start assist', description: 'Many cars hold the brake briefly on a hill after you release it. It only lasts a few seconds and doesn\'t replace the handbrake.' },
              { title: 'Parking on a hill', description: 'Handbrake on firmly, leave it in gear. Front pointing downhill: turn the wheels towards the kerb; rear pointing downhill: away from it.' },
            ],
            basics5aSteps: [
              { title: 'Hold the brake', description: 'On a hill, hold the car with the brake, in D.' },
              { title: 'Switch pedals promptly', description: 'Move from brake to gas without hesitating. Creep alone is often not enough on steep slopes.' },
              { title: 'Use Auto Hold', description: 'With Auto Hold the car holds itself and moves off as soon as you press the gas.' },
              { title: 'Electric parking brake', description: 'Many cars release the electric parking brake automatically when you press the gas. Check your car\'s manual.' },
              { title: 'Parking on a hill', description: 'Shift to P and set the parking brake. Turn the wheels towards or away from the kerb as in a manual.' },
            ],
            parallelParkingSteps: [
              { title: 'Choose the space deliberately', description: 'Drive slowly and choose a space that is realistically large enough. If in doubt, continue driving rather than forcing a gap that is too small.' },
              { title: 'Stop next to the front vehicle', description: 'Signal right and stop parallel next to the front vehicle. A practical reference point is often that your right side mirror is roughly aligned with the other car’s B-pillar or rear-door area.' },
              { title: '360° check before the first reverse movement', description: 'Before the first reverse movement, fully secure the traffic space: check left, use the mirrors, check right, and secure the rear area through the side and rear windows.' },
              { title: 'Steer in with a right shoulder check', description: 'Reverse very slowly. Immediately before steering in, show a clear right shoulder check to secure cyclists and pedestrians on the curb side. Then steer fully right. A vehicle-specific reference point should be calibrated with your instructor, for example when the front vehicle reaches a certain position in the right mirror.' },
              { title: 'Use a driver-perspective counter-steer point', description: 'When the turn-in angle is established and you recognise the counter-steer point in the mirror or side window, steer fully left. Typical references always depend on the vehicle and must be calibrated in the driving school car.' },
              { title: 'Straighten parallel and check curb distance', description: 'Straighten the vehicle parallel to the curb. Use mirrors and your view front and rear to check the distance, the exam target is cleanly parallel and no more than about 30 cm from the curb.' },
              { title: 'Use a left shoulder check before any forward correction', description: 'If you need to move forward for a correction, secure the traffic side with mirrors and a left shoulder check before pulling forward. Before reversing again, secure the area all around once more.' }
            ],
            reverseParkingSteps: [
              { title: 'Set up a clean starting position', description: 'Drive past the target bay and position your vehicle parallel with about 0.8 to 1.0 m lateral distance. The exact starting position and reference points must be calibrated in the driving school car.' },
              { title: '360° check before reversing', description: 'Before reversing, check all mirrors and secure both sides plus the area behind the vehicle with a full 360° observation.' },
              { title: 'Begin steering at the vehicle-specific reference point', description: 'Reverse very slowly. As soon as you reach the steering reference point practised in your driving school car, for example shoulder, mirror, or rear side window aligned with a bay marking, steer in promptly.' },
              { title: 'Check both lines in the mirrors', description: 'Watch both side lines in the wing mirrors. The vehicle should move into the bay evenly and not cut across one of the lines.' },
              { title: 'Straighten at the right moment', description: 'When the vehicle is nearly parallel to the parking lines, straighten the wheel promptly and continue reversing slowly.' },
              { title: 'Check final position and center the car', description: 'Final check: vehicle straight, centered in the bay, with similar distance to both lines and without protruding at the front or rear.' }
            ],
            threePointTurnSteps: [
              { title: 'Observe Traffic', description: 'Look around! Is the road clear in both directions? No turning restrictions?' },
              { title: 'Signal Left', description: 'Signal left, mirror and shoulder check left, slowly move forward. Steer fully left.' },
              { title: 'Stop Before Curb', description: 'Stop just before the opposite curb.' },
              { title: 'Shoulder Check & Reverse', description: 'Reverse gear, signal RIGHT, all-round check! Steer fully right and reverse.' },
              { title: 'Stop Again', description: 'Stop just before the curb behind you.' },
              { title: 'Drive Forward', description: 'First gear, signal left, shoulder check. Steer left and drive forward in the new direction.' }
            ],
            emergencyBrakingStepsManual: [
              { title: 'Speed: approx. 30 km/h', description: 'Emergency braking is performed from approx. 30 km/h. The instructor gives the command.' },
              { title: 'No shoulder check before braking', description: 'IMPORTANT: During emergency braking, the instructor secures the traffic behind. You react immediately to the front.' },
              { title: 'Brake hard first', description: 'Immediately press the brake pedal with full force. The goal is maximum deceleration while keeping the vehicle stable.' },
              { title: 'Press the clutch only afterwards', description: 'Press the clutch only after full braking has already started, or just before the engine would stall, so the engine does not cut out.' },
              { title: 'Hold the wheel firmly and straight', description: 'Hold the wheel firmly with both hands, keep straight, and only evade if that is explicitly trained by the instructor.' },
              { title: 'Accept ABS pulsing', description: 'If the pedal pulses, ABS is working. Do not reduce the braking pressure.' },
              { title: 'Secure the situation before moving off again', description: 'After the stop: secure the vehicle and before moving off again, check mirrors and perform a left shoulder check.' }
            ],
            emergencyBrakingStepsAutomatic: [
              { title: 'Speed: approx. 30 km/h', description: 'Emergency braking is performed from approx. 30 km/h. The instructor gives the command.' },
              { title: 'No shoulder check before braking', description: 'IMPORTANT: During emergency braking, the instructor secures the traffic behind. You react immediately to the front.' },
              { title: 'Brake only: full force', description: 'With automatic, press the brake pedal immediately with full force. No clutch action is needed.' },
              { title: 'Hold the wheel firmly and straight', description: 'Hold the wheel firmly with both hands, stay straight, and do not swerve in panic.' },
              { title: 'Accept ABS pulsing', description: 'If the pedal pulses, ABS is working. Do not reduce the braking pressure.' },
              { title: 'Secure the situation before moving off again', description: 'After the stop, secure the vehicle and before moving off again, check mirrors and perform a left shoulder check.' }
            ],
            maneuverTips: [
              { title: 'Don\'t forget the all-round check!', content: 'One of the most common exam mistakes! Before every reverse movement perform an all-round check, and at every change of direction clearly show the appropriate shoulder check.' },
              { title: 'Drive Slowly (1-3 km/h)', content: 'Drive extremely slowly during maneuvers: 1-3 km/h. In a manual car, modulate clutch and brake carefully; in an automatic, use creeping speed and light brake control.' },
              { title: 'Few corrections', content: 'The exam guidelines give no fixed number of allowed corrections. Practise getting in with few moves, and check around again before each correction.' },
              { title: 'Distance to Curb', content: 'Parallel parking: Max. 30cm to curb (about A4 paper width). Closer = better!' },
              { title: 'Watch Traffic', content: 'Other road users have priority. Make eye contact and wave them through if needed.' }
            ],
            wendenGuidedPoints: [
              { title: 'Your choice of method is part of the test', content: 'The examiner usually just says: "Please turn around at the next opportunity." Which method you pick is part of the task: choose the safest one the situation allows.' },
              { title: '1st choice: U-turn in one move', content: 'Only if the road is wide enough and you can see clearly in both directions: signal left, mirror and shoulder check, then turn in one continuous arc. If you misjudge the width you are forced to improvise, when in doubt pick another method.' },
              { title: '2nd choice: reverse into a side street', content: 'Many examiners’ favorite: reverse into a junction or driveway on the RIGHT, then drive out forward in the new direction. The advantage: you always enter flowing traffic driving forward.' },
              { title: '3rd choice: three-point turn', content: 'For narrow roads without junctions, exactly the step sequence from the animation above. Maneuver slowly, steer quickly, all-round check before every change of direction.' },
              { title: 'Avoid: reversing into traffic', content: 'Driving forward into a driveway and reversing out onto the road is the weakest option, you back into flowing traffic. Only choose it if nothing else works, and then with maximum observation.' },
              { title: 'Where turning around is forbidden', content: 'Never turn around: on the Autobahn or Kraftfahrstraße (life-threatening!), in one-way streets, in tunnels, on level crossings, at sign 272 (no U-turn) and anywhere without sufficient visibility.' },
              { title: 'The alternative: drive around the block', content: 'If turning is forbidden or the situation is unclear: simply drive around the block (three turns). Feel free to tell the examiner your plan, confident planning earns points.' }
            ],
            leftTurnGuidedPoints: [
              { title: 'Position early', content: 'Move into position for a left turn early, reduce speed, and check traffic behind you in the interior and side mirrors.' },
              { title: 'Scanning routine', content: 'Watch oncoming traffic, crossing pedestrians, cyclists on cycle paths, and any vehicle that may try to overtake you.' },
              { title: 'Distinguish protected and unprotected left turns', content: 'On a normal green light, you usually must yield to oncoming traffic and crossing pedestrians/cyclists. With a protected green left arrow, oncoming traffic and crossing pedestrians usually face red.' },
              { title: 'Use one-way streets correctly', content: 'Before turning left from a one-way street, position yourself as far left as possible. When turning into a one-way street, still choose the correct lane and keep to the right rule.' },
              { title: 'Fully understand bending priority roads', content: 'If you follow a bending priority road, signal in the direction of the road’s course. If you leave the priority road by an actual turn, you must also signal. In addition, vehicles leaving the priority road must pay attention to mutual priority and not obstruct one another.' },
              { title: 'Take trams and multi-lane turns seriously', content: 'In practice, trams must be treated with great caution and should never be cut off. In multi-lane left turns, keep your lane precisely and follow guide markings accurately.' },
              { title: 'Exam-ready observation', content: 'The examiner watches whether you check left-right-forward again just before turning and complete the turn calmly.' },
              { title: 'Traffic Island Positioning', content: 'When turning left across a wide road with a median or traffic island, position your car on the RIGHT side of the gap to avoid blocking oncoming traffic.' },
              { title: 'Waiting in the intersection', content: 'When waiting in the middle of the intersection for a gap in oncoming traffic: also watch for vehicles coming from the RIGHT, in case the traffic light phase changes or other priority rules apply.' }
            ],
            glossary: [
              { term: 'Shoulder check', note: 'In Germany, this must be clearly visible in many exam situations.' },
              { term: 'Right-of-way / priority', note: 'You must not only know the rule but also apply it actively and wait when needed.' },
              { term: 'Emergency braking', note: 'Brake immediately, keep the vehicle stable, then secure the traffic situation before moving off again.' },
              { term: 'All-round / 360° observation', note: 'Before every reversing movement and before pulling out, actively secure the space around the car.' },
              { term: 'Emergency corridor', note: 'Mandatory on motorways and multi-lane out-of-town roads in stop-and-go traffic.' }
            ],
            examinerCommands: [
              { command: 'Please pull over on the right.', note: 'Find a suitable place calmly, use mirrors, signal, shoulder check, then stop.' },
              { command: 'At the next intersection, please turn left.', note: 'Position early and observe left, right, and ahead in good time.' },
              { command: 'We follow the bending priority road.', note: 'Signal and observe: respect priority rules against other turners.' },
              { command: 'Drive towards the motorway.', note: 'Watch the signs, position early, and follow turning routine (mirrors, signal, shoulder check).' }
            ],
            trafficSigns: {
              greenArrow: {
                title: 'Green Arrow Sign',
                description: 'Small metal sign next to the red light. Turning right is only allowed after a COMPLETE stop at the stop line. Then creep forward carefully and grant absolute priority to all other traffic.'
              },
              greenArrowSignal: {
                title: 'Green Arrow Light Signal',
                description: 'Glowing arrow in the traffic light system. No additional stop required; it indicates protected movement in the specified direction.'
              },
              oneWay: {
                title: 'One-Way Street',
                description: 'Blue square sign with white arrow (Sign 220). Prescribes the direction of travel.'
              },
              noEntry: {
                title: 'No Entry',
                description: 'Red circle with white horizontal bar (Sign 267). No entry allowed from this direction.'
              },
              cyclistsAllowed: {
                title: 'Cyclists allowed',
                description: 'Supplementary sign allowing cyclists to travel against the direction of traffic.'
              }
            },
            guidedPoints: {
              laneChange: [
                { title: 'Fixed sequence', content: 'Interior mirror → side mirror → signal → shoulder check → lane change.' },
                { title: 'Judge lateral space', content: 'Check whether a motorcycle, bicycle, or faster car may appear in the blind spot.' },
                { title: 'Do not force the lane change', content: 'If the gap is too small, stay calm in your lane and try again later.' }
              ],
              rightBeforeLeft: [
                { title: 'Ease off early', content: 'Reduce speed early at unclear intersections and stay ready to brake.' },
                { title: 'Actively look to the right', content: 'A common exam mistake is not the rule itself, but looking right too late.' },
                { title: 'Understand § 10 StVO: not only the curb shape', content: 'Right-before-left does not apply to vehicles entering the carriageway from properties, pedestrian zones, traffic-calmed areas, field/forest tracks, or over a lowered curb. They must yield to all other traffic.' }
              ],
              roundabout: [
                { title: 'Check the signs before entering', content: 'Check for signs 205 and 215 before the roundabout. With both signs, traffic already in the roundabout has priority.' },
                { title: 'Do not signal when entering', content: 'In Germany, you generally do not signal when entering a roundabout.' },
                { title: 'Announce your exit in time', content: 'After passing the previous exit, signal right and check pedestrians and cyclists at your exit.' },
                { title: 'Visual scanning inside the roundabout', content: 'Scan the entry area, then the roundabout, then the upcoming exit. Keep speed calm and steady.' }
              ],
              zebra: [
                { title: 'Recognize early and prepare to brake', content: 'Reduce speed in good time before a zebra crossing and actively scan both sides.' },
                { title: 'Pedestrians have priority', content: 'Clearly intending pedestrians have priority, not only once they are already in the middle.' },
                { title: 'Watch cyclists and hidden people', content: 'Take extra care with children, e-scooters, parked cars, and bus stops near the crossing.' }
              ],
              priority: [
                { title: 'The Octagonal Stop Sign', content: 'At a stop sign, you must come to a complete standstill, even if no other car is coming.' },
                { title: 'Stop on purpose', content: 'No law sets a number of seconds. Driving schools suggest about three seconds so the full stop is clearly visible.' },
                { title: 'Understand Bending Priority', content: 'If you follow the thick line, you must signal. If you go straight (leaving the priority road), you must not signal. Watch for priority over other turners.' },
                { title: 'Stop Line vs. Sight Line', content: 'First stop at the stop line. If you cannot see from there, creep forward to the line of sight and stop again if necessary.' }
              ],
              rightTurn: [
                { title: 'Position early for the right turn', content: 'Move into the correct right-turn position early, without blocking cycle lanes.' },
                { title: 'Watch pedestrians and cyclists', content: 'Before steering, check crossing pedestrians and cyclists traveling parallel to you.' },
                { title: 'Neither too tight nor too fast', content: 'Turn in under control into the correct right half of the destination road and stay ready to stop.' }
              ],
              parking: [
                { title: 'Secure the traffic space before maneuvering', content: 'Before every reversing movement, actively secure the area around the car. In the exam, visible all-round observation matters more than perfect steering.' },
                { title: 'Use the shoulder check that matches the movement direction', content: 'Before steering backwards into the space, the right shoulder check is especially important. Before every forward correction, secure the traffic side with a left shoulder check.' },
                { title: 'Move slowly and allow corrections', content: 'Maneuver very slowly so corrections remain possible and your observation is clearly visible.' },
                { title: 'Observe parking restrictions and visibility', content: 'Do not stop/park in no-stopping areas, in front of driveways, too close to intersections, or on cycle paths.' }
              ],
              countryRoad: [
                { title: 'Keep right rule', content: 'Strictly keep right, especially in curves and on crests.' },
                { title: 'Adjust speed', content: 'The permissible 100 km/h is often too much for narrow or forest sections.' },
                { title: 'Overtake only when safe', content: 'Overtake only if the road is clearly visible far ahead and there is no restriction.' }
              ],
              nightDriving: [
                { title: 'Visibility = Speed', content: 'Drive only as fast as allows you to stop within the clearly visible distance.' },
                { title: 'Don\'t forget to dim', content: 'Switch to low beams in good time for oncoming traffic or when following closely.' },
                { title: 'Wildlife hazard', content: 'In forest sections, pay particular attention to the roadside (glowing eyes).' }
              ],
              examChecklist: [
                { title: 'The first 5 minutes are decisive', content: 'A calm start, clean mirror work, and early observation give the examiner a confident impression straight away.' },
                { title: 'Better defensive than hectic', content: 'If a situation is unclear, it is better to wait briefly than to roll in with uncertainty.' },
                { title: 'Move on from mistakes', content: 'A small error does not automatically mean failure. Focus immediately on the next situation.' }
              ],
              vehicleCheck: [
                { title: 'Explain the engine bay calmly and systematically', content: 'In the exam, simply pointing is often not enough. Name the parts clearly: engine oil, coolant, washer fluid, battery, brake fluid, as far as visible and accessible in the vehicle.' },
                { title: 'Check engine oil with the dipstick', content: 'Park on level ground if possible, switch the engine off, wait briefly, pull out the dipstick, wipe it, reinsert it, pull it out again, and read the level between min and max.' },
                { title: 'Tyres: tread, damage, air pressure', content: 'Check the tread depth, visible damage, foreign objects, and general condition. The legal minimum is 1.6 mm, but significantly more is recommended for safety.' },
                { title: 'Check all lights completely', content: 'Know and be able to explain dipped beam, high beam, indicators, hazard lights, brake lights, tail lights, reversing lights, number-plate lighting, and (where fitted) the rear fog light.' },
                { title: 'Understand dashboard warning lights', content: 'Green/blue usually means the function is active, yellow is a warning, red means act immediately, depending on the symbol, stop or do not continue driving.' },
                { title: 'Explain brakes, steering, and visibility areas', content: 'Examiners often ask about more than just fluids. Tyre age, wiper blades, clear visibility, horn, handbrake, and the effect of the foot brake can all come up.' },
                { title: 'Know the warning triangle, high-vis vest, and first-aid kit', content: 'A typical exam question: Where are the warning triangle, high-vis vest, and first-aid kit? You should be able to show or at least plausibly name their location in the vehicle.' }
              ],
              zipper: [
                { title: 'Use the lane until the end', content: 'Do not panic and merge far too early. The ending lane is used until shortly before the obstacle.' },
                { title: 'Merge one by one', content: 'One vehicle from the continuing lane, then one from the ending lane, like a zipper.' }
              ],
              trafficCalmed: [
                { title: 'Maintain walking speed', content: 'In traffic-calmed areas (play streets), walking speed (approx. 4-7 km/h) applies, no faster.' },
                { title: 'Roll into the intersection pocket: WITHOUT right indicator', content: 'When you reach the T-junction, steer slightly right into the side street mouth to create space. Observe right-before-left. Do NOT signal right.' },
                { title: 'Let the vehicle from the right exit', content: 'Stay calm in your refuge position and allow the vehicle from the right to turn left.' },
                { title: 'Prepare for the second bottleneck with a left indicator', content: 'Once the vehicle from the right has passed, check ahead for further obstacles.' },
                { title: 'Let oncoming traffic pass, then move out cleanly', content: 'Since the second parked vehicle is on your side, oncoming traffic has priority.' }
              ],
              bus: [
                { title: 'Take bus hazard lights seriously', content: 'If a public bus has hazard lights on at the stop, you may only pass at walking speed.' },
                { title: 'Applies in both directions', content: 'Depending on the situation, this caution also affects traffic coming the other way. Children may appear at any time.' }
              ],
              stoppingParking: [
                { title: 'Know the 3-minute rule', content: 'If you stop for more than three minutes or leave the vehicle, it legally counts as parking.' },
                { title: 'Read the signs and curb zones', content: 'Distinguish clearly between no stopping, restricted stopping, bus stops, areas near intersections, and driveways.' }
              ],
              properties: [
                { title: 'Yield to everyone', content: 'When entering the road from properties, parking areas, petrol stations, or traffic-calmed areas, § 10 StVO applies: do not endanger others and yield to everyone.' },
                { title: 'Do not forget signal and shoulder check', content: 'When pulling out, the same rule applies: observe, signal clearly, and immediately before the lateral movement perform the shoulder check.' }
              ],
              railway: [
                { title: 'Take the railway crossing sign seriously', content: 'At the St. Andrew’s cross, rail traffic has priority. Never queue onto the tracks or stop on them.' },
                { title: 'Observe flashing lights and barriers', content: 'If red flashing lights appear or barriers are lowering, stop before the crossing. No overtaking and no rushing.' }
              ],
              emergency: [
                { title: 'Stay calm and create space', content: 'Recognise early where you can safely move. Move right and stop if necessary, but never block crosswalks or tracks.' }
              ],
              cyclists: [
                { title: 'Keep the minimum distance', content: 'Keep at least 1.5 m in built-up areas and 2.0 m outside built-up areas. If there is not enough room, do not overtake.' }
              ],
              motorway: [
                { title: 'Create the emergency corridor immediately', content: 'As soon as traffic slows to a crawl, create the corridor, not only when you see blue lights.' },
                { title: 'Do not brake unnecessarily at the end of the acceleration lane', content: 'Accelerate actively on the ramp, find a gap, and merge decisively. Braking at the end is a common exam error.' }
              ],
              hazards: [
                { title: 'Read clues, not just rules', content: 'A ball in the road, an ice-cream truck, a sliding delivery van door, or a cyclist looking over their shoulder are warning signs of the next hazard.' },
                { title: 'Adjust speed proactively', content: 'Defensive driving means reducing the risk early rather than reacting harshly later.' }
              ],
              exit: [
                { title: 'Merge in time', content: 'Change lanes early before turning or exiting a motorway. Hesitation often leads to dangerous maneuvers.' },
                { title: 'Only reduce speed on the exit lane', content: 'Do not brake on the motorway itself; only start decelerating once you are on the exit lane.' }
              ],
              fail: [
                { title: 'Yielding violated', content: 'Overlooking a "Yield" sign or a vehicle from the right is the most common reason for immediate failure.' },
                { title: 'Shoulder check forgotten', content: 'Missing the shoulder check, especially when turning or changing lanes, is a knockout criterion.' },
                { title: 'Red light or stop sign', content: 'Running a red light or failing to come to a complete stop at a stop sign.' }
              ]
            },
            quizzes: {
              basics: [
                {
                  id: 'quiz-seat',
                  question: 'How do you check the correct distance to the steering wheel?',
                  options: [
                    { id: 'a', text: 'Arms fully extended' },
                    { id: 'b', text: 'Wrists rest on top of the steering wheel rim with arms extended' },
                    { id: 'c', text: 'Upper body as close as possible to the steering wheel' }
                  ],
                  explanation: 'Your wrists should rest on the top of the rim with arms extended, so your arms are slightly bent when gripping in the 9-and-3 o\'clock position.'
                }
              ],
              mirror: [
                {
                  id: 'quiz-sb',
                  question: 'When is a shoulder check mandatory in Germany?',
                  options: [
                    { id: 'a', text: 'Only when reversing' },
                    { id: 'b', text: 'Before every turn, lane change, and when moving off' },
                    { id: 'c', text: 'Not at all if the mirrors are large' }
                  ],
                  explanation: 'The shoulder check secures the "blind spot" that mirrors cannot capture.'
                }
              ],
              tech: [
                {
                  id: 'quiz-oil',
                  question: 'How do you correctly check the engine oil level?',
                  options: [
                    { id: 'a', text: 'With the engine running' },
                    { id: 'b', text: 'On level ground, engine off, wait briefly, use dipstick' },
                    { id: 'c', text: 'Only when the warning light is on' }
                  ],
                  explanation: 'For an accurate measurement, the oil must drain back into the pan and the vehicle must be level.'
                }
              ],
              maneuver: [
                {
                  id: 'quiz-park-1',
                  question: 'How many correction moves are allowed during parking in the exam?',
                  options: [
                    { id: 'a', text: 'Maximum 2' },
                    { id: 'b', text: 'As many as you like' },
                    { id: 'c', text: 'None' }
                  ],
                  explanation: 'In the practical exam, a maximum of 2 correction moves are permitted per basic maneuver.'
                }
              ],
              emergencyBrake: [
                {
                  id: 'quiz-eb-1',
                  question: 'What is crucial during emergency braking in a manual car?',
                  options: [
                    { id: 'a', text: 'Brake gently' },
                    { id: 'b', text: 'Press clutch and brake abruptly and fully at the same time' },
                    { id: 'c', text: 'First perform a shoulder check' }
                  ],
                  explanation: 'Immediate maximum deceleration is the goal. The instructor secures the area behind.'
                }
              ],
              city: [
                {
                  id: 'quiz-rvl',
                  question: 'Where does the "Right before Left" rule apply?',
                  options: [
                    { id: 'a', text: 'At all intersections' },
                    { id: 'b', text: 'At intersections without priority signs or traffic lights' },
                    { id: 'c', text: 'Only in dead-end streets' }
                  ],
                  explanation: 'Right before Left (§ 8 StVO) always applies when no other regulation (signs, lights, police) is present.'
                },
                {
                  id: 'quiz-roundabout',
                  question: 'When must you signal in a roundabout (Sign 215)?',
                  options: [
                    { id: 'a', text: 'When entering' },
                    { id: 'b', text: 'When exiting' },
                    { id: 'c', text: 'Both' }
                  ],
                  explanation: 'In Germany, you do NOT signal when entering the roundabout. Signaling right is mandatory only when exiting.'
                }
              ]
            },
            scenarios: [
              {
                id: 'left-turn-unprotected-green',
                title: 'Unprotected left turn on green',
                situation: 'You have a normal green light, but oncoming traffic has green as well. This is the classic unprotected left turn intersection.',
                steps: [
                  { title: 'Mirrors, signal, position', description: 'Check interior and side mirrors, signal left, and position yourself cleanly towards the center.', icon: 'AlignCenter' },
                  { title: 'Roll to the center with straight wheels', description: 'Approach the center of the intersection carefully and keep the wheels straight, so a rear-end collision doesn’t push you into oncoming traffic.', icon: 'ArrowUp' },
                  { title: 'Yield to oncoming traffic', description: 'Let all oncoming vehicles going straight or turning right pass first.', icon: 'AlertTriangle', critical: true },
                  { title: 'Check pedestrians and cyclists', description: 'Before turning, check for crossing pedestrians and cyclists on the destination road.', icon: 'Eye', critical: true },
                  { title: 'Turn into target lane calmly', description: 'Complete the turn with a smooth steering movement into the correct side of the new road.', icon: 'CornerDownRight' }
                ],
                mistakes: [
                  { title: 'Cutting across too early', content: 'Do not cut the corner too early. It endangers oncoming traffic and often leads to the wrong lane choice.' },
                  { title: 'Waiting with wheels already turned', content: 'If you are waiting in the intersection, keep the wheels straight, otherwise a rear-end impact may push you into oncoming traffic.' }
                ]
              },
              {
                id: 'left-turn-protected-arrow',
                title: 'Protected left turn with green arrow signal',
                situation: 'You have a green left-turn arrow. Oncoming traffic and crossing pedestrians normally face red.',
                steps: [
                  { title: 'Still check the intersection area', description: 'Even with a protected arrow, quickly check whether anyone unexpectedly enters the intersection area.', icon: 'Eye' },
                  { title: 'Turn without waiting in the middle', description: 'You may take the turn directly and do not need to wait in the middle of the intersection.', icon: 'CornerDownRight' },
                  { title: 'Keep the lane clean', description: 'Despite having priority, land exactly in the appropriate target lane and do not pull out unnecessarily wide.', icon: 'AlignCenter' }
                ]
              },
              {
                id: 'left-turn-one-way-from',
                title: 'Left turn from a one-way street',
                situation: 'You are driving in a one-way street and want to turn left.',
                steps: [
                  { title: 'Position as far left as possible', description: 'Before turning, position yourself as far left as possible unless markings indicate otherwise.', icon: 'AlignCenter' },
                  { title: 'Check left blind spot', description: 'Pay particular attention to cyclists, e-scooters, or others overtaking on the left.', icon: 'Eye', critical: true },
                  { title: 'Do not turn from the center', description: 'Turning left from the center or right side of a one-way street is a serious mistake in the exam.', icon: 'AlertTriangle', critical: true },
                  { title: 'Enter target lane cleanly', description: 'Do not swing out too wide and drive directly into the correct side of the target road.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'left-turn-tangential',
                title: 'Tangential left turn',
                situation: 'You and the oncoming vehicle both want to turn left. The rule in Germany is tangential turning in front of each other.',
                steps: [
                  { title: 'Approach the center cleanly', description: 'Do not cut across diagonally early, but roll into the intersection area in a controlled manner.', icon: 'ArrowUp' },
                  { title: 'Rule: turn in front of each other', description: 'Usually, both left-turners turn tangentially in front of each other. This keeps paths short, clear, and low-conflict.', icon: 'CornerDownRight', critical: true },
                  { title: 'Recognise exceptions', description: 'If road markings, offset lanes, or the specific traffic situation do not allow turning in front of each other, turning behind each other may be necessary as an exception.', icon: 'Info' },
                  { title: 'Hit the target lane cleanly', description: 'Regardless of the method, end up on the correct side of the target road.', icon: 'AlignCenter' }
                ],
                mistakes: [
                  { title: 'Not knowing the rule', content: 'Many candidates hesitate even though tangential turning in front of each other is the standard situation.' },
                  { title: 'Overlooking exceptions despite markings', content: 'If the intersection geometry or markings require a different path, this must be recognised and followed.' }
                ]
              },
              {
                id: 'left-turn-one-way-into',
                title: 'Left turn into a one-way street',
                situation: 'You turn left into a one-way street. There is no oncoming traffic, but lane choice remains important.',
                steps: [
                  { title: 'Observe the entrance', description: 'Make sure by signage and markings that the target road is actually a one-way street.', icon: 'Info' },
                  { title: 'Follow the right-hand rule', description: 'Even without oncoming traffic, do not stick to the left; enter the appropriate right lane or right half of the road.', icon: 'AlignCenter', critical: true },
                  { title: 'Watch for cyclists and pedestrians', description: 'Pay attention to road users crossing or riding parallel, especially at the junction.', icon: 'Eye' }
                ]
              },
              {
                id: 'left-turn-multi-lane',
                title: 'Multi-lane parallel left turn',
                situation: 'Two or more lanes turn left at the same time. Guidelines are present.',
                steps: [
                  { title: 'Choose your lane clearly', description: 'Position yourself correctly before the intersection and use the appropriate turning lane.', icon: 'AlignCenter' },
                  { title: 'Follow the guidelines', description: 'Follow the dashed guidelines exactly while turning.', icon: 'ArrowUp' },
                  { title: 'Keep your lane - do not drift', description: 'Do not drift too far out from the inside and do not cut the corner from the outside.', icon: 'AlertTriangle', critical: true },
                  { title: 'Arrive lane to lane', description: 'From the left turning lane into the left lane of the new road, from the right one into the right lane. Only afterwards change lanes if you need to, with signal and shoulder check.', icon: 'CornerDownRight', critical: true }
                ],
                mistakes: [
                  { title: 'Changing lanes during the turn without noticing', content: 'Ending up in the left lane from the right turning lane is an unsignalled lane change. In the exam that is a fault, at a busy junction a dangerous one.' },
                  { title: 'Choosing the lane too late', content: 'The turning lane is chosen before the intersection, not inside it. Changing lanes inside the intersection is not allowed.' }
                ]
              },
              {
                id: 'left-turn-into-multi-lane',
                title: 'Turning left onto a multi-lane road',
                situation: 'You turn left from a single turning lane. The new road has two lanes in your direction.',
                steps: [
                  { title: 'Decide the target lane before turning', description: 'The default is the keep-right rule: you turn into the right lane of the new road, unless markings or guide lines say otherwise.', icon: 'AlignCenter', critical: true },
                  { title: 'Read the markings', description: 'Guide lines, arrows on the road and a second turning lane define the target lane. Where a guide line leads into a specific lane, it applies.', icon: 'Info' },
                  { title: 'Turn in one movement', description: 'Drive an arc into the target lane. Do not go diagonally across both lanes and do not stop inside the intersection to change lanes.', icon: 'CornerDownRight' },
                  { title: 'Change lanes only afterwards', description: 'If you need the left lane, change after the turn with mirror, signal and shoulder check.', icon: 'ArrowUp' }
                ],
                mistakes: [
                  { title: 'Pulling straight into the left lane', content: 'Without a marking that requires it, this breaks the keep-right rule. Examiners count it as a positioning fault.' },
                  { title: 'Arriving between the lanes', content: 'Ending up on the lane line means you chose no lane. The goal is a clear position in one lane.' }
                ]
              },
              {
                id: 'left-turn-right-before-left',
                title: 'Left turn at unmarked Right-before-Left intersection',
                situation: 'No signs, no lights - just a quiet residential intersection. You want to turn left.',
                steps: [
                  { title: 'Brake early', description: 'Approach confusing intersections slowly and stay ready to brake.', icon: 'Circle' },
                  { title: 'Watch vehicles from the right', description: 'Vehicles from the right have priority - even if you want to turn left.', icon: 'Shield', critical: true },
                  { title: 'Also yield to oncoming traffic', description: 'Additionally, you must yield to oncoming traffic going straight.', icon: 'AlertTriangle', critical: true },
                  { title: 'Only then turn left', description: 'You are almost at the bottom of the priority order in this situation - only drive when everything is truly clear.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'left-turn-bending-priority-follow',
                title: 'Follow bending priority to the left',
                situation: 'The thick black line on the priority sign bends to the left and you want to follow the priority road.',
                steps: [
                  { title: 'Recognise priority sign early', description: 'Identify in good time where the priority road leads.', icon: 'Info' },
                  { title: 'Signal left', description: 'Even if you stay on the main road: because your vehicle steers left, you must signal left.', icon: 'ArrowLeft', critical: true },
                  { title: 'Observe side directions', description: 'Despite having priority, watch out for waiting vehicles and pedestrians.', icon: 'Eye' }
                ]
              },
              {
                id: 'left-turn-bending-priority-leave',
                title: 'Leave bending priority',
                situation: 'The main road bends left, but you want to continue straight ahead or seemingly slightly right out of the priority road.',
                steps: [
                  { title: 'Recognise traffic on the priority road', description: 'Vehicles following the main road to the left remain prioritised.', icon: 'Shield' },
                  { title: 'Do not signal left incorrectly', description: 'When leaving the priority road, do not act as if you are following it to the left.', icon: 'AlertTriangle', critical: true },
                  { title: 'Yield to prioritised vehicles', description: 'Wait, if necessary, for vehicles following the main road to the left.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'bending-priority-entry',
                title: 'Entering a Bending Priority Road',
                situation: 'You are coming from a subordinate road (Yield or Stop) to a bending priority road.',
                steps: [
                  { title: 'Check both directions of the main road', description: 'You must yield to vehicles following the priority road as well as those leaving it.', icon: 'Eye', critical: true },
                  { title: 'Signal according to destination', description: 'Signal left or right depending on which direction you want to leave the intersection.', icon: 'ArrowLeft' },
                  { title: 'Wait for a gap', description: 'Only drive when there is a sufficiently large gap in both directions of the main road.', icon: 'Shield', critical: true }
                ]
              },
              {
                id: 'bending-priority-right-turn',
                title: 'Turning Right from a Bending Priority Road',
                situation: 'The main road bends left, but you want to turn right.',
                steps: [
                  { title: 'Signal right', description: 'Since you are changing direction to the right, you must use the right signal.', icon: 'ArrowRight', critical: true },
                  { title: 'Observe priority', description: 'You are leaving the priority road. Watch for vehicles following the priority road to the left.', icon: 'AlertTriangle' },
                  { title: 'Shoulder view right', description: 'Watch for cyclists or pedestrians who may be traveling parallel to you.', icon: 'Eye', critical: true }
                ]
              },
              {
                id: 'left-turn-tram',
                title: 'Left turn at tram tracks',
                situation: 'You want to turn left across tram tracks and a tram is approaching.',
                steps: [
                  { title: 'Recognise tram early', description: 'Check while approaching whether a tram is coming or starting from a stop.', icon: 'Search' },
                  { title: 'Wait before the tracks', description: 'If a tram is approaching, stop before the tracks and let it pass first.', icon: 'Square', critical: true },
                  { title: 'Do not speculate on time', description: 'Trams are long, heavy, and often cannot swerve - do not turn left closely in front of them.', icon: 'AlertTriangle', critical: true },
                  { title: 'Only then complete the turn', description: 'After the tram has passed, check all around again and only then turn left safely.', icon: 'CornerDownRight' }
                ]
              },
              {
                id: 'rb-standard-entry',
                title: 'Standard Roundabout with Inside Priority',
                situation: 'You approach a roundabout with signs 205 (Yield) and 215 (Roundabout) and want to take the second exit.',
                steps: [
                  { title: 'Reduce speed early', description: 'Slow down significantly before entering and be ready to brake.', icon: 'Circle' },
                  { title: 'Check to the left into the circle', description: 'Pay attention to vehicles already driving in the roundabout.', icon: 'Eye', critical: true },
                  { title: 'Enter without signaling', description: 'Enter as soon as it is clear. Do not signal when entering.', icon: 'ArrowRight', critical: true },
                  { title: 'Signal right before the desired exit', description: 'After passing the exit before yours, signal right and watch for pedestrians/cyclists.', icon: 'CheckCircle' }
                ],
                mistakes: [
                  { title: 'Signaling too early', content: 'Signaling when entering is a classic exam mistake.' }
                ]
              },
              {
                id: 'rb-no-signs',
                title: 'Small Roundabout without Signage',
                situation: 'You arrive at a small roundabout without signs 205/215.',
                steps: [
                  { title: 'Re-evaluate situation', description: 'Without the usual signs, priority inside the circle is not automatic.', icon: 'Info' },
                  { title: 'Observe Right-before-Left', description: 'Check carefully who is coming from the right and if you must wait.', icon: 'Shield', critical: true }
                ]
              },
              {
                id: 'zebra-child-waiting',
                title: 'Child Waiting at the Crossing',
                situation: 'A child stands at the curb near the zebra crossing and looks toward the road.',
                steps: [
                  { title: 'Reduce speed clearly', description: 'Reduce speed early so you can stop at any time.', icon: 'Circle' },
                  { title: 'Stay ready to brake', description: 'Children are unpredictable and may step out suddenly.', icon: 'AlertTriangle', critical: true },
                  { title: 'Stop and yield', description: 'As soon as it is clear the child wants to cross, stop before the crossing.', icon: 'CheckCircle', critical: true }
                ]
              },
              {
                id: 'zebra-hidden-pedestrian',
                title: 'Hidden Pedestrian behind a Van',
                situation: 'A delivery van blocks the view of the zebra crossing.',
                steps: [
                  { title: 'Take the limited view seriously', description: 'Drive slowly enough that you can stop immediately.', icon: 'Eye', critical: true },
                  { title: 'Check both sides of the crossing', description: 'Expect someone to emerge suddenly from behind the vehicle.', icon: 'Search' }
                ]
              },
              {
                id: 'rt-bike-lane',
                title: 'Right Turn with Cyclist Beside You',
                situation: 'You want to turn right and there is a cyclist on your right side.',
                steps: [
                  { title: 'Signal and position early', description: 'Signal right and position the car so your intention is clear.', icon: 'ArrowRight' },
                  { title: 'Mirrors + right shoulder check', description: 'Check the right rear area immediately before turning.', icon: 'Eye', critical: true },
                  { title: 'Let the cyclist pass', description: 'If the cyclist has priority or continues straight, wait.', icon: 'AlertTriangle', critical: true }
                ]
              },
              {
                id: 'rt-pedestrian-green',
                title: 'Right Turn on Green with Pedestrians',
                situation: 'You have green, but pedestrians are crossing the destination street.',
                steps: [
                  { title: 'Green does not mean free passage', description: 'Even on green, you must yield to pedestrians crossing your destination road.', icon: 'Info' },
                  { title: 'Stop before turning if necessary', description: 'Stay calm and wait until the crossing is clear.', icon: 'CheckCircle', critical: true }
                ]
              },
              {
                id: 'rt-multi-lane',
                title: 'Multi-lane right turn',
                situation: 'Two lanes turn right at the same time, or you turn from one turning lane onto a road with two lanes. Guide lines lead through the intersection.',
                steps: [
                  { title: 'Choose the turning lane before the intersection', description: 'Position yourself in time. From the right turning lane you go into the right lane of the new road, from the left one into the left lane.', icon: 'AlignCenter', critical: true },
                  { title: 'Check the cycle path and pavement before turning in', description: 'Shoulder check to the right, even from the left turning lane: cyclists and pedestrians cross the new road alongside you and have priority.', icon: 'Eye', critical: true },
                  { title: 'Follow the guide lines', description: 'Follow the dashed lines exactly, neither drifting into the neighbouring lane nor cutting the corner.', icon: 'ArrowUp' },
                  { title: 'From a single turning lane: arrive on the right', description: 'If only one lane has the turning arrows, drive into the right lane of the new road (keep-right rule). The left lane comes only after the turn, with signal and shoulder check.', icon: 'CornerDownRight', critical: true }
                ],
                mistakes: [
                  { title: 'Drifting right from the left turning lane', content: 'The inner lane tends to swing wide in the curve. Straying into the right lane takes the neighbour\'s space.' },
                  { title: 'Shoulder check only from the right lane', content: 'The left turning lane also crosses the new road\'s cycle path. Without a shoulder check to the right, exams often end here.' }
                ]
              },
              {
                id: 'park-tight-space',
                title: 'Tight Parallel Parking Space',
                situation: 'The parking space is tight but still realistic for the exam.',
                steps: [
                  { title: 'Assess the space consciously', description: 'Calmly decide whether the space is suitable. If in doubt, drive on rather than fail in a rush.', icon: 'Search' },
                  { title: 'Make your observation visible', description: 'Clearly perform mirror checks and a shoulder check before reversing.', icon: 'Eye', critical: true },
                  { title: 'Correct if needed', description: 'A clean correction is better than forcing it in incorrectly.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'park-no-stopping-zone',
                title: 'Open Space in No-Stopping Zone',
                situation: 'You see an open space, but there is a strict no-stopping sign.',
                steps: [
                  { title: 'Prioritize traffic signs', description: 'Even if the space looks perfect, you are not allowed to stop there.', icon: 'Slash', critical: true },
                  { title: 'Search for an alternative', description: 'Drive on calmly and explain the reason to the examiner.', icon: 'Navigation' }
                ]
              },
              {
                id: 'hwy-strong-acceleration',
                title: 'Briskly Entering the Highway',
                situation: 'You are on the acceleration lane.',
                steps: [
                  { title: 'Distance to the car in front', description: 'Leave enough space to be able to accelerate yourself.', icon: 'ArrowUp' },
                  { title: 'Signal left and full throttle', description: 'Use the lane to accelerate to highway speed.', icon: 'Zap', critical: true },
                  { title: 'Mirrors and shoulder check', description: 'Check the left lane and merge smoothly.', icon: 'Eye', critical: true }
                ]
              },
              {
                id: 'hwy-missed-exit',
                title: 'Missed Highway Exit',
                situation: 'You have just missed your planned exit.',
                steps: [
                  { title: 'Never stop or turn around', description: 'Stopping or reversing on the highway is extremely dangerous.', icon: 'AlertTriangle', critical: true },
                  { title: 'Continue to the next exit', description: 'Stay calm and simply take the next regular exit.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'country-forest-area',
                title: 'Forest Route with Risk of Wild Animals',
                situation: 'You are driving on a country road through a forest area.',
                steps: [
                  { title: 'Adjust speed', description: 'Drive more carefully, especially at dawn or dusk.', icon: 'Circle' },
                  { title: 'Watch the roadside', description: 'Look for glowing eyes or movement in the bushes.', icon: 'Search' },
                  { title: 'Dim high beams for oncoming traffic', description: 'Dim your lights in time so as not to endanger others.', icon: 'Eye' }
                ]
              },
              {
                id: 'country-narrow-curve',
                title: 'Blind Curve on a Country Road',
                situation: 'There is a tight, blind right-hand curve ahead of you.',
                steps: [
                  { title: 'Reduce speed before the curve', description: 'Brake in good time before entering the curve.', icon: 'Circle' },
                  { title: 'Strictly keep to the right', description: 'Stay well to the right in case oncoming traffic cuts the corner.', icon: 'ArrowRight', critical: true }
                ]
              },
              {
                id: 'night-pedestrian',
                title: 'Pedestrian in the Dark',
                situation: 'A person in dark clothing is crossing the road at night.',
                steps: [
                  { title: 'Active scanning', description: 'Look specifically for shadows and movement at the edge of the road.', icon: 'Search' },
                  { title: 'Dim high beams', description: 'Switch to low beams if you see someone to avoid blinding them.', icon: 'Eye' },
                  { title: 'Stay ready to brake', description: 'Be prepared to stop immediately if they step onto the road.', icon: 'AlertTriangle', critical: true }
                ]
              },
              {
                id: 'city-lane-change-dense',
                title: 'Lane Change in Dense Traffic',
                situation: 'Heavy traffic, small gaps. You need to change lanes to turn.',
                steps: [
                  { title: 'Signal early', description: 'Give other road users time to recognize your intention.', icon: 'ArrowLeft' },
                  { title: 'Adjust speed', description: 'Try to match the speed of the target lane.', icon: 'Activity' },
                  { title: 'Shoulder check!', description: 'Check the blind spot immediately before changing.', icon: 'Eye', critical: true },
                  { title: 'Merge decisively', description: 'Use the gap firmly once it is large enough.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'hwy-short-ramp',
                title: 'Short Acceleration Lane',
                situation: 'The ramp is extremely short. You must reach highway speed quickly.',
                steps: [
                  { title: 'Accelerate in the curve', description: 'Use every opportunity to build speed early.', icon: 'Zap' },
                  { title: 'Observe early', description: 'Scan highway traffic even before reaching the acceleration lane.', icon: 'Search', critical: true },
                  { title: 'Full acceleration', description: 'Use the entire lane to match the speed.', icon: 'ArrowUp', critical: true }
                ]
              },
              {
                id: 'hwy-truck-right-lane',
                title: 'Truck on the Right Lane',
                situation: 'A truck is driving on the right. You must decide: merge ahead or behind?',
                steps: [
                  { title: 'Estimate truck speed', description: 'Is the truck driving slowly or at a steady 80 km/h?', icon: 'Search' },
                  { title: 'Choose a gap', description: 'Decide early whether to go ahead of or behind the truck.', icon: 'CheckCircle', critical: true },
                  { title: 'Maintain distance', description: 'Check your safety distance immediately after merging.', icon: 'AlertTriangle' }
                ]
              },
              {
                id: 'vc-engine-hood',
                title: 'Opening the Bonnet/Hood',
                situation: 'The examiner asks you to open the engine hood.',
                steps: [
                  { title: 'Release in the interior', description: 'Pull the lever in the footwell (usually driver\'s side).', icon: 'Settings' },
                  { title: 'Release the safety catch', description: 'Push the safety hook at the front center to the side or up.', icon: 'CheckCircle', critical: true },
                  { title: 'Secure the hood', description: 'Secure the hood with the prop rod or check if it is held by gas struts.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'vc-tire-check',
                title: 'Checking the Tyres',
                situation: 'Check the condition of the tyres.',
                steps: [
                  { title: 'Tread depth (Min. 1.6 mm)', description: 'Check the tread (Tip: 1.6 mm is legal, 3-4 mm is recommended).', icon: 'Settings' },
                  { title: 'Look for damage', description: 'Check for cracks, bulges, or foreign objects in the tyre.', icon: 'Eye', critical: true },
                  { title: 'Mention air pressure', description: 'Mention that the pressure must be checked regularly when cold.', icon: 'CheckCircle' }
                ]
              },
              {
                id: 'rvl-hidden-right',
                title: 'Hidden Right-before-Left Intersection',
                situation: 'In narrow residential areas or 30-zones, side streets from the right are often hidden by parked cars or hedges. Driving too fast here risks a priority violation.',
                steps: [
                  { title: 'Approach at reduced speed', description: 'Take your foot off the gas early and stay ready to brake.', icon: 'ArrowDown' },
                  { title: 'Active scanning to the right', description: 'Turn your head clearly to the right, even if the intersection still seems hidden.', icon: 'Eye', critical: true },
                  { title: 'Yield to traffic from the right', description: 'Stop for vehicles coming from the right and let them pass.', icon: 'AlertTriangle', critical: true }
                ]
              },
            ],
            vehicleCheckVisuals: [
              {
                id: 'visual-dipstick',
                code: 'CHECK',
                title: 'Oil Dipstick',
                description: 'Check engine oil level between min and max. Explain the check on level ground and with the engine switched off.'
              },
              {
                id: 'visual-tyre',
                code: '1.6 MM',
                title: 'Tyre Tread',
                description: 'Legal minimum tread depth: 1.6 mm. In the exam, also mention condition, damage, and air pressure.'
              },
              {
                id: 'visual-dashboard',
                code: 'ROT / GELB',
                title: 'Warning Lights',
                description: 'Green/blue = active, yellow = warning, red = act immediately. Examiners often ask about meaning and response.'
              },
              {
                id: 'visual-lights',
                code: 'LIGHTS',
                title: 'Lighting Check',
                description: 'Know dipped beam, indicators, brake lights, hazard lights, and rear fog light, and be able to explain how to check them.'
              }
            ],
            vehicleCheckScenarios: [
              {
                id: 'vehicle-check-oil-dipstick',
                title: 'Examiner asks: “Show me how to check the engine oil.”',
                situation: 'You are standing at the vehicle and must explain and show the correct oil-level check.',
                steps: [
                  { title: 'Open and secure the bonnet', description: 'Use the interior release, unlock the safety latch under the bonnet, and open the bonnet safely or secure it with the support rod.' },
                  { title: 'Identify and pull out the dipstick', description: 'Locate the dipstick, pull it out fully, and wipe it with a cloth.' },
                  { title: 'Reinsert and read the level', description: 'Insert the dipstick fully, pull it out again, and check whether the level is between minimum and maximum.' },
                  { title: 'Explain it correctly', description: 'Also explain: too little oil can damage the engine, and too much oil is also problematic. If necessary, top up with the correct oil according to manufacturer specification.' }
                ],
                mistakes: [
                  { id: 'oil-mistake-1', title: 'Only pointing at parts', content: 'The examiner usually expects a short explanation of the process, not silent pointing only.' }
                ]
              },
              {
                id: 'vehicle-check-tyres',
                title: 'Examiner asks about tyre tread and condition',
                situation: 'You must explain what to check on a tyre and what minimum tread depth is legally required.',
                steps: [
                  { title: 'State the tread requirement', description: 'Explain: The legal minimum is 1.6 mm tread. Clearly more is sensible for safety in wet conditions.' },
                  { title: 'Look for damage', description: 'Check for cracks, bulges, embedded objects, and uneven wear.' },
                  { title: 'Mention tyre pressure', description: 'Tyre pressure must match load and manufacturer specifications. Pressure that is too low or too high worsens handling and braking distance.' }
                ]
              },
              {
                id: 'vehicle-check-dashboard',
                title: 'Examiner asks about dashboard warning lights',
                situation: 'You are sitting in the vehicle and must explain common indicator and warning lights.',
                steps: [
                  { title: 'Interpret colours correctly', description: 'Green/blue = function active, yellow = warning, red = urgent problem or immediate action required.' },
                  { title: 'Give examples', description: 'For example: indicators, high beam, engine warning light, oil pressure, battery, ABS, brake system, airbag.' },
                  { title: 'Take red warnings seriously', description: 'Explain that red warning lights must be assessed immediately and that you may not simply continue driving depending on the symbol.' }
                ]
              },
              {
                id: 'vehicle-check-lights',
                title: 'Examiner asks: “How do you check the lights?”',
                situation: 'You must describe how to check the lights - even if you are alone.',
                steps: [
                  { title: 'Know the controls', description: 'Show where the light switch, rear fog light, hazard lights, and where applicable headlight adjustment are controlled.' },
                  { title: 'Explain the external check', description: 'Dipped beam, indicators, brake lights, and tail lights can be checked with a helper or via reflection from a wall or shop window.' },
                  { title: 'Mention clean lenses', description: 'Lights must not only work, but also be clean and undamaged.' }
                ]
              },
              {
                id: 'vehicle-check-safety-equipment',
                title: 'Examiner asks about warning triangle and first-aid kit',
                situation: 'You must identify and show safety equipment in the vehicle.',
                steps: [
                  { title: 'Identify the location', description: 'Name or show the storage location of the warning triangle, safety vests, and first-aid kit.' },
                  { title: 'Explain the purpose', description: 'Briefly explain what the items are for and that they should be quickly accessible in an emergency.' },
                  { title: 'Stay calm', description: 'If your driving school car stores them in an unusual place, think calmly and search systematically instead of guessing in a rush.' }
                ]
              }
            ],
  },
};
