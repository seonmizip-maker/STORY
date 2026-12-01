/* =====================================================================
 * main.js — 기능 구현 (콘텐츠는 data.js, 디자인은 style.css)
 * 구성: 0.유틸 / 1.빛 파티클 엔진 / 2.네비 / 3.HERO / 4.스크롤 효과 /
 *       5.ZONE / 6.FILM 플레이어 / 7.갤러리 / 8.예매 / 9.푸터
 * ===================================================================== */
"use strict";

/* ───────── 0. 유틸 ───────── */
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const fmt = n => n.toLocaleString("ko-KR") + "원";
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* 토스트 알림 — toast("메시지") */
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(toast.id); toast.id = setTimeout(() => t.classList.remove("show"), 2200);
}

/* 이미지 교체 안전장치: 웹 이미지가 로드 실패하면 .noimg 처리(그라데이션 배경만 보임)
 * [수정 가이드] 이미지는 <img src> 또는 data.js 의 img 값만 바꾸면 됩니다. */
function guardImg(img) {
  img.classList.remove("noimg");
  img.onerror = () => img.classList.add("noimg");
}
$$("img.swap").forEach(guardImg);

/* ───────── 1. 빛 파티클 엔진 (HERO·ZONE·FILM 공용) =====
 * LightField(canvas, {color, mode, count, interactive})
 *  mode: float(떠오름) / flow(좌→우 흐름) / burst(중심에서 퍼짐) / tunnel(빛의 터널)
 *  interactive:true 면 포인터 움직임을 따라 빛 입자를 생성 */
