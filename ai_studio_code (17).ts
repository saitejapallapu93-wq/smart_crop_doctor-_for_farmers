import type { CropId, Language, ProblemCategory } from '../types/crop';

export const APP_TEXT = {
  brandTitle: {
    en: 'Smart Crop Doctor',
    te: 'స్మార్ట్ క్రాప్ డాక్టర్',
  },
  brandSubtitle: {
    en: 'AI-Based Crop Disease Identification & Solutions',
    te: 'AI ఆధారిత పంట వ్యాధుల గుర్తింపు మరియు పరిష్కారాలు',
  },
  nav: {
    home: { en: 'Home', te: 'హోమ్' },
    identify: { en: 'Identify', te: 'గుర్తించు' },
    crops: { en: 'Crops', te: 'పంటలు' },
    weather: { en: 'Weather', te: 'వాతావరణం' },
    history: { en: 'History', te: 'చరిత్ర' },
    profile: { en: 'Profile', te: 'ప్రొఫైల్' },
  },
  welcome: {
    headline: {
      en: 'Protect Your Chilli, Cotton & Paddy Harvest',
      te: 'మీ మిరప, పత్తి మరియు వరి పంటలను కాపాడుకోండి',
    },
    subhead: {
      en: 'Instant leaf & pest photo check, local weather disease alerts, and safe organic & chemical crop care in Telugu and English.',
      te: 'ఆకు మరియు పురుగు ఫోటో ద్వారా తక్షణ పరీక్ష, వాతావరణ హెచ్చరికలు, సేంద్రీయ మరియు రసాయన నివారణ పద్ధతులు తెలుగు మరియు ఇంగ్లీషులో.',
    },
    farmerLoginTab: { en: 'Farmer Sign In / Register', te: 'రైతు లాగిన్ / నమోదు' },
    farmerName: { en: 'Farmer Name', te: 'రైతు పేరు' },
    mobileNumber: { en: 'Mobile Number', te: 'మొబైల్ నంబర్' },
    village: { en: 'Village', te: 'గ్రామం' },
    district: { en: 'District', te: 'జిల్లా' },
    preferredLanguage: { en: 'Preferred Language', te: 'ఇష్టమైన భాష' },
    primaryCrop: { en: 'Primary Crop', te: 'ప్రధాన పంట' },
    continueWithMobile: { en: 'Register & Open Dashboard', te: 'నమోదు చేసి డాష్‌బోర్డ్ తెరవండి' },
    googleSyncButton: { en: 'Sign in with Google (Cloud Sync)', te: 'Google తో సైన్ ఇన్ (క్లౌడ్ సేవ్)' },
    guestButton: { en: 'Continue as Guest Farmer', te: 'గెస్ట్ రైతుగా కొనసాగండి' },
    cloudSyncNote: {
      en: 'Google sign-in syncs your disease history and field reminders across devices. Guest mode saves locally on this phone.',
      te: 'Google సైన్-ఇన్ మీ వ్యాధి చరిత్రను అన్ని పరికరాల్లో సేవ్ చేస్తుంది. గెస్ట్ మోడ్ ఈ ఫోన్‌లోనే సేవ్ చేస్తుంది.',
    },
  },
  crops: {
    chilli: {
      name: { en: 'Chilli (Mirchi)', te: 'మిరప (మిర్చి)' },
      short: { en: 'Chilli', te: 'మిరప' },
      summary: {
        en: 'Leaf curl, powdery mildew, anthracnose, wilt, thrips, mites & fruit borer care.',
        te: 'ఆకు ముడత, బూడిద తెగులు, కాయ కుళ్లు, ఎండు తెగులు, తామర పురుగులు, నల్లి నివారణ.',
      },
    },
    cotton: {
      name: { en: 'Cotton', te: 'పత్తి' },
      short: { en: 'Cotton', te: 'పత్తి' },
      summary: {
        en: 'Bacterial blight, leaf curl virus, wilt, boll rot, bollworms & sucking pest care.',
        te: 'బ్యాక్టీరియా మచ్చ, ఆకు ముడత వైరస్, కాయ కుళ్లు, గులాబీ రంగు పురుగు, రసం పీల్చే పురుగులు.',
      },
    },
    paddy: {
      name: { en: 'Paddy (Rice)', te: 'వరి' },
      short: { en: 'Paddy', te: 'వరి' },
      summary: {
        en: 'Rice blast, BLB, sheath blight, tungro, stem borer, BPH & weather stress care.',
        te: 'అగ్గి తెగులు, ఎండాకు తెగులు, పొట్టకుళ్లు, టంగ్రో, కాండం తొలుచు పురుగు, దోమపోటు నివారణ.',
      },
    },
  },
  dashboard: {
    greeting: { en: 'Namaskaram', te: 'నమస్కారం' },
    quickActionsTitle: { en: 'Quick Field Actions', te: 'తక్షణ పంట సేవలు' },
    cameraAction: { en: 'Identify Using Camera', te: 'కెమెరాతో గుర్తించండి' },
    uploadAction: { en: 'Upload Leaf / Pest Photo', te: 'ఫోటో అప్‌లోడ్ చేయండి' },
    pestAction: { en: 'Identify Insect / Pest', te: 'పురుగును గుర్తించండి' },
    weatherAction: { en: 'Weather Disease Risk', te: 'వాతావరణ వ్యాధి హెచ్చరికలు' },
    historyAction: { en: 'Disease History', te: 'వ్యాధి చరిత్ర' },
    organicHub: { en: 'Organic Solutions', te: 'సేంద్రీయ పరిష్కారాలు' },
    chemicalHub: { en: 'Chemical Solutions', te: 'రసాయన పరిష్కారాలు' },
    preventionHub: { en: 'Prevention Tips', te: 'నివారణ సూచనలు' },
    selectCropTitle: { en: 'Select Crop Disease Guide', te: 'పంట వ్యాధుల మార్గదర్శి ఎంచుకోండి' },
    alertsTitle: { en: 'Alerts & Reminders', te: 'హెచ్చరికలు మరియు రిమైండర్లు' },
  },
  identify: {
    title: { en: 'AI Crop & Pest Identification', te: 'AI పంట వ్యాధి మరియు పురుగు గుర్తింపు' },
    subtitle: {
      en: 'Take a clear daylight photo of the affected leaf, fruit, boll, stem, or insect pest.',
      te: 'వ్యాధి సోకిన ఆకు, కాయ, కాండం లేదా పురుగు యొక్క స్పష్టమైన పగటి వెలుతురు ఫోటో తీయండి.',
    },
    modeDisease: { en: 'Leaf / Crop Disease', te: 'ఆకు / పంట వ్యాధి' },
    modePest: { en: 'Insect / Pest Attack', te: 'పురుగు / కీటక దాడి' },
    captureCamera: { en: 'Open Camera', te: 'కెమెరా తెరవండి' },
    uploadGallery: { en: 'Upload Photo', te: 'ఫోటో ఎంచుకోండి' },
    analyzeBtn: { en: 'Analyze Photo Now', te: 'ఇప్పుడే పరీక్షించండి' },
    analyzing: { en: 'Analyzing crop symptoms...', te: 'పంట లక్షణాలను పరిశీలిస్తున్నాము...' },
    lowConfidenceWarning: {
      en: 'Low confidence or unclear photo — confirmed diagnosis is withheld. Please upload a clearer, closer daylight photograph or consult your local Agriculture Officer / KVK.',
      te: 'ఫోటో స్పష్టంగా లేదు లేదా నిర్ధారణ శాతం తక్కువగా ఉంది. దయచేసి దగ్గరగా, మంచి వెలుతురులో మరొక స్పష్టమైన ఫోటో అప్‌లోడ్ చేయండి లేదా స్థానిక వ్యవసాయ అధికారి / KVK ని సంప్రదించండి.',
    },
    confirmedBadge: { en: 'AI Preliminary Identification', te: 'AI ప్రాథమిక నిర్ధారణ' },
    retakePhoto: { en: 'Upload Another Photo', te: 'మరొక ఫోటో అప్‌లోడ్ చేయండి' },
    viewFullGuide: { en: 'Open Full Disease & Treatment Guide', te: 'పూర్తి వ్యాధి & నివారణ వివరాలు చూడండి' },
    confidenceLabel: { en: 'Confidence', te: 'నిర్ధారణ శాతం' },
    nextSteps: { en: 'Recommended Next Steps', te: 'తదుపరి చేయవలసిన పనులు' },
  },
  detail: {
    back: { en: 'Back', te: 'వెనుకకు' },
    symptoms: { en: 'Visible Symptoms', te: 'కనిపించే లక్షణాలు' },
    causes: { en: 'Main Causes & Pathogen', te: 'ప్రధాన కారణాలు' },
    weather: { en: 'Weather Relationship', te: 'వాతావరణ సంబంధం' },
    insect: { en: 'Insect / Vector Relationship', te: 'పురుగుల / వాహకాల సంబంధం' },
    organic: { en: 'Organic & IPM Management', te: 'సేంద్రీయ మరియు సమగ్ర సస్యరక్షణ' },
    chemical: { en: 'Chemical Management (Label-Verified)', te: 'రసాయన నివారణ (లేబుల్ సిఫార్సు)' },
    prevention: { en: 'Prevention Methods', te: 'ముందస్తు నివారణ పద్ధతులు' },
    activeIngredient: { en: 'Active Ingredient', te: 'రసాయన పదార్థం' },
    productCategory: { en: 'Product Category', te: 'మందు రకం' },
    targetPestDisease: { en: 'Target Disease / Pest', te: 'లక్ష్య వ్యాధి / పురుగు' },
    approvedCrop: { en: 'Approved Crop Use', te: 'ఆమోదించబడిన పంట' },
    dosage: { en: 'Label-Recommended Dosage', te: 'సిఫార్సు చేసిన మోతాదు' },
    method: { en: 'Application Method', te: 'పిచికారీ విధానం' },
    safety: { en: 'Safety Precautions', te: 'భద్రతా జాగ్రత్తలు' },
    waitingPeriod: { en: 'Waiting Period Before Harvest', te: 'కోతకు ముందు వేచి ఉండే సమయం (PHI)' },
    labelVerification: { en: 'Local Registration & Label Verification', te: 'స్థానిక రిజిస్ట్రేషన్ & లేబుల్ తనిఖీ' },
  },
  weather: {
    title: { en: 'Weather-Based Disease Risk Alerts', te: 'వాతావరణ ఆధారిత వ్యాధి హెచ్చరికలు' },
    subtitle: {
      en: 'Weather risk alerts show environmental conditions that favor disease or pest buildup — they are preventive warnings, not confirmed field diagnoses.',
      te: 'వాతావరణ హెచ్చరికలు వ్యాధులు లేదా పురుగులు పెరిగే పరిస్థితులను చూపిస్తాయి — ఇవి ముందస్తు హెచ్చరికలు మాత్రమే, నిర్ధారణలు కావు.',
    },
    temp: { en: 'Temperature', te: 'ఉష్ణోగ్రత' },
    humidity: { en: 'Humidity', te: 'తేమ శాతం' },
    rainfall: { en: 'Rainfall (24h)', te: 'వర్షపాతం' },
    wind: { en: 'Wind Speed', te: 'గాలి వేగం' },
    condition: { en: 'Conditions', te: 'వాతావరణ స్థితి' },
    refreshBtn: { en: 'Refresh Weather', te: 'వాతావరణం అప్‌డేట్' },
    districtLabel: { en: 'Select District / Region', te: 'జిల్లా ఎంచుకోండి' },
    riskTitle: { en: 'Possible Weather-Driven Risks for Selected Crop', te: 'ఎంచుకున్న పంటపై వాతావరణ వ్యాధి అవకాశాలు' },
  },
  history: {
    title: { en: 'Disease & Inspection History', te: 'వ్యాధుల గుర్తింపు చరిత్ర' },
    empty: {
      en: 'No crop photos analyzed yet. Capture or upload a leaf or pest photograph to save your first report.',
      te: 'ఇంకా ఏ పంట ఫోటోలు పరీక్షించబడలేదు. మీ మొదటి నివేదిక కోసం ఆకు లేదా పురుగు ఫోటో అప్‌లోడ్ చేయండి.',
    },
    notesPlaceholder: { en: 'Add field notes (plot name, spray date)...', te: 'పొలం గమనికలు జోడించండి...' },
    saveNotes: { en: 'Save Note', te: 'గమనిక సేవ్ చేయండి' },
  },
  categories: {
    Fungal: { en: 'Fungal Infection', te: 'శిలీంధ్ర (ఫంగస్) వ్యాధి' },
    Bacterial: { en: 'Bacterial Infection', te: 'బ్యాక్టీరియా వ్యాధి' },
    Viral: { en: 'Viral Disease', te: 'వైరస్ వ్యాధి' },
    'Insect Pest': { en: 'Insect Pest Attack', te: 'పురుగు / కీటక దాడి' },
    'Mite Pest': { en: 'Mite Pest Attack', te: 'నల్లి పురుగు దాడి' },
    'Weather & Soil': { en: 'Weather / Soil Disorder', te: 'వాతావరణ / నేల సమస్య' },
  } as Record<ProblemCategory, { en: string; te: string }>,
};

export function t(
  item: { en: string; te: string },
  lang: Language
): string {
  return lang === 'te' ? item.te : item.en;
}

export function getCropLabel(crop: CropId, lang: Language): string {
  return t(APP_TEXT.crops[crop].name, lang);
}