import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import type {
  CropId,
  DiagnosisHistoryItem,
  FarmerProfile,
  FieldReminderItem,
  Language,
} from '../types/crop';

const GUEST_PROFILE_KEY = 'scd_farmer_profile_v1';
const GUEST_HISTORY_KEY = 'scd_diagnosis_history_v1';
const GUEST_REMINDERS_KEY = 'scd_field_reminders_v1';

function sanitizeId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120);
  return clean || `item_${Date.now()}`;
}

function clampStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

function sanitizeMobile(val: string): string {
  const clean = val.replace(/[^0-9+\-\s]/g, '').trim().slice(0, 20);
  return clean.length >= 6 ? clean : '0000000000';
}

export function loadLocalProfile(): FarmerProfile | null {
  try {
    const raw = localStorage.getItem(GUEST_PROFILE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as FarmerProfile;
  } catch {
    return null;
  }
}

export function saveLocalProfile(profile: FarmerProfile): void {
  try {
    localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota issues
  }
}

export function clearLocalProfile(): void {
  try {
    localStorage.removeItem(GUEST_PROFILE_KEY);
  } catch {
    // Ignore
  }
}

export async function fetchRemoteProfile(uid: string): Promise<FarmerProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      uid: String(data.uid || uid),
      farmerName: String(data.farmerName || 'Farmer'),
      mobileNumber: String(data.mobileNumber || ''),
      village: String(data.village || ''),
      district: String(data.district || 'Guntur'),
      preferredLanguage: (data.preferredLanguage === 'te' ? 'te' : 'en') as Language,
      primaryCrop: (data.primaryCrop === 'cotton' || data.primaryCrop === 'paddy'
        ? data.primaryCrop
        : 'chilli') as CropId,
      isGuest: false,
      email: auth.currentUser?.email || undefined,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function upsertRemoteProfile(profile: FarmerProfile): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) {
    saveLocalProfile(profile);
    return;
  }
  const uid = sanitizeId(user.uid);
  const path = `users/${uid}`;
  const docRef = doc(db, 'users', uid);

  try {
    const existing = await getDoc(docRef);
    const payloadBase = {
      farmerName: clampStr(profile.farmerName || 'Farmer', 100),
      mobileNumber: sanitizeMobile(profile.mobileNumber || '9999999999'),
      village: clampStr(profile.village || 'My Village', 100),
      district: clampStr(profile.district || 'Guntur', 100),
      preferredLanguage: profile.preferredLanguage === 'te' ? 'te' : 'en',
      primaryCrop:
        profile.primaryCrop === 'cotton' || profile.primaryCrop === 'paddy'
          ? profile.primaryCrop
          : 'chilli',
      updatedAt: serverTimestamp(),
    };

    if (!existing.exists()) {
      await setDoc(docRef, {
        uid,
        ...payloadBase,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(docRef, payloadBase);
    }
    saveLocalProfile({ ...profile, uid, isGuest: false });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadDiagnosisHistory(uid: string | null): Promise<DiagnosisHistoryItem[]> {
  if (!uid || !auth.currentUser) {
    try {
      const raw = localStorage.getItem(GUEST_HISTORY_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw) as DiagnosisHistoryItem[];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  const colPath = 'diagnoses';
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: String(data.id || d.id),
        ownerId: String(data.ownerId || uid),
        crop: (data.crop as CropId) || 'chilli',
        analysisMode: data.analysisMode === 'pest' ? 'pest' : 'disease',
        imageThumbDataUrl: String(data.imageThumbDataUrl || ''),
        cropDetected: String(data.cropDetected || ''),
        diseaseId: String(data.diseaseId || 'unknown'),
        diseaseName: String(data.diseaseName || ''),
        diseaseNameTe: String(data.diseaseNameTe || ''),
        category: String(data.category || ''),
        confidence: Number(data.confidence || 0),
        isConfirmed: Boolean(data.isConfirmed),
        statusMessage: String(data.statusMessage || ''),
        organicSummary: String(data.organicSummary || ''),
        chemicalSummary: String(data.chemicalSummary || ''),
        notes: String(data.notes || ''),
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function saveDiagnosisRecord(
  item: Omit<DiagnosisHistoryItem, 'id' | 'ownerId' | 'createdAtMs'>,
  isAuthenticatedUser: boolean
): Promise<DiagnosisHistoryItem> {
  const id = sanitizeId(`diag_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
  const user = auth.currentUser;

  if (!isAuthenticatedUser || !user || !user.emailVerified) {
    const localItem: DiagnosisHistoryItem = {
      ...item,
      id,
      ownerId: 'guest',
      createdAtMs: Date.now(),
    };
    const prev = await loadDiagnosisHistory(null);
    const next = [localItem, ...prev].slice(0, 30);
    try {
      localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    return localItem;
  }

  const docPath = `diagnoses/${id}`;
  const thumb = item.imageThumbDataUrl.slice(0, 245000);
  try {
    await setDoc(doc(db, 'diagnoses', id), {
      id,
      ownerId: user.uid,
      crop: item.crop,
      analysisMode: item.analysisMode,
      imageThumbDataUrl: thumb,
      cropDetected: clampStr(item.cropDetected || item.crop, 100),
      diseaseId: clampStr(item.diseaseId || 'unknown', 100),
      diseaseName: clampStr(item.diseaseName || 'Assessment', 160),
      diseaseNameTe: clampStr(item.diseaseNameTe || 'పరీక్ష నివేదిక', 220),
      category: clampStr(item.category || 'Unclear', 80),
      confidence: Math.max(0, Math.min(100, Math.round(item.confidence))),
      isConfirmed: Boolean(item.isConfirmed),
      statusMessage: clampStr(item.statusMessage || 'Analyzed', 500),
      organicSummary: clampStr(item.organicSummary || '', 1200),
      chemicalSummary: clampStr(item.chemicalSummary || '', 1200),
      notes: clampStr(item.notes || '', 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      ...item,
      id,
      ownerId: user.uid,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function updateDiagnosisNote(
  id: string,
  notes: string,
  isAuthenticatedUser: boolean
): Promise<void> {
  const user = auth.currentUser;
  const cleanNotes = clampStr(notes, 500);
  if (!isAuthenticatedUser || !user || !user.emailVerified) {
    const prev = await loadDiagnosisHistory(null);
    const next = prev.map((item) => (item.id === id ? { ...item, notes: cleanNotes } : item));
    localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(next));
    return;
  }

  const docPath = `diagnoses/${id}`;
  try {
    await updateDoc(doc(db, 'diagnoses', id), {
      notes: cleanNotes,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteDiagnosisRecord(
  id: string,
  isAuthenticatedUser: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!isAuthenticatedUser || !user) {
    const prev = await loadDiagnosisHistory(null);
    const next = prev.filter((item) => item.id !== id);
    localStorage.setItem(GUEST_HISTORY_KEY, JSON.stringify(next));
    return;
  }

  const docPath = `diagnoses/${id}`;
  try {
    await deleteDoc(doc(db, 'diagnoses', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}

export async function loadFieldReminders(uid: string | null): Promise<FieldReminderItem[]> {
  if (!uid || !auth.currentUser) {
    try {
      const raw = localStorage.getItem(GUEST_REMINDERS_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw) as FieldReminderItem[];
      return Array.isArray(list) ? list : [];
    } catch {
      return [];
    }
  }

  const colPath = 'reminders';
  try {
    const q = query(
      collection(db, colPath),
      where('ownerId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(25)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, unknown>;
      const ts = data.createdAt as { toMillis?: () => number } | undefined;
      return {
        id: String(data.id || d.id),
        ownerId: String(data.ownerId || uid),
        crop: (data.crop as CropId) || 'chilli',
        title: String(data.title || ''),
        dueDate: String(data.dueDate || ''),
        completed: Boolean(data.completed),
        createdAtMs: ts?.toMillis ? ts.toMillis() : Date.now(),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colPath);
  }
}

export async function addFieldReminder(
  crop: CropId,
  title: string,
  dueDate: string,
  isAuthenticatedUser: boolean
): Promise<FieldReminderItem> {
  const id = sanitizeId(`rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  const user = auth.currentUser;
  const cleanTitle = clampStr(title, 160);
  const cleanDue = clampStr(dueDate, 40);

  if (!isAuthenticatedUser || !user || !user.emailVerified) {
    const item: FieldReminderItem = {
      id,
      ownerId: 'guest',
      crop,
      title: cleanTitle,
      dueDate: cleanDue,
      completed: false,
      createdAtMs: Date.now(),
    };
    const prev = await loadFieldReminders(null);
    localStorage.setItem(GUEST_REMINDERS_KEY, JSON.stringify([item, ...prev].slice(0, 25)));
    return item;
  }

  const docPath = `reminders/${id}`;
  try {
    await setDoc(doc(db, 'reminders', id), {
      id,
      ownerId: user.uid,
      crop,
      title: cleanTitle,
      dueDate: cleanDue,
      completed: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return {
      id,
      ownerId: user.uid,
      crop,
      title: cleanTitle,
      dueDate: cleanDue,
      completed: false,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}

export async function toggleFieldReminder(
  id: string,
  completed: boolean,
  isAuthenticatedUser: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!isAuthenticatedUser || !user || !user.emailVerified) {
    const prev = await loadFieldReminders(null);
    const next = prev.map((r) => (r.id === id ? { ...r, completed } : r));
    localStorage.setItem(GUEST_REMINDERS_KEY, JSON.stringify(next));
    return;
  }

  const docPath = `reminders/${id}`;
  try {
    await updateDoc(doc(db, 'reminders', id), {
      completed,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, docPath);
  }
}

export async function deleteFieldReminder(
  id: string,
  isAuthenticatedUser: boolean
): Promise<void> {
  const user = auth.currentUser;
  if (!isAuthenticatedUser || !user) {
    const prev = await loadFieldReminders(null);
    const next = prev.filter((r) => r.id !== id);
    localStorage.setItem(GUEST_REMINDERS_KEY, JSON.stringify(next));
    return;
  }

  const docPath = `reminders/${id}`;
  try {
    await deleteDoc(doc(db, 'reminders', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, docPath);
  }
}