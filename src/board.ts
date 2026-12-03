import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { collection, connectFirestoreEmulator, doc, getDoc, getDocs, getFirestore, limit, orderBy, query, serverTimestamp, startAfter, writeBatch, type QueryDocumentSnapshot } from "firebase/firestore/lite";
import config from "./firebase-config.json";

export type Category = "idea" | "upload";
export type Post = { id: string; nickname: string; title: string; body: string; link: string | null; createdAt: number };
export type Feed = { posts: Post[]; next: QueryDocumentSnapshot | null };
export type Proposal = Pick<Post, "id" | "nickname" | "title" | "body"> & { category: Category; link: string };

const app = initializeApp(import.meta.env.DEV && import.meta.env.VITE_EMULATOR === "1"
  ? { projectId: "demo-game-portal-07", apiKey: "demo-game-portal-07", appId: "demo-game-portal-07", authDomain: "demo-game-portal-07.firebaseapp.com" }
  : config);
const auth = getAuth(app);
const db = getFirestore(app);
const pageSize = 15;

if (import.meta.env.DEV && import.meta.env.VITE_EMULATOR === "1") {
  connectAuthEmulator(auth, "http://127.0.0.1:9607", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8607);
}

const collectionFor = (category: Category) => collection(db, "portalBoards", category, "proposals");

export const observeAccount = (callback: (signedIn: boolean) => void) => onAuthStateChanged(auth, (user) => callback(Boolean(user)));
export const login = () => signInWithPopup(auth, new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" }));
export const logout = () => signOut(auth);

export async function fetchPosts(category: Category, before?: QueryDocumentSnapshot): Promise<Feed> {
  const posts = collectionFor(category);
  const sorted = orderBy("createdAt", "desc");
  const page = limit(pageSize + 1);
  const snapshot = await getDocs(before ? query(posts, sorted, startAfter(before), page) : query(posts, sorted, page));
  const rows = snapshot.docs.slice(0, pageSize);
  return {
    posts: rows.map((row) => {
      const value = row.data();
      return { id: row.id, nickname: value.nickname, title: value.title, body: value.body, link: value.link, createdAt: value.createdAt.toMillis() };
    }),
    next: snapshot.size > pageSize ? rows.at(-1)! : null,
  };
}

export async function saveProposal(proposal: Proposal) {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("Google 계정으로 로그인한 뒤 제안을 등록해 주세요.");
  const { category, id } = proposal;
  const nickname = proposal.nickname.trim();
  const title = proposal.title.trim();
  const body = proposal.body.trim();
  if (!nickname || nickname.length > 24 || !title || title.length > 80 || body.length < 5 || body.length > 1500) {
    throw new Error("닉네임, 제목, 내용의 길이를 확인해 주세요.");
  }
  let link = null;
  if (category === "upload") {
    try {
      const url = new URL(proposal.link.trim());
      if (url.protocol !== "https:" || url.username || url.password || url.href.length > 500) throw new Error();
      link = url.href;
    } catch {
      throw new Error("https://로 시작하는 게임 주소를 입력해 주세요.");
    }
  }
  const post = doc(collectionFor(category), id);
  const batch = writeBatch(db);
  batch.set(post, { nickname, title, body, link, createdAt: serverTimestamp() });
  batch.set(doc(db, "portalPostLimits", uid), { category, postId: id, createdAt: serverTimestamp() });
  try {
    await batch.commit();
  } catch (reason) {
    const previous = await getDoc(post).catch(() => null);
    if (previous?.exists()) {
      const saved = previous.data();
      if (saved.nickname === nickname && saved.title === title && saved.body === body && saved.link === link) return;
    }
    if (reason && typeof reason === "object" && "code" in reason && reason.code === "permission-denied") {
      throw new Error("제안을 연속으로 등록할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
    throw new Error("연결을 확인하고 다시 등록해 주세요.");
  }
}
