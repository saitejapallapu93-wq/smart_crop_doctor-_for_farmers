import { useState, type FormEvent } from 'react';
import { LogOut, Save, ShieldCheck, User } from 'lucide-react';
import { FARMING_DISTRICTS } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type { CropId, FarmerProfile, Language } from '../types/crop';

interface ProfileViewProps {
  language: Language;
  profile: FarmerProfile;
  isGoogleUser: boolean;
  onSaveProfile: (updated: FarmerProfile) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ProfileView({
  language,
  profile,
  isGoogleUser,
  onSaveProfile,
  onGoogleSignIn,
  onSignOut,
}: ProfileViewProps) {
  const [farmerName, setFarmerName] = useState(profile.farmerName);
  const [mobileNumber, setMobileNumber] = useState(profile.mobileNumber);
  const [village, setVillage] = useState(profile.village);
  const [district, setDistrict] = useState(profile.district);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(
    profile.preferredLanguage
  );
  const [primaryCrop, setPrimaryCrop] = useState<CropId>(profile.primaryCrop);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await onSaveProfile({
        ...profile,
        farmerName: farmerName.trim() || profile.farmerName,
        mobileNumber: mobileNumber.trim() || profile.mobileNumber,
        village: village.trim() || profile.village,
        district,
        preferredLanguage,
        primaryCrop,
      });
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-[#F0F5EE] text-green-800 flex items-center justify-center">
              <User className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">{profile.farmerName}</h1>
              <p className="text-xs text-slate-500">
                {profile.village}, {profile.district} ·{' '}
                {isGoogleUser
                  ? language === 'te'
                    ? 'క్లౌడ్ సింక్ యాక్టివ్'
                    : 'Cloud Sync Active'
                  : language === 'te'
                  ? 'లోకల్ / గెస్ట్ మోడ్'
                  : 'Local / Guest Mode'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-800 inline-flex items-center gap-1.5"
          >
            <LogOut className="w-4 h-4" />
            {language === 'te' ? 'లాగ్ అవుట్' : 'Sign Out'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.farmerName, language)}
              </label>
              <input
                type="text"
                value={farmerName}
                onChange={(e) => setFarmerName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.mobileNumber, language)}
              </label>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm font-mono-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.village, language)}
              </label>
              <input
                type="text"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.district, language)}
              </label>
              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm"
              >
                {FARMING_DISTRICTS.map((d) => (
                  <option key={d.name} value={d.name}>
                    {d.name} ({d.state})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.preferredLanguage, language)}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPreferredLanguage('en')}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold ${
                    preferredLanguage === 'en'
                      ? 'bg-green-700 border-green-700 text-white'
                      : 'bg-[#F8FAF7] border-slate-200 text-slate-700'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setPreferredLanguage('te')}
                  className={`min-h-[44px] rounded-xl border text-xs font-semibold ${
                    preferredLanguage === 'te'
                      ? 'bg-green-700 border-green-700 text-white'
                      : 'bg-[#F8FAF7] border-slate-200 text-slate-700'
                  }`}
                >
                  తెలుగు (Telugu)
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                {t(APP_TEXT.welcome.primaryCrop, language)}
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(['chilli', 'cotton', 'paddy'] as CropId[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setPrimaryCrop(c)}
                    className={`min-h-[44px] rounded-xl border text-xs font-semibold ${
                      primaryCrop === c
                        ? 'bg-green-700 border-green-700 text-white'
                        : 'bg-[#F8FAF7] border-slate-200 text-slate-700'
                    }`}
                  >
                    {t(APP_TEXT.crops[c].short, language)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {savedNotice && (
            <p className="text-xs font-semibold text-green-800">
              {language === 'te'
                ? 'మీ ప్రొఫైల్ వివరాలు సేవ్ చేయబడ్డాయి.'
                : 'Profile details saved successfully.'}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[48px] rounded-xl bg-green-700 text-white text-sm font-semibold hover:bg-green-800 inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save className="w-4 h-4" />
            {language === 'te' ? 'వివరాలు సేవ్ చేయండి' : 'Save Profile Changes'}
          </button>
        </form>

        {!isGoogleUser && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <p className="text-xs text-slate-600">
              {t(APP_TEXT.welcome.cloudSyncNote, language)}
            </p>
            <button
              type="button"
              onClick={onGoogleSignIn}
              className="w-full min-h-[46px] rounded-xl border border-slate-300 bg-white text-slate-900 text-sm font-semibold hover:bg-slate-50 inline-flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-green-700" />
              {t(APP_TEXT.welcome.googleSyncButton, language)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}