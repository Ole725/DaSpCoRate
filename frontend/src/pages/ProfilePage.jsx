import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getMe, updateMyCoupleProfile, changeMyPassword } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ClipLoader } from 'react-spinners';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

const START_GROUPS = [
  { value: 'Mas V', label: 'Masters V (Mas V)' },
  { value: 'Mas IV', label: 'Masters IV (Mas IV)' },
  { value: 'Mas III', label: 'Masters III (Mas III)' },
  { value: 'Mas II', label: 'Masters II (Mas II)' },
  { value: 'Hgr II', label: 'Hauptgruppe II (Hgr II)' },
  { value: 'Hgr', label: 'Hauptgruppe (Hgr)' },
  { value: 'Jug', label: 'Jugend (Jug)' },
  { value: 'Mas I', label: 'Masters I (Mas I)' },
  { value: 'Jun II', label: 'Junioren II (Jun II)' },
  { value: 'Jun I', label: 'Junioren I (Jun I)' },
  { value: 'Kin II', label: 'Kinder II (Kin II)' },
  { value: 'Kin I', label: 'Kinder I (Kin I)' },
];

const START_CLASSES = [
  { value: 'S', label: 'S' }, { value: 'A', label: 'A' }, { value: 'B', label: 'B' },
  { value: 'C', label: 'C' }, { value: 'D', label: 'D' }, { value: 'E', label: 'E' },
];

const DANCE_STYLES = [
  { value: 'Std', label: 'Standard (Std)' },
  { value: 'Lat', label: 'Latein (Lat)' },
  { value: 'Std & Lat', label: 'Standard & Latein (Std & Lat)' },
];

function ProfilePage() {
  const { refreshUser } = useAuth();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // States für die Formulare
  const [profileData, setProfileData] = useState({});
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_new_password: '',
  });

  // NEU: States für Passwort-Sichtbarkeit (3 separate Schalter)
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userData = await getMe();
        setUser(userData);
        if (userData.role === 'couple') {
          setProfileData({
            mr_first_name: userData.mr_first_name || '',
            mrs_first_name: userData.mrs_first_name || '',
            start_group: userData.start_group || 'Hgr',
            start_class: userData.start_class || 'D',
            dance_style: userData.dance_style || '',
            phone_number: userData.phone_number || '',
            email: userData.email || '',
          });
        }
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, []);

  const handleProfileChange = (e) => {
    setProfileData({ ...profileData, [e.target.name]: e.target.value });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    try {
      if (user?.role === 'couple') {
        const { email: _ignoredEmail, ...updatableData } = profileData;
        await updateMyCoupleProfile(updatableData);
        await refreshUser();
        toast.success('Profil erfolgreich aktualisiert!');
      }
    } catch (err) {
      toast.error(err.message);
    }
  };
  
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.new_password !== passwordData.confirm_new_password) {
      toast.error('Die neuen Passwörter stimmen nicht überein.');
      return;
    }
    if (passwordData.new_password.length < 8) {
      toast.error('Das neue Passwort muss mindestens 8 Zeichen lang sein.');
      return;
    }
    try {
      await changeMyPassword(passwordData);
      toast.success('Passwort erfolgreich geändert!');
      setPasswordData({ current_password: '', new_password: '', confirm_new_password: '' });
      // Reset visibility
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <ClipLoader color={"#4f46e5"} loading={loading} size={44} />
      </div>
    );
  }

  const inputClass =
    "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700/80 px-3.5 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors";
  const disabledInputClass =
    "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 px-3.5 py-2.5 text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed";

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Mein Profil</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Verwalte deine Daten und dein Passwort.</p>
      </div>

      {/* Profil bearbeiten Formular für Paare */}
      {user && user.role === 'couple' && (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
          <h2 className="text-lg font-bold mb-5 text-gray-900 dark:text-white">Paardaten bearbeiten</h2>
          <form onSubmit={handleProfileSubmit} className="space-y-4">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="mrs_first_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Vorname Dame</label>
                <input id="mrs_first_name" name="mrs_first_name" value={profileData.mrs_first_name} onChange={handleProfileChange} className={inputClass} />
              </div>
              <div>
                <label htmlFor="mr_first_name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Vorname Herr</label>
                <input id="mr_first_name" name="mr_first_name" value={profileData.mr_first_name} onChange={handleProfileChange} className={inputClass} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label htmlFor="start_group" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Startgruppe</label>
                <select id="start_group" name="start_group" value={profileData.start_group} onChange={handleProfileChange} className={inputClass}>
                  {START_GROUPS.map(group => <option key={group.value} value={group.value}>{group.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="start_class" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Klasse</label>
                <select id="start_class" name="start_class" value={profileData.start_class} onChange={handleProfileChange} className={inputClass}>
                  {START_CLASSES.map(cls => <option key={cls.value} value={cls.value}>{cls.label}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="dance_style" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Stil</label>
                <select id="dance_style" name="dance_style" value={profileData.dance_style} onChange={handleProfileChange} required className={inputClass}>
                  <option value="" disabled>Tanzstil auswählen...</option>
                  {DANCE_STYLES.map(style => <option key={style.value} value={style.value}>{style.label}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">Mobilnummer</label>
                <input id="phone_number" name="phone_number" type="tel" value={profileData.phone_number} onChange={handleProfileChange} placeholder="Mobilnummer (optional)" className={inputClass} />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">E-Mail (Login)</label>
                <input id="email" name="email" type="email" value={profileData.email} disabled className={disabledInputClass} />
              </div>
            </div>

            <div className="pt-2">
              <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-5 rounded-lg shadow-sm transition-colors">
                Profil speichern
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Passwort ändern Formular */}
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200/80 dark:border-gray-700/80">
        <h2 className="text-lg font-bold mb-1 text-gray-900 dark:text-white">Passwort ändern</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">Mindestens 8 Zeichen erforderlich.</p>
        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="relative">
            <input
              name="current_password"
              type={showCurrent ? "text" : "password"}
              value={passwordData.current_password}
              onChange={handlePasswordChange}
              placeholder="Aktuelles Passwort"
              required
              className={`${inputClass} pr-10`}
            />
            <button type="button" onClick={() => setShowCurrent(!showCurrent)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              {showCurrent ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="relative">
            <input
              name="new_password"
              type={showNew ? "text" : "password"}
              value={passwordData.new_password}
              onChange={handlePasswordChange}
              placeholder="Neues Passwort"
              required
              className={`${inputClass} pr-10`}
            />
            <button type="button" onClick={() => setShowNew(!showNew)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              {showNew ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="relative">
            <input
              name="confirm_new_password"
              type={showConfirm ? "text" : "password"}
              value={passwordData.confirm_new_password}
              onChange={handlePasswordChange}
              placeholder="Neues Passwort bestätigen"
              required
              className={`${inputClass} pr-10`}
            />
            <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute inset-y-0 right-0 px-3 flex items-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              {showConfirm ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          <div className="pt-1">
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold py-2.5 px-5 rounded-lg shadow-sm transition-colors">
              Passwort ändern
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;