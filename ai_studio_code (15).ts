import { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Camera,
  CheckCircle2,
  Save,
  Trash2,
} from 'lucide-react';
import { APP_TEXT, getCropLabel, t } from '../data/translations';
import type { DiagnosisHistoryItem, Language } from '../types/crop';

interface HistoryViewProps {
  language: Language;
  history: DiagnosisHistoryItem[];
  onUpdateNote: (id: string, note: string) => Promise<void>;
  onDeleteRecord: (id: string) => Promise<void>;
  onOpenProblemDetail: (id: string) => void;
  onStartNewScan: () => void;
}

export function HistoryView({
  language,
  history,
  onUpdateNote,
  onDeleteRecord,
  onOpenProblemDetail,
  onStartNewScan,
}: HistoryViewProps) {
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const handleSave = async (id: string, currentNote: string) => {
    setSavingId(id);
    try {
      await onUpdateNote(id, draftNotes[id] ?? currentNote);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {t(APP_TEXT.history.title, language)}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {language === 'te'
              ? 'మీరు అప్‌లోడ్ చేసిన పంట ఫోటోలు, ఫలితాలు మరియు పరిష్కార నివేదికలు.'
              : 'Previously analyzed leaf and pest photographs, diagnoses, and recommended treatments.'}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewScan}
          className="min-h-[44px] px-5 rounded-xl bg-green-700 text-white text-sm font-semibold hover:bg-green-800 inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Camera className="w-4 h-4" />
          {language === 'te' ? 'కొత్త పరీక్ష' : 'New Photo Scan'}
        </button>
      </div>

      {history.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
          <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
            {t(APP_TEXT.history.empty, language)}
          </p>
          <button
            type="button"
            onClick={onStartNewScan}
            className="min-h-[44px] px-5 rounded-xl bg-green-700 text-white text-sm font-semibold hover:bg-green-800 inline-flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            {t(APP_TEXT.dashboard.cameraAction, language)}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {history.map((item) => {
            const noteVal = draftNotes[item.id] ?? item.notes;
            const dateStr = new Date(item.createdAtMs).toLocaleDateString(
              language === 'te' ? 'te-IN' : 'en-IN',
              { day: 'numeric', month: 'short', year: 'numeric' }
            );

            return (
              <article
                key={item.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col sm:flex-row gap-4">
                  {item.imageThumbDataUrl ? (
                    <img
                      src={item.imageThumbDataUrl}
                      alt={item.diseaseName}
                      className="w-full sm:w-32 h-32 rounded-xl object-cover bg-slate-100 shrink-0"
                    />
                  ) : (
                    <div className="w-full sm:w-32 h-32 rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-400 shrink-0">
                      No preview
                    </div>
                  )}

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500 font-mono-nums">
                        {getCropLabel(item.crop, language)} · {dateStr}
                      </span>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(item.id)}
                        aria-label="Delete record"
                        className="min-h-[36px] min-w-[36px] rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <h2 className="text-base font-bold text-slate-900">
                      {language === 'te' ? item.diseaseNameTe : item.diseaseName}
                    </h2>

                    <div className="flex items-center gap-2 text-xs">
                      {item.isConfirmed ? (
                        <span className="text-green-800 font-semibold inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {language === 'te' ? 'గుర్తించబడింది' : 'Identified'} ({item.confidence}%)
                        </span>
                      ) : (
                        <span className="text-amber-800 font-semibold inline-flex items-center gap-1">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          {language === 'te'
                            ? 'స్పష్టమైన ఫోటో అవసరం'
                            : 'Unclear / Low Confidence'}
                        </span>
                      )}
                    </div>

                    {item.organicSummary && (
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {item.organicSummary}
                      </p>
                    )}
                  </div>
                </div>

                {/* Editable Field Notes & Full Guide Link */}
                <div className="pt-3 border-t border-slate-100 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) =>
                        setDraftNotes((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      placeholder={t(APP_TEXT.history.notesPlaceholder, language)}
                      className="flex-1 min-h-[40px] px-3 rounded-xl border border-slate-200 bg-[#F8FAF7] text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => handleSave(item.id, item.notes)}
                      disabled={savingId === item.id}
                      className="min-h-[40px] px-3.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 inline-flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      {t(APP_TEXT.history.saveNotes, language)}
                    </button>
                  </div>

                  {item.diseaseId && item.diseaseId !== 'unknown' && (
                    <button
                      type="button"
                      onClick={() => onOpenProblemDetail(item.diseaseId)}
                      className="w-full min-h-[40px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 text-xs font-semibold hover:bg-green-700 hover:text-white transition-colors inline-flex items-center justify-center gap-1.5"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      {t(APP_TEXT.identify.viewFullGuide, language)}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}