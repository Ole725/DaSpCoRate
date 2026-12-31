import React, { useState, useEffect, useMemo } from 'react';
import { getCouples, createCouple, updateCouple, deleteCouple } from '../api/client';
import toast from 'react-hot-toast';
import { FaPlus, FaEye, FaEyeSlash, FaSearch } from 'react-icons/fa';
import { ClipLoader } from 'react-spinners';
import Modal from '../components/Modal';
import ReusableTableRow from '../components/CoupleTableRow';
import { START_GROUPS, START_CLASSES, DANCE_STYLES } from '../lib/criteria';

const INITIAL_FORM_STATE = {
  mr_first_name: '', mrs_first_name: '', email: '', phone_number: '',
  start_group: 'Hgr', start_class: 'D', dance_style: 'Std', password: '',
};

// Finale Spalten-Konfiguration für die Tabelle
const tableHeaders = [
  { key: 'name', label: 'Name', render: (item) => `${item.mrs_first_name} & ${item.mr_first_name}` },
  {
    key: 'category',
    label: 'Klasse',
    render: (item) => (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-700/60">
        {item.start_group} {item.start_class} · {item.dance_style}
      </span>
    ),
    headerClassName: 'hidden sm:table-cell',
    className: 'hidden sm:table-cell',
  },
  { key: 'email', label: 'E-Mail', render: (item) => item.email, headerClassName: 'hidden lg:table-cell', className: 'hidden lg:table-cell text-gray-600 dark:text-gray-300' },
  { key: 'id', label: 'ID', render: (item) => item.id, className: 'font-medium text-gray-500 dark:text-gray-400' },
];


