import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { after, before, beforeEach, test } from "node:test";
import { assertFails, assertSucceeds, initializeTestEnvironment } from "@firebase/rules-unit-testing";
import { endBefore, get, limitToLast, orderByChild, query, ref, serverTimestamp, set, update } from "firebase/database";

let environment;
before(async () => {
  environment = await initializeTestEnvironment({
    projectId: "demo-game-portal-07",
    database: { rules: await readFile(new URL("../database.rules.json", import.meta.url), "utf8") },
  });
});
beforeEach(() => environment.clearDatabase());
after(() => environment?.cleanup());

function account(uid, provider = "google.com") {
  return environment.authenticatedContext(uid, {
    firebase: { sign_in_provider: provider, identities: {} },
  }).database();
}

const board = (db, category) => ref(db, "portalBoards/" + category + "/proposals");
const proposal = (overrides = {}) => ({
  nickname: "테스트 닉네임",
  title: "시험용 제안",
  body: "제안 내용은 다섯 글자 이상입니다.",
  createdAt: serverTimestamp(),
  ...overrides,
});

function submit(db, uid, category, options = {}) {
  const id = randomUUID();
  return update(ref(db), {
    ["portalBoards/" + category + "/proposals/" + id]: proposal({
      link: category === "upload" ? "https://example.com/game" : null,
      ...options,
    }),
    ["portalPostLimits/" + uid]: { category, postId: id, createdAt: serverTimestamp() },
  });
}

test("Google 계정 두 개의 글을 등록하고 로그인 없이 게시판별로 확인한다", async () => {
  await assertSucceeds(submit(account("writer-a"), "writer-a", "idea"));
  await assertSucceeds(submit(account("writer-b"), "writer-b", "upload"));
  const db = environment.unauthenticatedContext().database();
  for (const category of ["idea", "upload"]) {
    const posts = board(db, category);
    const snapshot = await assertSucceeds(get(query(posts, orderByChild("createdAt"), limitToLast(16))));
    assert.equal(snapshot.size, 1);
    const [post] = Object.values(snapshot.val());
    const fields = ["body", "createdAt", "nickname", "title"];
    if (category === "upload") fields.push("link");
    assert.deepEqual(Object.keys(post).sort(), fields.sort());
    await assertFails(get(posts));
    await assertFails(get(query(posts, orderByChild("createdAt"), limitToLast(17))));
  }
  await assertFails(get(ref(db, "portalPostLimits/writer-a")));
});

test("잘못된 작성 권한, 연속 작성, 다른 계정의 작성 기록과 허용하지 않은 URL을 거부한다", async () => {
  await assertFails(submit(environment.unauthenticatedContext().database(), "anyone", "idea"));
  await assertFails(submit(account("email-writer", "password"), "email-writer", "idea"));
  const writer = account("writer");
  await assertFails(submit(writer, "another", "idea"));
  for (const link of ["javascript:alert(1)", "https://user@example.com/game", "http://example.com"]) {
    await assertFails(submit(writer, "writer", "upload", { link }));
  }
  await assertSucceeds(submit(writer, "writer", "idea"));
  await assertFails(submit(writer, "writer", "upload"));
});

test("글과 작성 기록은 함께 생성하며 기존 글 수정과 다른 데이터 경로 접근을 거부한다", async () => {
  const db = account("writer");
  const id = randomUUID();
  await assertFails(set(ref(db, "portalPostLimits/writer"), { category: "idea", postId: id, createdAt: serverTimestamp() }));
  await assertFails(set(ref(db, "portalBoards/idea/proposals/" + id), proposal()));
  await assertFails(get(ref(db, "unrelated/sample")));
  await assertSucceeds(submit(db, "writer", "idea"));
  const result = await get(query(board(db, "idea"), orderByChild("createdAt"), limitToLast(1)));
  const [savedId] = Object.keys(result.val());
  await assertFails(update(ref(db, "portalBoards/idea/proposals/" + savedId), { title: "수정" }));
});

test("시간이 같은 게시글도 다음 목록에서 중복 없이 읽는다", async () => {
  const time = Date.now();
  await environment.withSecurityRulesDisabled(async (context) => {
    const sample = Object.fromEntries(Array.from({ length: 20 }, () => [randomUUID(), proposal({ createdAt: time })]));
    await set(board(context.database(), "idea"), sample);
  });
  const db = environment.unauthenticatedContext().database();
  const posts = board(db, "idea");
  const collect = (snapshot) => {
    const ids = [];
    snapshot.forEach((child) => { ids.push(child.key); });
    return ids;
  };
  const first = collect(await get(query(posts, orderByChild("createdAt"), limitToLast(16)))).slice(1);
  const second = collect(await get(query(posts, orderByChild("createdAt"), endBefore(time, first[0]), limitToLast(16))));
  assert.equal(first.length, 15);
  assert.equal(second.length, 5);
  assert.equal(new Set([...first, ...second]).size, 20);
});
