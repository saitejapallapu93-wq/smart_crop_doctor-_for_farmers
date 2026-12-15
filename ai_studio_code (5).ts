import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Camera,
  CloudRain,
  History,
  Home,
  Leaf,
  Sprout,
  User as UserIcon,
} from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import {
  addFieldReminder,
  clearLocalProfile,
  deleteDiagnosisRecord,
  fetchRemoteProfile,
  loadDiagnosisHistory,
  loadFieldReminders,
  loadLocalProfile,
  saveDiagnosisRecord,
  saveLocalProfile,
  toggleFieldReminder,
  updateDiagnosisNote,
  upsertRemoteProfile,
} from './lib/storageService';
import { APP_TEXT, t } from './data/translations';
import { CropsLibraryView } from './components/CropsLibraryView';
import { DiseaseDetailPage } from './components/DiseaseDetailPage';
import { HistoryView } from './components/HistoryView';
import { HomeDashboard } from './components/HomeDashboard';
import { IdentifyView } from './components/IdentifyView';
import { ProfileView } from './components/ProfileView';
import { SolutionsHubView } from './components/SolutionsHubView';
import { WeatherView } from './components/WeatherView';
import { WelcomeAuthScreen } from './components/WelcomeAuthScreen';
import type {
  CropId,
  DiagnosisHistoryItem,
  FarmerProfile,
  FieldReminderItem,
  Language,
  WeatherSnapshot,
} from './types/crop';

