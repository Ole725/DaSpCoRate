# DanSCoR (DaSpCoRate) — Produkt- & Feature-Backlog

Dieses Dokument sammelt geplante mittelfristige und größere Erweiterungen, die bewusst zurückgestellt wurden, um den aktuellen Funktionsumfang stabil und übersichtlich zu halten.

---

## 1. Multi-Trainer-Architektur (n:m Beziehung Trainer ↔ Paare)

**Status:** Geplant (größerer Architektur-Umbau)  
**Kontext:** Aktuell wird die App von einem einzelnen Trainer genutzt; alle Trainer sehen derzeit dieselbe globale Paarliste. Sobald ein zweiter Trainer dazukommt, muss das Daten- und Berechtigungsmodell umgebaut werden.

### Anforderungen
- **Paar-Account über mehrere Trainer hinweg:** Ein Tanzpaar behält genau einen Login/Account und kann bei mehreren Trainern gleichzeitig trainieren.
- **Trainer-Auswahl für Paare:** Paare können ihre zugeordneten Trainer auswählen bzw. Einladungen/Zuordnungen annehmen und in der Historie nach Trainer filtern.
- **Mandanten-/Trainer-Trennung:** Jeder Trainer sieht in seiner Paar-Verwaltung und seinen Sessions ausschließlich die ihm zugeordneten Paare.
- **Neuer Onboarding- & Verknüpfungsprozess für Paare:**
  - Beim „Paar anlegen“ prüft das System (z. B. per E-Mail oder Einladungscode), ob bereits ein Account existiert.
  - Existiert das Paar schon, wird es dem Trainer zugeordnet (n:m-Verknüpfungstabelle `trainer_couples`), statt ein Duplikat anzulegen.
  - Neue Paare erhalten eine Einladungs-Mail zur Account-Aktivierung / Einwilligung.
- **Datenschutz & Sichtbarkeit:** Klare Regelung, ob Bewertungen immer nur dem jeweiligen bewertenden Trainer und dem Paar selbst sichtbar sind.

---

## 2. Zweisprachigkeit (Deutsch / Englisch – i18n)

**Status:** Geplant  
**Kontext:** Aktuell ist die komplette Oberfläche ausschließlich auf Deutsch.

### Anforderungen
- Sprachumschalter **Deutsch / Englisch** in den Profileinstellungen (persistent gespeichert pro Nutzer bzw. im Browser) sowie optional auf Login- und öffentlichen Seiten.
- Einführung einer leichtgewichtigen i18n-Lösung im Frontend (z. B. `react-i18next` oder eigenes kompaktes Wörterbuch).
- Einheitliche Übersetzung von Navigation, Formularen, Auswertungen, Fehlermeldungen und E-Mail-Templates (Consent, Passwort-Reset, Termin-Ankündigungen).

---

## 3. Zweite optionale E-Mail-Adresse für Paare

**Status:** Geplant  
**Kontext:** Ein Tanzpaar besteht aus zwei Personen (Dame & Herr); aktuell kann nur eine E-Mail-Adresse hinterlegt werden.

### Anforderungen
- Neues optionales Datenbankfeld `secondary_email` in der Tabelle `couples` (verlustfrei per `ALTER TABLE ADD COLUMN`).
- Bearbeitbar in der Paar-Verwaltung (Trainer/Admin) und im Paar-Profil.
- **E-Mail-Versand an beide Adressen:** Bei Rundmails, Trainings-Ankündigungen und optional bei Einwilligungs-/Benachrichtigungsmails erhalten beide hinterlegten Adressen eine Kopie (Login bleibt weiterhin die primäre E-Mail).

---

## 4. E-Mail-Center (Admin & Trainer) & Trainings-Ankündigungen

**Status:** Geplant  
**Kontext:** Sowohl Admin als auch Trainer sollen direkt aus der App heraus gezielt E-Mails über die bestehende Brevo-Anbindung versenden können.

### Anforderungen
- **Admin-Update-Mails (Release-Notes & Ankündigungen):**
  - Formular im Admin-Bereich, um allen Paaren (und optional Trainern) wichtige App-Updates, neue Funktionen (z. B. Halbe Punkte, Analyse-Tab, Standard/Latein-Umschalter) und kurze Erklärungen zuzusenden.
  - Empfänger-Filter (alle Paare / alle Trainer / alle Nutzer) + Live-Vorschau im einheitlichen DanSCoR-E-Mail-Design.
- **Allgemeine Trainer-Rundmail an alle Paare:**
  - Formular im Trainer-Dashboard (Betreff, Nachricht, Empfänger-Auswahl: alle Paare / nur Standard / nur Latein / ausgewählte Paare).
  - Versand über die bestehende Brevo-Anbindung (inkl. zweiter Paar-E-Mail, sobald Punkt 3 umgesetzt ist).
- **Vorgefertigte „Trainings-Termine“-Mail (Trainer):**
  - Vorformatierte E-Mail-Vorlage im DanSCoR-Design mit allen anstehenden Trainingsdaten.
  - **Intelligente Vorausfüllung:** Automatische Berechnung des **jeweils letzten Dienstags im Monat für die nächsten 4 Monate** (inkl. Uhrzeit/Ort als editierbare Standardwerte).
  - Trainer kann einzelne Termine vor dem Versand frei anpassen, verschieben oder entfernen, sieht eine Live-Vorschau und kann die Termine optional gleichzeitig direkt als Sessions in der Datenbank anlegen.

