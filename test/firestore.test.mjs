import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { collection, doc, getDoc, getDocs, limit, orderBy, query, serverTimestamp, setDoc, writeBatch } from "firebase/firestore";

let environment;
before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "demo-game-portal-07",
    firestore: { rules: await readFile(new URL("../firestore.rules", import.meta.url), "utf8") },
  });
});
beforeEach(() => environment.clearFirestore());
after(() => environment?.cleanup());

function account(uid, provider = "google.com") {
  return environment.authenticatedContext(uid, {
    firebase: { sign_in_provider: provider, identities: {} },
  }).firestore();
}

function submit(db, uid, category, options = {}) {
  const id = randomUUID();
  const batch = writeBatch(db);
  batch.set(doc(db, "portalBoards", category, "proposals", id), {
    nickname: "테스트 닉네임",
    title: "시험용 제안",
    body: "제안 내용은 다섯 글자 이상입니다.",
    link: category === "upload" ? "https://example.com/game" : null,
    createdAt: serverTimestamp(),
    ...options,
  });
  batch.set(doc(db, "portalPostLimits", uid), { category, postId: id, createdAt: serverTimestamp() });
  return batch.commit();
}

test("서로 다른 Google 계정의 제안을 저장하고 로그인 없이 게시판별로 읽는다", async () => {
  await assertSucceeds(submit(account("writer-a"), "writer-a", "idea"));
  await assertSucceeds(submit(account("writer-b"), "writer-b", "upload"));
  const db = environment.unauthenticatedContext().firestore();
  for (const category of ["idea", "upload"]) {
    const posts = collection(db, "portalBoards", category, "proposals");
    const snapshot = await assertSucceeds(getDocs(query(posts, orderBy("createdAt", "desc"), limit(16))));
    assert.equal(snapshot.size, 1);
    assert.deepEqual(Object.keys(snapshot.docs[0].data()).sort(), ["body", "createdAt", "link", "nickname", "title"]);
    await assertFails(getDocs(posts));
  }
  await assertFails(getDoc(doc(db, "portalPostLimits", "writer-a")));
});

test("미인증 글 작성, 다른 사람 계정 사용, 연속 작성 및 잘못된 URL을 거부한다", async () => {
  await assertFails(submit(environment.unauthenticatedContext().firestore(), "anyone", "idea"));
  await assertFails(submit(account("email-writer", "password"), "email-writer", "idea"));
  const writer = account("writer");
  await assertFails(submit(writer, "another", "idea"));
  for (const link of ["javascript:alert(1)", "https://user@example.com/game", "http://example.com"]) {
    await assertFails(submit(writer, "writer", "upload", { link }));
  }
  await assertSucceeds(submit(writer, "writer", "idea"));
  await assertFails(submit(writer, "writer", "upload"));
});

test("게시글과 작성 제한 기록은 함께 생성하며 기존 게시글 수정과 다른 데이터 경로 접근을 막는다", async () => {
  const db = account("writer");
  const id = randomUUID();
  await assertFails(setDoc(doc(db, "portalPostLimits", "writer"), { category: "idea", postId: id, createdAt: serverTimestamp() }));
  await assertFails(setDoc(doc(db, "portalBoards", "idea", "proposals", id), {
    nickname: "시험 닉네임", title: "제안", body: "제안 내용입니다.", link: null, createdAt: serverTimestamp(),
  }));
  await assertFails(getDoc(doc(db, "unrelated", "sample")));
  await assertSucceeds(submit(db, "writer", "idea"));
  const result = await getDocs(query(collection(db, "portalBoards", "idea", "proposals"), limit(1)));
  await assertFails(setDoc(result.docs[0].ref, { title: "수정" }, { merge: true }));
});
