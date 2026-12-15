import { useState, type FormEvent } from 'react';
import { Globe, Leaf, Phone, ShieldCheck, UserCheck } from 'lucide-react';
import { APP_IMAGES, FARMING_DISTRICTS } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type { CropId, FarmerProfile, Language } from '../types/crop';

interface WelcomeAuthScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onCompleteRegistration: (profile: FarmerProfile) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onGuestLogin: (language: Language) => void;
  authLoading: boolean;
  authError: string | null;
}

export function WelcomeAuthScreen({
  language,
  onChangeLanguage,
  onCompleteRegistration,
  onGoogleSignIn,
  onGuestLogin,
  authLoading,
  authError,
}: WelcomeAuthScreenProps) {
  const [farmerName, setFarmerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [village, setVillage] = useState('');
  const [district, setDistrict] = useState('Guntur');
  const [primaryCrop, setPrimaryCrop] = useState<CropId>('chilli');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!farmerName.trim()) {
      setFormError(
        language === 'te' ? 'దయచేసి మీ పేరు నమోదు చేయండి.' : 'Please enter farmer name.'
      );
      return;
    }
    const digits = mobileNumber.replace(/\D/g, '');
    if (digits.length < 10) {
      setFormError(
        language === 'te'
          ? 'దయచేసి సరైన 10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.'
          : 'Please enter a valid 10-digit mobile number.'
      );
      return;
    }
    if (!village.trim()) {
      setFormError(
        language === 'te' ? 'దయచేసి మీ గ్రామం పేరు నమోదు చేయండి.' : 'Please enter your village.'
      );
      return;
    }

    await onCompleteRegistration({
      uid: `mobile_${digits}`,
      farmerName: farmerName.trim(),
      mobileNumber: digits,
      village: village.trim(),
      district,
      preferredLanguage: language,
      primaryCrop,
      isGuest: true,
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] text-slate-900">
      {/* Top Language Header */}
      <header className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-green-700 text-white flex items-center justify-center shrink-0">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            {t(APP_TEXT.brandTitle, language)}
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => onChangeLanguage('en')}
            className={`min-h-[38px] px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              language === 'en'
                ? 'bg-green-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => onChangeLanguage('te')}
            className={`min-h-[38px] px-3 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
              language === 'te'
                ? 'bg-green-700 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            తెలుగు
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pb-12 pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Editorial Hero */}
        <section className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-3xl overflow-hidden">
          <div className="relative h-64 sm:h-80 lg:h-96">
            <img
              src={APP_IMAGES.hero}
              alt="Farmer inspecting healthy green chilli and paddy fields at sunrise"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 text-white">
              <p className="text-xs font-medium text-emerald-200">
                {language === 'te'
                  ? 'మిరప · పత్తి · వరి పంటల సంరక్షణ'
                  : 'Chilli (Mirchi) · Cotton · Paddy (Rice)'}
              </p>
              <h1 className="mt-1 text-2xl sm:text-3xl font-bold leading-tight headline-balance">
                {t(APP_TEXT.welcome.headline, language)}
              </h1>
            </div>
          </div>

          <div className="p-6 sm:p-8 space-y-5">
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {t(APP_TEXT.welcome.subhead, language)}
            </p>
            <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-100">
              <div>
                <p className="font-mono-nums text-xl font-bold text-green-800">50+</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'te' ? 'వ్యాధులు & పురుగులు' : 'Diseases & Pests'}
                </p>
              </div>
              <div>
                <p className="font-mono-nums text-xl font-bold text-green-800">2</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'te' ? 'భాషలు (తెలుగు / EN)' : 'Languages (TE / EN)'}
                </p>
              </div>
              <div>
                <p className="font-mono-nums text-xl font-bold text-green-800">24/7</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'te' ? 'వాతావరణ హెచ్చరికలు' : 'Weather Risk Alerts'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Farmer Login & Registration Form */}
        <section className="lg:col-span-6 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <h2 className="text-xl font-bold text-slate-900">
                {t(APP_TEXT.welcome.farmerLoginTab, language)}
              </h2>
              <span className="text-xs text-slate-500 flex items-center gap-1">
                <Globe className="w-3.5 h-3.5 text-green-700" />
                {language === 'te' ? 'తెలుగు' : 'English'}
              </span>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(APP_TEXT.welcome.farmerName, language)}
                  </label>
                  <input
                    type="text"
                    value={farmerName}
                    onChange={(e) => setFarmerName(e.target.value)}
                    placeholder={language === 'te' ? 'ఉదా: రామారావు' : 'e.g. Ramarao'}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm text-slate-900 focus:outline-none focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(APP_TEXT.welcome.mobileNumber, language)}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder="9876543210"
                      className="w-full min-h-[44px] pl-10 pr-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm text-slate-900 font-mono-nums focus:outline-none focus:border-green-700"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(APP_TEXT.welcome.village, language)}
                  </label>
                  <input
                    type="text"
                    value={village}
                    onChange={(e) => setVillage(e.target.value)}
                    placeholder={language === 'te' ? 'ఉదా: మంగళగిరి' : 'e.g. Mangalagiri'}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm text-slate-900 focus:outline-none focus:border-green-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t(APP_TEXT.welcome.district, language)}
                  </label>
                  <select
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm text-slate-900 focus:outline-none focus:border-green-700"
                  >
                    {FARMING_DISTRICTS.map((d) => (
                      <option key={d.name} value={d.name}>
                        {d.name} ({d.state})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t(APP_TEXT.welcome.primaryCrop, language)}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['chilli', 'cotton', 'paddy'] as CropId[]).map((crop) => (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => setPrimaryCrop(crop)}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                        primaryCrop === crop
                          ? 'bg-green-700 border-green-700 text-white'
                          : 'bg-[#F8FAF7] border-slate-200 text-slate-700 hover:border-green-400'
                      }`}
                    >
                      {t(APP_TEXT.crops[crop].short, language)}
                    </button>
                  ))}
                </div>
              </div>

              {(formError || authError) && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                  {formError || authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[48px] px-4 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <UserCheck className="w-4 h-4" />
                {t(APP_TEXT.welcome.continueWithMobile, language)}
              </button>
            </form>
          </div>

          <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={authLoading}
              className="w-full min-h-[46px] px-4 rounded-xl bg-white border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4 text-green-700" />
              {t(APP_TEXT.welcome.googleSyncButton, language)}
            </button>

            <button
              type="button"
              onClick={() => onGuestLogin(language)}
              disabled={authLoading}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 font-semibold text-sm hover:bg-emerald-100/70 transition-colors"
            >
              {t(APP_TEXT.welcome.guestButton, language)}
            </button>

            <p className="text-xs text-slate-500 leading-relaxed">
              {t(APP_TEXT.welcome.cloudSyncNote, language)}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}