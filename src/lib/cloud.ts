import { useSyncExternalStore } from 'react';
import type { User } from 'firebase/auth';
import { cloudConfigured, firebaseConfig } from './firebaseConfig';
import { getState, mergeStates, onReset, replaceState, subscribeStore, type State } from './store';

// Google sign-in and progress sync through Firebase. The Firebase code is only downloaded when the user
// signs in (or was signed in last time), so the app stays light for everyone else.
// Progress lives in Firestore at users/{uid} as { data: <State JSON>, updatedAt }.

export type CloudStatus = 'off' | 'loading' | 'signed-out' | 'syncing' | 'synced' | 'error';
interface CloudInfo { status: CloudStatus; user?: { name: string; email: string; photo?: string }; syncedAt?: number; error?: string }

const WAS_SIGNED_IN = 'nihongo-cloud-signed-in';
let info: CloudInfo = { status: cloudConfigured ? 'signed-out' : 'off' };
const listeners = new Set<() => void>();
function setInfo(next: Partial<CloudInfo>) { info = { ...info, ...next }; listeners.forEach((l) => l()); }
export const useCloud = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => info);

type Fb = Awaited<ReturnType<typeof loadFirebase>>;
let fbPromise: Promise<Fb> | null = null;

async function loadFirebase() {
  const [{ initializeApp }, auth, fs] = await Promise.all([import('firebase/app'), import('firebase/auth'), import('firebase/firestore')]);
  const app = initializeApp(firebaseConfig);
  return { auth, fs, a: auth.getAuth(app), db: fs.getFirestore(app) };
}

const firebase = () => (fbPromise ??= loadFirebase().then((fb) => { watchAuth(fb); return fb; }));

const sameData = (a: State, b: State) => JSON.stringify(a) === JSON.stringify(b);
const parse = (raw: unknown): State | null => { try { return typeof raw === 'string' ? JSON.parse(raw) : null; } catch { return null; } };

let uid: string | null = null;
let stopDoc: (() => void) | null = null;
let pushTimer: number | undefined;
let replaceNext = false;   // after "Xoá tiến độ", overwrite the cloud copy instead of merging into it

function watchAuth(fb: Fb) {
  fb.auth.onAuthStateChanged(fb.a, (user) => (user ? startSync(fb, user) : stopSync()));
}

function startSync(fb: Fb, user: User) {
  uid = user.uid;
  localStorage.setItem(WAS_SIGNED_IN, '1');
  setInfo({ status: 'syncing', error: undefined, user: { name: user.displayName ?? '', email: user.email ?? '', photo: user.photoURL ?? undefined } });
  const ref = fb.fs.doc(fb.db, 'users', user.uid);
  // Live: progress made on another device flows into this one.
  stopDoc?.();
  stopDoc = fb.fs.onSnapshot(ref, (snap) => {
    const remote = parse(snap.data()?.data);
    const local = getState();
    if (remote) {
      const merged = mergeStates(local, remote);
      if (!sameData(merged, local)) replaceState(merged);
      if (sameData(merged, remote)) { setInfo({ status: 'synced', syncedAt: Date.now() }); return; }
    }
    schedulePush(0);   // cloud is missing something this device has
  }, (e) => setInfo({ status: 'error', error: e.message }));
}

function stopSync() {
  stopDoc?.(); stopDoc = null; uid = null;
  localStorage.removeItem(WAS_SIGNED_IN);
  setInfo({ status: 'signed-out', user: undefined, syncedAt: undefined });
}

function schedulePush(delay = 1500) {
  if (!uid) return;
  window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(push, delay);
}

async function push() {
  if (!uid) return;
  const fb = await firebase();
  const ref = fb.fs.doc(fb.db, 'users', uid);
  setInfo({ status: 'syncing' });
  try {
    const replace = replaceNext; replaceNext = false;
    await fb.fs.runTransaction(fb.db, async (tx) => {
      const remote = replace ? null : parse((await tx.get(ref)).data()?.data);
      const merged = remote ? mergeStates(getState(), remote) : getState();
      if (remote && sameData(merged, remote)) return;
      tx.set(ref, { data: JSON.stringify(merged), updatedAt: fb.fs.serverTimestamp() });
    });
    setInfo({ status: 'synced', syncedAt: Date.now(), error: undefined });
  } catch (e) {
    setInfo({ status: 'error', error: (e as Error).message });
  }
}

subscribeStore(() => schedulePush());
onReset(() => { replaceNext = true; schedulePush(0); });
window.addEventListener('online', () => schedulePush(0));

// Signed in on an earlier visit: reconnect quietly at start-up.
if (cloudConfigured && localStorage.getItem(WAS_SIGNED_IN)) { setInfo({ status: 'loading' }); firebase(); }

export async function signIn() {
  if (!cloudConfigured) return;
  setInfo({ status: 'loading', error: undefined });
  try {
    const fb = await firebase();
    const provider = new fb.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await fb.auth.signInWithPopup(fb.a, provider);
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') {
        await fb.auth.signInWithRedirect(fb.a, provider);
        return;
      }
      throw e;
    }
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') setInfo({ status: 'signed-out' });
    else setInfo({ status: 'error', error: (e as Error).message });
  }
}

export async function signOut() {
  const fb = await firebase();
  window.clearTimeout(pushTimer);
  await fb.auth.signOut(fb.a);
}
