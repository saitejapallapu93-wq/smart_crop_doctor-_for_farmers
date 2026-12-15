import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';
import { ALL_PROBLEMS, FARMING_DISTRICTS, getProblemById } from './src/data/cropsData.ts';
import type { AIDiagnosisResponse, CropId, WeatherSnapshot, WeatherTrigger } from './src/types/crop.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function mapWmoWeatherCode(code: number): { en: string; te: string } {
  if (code === 0) return { en: 'Clear Sky', te: 'నిర్మలమైన ఆకాశం' };
  if (code <= 3) return { en: 'Partly Cloudy', te: 'పాక్షికంగా మబ్బులు' };
  if (code <= 48) return { en: 'Fog / Heavy Mist', te: 'పొగమంచు' };
  if (code <= 57) return { en: 'Light Drizzle', te: 'చిరుజల్లులు' };
  if (code <= 67) return { en: 'Moderate to Heavy Rain', te: 'వర్షం' };
  if (code <= 82) return { en: 'Rain Showers', te: 'వర్షపు జల్లులు' };
  if (code <= 99) return { en: 'Thunderstorm', te: 'ఉరుములతో కూడిన వర్షం' };
  return { en: 'Cloudy', te: 'మబ్బు వాతావరణం' };
}

function deriveWeatherTriggers(params: {
  temperatureC: number;
  humidityPercent: number;
  rainfallMm: number;
  weatherCode: number;
}): WeatherTrigger[] {
  const triggers: WeatherTrigger[] = [];
  if (params.humidityPercent >= 78) triggers.push('high_humidity');
  if (params.rainfallMm >= 8 || (params.weatherCode >= 61 && params.weatherCode <= 99)) {
    triggers.push('excess_rain');
  }
  if (params.rainfallMm >= 20) triggers.push('waterlogging');
  if (params.temperatureC >= 32) triggers.push('high_temp');
  if (params.temperatureC <= 21) triggers.push('low_temp');
  if (params.rainfallMm < 0.5 && params.humidityPercent <= 52 && params.temperatureC >= 30) {
    triggers.push('drought');
  }
  if (params.weatherCode >= 2 && params.weatherCode <= 48) {
    triggers.push('cloudy');
  }
  if (triggers.length === 0) {
    if (params.humidityPercent >= 65) triggers.push('high_humidity');
    else triggers.push('high_temp');
  }
  return triggers;
}

const app = express();
app.use(express.json({ limit: '12mb' }));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'smart-crop-doctor' });
});

app.get('/api/weather', async (req, res) => {
  try {
    const requestedDistrict = typeof req.query.district === 'string' ? req.query.district.trim() : 'Guntur';
    const latParam = typeof req.query.lat === 'string' ? Number(req.query.lat) : NaN;
    const lonParam = typeof req.query.lon === 'string' ? Number(req.query.lon) : NaN;

    const matchedDistrict =
      FARMING_DISTRICTS.find(
        (d) => d.name.toLowerCase() === requestedDistrict.toLowerCase()
      ) || FARMING_DISTRICTS[0];

    const lat = Number.isFinite(latParam) ? latParam : matchedDistrict.lat;
    const lon = Number.isFinite(lonParam) ? lonParam : matchedDistrict.lon;

    const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');
    weatherUrl.searchParams.set('latitude', String(lat));
    weatherUrl.searchParams.set('longitude', String(lon));
    weatherUrl.searchParams.set(
      'current',
      'temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m'
    );
    weatherUrl.searchParams.set('daily', 'precipitation_sum');
    weatherUrl.searchParams.set('timezone', 'Asia/Kolkata');

    const upstream = await fetch(weatherUrl.toString());
    if (!upstream.ok) {
      return res.status(502).json({
        error: `Weather provider returned status ${upstream.status}`,
      });
    }

    const payload = (await upstream.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        precipitation?: number;
        weather_code?: number;
        wind_speed_10m?: number;
        time?: string;
      };
      daily?: {
        precipitation_sum?: number[];
      };
    };

    const current = payload.current || {};
    const temperatureC = Math.round((current.temperature_2m ?? 29) * 10) / 10;
    const humidityPercent = Math.round(current.relative_humidity_2m ?? 70);
    const dailyRain = payload.daily?.precipitation_sum?.[0] ?? 0;
    const rainfallMm = Math.round(Math.max(current.precipitation ?? 0, dailyRain) * 10) / 10;
    const windKmh = Math.round((current.wind_speed_10m ?? 10) * 10) / 10;
    const weatherCode = current.weather_code ?? 1;
    const condition = mapWmoWeatherCode(weatherCode);

    const activeTriggers = deriveWeatherTriggers({
      temperatureC,
      humidityPercent,
      rainfallMm,
      weatherCode,
    });

    const snapshot: WeatherSnapshot = {
      locationName: `${matchedDistrict.name}, ${matchedDistrict.state}`,
      district: matchedDistrict.name,
      temperatureC,
      humidityPercent,
      rainfallMm,
      windKmh,
      conditionEn: condition.en,
      conditionTe: condition.te,
      weatherCode,
      updatedAtIso: current.time || new Date().toISOString(),
      activeTriggers,
    };

    res.json(snapshot);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to fetch weather data.';
    res.status(500).json({ error: message });
  }
});

