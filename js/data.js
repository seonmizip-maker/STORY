/* =====================================================================
 * data.js — 콘텐츠 데이터 (기획서 내용). 문구·가격·영상 컷은 이 파일만 고치면 됩니다.
 * ===================================================================== */

/* [수정 가이드] 전시 기본 정보 · 가격 (예매 계산기와 D-day가 이 값을 사용) */
const exhibition = {
  open: "2027-03-01", close: "2027-05-31",
  closedWeekday: 1,            // 휴관 요일 (0=일, 1=월 ...)
  price: 20000, presale: 16000, // 일반가 / 사전 예매가
  maxQty: 10,
  hashtags: ["#BEYONDTHELIGHT", "#빛너머의감각", "#미디어아트", "#몰입형전시"]
};

/* [수정 가이드] HERO 롤링 문구 — 3개 기획안의 메인 카피 */
const heroCopies = [
  "빛은 어디까지 이어질 수 있을까?",
  "빛 너머에는 또 다른 세계가 펼쳐진다.",
  "당신이 빛 속으로 들어간다면?"
];

/* [수정 가이드] ZONE 3종. color: 포인트 컬러 / mode: 캔버스 움직임(float, flow, burst, tunnel)
 * img: 교체 가능한 대표 이미지 주소 */
const zones = [
  { id: "01", name: "NATURE OF LIGHT · 자연의 빛", color: "#4DAD78", mode: "float",
    desc: "숲, 바다, 꽃. 자연의 움직임이 빛으로 다시 태어나 생명력을 깨웁니다.",
    img: "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=70" },
  { id: "02", name: "FRAGMENTS OF TIME · 시간의 조각", color: "#626DDA", mode: "flow",
    desc: "수많은 빛의 입자가 흐르며 시간과 기억의 흔적을 남깁니다.",
    img: "https://images.unsplash.com/photo-1419242902214-272b3f66ee7a?auto=format&fit=crop&w=1000&q=70" },
  { id: "03", name: "COLORS OF EMOTION · 감정의 색", color: "#E77EAC", mode: "burst",
    desc: "당신의 움직임에 반응해 공간 전체의 색채가 피어납니다.",
    img: "https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=70" }
];

/* [수정 가이드] 영상 3종 스토리보드. 기획서의 컷 표와 동일.
 *  film.video : 실제 mp4 경로를 넣으면 시뮬레이션 대신 <video>가 재생됨 (예: "assets/teaser.mp4")
 *  cut: s,e(초) / cap(자막) / desc(장면·카메라) / sfx(사운드) / color / mode / img(교체용 이미지) / end(엔딩 카드 여부) */
