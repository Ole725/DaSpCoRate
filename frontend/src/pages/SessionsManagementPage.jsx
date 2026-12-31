// /DaSpCoRate/frontend/src/pages/SessionsManagementPage.jsx (FINALE KORRIGIERTE VERSION)

import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getSessions, createSession, updateSession, deleteSession } from '../api/client';
import Modal from '../components/Modal';
import { ClipLoader } from 'react-spinners';
import { FaPlus, FaPlay, FaTrash, FaEdit, FaVideo } from 'react-icons/fa';

const SessionFormFields = ({ data, onChange }) => {
  const fieldClass =
    "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-gray-700 dark:text-gray-300 text-sm font-medium mb-1.5" htmlFor="title">Titel des Trainings</label>
        <input id="title" name="title" value={data.title} onChange={onChange} required className={fieldClass} />
      </div>
      <div>
        <label className="block text-gray-700 dark:text-gray-300 text-sm font-medium mb-1.5" htmlFor="session_date">Datum</label>
        <input id="session_date" name="session_date" type="date" value={data.session_date} onChange={onChange} required className={fieldClass} />
      </div>
      <div>
        <label className="block text-gray-700 dark:text-gray-300 text-sm font-medium mb-1.5" htmlFor="video_url">Video-Link (optional)</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <FaVideo className="text-gray-400" size={14} />
          </div>
          <input
            id="video_url"
            name="video_url"
            type="url"
            placeholder="https://drive.google.com/..."
            value={data.video_url}
            onChange={onChange}
            className={`${fieldClass} pl-10`}
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Hier kannst du einen Link zum aufgezeichneten Training einfügen.</p>
      </div>
    </div>
  );
};