app.post('/api/identify', async (req, res) => {
  try {
    const body = req.body as {
      imageBase64?: string;
      mimeType?: string;
      selectedCrop?: CropId | 'auto';
      analysisMode?: 'disease' | 'pest';
    };

    if (!body?.imageBase64 || typeof body.imageBase64 !== 'string') {
      return res.status(400).json({ error: 'Image payload is required.' });
    }

    const cleanBase64 = body.imageBase64.replace(/^data:[^;]+;base64,/, '');
    const mimeType = typeof body.mimeType === 'string' && body.mimeType.startsWith('image/')
      ? body.mimeType
      : 'image/jpeg';
    const selectedCrop = body.selectedCrop || 'auto';
    const analysisMode = body.analysisMode === 'pest' ? 'pest' : 'disease';

    const catalogIndex = ALL_PROBLEMS.map((p) => ({
      id: p.id,
      crop: p.crop,
      kind: p.kind,
      category: p.category,
      nameEn: p.nameEn,
      nameTe: p.nameTe,
    }));

    const ai = getGeminiClient();

    const promptText = `You are an expert Indian agricultural plant pathologist and entomologist supporting farmers growing Chilli (Mirchi), Cotton, and Paddy (Rice).
Analyze the uploaded photograph carefully.
Farmer selected crop filter: "${selectedCrop}" (if "auto", detect whether it is Chilli, Cotton, Paddy, or another/unclear subject).
Farmer selected scan mode: "${analysisMode}" ("disease" = leaf/stem/fruit/root disease or weather stress; "pest" = insect/mite pest or visible pest feeding damage).

CRITICAL DIAGNOSTIC SAFETY RULES:
1. If the image is blurry, too dark, out of focus, not a plant/crop/insect, or symptoms are too ambiguous to distinguish reliably, set "imageQualityOk": false and set "confidence" below 50, and clearly ask the farmer in simple English and simple Telugu to upload a clearer close-up daylight photograph.
2. NEVER invent a high confidence (>65) when uncertain. Weather stress, nutrient deficiency, insect damage, and infectious diseases can look similar—distinguish them honestly.
3. Match "matchedProblemId" ONLY to one of the exact IDs from the reference catalog below if it fits well; otherwise set "matchedProblemId" to null or empty string "".
4. Provide simple, farmer-friendly Telugu translations alongside English for symptoms, possible causes, next steps, organic summary, and chemical safety summary (never invent unapproved pesticides or unsafe dosages).

Reference Knowledge Catalog:
${JSON.stringify(catalogIndex)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType,
              data: cleanBase64,
            },
          },
          {
            text: promptText,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            imageQualityOk: { type: Type.BOOLEAN },
            qualityFeedbackEn: { type: Type.STRING },
            qualityFeedbackTe: { type: Type.STRING },
            cropDetected: { type: Type.STRING },
            cropId: { type: Type.STRING },
            matchedProblemId: { type: Type.STRING },
            diseaseNameEn: { type: Type.STRING },
            diseaseNameTe: { type: Type.STRING },
            category: { type: Type.STRING },
            confidence: { type: Type.NUMBER },
            symptomsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
            symptomsTe: { type: Type.ARRAY, items: { type: Type.STRING } },
            possibleCausesEn: { type: Type.ARRAY, items: { type: Type.STRING } },
            possibleCausesTe: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextStepsEn: { type: Type.ARRAY, items: { type: Type.STRING } },
            nextStepsTe: { type: Type.ARRAY, items: { type: Type.STRING } },
            organicSummaryEn: { type: Type.STRING },
            organicSummaryTe: { type: Type.STRING },
            chemicalSummaryEn: { type: Type.STRING },
            chemicalSummaryTe: { type: Type.STRING },
          },
          required: [
            'imageQualityOk',
            'qualityFeedbackEn',
            'qualityFeedbackTe',
            'cropDetected',
            'cropId',
            'diseaseNameEn',
            'diseaseNameTe',
            'category',
            'confidence',
            'symptomsEn',
            'symptomsTe',
            'possibleCausesEn',
            'possibleCausesTe',
            'nextStepsEn',
            'nextStepsTe',
            'organicSummaryEn',
            'organicSummaryTe',
            'chemicalSummaryEn',
            'chemicalSummaryTe',
          ],
        },
      },
    });

    const rawText = (response.text ?? '{}').trim();
    const parsed = JSON.parse(rawText) as Omit<AIDiagnosisResponse, 'isConfirmed'> & {
      matchedProblemId?: string | null;
    };

    const confidence = Math.max(0, Math.min(100, Math.round(Number(parsed.confidence) || 0)));
    const imageQualityOk = Boolean(parsed.imageQualityOk);
    const isConfirmed = imageQualityOk && confidence >= 65;

    const matchedEntry = parsed.matchedProblemId ? getProblemById(parsed.matchedProblemId) : undefined;
    const normalizedCropId: CropId | 'unknown' =
      parsed.cropId === 'chilli' || parsed.cropId === 'cotton' || parsed.cropId === 'paddy'
        ? parsed.cropId
        : matchedEntry?.crop || 'unknown';

    const result: AIDiagnosisResponse = {
      imageQualityOk,
      qualityFeedbackEn:
        parsed.qualityFeedbackEn ||
        (isConfirmed
          ? 'Clear leaf/pest image analyzed.'
          : 'Photo is unclear or confidence is low. Please take a sharper daylight close-up photo.'),
      qualityFeedbackTe:
        parsed.qualityFeedbackTe ||
        (isConfirmed
          ? 'ఫోటో స్పష్టంగా పరిశీలించబడింది.'
          : 'ఫోటో స్పష్టంగా లేదు లేదా నిర్ధారణ తక్కువగా ఉంది. దగ్గరగా, మంచి వెలుతురులో మరొక ఫోటో తీయండి.'),
      cropDetected: parsed.cropDetected || (normalizedCropId !== 'unknown' ? normalizedCropId : 'Unclear'),
      cropId: normalizedCropId,
      matchedProblemId: matchedEntry ? matchedEntry.id : null,
      diseaseNameEn: isConfirmed
        ? matchedEntry?.nameEn || parsed.diseaseNameEn || 'Possible Crop Stress'
        : 'Uncertain — Clearer Photo Needed',
      diseaseNameTe: isConfirmed
        ? matchedEntry?.nameTe || parsed.diseaseNameTe || 'నిర్ధారణ కాలేదు'
        : 'నిర్ధారణ కాలేదు — స్పష్టమైన ఫోటో అవసరం',
      category: isConfirmed
        ? matchedEntry?.category || (parsed.category as AIDiagnosisResponse['category']) || 'Fungal'
        : 'Unclear',
      confidence,
      isConfirmed,
      symptomsEn: Array.isArray(parsed.symptomsEn) ? parsed.symptomsEn.slice(0, 6) : [],
      symptomsTe: Array.isArray(parsed.symptomsTe) ? parsed.symptomsTe.slice(0, 6) : [],
      possibleCausesEn: Array.isArray(parsed.possibleCausesEn) ? parsed.possibleCausesEn.slice(0, 5) : [],
      possibleCausesTe: Array.isArray(parsed.possibleCausesTe) ? parsed.possibleCausesTe.slice(0, 5) : [],
      nextStepsEn: Array.isArray(parsed.nextStepsEn) ? parsed.nextStepsEn.slice(0, 5) : [],
      nextStepsTe: Array.isArray(parsed.nextStepsTe) ? parsed.nextStepsTe.slice(0, 5) : [],
      organicSummaryEn:
        matchedEntry?.organicSolutions[0]?.detailsEn || parsed.organicSummaryEn || '',
      organicSummaryTe:
        matchedEntry?.organicSolutions[0]?.detailsTe || parsed.organicSummaryTe || '',
      chemicalSummaryEn:
        matchedEntry
          ? `${matchedEntry.chemicalSolution.activeIngredient} — ${matchedEntry.chemicalSolution.dosageEn}`
          : parsed.chemicalSummaryEn || '',
      chemicalSummaryTe:
        matchedEntry
          ? `${matchedEntry.chemicalSolution.categoryTe} — ${matchedEntry.chemicalSolution.dosageTe}`
          : parsed.chemicalSummaryTe || '',
    };

    res.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI identification failed.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Smart Crop Doctor server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();