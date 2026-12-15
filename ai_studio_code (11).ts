import { useMemo, useState } from 'react';
import { BookOpen, Camera, FileText, Search } from 'lucide-react';
import {
  CROP_META,
  getProblemsByCrop,
  OFFICIAL_PDF_GUIDES,
} from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type { CropId, Language, ProblemCategory } from '../types/crop';
import { SymptomDiagram } from './SymptomDiagram';

interface CropsLibraryViewProps {
  language: Language;
  selectedCrop: CropId;
  onSelectCrop: (crop: CropId) => void;
  onOpenProblemDetail: (id: string) => void;
  onStartIdentifyForCrop: (crop: CropId, mode: 'disease' | 'pest') => void;
}

type CategoryFilter = 'all' | 'Fungal' | 'Bacterial' | 'Viral' | 'Pests' | 'Weather & Soil';

export function CropsLibraryView({
  language,
  selectedCrop,
  onSelectCrop,
  onOpenProblemDetail,
  onStartIdentifyForCrop,
}: CropsLibraryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');

  const activeMeta = CROP_META.find((c) => c.id === selectedCrop) || CROP_META[0];
  const pdfGuide = OFFICIAL_PDF_GUIDES[selectedCrop];

  const problems = useMemo(() => {
    const cropList = getProblemsByCrop(selectedCrop);
    return cropList.filter((item) => {
      const matchesCategory =
        categoryFilter === 'all'
          ? true
          : categoryFilter === 'Pests'
          ? item.category === 'Insect Pest' || item.category === 'Mite Pest'
          : item.category === categoryFilter;

      const q = searchQuery.trim().toLowerCase();
      if (!q) return matchesCategory;

      const hay = `${item.nameEn} ${item.nameTe} ${item.scientificName} ${item.symptomsEn.join(' ')} ${item.symptomsTe.join(' ')}`.toLowerCase();
      return matchesCategory && hay.includes(q);
    });
  }, [selectedCrop, categoryFilter, searchQuery]);

  const filterButtons: Array<{ id: CategoryFilter; en: string; te: string }> = [
    { id: 'all', en: 'All', te: 'అన్నీ' },
    { id: 'Fungal', en: 'Fungal', te: 'శిలీంధ్ర' },
    { id: 'Bacterial', en: 'Bacterial', te: 'బ్యాక్టీరియా' },
    { id: 'Viral', en: 'Viral', te: 'వైరస్' },
    { id: 'Pests', en: 'Insects & Mites', te: 'పురుగులు & నల్లి' },
    { id: 'Weather & Soil', en: 'Weather & Soil', te: 'వాతావరణ & నేల' },
  ];

  return (
    <div className="space-y-6">
      {/* Crop Switcher Strip */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CROP_META.map((crop) => {
          const active = crop.id === selectedCrop;
          return (
            <button
              key={crop.id}
              type="button"
              onClick={() => {
                onSelectCrop(crop.id);
                setCategoryFilter('all');
              }}
              className={`text-left rounded-2xl overflow-hidden border transition-all flex items-center gap-4 p-3 min-h-[88px] ${
                active
                  ? 'bg-green-700 border-green-700 text-white shadow-sm'
                  : 'bg-white border-slate-200 text-slate-900 hover:border-green-500'
              }`}
            >
              <img
                src={crop.imageUrl}
                alt={crop.nameEn}
                referrerPolicy="no-referrer"
                className="w-20 h-16 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <p
                  className={`text-[11px] font-medium ${
                    active ? 'text-emerald-100' : 'text-slate-500'
                  }`}
                >
                  {crop.botanicalName}
                </p>
                <p className="text-base font-bold truncate">
                  {language === 'te' ? crop.nameTe : crop.nameEn}
                </p>
                <p
                  className={`text-xs font-mono-nums mt-0.5 ${
                    active ? 'text-emerald-100' : 'text-green-800'
                  }`}
                >
                  {getProblemsByCrop(crop.id).length}{' '}
                  {language === 'te' ? 'సమస్యలు' : 'conditions'}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Crop Header & Reference PDF Guide Link */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-green-800">
            {language === 'te' ? activeMeta.seasonTe : activeMeta.seasonEn}
          </p>
          <h1 className="text-2xl font-bold text-slate-900">
            {language === 'te' ? activeMeta.nameTe : activeMeta.nameEn}{' '}
            {language === 'te' ? 'వ్యాధులు & పురుగుల డేటాబేస్' : 'Disease & Pest Database'}
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            {language === 'te' ? activeMeta.descriptionTe : activeMeta.descriptionEn}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onStartIdentifyForCrop(selectedCrop, 'disease')}
            className="min-h-[44px] px-4 rounded-xl bg-green-700 text-white text-xs sm:text-sm font-semibold hover:bg-green-800 flex items-center gap-2 whitespace-nowrap"
          >
            <Camera className="w-4 h-4" />
            {language === 'te' ? 'ఫోటోతో గుర్తించండి' : 'Scan This Crop'}
          </button>
          <a
            href={pdfGuide.path}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 text-xs sm:text-sm font-semibold hover:bg-emerald-100 flex items-center gap-2 whitespace-nowrap"
          >
            <FileText className="w-4 h-4" />
            {language === 'te' ? 'అధికారిక PDF గైడ్' : 'ICAR Reference PDF'}
          </a>
        </div>
      </div>

      {/* Search & Category Filters */}
      <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'te'
                ? 'వ్యాధి పేరు లేదా లక్షణాలతో వెతకండి...'
                : 'Search disease, pest, or symptom...'
            }
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 focus:outline-none focus:border-green-700"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setCategoryFilter(btn.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                categoryFilter === btn.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-green-600'
              }`}
            >
              {language === 'te' ? btn.te : btn.en}
            </button>
          ))}
        </div>
      </div>

      {/* Disease & Pest Grid */}
      {problems.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
          <p className="text-sm text-slate-600">
            {language === 'te'
              ? 'మీరు వెతికిన వ్యాధి లేదా పురుగు కనిపించలేదు.'
              : 'No matching diseases or pests found for this filter.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {problems.map((problem) => {
            const title = language === 'te' ? problem.nameTe : problem.nameEn;
            const catLabel = t(APP_TEXT.categories[problem.category as ProblemCategory], language);
            const firstSymptom =
              language === 'te' ? problem.symptomsTe[0] : problem.symptomsEn[0];

            return (
              <article
                key={problem.id}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col justify-between gap-4 hover:border-green-600 transition-colors"
              >
                <div className="space-y-3">
                  <SymptomDiagram
                    crop={problem.crop}
                    category={problem.category}
                    pattern={problem.visualPattern}
                    title={title}
                    compact
                  />

                  <div className="space-y-1.5">
                    <p className="text-xs text-slate-500">
                      {catLabel} · {problem.scientificName}
                    </p>
                    <h2 className="text-base font-bold text-slate-900 leading-snug">
                      {title}
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {firstSymptom}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenProblemDetail(problem.id)}
                  className="w-full min-h-[44px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 font-semibold text-xs sm:text-sm hover:bg-green-700 hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <BookOpen className="w-4 h-4" />
                  {language === 'te' ? 'పూర్తి వివరాలు & నివారణ' : 'View Symptoms & Treatment'}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}