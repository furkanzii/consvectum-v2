import { initializeApp } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  addDoc,
  getDocs,
  updateDoc,
  collection,
  query,
  where,
  orderBy,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

// ─── Firebase Config (environment variables) ─────────────────────────────────
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const firestoreDatabaseId = import.meta.env.VITE_FIREBASE_DATABASE_ID || '(default)';

// ─── Firebase Init ────────────────────────────────────────────────────────────
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firestoreDatabaseId);

// ─── Types ────────────────────────────────────────────────────────────────────
export type UserRole = 'buyer' | 'supplier' | 'admin';
export type RFQStatus =
  | 'Teklif Toplanıyor'
  | 'Değerlendirmede'
  | 'Tamamlandı'
  | 'İptal Edildi';

export interface UserData {
  fullName: string;
  companyName?: string;
  taxId?: string;
  email: string;
  role: UserRole;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface RFQData {
  material: string;
  quantity: string;
  date?: string;
  status: RFQStatus;
  buyerId?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface BidData {
  rfqId?: string;
  supplierId?: string;
  price: number;
  deliveryTime?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

// ─── Auth Helpers ─────────────────────────────────────────────────────────────
export const subscribeToAuth = (callback: (user: FirebaseUser | null) => void) => {
  return onAuthStateChanged(auth, callback);
};

export const registerUser = async (
  email: string,
  password: string,
  role: UserRole,
  userData: Omit<UserData, 'email' | 'role' | 'createdAt' | 'updatedAt'>
) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  await setDoc(doc(db, 'users', user.uid), {
    fullName: userData.fullName,
    companyName: userData.companyName ?? '',
    taxId: userData.taxId ?? '',
    email,
    role,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return { success: true, user };
};

export const loginUser = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const user = userCredential.user;
  const userDoc = await getDoc(doc(db, 'users', user.uid));
  if (userDoc.exists()) {
    return { success: true, user, role: userDoc.data().role as UserRole };
  }
  return { success: true, user };
};

// ─── RFQ İşlemleri ────────────────────────────────────────────────────────────
export const createRFQ = async (
  rfqData: Omit<RFQData, 'buyerId' | 'createdAt' | 'updatedAt'>,
  buyerId: string
): Promise<string> => {
  const docRef = await addDoc(collection(db, 'rfqs'), {
    ...rfqData,
    buyerId,
    status: rfqData.status ?? 'Teklif Toplanıyor',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const fetchBuyerRFQs = async (
  buyerId: string
): Promise<Array<RFQData & { id: string }>> => {
  const q = query(
    collection(db, 'rfqs'),
    where('buyerId', '==', buyerId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as RFQData) }));
};

export const fetchOpenRFQs = async (): Promise<Array<RFQData & { id: string }>> => {
  const q = query(
    collection(db, 'rfqs'),
    where('status', '==', 'Teklif Toplanıyor'),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as RFQData) }));
};

export const updateRFQStatus = async (
  rfqId: string,
  newStatus: RFQStatus
): Promise<void> => {
  await updateDoc(doc(db, 'rfqs', rfqId), {
    status: newStatus,
    updatedAt: serverTimestamp(),
  });
};

// ─── Teklif İşlemleri ─────────────────────────────────────────────────────────
export const createBid = async (
  rfqId: string,
  bidData: Omit<BidData, 'rfqId' | 'supplierId' | 'createdAt' | 'updatedAt'>,
  supplierId: string
): Promise<string> => {
  const bidsCol = collection(db, 'rfqs', rfqId, 'bids');
  const docRef = await addDoc(bidsCol, {
    ...bidData,
    rfqId,
    supplierId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const fetchBidsForRFQ = async (
  rfqId: string
): Promise<Array<BidData & { id: string }>> => {
  const bidsCol = collection(db, 'rfqs', rfqId, 'bids');
  const snapshot = await getDocs(bidsCol);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as BidData) }));
};

export const fetchSupplierBids = async (
  supplierId: string
): Promise<Array<BidData & { id: string }>> => {
  const { collectionGroup } = await import('firebase/firestore');
  const q = query(
    collectionGroup(db, 'bids'),
    where('supplierId', '==', supplierId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...(d.data() as BidData) }));
};
