import { useState } from 'react';
import { ArrowLeft, BookOpen, FlaskConical, ShieldCheck, Sprout } from 'lucide-react';
import { getProblemsByCrop } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type { CropId, Language } from '../types/crop';

interface SolutionsHubViewProps {
  language: Language;
  initialMode: 'organic' | 'chemical' | 'prevention';
  onBack: () => void;
  onOpenProblemDetail: (id: string) => void;
}

export function SolutionsHubView({
  language,
  initialMode,
  onBack,
  onOpenProblemDetail,
}: SolutionsHubViewProps) {
  const [mode, setMode] = useState<'organic' | 'chemical' | 'prevention'>(initialMode);
  const [crop, setCrop] = useState<CropId>('chilli');

  const items = getProblemsByCrop(crop);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:border-green-600 inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          {t(APP_TEXT.detail.back, language)}
        </button>

        <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => setMode('organic')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              mode === 'organic' ? 'bg-green-700 text-white' : 'text-slate-700'
            }`}
          >
            <Sprout className="w-3.5 h-3.5" />
            {t(APP_TEXT.dashboard.organicHub, language)}
          </button>
          <button
            type="button"
            onClick={() => setMode('chemical')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              mode === 'chemical' ? 'bg-green-700 text-white' : 'text-slate-700'
            }`}
          >
            <FlaskConical className="w-3.5 h-3.5" />
            {t(APP_TEXT.dashboard.chemicalHub, language)}
          </button>
          <button
            type="button"
            onClick={() => setMode('prevention')}
            className={`min-h-[40px] px-3.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              mode === 'prevention' ? 'bg-green-700 text-white' : 'text-slate-700'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {t(APP_TEXT.dashboard.preventionHub, language)}
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {mode === 'organic'
              ? t(APP_TEXT.dashboard.organicHub, language)
              : mode === 'chemical'
              ? t(APP_TEXT.dashboard.chemicalHub, language)
              : t(APP_TEXT.dashboard.preventionHub, language)}
          </h1>
          <div className="flex gap-1.5 p-1 bg-[#F0F5EE] rounded-xl">
            {(['chilli', 'cotton', 'paddy'] as CropId[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCrop(c)}
                className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold ${
                  crop === c ? 'bg-white text-green-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                {t(APP_TEXT.crops[c].short, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {items.map((item) => (
            <div key={item.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-bold text-base text-slate-900">
                  {language === 'te' ? item.nameTe : item.nameEn}
                </h2>
                {mode === 'organic' && (
                  <p className="text-sm text-slate-600">
                    {language === 'te'
                      ? item.organicSolutions[0]?.detailsTe
                      : item.organicSolutions[0]?.detailsEn}
                  </p>
                )}
                {mode === 'chemical' && (
                  <p className="text-sm text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {item.chemicalSolution.activeIngredient}
                    </span>{' '}
                    — {language === 'te' ? item.chemicalSolution.dosageTe : item.chemicalSolution.dosageEn}
                  </p>
                )}
                {mode === 'prevention' && (
                  <p className="text-sm text-slate-600">
                    {(language === 'te' ? item.preventionTe : item.preventionEn).join(' · ')}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onOpenProblemDetail(item.id)}
                className="min-h-[42px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 text-xs font-semibold hover:bg-green-700 hover:text-white transition-colors inline-flex items-center gap-1.5 shrink-0"
              >
                <BookOpen className="w-3.5 h-3.5" />
                {language === 'te' ? 'వివరాలు' : 'Full Guide'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}