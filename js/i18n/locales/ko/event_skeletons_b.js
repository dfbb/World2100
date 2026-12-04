/**
 * Culture choice event skeletons B (60 keys, ko).
 * Opens with a distinctive culture slot at char 0 for unique 40-char prefixes.
 * Media lines stay <= 50 chars (including placeholder text); particle-neutral framing around slots.
 */
export const EVENT_SKELETONS_B = {
  war_proxy_aid: {
    title: '이웃국 분쟁에 상반된 로비 쇄도',
    text: '{civicLandmark} 앞에서 상반된 로비 단체가 이웃국 소요를 두고 {country} 측을 압박했다. 중립 의료 키트 지원과 접경 민병대 훈련이 맞선다.',
    media: { state: '외교부, 차분한 외교·의료 구호 강조', market: '응급 물품·국경 보안 업체 문의 증가', tabloid: '찻집 원로들, 종이 지도에 숟가락 작전도' },
    options: {
      opt_a: { label: '중립 의료 키트와 의료진 파견', outcome: '인도적 위상이 세계적으로 뛰었으나 강경파는 지렛대가 얇다고 투덜댔다.' },
      opt_b: { label: '우호 접경 민병대 자금·훈련 지원', outcome: '국경 완충선은 빨리 굳었으나 특사들은 브리핑마다 이마 땀을 닦았다.' },
    },
  },
  war_mutiny_rations: {
    title: '주둔군, 부실 급식·체불 항의 농성',
    text: '{foodRitual} 향이 도심에 퍼질 때 외딴 {country} 부대가 곰팡이 빵과 급여 지연에 농성했다. 납품업체 감사냐, 지휘관 조용한 전출이냐.',
    media: { state: '국방 군수국, 주둔지 급식 전면 점검', market: '군 급식 납품 계약, 준법 심사 강화', tabloid: '치켜든 건빵 하나, 법봉처럼 묵직한 소리' },
    options: {
      opt_a: { label: '체불 수당 지급·급식 업체 감사', outcome: '뜨거운 스튜와 절도 있는 경례가 돌아왔고 인맥 좋던 업체 둘이 사라졌다.' },
      opt_b: { label: '부대 지휘관만 조용히 인사 이동', outcome: '감사 비용은 아끼고 잡음은 가라앉았으나 국물은 여전히 멀건 편이었다.' },
    },
  },
  war_draft_lottery: {
    title: '공병대, 전문 인력 모집난 직면',
    text: '{youthTrend} 호황 속에 {country} 공병대 지원자가 급감했다. 국방부는 민간 기술복무 트랙 신설과 전문 부사관 급여 대폭 인상을 저울질한다.',
    media: { state: '인사위, 현대형 전문 인력 충원 논의', market: '공대 졸업생, 공공·민간 제안 비교 분주', tabloid: '모병 포스터, 제식보다 막사 회선 속도 강조' },
    options: {
      opt_a: { label: '시민·기술 대체복무 트랙 신설', outcome: '이공계 졸업생이 빈자리를 메웠으나 자유주의 진영은 의무화에 찡그렸다.' },
      opt_b: { label: '전문 지원병 급여 대폭 인상', outcome: '유능한 지원자가 자발적으로 블록을 돌며 줄 섰고 재무부는 움찔했다.' },
    },
  },
  war_ceasefire_monitor: {
    title: '역내 휴전 협정, 중립 감시단 요청',
    text: '{civicDrink} 찻잔 옆에 {country} 측의 평화 검증을 구하는 위태로운 휴전 요청서가 놓였다. 국내 중재 회담 개최와 중립 레이더 감시단 파견이 맞선다.',
    media: { state: '역내 특사단, 건설적 휴전 검증 환영', market: '회의 호텔·지상 레이더 임차 수요 활기', tabloid: '의전팀, 양측 의자 간격 밀리미터 측정' },
    options: {
      opt_a: { label: '국내서 고위급 평화 중재 회담 개최', outcome: '중재자 위상이 빛났고 출근길 도로는 나흘간 의전 행렬에 양보했다.' },
      opt_b: { label: '중립 레이더 감시 검증팀 파견', outcome: '정밀 센서 기록에 양측 모두 수긍했고 현장 운용팀 숙련도도 올랐다.' },
    },
  },
  war_spacewar_debris: {
    title: '대위성 시험에 궤도 파편 경보',
    text: '{sciFiTwist} 예정 항로 인근서 외국의 시험이 {country} 상공에 파편을 뿌렸다. 우주청은 금지 조약 추진과 자국 통신위성 방호 보강을 검토한다.',
    media: { state: '추적 돔, 신규 저궤도 파편 목록 감시', market: '위성 보험료·차폐 합금 업체 동반 상승', tabloid: '별 관측객 “소원 빌 때 볼트 파편 제외”' },
    options: {
      opt_a: { label: '대위성 시험 금지 국제 조약 주도', outcome: '세계 연구소가 기립박수를 쳤으나 장성들은 조약이 볼트를 못 막는다고 했다.' },
      opt_b: { label: '자국 통신위성 방호·회피 성능 강화', outcome: '데이터 회선은 굳건히 버텼고 우주 예산은 탈출 속도를 달성했다.' },
    },
  },
  dip_summit_hosting: {
    title: '역내 정상회의 순번 의장국 도래',
    text: '{metroHub} 가로마다 깃발이 걸리며 역내 정상회의 주최 차례가 {country}에 돌아왔다. 친환경 노면전차 첫선과 알뜰 화상 포럼이 맞선다.',
    media: { state: '외교부, 연례 역내 정상회의 막바지 준비', market: '숙박·저탄소 대중교통 시공사 수주 주목', tabloid: '주민들 “의전 행렬, 단골 아침 골목 피해달라”' },
    options: {
      opt_a: { label: '신형 친환경 노면전차·회담장 공개', outcome: '외신이 매끈한 교통을 칭송했고 통근자들은 새 전차를 고스란히 물려받았다.' },
      opt_b: { label: '알뜰 화상회의 형식으로 정상회의 진행', outcome: '레드카펫 수백만 달러를 아꼈으나 특사 둘이 음소거 해제를 잊었다.' },
    },
  },
  dip_sanction_waiver: {
    title: '제3국 제재로 핵심 예비 부품 지연',
    text: '{flagshipIndustry} 주력 라인이 {country}행 밸브 화물의 제3국 제재 지연으로 멈췄다. 인도적 예외 허가 신청과 국내 공급사 전환이 대립한다.',
    media: { state: '통상 당국, 제재국에 파급 피해 전달', market: '국산 정밀 밸브 제조사 대체 수혜 강세', tabloid: '현장 기술자 “점심시간에 황동 깎아 쓰겠다”' },
    options: {
      opt_a: { label: '공식 무역 예외·면제 허가 신청', outcome: '화물이 빨리 풀려 교대 근무를 지켰으나 자강론자들은 크게 반발했다.' },
      opt_b: { label: '국내 부품 공급사 전환 자금 지원', outcome: '겨울쯤 국산 밸브가 딱 들어맞았다. 초기 비용은 컸으나 이후가 든든했다.' },
    },
  },
  dip_banter_mascot: {
    title: '이웃국 광고, 대표 향토 음식 원조 주장',
    text: '{foodRitual} 요리가 이웃국 관광 광고에 단독 발명품으로 등장해 {country} 여론이 술렁였다. 유쾌한 공동 요리 대회와 엄중한 공식 항의 서한이 맞선다.',
    media: { state: '관광청 “원조 현지 미식 직접 맛보시길”', market: '향신료 수출·지역 식당, 즐거운 홍보 특수', tabloid: '{satireTitle}, 맛 심판 후 허리 두 치수↑' },
    options: {
      opt_a: { label: '유쾌한 합동 요리 대결 행사 제안', outcome: '양국 시민이 웃고 예약이 폭주했으나 비법 향신료 논쟁은 미결로 남았다.' },
      opt_b: { label: '차갑고 엄격한 외교 의전 항의 발송', outcome: '원조파는 자존심에 환호했고 이웃국은 정중한 찍어 먹기 안내서로 답했다.' },
    },
  },
  dip_other_sistercity: {
    title: '시장단, 자매도시 협정 20건 무더기 제출',
    text: '{festival} 만찬 직후 시장들이 {country} 외교부에 자매도시 20건을 올렸다. 학생·학자 교류 장학금 지원과 실무 상공회의소 연계가 맞붙는다.',
    media: { state: '지자체 교류, 문화·통상 접점 확대', market: '유학 여행사·수출 상공회 연계 모색', tabloid: '감사 결과 단골 선물은 황금 열쇠·벽달력' },
    options: {
      opt_a: { label: '학생·학자 상호 교류 장학금 지원', outcome: '캠퍼스에 공동 연구실과 수십 년 갈 따뜻한 우정이 싹텄다.' },
      opt_b: { label: '실용적 상공회의소 교역에 집중', outcome: '시적인 기념패는 줄었으나 실제 발주서에 상인들이 활짝 웃었다.' },
    },
  },
  dip_treaty_river: {
    title: '공유 하천 유역 협정 갱신 시한 도래',
    text: '{climateStress} 여파로 국경 하천 수위가 요동치는 가운데 {country} 수자원 협정이 갱신을 맞았다. 실시간 유량계 의무화와 탄력적 계절 협의가 맞선다.',
    media: { state: '공동 유역위, 향후 10년 협정 협상 개시', market: '수력 발전·하류 관개 농가, 수위 주시', tabloid: '낚시꾼 합의 “부표 넘은 물고기는 관광객”' },
    options: {
      opt_a: { label: '구속력 있는 실시간 유량계 협정 서명', outcome: '습지가 살아나고 특사들은 웃었으나 갈수기 댐 운용 폭은 좁아졌다.' },
      opt_b: { label: '유연한 계절별 장관급 협의 유지', outcome: '국내 터빈 재량은 넓게 지켰으나 이웃국 신문에 날 선 사설이 실렸다.' },
    },
  },
  dip_visa_waiver: {
    title: '원격 체류객 급증에 인기 구역 월세↑',
    text: '{marketHub} 일대 카페마다 노트북 방문객이 차며 {country} 도심 임대료가 올랐다. 90일 상호 무비자 확대와 기반시설 입국 스탬프세가 대립한다.',
    media: { state: '출입국 당국, 여행 편의·주거 수용력 조율', market: '단기 숙소·동네 비스트로 매출 활황', tabloid: '집주인, “소폭 임대 조정” 3개국어 통달' },
    options: {
      opt_a: { label: '90일 상호 무비자 협정 전격 개방', outcome: '방문객 소비와 국제 호감이 뛰었으나 현지 세입자들은 입술을 깨물었다.' },
      opt_b: { label: '도시 기반시설 입국 수수료 징수', outcome: '교통 곳간은 든든해졌고 알뜰 유목민들은 다른 항공권을 검색했다.' },
    },
  },
  dip_aid_corridor: {
    title: '지진 도로 붕괴로 이웃국 구호 지연',
    text: '{transitCorridor} 관문 너머 이웃국 도로가 지진으로 끊겼고 {country} 구호 창고는 가득하다. 대형 공수 구조대 파견과 무관세 24시간 구호 열차가 맞선다.',
    media: { state: '구호 창고, 지진 피해 이웃국 긴급 동원', market: '비상 천막·국경 철도 슬롯 최우선 배정', tabloid: '봉사자들, 운전석마다 {civicDrink}·담요' },
    options: {
      opt_a: { label: '대형 공수 긴급 구조대 즉시 파견', outcome: '신속한 구조가 오랜 감사를 얻었으나 항공유 청구서가 눈부시게 높았다.' },
      opt_b: { label: '무관세 24시간 구호 열차 회랑 개방', outcome: '목재·곡물 열차가 꾸준히 들어가며 국경 교역까지 따뜻해졌다.' },
    },
  },
  dip_embassy_lease: {
    title: '해외 수도 대사관 임차료 두 배 폭등',
    text: '{bureaucracyProp} 견적서의 대사관 갱신료가 {country} 외교관들을 놀라게 했다. 역내 공동 청사 공유냐, 유서 깊은 단독 빌라 매입이냐의 기로다.',
    media: { state: '외교 자산국, 재외공관 부동산 재검토', market: '핵심 공관 임차료, 예산위 집중 심사', tabloid: '특사 농담 “공용 접견실서 다과 섞일라”' },
    options: {
      opt_a: { label: '역내 공동 대사관 청사 함께 사용', outcome: '연간 임차·난방비 절감이 돋보였으나 격식파는 웅장한 정문을 아쉬워했다.' },
      opt_b: { label: '역사적 단독 빌라 영구 공관 매입', outcome: '돌계단 위 국기는 근사하게 펄럭였으나 올해 예산은 홀쭉해졌다.' },
    },
  },
  dip_extradition_case: {
    title: '도피 금융인, 자국 내 망명 신청',
    text: '{civicLandmark} 법원 앞을 카메라가 둘러싼 채 외국 사기 혐의자가 {country} 망명을 청구했다. 독립 사법부 판단 일임과 양자 자산 환수 송환이 맞선다.',
    media: { state: '법무·외교 “국제 조약 엄정 준수”', market: '역외 수탁·준법 평판, 중대 시험대', tabloid: '변호인단, 겨울 투어급 명품 가방 반입' },
    options: {
      opt_a: { label: '독립 재판부의 법리 판단에 일임', outcome: '사법 신뢰도는 환하게 빛났으나 상대국 무역 협상은 한동안 싸늘했다.' },
      opt_b: { label: '양자 자산 환수·신병 인도 협상', outcome: '국고는 두둑한 환수 몫을 챙겼고 법대 교수들은 강단을 두드렸다.' },
    },
  },
  dip_climate_pact_pledge: {
    title: '기후 협정 이행 검증 라운드 개막',
    text: '{energySource} 최신 통계가 국제 기후 테이블에 올라 {country} 대표단이 심사를 받았다. 더 가파른 탄소중립 일정 수용과 탄소 상쇄 유예 요청이 맞선다.',
    media: { state: '기후 대표단, 최신 배출 목록 제출', market: '탄소배출권·중후장대 수출주 급등락', tabloid: '대표단, 북극급 냉방장서 외투 입고 온난화 토론' },
    options: {
      opt_a: { label: '더 가파른 탄소중립 일정에 서약', outcome: '청정 신뢰도가 세계적으로 뛰었고 노후 공장주들은 설비 교체를 살폈다.' },
      opt_b: { label: '초국경 탄소 상쇄 유예 기간 요청', outcome: '공장은 마진을 지켰으나 청년 활동가들이 초대형 카운트다운 시계를 들었다.' },
    },
  },
  dip_trade_bloc_rules: {
    title: '관세 동맹, 포장 상자 라벨 일원화',
    text: '{exportGood} 포장 상자가 무역 블록의 안전 라벨 통합으로 전면 개편을 맞았다. {country} 내각은 역내 공동 표준 수용과 전통 품목 예외 유지를 저울질한다.',
    media: { state: '표준청, 생산자 대상 공동 규격 협의', market: '국경 운송업계, 단일 검사 통관 환영', tabloid: '{heritageGuild} “작은 글씨 8개 어디에”' },
    options: {
      opt_a: { label: '역내 통합 안전 표준 전면 채택', outcome: '트럭이 관문을 쏜살같이 통과해 수출이 늘었고 소공방은 포장지를 다시 찍었다.' },
      opt_b: { label: '전통 유산 품목 예외 조항 유지', outcome: '고전 깡통의 정겨움은 남겼고 대형 수출사는 이중 띠지를 인쇄했다.' },
    },
  },
  dip_culture_expo_pavilion: {
    title: '세계 박람회 국가관 설계 공모',
    text: '{heritageGuild} 명장과 파격 건축가가 {country} 엑스포 국가관 시안을 나란히 냈다: 화려한 키네틱 돔인가, 재사용 가능한 모듈형 목조관인가.',
    media: { state: '심사위, 세계 박람회 국가관 최종 심사', market: '공학 목재·키네틱 외벽 업체 치열 입찰', tabloid: '온라인 투표 “돔인가 거대 찜통인가”' },
    options: {
      opt_a: { label: '대담한 키네틱 아트 돔 국가관 발주', outcome: '3시간 대기 줄이 세계 시선을 훔쳤으나 철거 청구서가 서기를 놀라게 했다.' },
      opt_b: { label: '재사용 가능한 모듈형 목조관 건립', outcome: '폐막 후 고스란히 옮겨 동네 도서관이 됐다. 알뜰하고 푸르며 사랑받았다.' },
    },
  },
  dip_sports_bid_games: {
    title: '대륙 종합대회 실사단 입국',
    text: '{sportObsession} 열기에 힘입어 {country} 측이 실사단 앞에 두 유치안을 올렸다: 신설 철도 동반 단독 개최냐, 기존 경기장 활용 3개 도시 공동 개최냐.',
    media: { state: '체육위, 후보 경기장 실사단 안내', market: '교통·경기장 건설 종목 단기 강세', tabloid: '마스코트 초안, 동네 빵 닮은 귀로 인기' },
    options: {
      opt_a: { label: '신규 철도망 포함한 단독 개최 추진', outcome: '관중석에 자긍심이 울려 퍼졌고 채권 이자 청구서는 4년 뒤 도착했다.', originTitle: '대륙대회 교통 인프라 부채' },
      opt_b: { label: '기존 시설로 3개 도시 공동 개최', outcome: '단독 스포트라이트는 덜했지만 친환경 흑자 대회로 꾸준한 호평을 받았다.' },
    },
  },
  dip_debt_swap_forest: {
    title: '채권단, 채무-자연 교환 협약 제안',
    text: '{climateStress} 속에 채권단이 {country} 정부에 거래를 내밀었다: 영구 산림 보호 구역 지정으로 대폭 채무 탕감을 받느냐, 신규 국채로 독자 차환하느냐.',
    media: { state: '재무·환경부, 채무-자연 교환안 검토', market: '재조정 대화 소식에 국채 스프레드 안정', tabloid: '산림원 농담 “고목에 ‘완납’ 놋쇠 명패”' },
    options: {
      opt_a: { label: '산림 보호 구역 지정해 부채 대폭 삭감', outcome: '울창한 숲과 함께 나랏빚이 눈에 띄게 줄었고 광업 로비는 속을 끓였다.' },
      opt_b: { label: '일반 주권채 발행으로 독자 차환', outcome: '토지 자치권은 온전히 지키고 유동성도 돌았으나 녹색 진영은 한숨 쉬었다.' },
    },
  },
  dip_refugee_work: {
    title: '분쟁 피난 가족들, 국경 관문 도착',
    text: '{transitCorridor} 국경 초소서 분쟁을 피해 온 가족들이 {country} 보호를 요청했다. 신속 임시 취업 허가 발급과 UN 공동 재원 임시 캠프가 맞선다.',
    media: { state: '인도 지원팀, 국경 도착 가족 안전 등록', market: '구인난 농가·식당, 임시 취업안 주시', tabloid: '이웃들 수프 수레 밀고 아이들은 공놀이' },
    options: {
      opt_a: { label: '신속 임시 합법 취업 허가 발급', outcome: '빈 일자리가 빠르게 차고 국제 찬사가 쏟아졌으나 일부 구역은 불안을 표했다.' },
      opt_b: { label: 'UN 지원 연계 임시 정착 캠프 공동 운영', outcome: '질서 있는 물류로 재정 부담을 덜었으나 인권단체는 이동 자유를 요구했다.' },
    },
  },
  dip_patent_waiver: {
    title: '필수 의약품 특허, 통상 법정 비화',
    text: '{flagshipIndustry} 분야 진료소들이 고가 약값을 두고 {country} 특허권자와 충돌했다. 국내 저렴한 복제약 승인인가, 역내 공동 대량 구매인가.',
    media: { state: '보건·통상, 약가 접근성과 지재권 조율', market: '복제약·다국적 제약사 주가 큰 폭 등락', tabloid: '환자 “쌀알보다 작은데 값은 금괴 수준”' },
    options: {
      opt_a: { label: '저렴한 국내 복제약 생산 강제 승인', outcome: '약국 가격이 급락하고 건강 지표가 올랐으나 외국 상공회의소가 항의했다.' },
      opt_b: { label: '역내 공동 대량 구매 할인 풀 참여', outcome: '조약 규칙을 지키며 준수한 할인을 얻었으나 국고 부담은 더 컸다.' },
    },
  },
  dip_spy_swap_bridge: {
    title: '억류 기자 사건, 외교관 건과 연계',
    text: '{bureaucracyProp} 안에 민감한 증거가 들어 있었다: 해외 억류 {country} 기자가 체포된 외교관과 연결된 것. 조용한 교환과 공개 항소심 재판이 맞선다.',
    media: { state: '외교부 “자국민 영사 조력 총력 대응”', market: '민간 항공·통상 창구는 평소대로 유지', tabloid: '안개 낀 국경 다리, 새벽부터 망원렌즈 줄' },
    options: {
      opt_a: {
        label: '정치 역량 동원해 조용한 맞교환 추진',
        outcome: '기자는 가족 품에 안겼고 강경파는 말없이 이를 악물었다.',
        fallbackOutcome: '지렛대가 얇아 물밑 협상이 꼬이며 몇 주간 어색한 외교 교착이 이어졌다.',
      },
      opt_b: { label: '전면 공개 항소심 법정 재판 진행', outcome: '국내 적법절차는 티끌 없이 빛났으나 가족들은 긴장된 기다림을 견뎠다.' },
    },
  },
  tech_ai_robot_office: {
    title: 'AI 행정봇, 민원 서류 3초 만에 심사',
    text: '{bureaucracyProp} 스캔본의 일상 인허가가 {country} 전역서 3초 만에 통과됐다. 소액 자동화 재교육 기금 부과와 비과세 전면 도입이 맞선다.',
    media: { state: '노동·기술부, 사무 자동화 전환 평가', market: '업무 자동화 SW·성인 재교육 동반 강세', tabloid: '서기 “휴가계 아재개그에도 ‘접수’ 도장”' },
    options: {
      opt_a: { label: '소액 자동화 재교육 기금 징수', outcome: '노동자는 차분한 전직 경로를 얻었으나 기술 진영은 발목 잡기라 항의했다.' },
      opt_b: { label: '기업 소프트웨어 도입 전면 비과세', outcome: '처리량과 산출이 껑충 뛰었고 노조는 청사 밖에 커피통을 세웠다.' },
    },
  },
  tech_fusion_pilot: {
    title: '소형 토카막 스타트업, 실증 부지 물색',
    text: '{energySource} 기술진이 술렁였다: 핵융합 스타트업이 {country}에 시험로를 제안한 것. 현지 전력망 연계 보증과 해외 컨소시엄 소액 지분이 맞선다.',
    media: { state: '과학원, 소형 핵융합 실증 설계서 심사', market: '초전도 자석·특수 합금 업체 탄력', tabloid: '물리학자 “이제 정말 50년 뒤는 아니다”' },
    options: {
      opt_a: { label: '국내 부지 전력망 연계 전면 보증', outcome: '세계 연구소가 몰려들었고 재무부는 열여섯 줄짜리 청구서를 응시했다.', originTitle: '소형 핵융합 전력망 출자' },
      opt_b: { label: '공동 컨소시엄에 신중한 소액 지분 투자', outcome: '제한된 위험으로 공동 특허를 확보해 의회 전반의 차분한 호평을 얻었다.' },
    },
  },
  tech_space_cubesat: {
    title: '대학 동아리, 농업 관측 큐브위성 제작',
    text: '{youthTrend} 동아리서 {country} 학생들이 신발 상자 크기 관측 위성을 완성했다. 국내 소형 로켓 발사장 건설과 알뜰 로켓 합승 예약이 맞선다.',
    media: { state: '학생 초소형 위성, 열·통신 시험 통과', market: '상업 합승 발사·작물 영상 수요 확대', tabloid: '학생들, 태양광판 뒤에 {civicDrink} 스티커' },
    options: {
      opt_a: { label: '국내 소형 로켓 전용 발사장 건설', outcome: '발사 굉음이 국민 사기를 끌어올렸고 환경·콘크리트 청구서도 부풀었다.' },
      opt_b: { label: '알뜰 상업 로켓 합승 슬롯 예약', outcome: '몇 달 만에 선명한 농지 지도를 받았고 위성 10대 제작비가 남았다.' },
    },
  },
  tech_other_opensource: {
    title: '학교 소프트웨어 갱신 비용 두 배 급등',
    text: '{bureaucracyProp} 갱신 견적이 예산철 {country} 학교들을 놀라게 했다. 교실 오픈소스 전면 전환과 상용 벤더 지원 계약 유지가 대립한다.',
    media: { state: '교육 IT팀, 오픈소스·상용 제품 비교', market: '지역 오픈소스 지원 조합, 입찰 준비', tabloid: '교사 “코드보다 교장님 저장 버튼이 걱정”' },
    options: {
      opt_a: { label: '학교 교실 오픈소스 소프트웨어 전환', outcome: '바쁜 2주 뒤 예산이 쌓였고 학생들은 진짜 손보는 법을 배웠다.' },
      opt_b: { label: '기존 상용 벤더 지원 계약 유지', outcome: '첫날은 티끌 없이 고요했고 라이선스 수표는 깔끔히 해외로 날아갔다.' },
    },
  },
  tech_quantum_vault: {
    title: '은행 암호, 양자 이후 시대 대비 착수',
    text: '{metroHub} 보안 기술진이 {country} 기존 은행 암호의 미래 해독 위험을 경고했다. 국립 광자 암호 연구소 설립과 국제 ISO 격자 표준 채택이 맞선다.',
    media: { state: '금융 보안위, 양자내성 전환 로드맵 수립', market: '양자 안전 보안 모듈, 은행 발주 증가', tabloid: '예금주 “비밀번호 분실 서류는 그대로?”' },
    options: {
      opt_a: { label: '국립 광자 암호 연구소 직접 설립', outcome: '막대한 연구비 끝에 독자 특허가 기술과 국방을 동시에 끌어올렸다.' },
      opt_b: { label: '개방형 국제 격자 암호 표준 채택', outcome: '국경 간 결제망이 적은 비용과 잡음 제로로 매끄럽게 전환됐다.' },
    },
  },
  tech_biotech_lab: {
    title: '스타트업 효소, 폐플라스틱 분해 입증',
    text: '{marketHub} 포장재가 적수를 만났다: 연구소가 {country}에 플라스틱 분해 효소를 제안했다. 감시 하 신속 하천 실증과 5년 전면 안전 심사가 맞선다.',
    media: { state: '생물안전위, 공학 효소 시험 서류 점검', market: '순환 포장 바이오 스타트업 투자 주목', tabloid: '쇼핑객 “아끼는 플라스틱 샌들에 붓지 마”' },
    options: {
      opt_a: { label: '감시 하 신속 하천 플랜트 실증 승인', outcome: '쓰레기 더미가 눈에 띄게 줄었고 감시단체는 시험 우물 옆을 지켰다.' },
      opt_b: { label: '5년 전면 안전성 심사 의무화', outcome: '윤리 신뢰는 굳건히 지켰으나 창업가들은 도장을 기다리며 눈에 띄게 늙었다.' },
    },
  },
  tech_bci_license: {
    title: '시험장 주변에 신경 집중 헤어밴드 등장',
    text: '{youthTrend} 팝업에 나온 집중력 헤어밴드가 {country} 캠퍼스에 경보를 울렸다. 교내 비의료 밴드 금지와 규제 하 의료 접근성 임상이 맞선다.',
    media: { state: '보건·교육 당국, 신경 웨어러블 지침 작성', market: '보조 신경재활 기기, 인허가 경로 주시', tabloid: '체험자 “가장 강한 뇌파는 ‘저녁 뭐 먹지’”' },
    options: {
      opt_a: { label: '학교 내 비의료용 신경 밴드 금지', outcome: '학부모와 감독관이 안도했고 상점은 재고를 휴식 기기로 라벨만 바꿨다.' },
      opt_b: {
        label: '규제 하 의료 보조 임상 시험 지원',
        outcome: '음성·휠체어 돌파구가 찬사를 얻었고 개인정보 규정도 한층 촘촘해졌다.',
        fallbackOutcome: '현지 연구 역량 한계로 소박한 소규모 의원 시범 사업으로 축소됐다.',
      },
    },
  },
  tech_gene_seed: {
    title: '연구소, 마름병 내성 토종 곡물 개발',
    text: '{foodRitual} 주곡이 잇단 마름병에 쓰러지자 {country} 과학자들이 내성 유전자를 접목했다. 무상 공공 종자은행 개방과 유기농 원종 보호가 맞선다.',
    media: { state: '농학위, 내성 토종 종자 농민 의견 수렴', market: '종자 바이오·유기농 인증, 각자 행보', tabloid: '눈 가린 셰프 “불 조절 잘하면 둘 다 맛나”' },
    options: {
      opt_a: { label: '로열티 없는 공공 종자은행 개방', outcome: '수확이 안정되고 창고가 찼으나 유기농 수출 순수파가 반발했다.' },
      opt_b: { label: '유기농 전용 토종 계통 인증 고수', outcome: '해외 고급 매장은 최고가를 쳤으나 폭풍기 수확량은 빠듯했다.' },
    },
  },
  tech_longevity_clinic: {
    title: '항노화 클리닉에 실버 세대 인파',
    text: '{festival} 저녁 자리마다 {country}에 문을 연 세포 복구 클리닉이 화제였다. 공공 의료 기본 보장과 민간 웰니스 허브 허가·과세가 맞선다.',
    media: { state: '보건부, 항노화 치료 임상 근거 검토', market: '장수 클리닉·웰니스 숙박 투자 몰려', tabloid: '연금 계리사, 조용히 진한 {civicDrink} 한 잔' },
    options: {
      opt_a: { label: '기초 장수 치료를 공공 의료에 포함', outcome: '건강 수명이 올라 환호가 터졌으나 보건 예산은 빠르게 홀쭉해졌다.' },
      opt_b: { label: '민간 웰니스 허브 인가 및 과세', outcome: '형평성 논쟁 속에 의료 관광과 세수가 경쾌하게 흘러들었다.' },
    },
  },
  tech_solar_rooftop: {
    title: '정오 태양광 급증, 배전선 용량 초과',
    text: '{energySource} 발전 급증으로 지붕 태양광이 {country} 정오 배전망을 넘겼다. 후한 가정 매입 단가 유지와 대규모 발전 단지 전환이 맞선다.',
    media: { state: '전력 기획단, 분산 태양광·간선망 조율', market: '가정용 인버터·대형 태양광 희비 교차', tabloid: '이웃들, 지붕 수익으로 {foodRitual} 자랑' },
    options: {
      opt_a: { label: '후한 가정용 지붕 전력 매입가 유지', outcome: '가정이 즐거운 소형 발전소가 됐고 관제사들은 점심을 걸렀다.' },
      opt_b: { label: '대규모 유틸리티 태양광으로 재원 전환', outcome: '산업용 도매 전기료는 뚝 떨어졌고 지붕 소유자 정산금은 줄었다.' },
    },
  },
  tech_battery_swap: {
    title: '전기 스쿠터 충전선, 보도에 빼곡',
    text: '{transitMode} 출구마다 전기 스쿠터와 위험한 연장선이 {country} 인도를 막았다. 소방 수장은 표준 배터리 교환함과 안전한 노변 급속 충전기를 올렸다.',
    media: { state: '도시 안전국, 이륜차 충전 구역 표준화', market: '배터리 교환 키오스크·충전기 경쟁 격화', tabloid: '배달 기사, F1 피트처럼 30초 만에 교체' },
    options: {
      opt_a: { label: '통합 표준 배터리 교환함 의무화', outcome: '복도 연장선이 말끔히 사라졌으나 독자 규격 제조사들이 투덜댔다.' },
      opt_b: { label: '안전한 노변 급속 충전기 설치 보조', outcome: '다양한 모델이 번성했으나 출근길 콘센트 찾기가 스포츠가 됐다.' },
    },
  },
  tech_hyperloop_tube: {
    title: '진공 튜브 컨소시엄, 시범 노선 제안',
    text: '{transitCorridor} 구간에 기술진이 {country} 실험용 저진공 튜브 시범선을 제안했다. 미래형 포드 트랙 지원과 검증된 야간 침대열차 개량이 맞선다.',
    media: { state: '교통 전문가, 초고속 튜브 시범안 검토', market: '진공 강관·전통 철도차량 시각 엇갈려', tabloid: '승객 “순항 때 {civicDrink} 카트 뜨나”' },
    options: {
      opt_a: { label: '실험용 자기부상 튜브 시범선 지원', outcome: '세계 헤드라인과 특허가 쏟아졌으나 개통 시간표는 대담한 편이었다.' },
      opt_b: { label: '든든한 야간 침대열차 전면 개량', outcome: '승객은 저렴하게 자며 도심에 닿았고 기기 팬은 포드를 아쉬워했다.' },
    },
  },
  tech_agri_vertical: {
    title: '빈 도심 창고에 수직농장 창업 러시',
    text: '{metroHub} 외곽 빈 창고에 수경재배 창업가들이 모여 {country} 보조금을 요청했다. 도심 수직농장 타워 지원과 농촌 점적 관개 수로 보수가 맞선다.',
    media: { state: '농업국, 도심 수경·농촌 수로 병행 검토', market: '식물 조명·점적 관개 설비 입찰 강세', tabloid: '보랏빛 상추 창고, 밤엔 외계 샐러드바' },
    options: {
      opt_a: { label: '도심 수직농장 타워 조성 보조', outcome: '아삭한 무농약 채소가 10분 만에 닿았고 계곡 농민들은 눈을 깜빡였다.' },
      opt_b: { label: '농촌 점적 관개 수로 직접 투자', outcome: '넓은 농지가 가뭄을 거뜬히 넘겼고 빈 창고는 한 해 더 기다렸다.' },
    },
  },
  tech_cybersec_bounty: {
    title: '화이트햇 학생, 세무 포털 취약점 제보',
    text: '{youthTrend} 포럼을 통해 대학생이 {country} 세무 사이트 결함을 정중히 알렸다. 공식 버그 바운티 기금 신설과 국방 보안업체 계약이 맞선다.',
    media: { state: '세무 IT팀 “유출 없이 결함 즉시 패치”', market: '크라우드 보안 점검·방산 보안 동반 부각', tabloid: '학생 각주 “눈 아픈 버튼 색도 손보시길”' },
    options: {
      opt_a: { label: '합법적 공공 버그 바운티 기금 출범', outcome: '실력파 동호인들이 싸게 성문을 지켰으나 격식파는 제복을 그리워했다.' },
      opt_b: { label: '국가 방산 사이버 보안업체와 계약', outcome: '엄격한 절차 아래 감사는 빛났고 청구서 뒤엔 0이 길게 붙었다.' },
    },
  },
  tech_satnet_dish: {
    title: '저궤도 광대역 위성망, 오지 산간 도달',
    text: '{infraBottleneck} 너머 {country} 오지 마을에도 드디어 저궤도 인터넷 신호가 닿았다. 가정용 직수신 안테나 허가와 국내 지상 관문 경유가 맞선다.',
    media: { state: '통신위, 위성 광대역 인허가 규정 마련', market: '원격의료·산간 학교 단말 구매 증가', tabloid: '목동들, 고화질 양 떼 방목 생중계 개시' },
    options: {
      opt_a: { label: '가정용 직수신 위성 안테나 전면 허가', outcome: '산간 마을이 환호하며 온라인에 진입했고 규제 당국은 트래픽을 살폈다.' },
      opt_b: { label: '국내 지상 게이트웨이 경유 의무화', outcome: '감독과 비상 예비망은 단단해졌으나 개통 일정은 몇 달 늦춰졌다.' },
    },
  },
  tech_printer3d_homes: {
    title: '콘크리트 프린터, 이틀 만에 주택 완성',
    text: '{heritageGuild} 장인들과 지켜본 가운데 {country} 당국은 48시간 만에 출력된 주택을 목격했다. 신속 입문 주택 인증과 전통 석공 도제 보호가 맞선다.',
    media: { state: '주택 검사국, 출력 주택 하중 시험 착수', market: '건설 로보틱스·특수 모르타르 강세', tabloid: '물결무늬 외벽, 케이크 크림 닮아 포크 욕구' },
    options: {
      opt_a: { label: '신속 3D 출력 입문 주택 단지 인증', outcome: '저렴한 주택이 쑥쑥 솟아올랐고 노장들의 흙손이 항의로 달그락거렸다.' },
      opt_b: { label: '전통 석공·건축 도제 제도 지원', outcome: '백 년 기술과 품위 있는 임금은 살았으나 입주 대기는 길게 남았다.' },
    },
  },
  tech_clone_livestock: {
    title: '바이오뱅크, 희귀 토종 소 복제 제안',
    text: '{heritageGuild} 목축민이 아끼던 희귀 토종 품종이 {country}에서 줄어들었다. 연구소는 복제 보전을, 환경계는 넓은 자연 방목 회랑 보호를 제시한다.',
    media: { state: '축산 유전위, 이중 보전 경로 검토', market: '바이오 번식·생태 목장 관광 논쟁 가열', tabloid: '목동 “복사본 송아지 12마리 이름 어쩌나”' },
    options: {
      opt_a: { label: '생명 복제로 토종 유전자 신속 보전', outcome: '희귀 형질은 빠르고 깔끔히 되살아났으나 어르신들은 야생미를 아쉬워했다.' },
      opt_b: { label: '자연 야생 방목 회랑 구역 보호', outcome: '초원 전체가 생기를 되찾았고 개체 수는 차분한 속도로 불어났다.' },
    },
  },
  tech_nanotech_coat: {
    title: '자가치유 도료, 교량 수명 두 배 연장',
    text: '{infraBottleneck} 트러스에 공급사가 빗물 반응 나노 도료를 {country} 측에 제안했다. 통제 감축 위해 즉시 도포하느냐, 토양 유출 시험을 먼저 하느냐.',
    media: { state: '재료연구소, 자가치유 교량 도료 검증', market: '특수 나노 코팅·교량 보수 입찰 강세', tabloid: '운전자들 “범퍼 흠집 스프레이는 언제?”' },
    options: {
      opt_a: { label: '주요 간선 교량에 즉시 전면 도포', outcome: '차선 통제가 급감하고 물류가 날았으며 생태학자는 시료 병을 담갔다.' },
      opt_b: { label: '다년간 토양 유출 환경 시험 선행', outcome: '엄격한 녹색 검증이 호평받았고 낡은 회색 페인트가 한 번 더 버텼다.' },
    },
  },
  tech_terraform_dust: {
    title: '세기 협약, 반사율 염분 안개 시험 제안',
    text: '{climateStress} 현상이 세기 후반까지 이어지자 국제 특사가 {country}에 냉각 시험을 제안했다: 고고도 반사 염분 분사인가, 이탄 습지 복원인가.',
    media: { state: '기후 포럼, 태양 반사 시험·이탄지 비교', market: '습지 복원·대기 센서 발주 관심 확대', tabloid: '천문학자 “하늘 옅어져 데이트는 천체관서”' },
    options: {
      opt_a: { label: '고고도 반사 염분 안개 시험 참여', outcome: '획기적 계측 자료로 폭염 정점을 눌렀으나 회의론자는 하늘 조작을 경계했다.' },
      opt_b: { label: '이탄 습지 복원에 재원 집중 투입', outcome: '안전한 탄소 저장과 돌아온 두루미가 느긋한 속도로 마음을 놓이게 했다.' },
    },
  },
  wrd_collapse_panic: {
    title: '풍자 소책자 오인해 휴지 사재기 소동',
    text: '{marketHub} 휴지 매대가 정오 전에 텅 비었다. {country} 독자들이 종말 패러디 책자를 속보로 착각한 것. 창고 생중계 해명과 구매량 제한이 맞선다.',
    media: { state: '상무국 “필수 제지 재고 충분히 확보”', market: '제지 공장·매장 보충 물류 단기 급증', tabloid: '한 가정, 휴지 300롤로 근사한 소파 요새' },
    options: {
      opt_a: { label: '웃어넘기며 물류 창고 생중계 공개', outcome: '웃음이 공황을 빠르게 터뜨렸고 대기 줄만 이틀 더 웅성거렸다.' },
      opt_b: { label: '가구당 구매 수량을 두 묶음으로 제한', outcome: '몇 시간 만에 매대는 단정해졌으나 자유주의 진영은 눈을 굴렸다.' },
    },
  },
  wrd_interstellar_beacon: {
    title: '심우주 안테나, 규칙적 전파 신호 포착',
    text: '{sciFiTwist} 중계기서 메트로놈 같은 전파 신호가 잡혀 {country} 천문학계가 술렁였다. 유쾌한 민속 음악 회신과 엄격한 청취 침묵이 대립한다.',
    media: { state: '천문대, 이례적 주기 전파 교차 검증', market: '가정용 망원경·고전 SF 문고판 매진', tabloid: '팬들 “외계인이 {festival} 앙코르 요청하면?”' },
    options: {
      opt_a: { label: '민속 음악 인사 신호 우주로 회신', outcome: '시적인 제스처에 인류가 열광했고 안보 수장들은 밤새 눈을 못 붙였다.' },
      opt_b: { label: '엄격하고 침묵하는 수신 감시 유지', outcome: '국방 당국은 안도의 숨을 쉬었고 시인들은 우주 첫인사를 아쉬워했다.' },
    },
  },
  wrd_pandemic_cough: {
    title: '계절 재채기 유행, 저녁 화제 독점',
    text: '{transitMode} 객실 재채기 소리가 {country} 저녁 토크쇼를 흔들었다. 보건 수장은 무료 자가진단 키트 우송과 의원·약국 야간 연장 중 선택한다.',
    media: { state: '보건청 “통상적 계절 호흡기 증가”', market: '신속 키트·목캔디·허브차 판매 활기', tabloid: '엘리베이터 헛기침 한 번에 개인 공간 확보' },
    options: {
      opt_a: { label: '전 가정에 신속 자가검사 키트 우송', outcome: '차분한 자가 점검으로 불안을 눌렀고 집배원 종아리가 단단해졌다.' },
      opt_b: { label: '의원·약국 야간 연장 진료 지원', outcome: '짧은 대기로 중증을 일찍 잡아 보건 지표가 안정적으로 올랐다.' },
    },
  },
  wrd_other_roundabout: {
    title: '건축가, 삼중 나선 회전교차로 공개',
    text: '{infraBottleneck} 한복판 프레첼 모양 삼중 교차로에서 {country} 운전자들이 세 바퀴씩 맴돌았다. 랜드마크 유지·표지 보강과 평범한 사거리 재포장이 맞선다.',
    media: { state: '도시계획국, 나선 교차로 의견 수렴', market: '인근 전망 카페·깜빡이 전구 판매↑', tabloid: '택시, 출발지에 내려주고도 별점 다섯 개' },
    options: {
      opt_a: { label: '명확한 표지판 달아 랜드마크 유지', outcome: '엽서와 항공 사진 관광이 흥했고 대형 트럭은 조심스레 기어갔다.' },
      opt_b: { label: '단순명쾌한 평면 사거리로 재포장', outcome: '출근길은 즉시 빨라졌고 건축 사무소들은 씁쓸한 추모 모임을 열었다.' },
    },
  },
  wrd_cat_mayor_veto: {
    title: '길고양이, 휴양 소도시 기입 투표 1위',
    text: '{civicLandmark} 멀리 떨어진 {country} 휴양지서 어시장 얼룩고양이가 기입 투표 1위를 했다. 명예 목걸이 띠 수여와 두 발 보행 조항 집행이 맞선다.',
    media: { state: '선관위 “법적 행정은 자격 공무원 수행”', market: '고양이 엽서·주말 열차 예매 세 배', tabloid: '당선묘, 하품 한 번으로 낮잠 연장 승인' },
    options: {
      opt_a: { label: '명예 벨벳 목걸이 어깨띠 수여', outcome: '세계의 미소가 쏟아지고 호텔이 찼으나 깐깐한 법조인은 눈살을 찌푸렸다.' },
      opt_b: { label: '엄격한 두 발 후보 자격 규정 집행', outcome: '법전은 티끌 없이 엄숙히 섰고 얼룩고양이는 차분히 앞발을 핥았다.' },
    },
  },
  wrd_meme_law_bill: {
    title: '청년층, 패러디 저작권 면책 입법 청원',
    text: '{mediaTrope} 재치 있는 리믹스에 내용증명이 날아들자 {country} 청년들이 나섰다. 비영리 풍자 면책 명문화와 엄격한 상업 라이선스 유지가 맞선다.',
    media: { state: '지재권위, 풍자·공정 이용 공청회 개최', market: '전통 미디어 카탈로그·창작자 입장 갈려', tabloid: '휴회 전 청사 밖에 새 패러디 포스터 12장' },
    options: {
      opt_a: { label: '명확한 비영리 풍자 보호 조항 제정', outcome: '거리 유머가 자유로이 꽃폈으나 대형 저작권 스튜디오는 미간을 좁혔다.' },
      opt_b: { label: '엄격한 상업적 라이선스 규정 유지', outcome: '로열티 장부는 반듯하게 남았고 동네 농담은 반 박자 느려졌다.' },
    },
  },
  wrd_time_zone_shift: {
    title: '금융권, 표준시 30분 이동 청원',
    text: '{metroHub} 중개인들이 주요 해외 개장에 맞춰 {country} 시계를 30분 당기자고 청원했다. 가계는 자연 태양 정오를 지키자고 맞선다.',
    media: { state: '관계 부처, 30분 시차 조정 영향 검토', market: '청산 데스크, 글로벌 개장 겹침 확대 환영', tabloid: '수탉들 “우린 실제 동틀 녘에만 운다”' },
    options: {
      opt_a: { label: '금융 허브에 맞춰 표준시 30분 이동', outcome: '트레이더는 이른 저녁에 환호했으나 등굣길 부모들은 어스름 속 하품했다.' },
      opt_b: { label: '자연 태양 정오 기준 표준시 유지', outcome: '생체 리듬은 평온·알뜰했고 중개인들은 이중 시계를 차기로 했다.' },
    },
  },
  wrd_ghost_city_film: {
    title: '반쯤 빈 신도시, 제2의 인생 모색',
    text: '{transitCorridor} 옆 번쩍이는 미분양 타워가 해 질 녘 {country} 교외서 조용히 서 있다. 대형 영화 촬영장 전환과 예술가 무료 작업실 임대가 맞선다.',
    media: { state: '광역위, 공실 타워 창의적 재활용 모색', market: '영화 제작진·문화 기금, 현장 답사', tabloid: '감독 “차 안 막히는 추격전 촬영 천국”' },
    options: {
      opt_a: { label: '빈 타워를 대형 영화 스튜디오로 전환', outcome: '제작진과 케이터링이 하룻밤 새 거리를 살려 국제 스크린에 올렸다.' },
      opt_b: { label: '예술가에게 임대료 무료 작업실 제공', outcome: '현금 회수는 느렸으나 음악과 물감이 고요한 복도를 따뜻이 채웠다.' },
    },
  },
  wrd_bird_war_orchard: {
    title: '영리한 철새 떼, 허수아비 농락',
    text: '{exportGood} 과수원이 {country} 대담한 철새 떼에 과일을 뺏기고 허수아비 모자까지 도난당했다. 유인용 베리 완충대 식재와 매사냥 순찰 고용이 맞선다.',
    media: { state: '농업 당국, 인도적 조류 피해 완화 권고', market: '이동 경로 따라 계절 과일 전망 출렁', tabloid: '우두머리 새 둘, 허수아비 모자서 점심 회의' },
    options: {
      opt_a: { label: '경계 따라 유인용 베리 완충대 조성', outcome: '배부른 철새 떼가 상품 과일을 건드리지 않아 생태계가 환호했다.' },
      opt_b: { label: '훈련된 매사냥 순찰 조련사 고용', outcome: '날렵한 활강 덕에 수확 상자가 찼고 탐조 동호회는 가볍게 한숨 쉬었다.' },
    },
  },
  wrd_ufo_hearing_tape: {
    title: '은퇴 관제사, 흐릿한 비행물체 영상 공개',
    text: '{mediaTrope} 간판 방송이 은퇴 {country} 레이더 요원의 흐릿한 원반 영상을 틀었다. 옛 영공 기록 전면 해제와 전국 천체물리 강연 후원이 맞선다.',
    media: { state: '기상물리학계 “대부분 빛 굴절 현상”', market: '천문 입문서·SF 카페 야간 매출 두 배', tabloid: '8배 확대하니 “탈출한 은박 풍선” 논쟁' },
    options: {
      opt_a: { label: '과거 민간·영공 관측 기록 전면 공개', outcome: '투명 공개에 환호가 쏟아졌다. 외계인은 0건, 웃긴 옛 오류는 2건이었다.' },
      opt_b: { label: '전국 천체물리·광학 공개 강연 후원', outcome: '시민 과학 문해력이 뛰었고 미스터리 게시판은 잠시 시무룩해졌다.' },
    },
  },
  wrd_ai_cult_shrine: {
    title: '인생 조언 챗봇 부스, 주말 장사진',
    text: '{youthTrend} 이색 부스가 챗봇 인생 조언을 인쇄해 주며 {country} 주말 줄을 세웠다. 유쾌한 문화 동호회 등록과 디지털 팁 상업 과세가 맞선다.',
    media: { state: '지자체, 자동화 키오스크 허가 규정 점검', market: '대화형 키오스크·디지털 팁 거래 활발', tabloid: '“월요일 퇴사할까?” 봇 답 “월세 잔고부터”' },
    options: {
      opt_a: { label: '가벼운 문화 동호회로 정식 등록', outcome: '젊은 방문객은 너그러운 유머에 환호했고 어르신들은 혀를 찼다.' },
      opt_b: { label: '디지털 팁을 상업 상담 매출로 과세', outcome: '국고는 깔끔한 영수증에 웃었고 공식 QR 세금계산서가 금세 붙었다.' },
    },
  },
  wrd_sleep_tax_curfew: {
    title: '불면증 보고서, 생산성 위원회 강타',
    text: '{metroHub} 간판이 밤새 빛나는 가운데 불면증이 {country} 생산성을 깎는다는 연구가 나왔다. 자정 네온 소등과 사무실 낮잠 포드 보조가 맞선다.',
    media: { state: '보건 조사, 수면 부족·도심 빛공해 지적', market: '암막 커튼·캐모마일·낮잠 포드 판매↑', tabloid: '독자 “불면 주범은 네온 아닌 {mediaTrope}”' },
    options: {
      opt_a: { label: '심야 네온 옥외 광고판 의무 소등', outcome: '창밖 별빛이 돌아오고 전기료가 줄었으나 광고 대행사는 찡그렸다.' },
      opt_b: { label: '조용한 사무실 낮잠 포드 도입 환급', outcome: '오후 3시 하품이 사라졌고 국내 포드 제조사는 수출길에 올랐다.' },
    },
  },
  wrd_emoji_script_form: {
    title: '세관, 그림문자 입국신고서 시범 도입',
    text: '{bureaucracyProp} 빽빽한 입국 서류에 {country} 방문객이 헤매자 그림문자 시범안이 나왔다. 공항 픽토그램 전면 도입과 전통 서예 강좌 지원이 맞선다.',
    media: { state: '국경 관문, 승객 흐름 개선 시각 안내', market: '관광 편의 평가·전통 예술 강좌 관심↑', tabloid: '사과 금지 그림은 OK, 고추는 불 뿜기로 오해' },
    options: {
      opt_a: { label: '항만·공항 전역에 보편 픽토그램 채택', outcome: '대기 시간이 반으로 줄어 여행객이 환호했고 언어학자는 낮게 한숨 쉬었다.' },
      opt_b: { label: '전통 문자 유지·서예 교육 예산 지원', outcome: '문화 자긍심은 빛났고 공항 통역 봉사자들은 수 킬로미터를 걸었다.' },
    },
  },
  wrd_museum_heist_replica: {
    title: '괴도, 박물관 복제 왕관을 케이크로 바꿔치기',
    text: '{civicLandmark} 인근서 장난꾼이 {country} 박물관 복제 왕관을 설탕 케이크로 바꿨다. 진품은 금고에 무사하다: 적외선 경보기 증설인가, 추리 축제 개최인가.',
    media: { state: '경찰 “진품 유물은 금고에 안전 보관”', market: '경보 시스템·동네 제과점 주문 동반 급증', tabloid: '학예사 “경비보다 개미가 먼저 설탕 발견”' },
    options: {
      opt_a: { label: '최신 적외선 금고 경보망 전면 설치', outcome: '전시실 보안은 철통같아졌으나 나방이 날아들 때마다 종이 울렸다.' },
      opt_b: { label: '해프닝을 유쾌한 미스터리 축제로 승화', outcome: '입장권과 왕관 케이크가 완판됐고 엄숙한 학예사들도 미소를 숨겼다.' },
    },
  },
  wrd_weather_machine_rain: {
    title: '인공강우 비행팀, 맑은 퍼레이드 제안',
    text: '{festival} 앞두고 기상청이 {country} 주말 소나기를 예고했다. 맑은 거리를 위한 구름 씨뿌리기와 자연 유역 강우 보존이 맞선다.',
    media: { state: '기상학계, 행사 기상 조절 규정 논의', market: '행사 케이터링·우산 노점, 정반대 베팅', tabloid: '바람 아래 마을 “우리 빨래에 구름 투하 사절”' },
    options: {
      opt_a: { label: '맑은 퍼레이드 위해 구름 씨뿌리기 비행', outcome: '화창한 하늘에 거리와 금전등록기가 찼고 수문학자들은 기록을 남겼다.' },
      opt_b: { label: '자연 비 그대로 맞으며 우비 무료 배부', outcome: '작물이 흠뻑 마셔 녹색 박수가 터졌고 무용수들은 즐겁게 물장구쳤다.' },
    },
  },
  wrd_robot_strike_cafe: {
    title: '바리스타 로봇, 익살 파업 전표 출력',
    text: '{civicDrink} 따르던 로봇 팔이 {country} 카페서 “일요일 오일 목욕 휴가” 전표를 뽑았다. 펌웨어 패치·기사 포상과 유쾌한 카페 헌장 발급이 맞선다.',
    media: { state: '테크파크 “개발자 이스터에그 출력물”', market: '카페 로봇 정비·이색 방문객 급증', tabloid: '놀고 있는 로봇 팔 구경하러 한 블록 대기' },
    options: {
      opt_a: { label: '펌웨어 패치 및 정비 기술자 포상', outcome: '매끈한 추출이 돌아와 점주는 안도했고 장난꾼들은 일찍 자리를 떴다.' },
      opt_b: { label: '재치 있는 명예 카페 로봇 헌장 발급', outcome: '외신이 유쾌하게 웃었고 변호사는 로봇 팔엔 연금이 없다고 못 박았다.' },
    },
  },
  wrd_moon_land_deed: {
    title: '기념용 ‘달 땅문서’, 선물 가게 휩쓸어',
    text: '{youthTrend} 인기 목록에 금박 “달 1에이커 증서”가 {country} 전역서 올랐다. 기념품 표기·인지세 징수와 오인 유발 판매 금지가 맞선다.',
    media: { state: '당국 “우주조약상 사적 소유권 불가”', market: '기념 증서 인쇄소, 계절 매출 호조', tabloid: '구매자 “못 가지만 관리비 0원이 매력”' },
    options: {
      opt_a: { label: '기념품 명시 조건으로 인지세 징수', outcome: '국고는 깔끔한 인쇄세를 챙겼고 우주법 학자들은 정중히 어깨를 으쓱했다.' },
      opt_b: { label: '오인 유발 달 토지 증서 판매 금지', outcome: '조약 준수와 소비자 보호가 올랐고 가게들은 별 이름 증서로 갈아탔다.' },
    },
  },
  wrd_vintage_vinyl_boom: {
    title: '카세트·폴더폰 열풍에 다락방 싹쓸이',
    text: '{marketHub} 가판서 카세트 데크 값이 두 배 뛰며 {country} 청년들이 단순 기기를 찾는다. 동네 복고 수리점 인가와 전자폐기물 재활용 고수가 맞선다.',
    media: { state: '순환경제, 아날로그 수리점 호황 주목', market: '구형 고무벨트·인증 금속 회수 경쟁', tabloid: '아빠들, 20년 전 폴더폰 꺼내 단숨에 인싸' },
    options: {
      opt_a: { label: '동네 복고 전자제품 수리 허브 인가', outcome: '베테랑 수리공들이 즐겁게 작업대를 열었고 최신폰 광고는 시무룩했다.' },
      opt_b: { label: '친환경 보상판매·전자폐기물 회수 유지', outcome: '귀금속 회수율이 깔끔히 최고치를 찍었고 테이프 수집가는 서둘러 샀다.' },
    },
  },
  wrd_bunker_boom_luxury: {
    title: '재벌들, 언덕 아래 초호화 벙커 굴착',
    text: '{civicLandmark} 너머 소문으로 {country} 언덕 아래 호화 개인 대피소 도면이 드러났다. 사치 벙커 특별세 부과와 공동 주민 대피 구역 의무화가 맞선다.',
    media: { state: '도시계획팀, 산비탈 굴착·안전 허가 감사', market: '방수 시공사·공기 여과 업체 예약 만원', tabloid: '도면에 항온 {civicDrink} 창고·골프 매트' },
    options: {
      opt_a: { label: '고율의 호화 개인 벙커 특별세 부과', outcome: '국고는 묵직한 세수를 거뒀으나 시민들은 예비 열쇠 주인을 물었다.' },
      opt_b: { label: '인근 주민 공용 대피 구역 의무화', outcome: '민방위 역량이 오르고 반감이 식었으며 호화 시공사는 도면을 고쳐 그렸다.' },
    },
  },
};

export default EVENT_SKELETONS_B;
