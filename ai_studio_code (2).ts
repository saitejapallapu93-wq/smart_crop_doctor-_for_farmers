export type Language = 'en' | 'te';

export type CropId = 'chilli' | 'cotton' | 'paddy';

export type ProblemKind = 'disease' | 'pest' | 'weather';

export type ProblemCategory =
  | 'Fungal'
  | 'Bacterial'
  | 'Viral'
  | 'Insect Pest'
  | 'Mite Pest'
  | 'Weather & Soil';

export type WeatherTrigger =
  | 'high_humidity'
  | 'excess_rain'
  | 'waterlogging'
  | 'high_temp'
  | 'low_temp'
  | 'drought'
  | 'cloudy';

export type VisualPattern =
  | 'leaf_curl'
  | 'mosaic'
  | 'powdery'
  | 'anthracnose'
  | 'leaf_spot'
  | 'bacterial_blight'
  | 'wilt'
  | 'root_rot'
  | 'thrips'
  | 'whitefly'
  | 'aphid'
  | 'mite'
  | 'borer'
  | 'bollworm'
  | 'planthopper'
  | 'blast'
  | 'sheath_blight'
  | 'false_smut'
  | 'gall_midge'
  | 'weather_drought'
  | 'weather_flood';

export interface OrganicSolutionItem {
  titleEn: string;
  titleTe: string;
  detailsEn: string;
  detailsTe: string;
}

export interface ChemicalSolutionInfo {
  hasChemicalOption: boolean;
  activeIngredient: string;
  categoryEn: string;
  categoryTe: string;
  targetEn: string;
  targetTe: string;
  approvedCropEn: string;
  approvedCropTe: string;
  dosageEn: string;
  dosageTe: string;
  methodEn: string;
  methodTe: string;
  safetyEn: string;
  safetyTe: string;
  waitingPeriodEn: string;
  waitingPeriodTe: string;
  labelNoteEn: string;
  labelNoteTe: string;
}

export interface CropProblem {
  id: string;
  crop: CropId;
  kind: ProblemKind;
  category: ProblemCategory;
  nameEn: string;
  nameTe: string;
  scientificName: string;
  visualPattern: VisualPattern;
  symptomsEn: string[];
  symptomsTe: string[];
  causesEn: string[];
  causesTe: string[];
  weatherRelationEn: string;
  weatherRelationTe: string;
  weatherTriggers: WeatherTrigger[];
  insectRelationshipEn: string;
  insectRelationshipTe: string;
  organicSolutions: OrganicSolutionItem[];
  chemicalSolution: ChemicalSolutionInfo;
  preventionEn: string[];
  preventionTe: string[];
}

export interface FarmerProfile {
  uid: string;
  farmerName: string;
  mobileNumber: string;
  village: string;
  district: string;
  preferredLanguage: Language;
  primaryCrop: CropId;
  isGuest?: boolean;
  email?: string;
}

export interface AIDiagnosisResponse {
  imageQualityOk: boolean;
  qualityFeedbackEn: string;
  qualityFeedbackTe: string;
  cropDetected: string;
  cropId: CropId | 'unknown';
  matchedProblemId: string | null;
  diseaseNameEn: string;
  diseaseNameTe: string;
  category: ProblemCategory | 'Unclear';
  confidence: number;
  isConfirmed: boolean;
  symptomsEn: string[];
  symptomsTe: string[];
  possibleCausesEn: string[];
  possibleCausesTe: string[];
  nextStepsEn: string[];
  nextStepsTe: string[];
  organicSummaryEn: string;
  organicSummaryTe: string;
  chemicalSummaryEn: string;
  chemicalSummaryTe: string;
}

export interface DiagnosisHistoryItem {
  id: string;
  ownerId: string;
  crop: CropId;
  analysisMode: 'disease' | 'pest';
  imageThumbDataUrl: string;
  cropDetected: string;
  diseaseId: string;
  diseaseName: string;
  diseaseNameTe: string;
  category: string;
  confidence: number;
  isConfirmed: boolean;
  statusMessage: string;
  organicSummary: string;
  chemicalSummary: string;
  notes: string;
  createdAtMs: number;
}

export interface WeatherSnapshot {
  locationName: string;
  district: string;
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  windKmh: number;
  conditionEn: string;
  conditionTe: string;
  weatherCode: number;
  updatedAtIso: string;
  activeTriggers: WeatherTrigger[];
}

export interface FieldReminderItem {
  id: string;
  ownerId: string;
  crop: CropId;
  title: string;
  dueDate: string;
  completed: boolean;
  createdAtMs: number;
}