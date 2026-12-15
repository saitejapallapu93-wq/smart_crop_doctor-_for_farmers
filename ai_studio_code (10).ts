import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bug,
  Camera,
  CheckCircle2,
  Leaf,
  Loader2,
  RefreshCw,
  Upload,
  X,
} from 'lucide-react';
import { APP_IMAGES } from '../data/cropsData';
import { APP_TEXT, t } from '../data/translations';
import type {
  AIDiagnosisResponse,
  CropId,
  DiagnosisHistoryItem,
  Language,
} from '../types/crop';

interface IdentifyViewProps {
  language: Language;
  initialMode: 'disease' | 'pest';
  initialCrop: CropId | 'auto';
  autoOpenCamera?: boolean;
  onSaveDiagnosis: (
    item: Omit<DiagnosisHistoryItem, 'id' | 'ownerId' | 'createdAtMs'>
  ) => Promise<void>;
  onOpenProblemDetail: (id: string) => void;
}

async function compressImageToDataUrl(
  fileOrBlob: Blob,
  maxDimension: number,
  quality: number
): Promise<{ dataUrl: string; base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        const base64 = dataUrl.split(',')[1] || '';
        resolve({ dataUrl, base64, mimeType: 'image/jpeg' });
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(fileOrBlob);
  });
}