function CoupleManagementPage() {
    // --- STATE-MANAGEMENT ---
    const [couples, setCouples] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [newCoupleData, setNewCoupleData] = useState(INITIAL_FORM_STATE);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingCoupleData, setEditingCoupleData] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [coupleToDelete, setCoupleToDelete] = useState(null);
    const [isListVisible, setIsListVisible] = useState(true);
    const [expandedRowId, setExpandedRowId] = useState(null);
    const [isActionLoading, setIsActionLoading] = useState(false);

    // NEU: States für Passwort-Sichtbarkeit & Suche/Filter
    const [showCreatePassword, setShowCreatePassword] = useState(false);
    const [showEditPassword, setShowEditPassword] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [styleFilter, setStyleFilter] = useState('');
    const [classFilter, setClassFilter] = useState('');

    const filteredCouples = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return couples.filter((c) => {
            if (styleFilter && c.dance_style !== styleFilter) return false;
            if (classFilter && c.start_class !== classFilter) return false;
            if (!q) return true;
            const haystack = `${c.mrs_first_name} ${c.mr_first_name} ${c.email} ${c.start_group} ${c.start_class} ${c.dance_style} ${c.phone_number || ''}`.toLowerCase();
            return haystack.includes(q);
        });
    }, [couples, searchQuery, styleFilter, classFilter]);

    // --- DATENABRUF ---
    const fetchCouples = async () => {
        try {
            setLoading(true);
            const data = await getCouples();
            setCouples(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        let active = true;
        getCouples()
            .then((data) => {
                if (active) setCouples(data);
            })
            .catch((err) => {
                if (active) setError(err.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);
    
    // --- HANDLER-FUNKTIONEN ---
    const handleToggleRow = (coupleId) => {
        setExpandedRowId(currentId => (currentId === coupleId ? null : coupleId));
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewCoupleData((prevData) => ({ ...prevData, [name]: value }));
    };

    const handleEditInputChange = (e) => {
        const { name, value } = e.target;
        setEditingCoupleData(prevData => ({ ...prevData, [name]: value }));
    };

    const handleAddCoupleSubmit = async (e) => {
        e.preventDefault();
        setIsActionLoading(true);
        try {
            await createCouple(newCoupleData);
            setIsModalOpen(false);
            toast.success('Paar erfolgreich hinzugefügt!');
            setNewCoupleData(INITIAL_FORM_STATE);
            setShowCreatePassword(false); // Reset Visibility
            await fetchCouples();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleUpdateCoupleSubmit = async (e) => {
        e.preventDefault();
        if (!editingCoupleData) return;
        setIsActionLoading(true);
        const { id, ...dataToUpdate } = editingCoupleData;
        if (!dataToUpdate.password || dataToUpdate.password.trim() === '') {
        delete dataToUpdate.password;
        }
        try {
            await updateCouple(id, dataToUpdate);
            toast.success('Paardaten erfolgreich aktualisiert!');
            setIsEditModalOpen(false);
            setExpandedRowId(null);
            setShowEditPassword(false); // Reset Visibility
            await fetchCouples();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsActionLoading(false);
        }
    };

    const handleDeleteConfirm = async () => {
        if (!coupleToDelete) return;
        setIsActionLoading(true);
        try {
            await deleteCouple(coupleToDelete.id);
            toast.success('Paar wurde gelöscht.');
            setExpandedRowId(null);
            await fetchCouples();
        } catch (err) {
            toast.error(err.message);
        } finally {
            setIsActionLoading(false);
            setIsDeleteModalOpen(false);
        }
    };

    // Modal-Öffnen/Schließen-Funktionen
    const openEditModal = (couple) => {
        setEditingCoupleData({
            id: couple.id,
            mr_first_name: couple.mr_first_name || '',
            mrs_first_name: couple.mrs_first_name || '',
            email: couple.email || '',
            phone_number: couple.phone_number || '',
            start_group: couple.start_group || 'Hgr',
            start_class: couple.start_class || 'D',
            dance_style: couple.dance_style || 'Std',
            password: '',
        });
        setIsEditModalOpen(true);
        setShowEditPassword(false);
    };
    const closeEditModal = () => { setIsEditModalOpen(false); setEditingCoupleData(null); };
    const openDeleteModal = (couple) => { setCoupleToDelete(couple); setIsDeleteModalOpen(true); };
    const closeDeleteModal = () => { setIsDeleteModalOpen(false); setCoupleToDelete(null); };

    // --- RENDER-LOGIK ---
    if (loading) {
        return <div className="flex justify-center items-center h-64"><ClipLoader color="#4f46e5" size={44} /></div>;
    }
    if (error) {
        return <p className="text-rose-600 dark:text-rose-400 text-center">Fehler beim Laden der Paare: {error}</p>;
    }

    const commonInputClasses = "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

    return (
        <>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Paar-Verwaltung</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{couples.length} registrierte Paare</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsListVisible(p => !p)}
                            className="p-2.5 rounded-lg text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                            aria-label="Liste ein-/ausblenden"
                            title={isListVisible ? 'Liste ausblenden' : 'Liste einblenden'}
                        >
                            {isListVisible ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
                        </button>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-4 rounded-lg flex items-center gap-2 shadow-sm transition-colors"
                        >
                            <FaPlus size={12} />
                            <span>Paar hinzufügen</span>
                        </button>
                    </div>
                </div>
                
                {isListVisible && (
                    <div className="space-y-4">
                        <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80 flex flex-col sm:flex-row gap-3">
                            <div className="relative flex-1">
                                <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Paare suchen (Name, Gruppe, E-Mail)..."
                                    className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 pl-9 pr-3.5 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="flex gap-2">
                                <select
                                    value={classFilter}
                                    onChange={(e) => setClassFilter(e.target.value)}
                                    aria-label="Nach Klasse filtern"
                                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Alle Klassen</option>
                                    {START_CLASSES.map(opt => <option key={opt.value} value={opt.value}>Klasse {opt.label}</option>)}
                                </select>
                                <select
                                    value={styleFilter}
                                    onChange={(e) => setStyleFilter(e.target.value)}
                                    aria-label="Nach Stil filtern"
                                    className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="">Alle Stile</option>
                                    {DANCE_STYLES.map(opt => <option key={opt.value} value={opt.value}>{opt.value}</option>)}
                                </select>
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200/80 dark:border-gray-700/80 rounded-xl overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700/60">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aktion</th>
                                        {tableHeaders.map((header) => (
                                            <th key={header.key} className={`px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider ${header.headerClassName || ''}`}>
                                                {header.label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {filteredCouples.map((couple) => (
                                        <ReusableTableRow
                                            key={couple.id}
                                            item={couple}
                                            headers={tableHeaders}
                                            isExpanded={expandedRowId === couple.id}
                                            onToggle={handleToggleRow}
                                            onEdit={openEditModal}
                                            onDelete={openDeleteModal}
                                            isActionLoading={isActionLoading && expandedRowId === couple.id}
                                        />
                                    ))}
                                </tbody>
                            </table>
                            {filteredCouples.length === 0 && !loading && (
                                <p className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                                    {couples.length === 0 ? 'Keine Paare gefunden.' : 'Keine Paare passen zu deiner Suche.'}
                                </p>
                            )}
                        </div>
                    </div>
                )}
            </div>
            
            {/* --- CREATE MODAL --- */}
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Neues Paar hinzufügen">
                <form onSubmit={handleAddCoupleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="mrs_first_name" placeholder="Vorname Dame" onChange={handleInputChange} value={newCoupleData.mrs_first_name} className={commonInputClasses} required />
                        <input type="text" name="mr_first_name" placeholder="Vorname Herr" onChange={handleInputChange} value={newCoupleData.mr_first_name} className={commonInputClasses} required />
                        <input type="email" name="email" placeholder="E-Mail" onChange={handleInputChange} value={newCoupleData.email} className={commonInputClasses} required />
                        <input type="tel" name="phone_number" placeholder="Telefonnummer" onChange={handleInputChange} value={newCoupleData.phone_number} className={commonInputClasses} />
                        
                        <select name="start_group" value={newCoupleData.start_group} onChange={handleInputChange} className={commonInputClasses}>
                            {START_GROUPS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        
                        <select name="start_class" value={newCoupleData.start_class} onChange={handleInputChange} className={commonInputClasses}>
                            {START_CLASSES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        
                        <select name="dance_style" value={newCoupleData.dance_style} onChange={handleInputChange} className={`${commonInputClasses} md:col-span-2`}>
                            {DANCE_STYLES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>

                        {/* PASSWORT FELD MIT AUGE */}
                        <div className="relative md:col-span-2">
                             <input 
                                type={showCreatePassword ? "text" : "password"} 
                                name="password" 
                                placeholder="Initiales Passwort" 
                                onChange={handleInputChange} 
                                value={newCoupleData.password} 
                                className={`${commonInputClasses} pr-10`}
                                required 
                            />
                            <button
                                type="button"
                                onClick={() => setShowCreatePassword(!showCreatePassword)}
                                className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                            >
                                {showCreatePassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                            Abbrechen
                        </button>
                        <button type="submit" disabled={isActionLoading} className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center shadow-sm transition-colors">
                            {isActionLoading ? <ClipLoader size={18} color="#fff" /> : 'Hinzufügen'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* --- EDIT MODAL --- */}
            {editingCoupleData && (
                <Modal isOpen={isEditModalOpen} onClose={closeEditModal} title="Paardaten bearbeiten">
                    <form onSubmit={handleUpdateCoupleSubmit} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" name="mrs_first_name" placeholder="Vorname Dame" onChange={handleEditInputChange} value={editingCoupleData.mrs_first_name} className={commonInputClasses} required />
                            <input type="text" name="mr_first_name" placeholder="Vorname Herr" onChange={handleEditInputChange} value={editingCoupleData.mr_first_name} className={commonInputClasses} required />
                            <input type="email" name="email" placeholder="E-Mail" onChange={handleEditInputChange} value={editingCoupleData.email} className={commonInputClasses} required />
                            <input type="tel" name="phone_number" placeholder="Telefonnummer" onChange={handleEditInputChange} value={editingCoupleData.phone_number} className={commonInputClasses} />

                            <select name="start_group" value={editingCoupleData.start_group} onChange={handleEditInputChange} className={commonInputClasses}>
                                {START_GROUPS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>

                            <select name="start_class" value={editingCoupleData.start_class} onChange={handleEditInputChange} className={commonInputClasses}>
                                {START_CLASSES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>

                            <select name="dance_style" value={editingCoupleData.dance_style} onChange={handleEditInputChange} className={`${commonInputClasses} md:col-span-2`}>
                                {DANCE_STYLES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>

                            {/* PASSWORT FELD MIT AUGE (Optional) */}
                            <div className="relative md:col-span-2">
                                <input 
                                    type={showEditPassword ? "text" : "password"} 
                                    name="password" 
                                    placeholder="Neues Passwort (optional)" 
                                    value={editingCoupleData.password}
                                    onChange={handleEditInputChange} 
                                    className={`${commonInputClasses} pr-10`}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowEditPassword(!showEditPassword)}
                                    className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                                >
                                    {showEditPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-2">
                            <button type="button" onClick={closeEditModal} className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                                Abbrechen
                            </button>
                            <button type="submit" disabled={isActionLoading} className="px-4 py-2 text-sm font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 flex items-center shadow-sm transition-colors">
                                {isActionLoading ? <ClipLoader size={18} color="#fff" /> : 'Speichern'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}

            <Modal isOpen={isDeleteModalOpen} onClose={closeDeleteModal} title="Löschen bestätigen">
                <div>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Möchtest du das Paar <span className="font-bold text-gray-900 dark:text-white">{coupleToDelete?.mrs_first_name} & {coupleToDelete?.mr_first_name}</span> wirklich endgültig löschen?</p>
                    <div className="flex justify-end mt-6 gap-3">
                        <button onClick={closeDeleteModal} className="px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Abbrechen</button>
                        <button onClick={handleDeleteConfirm} className="px-4 py-2 text-sm font-semibold bg-rose-600 text-white rounded-lg hover:bg-rose-700 shadow-sm">Löschen</button>
                    </div>
                </div>
            </Modal>
        </>
    );
}

export default CoupleManagementPage;