---

## 5. Trainingstagebuch & Paar-Notizen

**Status:** Geplant (hoher Mehrwert für Paare)  
**Kontext:** Neben den reinen Wertungspunkten (0,5–3,0) brauchen Turnierpaare Kontext, um Fortschritte wirklich zu verstehen.

### Anforderungen
- **Notizen pro Training oder Runde:** Persönliches Textfeld für das Paar (z. B. *getanzte Tänze, Musiktempo, körperliches Gefühl, konkrete Trainer-Hinweise wie „Kopfhaltung im Slowfox“*).
- **Freies Trainingstagebuch (optional auch außerhalb von Trainer-Sessions):** Paare können eigene Endrunden-/Freitrainings eintragen (Datum, Disziplin, Schwerpunkt, kurzes Fazit).
- **Sichtbarkeit steuerbar:** Standardmäßig privat für das Paar; optional per Schalter „Für Trainer sichtbar“ freigebbar.
- **Trainer-Kurzfeedback (optional):** Kurzes 1–2-Satz-Fokusfeld pro Paar und Session direkt für den Trainer.

---

## 6. Turniere, Aufstiegs-Tracker & ESV-Anbindung (DTV)

**Status:** Geplant / Recherche abgeschlossen  
**Kontext:** Paare trainieren gezielt auf Turniere hin und verwalten ihre Turnierdaten offiziell in der DTV-ESV-App.

### Technische Einordnung zur DTV-ESV-Schnittstelle
- Der DTV stellt zwar eine offizielle REST-API bereit (`tanzsport.github.io/esv-api/`), diese ist jedoch **ausschließlich für DTV-zertifizierte Turnierprogramme** gedacht (erfordert Zertifizierung, Programmkennschlüssel und Vereins-/Turnierleiter-Zugang).
- Eine offene Consumer-/OAuth-Schnittstelle, über die einzelne Paare ihr persönliches ESV-Startbuch direkt verknüpfen könnten, existiert aktuell nicht (und das Speichern von ESV-Passwörtern oder Scraping ist aus Sicherheits- und rechtlichen Gründen keine Option).

### Empfohlene Umsetzung in DanSCoR
- **Stufe 1 – Eigener Menüpunkt „Turniere“:**
  - Erfassen von Turnieren: Datum, Veranstaltung/Ort, Disziplin (Standard/Latein), Startgruppe & Klasse, Platzierung / Teilnehmerzahl, gesammelte Aufstiegspunkte & Platzierungen sowie optionaler Link zur Ergebnisliste und Turnier-Fazit.
  - **DTV-Aufstiegs-Tracker:** Visueller Fortschrittsbalken für Punkte & Platzierungen bis zur nächsten Startklasse – bei Erreichen automatischer 1-Klick-Hinweis zum Aktualisieren der Startklasse im Paar-Profil.
  - **Turnier-Marker im Trainings-Verlauf:** Turniertermine als vertikale Markierungen im Leistungsdiagramm, um Trainingstrend und Turnierergebnis direkt in Beziehung zu setzen.
- **Stufe 2 – ESV-Startbuch-PDF-Import (0 € Zusatzkosten, ohne ESV-Passwort):**
  - Paare drucken ihr Startbuch (Standard und/oder Latein) im ESV-Portal (`ev.tanzsport-portal.de`) über „Drucken → Als PDF speichern“ (kurze 3-Schritt-Anleitung direkt in der App).
  - Da das ESV-PDF echten digitalen Text mit fester 5-Spalten-Struktur enthält (`Datum | Veranstaltung | Turnier | Platz | Punkte | Stern/Aufstieg` + Kopfdaten zu Punkten, Platzierungen, Startklasse und zukünftiger Einstufung), parst ein kostenloser Open-Source-Parser im Backend (`pdfplumber` / `pypdf`) die Datei direkt im Arbeitsspeicher – **ohne KI-API-Kosten und ohne dauerhafte PDF-Speicherung (DSGVO-freundlich)**.
  - **Vorschau & Duplikat-Schutz:** Vor dem Speichern sieht das Paar alle erkannten Turniere; bereits importierte Turniere werden automatisch erkannt und übersprungen, sodass regelmäßige Folge-Uploads problemlos nur neue Turniere ergänzen.
  - **Manuelle Eingabe bleibt immer vollwertige Alternative:** Jedes Turnier kann weiterhin manuell angelegt, bearbeitet oder gelöscht werden.
  - *Langfristige Option:* Formale Anfrage beim DTV nach einer offiziellen lesenden Schnittstelle für Trainings-Apps.

---

## 7. Weitere Ideen zur Steigerung des Mehrwerts

- **Fokus-Kriterium anpinnen:** Paare können 1–2 persönliche Trainings-Schwerpunkte (z. B. *Floorcraft* oder *Posture & Balance*) auf ihr Dashboard pinnen und deren Trend direkt auf der Startseite verfolgen.
- **PDF- / Druckansicht & CSV-Export:** Trainingsauswertungen sauber als PDF drucken/speichern oder als CSV exportieren (z. B. zur Turniervorbereitung oder für das Gespräch mit dem Trainer).
