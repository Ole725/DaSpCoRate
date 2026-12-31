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

// Filtert gruppierte Sessions nach Disziplin ('all' | 'Std' | 'Lat') und berechnet Summen sauber neu
export const filterSessionsByDiscipline = (sessionsWithRatings, roundStyles, discipline) => {
  if (discipline === 'all') return sessionsWithRatings;

  return sessionsWithRatings
    .map((sessionGroup) => {
      const filteredRounds = {};
      let filteredTotal = 0;

      Object.values(sessionGroup.rounds).forEach((roundGroup) => {
        const key = `${sessionGroup.sessionInfo.id}_${roundGroup.roundNumber}`;
        const style = roundStyles[key] || 'Std';
        if (style === discipline) {
          filteredRounds[roundGroup.roundNumber] = roundGroup;
          filteredTotal += roundGroup.roundTotal;
        }
      });

      if (Object.keys(filteredRounds).length === 0) return null;

      return {
        ...sessionGroup,
        totalScore: filteredTotal,
        rounds: filteredRounds,
      };
    })
    .filter(Boolean);
};

// Zählt Runden je Disziplin (Std / Lat) über die geladenen Sessions
export const countDisciplineRounds = (sessionsWithRatings, roundStyles) => {
  const counts = { Std: 0, Lat: 0 };
  sessionsWithRatings.forEach((sessionGroup) => {
    Object.values(sessionGroup.rounds).forEach((roundGroup) => {
      const key = `${sessionGroup.sessionInfo.id}_${roundGroup.roundNumber}`;
      const style = roundStyles[key] || 'Std';
      if (style === 'Lat') {
        counts.Lat += 1;
      } else {
        counts.Std += 1;
      }
    });
  });
  return counts;
};

// Erzeugt Chart-Daten und tatsächlich vorhandene Rundennummern für PerformanceChart
export const buildPerformanceChartData = (sessionsList, { metric = 'avgCriterion', criterionKey = 'all' } = {}) => {
  const roundSet = new Set();

  const data = sessionsList
    .slice()
    .sort((a, b) => new Date(a.sessionInfo.session_date) - new Date(b.sessionInfo.session_date))
    .map((sessionGroup) => {
      const roundsArr = Object.values(sessionGroup.rounds);
      const allSessionRatings = roundsArr.flatMap((r) => r.ratings);
      const relevantRatings =
        criterionKey === 'all'
          ? allSessionRatings
          : allSessionRatings.filter((r) => r.category === criterionKey);

      if (relevantRatings.length === 0) return null;

      let mainValue;
      if (criterionKey !== 'all' || metric === 'avgCriterion') {
        const sum = relevantRatings.reduce((acc, r) => acc + Number(r.points), 0);
        mainValue = Math.round((sum / relevantRatings.length) * 100) / 100;
      } else if (metric === 'avgRound') {
        mainValue = Math.round((sessionGroup.totalScore / roundsArr.length) * 100) / 100;
      } else {
        mainValue = roundPoints(sessionGroup.totalScore);
      }

      const chartObject = {
        sessionDate: sessionGroup.sessionInfo.session_date
          ? new Date(sessionGroup.sessionInfo.session_date).toLocaleDateString('de-DE', {
              day: '2-digit',
              month: '2-digit',
            })
          : `#${sessionGroup.sessionInfo.id}`,
        sessionTitle: sessionGroup.sessionInfo.title,
        roundCount: roundsArr.length,
        ratingCount: relevantRatings.length,
        totalScore: mainValue,
      };

      roundsArr.forEach((round) => {
        const roundRelevant =
          criterionKey === 'all'
            ? round.ratings
            : round.ratings.filter((r) => r.category === criterionKey);
        if (roundRelevant.length === 0) return;

        let roundVal;
        if (criterionKey !== 'all' || metric === 'avgCriterion') {
          const sum = roundRelevant.reduce((acc, r) => acc + Number(r.points), 0);
          roundVal = Math.round((sum / roundRelevant.length) * 100) / 100;
        } else {
          roundVal = roundPoints(round.roundTotal);
        }
        chartObject[`round_${round.roundNumber}`] = roundVal;
        roundSet.add(round.roundNumber);
      });

      return chartObject;
    })
    .filter(Boolean);

  const availableRounds = Array.from(roundSet).sort((a, b) => a - b);
  return { chartData: data, availableRounds };
};

// Berechnet Stärken-/Schwächen-Analyse je Kriterium & Runden-Konstanz aus den geladenen Sessions
export const buildCriteriaAnalysis = (sessionsList) => {
  const byCategory = {};
  ALL_CRITERIA.forEach((c) => {
    byCategory[c.key] = { ...c, sum: 0, count: 0 };
  });

  const byRound = {};
  let totalSum = 0;
  let totalCount = 0;
  let totalRounds = 0;

  sessionsList.forEach((sessionGroup) => {
    Object.values(sessionGroup.rounds).forEach((roundGroup) => {
      totalRounds += 1;
      const rNum = roundGroup.roundNumber;
      if (!byRound[rNum]) {
        byRound[rNum] = { roundNumber: rNum, ratingSum: 0, ratingCount: 0, roundScoreSum: 0, roundCount: 0 };
      }
      byRound[rNum].roundScoreSum += roundGroup.roundTotal;
      byRound[rNum].roundCount += 1;

      roundGroup.ratings.forEach((rating) => {
        const pts = Number(rating.points);
        totalSum += pts;
        totalCount += 1;
        byRound[rNum].ratingSum += pts;
        byRound[rNum].ratingCount += 1;
        if (byCategory[rating.category]) {
          byCategory[rating.category].sum += pts;
          byCategory[rating.category].count += 1;
        }
      });
    });
  });

  const criteriaStats = ALL_CRITERIA.map((c) => {
    const entry = byCategory[c.key];
    const avg = entry.count > 0 ? Math.round((entry.sum / entry.count) * 100) / 100 : 0;
    return {
      ...c,
      avg,
      count: entry.count,
    };
  });

  const ratedCriteria = criteriaStats.filter((c) => c.count > 0);
  const sortedByAvg = [...ratedCriteria].sort((a, b) => b.avg - a.avg);
  const topStrength = sortedByAvg.length > 0 ? sortedByAvg[0] : null;
  const biggestPotential = sortedByAvg.length > 1 ? sortedByAvg[sortedByAvg.length - 1] : null;

  const roundStats = Object.values(byRound)
    .sort((a, b) => a.roundNumber - b.roundNumber)
    .map((r) => ({
      roundNumber: r.roundNumber,
      roundCount: r.roundCount,
      avgCriterion: r.ratingCount > 0 ? Math.round((r.ratingSum / r.ratingCount) * 100) / 100 : 0,
      avgRoundScore: r.roundCount > 0 ? Math.round((r.roundScoreSum / r.roundCount) * 10) / 10 : 0,
    }));

  const overallAvg = totalCount > 0 ? Math.round((totalSum / totalCount) * 100) / 100 : 0;

  return {
    criteriaStats,
    topStrength,
    biggestPotential,
    roundStats,
    overallAvg,
    totalRounds,
    totalCount,
  };
};