function LightField(canvas, opt = {}) {
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1, run = false, raf = 0, ps = [];
  const o = { color: "#8056D9", mode: "float", count: 90, interactive: false, ...opt };

  function resize() {                                   // 화면 크기·고해상도(DPR) 대응
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function spawn(p = {}, atPointer) {                   // 입자 1개 초기화
    const cx = W / 2, cy = H / 2, a = Math.random() * 6.283;
    const edge = o.mode === "burst" || o.mode === "tunnel";
    const d = edge ? Math.random() * 30 : 0;
    p.x = atPointer ? atPointer.x : edge ? cx + Math.cos(a) * d : Math.random() * W;
    p.y = atPointer ? atPointer.y : edge ? cy + Math.sin(a) * d : Math.random() * H;
    p.vx = atPointer ? (Math.random() - .5) * 2 : Math.cos(a); p.vy = atPointer ? (Math.random() - .5) * 2 : Math.sin(a);
    p.r = Math.random() * 2.2 + .6; p.life = atPointer ? 1 : Math.random(); p.ph = Math.random() * 6.283;
    return p;
  }
  function frame(t) {
    if (!run) return;
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = o.mode === "tunnel" ? "rgba(8,12,28,.18)" : "rgba(8,12,28,.28)"; // 잔상(트레일)
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const cx = W / 2, cy = H / 2;
    for (const p of ps) {
      if (o.mode === "float") { p.y -= .3 + p.r * .15; p.x += Math.sin(t / 1500 + p.ph) * .3; }
      else if (o.mode === "flow") { p.x += .8 + p.r * .4; p.y += Math.sin(p.x / 60 + p.ph) * .6; }
      else { const k = o.mode === "tunnel" ? .03 : .012;                       // 중심에서 가속하며 퍼짐
        p.x += (p.x - cx) * k + p.vx * .3; p.y += (p.y - cy) * k + p.vy * .3; p.r += o.mode === "tunnel" ? .02 : .005; }
      p.life -= p.pointer ? .02 : .0008;
      if (p.x < -20 || p.x > W + 20 || p.y < -20 || p.y > H + 20 || p.life <= 0) { spawn(p); p.pointer = false; }
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      g.addColorStop(0, o.color); g.addColorStop(1, "transparent");
      ctx.globalAlpha = Math.min(1, p.life + .2) * .85; ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1; raf = requestAnimationFrame(frame);
  }
  function fill() { resize(); ps = Array.from({ length: o.count }, () => spawn()); }
  if (o.interactive) {                                  // 마우스·터치로 빛 그리기
    const emit = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      for (let i = 0; i < 4; i++) { const p = ps[(Math.random() * ps.length) | 0]; spawn(p, { x, y }); p.pointer = true; p.r = Math.random() * 3 + 1; } };
    canvas.addEventListener("pointermove", emit); canvas.addEventListener("pointerdown", emit);
  }
  new ResizeObserver(fill).observe(canvas);
  fill();
  return {
    start() { if (!run && !reduceMotion) { run = true; raf = requestAnimationFrame(frame); } else if (reduceMotion) { frame(0); } },
    stop() { run = false; cancelAnimationFrame(raf); },
    set(c, m) { if (c) o.color = c; if (m && m !== o.mode) { o.mode = m; fill(); } }
  };
}
/* 화면에 보일 때만 애니메이션 작동 (배터리·성능 절약) */
function runWhenVisible(el, field) {
  new IntersectionObserver(([e]) => e.isIntersecting ? field.start() : field.stop()).observe(el);
}

/* ───────── 2. NAV : 햄버거 메뉴 / 스크롤 배경 / 현재 섹션 표시 / 진행바 ───────── */
const burger = $("#burger"), menu = $("#menu");
burger.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
});
menu.addEventListener("click", e => { if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); } });
addEventListener("scroll", () => {
  $(".nav").classList.toggle("solid", scrollY > 40);
  const h = document.documentElement; $("#progress").style.width = (scrollY / (h.scrollHeight - h.clientHeight)) * 100 + "%";
}, { passive: true });
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("#menu a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

/* ───────── 3. HERO : 파티클 + 문구 롤링 + D-day ───────── */
const heroField = LightField($("#heroCanvas"), { color: "#8fa6ff", mode: "float", count: window.innerWidth < 700 ? 60 : 130 });
runWhenVisible($("#hero"), heroField);

let ci = 0; const rolling = $("#rolling");               // data.js heroCopies 를 4초마다 교체
(function roll() {
  rolling.style.opacity = 0;
  setTimeout(() => { rolling.textContent = "“" + heroCopies[ci++ % heroCopies.length] + "”"; rolling.style.opacity = 1; }, 600);
  setTimeout(roll, 4200);
})();

(function dday() {                                       // 개막까지 남은 일수 계산
  const diff = Math.ceil((new Date(exhibition.open) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  $("#dday").textContent = diff > 0 ? `OPEN D-${diff}` : diff === 0 ? "오늘 개막!" : "NOW SHOWING";
})();

/* ───────── 4. 스크롤 효과 : 섹션 등장 + 숫자 카운트업 ───────── */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add("on"); io.unobserve(e.target);
  $$("[data-count]", e.target).forEach(el => {            // data-count="목표값" data-suffix="단위"
    const to = +el.dataset.count, suf = el.dataset.suffix || "", t0 = performance.now();
    (function step(t) { const p = Math.min((t - t0) / 1400, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
  });
}), { threshold: .15 });
$$(".reveal").forEach(el => io.observe(el));

/* ───────── 5. EXPERIENCE : ZONE 탭 + 인터랙티브 빛 캔버스 ───────── */
const zoneField = LightField($("#zoneCanvas"), { color: zones[0].color, mode: zones[0].mode, count: 70, interactive: true });
runWhenVisible($("#zoneCanvas"), zoneField);
function selectZone(i) {
  const z = zones[i];
  const stage = $("#zoneStage");
  const shortName = z.name.split(" · ")[0];
  const localName = z.name.split(" · ")[1];

  // Accent is deliberately scoped to EXPERIENCE so other sections keep their original colors.
  $("#experience").style.setProperty("--zone-accent", z.color);
  stage.dataset.zone = z.id;
  $("#zoneKicker").textContent = `SPACE ${z.id} / ${shortName}`;
  $("#zoneName").textContent = localName;
  $("#zoneDesc").textContent = z.desc;
  $("#zoneIndex").textContent = z.id;
  $("#zoneArtCaption").textContent = shortName;

  const img = $("#zoneImg");
  img.src = z.img;
  img.alt = `ZONE ${z.id} · ${localName}`;
  guardImg(img);

  zoneField.set(z.color, z.mode);
  $$("#zoneTabs button").forEach((b, k) => {
    const active = k === i;
    b.classList.toggle("on", active);
    b.setAttribute("aria-selected", active ? "true" : "false");
    b.tabIndex = active ? 0 : -1;
  });
}
zones.forEach((z, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.role = "tab";
  b.setAttribute("aria-selected", "false");
  b.tabIndex = i === 0 ? 0 : -1;
  b.textContent = `ZONE ${z.id} ${z.name.split(" · ")[0]}`;
  b.onclick = () => selectZone(i);
  b.onkeydown = e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = (i + (e.key === "ArrowRight" ? 1 : zones.length - 1)) % zones.length;
      $$("#zoneTabs button")[next].focus();
      selectZone(next);
    }
  };
  $("#zoneTabs").append(b);
});
selectZone(0);

/* ───────── 6. FILM : 스토리보드 기반 영상 플레이어 =====
 * 기획서의 컷(시간·자막·사운드)을 requestAnimationFrame 타이머로 재생합니다.
 * film.video 에 mp4 경로가 있으면 실제 <video> 로 자동 전환됩니다. */
const stage = $("#stage"), vid = $("#realVideo"), cap = $("#caption"), endc = $("#endcard");
const stageField = LightField($("#stageCanvas"), { color: "#8056D9", mode: "float", count: 80 });
let film = films[0], cutIdx = -1, t = 0, playing = false, last = 0;

function loadFilm(i) {
  film = films[i]; cutIdx = -1; t = 0; pause();
  $$("#filmTabs button").forEach((b, k) => b.classList.toggle("on", k === i));
  stage.classList.toggle("r916", film.ratio === "9:16");                 // 비율 전환
  $("#filmTitle").textContent = film.title;
  const sceneSets = [
    [
      { title: "빛의 시작", desc: "어둠 속 작은 빛이 깨어나는 순간", start: 0, end: 5.6, thumb: "assets/film-scenes/teaser-01.jpg" },
      { title: "감각의 확장", desc: "빛의 파동이 공간을 가득 채우는 순간", start: 5.6, end: 11.3, thumb: "assets/film-scenes/teaser-02.jpg" },
      { title: "빛 너머의 순간", desc: "새로운 세계의 문이 열리는 엔딩", start: 11.3, end: 16.88, thumb: "assets/film-scenes/teaser-03.jpg" }
    ],
    [
      { title: "자연의 빛", desc: "숲과 자연이 빛으로 깨어납니다", start: 0, end: 6.8, thumb: "assets/film-scenes/story-01.jpg" },
      { title: "빛의 흐름", desc: "빛의 파동이 공간을 가로지릅니다", start: 6.8, end: 13.6, thumb: "assets/film-scenes/story-02.jpg" },
      { title: "감각의 확장", desc: "빛과 색이 새로운 감각을 만듭니다", start: 13.6, end: 20.5, thumb: "assets/film-scenes/story-03.jpg" },
      { title: "빛과 마주하다", desc: "어둠 속에서 빛의 존재를 느낍니다", start: 20.5, end: 27.3, thumb: "assets/film-scenes/story-04.jpg" },
      { title: "빛 너머의 세계", desc: "빛의 여운이 남는 마지막 장면", start: 27.3, end: 34.23, thumb: "assets/film-scenes/story-05.jpg" }
    ],
    [
      { title: "빛 속으로 입장", desc: "빛의 문을 지나 새로운 공간으로", start: 0, end: 5.4, thumb: "assets/film-scenes/experience-01.jpg" },
      { title: "자연과 마주하다", desc: "푸른 빛의 공간을 따라 이동합니다", start: 5.4, end: 10.8, thumb: "assets/film-scenes/experience-02.jpg" },
      { title: "시간의 흐름", desc: "빛의 입자와 움직임을 경험합니다", start: 10.8, end: 16.3, thumb: "assets/film-scenes/experience-03.jpg" },
      { title: "빛의 순간", desc: "빛으로 완성되는 감각적인 엔딩", start: 16.3, end: 21.69, thumb: "assets/film-scenes/experience-04.jpg" }
    ]
  ];
  const sceneTitles = sceneSets[i];
  $("#filmEyebrow").textContent = `${film.tab} FILM · ${film.duration} SEC`;
  $("#filmDescription").textContent = [
    "어둠 속에서 시작된 빛이 세 가지 감각의 공간으로 이어지는 티저 영상입니다.",
    "자연과 시간, 감정의 색이 하나의 빛으로 연결되는 브랜드 필름입니다.",
    "관람객의 시선을 따라 세 개의 빛의 공간을 직접 경험하는 영상입니다."
  ][i];
  $("#sceneCount").textContent = `${String(sceneTitles.length).padStart(2,"0")} SCENES`;
  const sceneList = $("#sceneCards");
  sceneList.innerHTML = "";
  sceneTitles.forEach((scene, n) => {
    const li = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scene-card";
    button.dataset.start = scene.start;
    button.dataset.end = scene.end;
    button.setAttribute("aria-label", `장면 ${n + 1}: ${scene.title}, ${scene.start.toFixed(1)}초부터 ${scene.end.toFixed(1)}초까지`);
    const thumb = document.createElement("span");
    thumb.className = "scene-thumb";
    thumb.style.backgroundImage = `linear-gradient(0deg,rgba(4,9,24,.18),rgba(4,9,24,.05)),url("${scene.thumb}")`;
    const copy = document.createElement("span");
    copy.className = "scene-copy";
    const meta = document.createElement("span");
    const clock = sec => `00:${String(Math.floor(sec)).padStart(2,"0")}`;
    meta.className = "scene-card-meta";
    meta.innerHTML = `<b>SCENE ${String(n + 1).padStart(2,"0")}</b><i>${clock(scene.start)} – ${clock(scene.end)}</i>`;
    const title = document.createElement("strong");
    title.textContent = scene.title;
    const desc = document.createElement("span");
    desc.className = "scene-card-desc";
    desc.textContent = scene.desc;
    copy.append(meta, title, desc);
    button.append(thumb, copy);
    button.onclick = () => { seek(scene.start + 0.02); if (!playing) play(); };
    li.append(button);
    sceneList.append(li);
  });
  const real = !!film.video;                                              // 실제 영상 모드
  vid.hidden = !real;
  if (real) {
    vid.pause();
    vid.src = film.video;
    vid.load();
  } else {
    vid.pause();
    vid.removeAttribute("src");
  }
  $("#stageCanvas").hidden = $("#stageImg").hidden = real;
  render(0, true);
  update();
}
function render(k, force) {                                               // 컷이 바뀔 때 화면 갱신
  if (k === cutIdx && !force) return; cutIdx = k;
  const c = film.cuts[k], img = $("#stageImg");
  stageField.set(c.color, c.mode); stageField.start();
  if (c.img) { img.src = c.img; img.alt = c.desc; guardImg(img); } else { img.removeAttribute("src"); }
  img.style.opacity = c.img ? "" : 0;
  cap.classList.remove("show");
  setTimeout(() => { cap.textContent = c.cap; if (c.cap) cap.classList.add("show"); }, 250);
  endc.classList.toggle("show", !!c.end);
  const activeScene = [...$("#sceneCards").querySelectorAll(".scene-card")].findIndex(button => {
    return t >= Number(button.dataset.start) && t < Number(button.dataset.end);
  });
  $$("#sceneCards .scene-card").forEach((b, n) => {
    const active = n === activeScene;
    b.classList.toggle("on", active);
    b.setAttribute("aria-current", active ? "true" : "false");
  });
}
function update() {                                                       // 현재 시간 t 기준으로 화면·진행바 갱신
  const k = film.cuts.findIndex(c => t >= c.s && t < c.e);
  render(k === -1 ? film.cuts.length - 1 : k);
  $("#barFill").style.width = t / film.duration * 100 + "%";
  $("#time").textContent = Math.floor(t / 60) + ":" + String(Math.floor(t % 60)).padStart(2, "0");
}
function tick(now) {                                                      // 재생 루프
  if (!playing) return;
  t += (now - last) / 1000; last = now;
  if (t >= film.duration) { t = film.duration - .01; pause(); }
  update();
  if (playing) requestAnimationFrame(tick);
}
function play() {
  if (film.video) {
    if (vid.ended || t >= film.duration - .05) vid.currentTime = 0;
    const result = vid.play();
    if (result && result.catch) result.catch(() => { playing = false; $("#playBtn").textContent = "▶"; });
    return;
  }
  if (t >= film.duration - .05) t = 0;
  playing = true; last = performance.now(); $("#playBtn").textContent = "❚❚"; requestAnimationFrame(tick);
}
function pause() { playing = false; $("#playBtn").textContent = "▶"; if (film.video) vid.pause(); }
function seek(sec) {
  t = Math.max(0, Math.min(sec, film.duration - .01));
  if (film.video && Number.isFinite(vid.duration)) vid.currentTime = t;
  last = performance.now(); update();
}

vid.addEventListener("loadedmetadata", () => {
  if (!film.video) return;
  film.duration = Number.isFinite(vid.duration) ? vid.duration : film.duration;
  t = 0;
  $("#filmEyebrow").textContent = `${film.tab} FILM · ${Math.round(film.duration)} SEC`;
  update();
});
vid.addEventListener("timeupdate", () => {
  if (!film.video) return;
  t = vid.currentTime || 0;
  playing = !vid.paused && !vid.ended;
  $("#playBtn").textContent = playing ? "❚❚" : "▶";
  update();
});
vid.addEventListener("play", () => { playing = true; $("#playBtn").textContent = "❚❚"; });
vid.addEventListener("pause", () => { playing = false; $("#playBtn").textContent = "▶"; });
vid.addEventListener("ended", () => { playing = false; $("#playBtn").textContent = "▶"; t = film.duration; update(); });

films.forEach((f, i) => { const b = document.createElement("button"); b.role = "tab"; b.textContent = f.tab; b.onclick = () => loadFilm(i); $("#filmTabs").append(b); });
$("#playBtn").onclick = () => playing ? pause() : play();
$("#bar").onclick = e => { const r = e.currentTarget.getBoundingClientRect(); seek((e.clientX - r.left) / r.width * film.duration); };

$("#fsBtn").onclick = () => document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.();
stage.onclick = e => { if (e.target !== vid) playing ? pause() : play(); };
new IntersectionObserver(([e]) => { if (!e.isIntersecting) pause(); }).observe($("#player"));  // 화면 벗어나면 자동 정지
loadFilm(0);

/* ───────── 7. GALLERY : 라이트박스 (←/→/ESC 키보드 지원) ───────── */
const gImgs = $$(".gallery img"), lb = $("#lightbox"); let gi = 0;
function openLb(i) {
  gi = (i + gImgs.length) % gImgs.length;
  $("img", lb).src = gImgs[gi].src; $("p", lb).textContent = gImgs[gi].dataset.cap || gImgs[gi].alt; lb.hidden = false;
}
gImgs.forEach((im, i) => im.parentElement.onclick = () => openLb(i));
$("#lbClose").onclick = () => lb.hidden = true;
$("#lbPrev").onclick = () => openLb(gi - 1); $("#lbNext").onclick = () => openLb(gi + 1);
lb.onclick = e => { if (e.target === lb) lb.hidden = true; };
addEventListener("keydown", e => { if (lb.hidden) return;
  if (e.key === "Escape") lb.hidden = true; if (e.key === "ArrowLeft") openLb(gi - 1); if (e.key === "ArrowRight") openLb(gi + 1); });

/* ───────── 8. BOOKING : 날짜 제한(기간·월요일 휴관) + 금액 계산 + 검증 ───────── */
const bDate = $("#bDate"); let qty = 2;
bDate.min = exhibition.open; bDate.max = exhibition.close;
function calc() {                                                         // 금액·할인액 표시
  $("#bQty").textContent = qty;
  $("#bTotal").textContent = fmt(exhibition.presale * qty);
  $("#bSave").textContent = `(정가 대비 ${fmt((exhibition.price - exhibition.presale) * qty)} 절약)`;
}
$$(".qty button").forEach(b => b.onclick = () => { qty = Math.max(1, Math.min(exhibition.maxQty, qty + +b.dataset.q)); calc(); });
calc();
$("#bookForm").addEventListener("submit", e => {
  e.preventDefault();
  const err = $("#bErr"), name = $("#bName").value.trim(), tel = $("#bTel").value.replace(/\D/g, "");
  const d = new Date(bDate.value + "T00:00:00");
  err.textContent =
    !bDate.value ? "관람일을 선택해 주세요." :
    (bDate.value < exhibition.open || bDate.value > exhibition.close) ? "전시 기간(2027.03.01–05.31) 내 날짜를 선택해 주세요." :
    d.getDay() === exhibition.closedWeekday ? "월요일은 휴관일입니다. 다른 날짜를 선택해 주세요." :
    name.length < 2 ? "이름을 2자 이상 입력해 주세요." :
    !/^01\d{8,9}$/.test(tel) ? "연락처를 올바르게 입력해 주세요. (예: 010-1234-5678)" : "";
  if (err.textContent) return;
  /* [수정 가이드] 실제 서비스 연결 지점: 여기서 fetch("/api/booking", {method:"POST", body: JSON.stringify(...)}) 호출 */
  toast(`${name}님, ${bDate.value} ${qty}명 예매 신청 완료! (데모)`); e.target.reset(); qty = 2; calc();
});

/* ───────── 9. FOOTER : 해시태그 복사 / 공유 ───────── */
$("#tags").textContent = exhibition.hashtags.join("  ");
$("#copyTags").onclick = () => navigator.clipboard?.writeText(exhibition.hashtags.join(" ")).then(() => toast("해시태그를 복사했어요"), () => toast("복사에 실패했어요"));
$("#shareBtn").onclick = async () => {                                    // 모바일은 공유시트, PC는 링크 복사
  const data = { title: document.title, url: location.href };
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); toast("링크를 복사했어요"); } } catch (_) {}
};
