// /DaSpCoRate/frontend/src/pages/AdminTrainerManagementPage.jsx

import React, { useState, useEffect } from 'react';
import { getTrainers, createTrainer, updateTrainer, deleteTrainer } from '../api/client';
import { toast } from 'react-hot-toast';
import { FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import { ClipLoader } from 'react-spinners';
import Modal from '../components/Modal'; // Annahme: Sie haben eine Modal-Komponente

const INITIAL_FORM_STATE = {
  first_name: '',
  last_name: '',
  email: '',
  phone_number: '',
  password: '',
};

function AdminTrainerManagementPage() {
    const [trainers, setTrainers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTrainer, setEditingTrainer] = useState(null); // null = neu erstellen, sonst Objekt zum Bearbeiten
    const [formData, setFormData] = useState(INITIAL_FORM_STATE);

    useEffect(() => {
        let active = true;
        getTrainers()
            .then((data) => {
                if (active) setTrainers(data);
            })
            .catch((error) => {
                toast.error(error.message);
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const handleOpenModal = (trainer = null) => {
        setEditingTrainer(trainer);
        if (trainer) {
            setFormData({
                first_name: trainer.first_name,
                last_name: trainer.last_name,
                email: trainer.email,
                phone_number: trainer.phone_number || '',
                password: '', // Passwortfeld beim Bearbeiten immer leer lassen
            });
        } else {
            setFormData(INITIAL_FORM_STATE);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTrainer(null);
        setFormData(INITIAL_FORM_STATE);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const toastId = toast.loading('Speichere Trainer...');
        try {
            if (editingTrainer) {
                // Update Logik
                const updatedData = { ...formData };
                if (!updatedData.password) {
                    delete updatedData.password; // Kein leeres Passwort senden
                }
                const updatedTrainer = await updateTrainer(editingTrainer.id, updatedData);
                setTrainers(trainers.map(t => t.id === editingTrainer.id ? updatedTrainer : t));
                toast.success('Trainer erfolgreich aktualisiert', { id: toastId });
            } else {
                // Create Logik
                const newTrainer = await createTrainer(formData);
                setTrainers([...trainers, newTrainer]);
                toast.success('Trainer erfolgreich erstellt', { id: toastId });
            }
            handleCloseModal();
        } catch (error) {
            toast.error(error.message, { id: toastId });
        }
    };

    const handleDelete = async (trainerId) => {
        if (window.confirm("Sind Sie sicher, dass Sie diesen Trainer dauerhaft löschen möchten?")) {
            const toastId = toast.loading('Lösche Trainer...');
            try {
                await deleteTrainer(trainerId);
                setTrainers(trainers.filter(t => t.id !== trainerId));
                toast.success("Trainer erfolgreich gelöscht", { id: toastId });
            } catch (error) {
                toast.error(error.message, { id: toastId });
            }
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center h-64"><ClipLoader color={"#4f46e5"} size={44} /></div>;
    }

    const inputClass = "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500";

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Trainer verwalten</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Alle registrierten Trainer-Accounts im Überblick.</p>
                </div>
                <button onClick={() => handleOpenModal()} className="bg-indigo-600 text-white text-sm font-semibold px-4 py-2.5 rounded-lg hover:bg-indigo-700 flex items-center justify-center gap-2 shadow-sm transition-colors">
                    <FaPlus size={12} /> Trainer anlegen
                </button>
            </div>

            <div className="bg-white dark:bg-gray-800 shadow-sm border border-gray-200/80 dark:border-gray-700/80 rounded-xl overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700/60">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">ID</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">E-Mail</th>
                            <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-300 uppercase tracking-wider">Aktionen</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {trainers.map((trainer) => (
                            <tr key={trainer.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/40 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500 dark:text-gray-400">{trainer.id}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{trainer.first_name} {trainer.last_name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">{trainer.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleOpenModal(trainer)} className="text-indigo-600 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4 transition-colors" aria-label="Trainer bearbeiten"><FaEdit size={16} /></button>
                                    <button onClick={() => handleDelete(trainer.id)} className="text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-300 transition-colors" aria-label="Trainer löschen"><FaTrash size={16} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {trainers.length === 0 && <p className="text-center py-8 text-gray-500 dark:text-gray-400">Keine Trainer gefunden.</p>}
            </div>

            <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingTrainer ? "Trainer bearbeiten" : "Neuen Trainer anlegen"}>
                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <input name="first_name" value={formData.first_name} onChange={handleChange} placeholder="Vorname" required className={inputClass} />
                        <input name="last_name" value={formData.last_name} onChange={handleChange} placeholder="Nachname" required className={inputClass} />
                    </div>
                    <input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="E-Mail" required className={inputClass} />
                    <input name="phone_number" value={formData.phone_number} onChange={handleChange} placeholder="Telefonnummer (optional)" className={inputClass} />
                    <input name="password" type="password" value={formData.password} onChange={handleChange} placeholder={editingTrainer ? "Neues Passwort (leer lassen für keine Änderung)" : "Passwort"} required={!editingTrainer} className={inputClass} />
                    <div className="flex justify-end gap-3 pt-2">
                        <button type="button" onClick={handleCloseModal} className="px-4 py-2 text-sm font-medium rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">Abbrechen</button>
                        <button type="submit" className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm transition-colors">Speichern</button>
                    </div>
                </form>
            </Modal>
        </div>
    );
}

export default AdminTrainerManagementPage;