const getLocalTodayISO = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const SessionTable = ({ sessionList, title, onEdit, onDelete }) => (
  <div className="space-y-3">
    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{title}</h2>
    {sessionList.length > 0 ? (
      <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200/80 dark:border-gray-700/80 rounded-xl overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700/60">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Titel</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Datum</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Erstellt am</th>
              <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aktionen</th>
            </tr>
          </thead>
          <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
            {sessionList.map((session) => (
              <tr key={session.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-gray-100">
                  <div className="flex items-center gap-2">
                    <span>{session.title}</span>
                    {session.video_url && <FaVideo className="text-indigo-500" title="Video vorhanden" />}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{new Date(session.session_date).toLocaleDateString('de-DE')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(session.created_at).toLocaleString('de-DE')}</td>
                <td className="px-6 py-4 whitespace-nowrap text-right">
                  <div className="flex justify-end items-center gap-2">
                    <NavLink
                      to={`/dashboard/sessions/${session.id}`}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <FaPlay size={10} /><span>Start</span>
                    </NavLink>
                    <button
                      onClick={() => onEdit(session)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <FaEdit size={11} /><span>Bearbeiten</span>
                    </button>
                    <button
                      onClick={() => onDelete(session)}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold py-1.5 px-3 rounded-lg inline-flex items-center gap-1.5 shadow-sm transition-colors"
                    >
                      <FaTrash size={11} /><span>Löschen</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="bg-white dark:bg-gray-800 border border-gray-200/80 dark:border-gray-700/80 rounded-xl p-6 text-sm text-gray-500 dark:text-gray-400">
        Kein Training in dieser Kategorie.
      </div>
    )}
  </div>
);

function SessionsManagementPage() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // --- STATE: ERSTELLEN ---
  const initialSessionData = {
    title: 'Competition Training',
    session_date: '',
    video_url: ''
  };
  const [newSessionData, setNewSessionData] = useState(initialSessionData);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- STATE: BEARBEITEN ---
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingSessionData, setEditingSessionData] = useState(null);

  // --- STATE: LÖSCHEN ---
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [sessionToDelete, setSessionToDelete] = useState(null);

  const fetchSessions = async () => {
    try {
      setLoading(true);
      const data = await getSessions();
      setSessions(data);
    } catch (err) {
      toast.error(`Fehler beim Laden der Trainings: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getSessions()
      .then((data) => {
        if (active) setSessions(data);
      })
      .catch((err) => {
        toast.error(`Fehler beim Laden der Trainings: ${err.message}`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // --- HANDLER: ERSTELLEN ---
  const openAddModal = () => {
    setNewSessionData(initialSessionData);
    setIsModalOpen(true);
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewSessionData((prevData) => ({ ...prevData, [name]: value }));
  };

  const handleAddSessionSubmit = async (e) => {
    e.preventDefault();
    try {
      await createSession({
        ...newSessionData,
        video_url: newSessionData.video_url?.trim() || null,
      });
      toast.success('Training erfolgreich hinzugefügt!');
      setIsModalOpen(false);
      fetchSessions();
    } catch (err) {
      toast.error(err.message);
    }
  };

  // --- HANDLER: BEARBEITEN ---
  const openEditModal = (session) => {
    // Wir kopieren die Daten, damit wir sie bearbeiten können
    setEditingSessionData({
        id: session.id,
        title: session.title,
        session_date: session.session_date, // Format yyyy-mm-dd
        video_url: session.video_url || ''
    });
    setIsEditModalOpen(true);
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditingSessionData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEditSessionSubmit = async (e) => {
    e.preventDefault();
    try {
        const { id, ...updateData } = editingSessionData;
        await updateSession(id, {
          ...updateData,
          video_url: updateData.video_url?.trim() || null,
        });
        toast.success('Training aktualisiert!');
        setIsEditModalOpen(false);
        fetchSessions();
    } catch (err) {
        toast.error(err.message);
    }
  };

  // --- HANDLER: LÖSCHEN ---
  const openDeleteModal = (session) => { setSessionToDelete(session); setIsDeleteModalOpen(true); };
  const closeDeleteModal = () => { setIsDeleteModalOpen(false); setSessionToDelete(null); };
  const handleDeleteConfirm = async () => {
    if (!sessionToDelete) return;
    try {
      await deleteSession(sessionToDelete.id);
      toast.success(`Session "${sessionToDelete.title}" wurde gelöscht.`);
      fetchSessions();
    } catch (err) {
      toast.error(`Fehler beim Löschen: ${err.message}`);
    } finally {
      closeDeleteModal();
    }
  };

  const todayISO = getLocalTodayISO();
  const upcomingSessions = sessions
    .filter(s => s.session_date >= todayISO)
    .sort((a, b) => a.session_date.localeCompare(b.session_date));
  const pastSessions = sessions
    .filter(s => s.session_date < todayISO)
    .sort((a, b) => b.session_date.localeCompare(a.session_date));

  if (loading) {
    return <div className="flex justify-center items-center h-64"><ClipLoader color={"#4f46e5"} size={44} /></div>;
  }

  return (
    <>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Trainings-Verwaltung</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Plane und starte deine Bewertungssessions.</p>
          </div>
          <button onClick={openAddModal} className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 shadow-sm transition-colors">
            <FaPlus size={12} /><span>Training hinzufügen</span>
          </button>
        </div>
        <SessionTable sessionList={upcomingSessions} title="Anstehende Trainings" onEdit={openEditModal} onDelete={openDeleteModal} />
        <SessionTable sessionList={pastSessions} title="Vergangene Trainings" onEdit={openEditModal} onDelete={openDeleteModal} />
      </div>

      {/* MODAL: ERSTELLEN */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Neues Training hinzufügen">
        <form onSubmit={handleAddSessionSubmit}>
          <SessionFormFields data={newSessionData} onChange={handleInputChange} />
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium py-2 px-4 rounded-lg transition-colors">Abbrechen</button>
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors">Speichern</button>
          </div>
        </form>
      </Modal>

      {/* MODAL: BEARBEITEN */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Training bearbeiten">
        {editingSessionData && (
          <form onSubmit={handleEditSessionSubmit}>
            <SessionFormFields data={editingSessionData} onChange={handleEditInputChange} />
            <div className="flex justify-end gap-3 mt-6">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 text-sm font-medium py-2 px-4 rounded-lg transition-colors">Abbrechen</button>
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2 px-4 rounded-lg shadow-sm transition-colors">Aktualisieren</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal isOpen={isDeleteModalOpen} onClose={closeDeleteModal} title="Training löschen">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-300">Möchtest du das Training <span className="font-bold text-gray-900 dark:text-white">„{sessionToDelete?.title}“</span> wirklich endgültig löschen?</p>
          <div className="flex justify-end mt-6 gap-3">
            <button onClick={closeDeleteModal} className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Abbrechen</button>
            <button onClick={handleDeleteConfirm} className="px-4 py-2 text-sm font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm">Löschen</button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default SessionsManagementPage;