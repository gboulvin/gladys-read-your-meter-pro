# Read Your Meter Pro

Read Your Meter Pro Wasserzähler: Gesamt- und Periodenverbrauch von Wasser

## Installation

1. Öffnen Sie in Gladys **Integrationen** und den Store für externe Integrationen.
2. Suchen Sie **Read Your Meter Pro** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** und geben Sie E-Mail und Passwort Ihres Read Your Meter Pro Kontos ein (das der Mobil-App). Stellen Sie das Aktualisierungsintervall ein (standardmäßig 15 Minuten) und nutzen Sie **Verbindung testen**. Der Dienst arbeitet nur über die Cloud: Die Zähler werden über die Server von Read Your Meter Pro gelesen.

## Verwendung

Starten Sie eine Suche: pro Wasserzähler wird ein Gerät angelegt. Jedes hat vier Sensoren in m³: **Gesamt**-Zählerstand, Verbrauch **heute**, Verbrauch **diesen Monat** und **Prognose** für den Monat. Der Verlauf wird für Diagramme gespeichert.

## Szenen und Dashboards

- Auslöser **Neue Zählerablesung**: wird ausgelöst, wenn sich ein Zählerstand ändert (Variablen: total, daily, monthly).
- Aktion **Wasserwerte aktualisieren**: liest jetzt alle Zähler (Ausgaben: meters, total, daily).
- Widget **Wasserverbrauch**: Gesamt, heute und Monat je Zähler, mit Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-read-your-meter-pro/issues).