const U = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=70`;
const films = [
  { id: "teaser", tab: "TEASER", title: "빛이 깨어나는 순간", ratio: "9:16", duration: 16.88, video: "assets/videos/teaser.mp4",
    cuts: [
      { s: 0, e: 2, cap: "", desc: "완전한 어둠 속 작은 빛 입자 하나. ECU, 미세한 푸시인.", sfx: "낮고 깊은 드론, 미세한 전자음", color: "#9fb8ff", mode: "float", img: U("photo-1507400492013-162706c8c05e") },
      { s: 2, e: 5, cap: "우리가 알고 있던 빛…", desc: "빛이 퍼지며 파동 생성. 푸시인 + 슬로모션.", sfx: "저음에서 상승하는 신스", color: "#315BCE", mode: "burst", img: U("photo-1534796636912-3b95b3ab5986") },
      { s: 5, e: 8, cap: "…그 너머에는", desc: "끝없이 이어지는 빛의 터널. 트래킹 샷.", sfx: "공간감 있는 신스 패드, 웅장한 상승음", color: "#8056D9", mode: "tunnel", img: U("photo-1419242902214-272b3f66ee7a") },
      { s: 8, e: 12, cap: "새로운 감각이 시작된다.", desc: "자연의 빛과 추상 입자의 교차. 트래킹 + 오비탈.", sfx: "절정, 맑은 크리스탈 사운드", color: "#4DAD78", mode: "flow", img: U("photo-1470071459604-3b5ec3a7fe05") },
      { s: 12, e: 15, cap: "", end: true, desc: "빛이 사라지고 전시명 공개. 고정 화면, 타이포 페이드인.", sfx: "크리스탈 잔향, 페이드아웃", color: "#8056D9", mode: "float", img: "" }
    ] },
  { id: "brand", tab: "STORY", title: "빛 너머의 세계로", ratio: "16:9", duration: 34.23, video: "assets/videos/story.mp4",
    cuts: [
      { s: 0, e: 4, cap: "빛 너머에는…", desc: "거대한 빛의 문이 열리고 카메라가 진입. LS, 푸시인.", sfx: "웅장한 저음, 공간감 있는 신스", color: "#9fb8ff", mode: "tunnel", img: U("photo-1507400492013-162706c8c05e") },
      { s: 4, e: 9, cap: "자연이 빛으로 깨어나고", desc: "빛으로 깨어나는 숲. 트래킹.", sfx: "바람, 자연 앰비언스", color: "#4DAD78", mode: "float", img: U("photo-1441974231531-c6227db76b6e") },
      { s: 9, e: 14, cap: "", desc: "빛의 파도와 꽃. 패닝 + 슬로모션.", sfx: "잔잔한 물결", color: "#2bb3c9", mode: "flow", img: U("photo-1518837695005-2083093ee35b") },
      { s: 14, e: 19, cap: "시간은 빛의 흔적으로 남고", desc: "공중에 떠오르는 빛의 입자. 매크로 트래킹.", sfx: "잔잔한 피아노, 전자음", color: "#626DDA", mode: "float", img: U("photo-1534796636912-3b95b3ab5986") },
      { s: 19, e: 24, cap: "", desc: "빛의 궤적과 색채가 변화. 오비탈, 풀아웃.", sfx: "리듬감 있는 전자음", color: "#8056D9", mode: "flow", img: U("photo-1419242902214-272b3f66ee7a") },
      { s: 24, e: 29, cap: "감정은 색으로 피어나며", desc: "관람객 실루엣에 빛이 반응. MS 푸시인.", sfx: "부드러운 신스, 벨 사운드", color: "#E77EAC", mode: "burst", img: U("photo-1550684848-fac1c5b4e853") },
      { s: 29, e: 34, cap: "", desc: "움직임에 따라 공간 전체가 변화. 오비탈.", sfx: "클라이맥스, 공간계 사운드", color: "#ff9a5c", mode: "burst", img: U("photo-1550684848-fac1c5b4e853") },
      { s: 34, e: 37, cap: "빛 너머의 감각을 만나다.", desc: "세 공간의 빛이 하나로 모임. 중앙 푸시인.", sfx: "절정, 강렬한 빛 효과음", color: "#F5F7FF", mode: "tunnel", img: U("photo-1534796636912-3b95b3ab5986") },
      { s: 37, e: 40, cap: "", end: true, desc: "전시명과 일정 등장. 고정 화면.", sfx: "피아노 잔향, 페이드아웃", color: "#8056D9", mode: "float", img: "" }
    ] },
  { id: "experience", tab: "EXPERIENCE", title: "당신이 빛 속으로 들어간다면", ratio: "9:16", duration: 21.69, video: "assets/videos/experience.mp4",
    cuts: [
      { s: 0, e: 3, cap: "지금, 빛 속으로 들어가 보세요.", desc: "관람객 시점으로 어두운 입구를 지나 입장. POV 트래킹.", sfx: "발걸음, 공간이 열리는 사운드", color: "#315BCE", mode: "tunnel", img: U("photo-1507400492013-162706c8c05e") },
      { s: 3, e: 5.5, cap: "빛으로 깨어나는 자연", desc: "빛의 숲길을 걷는다. POV, 패닝.", sfx: "바람, 잎사귀 소리", color: "#4DAD78", mode: "float", img: U("photo-1470071459604-3b5ec3a7fe05") },
      { s: 5.5, e: 8, cap: "", desc: "푸른 바다의 빛이 공간을 채운다. 전진과 틸트.", sfx: "물결, 파도 소리", color: "#2bb3c9", mode: "flow", img: U("photo-1518837695005-2083093ee35b") },
      { s: 8, e: 10.5, cap: "시간이 빛의 조각이 되어", desc: "빛 입자가 떠오름. 입자를 따라 전진.", sfx: "반짝이는 전자음, 잔향", color: "#626DDA", mode: "float", img: U("photo-1419242902214-272b3f66ee7a") },
      { s: 10.5, e: 12, cap: "", desc: "색채가 빠르게 변하며 다음 공간으로. 매치컷.", sfx: "상승하는 전자음", color: "#8056D9", mode: "tunnel", img: U("photo-1534796636912-3b95b3ab5986") },
      { s: 12, e: 16, cap: "당신의 움직임이 작품이 되는 순간", desc: "손을 뻗자 빛과 색채가 반응. POV → 오비탈.", sfx: "크리스탈 사운드, 클라이맥스", color: "#E77EAC", mode: "burst", img: U("photo-1550684848-fac1c5b4e853") },
      { s: 16, e: 18, cap: "", end: true, desc: "전시명과 일정 노출. 고정 화면.", sfx: "크리스탈 잔향, 페이드아웃", color: "#8056D9", mode: "float", img: "" }
    ] }
];
