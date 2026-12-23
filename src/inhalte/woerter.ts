/*
 * Wörter zum Einbauen. Es geht darum, wie schwer ein Wort in ein normales Gespräch passt:
 * leicht = kommt fast von selbst, mittel = braucht einen Aufhänger, schwer = fällt sofort auf.
 */
import type { Stufe } from '../logik/typen'

export const WOERTER: Record<Stufe, string[]> = {
  leicht: [
    'Regenschirm', 'Zahnarzt', 'Käsekuchen', 'Parkplatz', 'Wecker', 'Steuererklärung',
    'Nachbarskatze', 'Bratkartoffeln', 'Schwimmbad', 'Fernbedienung', 'Stau', 'Sonnenbrand',
    'Zimmerpflanze', 'Fahrradhelm', 'Kofferraum', 'Pfandflasche', 'Muskelkater', 'Flohmarkt',
    'Akkuladung', 'Baustelle', 'Spülmaschine', 'Lieblingspulli', 'Mückenstich', 'Bahnhof',
    'Kaffeefleck', 'Umzugskarton', 'Schnupfen', 'Campingplatz', 'Einkaufszettel', 'Wackelkontakt',
  ],
  mittel: [
    'Gartenzwerg', 'Kassettenrekorder', 'Blutwurst', 'Leuchtturm', 'Hängematte', 'Lottogewinn',
    'Wünschelrute', 'Schildkröte', 'Dudelsack', 'Tiefkühlerbse', 'Schatzkarte', 'Trampolin',
    'Butterbrotpapier', 'Fledermaus', 'Kreuzworträtsel', 'Pantoffeln', 'Zauberwürfel', 'Heißluftballon',
    'Kuckucksuhr', 'Ritterburg', 'Murmeltier', 'Schlagbohrer', 'Wattwanderung', 'Geheimgang',
    'Seifenblase', 'Tretboot', 'Vogelscheuche', 'Bauchredner', 'Rollmops', 'Sternschnuppe',
  ],
  schwer: [
    'Nacktschneckenplage', 'Drachenzähmer', 'Hühneraugenpflaster', 'Quastenflosser', 'Raumanzug',
    'Mumifizierung', 'Kaulquappe', 'Schwertschlucker', 'Dampfwalze', 'Gurkentruppe',
    'Donaudampfschiff', 'Ameisenbär', 'Flitzpiepe', 'Zeitmaschine',
    'Sauerkrautsaft', 'Piratenflagge', 'Säbelzahntiger', 'Wikingerhelm', 'Regentanz', 'Kanonenkugel',
    'Nasenflöte', 'Vulkanausbruch', 'Wollmammut', 'Froschkönig', 'Knochensäge', 'Katapult',
    'Tintenfischring', 'Vollmondritual', 'Einhornstaub', 'Schnabeltier',
  ],
}
