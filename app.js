const PLACE_ID = "107778070777162";
const state = { count: 1, cursor: null, seen: new Set(), busy: false };
const $ = (id) => document.getElementById(id);
const results = $("results");
const searchBtn = $("searchBtn");
const moreBtn = $("moreBtn");
let toastTimer;

function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
function setStatus(text) { $("statusText").textContent = text; }
function setBusy(busy) {
  state.busy = busy;
  searchBtn.disabled = busy;
  searchBtn.textContent = busy ? "검색 중..." : "⌕ 서버 검색하기";
  moreBtn.disabled = busy;
}
function emptyState(title, detail) {
  results.innerHTML = `<div class="empty-state"><div class="empty-icon">⌕</div><strong>${title}</strong><span>${detail}</span></div>`;
}
function serverCard(server) {
  const card = document.createElement("article");
  card.className = "server-card";
  const left = document.createElement("div");
  left.className = "server-left";
  const icon = document.createElement("div");
  icon.className = "server-icon";
  icon.textContent = "🥚";
  const info = document.createElement("div");
  const name = document.createElement("div");
  name.className = "server-name";
  name.textContent = `공개 서버 · ${server.id.slice(0, 8)}`;
  const meta = document.createElement("div");
  meta.className = "server-meta";
  meta.textContent = `최대 ${server.maxPlayers}명 · 서버 ID 확인됨`;
  info.append(name, meta);
  left.append(icon, info);

  const right = document.createElement("div");
  right.style.display = "flex";
  right.style.alignItems = "center";
  const count = document.createElement("span");
  count.className = "player-count";
  count.textContent = `${server.playing} / ${server.maxPlayers}명`;
  const join = document.createElement("a");
  join.className = "join-btn";
  join.textContent = "입장 ↗";
  join.href = `https://www.roblox.com/games/start?placeId=${PLACE_ID}&gameInstanceId=${encodeURIComponent(server.id)}`;
  join.target = "_blank";
  join.rel = "noopener noreferrer";
  right.append(count, join);
  card.append(left, right);
  return card;
}
async function loadServers(reset = false) {
  if (state.busy) return;
  if (reset) {
    state.cursor = null;
    state.seen.clear();
    results.innerHTML = "";
    $("resultCount").textContent = "0";
  }
  setBusy(true);
  setStatus("Roblox 서버 검색 중");
  try {
    const url = new URL("/api/servers", window.location.origin);
    if (state.cursor) url.searchParams.set("cursor", state.cursor);
    const response = await fetch(url);
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || "서버 검색에 실패했습니다.");
    const matching = (payload.data || []).filter((server) =>
      server.playing === state.count && server.id && !state.seen.has(server.id)
    );
    matching.forEach((server) => {
      state.seen.add(server.id);
      results.appendChild(serverCard(server));
    });
    $("resultCount").textContent = String(state.seen.size);
    state.cursor = payload.nextPageCursor || null;
    moreBtn.hidden = !state.cursor;
    if (!state.seen.size) {
      emptyState(
        "조건에 맞는 서버를 아직 찾지 못했어요",
        "다음 서버 목록을 확인하거나 잠시 후 다시 검색해 보세요."
      );
    }
    setStatus(`${state.seen.size}개 서버 발견`);
    if (!matching.length && state.cursor) toast("이번 목록에는 조건에 맞는 서버가 없어요. 다음 목록을 확인해 보세요.");
    else if (matching.length) toast(`${matching.length}개의 ${state.count}인 서버를 찾았어요.`);
  } catch (error) {
    setStatus("검색 실패");
    if (!state.seen.size) emptyState("서버 목록을 불러오지 못했어요", error.message);
    toast(error.message);
  } finally {
    setBusy(false);
  }
}
document.querySelectorAll(".segment").forEach((button) => {
  button.addEventListener("click", () => {
    state.count = Number(button.dataset.count);
    document.querySelectorAll(".segment").forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    loadServers(true);
  });
});
searchBtn.addEventListener("click", () => loadServers(true));
$("refreshBtn").addEventListener("click", () => loadServers(true));
moreBtn.addEventListener("click", () => loadServers(false));
