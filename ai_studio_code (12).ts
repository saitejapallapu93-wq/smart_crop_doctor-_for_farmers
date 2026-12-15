import {
  ArrowLeft,
  Bug,
  CloudRain,
  FlaskConical,
  ShieldCheck,
  Sprout,
} from 'lucide-react';
import { getProblemById } from '../data/cropsData';
import { APP_TEXT, getCropLabel, t } from '../data/translations';
import type { Language } from '../types/crop';
import { SymptomDiagram } from './SymptomDiagram';

interface DiseaseDetailPageProps {
  problemId: string;
  language: Language;
  onBack: () => void;
}

export function DiseaseDetailPage({
  problemId,
  language,
  onBack,
}: DiseaseDetailPageProps) {
  const problem = getProblemById(problemId);

  if (!problem) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
        <p className="text-sm text-slate-600">
          {language === 'te' ? 'వ్యాధి వివరాలు లభించలేదు.' : 'Disease entry not found.'}
        </p>
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-5 rounded-xl bg-green-700 text-white text-sm font-semibold"
        >
          {t(APP_TEXT.detail.back, language)}
        </button>
      </div>
    );
  }

  const title = language === 'te' ? problem.nameTe : problem.nameEn;
  const symptoms = language === 'te' ? problem.symptomsTe : problem.symptomsEn;
  const causes = language === 'te' ? problem.causesTe : problem.causesEn;
  const weatherText =
    language === 'te' ? problem.weatherRelationTe : problem.weatherRelationEn;
  const insectText =
    language === 'te' ? problem.insectRelationshipTe : problem.insectRelationshipEn;
  const prevention = language === 'te' ? problem.preventionTe : problem.preventionEn;
  const chem = problem.chemicalSolution;

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="min-h-[44px] px-4 rounded-xl bg-white border border-slate-200 text-slate-800 text-sm font-semibold hover:border-green-600 inline-flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" />
        {t(APP_TEXT.detail.back, language)}
      </button>

      {/* 1. Disease Photograph / Diagnostic Visual + 2. Name + 3. Crop + 4. Category */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-5">
          <SymptomDiagram
            crop={problem.crop}
            category={problem.category}
            pattern={problem.visualPattern}
            title={title}
          />
        </div>
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-medium text-green-800">
            {getCropLabel(problem.crop, language)} ·{' '}
            {t(APP_TEXT.categories[problem.category], language)}
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
            {title}
          </h1>
          <p className="text-sm text-slate-500">
            {problem.scientificName}
          </p>
          <p className="text-xs text-slate-500 pt-1">
            {language === 'te' ? problem.nameEn : problem.nameTe}
          </p>
        </div>
      </section>

      {/* 5. Symptoms & 6. Main Causes */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t(APP_TEXT.detail.symptoms, language)}
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
            {symptoms.map((s, idx) => (
              <li key={idx}>{s}</li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
          <h2 className="text-lg font-bold text-slate-900">
            {t(APP_TEXT.detail.causes, language)}
          </h2>
          <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
            {causes.map((c, idx) => (
              <li key={idx}>{c}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Weather Conditions & 8. Insect or Pest Relationship */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <CloudRain className="w-5 h-5 text-sky-700" />
            {t(APP_TEXT.detail.weather, language)}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{weatherText}</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-2.5">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Bug className="w-5 h-5 text-amber-700" />
            {t(APP_TEXT.detail.insect, language)}
          </h2>
          <p className="text-sm text-slate-700 leading-relaxed">{insectText}</p>
        </div>
      </section>

      {/* 9. Organic Management */}
      <section className="bg-[#F0F5EE] border border-emerald-900/10 rounded-3xl p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-bold text-green-950 flex items-center gap-2">
          <Sprout className="w-5 h-5 text-green-700" />
          {t(APP_TEXT.detail.organic, language)}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {problem.organicSolutions.map((sol, idx) => (
            <div key={idx} className="bg-white rounded-2xl p-5 border border-emerald-900/10 space-y-1.5">
              <h3 className="font-bold text-sm text-slate-900">
                {language === 'te' ? sol.titleTe : sol.titleEn}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {language === 'te' ? sol.detailsTe : sol.detailsEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Chemical Management (All 9 Safety & Label Fields) */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-emerald-800" />
            {t(APP_TEXT.detail.chemical, language)}
          </h2>
          <span className="text-xs font-medium text-slate-500">
            {language === 'te' ? chem.categoryTe : chem.categoryEn}
          </span>
        </div>

        <dl className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.activeIngredient, language)}
            </dt>
            <dd className="mt-1 font-semibold text-slate-900">{chem.activeIngredient}</dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.productCategory, language)}
            </dt>
            <dd className="mt-1 text-slate-800">
              {language === 'te' ? chem.categoryTe : chem.categoryEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.targetPestDisease, language)}
            </dt>
            <dd className="mt-1 text-slate-800">
              {language === 'te' ? chem.targetTe : chem.targetEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.approvedCrop, language)}
            </dt>
            <dd className="mt-1 text-slate-800">
              {language === 'te' ? chem.approvedCropTe : chem.approvedCropEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100 md:col-span-2">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.dosage, language)}
            </dt>
            <dd className="mt-1 font-medium text-slate-900 font-mono-nums">
              {language === 'te' ? chem.dosageTe : chem.dosageEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.method, language)}
            </dt>
            <dd className="mt-1 text-slate-800">
              {language === 'te' ? chem.methodTe : chem.methodEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-[#F8FAF7] border border-slate-100">
            <dt className="text-xs font-semibold text-slate-500">
              {t(APP_TEXT.detail.waitingPeriod, language)}
            </dt>
            <dd className="mt-1 font-semibold text-amber-900 font-mono-nums">
              {language === 'te' ? chem.waitingPeriodTe : chem.waitingPeriodEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/70">
            <dt className="text-xs font-semibold text-amber-900">
              {t(APP_TEXT.detail.safety, language)}
            </dt>
            <dd className="mt-1 text-amber-950">
              {language === 'te' ? chem.safetyTe : chem.safetyEn}
            </dd>
          </div>
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/70">
            <dt className="text-xs font-semibold text-amber-900">
              {t(APP_TEXT.detail.labelVerification, language)}
            </dt>
            <dd className="mt-1 text-amber-950">
              {language === 'te' ? chem.labelNoteTe : chem.labelNoteEn}
            </dd>
          </div>
        </dl>
      </section>

      {/* 11. Prevention Methods */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3">
        <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-green-700" />
          {t(APP_TEXT.detail.prevention, language)}
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700 leading-relaxed">
          {prevention.map((p, idx) => (
            <li key={idx}>{p}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}