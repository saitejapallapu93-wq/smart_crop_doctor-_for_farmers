import { CHILLI_PROBLEMS } from './chilliData.ts';
import { COTTON_PROBLEMS } from './cottonData.ts';
import { PADDY_PROBLEMS } from './paddyData.ts';
import type { CropId, CropProblem, WeatherTrigger } from '../types/crop.ts';

export const APP_IMAGES = {
  hero: '/src/assets/images/hero_farmer_field_1797295175105.jpg',
  chilli: '/src/assets/images/crop_chilli_field_1797295173263.jpg',
  cotton: '/src/assets/images/crop_cotton_field_1797295174049.jpg',
  paddy: '/src/assets/images/crop_paddy_field_1797295173811.jpg',
  diseaseSample: '/src/assets/images/disease_leaf_spot_sample_1797295174012.jpg',
  pestSample: '/src/assets/images/pest_insect_field_sample_1797295173602.jpg',
} as const;

export const OFFICIAL_PDF_GUIDES: Record<CropId, { titleEn: string; titleTe: string; path: string }> = {
  chilli: {
    titleEn: 'ICAR-NCIPM Chilli Integrated Pest Management Guide (PDF)',
    titleTe: 'ICAR-NCIPM మిరప సమగ్ర సస్యరక్షణ మార్గదర్శి (PDF)',
    path: '/assets/aistudio/chilienglish__245af1f3.pdf',
  },
  cotton: {
    titleEn: 'Cotton Disease, Pest & Weather Stress Field Guide (PDF)',
    titleTe: 'పత్తి వ్యాధులు, పురుగులు & వాతావరణ మార్గదర్శి (PDF)',
    path: '/assets/aistudio/cotton_disease_pest_weather_guide__1__8d8fc1c5.pdf',
  },
  paddy: {
    titleEn: 'Paddy (Rice) Crop Health & Pest Guide (PDF)',
    titleTe: 'వరి పంట ఆరోగ్య & పురుగుల మార్గదర్శి (PDF)',
    path: '/assets/aistudio/Paddy_Rice_Diseases_Weather_Insect_Guide_under_1MB_f9e2db1f.pdf',
  },
};

export const CROP_META: Array<{
  id: CropId;
  nameEn: string;
  nameTe: string;
  botanicalName: string;
  imageUrl: string;
  seasonEn: string;
  seasonTe: string;
  descriptionEn: string;
  descriptionTe: string;
}> = [
  {
    id: 'chilli',
    nameEn: 'Chilli (Mirchi)',
    nameTe: 'మిరప (మిర్చి)',
    botanicalName: 'Capsicum annuum',
    imageUrl: APP_IMAGES.chilli,
    seasonEn: 'Kharif & Rabi · Transplanted',
    seasonTe: 'ఖరీఫ్ & రబీ · నారు నాటు పంట',
    descriptionEn:
      'Complete diagnosis & IPM solutions for Leaf Curl, Powdery Mildew, Anthracnose, Wilts, Thrips, Mites & Fruit Borer.',
    descriptionTe:
      'ఆకు ముడత, బూడిద తెగులు, కాయ కుళ్లు, ఎండు తెగులు, తామర, నల్లి & కాయ తొలుచు పురుగు నివారణ.',
  },
  {
    id: 'cotton',
    nameEn: 'Cotton',
    nameTe: 'పత్తి',
    botanicalName: 'Gossypium hirsutum',
    imageUrl: APP_IMAGES.cotton,
    seasonEn: 'Kharif Rainfed & Irrigated',
    seasonTe: 'ఖరీఫ్ వర్షాధార & ఆరుతడి పంట',
    descriptionEn:
      'Identify Bacterial Blight, Leaf Curl Virus, Wilts, Grey Mildew, Boll Rot, Pink Bollworm & Whitefly.',
    descriptionTe:
      'బ్యాక్టీరియా మచ్చ, ఆకు ముడత వైరస్, ఎండు తెగులు, దహియా, గులాబీ పురుగు & తెల్లదోమ నివారణ.',
  },
  {
    id: 'paddy',
    nameEn: 'Paddy (Rice)',
    nameTe: 'వరి',
    botanicalName: 'Oryza sativa',
    imageUrl: APP_IMAGES.paddy,
    seasonEn: 'Kharif & Yasangi (Rabi)',
    seasonTe: 'ఖరీఫ్ & యాసంగి పంట',
    descriptionEn:
      'Protect against Rice Blast, BLB, Sheath Blight, Tungro, Stem Borer, BPH, Gall Midge & Weather Stress.',
    descriptionTe:
      'అగ్గి తెగులు, ఎండాకు తెగులు, పాముపొడ, టంగ్రో, కాండం పురుగు, దోమపోటు & నీటి ఒత్తిడి నివారణ.',
  },
];

export const ALL_PROBLEMS: CropProblem[] = [
  ...CHILLI_PROBLEMS,
  ...COTTON_PROBLEMS,
  ...PADDY_PROBLEMS,
];

export function getProblemsByCrop(crop: CropId): CropProblem[] {
  return ALL_PROBLEMS.filter((item) => item.crop === crop);
}

export function getProblemById(id: string | null | undefined): CropProblem | undefined {
  if (!id) return undefined;
  return ALL_PROBLEMS.find((item) => item.id === id);
}

export function getWeatherRiskProblems(
  crop: CropId,
  triggers: WeatherTrigger[]
): CropProblem[] {
  const cropItems = getProblemsByCrop(crop);
  if (!triggers.length) return [];
  const scored = cropItems
    .map((item) => {
      const matches = item.weatherTriggers.filter((t) => triggers.includes(t)).length;
      return { item, matches };
    })
    .filter((entry) => entry.matches > 0)
    .sort((a, b) => b.matches - a.matches);
  return scored.map((entry) => entry.item);
}

export const FARMING_DISTRICTS: Array<{
  name: string;
  state: string;
  lat: number;
  lon: number;
}> = [
  { name: 'Guntur', state: 'Andhra Pradesh', lat: 16.3067, lon: 80.4365 },
  { name: 'Khammam', state: 'Telangana', lat: 17.2473, lon: 80.1514 },
  { name: 'Warangal', state: 'Telangana', lat: 17.9689, lon: 79.5941 },
  { name: 'Karimnagar', state: 'Telangana', lat: 18.4386, lon: 79.1288 },
  { name: 'Nalgonda', state: 'Telangana', lat: 17.0575, lon: 79.2684 },
  { name: 'Kurnool', state: 'Andhra Pradesh', lat: 15.8281, lon: 78.0373 },
  { name: 'Prakasam (Ongole)', state: 'Andhra Pradesh', lat: 15.5057, lon: 80.0499 },
  { name: 'East Godavari (Kakinada)', state: 'Andhra Pradesh', lat: 16.9891, lon: 82.2475 },
  { name: 'West Godavari (Eluru)', state: 'Andhra Pradesh', lat: 16.7107, lon: 81.0952 },
  { name: 'Nizamabad', state: 'Telangana', lat: 18.6725, lon: 78.0941 },
  { name: 'Adilabad', state: 'Telangana', lat: 19.6641, lon: 78.5320 },
  { name: 'Anantapur', state: 'Andhra Pradesh', lat: 14.6819, lon: 77.6006 },
];