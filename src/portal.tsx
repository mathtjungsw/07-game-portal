import { CalendarDays, Dice5, ExternalLink, FerrisWheel, Gamepad2, Lightbulb, MessageSquare, Plus, Search, Upload, X } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { featuredGame, type Game, games, type GameStatus, statusLabels } from "./games";
import type { Category, Feed } from "./board";

const filters = [
  ["all", "전체"], ["online", "운영 중"], ["test", "테스트"], ["offline", "싱글 플레이"], ["closed", "운영 종료"],
] as const;

function Status({ status }: { status: GameStatus }) {
  return <span className={"badge " + status}><span aria-hidden="true" />{statusLabels[status]}</span>;
}

function GameCard({ game }: { game: Game }) {
  return (
    <article className={"game-card game-" + game.id}>
      <div className="game-art">
        <img src={import.meta.env.BASE_URL + game.image} alt="" loading="lazy" />
        <Status status={game.status} />
      </div>
      <div className="game-info">
        <p className="genre">{game.genre}</p>
        <h3>{game.title}</h3>
        <p className="game-description">{game.description}</p>
        <div className="game-date"><CalendarDays size={15} aria-hidden="true" /> {game.dateLabel} <time dateTime={game.date}>{game.date.replaceAll("-", ".")}</time></div>
        {game.note && <p className="game-note">{game.note}</p>}
        <a className="game-action" href={game.href} target="_blank" rel="noopener noreferrer" aria-label={game.title + " " + game.action + " (새 탭)"}>{game.action}<ExternalLink size={15} aria-hidden="true" /></a>
      </div>
    </article>
  );
}

export function Portal() {
  const [filter, setFilter] = useState<(typeof filters)[number][0]>("all");
  const [search, setSearch] = useState("");
  const shown = games.filter((game) => {
    const query = search.trim().toLocaleLowerCase("ko");
    return (filter === "all" || filter === game.status) &&
      (game.title + " " + game.genre + " " + game.description).toLocaleLowerCase("ko").includes(query);
  });

  return (
    <>
      <header className="site-header">
        <div className="frame header-inner">
          <a href="#" className="brand"><span className="brand-icon"><Gamepad2 size={21} aria-hidden="true" /></span><span>07게임 포털</span></a>
          <nav aria-label="주 메뉴">
            <a href="#games">게임 목록</a>
            <a href="#board">제안 게시판</a>
          </nav>
          <a className="button header-button" href="#board"><MessageSquare size={16} aria-hidden="true" /> 제안 남기기</a>
        </div>
      </header>

      <main className="frame">
        <section className="hero" aria-labelledby="home-title">
          <div className="hero-art" aria-hidden="true" style={{
            backgroundImage: 'url("' + import.meta.env.BASE_URL + featuredGame.image + '")',
          }} />
          <div className="hero-content">
            <p className="hero-kicker"><span /> 07 게임 제작 프로젝트</p>
            <h1 id="home-title">07게임 포털</h1>
            <p className="hero-description">우리가 만든 게임을 한곳에서 즐기고,<br />다음에 만들 게임을 함께 제안해 보세요.</p>
            <a className="button hero-button" href="#games"><Gamepad2 size={19} aria-hidden="true" /> 게임 둘러보기</a>
          </div>
          <a className="hero-feature" href={featuredGame.href} target="_blank" rel="noopener noreferrer" aria-label="하버라인 정식 서버 열기 (새 탭)">
            <span><span className="feature-label">게임 바로가기</span><strong>하버라인</strong></span>
            <ExternalLink size={18} aria-hidden="true" />
          </a>
        </section>

        <section className="catalog" id="games" aria-labelledby="games-title">
          <div className="section-heading">
            <div>
              <h2 id="games-title">게임 목록 <span>{games.length}</span></h2>
              <p>게임을 골라 플레이하거나 지난 시즌 기록을 살펴보세요.</p>
            </div>
            <span className="status-date">운영 상태 기준 <time dateTime="2026-12-03">2026.12.03</time></span>
          </div>
          <div className="game-toolbar">
            <div className="segmented" role="group" aria-label="게임 운영 상태">
              {filters.map(([value, label]) => (
                <button key={value} type="button" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>
              ))}
            </div>
            <div className="search"><Search size={19} aria-hidden="true" /><input type="search" aria-label="게임 검색" placeholder="게임 검색" value={search} onChange={(event) => setSearch(event.target.value)} /></div>
          </div>
          <div className="game-grid" aria-label="검색 결과">
            {shown.map((game) => <GameCard game={game} key={game.id} />)}
          </div>
          {shown.length === 0 && <p className="empty games-empty" role="status">조건에 맞는 게임이 없습니다.</p>}
          <aside className="planned">
            <span className="planned-icon"><FerrisWheel size={26} aria-hidden="true" /></span>
            <div><h3>놀이공원 경영 게임</h3><p>놀이기구를 배치하고 공원을 운영하는 경영 게임 아이디어입니다.</p></div>
            <div className="planned-meta"><span>기획 단계</span><time dateTime="2026-12-03">2026.12.03 제안 기록</time></div>
          </aside>
        </section>

        <ProposalBoard />
      </main>

      <footer className="site-footer"><div className="frame"><a className="brand" href="#"><Dice5 size={21} aria-hidden="true" /> 07게임 포털</a><span>07 게임 제작 프로젝트</span></div></footer>
    </>
  );
}

