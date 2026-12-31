// /DaSpCoRate/frontend/src/api/client.js

import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

const apiClient = axios.create({
  baseURL: baseURL,
});

export default apiClient;

// Fügt bei jeder Anfrage automatisch den Auth-Token hinzu.
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Bei abgelaufenem/ungültigem Token automatisch ausloggen (außer bei Login / Passwort-Prüfung)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const requestUrl = error.config?.url || '';
    const hasToken = !!localStorage.getItem('authToken');
    const isCredentialCheck =
      requestUrl.includes('/auth/token') || requestUrl.includes('/users/me/password');

    if (status === 401 && hasToken && !isCredentialCheck) {
      localStorage.removeItem('authToken');
      window.dispatchEvent(new Event('auth:unauthorized'));
    }
    return Promise.reject(error);
  }
);

// --- AUTH FUNKTIONEN ---
export const loginUser = async (email, password) => {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);
  try {
    const response = await apiClient.post('/auth/token', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Login fehlgeschlagen', { cause: error });
  }
};

export const getMe = async () => {
  try {
    const response = await apiClient.get('/users/me');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Profildaten', { cause: error });
  }
};

export const changeMyPassword = async (passwordData) => {
  try {
    await apiClient.put('/users/me/password', passwordData);
    return { message: 'Passwort erfolgreich geändert.' };
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Ändern des Passworts', { cause: error });
  }
};


// --- PAAR-FUNKTIONEN (COUPLES) ---

export const getCouples = async () => {
  try {
    const response = await apiClient.get('/couples/');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Paare', { cause: error });
  }
};

