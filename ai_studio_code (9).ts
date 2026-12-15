import {
  AlertTriangle,
  Bell,
  Bug,
  Camera,
  CheckCircle2,
  CloudRain,
  FlaskConical,
  History,
  Leaf,
  Plus,
  ShieldCheck,
  Sprout,
  Upload,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { CROP_META, getWeatherRiskProblems } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type {
  CropId,
  DiagnosisHistoryItem,
  FarmerProfile,
  FieldReminderItem,
  Language,
  WeatherSnapshot,
} from '../types/crop';

interface HomeDashboardProps {
  language: Language;
  profile: FarmerProfile;
  weather: WeatherSnapshot | null;
  history: DiagnosisHistoryItem[];
  reminders: FieldReminderItem[];
  onSelectCropGuide: (crop: CropId) => void;
  onStartIdentify: (mode: 'disease' | 'pest', triggerCamera?: boolean, crop?: CropId) => void;
  onOpenWeather: () => void;
  onOpenHistory: () => void;
  onOpenSolutionsHub: (filter: 'organic' | 'chemical' | 'prevention') => void;
  onAddReminder: (crop: CropId, title: string, dueDate: string) => Promise<void>;
  onToggleReminder: (id: string, completed: boolean) => Promise<void>;
  onOpenProblemDetail: (id: string) => void;
}

export function HomeDashboard({
  language,
  profile,
  weather,
  history,
  reminders,
  onSelectCropGuide,
  onStartIdentify,
  onOpenWeather,
  onOpenHistory,
  onOpenSolutionsHub,
  onAddReminder,
  onToggleReminder,
  onOpenProblemDetail,
}: HomeDashboardProps) {
  const [remTitle, setRemTitle] = useState('');
  const [remCrop, setRemCrop] = useState<CropId>(profile.primaryCrop || 'chilli');
  const [remDate, setRemDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });

  const weatherAlerts = weather
    ? getWeatherRiskProblems(profile.primaryCrop, weather.activeTriggers).slice(0, 3)
    : [];

  const handleReminderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!remTitle.trim()) return;
    await onAddReminder(remCrop, remTitle.trim(), remDate);
    setRemTitle('');
  };

  return (
    <div className="space-y-8">
      {/* Primary Farmer Hero + Camera CTA */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-medium text-green-800">
            {t(APP_TEXT.dashboard.greeting, language)}, {profile.farmerName} · {profile.village},{' '}
            {profile.district}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight headline-balance">
            {language === 'te'
              ? 'మీ పంట ఆరోగ్యాన్ని క్షణాల్లో పరీక్షించండి'
              : 'Diagnose Leaf Diseases, Weather Stress & Pests in Seconds'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
            {language === 'te'
              ? 'మిరప, పత్తి, వరి ఆకులు లేదా పురుగుల ఫోటో తీసి సేంద్రీయ మరియు రసాయన నివారణ పద్ధతులు పొందండి.'
              : 'Capture or upload a Chilli, Cotton, or Paddy photo for AI screening, organic IPM steps, and label-verified chemical care.'}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStartIdentify('disease', true, profile.primaryCrop)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 active:scale-[0.99] transition-all flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              {t(APP_TEXT.dashboard.cameraAction, language)}
            </button>
            <button
              type="button"
              onClick={() => onStartIdentify('disease', false, profile.primaryCrop)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#F0F5EE] text-green-900 font-semibold text-sm hover:bg-emerald-100/70 transition-colors flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              {t(APP_TEXT.dashboard.uploadAction, language)}
            </button>
            <button
              type="button"
              onClick={() => onStartIdentify('pest', false, profile.primaryCrop)}
              className="min-h-[48px] px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-800 font-semibold text-sm hover:border-green-500 transition-colors flex items-center gap-2"
            >
              <Bug className="w-4 h-4 text-amber-700" />
              {t(APP_TEXT.dashboard.pestAction, language)}
            </button>
          </div>
        </div>

        {/* Live Weather Summary Tile */}
        <div className="lg:col-span-5 bg-[#F0F5EE] border border-emerald-900/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-emerald-900/75">
                {weather ? weather.locationName : profile.district}
              </p>
              <h2 className="text-base font-bold text-slate-900">
                {t(APP_TEXT.dashboard.weatherAction, language)}
              </h2>
            </div>
            <button
              type="button"
              onClick={onOpenWeather}
              className="min-h-[38px] px-3 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-green-800 hover:bg-emerald-50 transition-colors whitespace-nowrap"
            >
              {language === 'te' ? 'పూర్తి వివరాలు' : 'Full Forecast'}
            </button>
          </div>

          {weather ? (
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                <p className="text-[11px] text-slate-500">{t(APP_TEXT.weather.temp, language)}</p>
                <p className="font-mono-nums text-lg font-bold text-slate-900 mt-0.5">
                  {weather.temperatureC}°C
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                <p className="text-[11px] text-slate-500">{t(APP_TEXT.weather.humidity, language)}</p>
                <p className="font-mono-nums text-lg font-bold text-slate-900 mt-0.5">
                  {weather.humidityPercent}%
                </p>
              </div>
              <div className="bg-white rounded-xl p-3 border border-slate-200/80">
                <p className="text-[11px] text-slate-500">{t(APP_TEXT.weather.rainfall, language)}</p>
                <p className="font-mono-nums text-lg font-bold text-slate-900 mt-0.5">
                  {weather.rainfallMm} mm
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-600">
              {language === 'te'
                ? 'స్థానిక వాతావరణ వివరాలు లోడ్ అవుతున్నాయి...'
                : 'Loading live meteorological data...'}
            </p>
          )}

          {weatherAlerts.length > 0 && (
            <div className="pt-2 border-t border-emerald-900/10 space-y-1.5">
              <p className="text-xs font-semibold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                {language === 'te'
                  ? `ముందస్తు వాతావరణ సూచన (${t(APP_TEXT.crops[profile.primaryCrop].short, language)}):`
                  : `Weather risk alert (${t(APP_TEXT.crops[profile.primaryCrop].short, language)}):`}
              </p>
              <div className="flex flex-wrap gap-2">
                {weatherAlerts.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenProblemDetail(item.id)}
                    className="text-xs font-medium text-green-900 underline decoration-green-700/40 hover:decoration-green-700 text-left"
                  >
                    {language === 'te' ? item.nameTe : item.nameEn}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3 Attractive Real-Photo Crop Selection Cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-slate-900">
            {t(APP_TEXT.dashboard.selectCropTitle, language)}
          </h2>
          <span className="text-xs text-slate-500">
            {language === 'te' ? '3 ప్రధాన పంటలు' : '3 Major Crops'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CROP_META.map((crop) => (
            <div
              key={crop.id}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between hover:border-green-600 transition-colors"
            >
              <div>
                <div className="relative h-48 bg-emerald-950">
                  <img
                    src={crop.imageUrl}
                    alt={crop.nameEn}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <p className="text-[11px] text-emerald-200 font-medium">
                      {crop.botanicalName} · {language === 'te' ? crop.seasonTe : crop.seasonEn}
                    </p>
                    <h3 className="text-lg font-bold">
                      {language === 'te' ? crop.nameTe : crop.nameEn}
                    </h3>
                  </div>
                </div>
                <p className="p-4 text-sm text-slate-600 leading-relaxed">
                  {language === 'te' ? crop.descriptionTe : crop.descriptionEn}
                </p>
              </div>

              <div className="px-4 pb-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCropGuide(crop.id)}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-green-700 text-white text-xs sm:text-sm font-semibold hover:bg-green-800 transition-colors whitespace-nowrap"
                >
                  {language === 'te' ? 'వ్యాధులు చూడండి' : 'Open Crop Guide'}
                </button>
                <button
                  type="button"
                  onClick={() => onStartIdentify('disease', false, crop.id)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#F0F5EE] text-green-900 text-xs font-semibold hover:bg-emerald-100 transition-colors whitespace-nowrap"
                >
                  {language === 'te' ? 'స్కాన్' : 'Scan'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Solution & Tool Hubs (Organic, Chemical, Prevention, History, Weather) */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">
          {t(APP_TEXT.dashboard.quickActionsTitle, language)}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <button
            type="button"
            onClick={() => onOpenSolutionsHub('organic')}
            className="text-left p-5 bg-white border border-slate-200 rounded-2xl hover:border-green-600 transition-colors space-y-2 min-h-[120px]"
          >
            <Sprout className="w-6 h-6 text-green-700" />
            <h3 className="font-bold text-sm text-slate-900">
              {t(APP_TEXT.dashboard.organicHub, language)}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'te'
                ? 'వేప నూనె, ట్రైకోడెర్మా, జీవ నియంత్రణ'
                : 'Neem, Trichoderma & biocontrol IPM'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenSolutionsHub('chemical')}
            className="text-left p-5 bg-white border border-slate-200 rounded-2xl hover:border-green-600 transition-colors space-y-2 min-h-[120px]"
          >
            <FlaskConical className="w-6 h-6 text-emerald-800" />
            <h3 className="font-bold text-sm text-slate-900">
              {t(APP_TEXT.dashboard.chemicalHub, language)}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'te'
                ? 'ఆమోదిత మోతాదు & వేచి ఉండే సమయం'
                : 'Label-verified actives & harvest PHI'}
            </p>
          </button>

          <button
            type="button"
            onClick={() => onOpenSolutionsHub('prevention')}
            className="text-left p-5 bg-white border border-slate-200 rounded-2xl hover:border-green-600 transition-colors space-y-2 min-h-[120px]"
          >
            <ShieldCheck className="w-6 h-6 text-green-700" />
            <h3 className="font-bold text-sm text-slate-900">
              {t(APP_TEXT.dashboard.preventionHub, language)}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'te'
                ? 'పంట మార్పిడి, డ్రైనేజీ, నారు రక్షణ'
                : 'Crop rotation, drainage & clean seed'}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenWeather}
            className="text-left p-5 bg-white border border-slate-200 rounded-2xl hover:border-green-600 transition-colors space-y-2 min-h-[120px]"
          >
            <CloudRain className="w-6 h-6 text-sky-700" />
            <h3 className="font-bold text-sm text-slate-900">
              {t(APP_TEXT.dashboard.weatherAction, language)}
            </h3>
            <p className="text-xs text-slate-500">
              {language === 'te'
                ? 'తేమ, వర్షం, ఉష్ణోగ్రత హెచ్చరికలు'
                : 'Humidity, rainfall & heat risk alerts'}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenHistory}
            className="text-left p-5 bg-white border border-slate-200 rounded-2xl hover:border-green-600 transition-colors space-y-2 min-h-[120px]"
          >
            <History className="w-6 h-6 text-green-700" />
            <h3 className="font-bold text-sm text-slate-900">
              {t(APP_TEXT.dashboard.historyAction, language)}
            </h3>
            <p className="text-xs text-slate-500 font-mono-nums">
              {history.length}{' '}
              {language === 'te' ? 'నివేదికలు సేవ్ అయ్యాయి' : 'saved scan reports'}
            </p>
          </button>
        </div>
      </section>

      {/* Notifications, Alerts & Follow-up Crop Inspection Reminders */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-green-700" />
              {t(APP_TEXT.dashboard.alertsTitle, language)}
            </h2>
            <span className="text-xs text-slate-500">
              {language === 'te' ? 'పొలం హెచ్చరికలు' : 'Field Advisories'}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            <div className="py-3">
              <p className="text-xs font-semibold text-amber-800">
                {language === 'te' ? 'వాతావరణ వ్యాధి ప్రమాదం' : 'Weather Risk Alert'}
              </p>
              <p className="text-sm text-slate-700 mt-1">
                {weather && weather.humidityPercent >= 75
                  ? language === 'te'
                    ? `${weather.district} లో తేమ ${weather.humidityPercent}% ఉన్నందున ఆకు మచ్చ, బూడిద తెగులు మరియు దోమపోటు గమనించండి.`
                    : `Humidity is ${weather.humidityPercent}% in ${weather.district} — scout for fungal leaf spots, mildew, and sheath blight.`
                  : language === 'te'
                  ? 'పొడి/వెచ్చని వాతావరణంలో తెల్లదోమ, తామర పురుగులు మరియు నల్లి కోసం ఆకుల అడుగుభాగాన్ని తనిఖీ చేయండి.'
                  : 'In warm dry spells, inspect leaf undersides for whiteflies, thrips, and spider mites.'}
              </p>
            </div>
            <div className="py-3">
              <p className="text-xs font-semibold text-green-800">
                {language === 'te' ? 'వారపు పొలం తనిఖీ సూచన' : 'Weekly Crop Inspection Reminder'}
              </p>
              <p className="text-sm text-slate-700 mt-1">
                {language === 'te'
                  ? 'వారానికి రెండుసార్లు ఉదయం పూట పొలం నాలుగు మూలల్లో 20 మొక్కలను పరిశీలించండి.'
                  : 'Inspect 20 plants diagonally across your plot twice weekly before deciding on any spray.'}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Follow-up Reminders */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Leaf className="w-4 h-4 text-green-700" />
            {language === 'te' ? 'తదుపరి పంట తనిఖీ రిమైండర్లు' : 'Follow-Up Inspection Reminders'}
          </h2>

          <form onSubmit={handleReminderSubmit} className="flex flex-col sm:flex-row gap-2">
            <select
              value={remCrop}
              onChange={(e) => setRemCrop(e.target.value as CropId)}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-[#F8FAF7] text-xs font-semibold text-slate-800"
            >
              <option value="chilli">{t(APP_TEXT.crops.chilli.short, language)}</option>
              <option value="cotton">{t(APP_TEXT.crops.cotton.short, language)}</option>
              <option value="paddy">{t(APP_TEXT.crops.paddy.short, language)}</option>
            </select>
            <input
              type="text"
              value={remTitle}
              onChange={(e) => setRemTitle(e.target.value)}
              placeholder={
                language === 'te'
                  ? 'ఉదా: వరి మొవ్వు చచ్చు తనిఖీ'
                  : 'e.g. Check yellow sticky traps'
              }
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm"
            />
            <input
              type="date"
              value={remDate}
              onChange={(e) => setRemDate(e.target.value)}
              className="min-h-[44px] px-3 rounded-xl border border-slate-200 bg-[#F8FAF7] text-xs font-mono-nums"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-green-700 text-white text-xs font-semibold hover:bg-green-800 flex items-center justify-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {language === 'te' ? 'జోడించు' : 'Add'}
            </button>
          </form>

          {reminders.length === 0 ? (
            <p className="text-xs text-slate-500">
              {language === 'te'
                ? 'పంట తనిఖీ లేదా పిచికారీ తేదీలను గుర్తుంచుకోవడానికి రిమైండర్ జోడించండి.'
                : 'Add a follow-up inspection or spray check date above.'}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 max-h-48 overflow-y-auto">
              {reminders.map((rem) => (
                <li key={rem.id} className="py-2.5 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onToggleReminder(rem.id, !rem.completed)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 min-h-[40px]"
                  >
                    <CheckCircle2
                      className={`w-5 h-5 shrink-0 ${
                        rem.completed ? 'text-green-700' : 'text-slate-300'
                      }`}
                    />
                    <span
                      className={`text-sm truncate ${
                        rem.completed ? 'line-through text-slate-400' : 'text-slate-800 font-medium'
                      }`}
                    >
                      {rem.title}
                    </span>
                  </button>
                  <span className="text-xs text-slate-500 font-mono-nums whitespace-nowrap">
                    {t(APP_TEXT.crops[rem.crop].short, language)} · {rem.dueDate}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}