export function IdentifyView({
  language,
  initialMode,
  initialCrop,
  autoOpenCamera = false,
  onSaveDiagnosis,
  onOpenProblemDetail,
}: IdentifyViewProps) {
  const [analysisMode, setAnalysisMode] = useState<'disease' | 'pest'>(initialMode);
  const [selectedCrop, setSelectedCrop] = useState<CropId | 'auto'>(initialCrop);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [uploadBase64, setUploadBase64] = useState<string | null>(null);
  const [thumbDataUrl, setThumbDataUrl] = useState<string>('');
  const [analyzing, setAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<AIDiagnosisResponse | null>(null);

  // Live WebRTC camera stream state
  const [cameraOpen, setCameraOpen] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const nativeCameraInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setAnalysisMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setSelectedCrop(initialCrop);
  }, [initialCrop]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraOpen(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const openCamera = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      nativeCameraInputRef.current?.click();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      }, 60);
    } catch {
      // Fallback to native file camera input if browser/iframe blocks direct stream
      nativeCameraInputRef.current?.click();
    }
  };

  useEffect(() => {
    if (autoOpenCamera) {
      void openCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenCamera]);

  const captureFromVideo = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      async (blob) => {
        if (!blob) return;
        stopCamera();
        await handleProcessedBlob(blob);
      },
      'image/jpeg',
      0.88
    );
  };

  const handleProcessedBlob = async (blob: Blob) => {
    setErrorMsg(null);
    setResult(null);
    try {
      const full = await compressImageToDataUrl(blob, 1024, 0.85);
      const thumb = await compressImageToDataUrl(blob, 360, 0.68);
      setPreviewDataUrl(full.dataUrl);
      setUploadBase64(full.base64);
      setThumbDataUrl(thumb.dataUrl);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process image.');
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await handleProcessedBlob(file);
    e.target.value = '';
  };

  const handleSampleLoad = async (
    sampleUrl: string,
    crop: CropId | 'auto',
    mode: 'disease' | 'pest'
  ) => {
    setSelectedCrop(crop);
    setAnalysisMode(mode);
    try {
      const resp = await fetch(sampleUrl);
      const blob = await resp.blob();
      await handleProcessedBlob(blob);
    } catch {
      setErrorMsg('Failed to load sample photo.');
    }
  };

  const handleAnalyze = async () => {
    if (!uploadBase64) return;
    setAnalyzing(true);
    setErrorMsg(null);
    setResult(null);

    try {
      const resp = await fetch('/api/identify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: uploadBase64,
          mimeType: 'image/jpeg',
          selectedCrop,
          analysisMode,
        }),
      });

      const data = (await resp.json()) as AIDiagnosisResponse & { error?: string };
      if (!resp.ok || data.error) {
        throw new Error(data.error || 'Identification service failed.');
      }
      setResult(data);

      // Save to History (confirmed or uncertain log for tracking)
      const saveCrop: CropId =
        data.cropId !== 'unknown'
          ? data.cropId
          : selectedCrop !== 'auto'
          ? selectedCrop
          : 'chilli';

      await onSaveDiagnosis({
        crop: saveCrop,
        analysisMode,
        imageThumbDataUrl: thumbDataUrl || previewDataUrl || '',
        cropDetected: data.cropDetected,
        diseaseId: data.matchedProblemId || 'unknown',
        diseaseName: data.diseaseNameEn,
        diseaseNameTe: data.diseaseNameTe,
        category: data.category,
        confidence: data.confidence,
        isConfirmed: data.isConfirmed,
        statusMessage: data.isConfirmed
          ? data.qualityFeedbackEn
          : 'Uncertain / Low confidence — clearer photograph requested',
        organicSummary: data.organicSummaryEn,
        chemicalSummary: data.chemicalSummaryEn,
        notes: '',
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to analyze photograph.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
            {t(APP_TEXT.identify.title, language)}
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
            {t(APP_TEXT.identify.subtitle, language)}
          </p>
        </div>

        {/* Mode & Crop Selection Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">
              {language === 'te' ? 'పరీక్ష రకం' : 'Scan Type'}
            </p>
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#F0F5EE] rounded-xl">
              <button
                type="button"
                onClick={() => setAnalysisMode('disease')}
                className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  analysisMode === 'disease'
                    ? 'bg-white text-green-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Leaf className="w-4 h-4 text-green-700" />
                {t(APP_TEXT.identify.modeDisease, language)}
              </button>
              <button
                type="button"
                onClick={() => setAnalysisMode('pest')}
                className={`min-h-[44px] px-3 rounded-lg text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                  analysisMode === 'pest'
                    ? 'bg-white text-green-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Bug className="w-4 h-4 text-amber-700" />
                {t(APP_TEXT.identify.modePest, language)}
              </button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 mb-2">
              {language === 'te' ? 'పంటను ఎంచుకోండి' : 'Crop Context'}
            </p>
            <div className="grid grid-cols-4 gap-1.5 p-1 bg-[#F0F5EE] rounded-xl">
              {(['auto', 'chilli', 'cotton', 'paddy'] as Array<CropId | 'auto'>).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setSelectedCrop(c)}
                  className={`min-h-[44px] px-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedCrop === c
                      ? 'bg-white text-green-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c === 'auto'
                    ? language === 'te'
                      ? 'ఆటో'
                      : 'Auto'
                    : t(APP_TEXT.crops[c].short, language)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Camera & Upload Area */}
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <input
          ref={nativeCameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {cameraOpen ? (
          <div className="relative rounded-2xl overflow-hidden bg-black border border-slate-300">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full max-h-[420px] object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={captureFromVideo}
                className="min-h-[48px] px-6 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 flex items-center gap-2 shadow-lg"
              >
                <Camera className="w-4 h-4" />
                {language === 'te' ? 'ఫోటో తీయండి' : 'Capture Photo'}
              </button>
              <button
                type="button"
                onClick={stopCamera}
                className="min-h-[48px] px-4 rounded-xl bg-white/90 text-slate-900 font-semibold text-sm flex items-center gap-1"
              >
                <X className="w-4 h-4" />
                {language === 'te' ? 'రద్దు' : 'Cancel'}
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-4">
              {previewDataUrl ? (
                <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
                  <img
                    src={previewDataUrl}
                    alt="Uploaded crop leaf or pest sample"
                    className="w-full max-h-80 object-contain mx-auto"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPreviewDataUrl(null);
                      setUploadBase64(null);
                      setResult(null);
                    }}
                    aria-label="Clear image"
                    className="absolute top-3 right-3 w-10 h-10 rounded-xl bg-white/90 text-slate-900 flex items-center justify-center shadow-sm hover:bg-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-emerald-700/30 rounded-2xl bg-[#F8FAF7] p-8 text-center space-y-4">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-green-800 flex items-center justify-center">
                    <Camera className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-slate-900 text-sm">
                      {language === 'te'
                        ? 'ఆకు, కాయ లేదా పురుగు ఫోటోను తీయండి లేదా అప్‌లోడ్ చేయండి'
                        : 'Capture a live camera photo or upload from gallery'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {language === 'te'
                        ? 'సూర్యకాంతిలో దగ్గరగా, స్పష్టంగా ఫోటో తీస్తే ఖచ్చితమైన ఫలితం వస్తుంది.'
                        : 'Hold phone steady in daylight 15–20 cm from the affected leaf or insect.'}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={openCamera}
                  className="min-h-[48px] px-4 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  {t(APP_TEXT.identify.captureCamera, language)}
                </button>
                <button
                  type="button"
                  onClick={() => galleryInputRef.current?.click()}
                  className="min-h-[48px] px-4 rounded-xl bg-[#F0F5EE] text-green-900 font-semibold text-sm hover:bg-emerald-100/80 transition-colors flex items-center justify-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  {t(APP_TEXT.identify.uploadGallery, language)}
                </button>
              </div>

              {previewDataUrl && (
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={analyzing}
                  className="w-full min-h-[50px] px-5 rounded-xl bg-slate-900 text-white font-semibold text-sm hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  {analyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {t(APP_TEXT.identify.analyzing, language)}
                    </>
                  ) : (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      {t(APP_TEXT.identify.analyzeBtn, language)}
                    </>
                  )}
                </button>
              )}

              {/* Quick Test Field Samples */}
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">
                  {language === 'te' ? 'లేదా నమూనా ఫోటోతో పరీక్షించండి:' : 'Or try with a field diagnostic sample:'}
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleSampleLoad(APP_IMAGES.diseaseSample, 'auto', 'disease')}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-green-600"
                  >
                    {language === 'te' ? 'ఆకు మచ్చ నమూనా' : 'Leaf Spot Sample'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSampleLoad(APP_IMAGES.pestSample, 'chilli', 'pest')}
                    className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:border-green-600"
                  >
                    {language === 'te' ? 'తెల్లదోమ / పురుగు నమూనా' : 'Whitefly & Pest Sample'}
                  </button>
                </div>
              </div>
            </div>

            {/* Diagnostic Result Panel */}
            <div className="lg:col-span-6">
              {errorMsg && (
                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
                  {errorMsg}
                </div>
              )}

              {!result && !analyzing && !errorMsg && (
                <div className="p-6 rounded-2xl bg-[#F8FAF7] border border-slate-200 space-y-3">
                  <h2 className="text-base font-bold text-slate-900">
                    {language === 'te' ? 'ఫలితం ఇక్కడ కనిపిస్తుంది' : 'AI Identification Output'}
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {language === 'te'
                      ? 'పంట పేరు, వ్యాధి/పురుగు పేరు, నిర్ధారణ శాతం, లక్షణాలు, కారణాలు, సేంద్రీయ మరియు రసాయన పరిష్కారాలు ఇక్కడ చూపబడతాయి.'
                      : 'Once analyzed, you will see detected crop, disease or pest category, confidence score, symptoms, possible causes, and recommended next steps.'}
                  </p>
                  <p className="text-xs text-slate-500">
                    {language === 'te'
                      ? 'గమనిక: ఫోటో అస్పష్టంగా ఉంటే నిర్ధారణ చూపబడదు — మరొక స్పష్టమైన ఫోటో అప్‌లోడ్ చేయమని కోరుతాము.'
                      : 'Safety rule: If confidence is low or the photo is blurry, confirmed diagnosis is withheld until a clearer photo is provided.'}
                  </p>
                </div>
              )}

              {result && (
                <div className="p-6 rounded-2xl border border-slate-200 bg-white space-y-5">
                  {!result.isConfirmed ? (
                    <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-3">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <h3 className="text-sm font-bold text-amber-950">
                            {language === 'te'
                              ? 'స్పష్టమైన నిర్ధారణ సాధ్యం కాలేదు'
                              : 'Unclear Image / Low Confidence'}
                          </h3>
                          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">
                            {t(APP_TEXT.identify.lowConfidenceWarning, language)}
                          </p>
                          <p className="text-xs text-amber-800 font-medium pt-1">
                            {language === 'te' ? result.qualityFeedbackTe : result.qualityFeedbackEn}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => galleryInputRef.current?.click()}
                        className="min-h-[42px] px-4 rounded-xl bg-amber-700 text-white text-xs font-semibold hover:bg-amber-800"
                      >
                        {t(APP_TEXT.identify.retakePhoto, language)}
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2 pb-4 border-b border-slate-100">
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <span className="text-xs font-semibold text-green-800 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4" />
                            {t(APP_TEXT.identify.confirmedBadge, language)}
                          </span>
                          <span className="font-mono-nums text-xs font-bold text-slate-700">
                            {t(APP_TEXT.identify.confidenceLabel, language)}: {result.confidence}%
                          </span>
                        </div>
                        <h2 className="text-xl font-bold text-slate-900">
                          {language === 'te' ? result.diseaseNameTe : result.diseaseNameEn}
                        </h2>
                        <p className="text-xs text-slate-500">
                          {result.cropDetected} · {result.category}
                        </p>
                      </div>

                      <div className="space-y-4 text-sm">
                        <div>
                          <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wide text-slate-500 mb-1.5">
                            {t(APP_TEXT.detail.symptoms, language)}
                          </h3>
                          <ul className="list-disc pl-5 space-y-1 text-slate-700">
                            {(language === 'te' ? result.symptomsTe : result.symptomsEn).map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h3 className="font-bold text-xs uppercase tracking-wide text-slate-500 mb-1.5">
                            {t(APP_TEXT.detail.causes, language)}
                          </h3>
                          <ul className="list-disc pl-5 space-y-1 text-slate-700">
                            {(language === 'te' ? result.possibleCausesTe : result.possibleCausesEn).map(
                              (c, i) => (
                                <li key={i}>{c}</li>
                              )
                            )}
                          </ul>
                        </div>

                        <div>
                          <h3 className="font-bold text-xs uppercase tracking-wide text-slate-500 mb-1.5">
                            {t(APP_TEXT.identify.nextSteps, language)}
                          </h3>
                          <ul className="list-disc pl-5 space-y-1 text-slate-700">
                            {(language === 'te' ? result.nextStepsTe : result.nextStepsEn).map((n, i) => (
                              <li key={i}>{n}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#F0F5EE] space-y-1">
                          <p className="text-xs font-bold text-green-900">
                            {t(APP_TEXT.detail.organic, language)}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700">
                            {language === 'te' ? result.organicSummaryTe : result.organicSummaryEn}
                          </p>
                        </div>

                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                          <p className="text-xs font-bold text-slate-900">
                            {t(APP_TEXT.detail.chemical, language)}
                          </p>
                          <p className="text-xs sm:text-sm text-slate-700">
                            {language === 'te' ? result.chemicalSummaryTe : result.chemicalSummaryEn}
                          </p>
                        </div>
                      </div>

                      {result.matchedProblemId && (
                        <button
                          type="button"
                          onClick={() => onOpenProblemDetail(result.matchedProblemId!)}
                          className="w-full min-h-[46px] px-4 rounded-xl bg-green-700 text-white font-semibold text-sm hover:bg-green-800 transition-colors flex items-center justify-center gap-2"
                        >
                          {t(APP_TEXT.identify.viewFullGuide, language)}
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}