type NavTab = 'home' | 'identify' | 'crops' | 'weather' | 'history' | 'profile';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<FarmerProfile | null>(() => loadLocalProfile());
  const [language, setLanguage] = useState<Language>(
    () => loadLocalProfile()?.preferredLanguage || 'en'
  );
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [selectedCropGuide, setSelectedCropGuide] = useState<CropId>('chilli');
  const [detailProblemId, setDetailProblemId] = useState<string | null>(null);
  const [solutionsHubMode, setSolutionsHubMode] = useState<
    'organic' | 'chemical' | 'prevention' | null
  >(null);

  // Identify tab routing parameters
  const [identifyMode, setIdentifyMode] = useState<'disease' | 'pest'>('disease');
  const [identifyCrop, setIdentifyCrop] = useState<CropId | 'auto'>('auto');
  const [autoOpenCamera, setAutoOpenCamera] = useState(false);

  // Weather state
  const [weatherDistrict, setWeatherDistrict] = useState<string>(
    () => loadLocalProfile()?.district || 'Guntur'
  );
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  // History & Reminders
  const [history, setHistory] = useState<DiagnosisHistoryItem[]>([]);
  const [reminders, setReminders] = useState<FieldReminderItem[]>([]);

  const isGoogleUser = Boolean(firebaseUser && firebaseUser.emailVerified);

  // Firebase Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user && user.emailVerified) {
        try {
          const remote = await fetchRemoteProfile(user.uid);
          if (remote) {
            setProfile(remote);
            setLanguage(remote.preferredLanguage);
            setWeatherDistrict(remote.district);
          } else {
            const local = loadLocalProfile();
            const fallbackProfile: FarmerProfile = {
              uid: user.uid,
              farmerName: local?.farmerName || user.displayName || 'Farmer',
              mobileNumber: local?.mobileNumber || '9999999999',
              village: local?.village || 'My Village',
              district: local?.district || 'Guntur',
              preferredLanguage: local?.preferredLanguage || language,
              primaryCrop: local?.primaryCrop || 'chilli',
              isGuest: false,
              email: user.email || undefined,
            };
            await upsertRemoteProfile(fallbackProfile);
            setProfile(fallbackProfile);
          }
        } catch (err) {
          console.error(err);
        }
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [language]);

  // Load history & reminders when auth/profile settles
  useEffect(() => {
    if (!authReady || !profile) return;
    const uid = isGoogleUser && firebaseUser ? firebaseUser.uid : null;
    void (async () => {
      try {
        const [hist, rems] = await Promise.all([
          loadDiagnosisHistory(uid),
          loadFieldReminders(uid),
        ]);
        setHistory(hist);
        setReminders(rems);
      } catch (err) {
        console.error(err);
      }
    })();
  }, [authReady, profile, isGoogleUser, firebaseUser]);

  // Fetch Weather
  const fetchWeather = useCallback(
    async (opts?: { district?: string; lat?: number; lon?: number }) => {
      setWeatherLoading(true);
      setWeatherError(null);
      try {
        const params = new URLSearchParams();
        if (opts?.lat !== undefined && opts?.lon !== undefined) {
          params.set('lat', String(opts.lat));
          params.set('lon', String(opts.lon));
        }
        params.set('district', opts?.district || weatherDistrict);

        const resp = await fetch(`/api/weather?${params.toString()}`);
        const data = (await resp.json()) as WeatherSnapshot & { error?: string };
        if (!resp.ok || data.error) {
          throw new Error(data.error || 'Weather service unavailable.');
        }
        setWeather(data);
      } catch (err) {
        setWeatherError(err instanceof Error ? err.message : 'Unable to load weather.');
      } finally {
        setWeatherLoading(false);
      }
    },
    [weatherDistrict]
  );

  useEffect(() => {
    if (profile) {
      void fetchWeather({ district: weatherDistrict });
    }
  }, [profile, weatherDistrict, fetchWeather]);

  const handleUseGpsLocation = () => {
    if (!navigator.geolocation) {
      setWeatherError(
        language === 'te'
          ? 'ఈ పరికరంలో GPS అందుబాటులో లేదు.'
          : 'GPS geolocation is not supported on this device.'
      );
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        void fetchWeather({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          district: weatherDistrict,
        });
      },
      () => {
        setWeatherError(
          language === 'te'
            ? 'లొకేషన్ అనుమతి నిరాకరించబడింది. జిల్లాను ఎంచుకోండి.'
            : 'Location permission denied. Please select your district manually.'
        );
      }
    );
  };

  const handleCompleteRegistration = async (newProfile: FarmerProfile) => {
    saveLocalProfile(newProfile);
    setProfile(newProfile);
    setLanguage(newProfile.preferredLanguage);
    setWeatherDistrict(newProfile.district);
    setSelectedCropGuide(newProfile.primaryCrop);
    if (isGoogleUser) {
      await upsertRemoteProfile(newProfile);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google Sign-In failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestLogin = (lang: Language) => {
    const guestProfile: FarmerProfile = {
      uid: 'guest',
      farmerName: lang === 'te' ? 'రైతు (గెస్ట్)' : 'Guest Farmer',
      mobileNumber: '9000000000',
      village: lang === 'te' ? 'నా గ్రామం' : 'My Village',
      district: 'Guntur',
      preferredLanguage: lang,
      primaryCrop: 'chilli',
      isGuest: true,
    };
    saveLocalProfile(guestProfile);
    setProfile(guestProfile);
    setLanguage(lang);
    setWeatherDistrict('Guntur');
  };

  const handleSignOut = async () => {
    clearLocalProfile();
    setProfile(null);
    setDetailProblemId(null);
    setSolutionsHubMode(null);
    if (auth.currentUser) {
      await signOut(auth);
    }
  };

  const handleToggleLanguage = async () => {
    const next: Language = language === 'en' ? 'te' : 'en';
    setLanguage(next);
    if (profile) {
      const updated = { ...profile, preferredLanguage: next };
      setProfile(updated);
      saveLocalProfile(updated);
      if (isGoogleUser) {
        await upsertRemoteProfile(updated);
      }
    }
  };

  const handleSaveDiagnosis = async (
    item: Omit<DiagnosisHistoryItem, 'id' | 'ownerId' | 'createdAtMs'>
  ) => {
    const saved = await saveDiagnosisRecord(item, isGoogleUser);
    setHistory((prev) => [saved, ...prev]);
  };

  const handleUpdateNote = async (id: string, note: string) => {
    await updateDiagnosisNote(id, note, isGoogleUser);
    setHistory((prev) => prev.map((h) => (h.id === id ? { ...h, notes: note } : h)));
  };

  const handleDeleteRecord = async (id: string) => {
    await deleteDiagnosisRecord(id, isGoogleUser);
    setHistory((prev) => prev.filter((h) => h.id !== id));
  };

  const handleAddReminder = async (crop: CropId, title: string, dueDate: string) => {
    const created = await addFieldReminder(crop, title, dueDate, isGoogleUser);
    setReminders((prev) => [created, ...prev]);
  };

  const handleToggleReminder = async (id: string, completed: boolean) => {
    await toggleFieldReminder(id, completed, isGoogleUser);
    setReminders((prev) => prev.map((r) => (r.id === id ? { ...r, completed } : r)));
  };

  const navigateTab = (tab: NavTab) => {
    setDetailProblemId(null);
    setSolutionsHubMode(null);
    setAutoOpenCamera(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openIdentify = (
    mode: 'disease' | 'pest',
    triggerCamera = false,
    crop: CropId | 'auto' = 'auto'
  ) => {
    setDetailProblemId(null);
    setSolutionsHubMode(null);
    setIdentifyMode(mode);
    setIdentifyCrop(crop);
    setAutoOpenCamera(triggerCamera);
    setActiveTab('identify');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProblemDetail = (id: string) => {
    setSolutionsHubMode(null);
    setDetailProblemId(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#F8FAF7] flex items-center justify-center">
        <p className="text-sm font-medium text-slate-600">Loading Smart Crop Doctor...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <WelcomeAuthScreen
        language={language}
        onChangeLanguage={setLanguage}
        onCompleteRegistration={handleCompleteRegistration}
        onGoogleSignIn={handleGoogleSignIn}
        onGuestLogin={handleGuestLogin}
        authLoading={authLoading}
        authError={authError}
      />
    );
  }

  const navItems: Array<{ id: NavTab; label: { en: string; te: string }; icon: typeof Home }> = [
    { id: 'home', label: APP_TEXT.nav.home, icon: Home },
    { id: 'identify', label: APP_TEXT.nav.identify, icon: Camera },
    { id: 'crops', label: APP_TEXT.nav.crops, icon: Sprout },
    { id: 'weather', label: APP_TEXT.nav.weather, icon: CloudRain },
    { id: 'history', label: APP_TEXT.nav.history, icon: History },
    { id: 'profile', label: APP_TEXT.nav.profile, icon: UserIcon },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-slate-900 pb-24 md:pb-12">
      {/* Desktop Top Bar Contract (3 zones separated by gap-8) + Compact Mobile Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => navigateTab('home')}
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <Leaf className="w-5 h-5 text-green-700" />
            <span>{t(APP_TEXT.brandTitle, language)}</span>
          </button>

          {/* Zone 2: Clean Single-line Text Navigation Links (Desktop) */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => {
              const isActive = activeTab === item.id && !detailProblemId && !solutionsHubMode;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigateTab(item.id)}
                  className={`py-1.5 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                    isActive
                      ? 'text-green-800 border-green-700 font-semibold'
                      : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  {t(item.label, language)}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Contextual Action (Language Switch) */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-green-700 text-white text-xs font-semibold hover:bg-green-800 transition-colors whitespace-nowrap shrink-0"
            >
              {language === 'en' ? 'తెలుగు' : 'English'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {detailProblemId ? (
          <DiseaseDetailPage
            problemId={detailProblemId}
            language={language}
            onBack={() => setDetailProblemId(null)}
          />
        ) : solutionsHubMode ? (
          <SolutionsHubView
            language={language}
            initialMode={solutionsHubMode}
            onBack={() => setSolutionsHubMode(null)}
            onOpenProblemDetail={openProblemDetail}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeDashboard
                language={language}
                profile={profile}
                weather={weather}
                history={history}
                reminders={reminders}
                onSelectCropGuide={(crop) => {
                  setSelectedCropGuide(crop);
                  navigateTab('crops');
                }}
                onStartIdentify={openIdentify}
                onOpenWeather={() => navigateTab('weather')}
                onOpenHistory={() => navigateTab('history')}
                onOpenSolutionsHub={(mode) => setSolutionsHubMode(mode)}
                onAddReminder={handleAddReminder}
                onToggleReminder={handleToggleReminder}
                onOpenProblemDetail={openProblemDetail}
              />
            )}

            {activeTab === 'identify' && (
              <IdentifyView
                language={language}
                initialMode={identifyMode}
                initialCrop={identifyCrop}
                autoOpenCamera={autoOpenCamera}
                onSaveDiagnosis={handleSaveDiagnosis}
                onOpenProblemDetail={openProblemDetail}
              />
            )}

            {activeTab === 'crops' && (
              <CropsLibraryView
                language={language}
                selectedCrop={selectedCropGuide}
                onSelectCrop={setSelectedCropGuide}
                onOpenProblemDetail={openProblemDetail}
                onStartIdentifyForCrop={(crop, mode) => openIdentify(mode, false, crop)}
              />
            )}

            {activeTab === 'weather' && (
              <WeatherView
                language={language}
                weather={weather}
                selectedDistrict={weatherDistrict}
                loading={weatherLoading}
                errorMsg={weatherError}
                onChangeDistrict={(d) => setWeatherDistrict(d)}
                onUseGpsLocation={handleUseGpsLocation}
                onRefresh={() => void fetchWeather({ district: weatherDistrict })}
                onOpenProblemDetail={openProblemDetail}
              />
            )}

            {activeTab === 'history' && (
              <HistoryView
                language={language}
                history={history}
                onUpdateNote={handleUpdateNote}
                onDeleteRecord={handleDeleteRecord}
                onOpenProblemDetail={openProblemDetail}
                onStartNewScan={() => openIdentify('disease', false, profile.primaryCrop)}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                language={language}
                profile={profile}
                isGoogleUser={isGoogleUser}
                onSaveProfile={async (updated) => {
                  setProfile(updated);
                  setLanguage(updated.preferredLanguage);
                  setWeatherDistrict(updated.district);
                  saveLocalProfile(updated);
                  if (isGoogleUser) {
                    await upsertRemoteProfile(updated);
                  }
                }}
                onGoogleSignIn={handleGoogleSignIn}
                onSignOut={handleSignOut}
              />
            )}
          </>
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (Thumb Zone, 6 required tabs) */}
      <nav
        aria-label="Primary mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-6 h-16"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !detailProblemId && !solutionsHubMode;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTab(item.id)}
              className={`flex flex-col items-center justify-center min-h-[44px] px-1 transition-colors ${
                isActive ? 'text-green-700 font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                {t(item.label, language)}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}