export const createCouple = async (coupleData) => {
  try {
    const response = await apiClient.post('/couples/', coupleData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Erstellen des Paares', { cause: error });
  }
};

// Holt alle Wertungen für eine spezifische Paar-ID
export const getRatingsByCoupleId = async (coupleId) => {
  try {
    const response = await apiClient.get(`/ratings/couple/${coupleId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Wertungen', { cause: error });
  }
};

// Holt die Detail-Informationen für eine spezifische Paar-ID
export const getCoupleById = async (coupleId) => {
  try {
    const response = await apiClient.get(`/couples/${coupleId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Paardaten', { cause: error });
  }
};

export const updateCouple = async (coupleId, coupleData) => {
  try {
    const response = await apiClient.put(`/couples/${coupleId}`, coupleData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Aktualisieren des Paares', { cause: error });
  }
};

export const deleteCouple = async (coupleId) => {
  try {
    await apiClient.delete(`/couples/${coupleId}`);
    return { message: 'Paar erfolgreich gelöscht.' }; // Bessere Rückgabe
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Löschen des Paares', { cause: error });
  }
};

export const updateMyCoupleProfile = async (profileData) => {
  try {
    const response = await apiClient.put('/couples/me', profileData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Aktualisieren des Profils', { cause: error });
  }
};


// --- SESSION-FUNKTIONEN ---

export const getSessions = async () => {
  try {
    const response = await apiClient.get('/sessions/');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Trainings', { cause: error });
  }
};

export const createSession = async (sessionData) => {
  try {
    const response = await apiClient.post('/sessions/', sessionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Erstellen des Trainings', { cause: error });
  }
};

export const updateSession = async (sessionId, sessionData) => {
  try {
    const response = await apiClient.put(`/sessions/${sessionId}`, sessionData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Aktualisieren des Trainings', { cause: error });
  }
};

export const getSessionDetails = async (sessionId) => {
  try {
    const response = await apiClient.get(`/sessions/${sessionId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Trainings-Details', { cause: error });
  }
};

export const deleteSession = async (sessionId) => {
  try {
    await apiClient.delete(`/sessions/${sessionId}`);
    return true;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Löschen des Trainings', { cause: error });
  }
};


// --- ANMELDUNGS-FUNKTIONEN (ENROLLMENTS) ---

export const getEnrollmentsForSession = async (sessionId) => {
  try {
    const response = await apiClient.get(`/enrollments/session/${sessionId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Anmeldungen', { cause: error });
  }
};

export const enrollCoupleByTrainer = async (sessionId, coupleId, startNumber) => {
  try {
    const response = await apiClient.post('/enrollments/by-trainer', {
      session_id: sessionId,
      couple_id: coupleId,
      start_number: startNumber,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Anmelden des Paares', { cause: error });
  }
};

export const unenrollCouple = async (enrollmentId) => {
  try {
    await apiClient.delete(`/enrollments/${enrollmentId}`);
    return true;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abmelden des Paares', { cause: error });
  }
};


// --- BEWERTUNGS-FUNKTIONEN (RATINGS) ---

export const getRatingsForSession = async (sessionId) => {
  try {
    const response = await apiClient.get(`/ratings/session/${sessionId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Bewertungen', { cause: error });
  }
};

export const createRating = async (ratingData) => {
  try {
    const response = await apiClient.post('/ratings/', ratingData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Speichern der Bewertung', { cause: error });
  }
};

export const updateRating = async (ratingId, points) => {
  try {
    const response = await apiClient.put(`/ratings/${ratingId}`, { points });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Aktualisieren der Bewertung', { cause: error });
  }
};

export const deleteRating = async (ratingId) => {
  try {
    await apiClient.delete(`/ratings/${ratingId}`);
    return true;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Löschen der Bewertung', { cause: error });
  }
};

export const getMyRatings = async () => {
  try {
    const response = await apiClient.get('/ratings/me');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Bewertungen', { cause: error });
  }
};



export const getMyRatingSummary = async () => {
  try {
    const response = await apiClient.get('/ratings/me/summary');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Übersicht', { cause: error });
  }
};

export const getMyRatingSessions = async ({ limit = 10, offset = 0, loadAll = false } = {}) => {
  try {
    const params = loadAll ? { load_all: true } : { limit, offset };
    const response = await apiClient.get('/ratings/me/sessions', { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Trainingswertungen', { cause: error });
  }
};

export const getCoupleRatingSessions = async (coupleId, { limit = 10, offset = 0, loadAll = false } = {}) => {
  try {
    const params = loadAll ? { load_all: true } : { limit, offset };
    const response = await apiClient.get(`/ratings/couple/${coupleId}/sessions`, { params });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Trainingswertungen', { cause: error });
  }
};


// --- RUNDEN-TANZSTIL-FUNKTIONEN (STANDARD / LATEIN PRO RUNDE) ---

export const getMyRoundStyles = async () => {
  try {
    const response = await apiClient.get('/round-styles/me');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Tanzstile', { cause: error });
  }
};

export const saveMyRoundStyle = async (sessionId, round, danceStyle) => {
  try {
    const response = await apiClient.put('/round-styles/me', {
      session_id: sessionId,
      round,
      dance_style: danceStyle,
    });
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Speichern des Tanzstils', { cause: error });
  }
};

export const getCoupleRoundStyles = async (coupleId) => {
  try {
    const response = await apiClient.get(`/round-styles/couple/${coupleId}`);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Tanzstile', { cause: error });
  }
};


// --- KONTAKT-FUNKTION ---

export const sendContactForm = async (formData) => {
  try {
    const response = await apiClient.post('/contact/', formData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Senden der Nachricht', { cause: error });
  }
};


// --- ADMIN-FUNKTIONEN ---

export const getAllCouples = async () => { 
  try {
    // Der Endpunkt /couples/all existiert bereits im Backend
    const response = await apiClient.get('/couples/all');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Paare', { cause: error });
  }
};

export const getAllSessionsForAdmin = async () => {
  try {
    const response = await apiClient.get('/sessions/all');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen aller Trainings', { cause: error });
  }
};

// Holt die Liste der Paare, deren Einwilligung aussteht
export const getPendingConsentCouples = async () => {
  try {
    const response = await apiClient.get('/consent/admin/pending-consent');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Laden der ausstehenden Einwilligungen', { cause: error });
  }
};

// Löst den Versand der Einwilligungs-E-Mails aus
export const sendConsentEmails = async () => {
  try {
    const response = await apiClient.post('/consent/admin/send-consent-emails');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Versenden der Einwilligungs-E-Mails', { cause: error });
  }
};

export const getAdminStats = async () => {
  try {
    const response = await apiClient.get('/admin/stats');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Admin-Statistiken', { cause: error });
  }
};

// --- TRAINER-VERWALTUNG (NUR ADMIN) ---

export const getTrainers = async () => {
  try {
    const response = await apiClient.get('/trainers/');
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Abrufen der Trainer', { cause: error });
  }
};

export const createTrainer = async (trainerData) => {
  try {
    const response = await apiClient.post('/trainers/', trainerData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Erstellen des Trainers', { cause: error });
  }
};

export const updateTrainer = async (trainerId, trainerData) => {
  try {
    const response = await apiClient.put(`/trainers/${trainerId}`, trainerData);
    return response.data;
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Aktualisieren des Trainers', { cause: error });
  }
};

export const deleteTrainer = async (trainerId) => {
  try {
    // Bei DELETE erwarten wir oft keine Daten zurück, nur einen Erfolgsstatus
    await apiClient.delete(`/trainers/${trainerId}`);
    return true; 
  } catch (error) {
    throw new Error(error.response?.data?.detail || 'Fehler beim Löschen des Trainers', { cause: error });
  }
};