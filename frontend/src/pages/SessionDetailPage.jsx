// /DaSpCoRate/frontend/src/pages/SessionDetailPage.jsx

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSessionDetails, getEnrollmentsForSession, getRatingsForSession, createRating, getCouples, updateRating, deleteRating, enrollCoupleByTrainer, unenrollCouple } from '../api/client';
import RatingTable from '../components/RatingTable';
import Modal from '../components/Modal';
import ResultsDisplay from '../components/ResultsDisplay';
import { ClipLoader } from 'react-spinners';
import { FaExchangeAlt, FaChevronLeft, FaChevronRight, FaExclamationTriangle, FaPlus, FaSearch } from 'react-icons/fa';
import { ALL_CRITERIA, ALL_CRITERIA_KEYS } from '../lib/criteria';

function SessionDetailPage() {
  const { sessionId } = useParams();
  const [session, setSession] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [ratings, setRatings] = useState([]);
  const [allCouples, setAllCouples] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [currentRound, setCurrentRound] = useState(1); 
  const [isFinished, setIsFinished] = useState(false);
  
  const [roundCriteria, setRoundCriteria] = useState(() => {
    const storageKey = `sessionCriteria_${sessionId}`;
    const savedCriteria = localStorage.getItem(storageKey);
    if (savedCriteria) {
      try {
        return JSON.parse(savedCriteria);
      } catch (e) {
        console.error("Fehler beim Parsen der Kriterien aus localStorage", e);
        return { 1: ALL_CRITERIA_KEYS };
      }
    }
    return { 1: ALL_CRITERIA_KEYS };
  });

  const [isTransposedView, setIsTransposedView] = useState(false);
  const [isAddCoupleModalOpen, setIsAddCoupleModalOpen] = useState(false);
  const [coupleSearch, setCoupleSearch] = useState('');
  const [isRemoveConfirmModalOpen, setIsRemoveConfirmModalOpen] = useState(false);
  const [enrollmentToRemove, setEnrollmentToRemove] = useState(null);
  const [pendingAction, setPendingAction] = useState(null); // 'next_round' | 'finish' | null

  // Verhindert Race-Conditions & 404-Fehler bei schnellen Klicks auf Bewertungen
  const inFlightCellsRef = useRef(new Set());
  const queuedPointsRef = useRef(new Map());
  const ratingsRef = useRef(ratings);
  useEffect(() => {
    ratingsRef.current = ratings;
  }, [ratings]);
  
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [sessionData, enrollmentsData, ratingsData, allCouplesData] = await Promise.all([
          getSessionDetails(sessionId),
          getEnrollmentsForSession(sessionId),
          getRatingsForSession(sessionId),
          getCouples(),
        ]);
        setSession(sessionData);
        setEnrollments(enrollmentsData);
        setRatings(ratingsData);
        setAllCouples(allCouplesData);
      } catch (err) {
        toast.error(`Fehler beim Laden der Daten: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [sessionId]);

  useEffect(() => {
    if (sessionId) {
      const storageKey = `sessionCriteria_${sessionId}`;
      try {
        localStorage.setItem(storageKey, JSON.stringify(roundCriteria));
      } catch (e) {
        console.error("Fehler beim Speichern der Kriterien im localStorage", e);
      }
    }
  }, [roundCriteria, sessionId]);

  const openAddCoupleModal = () => {
    setCoupleSearch('');
    setIsAddCoupleModalOpen(true);
  };

  const handleAddCoupleToSession = async (coupleId) => {
    const maxStartNumber = enrollments.reduce((max, e) => Math.max(max, e.start_number), 0);
    const newStartNumber = maxStartNumber + 1;
    try {
      await enrollCoupleByTrainer(parseInt(sessionId), coupleId, newStartNumber);
      toast.success(`Paar mit Startnummer ${newStartNumber} hinzugefügt!`);
      const enrollmentsData = await getEnrollmentsForSession(sessionId);
      setEnrollments(enrollmentsData);
      setIsAddCoupleModalOpen(false);
    } catch (err) {
      toast.error(`Fehler beim Hinzufügen: ${err.message}`);
    }
  };
  
  const openRemoveConfirmModal = (coupleId) => {
    const enrollment = enrollments.find(e => e.couple_id === coupleId);
    if (enrollment) {
      const couple = allCouples.find(c => c.id === coupleId);
      const coupleName = couple
        ? `${couple.mrs_first_name} & ${couple.mr_first_name}`
        : `Paar #${coupleId}`;
      setEnrollmentToRemove({ ...enrollment, coupleName });
      setIsRemoveConfirmModalOpen(true);
    }
  };
  
  const closeRemoveConfirmModal = () => {
    setIsRemoveConfirmModalOpen(false);
    setEnrollmentToRemove(null);
  };

  const handleRemoveConfirm = async () => {
    if (!enrollmentToRemove) return;
    try {
      await unenrollCouple(enrollmentToRemove.id);
      toast.success(`Paar wurde aus der Session entfernt.`);
      const enrollmentsData = await getEnrollmentsForSession(sessionId);
      setEnrollments(enrollmentsData);
    } catch (err) {
      toast.error(`Fehler beim Entfernen: ${err.message}`);
    } finally {
      closeRemoveConfirmModal();
    }
  };

  const handleRate = async (coupleId, category, points) => {
    const round = currentRound;
    const cellKey = `${coupleId}_${category}_${round}`;
    const parsedSessionId = parseInt(sessionId, 10);
    const matchesCell = (r) => r.couple_id === coupleId && r.category === category && r.round === round;

    // Wenn für genau diese Zelle noch ein Request läuft, neuen Wunschwert merken (auch null = löschen)
    if (inFlightCellsRef.current.has(cellKey)) {
      queuedPointsRef.current.set(cellKey, points);
      setRatings(prev => {
        if (points === null) {
          return prev.filter(r => !matchesCell(r));
        }
        const exists = prev.some(matchesCell);
        if (exists) {
          return prev.map(r => (matchesCell(r) ? { ...r, points } : r));
        }
        return [
          ...prev,
          {
            id: -Date.now() - Math.floor(Math.random() * 1000),
            session_id: parsedSessionId,
            couple_id: coupleId,
            round,
            category,
            points,
            created_at: new Date().toISOString(),
          },
        ];
      });
      return;
    }

    inFlightCellsRef.current.add(cellKey);
    const existingRating = ratingsRef.current.find(matchesCell) || null;
    const tempId = !existingRating && points !== null ? -Date.now() - Math.floor(Math.random() * 1000) : null;

    // Optimistisches Update nur für diese Zelle
    if (points === null) {
      if (!existingRating) {
        inFlightCellsRef.current.delete(cellKey);
        return;
      }
      setRatings(prev => prev.filter(r => !matchesCell(r)));
    } else if (existingRating) {
      setRatings(prev => prev.map(r => (matchesCell(r) ? { ...r, points } : r)));
    } else {
      const tempRating = {
        id: tempId,
        session_id: parsedSessionId,
        couple_id: coupleId,
        round,
        category,
        points,
        created_at: new Date().toISOString(),
      };
      setRatings(prev => [...prev, tempRating]);
    }

    const syncCellInState = (serverRating) => {
      setRatings(prev => {
        const withoutCell = prev.filter(r => !matchesCell(r));
        return serverRating ? [...withoutCell, serverRating] : withoutCell;
      });
    };

    try {
      let currentServerRating = null;

      if (points === null) {
        if (existingRating && existingRating.id > 0) {
          await deleteRating(existingRating.id);
        }
        currentServerRating = null;
      } else if (existingRating && existingRating.id > 0) {
        currentServerRating = await updateRating(existingRating.id, points);
      } else {
        currentServerRating = await createRating({
          session_id: parsedSessionId,
          couple_id: coupleId,
          round,
          category,
          points,
        });
      }

      // Falls während des Requests erneut geklickt wurde, letzten Wunschwert nachziehen
      while (queuedPointsRef.current.has(cellKey)) {
        const nextPoints = queuedPointsRef.current.get(cellKey);
        queuedPointsRef.current.delete(cellKey);

        if (nextPoints === null) {
          if (currentServerRating && currentServerRating.id > 0) {
            await deleteRating(currentServerRating.id);
            currentServerRating = null;
          }
        } else if (currentServerRating && currentServerRating.id > 0) {
          if (Number(currentServerRating.points) !== nextPoints) {
            currentServerRating = await updateRating(currentServerRating.id, nextPoints);
          }
        } else {
          currentServerRating = await createRating({
            session_id: parsedSessionId,
            couple_id: coupleId,
            round,
            category,
            points: nextPoints,
          });
        }
      }

      syncCellInState(currentServerRating);
    } catch (err) {
      queuedPointsRef.current.delete(cellKey);
      toast.error(`Fehler beim Speichern: ${err.message}`);
      // Rollback nur für diese Zelle
      syncCellInState(existingRating);
    } finally {
      inFlightCellsRef.current.delete(cellKey);
    }
  };

  // Handler zum Umschalten der Kriterien für die AKTUELLE RUNDE
  const handleCriteriaToggle = (criterionKey) => {
    setRoundCriteria(prev => {
      const criteriaForCurrentRound = prev[currentRound] || ALL_CRITERIA_KEYS;
      let newCriteria;

      if (criteriaForCurrentRound.includes(criterionKey)) {
        if (criteriaForCurrentRound.length > 1) {
          newCriteria = criteriaForCurrentRound.filter(key => key !== criterionKey);
        } else {
          toast.error('Es muss mindestens ein Kriterium ausgewählt sein.');
          return prev;
        }
      } else {
        newCriteria = [...criteriaForCurrentRound, criterionKey];
      }
      return { ...prev, [currentRound]: newCriteria };
    });
  };

  const handlePreviousRound = () => {
    setCurrentRound(prevRound => Math.max(1, prevRound - 1));
  };

  if (loading) { return <div className="flex justify-center items-center h-64"><ClipLoader color={"#4f46e5"} loading={loading} size={44} /></div>; }
  if (!session) return null;

  const enrolledCouplesDetails = enrollments.map(enrollment => {
    const coupleDetails = allCouples.find(c => c.id === enrollment.couple_id);
    return coupleDetails ? { ...coupleDetails, start_number: enrollment.start_number } : null;
  }).filter(Boolean).sort((a, b) => a.start_number - b.start_number);
  
  const availableCouples = allCouples.filter(c => !enrollments.some(e => e.couple_id === c.id));
  const filteredAvailableCouples = availableCouples.filter(c => {
    const q = coupleSearch.trim().toLowerCase();
    if (!q) return true;
    return `${c.mrs_first_name} ${c.mr_first_name} ${c.start_group} ${c.start_class} ${c.dance_style}`.toLowerCase().includes(q);
  });
  const ratingsForCurrentRound = ratings.filter(r => r.round === currentRound);
  const maxRound = Math.max(currentRound, ...ratings.map(r => r.round), 1);
  const roundNumbers = Array.from({ length: maxRound }, (_, i) => i + 1);

  const activeCriteriaForCurrentRound = roundCriteria[currentRound] || ALL_CRITERIA_KEYS;
  const activeCriteriaObjects = ALL_CRITERIA.filter(c => activeCriteriaForCurrentRound.includes(c.key));

  const missingByCouple = enrolledCouplesDetails
    .map(couple => {
      const missingCriteria = activeCriteriaObjects.filter(
        criterion => !ratingsForCurrentRound.some(
          r => r.couple_id === couple.id && r.category === criterion.key
        )
      );
      return { couple, missingCriteria };
    })
    .filter(entry => entry.missingCriteria.length > 0);

  const totalExpectedCells = enrolledCouplesDetails.length * activeCriteriaObjects.length;
  const missingCellsCount = missingByCouple.reduce((sum, entry) => sum + entry.missingCriteria.length, 0);
  const ratedCellsCount = totalExpectedCells - missingCellsCount;

  const executeTransition = (action) => {
    if (action === 'next_round') {
      setCurrentRound(prevRound => prevRound + 1);
    } else if (action === 'finish') {
      setIsFinished(true);
    }
  };

  const requestTransition = (action) => {
    if (missingCellsCount > 0) {
      setPendingAction(action);
      return;
    }
    executeTransition(action);
  };

  const handleConfirmSkipMissing = () => {
    const action = pendingAction;
    setPendingAction(null);
    executeTransition(action);
  };

  const handleNextRound = () => requestTransition('next_round');
  const handleFinishTraining = () => requestTransition('finish');

  return (
    <>
      <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 pb-4 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{session.title}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">Datum: {new Date(session.session_date).toLocaleDateString('de-DE')}</p>
          </div>
          {!isFinished && (
            <button
              type="button"
              onClick={openAddCoupleModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
            >
              + Paar zur Session hinzufügen
            </button>
          )}
        </div>

        {!isFinished ? (
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 my-5">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Bewertungstabelle</h2>
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Runden">
                  {roundNumbers.map((roundNum) => {
                    const isActive = roundNum === currentRound;
                    const hasRatings = ratings.some(r => r.round === roundNum);
                    return (
                      <button
                        key={roundNum}
                        type="button"
                        onClick={() => setCurrentRound(roundNum)}
                        className={`px-3 py-1 text-xs font-semibold rounded-full transition-colors inline-flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                        }`}
                      >
                        <span>R{roundNum}</span>
                        {hasRatings && (
                          <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-300' : 'bg-emerald-500'}`} />
                        )}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={handleNextRound}
                    title="Neue Runde starten"
                    className="px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-50 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-700/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 inline-flex items-center gap-1 transition-colors"
                  >
                    <FaPlus size={9} />
                    <span>R{maxRound + 1}</span>
                  </button>
                </div>
              </div>
              {enrolledCouplesDetails.length > 0 && (
                <span
                  className={`text-xs font-semibold px-3 py-1 rounded-full border tabular-nums ${
                    missingCellsCount === 0
                      ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                  }`}
                >
                  Bewertet: {ratedCellsCount} / {totalExpectedCells}
                </span>
              )}
            </div>
            <div className="mb-5 p-4 bg-gray-50 dark:bg-gray-900/40 border border-gray-200/80 dark:border-gray-700 rounded-xl">
              <label className="block text-gray-700 dark:text-gray-300 text-xs font-semibold uppercase tracking-wide mb-2.5">
                Wertungskriterien für Runde {currentRound}
              </label>
              <div className="flex flex-wrap gap-2">
                {ALL_CRITERIA.map(criterion => (
                  <button
                    type="button"
                    key={criterion.key}
                    onClick={() => handleCriteriaToggle(criterion.key)}
                    className={`px-3 py-1.5 text-xs rounded-full transition-colors ${
                      activeCriteriaForCurrentRound.includes(criterion.key)
                        ? 'bg-indigo-600 text-white font-semibold shadow-sm'
                        : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {criterion.abbr}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                Tipp: <strong>1× Tippen</strong> = volle Punktzahl (1–3) · <strong>2× Tippen</strong> = −0,5 Punkte · <strong>3× Tippen</strong> = Wertung entfernen
              </p>
            </div>
            {enrolledCouplesDetails.length > 0 ? (
              <RatingTable 
                enrolledCouples={enrolledCouplesDetails}
                existingRatings={ratingsForCurrentRound}
                onRate={handleRate}
                onRemoveCouple={openRemoveConfirmModal}
                round={currentRound}
                isTransposedView={isTransposedView}
                activeCriteria={activeCriteriaForCurrentRound}
              />
            ) : <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">Noch keine Paare für diese Session angemeldet.</p>}
          </div>
        ) : (
          <ResultsDisplay
            ratings={ratings}
            enrolledCouples={enrolledCouplesDetails}
            session={session}
            onBackToRating={() => setIsFinished(false)}
          />
        )}
        
        {!isFinished && enrolledCouplesDetails.length > 0 && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={() => setIsTransposedView(!isTransposedView)}
              className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-colors"
              title="Ansicht wechseln"
            >
              <FaExchangeAlt />
              {isTransposedView ? 'Standardansicht' : 'Kompaktansicht'}
            </button>
            <div className="flex flex-wrap justify-end gap-2 sm:gap-3">
              <button
                type="button"
                onClick={handlePreviousRound}
                disabled={currentRound <= 1}
                className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-40 disabled:cursor-not-allowed text-gray-800 dark:text-gray-100 text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center gap-2 transition-colors"
              >
                <FaChevronLeft size={12} />
                Vorherige Runde
              </button>
              <button
                type="button"
                onClick={handleNextRound}
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
              >
                Nächste Runde
                <FaChevronRight size={12} />
              </button>
              <button
                type="button"
                onClick={handleFinishTraining}
                className="bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
              >
                Training beenden
              </button>
            </div>
          </div>
        )}
      </div>

      <Modal isOpen={isAddCoupleModalOpen} onClose={() => setIsAddCoupleModalOpen(false)} title="Paar zur Session hinzufügen">
        <div className="space-y-3">
          {availableCouples.length > 0 && (
            <div className="relative">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
              <input
                type="text"
                value={coupleSearch}
                onChange={(e) => setCoupleSearch(e.target.value)}
                placeholder="Paar suchen (Name, Gruppe, Stil)..."
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          )}
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
            Verfügbare Paare ({filteredAvailableCouples.length})
          </h3>
          {filteredAvailableCouples.length > 0 ? (
            <ul className="max-h-72 overflow-y-auto divide-y divide-gray-200 dark:divide-gray-700">
              {filteredAvailableCouples.map(couple => (
                <li key={couple.id}>
                  <button
                    type="button"
                    onClick={() => handleAddCoupleToSession(couple.id)}
                    className="w-full text-left px-3 py-2.5 text-sm font-medium text-gray-800 dark:text-gray-200 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-700 dark:hover:text-indigo-300 rounded-lg transition-colors flex items-center justify-between gap-2"
                  >
                    <span>{couple.mrs_first_name} & {couple.mr_first_name}</span>
                    <span className="text-xs font-normal text-gray-500 dark:text-gray-400">
                      {couple.start_group} {couple.start_class} · {couple.dance_style}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-3 text-center">
              {availableCouples.length === 0
                ? 'Alle Paare sind bereits für diese Session angemeldet.'
                : 'Kein Paar passt zu deiner Suche.'}
            </p>
          )}
        </div>
      </Modal>

      <Modal isOpen={isRemoveConfirmModalOpen} onClose={closeRemoveConfirmModal} title="Paar entfernen">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-300">Möchtest du das Paar <span className="font-bold text-gray-900 dark:text-white">{enrollmentToRemove?.coupleName}</span> wirklich aus der Session entfernen? Alle Bewertungen für dieses Paar in dieser Session werden ebenfalls gelöscht.</p>
          <div className="flex justify-end mt-6 gap-3">
            <button onClick={closeRemoveConfirmModal} className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Abbrechen</button>
            <button onClick={handleRemoveConfirm} className="px-4 py-2 text-sm font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm">Entfernen</button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={!!pendingAction}
        onClose={() => setPendingAction(null)}
        title={`Offene Bewertungen in Runde ${currentRound}`}
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3.5 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-sm">
            <FaExclamationTriangle className="mt-0.5 flex-shrink-0" />
            <div>
              {ratedCellsCount === 0 ? (
                <p>
                  In <strong>Runde {currentRound}</strong> wurden noch keine Bewertungen eingetragen.
                </p>
              ) : (
                <p>
                  In <strong>Runde {currentRound}</strong> sind noch{' '}
                  <strong>{missingCellsCount}</strong> aktive Wertungsfelder offen. Falls du diese
                  absichtlich weggelassen hast, kannst du einfach fortfahren.
                </p>
              )}
            </div>
          </div>

          {ratedCellsCount > 0 && (
            <ul className="max-h-56 overflow-y-auto divide-y divide-gray-200 dark:divide-gray-700 text-sm">
              {missingByCouple.map(({ couple, missingCriteria }) => (
                <li key={couple.id} className="py-2">
                  <span className="font-semibold text-gray-800 dark:text-gray-100">
                    Nr. {couple.start_number} ({couple.mrs_first_name} &amp; {couple.mr_first_name}):
                  </span>{' '}
                  <span className="text-gray-600 dark:text-gray-400">
                    {missingCriteria.map(c => c.abbr).join(', ')}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPendingAction(null)}
              className="px-4 py-2 text-sm bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 font-medium"
            >
              Zurück zur Bewertung
            </button>
            <button
              type="button"
              onClick={handleConfirmSkipMissing}
              className={`px-4 py-2 text-sm text-white rounded-lg font-semibold shadow-sm ${
                pendingAction === 'finish'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-indigo-600 hover:bg-indigo-700'
              }`}
            >
              {pendingAction === 'finish' ? 'Trotzdem beenden' : 'Trotzdem nächste Runde'}
            </button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default SessionDetailPage;