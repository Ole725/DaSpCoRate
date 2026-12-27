// /frontend/src/lib/criteria.js
export const ALL_CRITERIA = [
  { key: 'Technical Quality', label: 'Technical Quality', isMain: true, abbr: 'TQ' },
  { key: 'Posture & Balance', label: 'Posture & Balance', isMain: false, abbr: 'P&B' },
  { key: 'Movement to Music', label: 'Movement to Music', isMain: true, abbr: 'M2M' },
  { key: 'Start/Ending', label: 'Start/Ending', isMain: false, abbr: 'S/E' },
  { key: 'Partnering Skill', label: 'Partnering Skill', isMain: true, abbr: 'PS' },
  { key: 'Floorcraft', label: 'Floorcraft', isMain: false, abbr: 'FC' },
  { key: 'Stamina', label: 'Stamina', isMain: false, abbr: 'ST' },
  { key: 'Choreography and Presentation', label: 'Choreography & Presentation', isMain: true, abbr: 'C&P' },
  { key: 'Appearance', label: 'Appearance', isMain: false, abbr: 'AP' },
];

// Eine Helfer-Funktion, um nur die Keys zu bekommen
export const ALL_CRITERIA_KEYS = ALL_CRITERIA.map(c => c.key);

// Gemeinsame Startgruppen, Klassen und Stile (Senioren / Sen statt Masters / Mas)
export const START_GROUPS = [
  { value: 'Sen V', label: 'Senioren V (Sen V)' },
  { value: 'Sen IV', label: 'Senioren IV (Sen IV)' },
  { value: 'Sen III', label: 'Senioren III (Sen III)' },
  { value: 'Sen II', label: 'Senioren II (Sen II)' },
  { value: 'Sen I', label: 'Senioren I (Sen I)' },
  { value: 'Hgr II', label: 'Hauptgruppe II (Hgr II)' },
  { value: 'Hgr', label: 'Hauptgruppe (Hgr)' },
  { value: 'Jug', label: 'Jugend (Jug)' },
  { value: 'Jun II', label: 'Junioren II (Jun II)' },
  { value: 'Jun I', label: 'Junioren I (Jun I)' },
  { value: 'Kin II', label: 'Kinder II (Kin II)' },
  { value: 'Kin I', label: 'Kinder I (Kin I)' },
];

export const START_CLASSES = [
  { value: 'S', label: 'S' },
  { value: 'A', label: 'A' },
  { value: 'B', label: 'B' },
  { value: 'C', label: 'C' },
  { value: 'D', label: 'D' },
  { value: 'E', label: 'E' },
];

export const DANCE_STYLES = [
  { value: 'Std', label: 'Standard (Std)' },
  { value: 'Lat', label: 'Latein (Lat)' },
  { value: 'Std & Lat', label: 'Standard & Latein (Std & Lat)' },
];

// Rundet Punktzahlen sauber auf eine Nachkommastelle (verhindert z.B. 14.500000000000002)
export const roundPoints = (value) => Math.round(Number(value || 0) * 10) / 10;

// Formatiert Punktzahlen deutsch (z.B. 2 -> "2", 2.5 -> "2,5")
export const formatPoints = (value) => {
  const rounded = roundPoints(value);
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace('.', ',');
};