const categories = {
  idea: { label: "게임 제작 제안", help: "만들고 싶은 게임의 배경이나 재미있을 규칙을 들려주세요.", empty: "아직 게임 제작 제안이 없습니다." },
  upload: { label: "게임 업로드 제안", help: "포털에 추가할 게임의 소개와 플레이 주소를 남겨 주세요.", empty: "아직 게임 업로드 제안이 없습니다." },
};

type BoardService = typeof import("./board");

const postDate = new Intl.DateTimeFormat("ko-KR", {
  timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
});

function ProposalFeed({ category, service }: { category: Category; service: BoardService }) {
  const [feed, setFeed] = useState<Feed | null>(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(true);
  const [retry, setRetry] = useState(0);
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    activeRequest.current = controller;
    service.fetchPosts(category).then((result) => {
      if (!controller.signal.aborted) setFeed(result);
    }).catch(() => {
      if (!controller.signal.aborted) setError(true);
    }).finally(() => {
      if (!controller.signal.aborted) setBusy(false);
    });
    return () => activeRequest.current?.abort();
  }, [category, retry, service]);

  async function loadMore() {
    if (!feed?.next || busy) return;
    const controller = new AbortController();
    activeRequest.current = controller;
    setBusy(true);
    setError(false);
    try {
      const page = await service.fetchPosts(category, feed.next);
      if (!controller.signal.aborted) setFeed({ posts: [...feed.posts, ...page.posts], next: page.next });
    } catch {
      if (!controller.signal.aborted) setError(true);
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  return (
    <div className="post-list" aria-busy={busy}>
      {feed?.posts.map((post) => (
        <details className="post" key={post.id}>
          <summary><strong>{post.title}</strong><span>{post.nickname} · {postDate.format(post.createdAt)}</span></summary>
          <p>{post.body}</p>
          {post.link && <a href={post.link} target="_blank" rel="noopener noreferrer">제안한 게임 열기 <ExternalLink size={15} aria-hidden="true" /></a>}
        </details>
      ))}
      {feed?.posts.length === 0 && <div className="empty"><MessageSquare size={22} aria-hidden="true" /><span>{categories[category].empty}</span></div>}
      {busy && <p className="empty" role="status">게시글을 불러오는 중입니다.</p>}
      {error && <p className="empty" role="status">게시글을 불러오지 못했습니다.{!feed && <button className="button secondary" onClick={() => { setBusy(true); setError(false); setRetry(retry + 1); }}>다시 시도</button>}</p>}
      {feed?.next && <button className="button secondary more" disabled={busy} onClick={loadMore}>이전 게시글 더 보기</button>}
    </div>
  );
}

function ProposalBoard() {
  const [category, setCategory] = useState<Category>("idea");
  const [visible, setVisible] = useState(false);
  const [revision, setRevision] = useState(0);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [service, setService] = useState<BoardService | null>(null);
  const [account, setAccount] = useState<boolean | null>(null);
  const [accountBusy, setAccountBusy] = useState(false);
  const [accountError, setAccountError] = useState("");
  const [connectionFailed, setConnectionFailed] = useState(false);
  const [connectionAttempt, setConnectionAttempt] = useState(0);
  const board = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const requestId = useRef("");

  useEffect(() => {
    if (!board.current) return;
    if (!("IntersectionObserver" in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "180px" });
    observer.observe(board.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let current = true;
    let unsubscribe: (() => void) | undefined;
    import("./board").then((module) => {
      if (!current) return;
      setService(module);
      unsubscribe = module.observeAccount(setAccount);
    }).catch(() => {
      if (current) setConnectionFailed(true);
    });
    return () => { current = false; unsubscribe?.(); };
  }, [visible, connectionAttempt]);

  async function changeAccount() {
    if (!service || accountBusy) return;
    setAccountError("");
    setAccountBusy(true);
    try {
      if (account) await service.logout();
      else await service.login();
    } catch {
      setAccountError(account ? "로그아웃을 완료하지 못했습니다." : "Google 로그인 창을 닫았거나 열 수 없습니다. 다시 시도해 주세요.");
    } finally {
      setAccountBusy(false);
    }
  }

  async function postProposal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving || !service) return;
    setSaving(true);
    setError("");
    const form = event.currentTarget;
    const fields = new FormData(form);
    try {
      await service.saveProposal({
        category, id: requestId.current,
        nickname: String(fields.get("nickname") ?? ""), title: String(fields.get("title") ?? ""),
        body: String(fields.get("body") ?? ""), link: String(fields.get("link") ?? ""),
      });
      form.reset();
      dialog.current?.close();
      setNotice(categories[category].label + "을 등록했습니다.");
      setRevision((previous) => previous + 1);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "연결을 확인하고 다시 등록해 주세요.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="board" className="board" ref={board} aria-labelledby="board-title">
      <div className="section-heading">
        <div><h2 id="board-title">제안 게시판</h2><p>새 게임 아이디어나 포털에 올리고 싶은 게임을 알려주세요.</p></div>
        <div className="account-actions">
          {account ? <><button className="button secondary" disabled={accountBusy} onClick={changeAccount}>로그아웃</button>
            <button className="button primary" onClick={() => {
              requestId.current = crypto.randomUUID();
              setError("");
              setNotice("");
              dialog.current?.showModal();
            }}><Plus size={18} aria-hidden="true" /> 제안 작성</button></>
            : <button className="button primary" disabled={account === null || accountBusy} onClick={changeAccount}>Google 로그인 후 글쓰기</button>}
        </div>
      </div>
      <div className="board-panel">
        <div className="board-tabs" role="group" aria-label="게시판 선택">
          <button aria-pressed={category === "idea"} onClick={() => { setCategory("idea"); setNotice(""); }}><Lightbulb size={18} aria-hidden="true" /> 게임 제작 제안</button>
          <button aria-pressed={category === "upload"} onClick={() => { setCategory("upload"); setNotice(""); }}><Upload size={18} aria-hidden="true" /> 게임 업로드 제안</button>
        </div>
        <p className="board-help">{categories[category].help}</p>
        {accountError && <p className="post-notice account-error" role="alert">{accountError}</p>}
        {notice && <p className="post-notice" role="status">{notice}</p>}
        {connectionFailed && <p className="empty" role="status">게시판에 연결하지 못했습니다. <button className="button secondary" onClick={() => {
          setConnectionFailed(false);
          setConnectionAttempt((previous) => previous + 1);
        }}>다시 시도</button></p>}
        {visible && !service && !connectionFailed && <p className="empty" role="status">게시판을 불러오는 중입니다.</p>}
        {service && <ProposalFeed key={category + revision} category={category} service={service} />}
      </div>

      <dialog className="proposal-dialog" ref={dialog} aria-labelledby="dialog-title" onCancel={(event) => { if (saving) event.preventDefault(); }}>
        <form onSubmit={postProposal}>
          <div className="dialog-heading"><h2 id="dialog-title">{categories[category].label}</h2><button className="icon-button" type="button" aria-label="닫기" disabled={saving} onClick={() => dialog.current?.close()}><X size={23} /></button></div>
          <p className="form-help">입력한 닉네임과 글은 포털 방문자에게 공개됩니다.</p>
          <label>닉네임<input name="nickname" required maxLength={24} autoComplete="nickname" /></label>
          <label>제목<input name="title" required maxLength={80} /></label>
          {category === "upload" && <label>게임 주소<input name="link" required type="url" pattern="https://.+" maxLength={500} placeholder="https://" /></label>}
          <label>내용<textarea name="body" rows={5} required minLength={5} maxLength={1500} placeholder={categories[category].help} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="dialog-actions"><button className="button secondary" type="button" disabled={saving} onClick={() => dialog.current?.close()}>닫기</button><button className="button primary" type="submit" disabled={saving}>{saving ? "등록 중" : "제안 등록"}</button></div>
        </form>
      </dialog>
    </section>
  );
}
