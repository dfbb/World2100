/**
 * Culture ambient log event skeletons (95 keys, ko).
 * Opens with a distinctive culture slot at char 0 for unique 40-char prefixes.
 * Media lines stay <= 50 chars (including placeholder text); waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: '철물점마다 방풍 테이프 동이 나',
    text: '{marketHub} 상가서 지나가는 스콜을 앞두고 {country} 상인들이 창문에 격자 테이프를 붙여 새벽부터 재고가 바닥났다.',
    media: { state: '기상청, 셔터·베란다 화분 고정 당부', market: '방풍 테이프·건전지 오전 매출 활기', tabloid: '모퉁이 카페, 유리창에 기하학 테이프 벽화' },
  },
  clog_dis_drought_lawn: {
    title: '공원 잔디 대신 돌·관목 정원 조성',
    text: '{climateStress} 이후 {country} 공원 관리반이 물 먹는 잔디를 걷고 토종 자갈밭과 튼튼한 관목으로 교체했다.',
    media: { state: '절수형 공원 조경, 일정대로 순조롭게 진행', market: '토종 내건성 묘목·정원 자갈 발주 소폭↑', tabloid: '동네 강아지들, 스프링클러 조기 퇴역 애도' },
  },
  clog_dis_tsunami_sign: {
    title: '야광 고지대 대피 화살표 새 도색',
    text: '{civicLandmark} 지나 이어지는 야광 오르막 화살표가 새로 칠해져 {country} 야간 조깅객과 수변 산책객을 안내한다.',
    media: { state: '방재팀, 야광 고지대 대피 표지 일제 정비', market: '반사 도료 유지보수, 예산 내 완료', tabloid: '길 잃은 여행객, 화살표 따라 최고 일몰 감상' },
  },
  clog_dis_locust_net: {
    title: '시장 허브밭에 고운 흰 방충망 설치',
    text: '{foodRitual}용 허브에 여름 곤충이 몰리자 {country} 농부들이 작은 테라스 천막처럼 고운 흰 그물을 씌웠다.',
    media: { state: '농업 지도, 과다 농약 대신 방충망 권장', market: '신선 허브 소폭 상승·방충망 판매 호조', tabloid: '매미 떼 합창 덕에 노점마다 무료 에코 효과' },
  },
  clog_dis_oilspill_bird: {
    title: '주방세제 조류 구조 강습회 만석',
    text: '{youthTrend} 주말 봉사자들이 {country} 수계 진료소를 메우고 모의 기름 깃털을 순한 비누로 씻는 훈련을 했다.',
    media: { state: '청년 보전 훈련으로 지역 수로 대응력 강화', market: '순한 식물성 세제, 지역사회 호평', tabloid: '훈련용 고무 오리, 도자기보다 반짝이며 수료' },
  },
  clog_dis_dam_tour: {
    title: '가을 산책용 여수로 보도교 개방',
    text: '{energySource} 유역 인근서 기술진이 여수로 보도교를 열어 {country} 가족들이 계절 수문을 둘러봤다.',
    media: { state: '주요 저수지 발전소, 가을 안전 개방 행사', market: '근교 숙박·주말 셔틀 탑승권 소폭 상승', tabloid: '최다 질문은 여전히 “아래에 대물 있나요?”' },
  },
  clog_dis_glacier_post: {
    title: '100년 전 설선 사진전, 조용한 발길',
    text: '{heritageGuild} 기록원과 함께 {country} 갤러리가 100년 전 능선 설선 사진과 오늘 새벽 사진을 나란히 걸었다.',
    media: { state: '기후 사진 아카이브, 장기 고산 변화 조명', market: '생태 여행 소책자·과학 도서 대출 증가', tabloid: '은퇴자, 1920년 구석서 할아버지 노새 발견' },
  },
  clog_dis_coral_glass: {
    title: '수생 안전 선크림, 가판대서 품절',
    text: '{festival} 연휴를 앞두고 미네랄 수생 안전 자외선차단제가 보충 트럭 도착 전 {country} 여행 가판서 동났다.',
    media: { state: '친환경 여행 가이드, 인증 야외 용품 견인', market: '클린 라벨 세면·여행 용품 꾸준한 성장', tabloid: '점원 “아연 로션 바르면 도자기 유약 광택”' },
  },
  clog_econ_energy_meter: {
    title: '스마트 계량기 순위표에 절전 열풍',
    text: '{energySource} 배전선의 익명 블록 절전 순위표가 {country} 이웃들을 치열한 스위치 끄기 라이벌로 만들었다.',
    media: { state: '자발적 피크 절감으로 저녁 전력 여유 확보', market: '스마트 계량기·고효율 가전 수요 소폭↑', tabloid: '3동 주민, 1위 수성하려 달빛 {civicDrink}' },
  },
  clog_econ_infra_bridge: {
    title: '새 도색 고가교, 출근길에 산뜻함',
    text: '{infraBottleneck} 교각이 차선 통제 없이 깔끔한 청회색 방청 페인트를 입어 {country} 출근 행렬을 밝혔다.',
    media: { state: '예방적 교량 도장, 분기 일정보다 조기 완료', market: '보호 도료·도로 보수 인력 안정적 가동', tabloid: '운전자들 “다음엔 기둥에 거대 바코드 도색”' },
  },
  clog_econ_port_ferry: {
    title: '세관 스캐너 개선으로 소포 40분 단축',
    text: '{exportGood} 상자들이 고속 스캐너 차선 도입으로 평균 40분 빨리 통관되며 {country} 창고를 빠져나갔다.',
    media: { state: '세관 디지털화, 소규모 수출 마찰 완화', market: '역내 소포 회전율, 상인 데스크 전반 개선', tabloid: '베테랑 도장 서기들, 손목 조기 퇴근 자축' },
  },
  clog_econ_fund_audit: {
    title: '외환보유고 보고서, 디자인 금상 수상',
    text: '{bureaucracyProp} 양식서 출발한 {country} 연간 보유고 소책자가 뜻밖에 전국 그래픽 디자인 금상을 휩쓸었다.',
    media: { state: '읽기 쉬운 재정 보고서, 시민 가독성 호평', market: '명료한 보유고 공시, 장기 채권시장 안심', tabloid: '심사위원 “차트는 넘겼지만 색감이 치유급”' },
  },
  clog_econ_mining_museum: {
    title: '폐채석장서 울린 어쿠스틱 현악 공연',
    text: '{flagshipIndustry} 옛 채석장이 따뜻한 조명 아래 현악단을 맞아 또렷한 자연 울림으로 {country} 관객을 매료했다.',
    media: { state: '복원 산업 유산, 창의적 문화 공간으로 안착', market: '야간 유산 음악회, 인근 외식 매출 견인', tabloid: '지휘자, 마지막 인사 때 자기 메아리에도 목례' },
  },
  clog_econ_harvest_fair: {
    title: '우승 초대형 호박, 지게차로 무게 측정',
    text: '{marketHub} 가을 저울대서 {country} 우승 거대 호박이 무게를 재려 창고 지게차까지 빌려 왔다.',
    media: { state: '계절 지역 박람회, 든든한 농산 역량 과시', market: '특산물 좌판·당일치기 열차 활기 유지', tabloid: '우승 농부 “해 뜰 때 덩굴에 민요 흥얼거려”' },
  },
  clog_econ_tourism_stamp: {
    title: '간이역 잉크 스탬프, 주말 순회 유행',
    text: '{transitMode} 작은 정류장들이 수제 기념 도장을 비치해 {country} 통근객들을 일요 외곽 마을 투어로 이끌었다.',
    media: { state: '소규모 스탬프 관광, 간이역 발길 확대', market: '비첨두 승차권·휴대 스탬프북 판매 호조', tabloid: '한 수집가, 완주하다 얼떨결에 국숫집 6곳 섭렵' },
  },
  clog_dip_rail_dining: {
    title: '국경 특급열차, 양국 합동 식당차 신설',
    text: '{transitCorridor} 특급열차의 새 아침 식당차가 {country} 빵과 이웃국 과수원 잼을 한 접시에 냈다.',
    media: { state: '국경 철도 환대 서비스, 일상 교류 심화', market: '국제 열차 탑승률·식당차 매출 소폭↑', tabloid: '이웃 과자를 {civicDrink}에 찍는 조합 인기' },
  },
  clog_dip_maritime_regatta: {
    title: '친선 범선 전시·교류 행사에 주말 인파',
    text: '{festival} 직후 범선 모형과 친선 파트너항 선원들이 수변 전시를 열어 {country} 관람객을 맞았다.',
    media: { state: '해양 유산 교류, 따뜻한 역내 우호 증진', market: '수변 식당·기념품 부스 화창한 실적 기록', tabloid: '아이들 “황동 나침반으로 간식도 찾나요?”' },
  },
  clog_dip_canal_lantern: {
    title: '옛 갑문, 바지선 100만 회 통과 점등',
    text: '{heritageGuild} 관리인들이 안전한 100만 번째 바지선 통과를 기리며 {country} 옛 갑문에 종이 등을 달았다.',
    media: { state: '내륙 수로 유산, 안전 현대 물류 이정표', market: '저배출 바지선 수송, 깔끔한 단가 유지', tabloid: '100만 번째 선장, 장미와 {civicDrink} 한 상자' },
  },
  clog_tech_ocean_kelp: {
    title: '수상 부교 카페, 다시마 납작빵 인기',
    text: '{youthTrend} 탐방객이 바람 부는 {country} 부교 카페에 몰려 의외로 바삭한 구운 해조류 빵을 즐겼다.',
    media: { state: '대체 수산 식품, 창의적 시민 식문화 자극', market: '지속가능 해조 스낵, 완만한 소매 성장', tabloid: '안내문 “모자와 마지막 바삭한 조각 사수”' },
  },
  clog_wrd_cable_map: {
    title: '복고풍 해저 광케이블 포스터 매진',
    text: '{metroHub} 과학 상점서 {country} 통신망과 이어진 심해 케이블 복고 지도가 점심 전에 완판됐다.',
    media: { state: '통신 전시, 보이지 않는 디지털 동맥 조명', market: '박물관 인쇄 에디션, 양호한 계절 마진', tabloid: '구매자 “고양이 사진도 지구 반 바퀴 수영”' },
  },
  clog_dis_quake_drill: {
    title: '초등생, 미니 안전모 쓰고 20초 대피',
    text: '{civicLandmark} 옆 {country} 초등학생들이 노란 미니 안전모를 쓰고 20초 만에 책상 아래로 숨었다.',
    media: { state: '정례 학교 안전 훈련, 비상 습관 내실화', market: '어린이용 안전 키트, 꾸준한 지자체 발주', tabloid: '1학년생, 곰인형 구출하느라 2초 지각' },
  },
  clog_dis_volcano_spa: {
    title: '지질조사반 “온천 수온도 딱 좋다”',
    text: '{energySource} 점검 후 지질학자들이 {country} 분기공 평온을 보고하며 온천욕 최적이라는 메모를 덧붙였다.',
    media: { state: '지열 관측망, 전국 화산 안정 기준선 확인', market: '계곡 온천 여관, 주말 객실 예약률 상승', tabloid: '공식 PDF에 빠진 한 줄 “슬리퍼 챙기세요”' },
  },
  clog_dis_blizzard_plow: {
    title: '말장난 공모전으로 제설차 이름 선정',
    text: '{transitMode} 승객 투표로 {country} 주력 제설차 앞날에 우승 서리 말장난 이름이 큼직하게 새겨졌다.',
    media: { state: '유쾌한 제설차 작명, 동계 시민 참여 제고', market: '지자체 행정 만족도 조사 소폭 상승', tabloid: '아이들, 성에 낀 창가서 파파라치급 환호' },
  },
  clog_dis_gridout_candle: {
    title: '15분 정전에 발코니 기타 합창 펼쳐져',
    text: '{metroHub} 한 블록이 15분간 꺼지자 {country} 이웃들이 랜턴을 켜고 3층 기타 반주에 맞춰 노래했다.',
    media: { state: '전력 복구반, 국소 배전 차단 신속 복구', market: '단독 주거 정전으로 산업 부하 영향 전무', tabloid: '가로등 켜지자 마당 절반이 “앙코르” 연호' },
  },
  clog_dis_smog_breeze: {
    title: '상쾌한 가을 한랭전선에 먼 산맥 선명',
    text: '{civicLandmark} 위를 찬 바람이 맑게 쓸어내어 {country} 통근객들이 아침 식사 전 먼 능선을 바라봤다.',
    media: { state: '가을 대기 확산 호조, 전국 공기질 개선', market: '당일 산행 용품·옥상 카페 좌석 소폭↑', tabloid: '피드마다 거의 똑같은 파란 하늘 사진 천 장' },
  },
  clog_dis_sinkhole_cone: {
    title: '악명 높던 이면도로 움푹 패임 새벽 보수',
    text: '{infraBottleneck} 옆 골목의 악명 높은 요철이 새벽 전에 포장돼 {country} 운전자들의 곡예 운전이 끝났다.',
    media: { state: '신속 보수반, 경미 노면 결함 발 빠르게 해소', market: '정기 아스팔트 유지비, 예산 내 안정 집행', tabloid: '2주간 보초 선 주황 라바콘에 주민들 작별' },
  },
  clog_dis_acidrain_ph: {
    title: '고교 실험실, 10년 만의 가장 맑은 비 측정',
    text: '{climateStress} 사이 {country} 고교 화학반이 10년 만에 가장 균형 잡힌 맑은 빗물 산도를 기록했다.',
    media: { state: '꾸준한 대기 기준, 가시적 강수 개선 결실', market: '저배출 산업 준법 경영, 시민 박수 확보', tabloid: '화학 교사, 축하 기념 적정 숙제 두 쪽 추가' },
  },
  clog_dis_asteroid_star: {
    title: '유성우 관측에 언덕 잔디밭 담요 물결',
    text: '{festival} 인파 못지않게 무해한 유성우가 {country} 언덕을 접이식 의자·잠옷·{civicDrink} 한 잔으로 채웠다.',
    media: { state: '천문대 생중계, 연례 유성우 가족 관람 견인', market: '피크닉 담요·보온병·소형 쌍안경 호황', tabloid: '별똥별 하나에 “짧은 월요일” 소원 열 개' },
  },
  clog_econ_tradewar_label: {
    title: '차 마시며 잼 병 원산지 스티커 비교',
    text: '{civicDrink} 곁들여 아침 {country} 장보기 손님들이 잼 병 바닥의 작은 원산지 표기를 즐겁게 비교했다.',
    media: { state: '소비자들, 지역 공예 라벨에 활발한 관심', market: '국산·수입 식료품, 차분한 진열 경쟁 유지', tabloid: '한 공장, 과일명보다 “옆 동네 병입” 강조' },
  },
  clog_econ_chips_wafer: {
    title: '공과대학, 학생용 노광 실습실 개소',
    text: '{flagshipIndustry} 후원으로 {country} 폴리텍 대학이 개소한 학생 반도체 실습실이 신입생 예약으로 꽉 찼다.',
    media: { state: '기술대학, 현장형 반도체 실습 교육 확대', market: '실험 장비 공급·산학 연구 협력 확대', tabloid: '첫 방진복 단체사진 “유쾌한 우주인” 별명' },
  },
  clog_econ_housing_balcony: {
    title: '바람 잘 통하는 협동조합 주택 디자인상',
    text: '{metroHub} 내 소박한 협동조합 주택이 시원한 맞바람 덩굴 마당으로 {country} 건축상을 받았다.',
    media: { state: '자연 냉방 설계, 신축 주거 실용 대안 부각', market: '저탄소 차양 루버·조적 자재 관심 증가', tabloid: '입주민 “7월 내내 에어컨 딱 두 번 켰다”' },
  },
  clog_econ_strike_coffee: {
    title: '점심시간 피켓 시위, 빵 나누며 타결',
    text: '{marketHub} 하역장 앞 점잖은 정오 피켓이 {country} 관리자의 따뜻한 빵과 교대 조정 서명으로 풀렸다.',
    media: { state: '건설적 현장 대화로 창고 일정 갈등 해소', market: '1시간 중단으로 일일 출하 차질 극히 미미', tabloid: '구경꾼 “올해 가장 바삭·향긋한 노사 합의”' },
  },
  clog_econ_tariff_cheese: {
    title: '관세 코드 한 줄 수정에 감귤값 인하',
    text: '{bureaucracyProp} 내 조용한 품목 코드 손질 하나로 {country} 골목 마트 명절 감귤값이 동전 두 닢 내렸다.',
    media: { state: '정례 기술적 관세 조정, 혼선 없이 발효', market: '계절 수입 과일·국내 과수원 조화 유지', tabloid: '급여 SW 개발자만 자정 넘어 소수점 패치' },
  },
  clog_econ_pension_chess: {
    title: '어르신 센터, 황혼 체스 클럽 확장',
    text: '{civicLandmark} 나무 그늘 아래 새 돌탁자 열둘이 놓여 {country} 은퇴자 황혼 체스·산책 모임이 북적인다.',
    media: { state: '활기찬 노년 커뮤니티 공원, 여가 공간 확충', market: '워킹화·지역 동호회 수요 꾸준한 유지', tabloid: '“훈수 금지” 고대 규칙, 세 수 만에 붕괴' },
  },
  clog_pol_coup_rumor_cat: {
    title: '화제의 검은 승합차 행렬, 알고 보니 밥차',
    text: '{mediaTrope} 화제를 모은 {country} 검은 승합차 10대의 정체는 영화팀 새벽 {foodRitual} 도시락 배달이었다.',
    media: { state: '경찰 “아침 차량 행렬은 허가된 영화팀”', market: '짧은 해프닝, 금융시장 파장 없이 종결', tabloid: '제작자 “관심 감사, 개봉일 기억해 주세요”' },
  },
  clog_pol_census_surname: {
    title: '통계청, 올해 인기 신생아 이름 발표',
    text: '{bureaucracyProp}보다 활기찬 {country} 연간 신생아 이름 차트가 올해 가장 많이 읽힌 정부 간행물이 됐다.',
    media: { state: '통계청, 연례 작명 추세 문화 노트 공개', market: '맞춤 기념품·동화책 업계 발 빠른 연계', tabloid: '1위 이름, 교실서 한 번 부르면 다섯 명 뒤돌아' },
  },
  clog_pol_const_pocket: {
    title: '포켓판 국가 헌장 소책자, 대학가 유행',
    text: '{youthTrend} 에코백 속에 쏙 들어가는 {country} 천 양장 미니 헌장집이 깜짝 2쇄에 돌입했다.',
    media: { state: '간편 시민 교육 책자, 청년층 호응 얻어', market: '대학 인쇄소, 문고판 추가 발주 활황', tabloid: '신입생 “흔들리는 책상 받침으로도 만점”' },
  },
  clog_pol_amnesty_book: {
    title: '40년 연체 지도책, 소포로 무사 귀환',
    text: '{heritageGuild} 골목 인근 {country} 도서관에 40년 연체된 지도책이 정다운 사과 편지와 함께 돌아왔다.',
    media: { state: '연체료 면제 주간, 희귀 구판 수십 권 회수', market: '공공 도서관 회원·주말 방문객 소폭↑', tabloid: '사서, 거액 연체료 대신 박하사탕 한 통 수납' },
  },
  clog_pol_monarchy_guard: {
    title: '의장대 군악대, 깜짝 대중가요 메들리',
    text: '{civicLandmark} 앞 의장대 금관악대가 딱딱한 행진곡 대신 무표정한 {country} 팝 메들리로 큰 박수를 받았다.',
    media: { state: '전통 의장 행사, 유쾌한 메들리로 호응', market: '광장 커피 가판·도보 투어 매출 활기', tabloid: '작은북 연주자, 무표정 속 눈썹만 한 번 씰룩' },
  },
  clog_pol_coalition_tea: {
    title: '소나기 피해 보온병 나눈 여야 원내총무',
    text: '{civicDrink} 김이 정파 대립을 녹였다. 갑작스런 소나기에 갇힌 {country} 여야 총무 둘이 스포츠를 논했다.',
    media: { state: '우천 휴회 중 따뜻한 의회 예의 눈길', market: '차분한 여야 분위기에 채권시장 안정', tabloid: '목격자 “유일한 충돌은 3분 vs 5분 우리기”' },
  },
  clog_war_skirmish_whistle: {
    title: '국경 초병들, 넘어온 배구공 웃으며 토스',
    text: '{transitCorridor} 울타리 너머로 튄 배구공을 이웃국과 {country} 초병이 미소 지으며 다시 넘겨주었다.',
    media: { state: '국경 근무자, 정중한 일상 협력 유지', market: '국경 화물 노선, 일정대로 평온 운행', tabloid: '누리꾼 “일요일마다 아예 네트를 치자”' },
  },
  clog_war_worldwar_archive: {
    title: '박물관, 100년 전 평화 서한 디지털화',
    text: '{heritageGuild} 봉사단과 함께 {country} 기록관들이 바랜 100년 전 정전 편지를 세계에 무료 공개했다.',
    media: { state: '역사 평화 서신 아카이브, 온라인 개관', market: '디지털 보존 기금, 대학 간 협력 확대', tabloid: '편지 끝 단골 문장 “{foodRitual} 남겨둬”' },
  },
  clog_war_blockade_cargo: {
    title: '보험사, 원거리 훈련 우회 항로표 개정',
    text: '{exportGood} 운송사들이 원거리 해상 훈련에 맞춰 {country} 화물 보험사의 2쪽짜리 우회 메모를 받았다.',
    media: { state: '통상국, 정례 대외 해운 참고 안내 배포', market: '장거리 화물 특약, 계절적 소폭 조정', tabloid: '물류 팀장 “지도 형광펜 또 한 자루 사망”' },
  },
  clog_war_cyberwar_patch: {
    title: '새벽 긴급 패치로 장난 배너 원천 차단',
    text: '{metroHub}의 졸린 시스템 관리자가 새벽 3시 {country} 기상 페이지를 패치해 대형 스마일 장난을 막았다.',
    media: { state: '24시간 IT 점검으로 공공 포털 무중단 유지', market: '기본 보안 패치, 안정적 예산 집행', tabloid: '키보드 옆에 익명의 따뜻한 빵 두 상자 등장' },
  },
  clog_war_drone_race: {
    title: '대학 구조용 쿼드콥터팀, 역내 대회 석권',
    text: '{sportObsession} 트로피 옆에 {country} 학생팀이 연기 고리를 통과해 딴 구조 드론 금메달이 추가됐다.',
    media: { state: '대학 공학팀, 수색·구조 드론 대회 우승', market: '경량 배터리·민간 항공전자, 졸업생 주목', tabloid: '주장 “뒷마당 잠자리 쫓던 엄지 덕분”' },
  },
  clog_war_mercenary_audit: {
    title: '경비협회, 인가 요원 인식표 투명성 강화',
    text: '{bureaucracyProp} 개정 지침에 따라 {country} 모든 인가 민간 경비원이 조회 가능한 일련번호 배지를 단다.',
    media: { state: '민간 보안 면허, 공공 감독 기준 명료화', market: '공인 경비업체, 고객 신뢰 안정적 확보', tabloid: '쇼핑몰 경비 “반짝여 주차장서 잘 보여 만족”' },
  },
  clog_war_peacekeep_band: {
    title: '귀국 의무부대, 군악대 연주 속 환영',
    text: '{festival} 온기 못지않은 활주로 금관 연주와 가족 포옹이 해외 임무를 마친 {country} 푸른 헬멧을 맞았다.',
    media: { state: '귀국 인도주의 의무진, 모범 복무 표창', market: '국제 우호 증진, 협력국 교류 기반 강화', tabloid: '수하물 카트 기사도 박자 맞춰 전조등 깜빡' },
  },
  clog_war_airstrike_radar: {
    title: '레이더 훈련생, 표류 기상풍선 완벽 추적',
    text: '{infraBottleneck} 상공서 줄 풀린 기상풍선이 깜짝 실전 시험이 됐고 {country} 신참 관제사들이 만점을 땄다.',
    media: { state: '항공 훈련생, 정례 상공 추적 기량 입증', market: '국내 항공 안전 지표, 역내 상위 유지', tabloid: '가출 풍선, 놀란 호박밭 위에 사뿐히 착륙' },
  },
  clog_war_insurgency_radio: {
    title: '고지대 라디오, 태양광 중계기 증설',
    text: '{energySource} 키트를 활용해 기술진이 {country} 외곽 능선에 태양광 중계기를 달아 방송이 또렷해졌다.',
    media: { state: '산간 공공 방송 복원력, 오지 계곡 확대', market: '독립형 태양광 통신 장비, 꾸준한 수요', tabloid: '첫 신청곡 방송이 길 잃은 염소도 찾아내' },
  },
  clog_war_siege_biscuit: {
    title: '민방위 제과소, 맛있는 비상 크래커 개발',
    text: '{foodRitual} 향신료 감각을 빌린 {country} 민방위 제과소 비상 비스킷에 등산객 구매 요청이 쇄도한다.',
    media: { state: '비축 순환 개선, 영양·기호성 동시 강화', market: '등산 간식 협업으로 창고 유지비 절감', tabloid: '감사관 “최대 위협은 티타임 직원 간식”' },
  },
  clog_war_spy_pigeon: {
    title: '수상한 발찌 비둘기, 경주 동호회 소속',
    text: '{civicLandmark} 처마의 암호 금속 링을 찬 통통한 비둘기가 {country} 경비대를 놀라게 했으나 3위 경주마였다.',
    media: { state: '조류 인식표 점검, 동호회 상봉으로 마무리', market: '역내 전서구 동호회, 짧은 언론 주목', tabloid: '조사받는 동안 용의자, 모이 한 접시 완식' },
  },
  clog_war_proxy_brief: {
    title: '외교 백서, 절제된 문장으로 완화 촉구',
    text: '{bureaucracyProp}처럼 제본된 {country} 연례 외교 백서가 세련된 대화 촉구 문체로 일주일간 인용됐다.',
    media: { state: '외교 백서, 평화적 역내 목표 재확인', market: '예측 가능한 외교 기조, 국경 무역 안심', tabloid: '언어학자 “3장 완곡 표현은 A+ 걸작”' },
  },
  clog_war_mutiny_chef: {
    title: '집밥풍 병영 스튜, 부대 사기 쑥 올려',
    text: '{foodRitual} 조리법이 {country} 병영 솥에 오르자 저녁 배식 줄이 아침 기상 나팔보다 민첩해졌다.',
    media: { state: '지역 식재료 병영 급식 개선, 사기 진작', market: '농가-식당 직거래, 인근 재배자 지원', tabloid: '중대장 “최고 포상은 이제 국물 첫 국자”' },
  },
  clog_war_draft_boots: {
    title: '보급국, 통기성 경량 전투화 보급',
    text: '{heritageGuild} 제화 장인의 조언으로 만든 가벼운 {country} 신병 전투화 덕에 물집 밴드 주문이 뚝 줄었다.',
    media: { state: '인체공학 군화 보급, 일상 장병 편의↑', market: '국내 제혁·기능성 밑창 업체 수주 확보', tabloid: '전역자들 “푹신한 깔창, 5년만 빠르지”' },
  },
  clog_war_ceasefire_bell: {
    title: '고요한 정오 종소리, 휴전 기념일 추모',
    text: '{civicLandmark} 광장과 수변서 울린 차분한 정오 종 세 번에 {country} 시민들이 잠시 걸음을 멈췄다.',
    media: { state: '소박한 시민 행사로 역내 휴전 이정표 기려', market: '지속된 평화 배당, 안정적 국경 교역 뒷받침', tabloid: '세 번째 종소리에 비둘기 떼 칼각 이륙' },
  },
  clog_war_spacewar_laser: {
    title: '추적팀, 궤도 떠도는 낡은 렌치 정밀 매핑',
    text: '{sciFiTwist} 관제실 인근서 {country} 분석팀이 10년 묵은 렌치 궤도를 보정해 위성 회피 폭을 넓혔다.',
    media: { state: '궤도 목록팀, 현역 통신위성 안전 수호', market: '정밀 우주 잔해 경보, 상업 구독 증가', tabloid: '별명 “하늘에서 제일 고집 센 무단 점거자”' },
  },
  clog_dip_other_stamp: {
    title: '철새 두루미 기리는 공동 우표 발행',
    text: '{heritageGuild} 작가가 그린 공동 두루미 우표가 {country} 및 파트너국 창구서 새벽 수집가 줄을 세웠다.',
    media: { state: '공동 기념 우표, 국경 초월 야생동물 조명', market: '우표 기념 시트, 발행 첫날 수요 호조', tabloid: '편지 안 쓰는 시대라 대부분 곧장 액자행' },
  },
  clog_dip_aid_blanket: {
    title: '자원봉사 구호 트럭, 이웃국 1면 감사',
    text: '{transitCorridor} 차선으로 달린 {country} 자원봉사 담요 트럭이 이웃국 신문 1면의 따뜻한 감사를 받았다.',
    media: { state: '민간 인도주의 수송, 따뜻한 이웃 유대 확인', market: '자선 구호 물류, 지연 없이 원활 운행', tabloid: '기사들, 빈 짐칸 대신 선물 사과에 파묻혀 귀환' },
  },
  clog_dip_embassy_garden: {
    title: '문화의 날 맞아 대사관 장미 정원 개방',
    text: '{civicDrink} 향이 철제 담장을 넘으며 {country} 내 공관들이 만개한 장미 정원을 주말 시민에게 열었다.',
    media: { state: '외교 정원 개방, 편안한 문화 교류 촉진', market: '지역 화원·주말 도보 투어 완만한 활기', tabloid: '진딧물 팁 전한 수석 정원사, 대사보다 인기' },
  },
  clog_dip_extradition_desk: {
    title: '법무 서기단, 국제 공증 서류 절반 축소',
    text: '{bureaucracyProp} 두께가 절반으로 줄었다. {country} 및 파트너국 법무팀이 상호 아포스티유 점검표를 승인했다.',
    media: { state: '국경 간 공증 간소화, 시민 행정 편의↑', market: '국제 계약 인증 수수료, 뚜렷한 절감', tabloid: '우체국 저울, 공관 봉투 다이어트에 깜짝' },
  },
  clog_dip_bloc_plug: {
    title: '역내 충전기 플러그 통일에 여행객 환호',
    text: '{transitCorridor} 정거장마다 여행객이 환호했다. {country} 및 이웃국들이 범용 충전 플러그 표준을 마침내 맞췄다.',
    media: { state: '전기 커넥터 표준화, 역내 이동 간편화', market: '전자 액세서리사, 단일 역내 금형 채택', tabloid: '집집마다 엉킨 어댑터 서랍, 민속 유물 등극' },
  },
  clog_dip_sports_cheer: {
    title: '청소년 풋살팀, 막판 무승부로 본선행',
    text: '{sportObsession} 팬들이 환호성을 질렀다. {country} 청소년 풋살팀이 추가시간 극적 골로 조별리그를 넘었다.',
    media: { state: '청소년 대표팀, 투지 넘친 경기력에 호평', market: '야식 식당·유니폼 판매 단기 반짝 상승', tabloid: '골키퍼 “마지막 선방 비결은 든든한 아침밥”' },
  },
  clog_dip_debtswap_tree: {
    title: '감시단, 유역 100만 번째 묘목 생존 확인',
    text: '{climateStress} 여파에 메말랐던 비탈이 푸르게 변해 감사단이 {country} 녹색채 협약 100만 번째 나무를 기록했다.',
    media: { state: '검증된 조림 성과, 녹색 금융 신뢰 제고', market: '국가 환경 채권, 장기 기관 매수 지속', tabloid: '100만 번째 묘목, 줄기보다 큰 리본 착용' },
  },
  clog_dip_refugee_bakery: {
    title: '이주민 퓨전 빵집, 새벽부터 긴 줄',
    text: '{marketHub} 모퉁이의 새 이주민 빵집이 먼 나라 향신료를 {country} 전통 반죽에 섞어 새벽 손님을 모은다.',
    media: { state: '포용적 거리, 신규 주민 창업 안착 견인', market: '동네 수제 먹거리, 견조한 회복력 입증', tabloid: '카다멈 소금 트위스트, 매일 8시 5분 완판' },
  },
  clog_dip_patent_open: {
    title: '대학, 세라믹 정수 필터 설계 무료 공개',
    text: '{heritageGuild} 도자기 기술과 미세 기공을 결합해 {country} 대학이 무상 정수 필터 도면을 세계에 배포했다.',
    media: { state: '공공 연구, 실용 저비용 정수 설계 공유', market: '개방형 공학, 국제 학술 기금 호감 확보', tabloid: '논문 첫 줄 감사 대상은 아래층 도예가' },
  },
  clog_dip_spyswap_chess: {
    title: '조용한 악수로 가방 오배송 소동 종결',
    text: '{metroHub} 터미널의 짧은 악수가 {country}·상대 공관 간 몇 달 묵은 외교 행낭 착오를 마무리했다.',
    media: { state: '전문 영사팀, 일상 수하물 착오 원만 해결', market: '양자 정상 여행·상거래는 차질 없이 지속', tabloid: '소문 속 내용물은 정장 코트와 귀한 소스 2병' },
  },
  clog_tech_bci_music: {
    title: '병원 시범사업, 전신마비 작곡가 초연 도와',
    text: '{civicLandmark} 인근 병원서 마비된 {country} 작곡가가 비침습 신경 헤어밴드로 따뜻한 신스 화음을 초연했다.',
    media: { state: '보조 의료 기술, 새로운 예술 지평 열어', market: '비침습 재활 헤드셋, 공익 연구 기금 유치', tabloid: '5분 기립박수에 엄격한 과장도 눈시울 훔쳐' },
  },
  clog_tech_battery_bus: {
    title: '조용한 전기버스, 매연 노선 대체 완료',
    text: '{transitMode} 개편 노선에 무소음 전기버스가 투입돼 {country} 가로수길 대화가 속삭임처럼 차분해졌다.',
    media: { state: '친환경 교통 교체, 도로 소음·배기가스 절감', market: '차고지 충전기·전기버스 정비 수요 활기', tabloid: '보행자 유일 적응 과제 “닌자 버스 소리 듣기”' },
  },
  clog_tech_agri_bee: {
    title: '벌통 마이크, 진드기 징후 2주 앞서 경보',
    text: '{exportGood} 꽃밭 옆 초소형 마이크가 날갯짓 음높이 변화로 {country} 양봉가에 2주 빨리 경고했다.',
    media: { state: '저전력 농업 센서, 핵심 수분 매개자 보호', market: '농협용 음향 센서 키트, 꾸준한 보급세', tabloid: '양봉가 “이제 꿀벌 매일 보컬 검진합니다”' },
  },
  clog_tech_print3d_bench: {
    title: '폐병뚜껑 출력 벤치, 그늘 테스트 우승',
    text: '{youthTrend} 디자이너들이 폐병뚜껑으로 출력한 물결 벤치가 {country} 광장 시험서 철제 벤치를 눌렀다.',
    media: { state: '재생 폴리머 가구, 도시 폐기물에 새 생명', market: '순환형 가로 가구 입찰, 소폭 예산 확대', tabloid: '최고 평점 비결 “7월 안 뜨겁고 1월 안 차가움”' },
  },
  clog_tech_clone_orchid: {
    title: '연구소, 희귀 절벽 난초 야생 복원',
    text: '{heritageGuild} 식물 세밀화가들과 함께 {country} 연구소가 희귀 절벽 난초 수백 촉을 바위에 되심었다.',
    media: { state: '현지 외 식물 복원, 토종 생물다양성 강화', market: '식물원 입장권·생태 투어 완만한 상승', tabloid: '관리원, 정확한 바위 좌표는 사촌에게도 비밀' },
  },
  clog_tech_nano_window: {
    title: '자가세정 유리, 8월 냉방 전력 낮춰',
    text: '{metroHub} 오피스 두 동이 자가세정 태양광 차광 유리를 시범 도입해 {country} 8월 냉방 계량기를 달랬다.',
    media: { state: '스마트 외벽 유리, 간편한 도심 냉방 절감', market: '상업용 유리 개보수 시공사 문의 증가', tabloid: '외벽 청소부 “일 편해져 전망 감상 여유”' },
  },
  clog_wrd_meme_sign: {
    title: '고속도로 전광판 아재개그, 운전자 호평',
    text: '{transitCorridor} 위 전광판이 “과속 마세요, 집에 {foodRitual} 대기 중”이라 띄워 {country} 운전자를 웃겼다.',
    media: { state: '유쾌한 안전 문구, 운전자 기억률 제고', market: '연휴 구간 경미 접촉사고 청구 소폭 감소', tabloid: '독자 “그 작가님, 세금 고지서도 맡겨달라”' },
  },
  clog_wrd_timezone_watch: {
    title: '윤초 탓에 시계탑 정오 종 두 번 울려',
    text: '{civicLandmark} 꼭대기 보정 핀 실수로 정오 종이 두 번 울려 {country} 시민에게 점심 60초가 덤으로 생겼다.',
    media: { state: '기계식 시계 관리반, 정밀 조율 신속 완료', market: '전자 금융 결제 시각은 전면 정상 유지', tabloid: '놀란 비둘기, 한 바퀴 돌고 멋쩍게 착지' },
  },
  clog_wrd_ghost_skate: {
    title: '스케이터들, 한산한 몰을 복고 링크로',
    text: '{youthTrend} 동호인들이 한적한 {country} 대리석 몰 홀을 빌려 주말 롤러 디스코를 열어 주변 상가를 살렸다.',
    media: { state: '창의적 팝업 임대, 한산한 아트리움 활력', market: '롤러스케이트·인근 음료 가판 매출 급증', tabloid: '야간 경비원, 3주 구경 끝에 무릎보호대 구입' },
  },
  clog_wrd_bird_crow: {
    title: '영리한 공원 까마귀, 쓰레기와 땅콩 교환',
    text: '{marketHub} 잔디밭 급식기가 이틀 만에 {country} 공원 까마귀에게 휴지 조각과 땅콩 두 알 교환을 가르쳤다.',
    media: { state: '재치 있는 야생 장치, 투기 방지 관심↑', market: '체험형 과학 전시, 주말 공원 방문 견인', tabloid: '까마귀 한 마리, 표 한 장 열 조각 찢다 수정' },
  },
  clog_wrd_ufo_lantern: {
    title: '빛나는 삼각 비행체, 연날리기 동호회로',
    text: '{mediaTrope} 심야 방송이 원반 속보를 낼 뻔했으나 {country} 연 동호회의 야광 등불 편대 연습으로 밝혀졌다.',
    media: { state: '항공청 “야간 연날리기 사전 신고 준수”', market: 'LED 스턴트 연·발광 줄 온라인 판매 호조', tabloid: '동호회, 정중 사과 뒤 “토요일 8시 구경 오세요”' },
  },
  clog_wrd_aicult_poem: {
    title: '길모퉁이 운세 기계, 다정한 3행시 출력',
    text: '{marketHub} 아치 옆 이색 키오스크가 훈계 대신 {country} 행인에게 휴식을 권하는 3행시를 뽑아준다.',
    media: { state: '유쾌한 디지털 거리 예술, 도심 온기 더해', market: '소액 체험 키오스크 매출 꾸준한 증가', tabloid: '지친 서기, 시 세 장 뽑고 꽃다발 사 귀가' },
  },
  clog_wrd_sleeptax_owl: {
    title: '암흑하늘 갓 씌우자 은하수 돌아와',
    text: '{metroHub} 외곽 가로등에 하향 차광 갓을 씌우자 {country} 아이들이 뒷마당서 선명한 은하수를 가리켰다.',
    media: { state: '차광 가로등, 보행 안전·밤하늘 생태 조화', market: '지향성 저눈부심 LED 기구 순조로운 보급', tabloid: '헷갈리던 야행성 명금류, 정상 취침 복귀' },
  },
  clog_wrd_emoji_plaque: {
    title: '노선도 정숙 칸에 졸린 고양이 아이콘',
    text: '{transitMode} 새 노선도가 정숙 칸에 쉿 하는 고양이 그림을 넣어 {country} 객실 소음을 8데시벨 낮췄다.',
    media: { state: '친근한 교통 안내 표지, 승객 호평 확보', market: '정숙 칸 고양이 에나멜 배지, 매표소 인기', tabloid: '벌금 열 번보다 효과적 “자는 고양이 못 깨워”' },
  },
  clog_wrd_heist_key: {
    title: '사라진 풍경화, 코트 걸이 뒤서 발견',
    text: '{heritageGuild} 잠깐의 소동은 분실된 {country} 소형 풍경화가 학예사 겨울 코트 걸이 뒤서 나오며 끝났다.',
    media: { state: '미술관, 내부 수장고·액자실 목록 재정비', market: '유쾌한 해프닝으로 주말 관람객 소폭↑', tabloid: '얼굴 붉힌 관장, 경비에 일주일 {civicDrink}' },
  },
  clog_wrd_weather_rainbow: {
    title: '쌍무지개에 더비 경기 1분간 중단',
    text: '{sportObsession} 격전 중 여우비가 밝은 쌍무지개를 띄우자 {country} 양 팀 팬이 나란히 카메라를 들었다.',
    media: { state: '주말 더비, 따뜻한 스포츠 정신 속 마무리', market: '중계 다시보기·경기장 굿즈 기분 좋은 상승', tabloid: '주심, “경관 기상 중단” 사유로 1분 추가' },
  },
  clog_wrd_botstrike_roomba: {
    title: '청소 로봇, 버스커 연주 끝날 때까지 선회',
    text: '{civicLandmark} 보도블록서 관객에 둘러싸인 청소 로봇이 {country} 아코디언 연주 끝까지 얌전히 맴돌았다.',
    media: { state: '스마트 청소 로봇 센서, 인파 안전 회피', market: '버스커 팁 모자·광장 카페 좌석 반짝 특수', tabloid: '관객 “신발 피한 건가 왈츠 사랑한 건가”' },
  },
  clog_wrd_moon_cake: {
    title: '달 분화구 페이스트리, 춘추분 대히트',
    text: '{foodRitual} 명장 제빵사들이 달 분화구 무늬 겹빵을 구워내 정오 전 {country} 매장을 완판시켰다.',
    media: { state: '우주 테마 제빵, 전통 빵집에 새 활력', market: '계절 선물 틴케이스, 동네 제과 매출 견인', tabloid: '미식가, 북쪽 바다부터 먹을지 진지한 논쟁' },
  },
  clog_wrd_vintage_tram: {
    title: '복원 목조 노면전차, 순환 노선 매진',
    text: '{transitMode} 애호가들이 환호했다. 복원된 마호가니 전차가 3대 가족을 태우고 {country} 순환선을 달렸다.',
    media: { state: '유산 노면전차 운행, 주말 가족 나들이 풍성', market: '일요 추억 탑승권, 3주 치 조기 매진', tabloid: '차장, 영화 같은 황동 소리로 종이표 펀칭' },
  },
  clog_wrd_bunker_cheese: {
    title: '폐쇄 산악 터널서 금메달 치즈 숙성',
    text: '{heritageGuild} 낙농가가 서늘한 {country} 옛 언덕 터널을 빌려 첫 숙성 치즈로 국제 금메달을 땄다.',
    media: { state: '유휴 지하 공간, 생산적 미식 재활용 성과', market: '수제 숙성 유제품·동굴 시식 예약 만석', tabloid: '유일한 부작용은 북쪽 환기구 체다 향기' },
  },
  clog_dis_other_rainbow: {
    title: '비 오기 전 이웃들 자발적 빗물받이 청소',
    text: '{climateStress} 경보가 뜨자 {country} 이웃들이 낙엽을 치워 저녁 폭우가 상점 안으로 넘치지 않게 지켰다.',
    media: { state: '풀뿌리 골목팀, 지역 폭우 대응력 강화', market: '1층 상가, 값비싼 침수 피해 청구 회피', tabloid: '청소 후 마른 양말 축배와 {foodRitual}' },
  },
  clog_pol_election_dog: {
    title: '투표소 앞 반려견 행렬, 피드 점령',
    text: '{civicLandmark} 투표소 문 앞 얌전한 목줄 강아지들이 {country} 선거일을 꼬리 흔드는 축제로 바꿨다.',
    media: { state: '전국 투표소, 차분하고 질서 있는 참여 지속', market: '반려동물 나비넥타이·아침 테이크아웃 활기', tabloid: '작은 모자 쓴 코기 “가장 침착한 참관견”' },
  },
  clog_pol_lobby_badge: {
    title: '방문자 공개 일지에 의사당 카페 한산',
    text: '{civicDrink} 하루 주문이 뚝 줄었다. {country} 의회가 실시간 복도 방문자 등록 일정을 공개한 첫 주였다.',
    media: { state: '정례 방문자 공개 제도, 계획대로 안착', market: '대관 업무 업계, 공식 신고 절차 신속 적응', tabloid: '바리스타 “이젠 비 피하는 기자만 단골”' },
  },
  clog_pol_surv_lens: {
    title: '개인정보보호관, 만료 거리 영상 삭제',
    text: '{bureaucracyProp} 결재를 마친 {country} 개인정보보호관이 3년 지난 교통 영상 정기 파기를 감독했다.',
    media: { state: '보존 기한 감사, 법정 프라이버시 일정 준수', market: '지자체 서버실, 보관 디스크 용량 확보', tabloid: '시민 “부스스한 아침 빵 심부름 영상 삭제!”' },
  },
  clog_pol_whistle_box: {
    title: '건의함 덕에 놀던 팩스 회선 80개 정리',
    text: '{satireTitle}조차 눈을 깜빡였다. 익명 건의함 하나로 {country} 청사가 먼지 낀 팩스 80회선 요금을 아꼈다.',
    media: { state: '내부 절약 제안, 구형 행정 고정비 절감', market: '소소한 행정 절감액, 시민 서비스 재원 환원', tabloid: '최고령 팩스, 마지막 출력은 벽달력 주문 확인' },
  },
  clog_war_navy_beacon: {
    title: '100년 석조 항로표지, 태양광 LED 개량',
    text: '{energySource} 전지를 장착한 {country} 100년 석조 표지탑이 선명한 태양광 LED로 더 먼 불빛을 비춘다.',
    media: { state: '녹색 개보수, 역사 표지 보존·가시거리 확대', market: '해양급 태양광 광학 장비, 항만 문의 증가', tabloid: '은퇴 등대지기 “밝은데 등유 냄새는 그립네”' },
  },
  clog_tech_gene_vault: {
    title: '종자 도서관, 10만 번째 품종 영구 보존',
    text: '{heritageGuild} 원로들의 박수 속에 {country} 저온 금고가 10만 번째 토종 작물 품종을 안전히 봉인했다.',
    media: { state: '국가 종자 금고, 장기 식량 기반 강화', market: '강인한 토종 유산, 미래 농학 연구 뒷받침', tabloid: '10만 번 품종은 할머니의 보라색 단콩 봉투' },
  },
  clog_wrd_collapse_zine: {
    title: '무표정 독립잡지, 멍때리기 좋은 벤치 순위',
    text: '{mediaTrope}에서 파생된 스테이플러 소책자가 {country} 공원 벤치 30곳의 일조량과 한적함을 진지히 채점했다.',
    media: { state: '재치 있는 동네 독립잡지, 여유로운 유머', market: '독립서점·공원 커피 카트 주말 매출↑', tabloid: '1위 조용한 벤치, 일요 정오에 20명 대기 줄' },
  },
  clog_wrd_cat_station: {
    title: '역장 고양이, 개찰구 위서 달콤한 낮잠',
    text: '{transitMode} 출근객들이 2번 개찰구 위 통통한 얼룩고양이를 깨우지 않으려 {country} 전역서 살금살금 지났다.',
    media: { state: '사랑받는 역 마스코트, 출근길 온기 더해', market: '한정 발바닥 교통카드, 30분 만에 완판', tabloid: '역무원 “급여는 매달 생선 간식 두 캔 고정”' },
  },
};

export default EVENT_SKELETONS_LOGS;
