import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth, GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { connectDatabaseEmulator, endBefore, get, getDatabase, limitToLast, orderByChild, query, ref, serverTimestamp, update } from "firebase/database";
import config from "./firebase-config.json";

export type Category = "idea" | "upload";
export type Post = { id: string; nickname: string; title: string; body: string; link: string | null; createdAt: number };
type Cursor = Pick<Post, "createdAt" | "id">;
export type Feed = { posts: Post[]; next: Cursor | null };
export type Proposal = Pick<Post, "id" | "nickname" | "title" | "body"> & { category: Category; link: string };

const emulate = import.meta.env.DEV && import.meta.env.VITE_EMULATOR === "1";
const app = initializeApp(emulate
  ? {
    projectId: "demo-game-portal-07",
    apiKey: "demo-game-portal-07",
    appId: "demo-game-portal-07",
    authDomain: "demo-game-portal-07.firebaseapp.com",
    databaseURL: "https://demo-game-portal-07-default-rtdb.firebaseio.com",
  }
  : config);
const auth = getAuth(app);
const db = getDatabase(app);
const pageSize = 15;

if (emulate) {
  connectAuthEmulator(auth, "http://127.0.0.1:9607", { disableWarnings: true });
  connectDatabaseEmulator(db, "127.0.0.1", 9507);
}

const proposalsPath = (category: Category) => "portalBoards/" + category + "/proposals";

export const observeAccount = (callback: (signedIn: boolean) => void) => onAuthStateChanged(auth, (user) => callback(Boolean(user)));
export const login = () => signInWithPopup(auth, new GoogleAuthProvider().setCustomParameters({ prompt: "select_account" }));
export const logout = () => signOut(auth);

export async function fetchPosts(category: Category, before?: Cursor): Promise<Feed> {
  const constraints = [orderByChild("createdAt"), limitToLast(pageSize + 1)];
  if (before) constraints.push(endBefore(before.createdAt, before.id));
  const snapshot = await get(query(ref(db, proposalsPath(category)), ...constraints));
  const rows: Post[] = [];
  snapshot.forEach((row) => {
    const value = row.val();
    rows.push({ id: row.key, nickname: value.nickname, title: value.title, body: value.body, link: value.link ?? null, createdAt: value.createdAt });
  });
  const posts = rows.reverse().slice(0, pageSize);
  return {
    posts,
    next: rows.length > pageSize ? posts.at(-1)! : null,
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
  const postPath = proposalsPath(category) + "/" + id;
  try {
    await update(ref(db), {
      [postPath]: { nickname, title, body, link, createdAt: serverTimestamp() },
      ["portalPostLimits/" + uid]: { category, postId: id, createdAt: serverTimestamp() },
    });
  } catch (reason) {
    const previous = await get(ref(db, postPath)).catch(() => null);
    if (previous?.exists()) {
      const saved = previous.val();
      if (saved.nickname === nickname && saved.title === title && saved.body === body && (saved.link ?? null) === link) return;
    }
    if (reason && typeof reason === "object" && "code" in reason && String(reason.code).toLowerCase() === "permission_denied") {
      throw new Error("제안을 연속으로 등록할 수 없습니다. 잠시 후 다시 시도해 주세요.");
    }
    throw new Error("연결을 확인하고 다시 등록해 주세요.");
  }
}
