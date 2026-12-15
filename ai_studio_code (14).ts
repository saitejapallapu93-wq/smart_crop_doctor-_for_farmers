import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CloudRain,
  Droplets,
  Navigation,
  RefreshCw,
  Thermometer,
  Wind,
} from 'lucide-react';
import { FARMING_DISTRICTS, getWeatherRiskProblems } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type { CropId, Language, WeatherSnapshot } from '../types/crop';

interface WeatherViewProps {
  language: Language;
  weather: WeatherSnapshot | null;
  selectedDistrict: string;
  loading: boolean;
  errorMsg: string | null;
  onChangeDistrict: (district: string) => void;
  onUseGpsLocation: () => void;
  onRefresh: () => void;
  onOpenProblemDetail: (id: string) => void;
}

export function WeatherView({
  language,
  weather,
  selectedDistrict,
  loading,
  errorMsg,
  onChangeDistrict,
  onUseGpsLocation,
  onRefresh,
  onOpenProblemDetail,
}: WeatherViewProps) {
  const [selectedCrop, setSelectedCrop] = useState<CropId>('chilli');

  const risks = weather
    ? getWeatherRiskProblems(selectedCrop, weather.activeTriggers)
    : [];

  return (
    <div className="space-y-6">
      {/* Header & District Selector */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
              {t(APP_TEXT.weather.title, language)}
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              {t(APP_TEXT.weather.subtitle, language)}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              value={selectedDistrict}
              onChange={(e) => onChangeDistrict(e.target.value)}
              aria-label={t(APP_TEXT.weather.districtLabel, language)}
              className="min-h-[44px] px-3.5 rounded-xl border border-slate-200 bg-[#F8FAF7] text-sm font-medium text-slate-900"
            >
              {FARMING_DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.name} ({d.state})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={onUseGpsLocation}
              className="min-h-[44px] px-3.5 rounded-xl bg-[#F0F5EE] text-green-900 text-xs font-semibold hover:bg-emerald-100 flex items-center gap-1.5"
            >
              <Navigation className="w-3.5 h-3.5" />
              {language === 'te' ? 'నా లొకేషన్' : 'Use GPS'}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              className="min-h-[44px] px-4 rounded-xl bg-green-700 text-white text-xs font-semibold hover:bg-green-800 flex items-center gap-1.5 disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {t(APP_TEXT.weather.refreshBtn, language)}
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-800">
            {errorMsg}
          </div>
        )}

        {/* Weather Metric Cards */}
        {weather && (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-slate-200/80 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Thermometer className="w-4 h-4 text-amber-600" />
                {t(APP_TEXT.weather.temp, language)}
              </p>
              <p className="font-mono-nums text-2xl font-bold text-slate-900">
                {weather.temperatureC}°C
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-slate-200/80 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Droplets className="w-4 h-4 text-sky-600" />
                {t(APP_TEXT.weather.humidity, language)}
              </p>
              <p className="font-mono-nums text-2xl font-bold text-slate-900">
                {weather.humidityPercent}%
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-slate-200/80 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <CloudRain className="w-4 h-4 text-blue-700" />
                {t(APP_TEXT.weather.rainfall, language)}
              </p>
              <p className="font-mono-nums text-2xl font-bold text-slate-900">
                {weather.rainfallMm} mm
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8FAF7] border border-slate-200/80 space-y-1">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Wind className="w-4 h-4 text-emerald-700" />
                {t(APP_TEXT.weather.wind, language)}
              </p>
              <p className="font-mono-nums text-2xl font-bold text-slate-900">
                {weather.windKmh} km/h
              </p>
            </div>

            <div className="col-span-2 lg:col-span-1 p-4 rounded-2xl bg-[#F0F5EE] border border-emerald-900/10 space-y-1">
              <p className="text-xs text-emerald-900/75">
                {t(APP_TEXT.weather.condition, language)}
              </p>
              <p className="text-base font-bold text-slate-900">
                {language === 'te' ? weather.conditionTe : weather.conditionEn}
              </p>
              <p className="text-[11px] text-slate-500 truncate">{weather.locationName}</p>
            </div>
          </div>
        )}
      </section>

      {/* Crop-Specific Weather Risk Alerts */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {t(APP_TEXT.weather.riskTitle, language)}
            </h2>
            <p className="text-xs text-amber-800 mt-1 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
              {language === 'te'
                ? 'ఇవి వాతావరణ ఆధారిత ముందస్తు హెచ్చరికలు మాత్రమే — నిర్ధారణ కోసం ఆకు ఫోటో పరీక్ష చేయండి.'
                : 'Preventive weather alerts only — confirm symptoms on leaves or pests before taking spray action.'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-[#F0F5EE] rounded-xl shrink-0">
            {(['chilli', 'cotton', 'paddy'] as CropId[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCrop(c)}
                className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedCrop === c
                    ? 'bg-white text-green-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t(APP_TEXT.crops[c].short, language)}
              </button>
            ))}
          </div>
        </div>

        {risks.length === 0 ? (
          <p className="text-sm text-slate-600">
            {language === 'te'
              ? 'ప్రస్తుత వాతావరణంలో ఈ పంటకు తీవ్రమైన ప్రమాద సూచనలు లేవు.'
              : 'No elevated weather-driven risks flagged right now for this crop.'}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {risks.map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-2xl border border-slate-200 bg-[#F8FAF7] flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-amber-800">
                    {language === 'te' ? 'వాతావరణ ప్రమాద హెచ్చరిక' : 'Possible Weather Risk'} ·{' '}
                    {t(APP_TEXT.categories[item.category], language)}
                  </p>
                  <h3 className="text-base font-bold text-slate-900">
                    {language === 'te' ? item.nameTe : item.nameEn}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {language === 'te' ? item.weatherRelationTe : item.weatherRelationEn}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProblemDetail(item.id)}
                  className="min-h-[42px] px-4 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-green-900 hover:border-green-600 inline-flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  {language === 'te' ? 'ముందస్తు నివారణ చూడండి' : 'View Prevention & Treatment'}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}