/**
 * Culture choice event skeletons A (60 keys, ko).
 * Opens with a distinctive culture slot at char 0 for unique 40-char prefixes.
 * Media lines stay <= 50 chars (including placeholder text); particle-neutral framing around slots.
 */
export const EVENT_SKELETONS_A = {
  dis_flood_levee: {
    title: '만수위 압박에 제방 누수 경보',
    text: '{metroHub} 인근 제방이 {climateStress} 여파로 {country} 전역서 침수 위기를 맞았다. 내각은 저지대 매입 습지 공원과 콘크리트 제방 증축 사이에서 고민한다.',
    media: { state: '치수본부, 24시간 수위 계측·제방 점검', market: '수중 시멘트·습지 복원 시공사 입찰 활발', tabloid: '야생 오리 떼, 강변 벤치 수상공항 선언' },
    options: {
      opt_a: { label: '저지대 매입해 스펀지 공원 조성', outcome: '습지가 최고 수위를 삼켰고 개발업자들은 젖은 도면을 보며 한숨 쉬었다.', originTitle: '{metroHub} 인근 저지대 공원화' },
      opt_b: { label: '더 높은 콘크리트 방호벽 신속 타설', outcome: '침수를 면한 상가는 환호했으나 건너편 갈대밭은 하룻밤 새 사라졌다.', originTitle: '{metroHub} 콘크리트 방호벽' },
    },
  },
  dis_fire_brush: {
    title: '건기 산불 연기, 교외 하늘 뒤덮어',
    text: '{climateStress} 한복판, {country}의 {metroHub} 인근 마른 비탈에 불길이 번졌다. 소방 수장은 계획 소각과 대형 소방 비행정 임차를 나란히 올렸다.',
    media: { state: '산림 당국, 건기 연기·화재 주의보 발령', market: '소방 항공기 임차·산림 보험료 급등', tabloid: '베란다 빨래에 무료 바비큐 훈연 향 추가' },
    options: {
      opt_a: { label: '정기 계획 소각 의무화 시행', outcome: '지표 연료는 급감했으나 원로들은 불을 불로 막는다며 투덜댔다.', originTitle: '계획 소각 의무화' },
      opt_b: { label: '대형 살수 소방 비행정 선단 임차', outcome: '저공 살수는 카메라를 사로잡았고 재무장관은 조용히 제산제를 삼켰다.' },
    },
  },
  dis_other_mudslide: {
    title: '산사태로 고지대 연결 도로 두절',
    text: '{transitCorridor} 구간의 젖은 비탈이 무너져 {country} 산간 마을이 고립됐다. 기술진은 마을 이전과 사면 강철 그물 고정안을 두고 맞선다.',
    media: { state: '도로 복구반, 산사태 토사 제거 착수', market: '록볼트 강재·사면 계측 수주 증가세', tabloid: '산양들, 5km 트럭 행렬 옆을 유유히 통과' },
    options: {
      opt_a: { label: '안전한 계곡으로 마을 이주 지원', outcome: '붕괴 위험은 영구히 줄었으나 어르신들은 맷돌까지 산 아래로 날랐다.', originTitle: '{transitCorridor} 계곡 이주' },
      opt_b: { label: '비탈 전역에 강철 낙석 방호망 고정', outcome: '옛 골목은 그대로 남았고 점검반은 폭풍마다 볼트 개수를 셌다.' },
    },
  },
  dis_quake_code: {
    title: '내진 감사서 노후 건물 무더기 적발',
    text: '{civicLandmark} 내진 점검이 두꺼운 {bureaucracyProp} 보고서로 {country} 노후 구역을 지목했다. 내진 보강 의무화냐, 지진 보험 바우처 지급이냐의 기로다.',
    media: { state: '주택 당국, 노후 건물 구조 안전 재검토', market: '보강 설계 강세·손해보험사 신중 태세', tabloid: '직장인 책상 위 {civicDrink} 옆 안전모' },
    options: {
      opt_a: { label: '일부 보조금으로 내진 보강 의무화', outcome: '일 년 내내 비계가 울렸고 마침내 찻잔 흔들림이 멎었다.', originTitle: '{civicLandmark} 내진 보강령' },
      opt_b: { label: '지진 보험료 지원 바우처 배부', outcome: '건설사는 안도하고 영수증은 쌓였으나 세입자는 천장을 올려다봤다.' },
    },
  },
  dis_heatwave_siesta: {
    title: '기록적 열돔에 아스팔트 물러져',
    text: '{marketHub} 일대 정오 노면이 녹아내리며 {climateStress} 압박이 {country} 전력망을 죄었다. 정오 휴식 의무화와 예비 발전소 풀가동이 맞붙었다.',
    media: { state: '기상청, 한낮 야외 활동 자제 권고', market: '첨두 발전 연료 급증·야간 상권 이동', tabloid: '상인회, 무료 {civicDrink} 안전장비 청원' },
    options: {
      opt_a: { label: '정오 교대 휴식 시간제 의무 도입', outcome: '시민들은 당당한 낮잠을 즐겼으나 점심 식당 주인들은 한숨 쉬었다.' },
      opt_b: { label: '예비 첨두 발전소 전량 최대 가동', outcome: '쇼핑몰은 북극처럼 시원하고 공장은 돌았으나 매연과 청구서가 치솟았다.' },
    },
  },
  dis_volcano_ash: {
    title: '화산재 기둥에 항공 화물 전면 중단',
    text: '{exportGood} 선적분이 활주로에 쌓인 채 역내 화산재가 {country} 영공을 닫았다. 수출업계는 철도 우회 수송과 항공사 위험 수당 중 선택을 요구한다.',
    media: { state: '항공 당국, 고고도 화산재 확산 추적', market: '여객기 중단 속 육상 화물 운임 상승', tabloid: '결항 승객들, {foodRitual} 간식 모임 결성' },
    options: {
      opt_a: { label: '{transitCorridor} 통한 육상 우회 수송', outcome: '화물열차와 트럭이 주문을 살려냈고 배출량도 소폭 줄었다.' },
      opt_b: { label: '항공사에 우회·위험 운항 수당 지급', outcome: '긴급 화물은 제때 닿았으나 눈물 나는 엔진 세척 청구서가 뒤따랐다.' },
    },
  },
  dis_blizzard_salt: {
    title: '기록적 한파·폭설로 겨울 수송 마비',
    text: '{infraBottleneck} 구간의 무릎 높이 눈더미가 {country} 겨울 물류를 막았다. 비상 난방 연료 방출과 유급 폭설 휴무 주간 선포가 대립한다.',
    media: { state: '제설반·연료 비축기지 동계 비상 가동', market: '한파 장기화 전망에 난방 연료 강세', tabloid: '{civicDrink} 마시며 제설차 묘기 채점' },
    options: {
      opt_a: { label: '전략 연료 비축분 풀어 간선 유지', outcome: '동맥은 뚫리고 산출은 버텼으나 환경단체는 제설염 더미를 노려봤다.' },
      opt_b: { label: '유급 시민 폭설 휴식 주간 선포', outcome: '보도마다 삐뚤어진 눈사람이 섰고 분기 화물 실적은 꽁꽁 얼었다.' },
    },
  },
  dis_gridout_battery: {
    title: '외곽 지구 순환 정전 발생',
    text: '{energySource} 출력이 해 질 녘 급감하며 {country} 외곽 블록이 암전됐다. 기획단은 지구별 배터리 마이크로그리드와 공장 야간 교대를 저울질한다.',
    media: { state: '전력 관제, 권역별 피크 부하 분산 조정', market: '배터리 저장·비상 발전 문의 급증', tabloid: '촛불 {foodRitual} 유행, 화면 본 이 없어' },
    options: {
      opt_a: { label: '지구별 배터리 마이크로그리드 구축', outcome: '정전은 각주로 밀렸고 기술진은 변전소를 공공 예술이라 불렀다.', originTitle: '지구별 마이크로그리드 저장망' },
      opt_b: { label: '중공업 가동을 심야 경부하대로 이전', outcome: '국고는 든든했으나 작업반장들은 {civicDrink} 두 주전자를 비웠다.' },
    },
  },
  dis_smog_plate: {
    title: '겨울 기온 역전으로 짙은 스모그 정체',
    text: '{transitMode} 노선 따라 짙은 겨울 연무가 {country} 시야를 가렸다. 내각은 차량 홀짝제 단속과 가정용 공기청정 필터 무상 보급을 논의한다.',
    media: { state: '환경 당국, 동계 역전층 대기 주의보', market: '공기청정기·교체용 필터 판매 두 배', tabloid: '기상 캐스터, 회색 창밖 보며 팔 길이 환산' },
    options: {
      opt_a: { label: '차량 번호판 홀짝제 강제 시행', outcome: '사흘 만에 파란 하늘이 돌아왔으나 운전자 게시판은 3주간 들끓었다.' },
      opt_b: { label: '전 가구 공기청정 필터 무상 배부', outcome: '운전 습관은 그대로였고 필터 패드는 잉크보다 빨리 검게 변했다.' },
    },
  },
  dis_sinkhole_plaza: {
    title: '도심 싱크홀, 정류장 일부 삼켜',
    text: '{transitMode} 승강장 앞 도로가 밤사이 꺼져 {country} 도심이 멈췄다. 조사는 심부 양수를 지목했다: 지하수 채수 동결인가, 속경 콘크리트 충전인가.',
    media: { state: '긴급 복구반, 인명 피해 없이 현장 통제', market: '지중 탐사·속경 시멘트 발주 확대', tabloid: '시민들, 웅덩이에 이름 짓고 인증샷 대기' },
    options: {
      opt_a: { label: '심부 지하수 과잉 취수 전면 동결', outcome: '지반은 천천히 안정을 찾았고 용수 다소비 공장은 원가를 다시 짰다.', originTitle: '지하수 취수 동결 조치' },
      opt_b: { label: '속경 콘크리트로 함몰 구간 즉시 충전', outcome: '월요일 출근길은 매끄러웠고 지질학자는 정중한 각주 하나만 남겼다.' },
    },
  },
  dis_acidrain_stack: {
    title: '산성비에 문화유산 석상 부식',
    text: '{heritageGuild} 관리인들이 부식된 돌조각을 들고 {country} 의사당을 찾았다. 제련소 탈황 설비 의무화와 석상 투명 수지 코팅이 맞선다.',
    media: { state: '문화재 보존팀·산업 규제 당국 협의', market: '탈황 설비 강세·노후 제련소 약세', tabloid: '수지 바른 고대 석상, 새 피규어 광택' },
    options: {
      opt_a: { label: '대형 굴뚝 배연 탈황 설비 의무화', outcome: '빗물은 다시 순해졌고 석공은 웃었으나 주물공장 마진은 움찔했다.' },
      opt_b: { label: '공공 기념물 투명 수지 보호 코팅', outcome: '용광로는 한 번도 멈추지 않았고 복원가는 붓질하며 낮게 한숨 쉬었다.' },
    },
  },
  dis_asteroid_drill: {
    title: '근지구 소행성 포착에 대비 논쟁',
    text: '{sciFiTwist} 시대 전부터 천문대가 {country} 상공 미세 근접 확률을 기록했다. 과학계는 공동 편향 레이더를, 실용파는 지하 곡물 창고를 요구한다.',
    media: { state: '우주 감시망 “충돌 확률 극히 미미”', market: '심우주 안테나·건조 곡물 저장주 꿈틀', tabloid: '{mediaTrope} “유성도 세무서부터 겨냥”' },
    options: {
      opt_a: { label: '글로벌 궤도 편향 레이더 공동 출자', outcome: '과학 위상은 치솟았으나 유권자는 통화 끊김도 고치느냐고 물었다.' },
      opt_b: { label: '도심 지하 비상 곡물 창고 확충', outcome: '식량 불안은 하룻밤 새 가라앉았고 천문학자는 슬라이드를 접었다.' },
    },
  },
  econ_crash_bailout: {
    title: '풍문에 흔들린 지역 은행 인출 행렬',
    text: '{flagshipIndustry} 분야 유동성이 얼어붙어 {country} 전역에 인출 줄이 늘어서자 중앙은행이 물었다: 개인 예금자만 지킬 것인가, 채권 데스크도 구제할 것인가.',
    media: { state: '금융 감독원 “핵심 은행 완충력 견고”', market: '후순위 은행채 스프레드 급격 확대', tabloid: '줄 선 고객, {civicDrink} 들고 종목 훈수' },
    options: {
      opt_a: { label: '개인 예금 전액 보증·채권단 제외', outcome: '시장 상인은 환호했고 채권 운용 데스크는 봄철 연회를 취소했다.' },
      opt_b: { label: '공적 채무로 데스크 전면 자본 확충', outcome: '은행 간 공황은 정오 전 사라졌으나 국가 부채 장부는 훌쩍 커졌다.' },
    },
  },
  econ_inflation_basket: {
    title: '장바구니 필수 식품값 매달 상승',
    text: '{foodRitual} 필수 식재료 가격이 {country} 전역에서 뛰어올랐다. 재무부는 한시적 가격 상한을, 중앙은행은 기준금리 인상을 꺼내 들었다.',
    media: { state: '통계청, 분기 가계 장바구니 동향 발표', market: '유통주·국채 금리, 정책 발언에 출렁', tabloid: '{satireTitle}도 집 도시락 꺼내다 포착' },
    options: {
      opt_a: { label: '국고 환급 연계 필수 식품 상한제', outcome: '식탁은 즉시 안도했으나 빈 진열대가 보충 트럭보다 빨리 나타났다.', originTitle: '필수 식품 가격 상한제' },
      opt_b: { label: '중앙은행 기준금리 전격 인상', outcome: '물가 급등은 예정대로 식었고 주택대출자는 알림 화면을 말없이 봤다.', originTitle: '중앙은행 기준금리 인상' },
    },
  },
  econ_boom_windfall: {
    title: '수출 횡재로 국고 잉여금 급증',
    text: '{exportGood} 수출 호조로 예상 밖 흑자가 {country} 국고에 쏟아졌다. 의회는 고금리 국채 상환과 국민 1회성 배당 수표 발송을 두고 설전을 벌인다.',
    media: { state: '연간 무역수지·세수, 예산 전망 상회', market: '신용등급 전망 호조·유통업계 기대감', tabloid: '시민들, 가상의 수표 점심때 세 번 소비' },
    options: {
      opt_a: { label: '고금리 국가 부채 조기 상환', outcome: '신용평가사는 따뜻이 고개를 끄덕였으나 가계엔 추상적인 미덕이었다.' },
      opt_b: { label: '전 국민 1회성 배당 수표 우송', outcome: '해 질 녘 {marketHub} 인파가 몰렸고 경제학자들은 낮게 중얼거렸다.' },
    },
  },
  econ_other_guild: {
    title: '동네 협동조합, 초대형 마트와 맞대면',
    text: '{heritageGuild} 소속 소상공인들이 대형 매장의 골목 진입을 앞두고 {country} 정부에 청원했다. 수수료 인하냐, 초대형 앵커 매장 유치냐의 갈림길이다.',
    media: { state: '상무부, 소상공인·대형 유통 균형 검토', market: '대형 마트 확장안, 용도 승인 대기', tabloid: '제빵사들 “옆에 열면 무료 시식 농성”' },
    options: {
      opt_a: { label: '장인 골목 상점 수수료·세부담 인하', outcome: '골목의 온기는 지켰으나 대량 할인 쇼핑객들은 가볍게 아쉬워했다.' },
      opt_b: { label: '대표 초대형 마트 앵커 입점 허용', outcome: '세수와 교대 고용이 뛰었고 오랜 나무 간판들은 박물관으로 갔다.' },
    },
  },
  econ_debt_bond: {
    title: '금리 상승에 재무부 조달 창구 압박',
    text: '{metroHub} 전광판마다 {country} 차입 금리가 야금야금 올랐다. 재무부는 재외동포 소액 애국 국채 발행과 고속도로 통행권 임대를 비교한다.',
    media: { state: '재무부, 자본 사업 만기 다변화 발표', market: '유료도로 운영권에 글로벌 펀드 관심', tabloid: '운전자들, 요금소 바뀌기 전 우회로 암기' },
    options: {
      opt_a: { label: '소액 단위 재외동포 개인 국채 발행', outcome: '애국 청약으로 물량은 따뜻이 채워졌고 미래 이자 알림표가 붙었다.' },
      opt_b: { label: '국영 유료도로 통행 징수권 임대', outcome: '현금은 즉시 장부에 꽂혔으나 통근자들은 새 요금표를 노려봤다.' },
    },
  },
  econ_tradewar_quota: {
    title: '해외 세관 기습 검사에 선적 지연',
    text: '{exportGood} 화물이 해외 기습 검역에 묶여 {country} 공장이 흔들렸다. 협상단은 맞불 관세 할당제와 신속 대체 바이어 박람회를 검토한다.',
    media: { state: '통상 특사단, 돌연 통관 지연 우려 전달', market: '수출 공장, 판로 다변화 주문서 모색', tabloid: '묶인 샘플 상자, 항구 고양이 침대 위기' },
    options: {
      opt_a: { label: '동일 규모 맞불 보복 할당제 발동', outcome: '국내 군중은 관세 수입에 박수 쳤으나 양쪽 부두가 기묘하게 조용해졌다.' },
      opt_b: { label: '신속 대체 바이어 매칭 박람회 개최', outcome: '새 시범 계약이 충격을 덜었으나 강경파는 너무 점잖다고 평했다.' },
    },
  },
  econ_chips_fab: {
    title: '반도체 패키징 합작 제안서 도착',
    text: '{flagshipIndustry} 역량을 본 반도체 컨소시엄이 {country} 측에 입찰을 제안했다: 국내 클린룸 보조금 지원인가, 초국경 설계 풀 합류인가.',
    media: { state: '산업위, 고부가 마이크로전자안 심사', market: '산단 유틸리티·실리콘 공급주 강세', tabloid: '홍보물 “수돗물로 웨이퍼 헹굴 수준”' },
    options: {
      opt_a: { label: '국내 패키징 클린룸 보조금 지원', outcome: '무진실이 빠르게 섰고 국고와 전력 예비율이 나란히 홀쭉해졌다.', originTitle: '국내 반도체 클린룸' },
      opt_b: { label: '초국경 개방형 설계 풀 참여', outcome: '엔지니어는 정상급 연구소와 연결됐으나 공장 팬은 강철 지붕을 아쉬워했다.' },
    },
  },
  econ_housing_zoning: {
    title: '도심 주거비 급등에 통근자 밀려나',
    text: '{youthTrend} 명소 일대 임대료가 {country} 초봉을 앞질렀다. 도시계획국은 교통축 용적률 상향과 생애최초 주택대출 금리 상한을 제시했다.',
    media: { state: '도시 당국, 청년 주거 부담 완화안 논의', market: '역세권 건설·금융사, 용도 투표 주시', tabloid: '{civicLandmark} 기와 한 장 보이면 웃돈' },
    options: {
      opt_a: { label: '{transitMode} 노선 주변 용적률 상향', outcome: '새 아파트가 빠르게 솟았고 기존 이웃은 여름 내내 일조권을 다퉜다.', originTitle: '교통축 용적률 상향' },
      opt_b: { label: '생애최초 주택대출 금리 상한 설정', outcome: '첫 집 구매자는 열쇠를 축배로 들었으나 예산 서기와 은행은 움찔했다.' },
    },
  },
  econ_tax_digital: {
    title: '글로벌 앱, 매출은 역외로 장부 처리',
    text: '{youthTrend} 인기 앱들이 {country} 안에서 쏠쏠히 벌고도 종잇장 같은 세무 신고서를 냈다. 국세청은 디지털 매출세와 R&D 세액공제 중 택일을 묻는다.',
    media: { state: '국세청, 역외 디지털 상거래 지침 개정', market: '해외 소프트웨어사, 과세 초안 예의주시', tabloid: '회계사 “서버는 구름, 영수증은 휴양지”' },
    options: {
      opt_a: { label: '국내 디지털 매출세 전면 도입', outcome: '세수 금고가 빠르게 찼고 구독 고지서에 조용히 동전 두 닢이 붙었다.' },
      opt_b: { label: 'R&D 급여 공제로 현지 지사 유치', outcome: '개발 허브가 열려 졸업생을 뽑은 대신 단기 세수는 소폭 줄었다.' },
    },
  },
  econ_crypto_sandbox: {
    title: '골목 상점마다 토큰 키오스크 난립',
    text: '{marketHub} 출입구 밖 깜빡이는 코인 키오스크가 {country} 전역에 번졌다. 규제 당국은 인가형 샌드박스 개설과 무담보 지갑 금지를 놓고 고심한다.',
    media: { state: '중앙은행, 무담보 토큰 부스 주의 당부', market: '인가 결제 핀테크 종목, 희비 엇갈려', tabloid: '상인들 “로고는 환영, 거스름돈은 현금”' },
    options: {
      opt_a: { label: '인가형 규제 샌드박스 공식 개방', outcome: '창업가는 과감한 결단이라 반겼고 준법팀은 새벽 3시까지 경보를 봤다.' },
      opt_b: { label: '무담보 개인 토큰 지갑 전면 금지', outcome: '예금주는 급락 피해를 피했고 코더 포럼은 풍자 믹스테이프를 냈다.' },
    },
  },
  econ_strike_rail: {
    title: '대중교통 기관사, 주 4일 교대 요구',
    text: '{transitMode} 차고지 앞 단정한 피켓이 {country} 출근길을 멈췄다. 노조가 단축 근무표를 요구하자 단계적 인상과 민간 셔틀 허가가 맞선다.',
    media: { state: '노동 조정위, 교통 교대제 협상 소집', market: '카풀 앱·자전거 수리점 수요 급증', tabloid: '통근자, 연착 핑계로 {civicDrink} 두 잔' },
    options: {
      opt_a: { label: '단계적 임금 인상·유연 교대 합의', outcome: '웃는 승무원과 함께 바퀴가 굴렀고 교통 보조금도 함께 통통해졌다.' },
      opt_b: { label: '민간 셔틀 운송 사업 면허 발급', outcome: '개성 넘치는 승합차가 노선을 메웠고 노조 확성기는 해 질 녘까지 울렸다.' },
    },
  },
  econ_tariff_wto: {
    title: '예정된 관세 인하에 노후 공장 시험대',
    text: '{flagshipIndustry} 중견 업주들이 무역협정 개방을 앞두고 {country} 청사 계단을 메웠다. 일정 준수냐, 한시적 세이프가드 유예 신청이냐의 선택이다.',
    media: { state: '통상국, 다자 관세 인하 이정표 점검', market: '수입 생필품 하락·노후 설비주 부진', tabloid: '수입 과자 싸지자 전통 깡통 로고만 확대' },
    options: {
      opt_a: { label: '예정된 다자 관세 인하 일정 이행', outcome: '소비자 선택과 국제 호감은 늘었고 낡은 방직기는 눈물로 개조됐다.' },
      opt_b: { label: '한시적 세이프가드 유예 조치 발동', outcome: '기존 공장은 한숨 돌렸으나 상대국 특사는 말없이 안경을 고쳐 썼다.' },
    },
  },
  econ_pension_cliff: {
    title: '실버 세대 증가에 연금 기금 압박',
    text: '{festival} 때마다 은퇴자 행진 대열이 {country} 전역에서 길어진다. 계리사는 수명 연동 정년 조정과 녹색국채 수익 연계를 제안했다.',
    media: { state: '연금 재정 추계, 세대 간 공론 점화', market: '장기 녹색 국채 꾸준한 매수세 유입', tabloid: '인턴들 “은퇴하면 {sciFiTwist} 탑승”' },
    options: {
      opt_a: { label: '은퇴 연령을 기대수명에 자동 연동', outcome: '장부는 흑자로 돌았으나 휴게실 한숨으로 주전자 셋은 끓일 판이었다.', originTitle: '수명 연동 은퇴 공식' },
      opt_b: { label: '녹색 국채 수익을 연금 기금에 배정', outcome: '부모와 청년 모두 박수 쳤고 재무부는 도로 예산을 새로 찾아 나섰다.' },
    },
  },
  pol_parliament_filibuster: {
    title: '예산안 심의, 끝없는 필리버스터 교착',
    text: '{civicLandmark} 본회의장서 야당 의원이 30시간째 요리법을 낭독하며 {country} 예산안을 묶었다. 토론 종결 규칙 강행과 야당 수정안 수용이 맞선다.',
    media: { state: '의회, 연간 예산안 마라톤 심의 지속', market: '공공 시공사, 예산 의결까지 집행 보류', tabloid: '{foodRitual} 대목서 속기사 배꼽시계' },
    options: {
      opt_a: {
        label: '정치 자본 써서 토론 시간 제한',
        outcome: '자정 전 의사봉이 떨어졌고 야당 의원들은 책상 뚜껑을 크게 닫았다.',
        fallbackOutcome: '종결 표가 모자라 회의는 새벽을 넘겨 멋쩍은 타협안으로 끝났다.',
      },
      opt_b: { label: '야당 지역구 부대 조항 일괄 수용', outcome: '모든 정파가 사진 앞에서 웃었고 90쪽에 작은 고가교 열둘이 추가됐다.' },
    },
  },
  pol_protest_plaza: {
    title: '요금 인상에 대학생들 천막 농성',
    text: '{civicLandmark} 계단 앞 학생 천막 줄이 {country}의 {transitMode} 요금에 맞섰다. 각료들은 생방송 타운홀과 외곽 공원 집회 구역을 저울질한다.',
    media: { state: '각계 인사, 통근비 갈등 대화 촉구', market: '도심 보행객, 중심 블록 소폭 우회', tabloid: '농성단, 무료 {civicDrink}·시험 공부상' },
    options: {
      opt_a: { label: 'TV 생중계 공개 타운홀 토론 개최', outcome: '날카로운 영상이 퍼지며 요금은 소폭 내렸고 시민단체가 박수 쳤다.' },
      opt_b: { label: '외곽 지정 공원으로 집회 구역 이전', outcome: '새벽 중앙 타일은 말끔해졌으나 학보사가 과감한 만평을 실었다.' },
    },
  },
  pol_scandal_invoice: {
    title: '만찬 케이터링 영수증에 밈 폭주',
    text: '{bureaucracyProp} 틈에서 양념 묻은 만찬 영수증이 빠져나와 {country} 반찬값이 전국 농담거리가 됐다. 장부 전면 공개냐, 브로커 통한 조용한 정리냐.',
    media: { state: '감사원, 공무 접대비 전표 점검 확인', market: '청사가 고급 연회 예약 급격히 냉각', tabloid: '{mediaTrope}, 최고가 {foodRitual} 시상' },
    options: {
      opt_a: { label: '전체 영수증 공개 및 외부 감사 실시', outcome: '보좌관 둘이 사퇴했고 짧은 홍조 뒤에 국민 신뢰가 올라섰다.' },
      opt_b: {
        label: '브로커 통해 변제하고 조용히 수습',
        outcome: '금요일쯤 소문은 잦아들었고 감사관 한 명만 눈썹을 살짝 올렸다.',
        fallbackOutcome: '비밀 자금이 모자라 일요 신문이 영수증 전량을 컬러로 실었다.',
      },
    },
  },
  pol_other_holiday: {
    title: '의회, 새 문화유산 기념일 신설 논의',
    text: '{festival} 직후 초선 의원들이 {country} 달력에 새 기념일을 넣자고 제안했다: 유급 휴무 공휴일인가, 전국 자원봉사의 날인가.',
    media: { state: '입법부, 기념일 추가 공개 의견 수렴', market: '관광업계 환영 속 교대 공장 신중론', tabloid: '여론 “늦잠 주면 벽돌 하나도 기린다”' },
    options: {
      opt_a: { label: '전면 유급 시민 공휴일로 지정', outcome: '열차표와 피크닉 고기가 동났고 공장 배차팀은 씩씩하게 웃어 보였다.' },
      opt_b: { label: '지역사회 자원봉사의 날로 제정', outcome: '공원에 새 묘목과 깨끗한 벤치가 생겼고 늦잠파는 낮게 한숨 쉬었다.' },
    },
  },
  pol_election_audit: {
    title: '초박빙 재검표에 지역구 양분',
    text: '{bureaucracyProp} 서류철이 초박빙 개표 뒤 {country} 동 회관을 채웠다. 선관위는 종이 영수증 전면 공개와 전자 투표 키오스크 도입을 놓고 고민한다.',
    media: { state: '선관위, 법정 절차 따라 재검표 진행', market: '공공 IT·보안 인쇄 업체 관심 집중', tabloid: '검표원 {civicDrink} 3통 비우고 양 세기' },
    options: {
      opt_a: { label: '종이 영수증 감사 기록 전면 공개', outcome: '결과는 이틀 늦었으나 패배 진영조차 단 하나의 이의도 제기하지 않았다.' },
      opt_b: { label: '위변조 방지 전자 키오스크 조기 도입', outcome: '집계는 특급 택배처럼 빨랐으나 어르신들은 종이가 든든하다고 했다.' },
    },
  },
  pol_coup_rumor: {
    title: '심야 병영 훈련에 흉흉한 소문 확산',
    text: '{mediaTrope} 게시판이 불 켜진 {country} 외곽 병영을 두고 억측을 쏟아냈다. 참모들은 고위 지휘관 조기 순환과 주둔지 주거 수당 인상을 올렸다.',
    media: { state: '국방부 “정례 야간 대비 훈련일 뿐”', market: '환율 장중 소폭 하락 후 오후 회복', tabloid: '새 취사장 화덕 시험이 8부작 스릴러로' },
    options: {
      opt_a: {
        label: '고위 주둔지 지휘관 조기 순환 보직',
        outcome: '문민 통제는 굳건히 섰고 이임 장성들은 칼날 같은 경례를 남겼다.',
        fallbackOutcome: '인사가 싸늘한 지연에 걸리며 뜬소문이 2주 더 떠돌았다.',
      },
      opt_b: { label: '병영 주거·가족 수당 대폭 인상', outcome: '부대 사기는 하룻밤 새 뛰었으나 민간 의원들은 청구서를 노려봤다.' },
    },
  },
  pol_referendum_clock: {
    title: '시간 변경 폐지 청원, 기준 서명 돌파',
    text: '{civicDrink} 탁자에서 일찍 일어나는 시민들이 {country} 시간 변경 폐지 서명을 모았다. 구속력 있는 국민투표와 과학 전문가 위원회가 맞선다.',
    media: { state: '표준시 정책 청원, 서명 검증 통과', market: '철도 시간표·전력팀 고정시 모형 가동', tabloid: '유일한 승자는 6개월마다 맞는 전자레인지' },
    options: {
      opt_a: { label: '구속력 있는 전국 국민투표 실시', outcome: '투표율이 지방선거를 넘겼다. 1시간 더 자는 일만큼 국민을 묶는 건 없다.' },
      opt_b: { label: '기술 전문가 위원회에 표준시 위임', outcome: '전력·무역팀은 깔끔한 도표를 얻었으나 시민은 전문가의 첫차 탑승을 의심했다.' },
    },
  },
  pol_census_paper: {
    title: '10년 주기 인구조사 회수율 저조',
    text: '{bureaucracyProp} 조사표 절반이 {country} 전역서 미회수로 남았다. 통계청은 동네 방문 조사원 채용과 세무·주민 원장 통합 중 결단을 요청한다.',
    media: { state: '통계청, 마감 전 가구 응답 협조 당부', market: '단기 현장 인력·공공 데이터 예산 증가', tabloid: '조사원, 공짜 차 12잔과 중매 3건 수령' },
    options: {
      opt_a: { label: '지역 주민 현장 방문 조사원 채용', outcome: '풍부한 데이터와 지역 일자리가 늘었고 구두 수선비도 기록을 세웠다.' },
      opt_b: { label: '세무·주민 등록 원장 전산 통합', outcome: '빠르고 알뜰했으나 개인정보 변호사들이 법전을 들고 청사 앞에 섰다.' },
    },
  },
  pol_constitution_term: {
    title: '헌장 위원회, 행정부 견제안 재검토',
    text: '{civicLandmark} 법학자들이 {country} 측에 헌정 균형 청서를 제출했다: 상원 심사 권한 확대인가, 내각 행정명령 절차 간소화인가.',
    media: { state: '개헌 연구위, 비구속 검토 보고서 제출', market: '해외 기관, 장기 정책 예측성 주시', tabloid: '식탁 토론, 삼권분립서 리모컨 거부권으로' },
    options: {
      opt_a: { label: '상원 견제·심사 권한 대폭 강화', outcome: '법치 순위는 눈부시게 빛났고 긴급 법안은 점잖은 거북이걸음을 배웠다.' },
      opt_b: { label: '내각 행정명령 집행 절차 간소화', outcome: '인허가는 초록불을 질주했고 법대 교수는 엄숙한 10쪽 논문을 썼다.' },
    },
  },
  pol_bureaucracy_portal: {
    title: '인허가 도장 찍다 반나절 훌쩍',
    text: '{bureaucracyProp} 한 건에 도장 일곱 개가 필요해 {country} 상인들이 지쳤다. 개혁파는 통합 로그인 포털 구축과 야간·주말 창구 개설을 제시했다.',
    media: { state: '행정서비스청, 인허가 대기 시간 점검', market: '전자정부 포털 시공사 입찰 준비', tabloid: '대기실 단골, 명예 {satireTitle} 선출' },
    options: {
      opt_a: { label: '통합 로그인 디지털 민원 포털 구축', outcome: '허가증이 3분 만에 출력됐고 은퇴 서기는 옛 인주를 다정히 닦았다.' },
      opt_b: { label: '직원 상주 야간·주말 창구 확대', outcome: '오프라인 어르신들은 반겼고 붉은 인주 발주량은 사상 최고를 찍었다.' },
    },
  },
  pol_lobby_register: {
    title: '이익단체 초안, 쉼표까지 법안에 반영',
    text: '{flagshipIndustry} 주요 단체가 건넨 문구가 쉼표 하나 안 바뀌고 {country} 법안에 실렸다. 의회는 로비 면담 공개 의무화와 공식 공동 자문위를 검토한다.',
    media: { state: '윤리위, 이해관계자 투명성 제도 심의', market: '기업 준법팀, 공시 초안 파급 점검', tabloid: '기자단 “독창적 문장은 표지 날짜뿐”' },
    options: {
      opt_a: { label: '로비 면담 기록 전면 공개 의무화', outcome: '복도에 햇빛이 들자 시민이 환호했고 업계 티타임은 순식간에 비었다.' },
      opt_b: { label: '공식 민관 공동 자문위원회 설치', outcome: '실무 초안이 투자를 앞당겼고 감시단체는 돋보기를 반짝 닦았다.' },
    },
  },
  pol_media_broadcaster: {
    title: '공영방송, 젊은 시청층 이탈 가속',
    text: '{mediaTrope} 짧은 피드에 청년층이 쏠리며 {country} 공영 채널이 흔들렸다. 문화부는 지역 독립 언론 지원과 공영방송 상업 광고 허용을 저울질한다.',
    media: { state: '공영방송, 다중 플랫폼 편성 전략 검토', market: '광고주, 기존 저녁 뉴스 단가 재산정', tabloid: '원로 앵커, 후드티 입고 태풍급 엄숙 예고' },
    options: {
      opt_a: { label: '지역 독립 뉴스룸 제작 기금 지원', outcome: '동네 특종이 활짝 피어났고 가끔 내각 얼굴도 붉어지게 만들었다.' },
      opt_b: { label: '공영방송 상업 광고 편성 허가', outcome: '적자는 순식간에 사라졌으나 엄숙한 속보 직후 비누 CM송이 흘렀다.' },
    },
  },
  pol_court_backlog: {
    title: '상사 소송 적체, 판결까지 3년',
    text: '{bureaucracyProp} 묶음이 넘쳐나 {country} 법원의 계약 분쟁이 3년째 밀렸다. 사법부는 길드·시민 조정위 확대와 디지털 소액재판소를 제안했다.',
    media: { state: '사법부, 다중 트랙 적체 해소안 발표', market: '분쟁 단축 기대에 소형 금융권 안도', tabloid: '간판 소송 라이벌, {festival} 선물 교환' },
    options: {
      opt_a: { label: '길드·시민 참여 조정위원회 확대', outcome: '분쟁 대부분이 {civicDrink} 식기 전에 합의돼 거리가 온화해졌다.' },
      opt_b: { label: '신속 디지털 소액재판소 전격 개소', outcome: '적체가 녹아내려 업계가 환호했으나 법정 드라마 팬은 아쉬워했다.' },
    },
  },
  pol_union_gig: {
    title: '배달 기사들, 거리 협동 노조 결성',
    text: '{marketHub} 밖에서 {country} 배달 기사들이 안정된 처우를 요구하며 뭉쳤다. 노동부는 공식 단체교섭권 보장과 휴대형 복지 적립 계좌를 검토한다.',
    media: { state: '노동부, 플랫폼·기사 보호책 협의', market: '배달 플랫폼 마진, 복지안에 민감 반응', tabloid: '기사 대표, 휴회 중 {foodRitual} 2건 배달' },
    options: {
      opt_a: { label: '공식 단체교섭권 전면 보장', outcome: '기본 단가와 우천 수당이 통과됐고 결제 앱 수수료는 한 칸 올랐다.' },
      opt_b: { label: '이동형 복지·저축 계좌 재정 지원', outcome: '유연한 배차는 유지됐으나 노조 측은 더 단단한 권한을 요구했다.' },
    },
  },
  pol_decentral_mayor: {
    title: '시장단, 지방세 배분 비율 확대 요구',
    text: '{metroHub} 호황 지역 시장들이 {country} 재무부에 부가가치세 지방 잔류 확대를 요구했다. 지방 재정 이양과 균형발전 공동 기금이 충돌한다.',
    media: { state: '중앙·지방 회의, 세수 배분 공식 논의', market: '부유 도시·농촌 지방채 금리 차별화', tabloid: '시장들, 휴식마다 주머니 계산기 연타' },
    options: {
      opt_a: { label: '지자체 부가가치세 배분 비율 확대', outcome: '대도시 사업은 속도를 냈고 외곽 도시는 짤막한 전보를 보내왔다.' },
      opt_b: { label: '공동 균형발전 기금으로 세수 통합', outcome: '외곽 지역에 새 보건소가 섰고 대도시 시장은 부담금을 보며 한숨 쉬었다.' },
    },
  },
  pol_amnesty_fines: {
    title: '묵은 주차 과태료, 먼지만 쌓여',
    text: '{transitMode}·주정차 미납 과태료가 {country} 전역에 쌓여 우편료가 본전을 넘겼다. 1회성 특별 사면과 공원 청소 봉사 대체가 논의된다.',
    media: { state: '지자체 재무국, 장기 소액 체납 정리', market: '고지서 우편 대행사 매출 전망 하향', tabloid: '최고령 딱지, 손주 자전거 배우기 전 발급' },
    options: {
      opt_a: { label: '경미 과태료 1회성 특별 사면 단행', outcome: '서류는 하룻밤 새 사라져 환호가 터졌으나 성실 납부자는 팔짱을 꼈다.' },
      opt_b: { label: '미납액을 공원 자원봉사 시간으로 대체', outcome: '화단은 왕실 정원처럼 말끔해졌고 사무직들은 뻐근한 허리를 주물렀다.' },
    },
  },
  pol_surveillance_cam: {
    title: '교통 장비 업체, 안면인식 기능 제안',
    text: '{infraBottleneck} 감시문 카메라 업체가 {country} 당국에 선택형 안면인식 소프트웨어를 제안했다. 생체 인식 전면 거부와 주요 환승역 한정이 맞선다.',
    media: { state: '개인정보·안전위, 공공 카메라 규격 심의', market: '영상 분석 업체, 지자체 입찰 규정 주시', tabloid: '시민들 “{festival} 가면도 단속되나” 농담' },
    options: {
      opt_a: { label: '안면인식 생체 기능 도입 전면 거부', outcome: '국내외 인권단체가 환호했고 형사들은 다시 든든한 구두 바닥에 기댔다.' },
      opt_b: { label: '대형 교통 환승 허브에만 제한 적용', outcome: '소매치기는 대합실서 자취를 감췄으나 칼럼니스트들이 날 선 글을 냈다.' },
    },
  },
  pol_monarchy_heritage: {
    title: '유서 깊은 궁전 별관, 지붕 보수 시급',
    text: '{civicLandmark} 옆 수백 년 된 의전 별관이 누수로 {country} 내 논쟁을 불렀다. 의전 본연의 복원이냐, 시민 공개 역사 박물관 전환이냐의 선택이다.',
    media: { state: '역사 궁전 별관 개보수 공개 의견 수렴', market: '전통 공예 자재·지역 관광 티켓 활기', tabloid: '양측 “마당 치즈고양이 종신 임기” 합의' },
    options: {
      opt_a: { label: '국빈 의전 공간으로 원형 복원', outcome: '방문 특사들이 기와를 칭송했고 {heritageGuild} 장인들도 뿌듯해했다.' },
      opt_b: { label: '시민 개방 공공 역사 박물관 전환', outcome: '학생 단체와 기념품점이 붐볐고 전통파는 옛 정적을 그리워했다.' },
    },
  },
  pol_coalition_cabinet: {
    title: '소수 연정 파트너, 내각 이탈 위협',
    text: '{civicLandmark} 복도서 소수 연정 파트너가 생태 정책을 걸고 {country} 내각 탈퇴를 예고했다. 환경부 장관직 할애와 소수 단독 긴축 예산이 맞선다.',
    media: { state: '연정 지도부, 각료 배분 비공개 회동', market: '의회 협상 주시 속 국내 채권 보합세', tabloid: '원내총무 {civicDrink} 4잔 “고양이 몰이”' },
    options: {
      opt_a: { label: '환경부 장관직을 연정 측에 배정', outcome: '연정은 유지되고 녹색 입법이 빨라졌으며 산업 로비는 자리를 옮겼다.' },
      opt_b: { label: '단독 소수 정부로 긴축 예산 집행', outcome: '재계는 재정 규율에 박수 쳤으나 매주 금요일 표결이 첩보극이 됐다.' },
    },
  },
  pol_whistle_shield: {
    title: '서기, 고가 사무용 의자 단가표 유출',
    text: '{bureaucracyProp} 내부 표가 온라인에 새어 {country} 청사의 황당한 의자 단가가 드러났다. 강력한 공익제보자 보호법과 문서 보안 강화가 대립한다.',
    media: { state: '조달 감시단, 유출 부처 단가표 점검', market: '공공 납품 투명성 기준 재조명', tabloid: '누리꾼 “명품 의자가 {civicDrink}도 타나”' },
    options: {
      opt_a: { label: '강력한 공익제보자 보호법 제정', outcome: '부풀린 입찰은 하룻밤 새 사라졌고 국장들은 복도서 공손해졌다.' },
      opt_b: { label: '내부 문서 기밀 분류 규정 강화', outcome: '복도는 칼같이 조용해졌고 일요 신문 편집장은 풍자 만평을 액자에 걸었다.' },
    },
  },
  war_skirmish_outpost: {
    title: '접경 초소 교전에 국경 마을 긴장',
    text: '{transitCorridor} 표지판 너머 짧은 초소 사격에 {country} 접경 마을이 놀랐다. 외교관은 즉시 직통선 조사를, 군부는 전방 초소 보강을 촉구한다.',
    media: { state: '국방·외교 당국, 접경 검문소 침착 당부', market: '국경 화물 보험료 단기 소폭 상승', tabloid: '길 잃은 양 세 마리, 가장 침착한 목격자' },
    options: {
      opt_a: { label: '양자 직통선 공동 진상 조사 개시', outcome: '사흘 만에 시장이 평온을 찾았으나 강경파는 유약해 보인다고 중얼댔다.' },
      opt_b: { label: '전방 관측 초소 병력·설비 보강', outcome: '억지력은 굳어지고 접경 긴장은 가라앉았으나 중재국이 우려 서한을 보냈다.' },
    },
  },
  war_worldwar_mobilize: {
    title: '강대국 진영 경쟁에 노선 선택 압박',
    text: '{mediaTrope} 저녁 방송이 먼 진영 훈련을 반복 송출하며 {country} 측에 무장 중립 선언과 해외 동맹 수송선 호위 파견 중 결단을 압박한다.',
    media: { state: '국가안보회의, 글로벌 진영 구도 점검', market: '해상 보험·안전자산 귀금속 동반 강세', tabloid: '시민들, {marketHub}서 홍차 두 통 비축' },
    options: {
      opt_a: { label: '규율 있는 무장 중립 노선 선언', outcome: '거리와 물가는 차분히 버텼으나 해외 우방은 따뜻한 수식어를 줄였다.' },
      opt_b: { label: '동맹 수송선단 호위 전력 파견 공약', outcome: '동맹 위상과 대비 태세가 뛰었고 가족들은 달력 날짜에 동그라미를 쳤다.' },
    },
  },
  war_nuke_doctrine: {
    title: '옛 민방위 책자, 온라인 역주행 화제',
    text: '{youthTrend} 피드에서 먼지 쌓인 방호 책자가 {country} 전역에 퍼지며 논쟁이 붙었다: 지하 대피소·사이렌 개량이냐, 역내 비핵지대 서약이냐.',
    media: { state: '민방위청 “대비 안내서는 일상 자료”', market: '비상 라디오·대피소 점검 수요 소폭↑', tabloid: '청년들, {foodRitual} 통조림 생존팩 제작' },
    options: {
      opt_a: { label: '경보 사이렌·지하 대피소 현대화', outcome: '시험 경보는 장비 정상임을 증명하며 오후 찻잔 수십 개를 엎질렀다.' },
      opt_b: { label: '역내 비핵지대 서약에 공식 서명', outcome: '국제 회의장엔 박수가 쏟아졌고 기획단은 조용히 예비 도표를 보관했다.' },
    },
  },
  war_other_reserve: {
    title: '주말 예비군 창고 현대화 방안 논의',
    text: '{sportObsession} 비시즌마다 자원자들이 {country} 노후 예비군 창고 개편을 요청했다: 재난 구조 대대 전환인가, 최신 장갑 다목적 트럭 도입인가.',
    media: { state: '국방 기획단, 예비군 겸용 현대화 검토', market: '구조 장비·차륜형 트럭 입찰 심사 착수', tabloid: '20년 된 건빵 발굴, 문 고정용으로 합격' },
    options: {
      opt_a: { label: '재난 구조·구호 대대로 전면 전환', outcome: '보트와 톱이 바로 다음 홍수 때 훈장과 따뜻한 박수를 휩쓸었다.' },
      opt_b: { label: '최신 장갑 다목적 트럭 일괄 조달', outcome: '사열 대열은 날렵하고 늠름했으나 환경단체는 연료 장부를 들여다봤다.' },
    },
  },
  war_blockade_stockpile: {
    title: '먼 해협 긴장에 국제 운임 급등',
    text: '{energySource} 기반이 있어도 세계 요충지 긴장으로 {country} 화물 운임이 뛰었다. 전략 연료 비축고 증설과 육상 철도망 다변화가 맞선다.',
    media: { state: '에너지·교통부, 대외 수송 완충망 점검', market: '운임 지수 급등·저장탱크·철도주 강세', tabloid: '{marketHub} 레몬 상인도 해협 지리 강의' },
    options: {
      opt_a: { label: '전략 연료 비축 저장 기지 확충', outcome: '공급 불안은 가라앉았으나 막대한 유지비와 탄소 집계가 뒤따랐다.' },
      opt_b: { label: '{transitCorridor} 다변화 노선 투자', outcome: '육상 예비망이 위험을 분산시켰고 이웃국들의 반가운 고갯짓을 얻었다.' },
    },
  },
  war_cyberwar_grid: {
    title: '전력망 관제 콘솔, 외부 정찰 포착',
    text: '{energySource} 중계기가 밤사이 {country} 전역에서 수상한 외부 스캔을 기록했다. 망분리 수동 스위치 설치와 능동 사이버 방어사령부 창설이 맞선다.',
    media: { state: '전력 보안팀 “정찰 탐지 후 정상 공급”', market: '산업 사이버보안·물리 다이오드주 상승', tabloid: '노장 기사 “랜선 뽑기가 수십 년 무패”' },
    options: {
      opt_a: { label: '물리 망분리 수동 중계 스위치 설치', outcome: '침입자는 끊긴 선 앞에서 튕겨 나갔고 서기들은 계단을 두 층 더 올랐다.' },
      opt_b: { label: '능동형 사이버 방어사령부 창설', outcome: '인재와 억지력이 함께 뛰었으나 시민단체는 도구 권한 범위를 지적했다.' },
    },
  },
  war_drone_swarm: {
    title: '저가 쿼드콥터, 정찰 교리 전면 개편',
    text: '{flagshipIndustry} 상용 부품이 {country} 전술 교범을 다시 썼다. 지휘부는 다층 대드론 재밍 장비 구매와 국내 조종사 대량 양성 중 선택한다.',
    media: { state: '국방연구소, 저고도 무인기 교리 평가', market: '전파 교란 전자·비행 교육 수주 활발', tabloid: '은퇴자 대형 연에 옥상 감시병 깜짝 오인' },
    options: {
      opt_a: { label: '다층 대드론 전파 교란 장비 도입', outcome: '주요 상공은 단단히 잠겼고 불법 {sportObsession} 촬영 드론도 멎었다.' },
      opt_b: { label: '국내 쿼드콥터 조종 인력 대량 양성', outcome: '기민한 전력이 빠르게 컸고 동호회 운영진이 귀한 교관이 됐다.' },
    },
  },
  war_mercenary_ban: {
    title: '민간 경비업체, 전역 장병 스카우트',
    text: '{transitCorridor} 일대서 민간 업체가 무장 호위용으로 {country} 전역병을 모집했다. 의회는 엄격한 면허·활동 제한과 수송대 호위 계약을 놓고 토론한다.',
    media: { state: '입법부, 민간 보안업체 면허 규정 초안', market: '국경 호송 보안 보험료, 화주 논쟁 점화', tabloid: '모집 전단 “리조트급 복지, 헬멧 지참”' },
    options: {
      opt_a: { label: '민간 보안업체 면허·권한 엄격 제한', outcome: '명확한 국가 독점에 국제 찬사가 모였으나 수송대장은 비용에 한숨 쉬었다.' },
      opt_b: { label: '인가 업체와 수송대 호위 계약 체결', outcome: '화물 손실은 즉각 줄었으나 외교관은 날카로운 질문을 받아내야 했다.' },
    },
  },
  war_peacekeep_blue: {
    title: 'UN, 공병·의무 대대 파견 요청',
    text: '{civicLandmark} 청사에 {country} 해외 평화유지 지원을 요청하는 푸른 인장 전문이 도착했다. 공병·의무 대대 파병과 대규모 물류 기금 출연이 맞선다.',
    media: { state: '외교부, UN 공병·의료 지원 요청 검토', market: '야전 병원 키트·조립식 교량 입찰 주목', tabloid: '장병들, 우방 선물로 {civicDrink} 챙겨' },
    options: {
      opt_a: { label: '공병·의무 평화유지 대대 파견', outcome: '푸른 헬멧이 해외서 깊은 존경을 얻었고 역 환송장에 눈시울이 붉어졌다.' },
      opt_b: { label: '대규모 물류·구호 현금 기금 출연', outcome: '장병은 안전히 지키며 책무를 다했으나 국고 한 조각이 빠져나갔다.' },
    },
  },
  war_armsrace_budget: {
    title: '이웃국, 장거리 방공 레이더 공개',
    text: '{mediaTrope} 채널이 이웃국 신형 레이더 영상을 쉴 새 없이 틀었다. {country} 내 강경파는 맞대응 조달을, 온건파는 역내 투명성 조약을 밀고 있다.',
    media: { state: '국방 대변인 “균형 잡힌 역내 안정 중시”', market: '레이더 전자 강세·재정 여력 주시', tabloid: '청취자 “접시로 갈매기도 굽나” 질문' },
    options: {
      opt_a: { label: '차세대 방공 레이더 맞대응 조달', outcome: '영공 판독은 수정처럼 맑아졌고 복지장관은 조용히 희망 목록을 숨겼다.' },
      opt_b: { label: '역내 군사 투명성 조약 주도', outcome: '수십억을 아끼며 박수를 받았으나 분석가들은 엄격한 사찰을 강조했다.' },
    },
  },
  war_navy_patrol: {
    title: '공유 수로 해적 보험료 상승',
    text: '{exportGood} 수송선이 지나는 공유 수로·파트너 항로의 {country} 보험료가 뛰었다. 선주들은 초계정 개장과 공동 위성 추적망 출자를 저울질한다.',
    media: { state: '해양 파트너국, 교역로 안전 통항 공조', market: '선체 보험·궤도 선박 추적 업체 강세', tabloid: '선장 “망원경 보면 배 하나에 계리사 둘”' },
    options: {
      opt_a: { label: '항로 호위용 초계정 전면 개장', outcome: '눈에 띄는 호위로 해적 피해가 급감했고 조선소 용접 불빛이 밤새 탔다.' },
      opt_b: { label: '역내 공동 위성 선박 추적망 출자', outcome: '공유 시야가 넓은 항로를 싸게 훑었고 노장 선원은 황동 뱃고동을 아쉬워했다.' },
    },
  },
  war_airstrike_shelter: {
    title: '정밀 타격 감사서 민간 지붕 취약 지적',
    text: '{metroHub} 일대 국방 기술진이 {country} 병원·역사의 얇은 지붕을 경고했다. 의료 지하층 보강 우선과 장거리 레이더 요격망 확충이 맞선다.',
    media: { state: '보건·국방 합동, 핵심 민간 시설 점검', market: '강화 콘크리트·방공 센서 수주 확대', tabloid: '지하 보강 덕에 20년 묵은 누수도 해결' },
    options: {
      opt_a: { label: '병원 지붕·안전 지하 대피층 보강', outcome: '간호사와 가족이 편히 잤고 {climateStress} 대피처라는 덤도 생겼다.' },
      opt_b: { label: '장거리 레이더 요격 방어망 확충', outcome: '방어 우산은 뚜렷이 단단해졌으나 예산 초안은 바짝 떨었다.' },
    },
  },
  war_insurgency_roads: {
    title: '오지 계곡서 밀수단, 세관 차량 습격',
    text: '{infraBottleneck} 너머 외딴 {country} 계곡서 밀수단이 세관 차량을 덮쳤다. 내각은 농촌 보건소·도로 투자와 기동 순찰대 파견을 검토한다.',
    media: { state: '치안 당국, 외곽 협곡 도로 질서 회복', market: '농촌 도로 포장·순찰차 예산 반영', tabloid: '주민 “편지는 몇 주, 제복 트럭은 정오”' },
    options: {
      opt_a: { label: '계곡 보건소·학교·도로 확충 투자', outcome: '꾸준한 합법 교역이 밀수를 말렸으나 예산의 인내심을 천천히 시험했다.', originTitle: '오지 계곡 보건소·도로' },
      opt_b: { label: '산악 기동 순찰대 집중 파견', outcome: '뒷길 창고는 금세 사라졌으나 검문소가 정직한 과수원 수레도 늦췄다.' },
    },
  },
  war_siege_granary: {
    title: '보급 워게임 “도심 식량 나흘 치뿐”',
    text: '{marketHub} 풍요에도 워게임은 차단 시 {country} 도시 식량이 나흘뿐이라 경고했다. 대도시 지하 곡물 사일로와 근교 농지 보조가 맞선다.',
    media: { state: '식량안보위, 도심 비상 비축 역량 점검', market: '곡물 사일로·근교 농가 지원 기대감', tabloid: '보도 직후 {foodRitual} 향신료 동나' },
    options: {
      opt_a: { label: '대도시 심부 비상 곡물 사일로 건설', outcome: '흉년 대비 비축량은 수북이 쌓였고 꾸준한 순환 관리비가 따라붙었다.' },
      opt_b: { label: '도심 인접 근교 농업 벨트 보조', outcome: '아삭한 채소가 매일 식탁에 오르며 비상 식량고의 절반을 떠받쳤다.' },
    },
  },
  war_spy_cipher: {
    title: '대사관 찻주전자 아래서 도청 장치 발견',
    text: '{civicDrink} 끓이던 {country} 외교 전령이 주전자 바닥서 초소형 도청기를 찾아냈다. 암호화 직통선 교체와 연루 외교 무관 추방이 대립한다.',
    media: { state: '외교부, 공관 통신 보안 철저 재확인', market: '암호 전화·도청 탐지 업체 예약 만원', tabloid: '신문 “도청분 대부분 설탕 비율 격론”' },
    options: {
      opt_a: {
        label: '재외공관 암호화 직통선 전면 교체',
        outcome: '회선은 조용히 깔끔하게 교체됐고 엿듣던 자들에겐 잡음만 남았다.',
        fallbackOutcome: '기술 제약으로 임시 암호 장비를 달아 어설프게 누출만 막았다.',
      },
      opt_b: { label: '연루된 외국 외교 무관 즉시 추방', outcome: '헤드라인은 당당한 기개에 환호했으나 양자 상용 비자는 밤새 얼었다.' },
    },
  },
};

export default EVENT_SKELETONS_A;
