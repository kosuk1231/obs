/* 행사 정보 — 이름·소속·문구를 바꿀 때는 이 파일만 고치면 됩니다. */
window.EVENT_DATA = {
  host: '서울특별시사회복지사협회 정책위원회',
  title: {
    small: '사회복지사 인공지능',
    big: '실천윤리',
    gold: '가이드라인(안)',
    tail: '마련을 위한 정책토론회'
  },
  fullTitle: '사회복지사 인공지능 실천윤리 가이드라인(안) 마련을 위한 정책토론회',
  date: '2026. 12. 16.(수) 오후 3시~5시',
  place: '서울시사회복지사협회 교육장',
  online: '서울사회복지사 유튜브',

  tabs: [
    { id: 'opening', label: '오프닝' },
    { id: 'talk1', label: '발제 1' },
    { id: 'talk2', label: '발제 2' },
    { id: 'panel', label: '토론' },
    { id: 'ending', label: '마무리' }
  ],

  talks: {
    talk1: {
      no: '발제 1',
      title: '왜, 어떻게 만들었는가',
      sub: '사회복지사 AI 실천윤리 가이드라인 개발 과정과 주요 쟁점',
      speakers: [
        { name: '김아래미', role: '교수', org: '서울여자대학교 사회복지학과' },
        { name: '김민재', role: '위원', org: '서울특별시사회복지사협회 정책위원회' }
      ]
    },
    talk2: {
      no: '발제 2',
      title: '무엇을 지킬 것인가',
      sub: '사회복지사 인공지능(AI) 실천윤리 가이드라인(안)의 주요 내용과 현장 적용 과제',
      speakers: [
        { name: '황흥기', role: '대표', org: '넥스트임팩트, 한양여자대학교 사회복지학과 겸임교수' }
      ]
    }
  },

  /* 오프닝 사회자(운영 패널에서 바꿀 수 있음) */
  mc: { label: '사회', name: '고석우', role: '과장', org: '서울특별시사회복지사협회' },

  /* 인사말 */
  greeting: { label: '인사말', name: '곽경인', role: '회장', org: '서울특별시사회복지사협회' },

  panel: [
    { name: '조소연', role: '대표', org: '사회복지연구소 마실, 숭실대학교 사회복지대학원 겸임교수', chair: true },
    { name: '김윤영', role: '교수', org: '전북대학교 사회복지학과' },
    { name: '박성목', role: '팀장', org: '성동구립 송정동노인복지관' },
    { name: '서미연', role: '부장', org: '동대문종합사회복지관' },
    { name: '이재흥', role: '상임이사', org: '시민기술네트워크' }
  ],

  /* 운영 패널의 화면 버튼. obs 값은 아래 obsScenes 의 키입니다. */
  cues: [
    { id: 'wait',     label: '대기 화면',    layout: 'title', tab: 'opening', obs: 'title', badge: '12. 16.(수) 오후 3시 시작' },
    { id: 'ready',    label: '자리 정돈 중',  layout: 'title', tab: 'opening', obs: 'title', badge: '자리 정돈 중' },
    { id: 'opening',  label: '오프닝·사회',  layout: 'main',  tab: 'opening', obs: 'main', person: 'mc' },
    { id: 'greeting', label: '회장 인사말',  layout: 'main',  tab: 'opening', obs: 'main', person: 'greeting' },
    { id: 'full',     label: '전체 풀샷',    layout: 'full',  tab: null,      obs: 'full' },
    { id: 'talk1',    label: '발제 1',      layout: 'talk',  tab: 'talk1',   obs: 'talk', talk: 'talk1' },
    { id: 'talk2',    label: '발제 2',      layout: 'talk',  tab: 'talk2',   obs: 'talk', talk: 'talk2' },
    { id: 'panel',    label: '토론',        layout: 'panel', tab: 'panel',   obs: 'main' },
    { id: 'chair',    label: '좌장',        layout: 'chair', tab: 'panel',   obs: 'chair' },
    { id: 'break',    label: '휴식',        layout: 'title', tab: null,      obs: 'title', badge: '잠시 휴식 중입니다' },
    { id: 'closing',  label: '마무리 인사',  layout: 'main',  tab: 'ending',  obs: 'main', person: 'mc' },
    { id: 'end',      label: '종료 화면',    layout: 'title', tab: 'ending',  obs: 'title', badge: '시청해 주셔서 감사합니다' }
  ],

  /* OBS 장면·소스 이름(운영 패널 설정에서 바꿀 수 있음) */
  obsScenes: { title: '중계 1 타이틀', main: '중계 2 메인캠', talk: '중계 3 발표', full: '중계 4 풀샷', chair: '중계 5 좌장' },
  /* 풀샷캠·좌장캠을 따로 두지 않으면 메인캠을 그대로 씁니다. 별도 카메라가 있으면 그 소스 이름으로 바꾸세요. */
  obsSources: { overlay: '중계화면', laptop: '노트북', speakerCam: '발표자캠', mainCam: '메인캠', fullCam: '메인캠', chairCam: '메인캠', sign: '수어통역' },

  /* 영상이 들어가는 자리(1920×1080 기준). 송출 화면과 OBS 자동 배치가 같은 값을 씁니다. */
  boxes: {
    main: { x: 52,   y: 132, w: 1280, h: 720 },
    side: { x: 1392, y: 132, w: 480,  h: 270 },
    sign: { x: 1392, y: 690, w: 480,  h: 270 },
    full: { x: 0,    y: 0,   w: 1920, h: 1080 }
  }
};
