/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, ko).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 * Opens with a distinctive resource slot at char 0 for unique 40-char prefixes; media <= 50 chars.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: '계절 폭풍에 핵심 물류 거점 비상',
    text: '{chokePoint} 구간 강풍이 {crisisTrigger} 사태를 불러 {country} 측과 {exportPartner} 연결망을 흔들었다. 방호벽 증축인가, 내륙 창고 사전 비축인가.',
    media: { state: '교통본부, 물류 거점 폭풍 방재 태세 가동', market: '방호 콘크리트·내륙 완충 창고 임대료↑', tabloid: '속담 “{folkSaying}”, 관제사도 실내 우비' },
    options: {
      opt_a: { label: '대형 폭풍·침수 방호벽 신속 건설', outcome: '보강 장벽이 연이은 폭풍을 막아냈고 {localLobby} 측도 편히 잠들었다.' },
      opt_b: { label: '핵심 화물을 내륙 창고에 사전 분산', outcome: '매대는 적은 비용으로 채워졌으나 이후 환적 트럭이 쉬지 않고 달렸다.' },
    },
  },
  res_dis_drought_basin: {
    title: '유역 가뭄에 수출·수돗물 동시 압박',
    text: '{geoFeature} 전역 저수위가 몇 달째 내려가며 {country} 용수난이 깊어졌다. 관개 계량 배급제와 태양광 정수·담수 허브 건설이 맞선다.',
    media: { state: '수자원위, 절수 일정·예비 공급안 발표', market: '스마트 계량기·재이용·태양광 담수 주목', tabloid: '가정마다 채소 헹군 물을 화분 전담 배치' },
    options: {
      opt_a: { label: '관개·공업용수 계량 배급제 시행', outcome: '핵심 생태계는 수분을 지켰으나 {localLobby} 측은 빠듯한 할당량에 찡그렸다.' },
      opt_b: { label: '태양광 재이용·담수화 설비 투자', outcome: '수도꼭지와 기술 지표가 함께 살아났고 묵직한 국가 청구서가 뒤따랐다.' },
    },
  },
  res_dis_tsunami_buoy: {
    title: '역내 강진에 공동 수위 경보 발동',
    text: '{exportPartner} 항로 인근 강진이 {country} 측과 {geoFeature} 공유 관측망을 흔들었다. 경보 센서 부표망 연결과 고지대 대피 공원 확충이 맞선다.',
    media: { state: '지진·수문팀, 실시간 경보 자료 공유', market: '경보 부표 센서·대피 공원 예산 확대', tabloid: '훈련 중 앵무새장 든 상인이 언덕 1등' },
    options: {
      opt_a: { label: '공유 수계·유역 센서 경보 부표 연결', outcome: '확보한 몇 분의 조기 경보가 국제 찬사와 과학 자긍심을 안겼다.' },
      opt_b: { label: '산비탈 대피 녹지 공원 대폭 확충', outcome: '맑은 날엔 산책로, 경보 발령 시엔 즉각 대피 단구로 쓰이게 됐다.' },
    },
  },
  res_dis_locust_belt: {
    title: '따뜻한 바람에 메뚜기 떼 계곡 접근',
    text: '{geoFeature} 상공 감시단이 {country} 농지와 {asset} 창고로 향하는 대규모 떼를 포착했다. 항공 생물 방제와 농민 바우처·친환경 덫이 맞선다.',
    media: { state: '작물보호대, 역내 메뚜기 떼 차단 공조', market: '생물 방제·현물 곡물 시세 소폭 출렁', tabloid: '허수아비, 백만 메뚜기 앞 박봉 눈빛' },
    options: {
      opt_a: { label: '표적 항공 생물 방제 출격 실시', outcome: '주요 수확물이 온전히 창고에 들었고 울타리 곤충은 한동안 잠잠했다.' },
      opt_b: { label: '농민 손실 바우처·친환경 덫 보장', outcome: '농가와 토양은 지켰으나 분기 수확량은 소폭 낮아졌다.' },
    },
  },
  res_dis_oilspill_slick: {
    title: '핵심 수송로서 연료 운반선 기름 누출',
    text: '{chokePoint} 인근서 스친 연료 운반선이 기름을 흘려 {country} 수계와 파트너 어장을 위협했다. 엄격한 방제 예치·중단과 신속 재개가 맞선다.',
    media: { state: '방제선, 누출 해역에 오일펜스 긴급 설치', market: '선체 보험·흡착 펜스 업체 주가 상승', tabloid: '{localLobby}·환경봉사단, 드물게 한뜻 초조' },
    options: {
      opt_a: { label: '엄격한 방제 예치금·통항 일시 중단', outcome: '맑은 물과 구조된 새가 국제 존경을 얻었고 선사는 지연료를 냈다.' },
      opt_b: { label: '신속 걷어내기 후 핵심 통로 조기 재개', outcome: '통행료 수입은 거의 안 흔들렸으나 생태학자가 무거운 수질표를 적었다.' },
    },
  },
  res_dis_dam_silt: {
    title: '저수지 퇴적토 누적에 수력 출력 저하',
    text: '{geoFeature} 내부서 수년간 쌓인 상류 토사가 {country} 발전 터빈 효율을 깎았다. 대형 준설·터빈 개량과 모듈형 소수력 보 설치가 맞선다.',
    media: { state: '수력 기술진, 준설·소수력 보 대안 비교', market: '대형 준설·소수력 터빈 업체 입찰 경쟁', tabloid: '준설 모래 너무 고와 배구장 포장 청원' },
    options: {
      opt_a: { label: '저수지 심층 준설·대형 터빈 보수', outcome: '기저 발전 출력이 힘차게 돌아왔으나 바닥 토사에 물고기가 잠시 놀랐다.' },
      opt_b: { label: '모듈형 유입식 지류 보 분산 설치', outcome: '어도도 잘 흐르고 전력도 고루 퍼졌다. 거대 댐 드라마는 덜했다.' },
    },
  },
  res_dis_glacier_melt: {
    title: '만년설 후퇴로 불안정한 빙하호 노출',
    text: '{geoFeature} 고지대 급속 해빙이 {country} 유역 위에 위태로운 빙하호를 만들었다. 사이펀 배수로 즉시 시공과 국제 기후 연구 보호구 지정이 맞선다.',
    media: { state: '고산 수문학자, 계절 빙하호 제방 감시', market: '한랭지 사이펀 관·기상 비콘 발주 증가', tabloid: '측량팀 “정상 바람에 라면 뚜껑 돌 두 개”' },
    options: {
      opt_a: { label: '제어형 사이펀 여수로 배관 설치', outcome: '단정히 설계된 배수로 아래서 하류 계곡 주민들이 안도의 숨을 쉬었다.' },
      opt_b: { label: '국제 공동 기후 연구 보호구 지정', outcome: '정상급 기후 기록과 녹색 위상이 뛰었고 개발업체는 발길을 돌렸다.' },
    },
  },
  res_dis_coral_bleach: {
    title: '고수온 급등에 공유 산호 군락 시험대',
    text: '{exportPartner} 연안 너머 따뜻한 해류가 {country} 공동 수생 보호구를 백화시켰다. 관광선 운항 휴식기와 내열성 산호 묘목장 투자가 맞선다.',
    media: { state: '역내 해양 감시망, 고수온 보호구 경보', market: '관광 선박·수생 바이오 연구소 희비 교차', tabloid: '다이빙 강사, 육상 사진 강습 “물고기도 휴가”' },
    options: {
      opt_a: { label: '상업 관광선 일시 중단해 군락 휴식', outcome: '자연 군락이 서서히 선명한 빛을 되찾았고 {localLobby} 측은 장부를 살폈다.' },
      opt_b: { label: '내열성 산호 묘목 복원 사업 투자', outcome: '더 높은 비용으로 강인한 연구 개체를 심어 관광과 생태를 함께 지켰다.' },
    },
  },
  res_econ_energy_grid: {
    title: '자원 가격 급변에 공장 전기요금 출렁',
    text: '{crisisTrigger} 한복판, 연료 시장 변동성이 {country} 산업용 전기요금을 흔들었다. 다년 고정 공급 계약과 대규모 전력망 배터리 저장이 맞선다.',
    media: { state: '에너지 규제국, 연료 변동 완충책 검토', market: '장기 공급사·대형 배터리 통합주 엇갈려', tabloid: '공장주들, 창밖 날씨보다 연료 선물 확인' },
    options: {
      opt_a: { label: '다년 고정가 장기 공급 계약 체결', outcome: '전기요금이 안정되고 곳간은 늘었으나 탄소 감축 속도는 멈췄다.' },
      opt_b: { label: '전력망급 대형 배터리 저장소 가속', outcome: '청정 급전이 피크를 깔끔히 다듬는 동안 재무부는 허리띠를 졸랐다.' },
    },
  },
  res_econ_infra_corridor: {
    title: '물류 병목에 수출 수송 행렬 지연',
    text: '{chokePoint} 구간 수 킬로미터 트럭 행렬이 {country} 발 {exportPartner} 행 선적을 늦췄다. 대형 트럭 도로 확장과 전용 화물철도 전철화가 맞선다.',
    media: { state: '교통국, 수출 회랑 수송력 확충안 검토', market: '도로 포장·철도 전철화 입찰 기대감↑', tabloid: '대기 기사들, 10분 미식 라면 비법 완성' },
    options: {
      opt_a: { label: '대형 화물차 전용 도로 차선 신속 확장', outcome: '행렬이 빨라지며 산출은 뛰었으나 먼지와 배기가스도 함께 늘었다.' },
      opt_b: { label: '전용 화물 지선 철도 전철화 추진', outcome: '초기 지출은 컸지만 조용한 열차 한 대가 트럭 백 대를 대체했다.' },
    },
  },
  res_econ_port_automation: {
    title: '컨테이너 야적장, 최대 처리량 육박',
    text: '{asset} 주변 갠트리 크레인이 {country} 최대 용량 가까이 가동 중이다. 야간 무인 자동화 크레인 도입과 노조 제2 야간 교대 채용이 맞선다.',
    media: { state: '거점 관리청, 처리량·인력 계획 연구', market: '자동화 크레인 SW·운영사 주가 강세', tabloid: '노장 기사 “로봇은 지친 와이어 소리 못 들어”' },
    options: {
      opt_a: { label: '고속 야간 무인 자동화 크레인 배치', outcome: '하역 신기록이 밤사이 갈아치워졌고 노조 피켓이 정문에 내걸렸다.' },
      opt_b: { label: '노조 제2 야간 교대조 신규 채용·교육', outcome: '속도는 다소 차분했지만 든든한 급여가 인근 지역구에 웃음을 줬다.' },
    },
  },
  res_econ_fund_reserve: {
    title: '국부 자원 기금, 목표 이정표 돌파',
    text: '{asset} 수익으로 불어난 {country} 국부 저축 기금이 기록적 문턱을 넘었다. 해외 분산 지수 투자와 국내 공립학교·연구소 개선이 맞선다.',
    media: { state: '기금 이사회, 안정 수익·균형 포트폴리오', market: '글로벌 운용사, 경기대응 저축 원칙 호평', tabloid: '“{folkSaying}”라지만 학부모는 시원한 교실' },
    options: {
      opt_a: { label: '해외 다각화 글로벌 지수 펀드 투자', outcome: '복리 수익과 신용등급 찬사가 이어졌으나 국내 체감은 조금 멀었다.' },
      opt_b: { label: '운용 수익을 공립학교·연구소에 투입', outcome: '밝은 과학동에 가정이 환호했고 운용역들은 추가 이자를 아쉬워했다.' },
    },
  },
  res_econ_mining_royalty: {
    title: '시추 조사서 심부 핵심 광맥 발견',
    text: '{geoFeature} 지하 시추공이 {country} 내부의 풍부한 핵심 광물 맥을 뚫었다. 신속 채굴권 경매와 현지 정련 공장 건설 의무화가 맞선다.',
    media: { state: '지질국, 심부 광맥 품위·환경 기준 검증', market: '글로벌 광산·배터리 합금 정련사 입찰 대기', tabloid: '시추 발표 몇 시간 만에 인근 모텔비 10%↑' },
    options: {
      opt_a: { label: '신속 채굴 운영권 즉시 공개 경매', outcome: '막대한 계약금이 국고를 빨리 채웠으나 원광 수출을 아쉬워하는 목소리가 컸다.' },
      opt_b: { label: '국내 현지 정련 공장 건설 의무화', outcome: '초기 부담은 컸지만 숙련 합금 일자리가 차근차근 뿌리내렸다.', originTitle: '{geoFeature} 현지 정련 단지' },
    },
  },
  res_econ_harvest_silo: {
    title: '역대급 풍작에 지역 곡물 창고 포화',
    text: '{geoFeature} 지대의 고른 비가 대풍을 안겨 {country} 야적장이 넘쳤다. 즉시 현물 수출 허가와 콜드체인·완충 사일로 확충이 맞선다.',
    media: { state: '농업·통상, 역대급 계절 곡물 흐름 조율', market: '현물 수출 허가·저온 저장 시공사 주목', tabloid: '농부들 환한 미소, 트랙터마다 황금 포대' },
    options: {
      opt_a: { label: '신속한 현물 곡물 수출 선적 허가', outcome: '외화가 곳간으로 쏟아졌고 국내 농산물 가격은 다소 단단하게 유지됐다.' },
      opt_b: { label: '콜드체인·완충 곡물 사일로 증설', outcome: '적정한 창고 투자 덕에 비수기 진열대가 안정되고 알뜰하게 남았다.' },
    },
  },
  res_econ_tourism_cap: {
    title: '성수기 탐방객 폭주에 명승 탐방로 포화',
    text: '{geoFeature} 입소문에 {country} 탐방로가 붐비며 {localLobby} 측과 환경단체가 충돌했다. 일일 생태 허가 상한제와 부티크 터미널 확장이 맞선다.',
    media: { state: '관광국, 취약 명승지 방문객 상한 검토', market: '부티크 숙소·공인 생태 가이드 촉각', tabloid: '정상 2시간 줄 서서 다급한 인증샷 15초' },
    options: {
      opt_a: { label: '일일 생태 허가제 방문객 상한 시행', outcome: '새소리와 국제 명성이 빠르게 돌아왔고 기념품 계산대는 한결 조용해졌다.' },
      opt_b: { label: '확장형 부티크 방문객 터미널 개장', outcome: '매출과 세수는 빠르게 뛰었고 탐방로 미화원들은 두 배 교대에 들어갔다.' },
    },
  },
  res_dip_border_rail_gauge: {
    title: '이웃국, 국경 단일궤 철도 직결 제안',
    text: '{chokePoint} 환적마다 반나절이 걸리자 이웃국들이 {country} 측에 단일궤 직결선을 제안했다. 통합 전철화 공동 출자와 수동 환적장 유지가 맞선다.',
    media: { state: '공동 교통위, 국경 철도 궤간 통일 검토', market: '레일 강재·역내 화물 주선사 주가 강세', tabloid: '승강장 찻집 “직통 열차면 간식 시간은?”' },
    options: {
      opt_a: { label: '단일궤 직결 전철화 노선 공동 출자', outcome: '화물이 곧장 {exportPartner} 방면으로 달렸고 강경파는 관문 빗장을 아쉬워했다.' },
      opt_b: { label: '기존 국경 수동 환적 야적장 유지', outcome: '현지 하역 일자리와 보안은 지켰으나 화주들은 계속 시계를 들여다봤다.' },
    },
  },
  res_dip_maritime_eez: {
    title: '공유 어장에 외부 선단 출몰 논란',
    text: '{exportPartner} 공유 수역의 {country} 어획권 경계선 부근을 원양 어선이 스쳤다. 다자 공동 어획 할당 조약과 합동 순찰·비콘 확충이 맞선다.',
    media: { state: '외교·수산, 역내 어업 규칙 준수 촉구', market: '어획 할당·수상 추적 비콘 관심 확대', tabloid: '선장 “물고긴 국경 안 보는데 사람만 싸워”' },
    options: {
      opt_a: { label: '다자간 공동 어획 할당 조약 서명', outcome: '어족 자원이 깔끔히 회복돼 호평받았으나 강경파는 더 센 태세를 원했다.' },
      opt_b: { label: '합동 순찰선·위치 감시 비콘 확충', outcome: '불법 조업이 빨리 줄어 국내선 박수 쳤고 외교가엔 짧은 서한이 오갔다.' },
    },
  },
  res_dip_canal_toll: {
    title: '저수위로 공유 수송 수로 선단 정체',
    text: '{chokePoint} 갑문 저수위로 {country} 경유 {exportPartner} 행 선단이 밀렸다. 우선 급행 슬롯 경매와 선착순 고정 조약 대기열이 맞선다.',
    media: { state: '수로청, 계절 저수위 맞춰 갑문 시간 조정', market: '급행 슬롯 시세·역내 운임 지표 상승', tabloid: '80번 선장 “선체 전체 페인트칠할 시간”' },
    options: {
      opt_a: { label: '제한된 우선 급행 통항 슬롯 경매', outcome: '국고는 짭짤한 통행료를 거뒀으나 소규모 파트너국들이 싸늘한 서한을 보냈다.' },
      opt_b: { label: '선착순 균일 조약 대기열 원칙 고수', outcome: '외교 신뢰는 티끌 없이 빛났고 예산 서기들은 아쉬운 눈으로 장부를 봤다.' },
    },
  },
  res_tech_ocean_city_deck: {
    title: '모듈형 수상 부유 데크, 시드 투자 제안',
    text: '{era3Dream} 구상에 다가가며 투자단이 {country} 측에 {geoFeature} 수역·파트너 만 시범 데크를 제안했다. 개방형 연구 허브인가, 자유무역 특구인가.',
    media: { state: '공학위, 모듈형 부유 플랫폼 시안 검토', market: '복합 폰툰 제조·특구 펀드 움직임 활발', tabloid: '독자 “파도 치는 화요일엔 국수 안 쏟아지나”' },
    options: {
      opt_a: { label: '개방형 생태·해조류 연구 데크 유치', outcome: '공개 연구 성과와 녹색 찬사가 세계 각지 연구소에서 쏟아졌다.' },
      opt_b: { label: '기민한 자유무역 특구 헌장 부여', outcome: '자본과 거래가 빠르게 몰렸으나 본토 도시들은 조세 경쟁을 경계했다.' },
    },
  },
  res_wrd_cable_shark: {
    title: '해저 광케이블, 닻과 물고기에 긁혀',
    text: '{exportPartner} 방면과 {country} 회선을 잇는 외부 해저 광케이블이 닻과 호기심 많은 물고기에 스쳐 잠시 출렁였다. 이중 장갑 루프냐, 경보 부표냐.',
    media: { state: '통신사, 예비선 신속 전환·장애 최소화', market: '장갑 케이블선·음향 경보 부표 수주 증가', tabloid: '게이머 “금요 대형 패치 틈을 물고기가 물어”' },
    options: {
      opt_a: { label: '중무장 이중 장갑 예비 루프 포설', outcome: '회선이 단단히 버텨내며 {globalNiche} 트래픽 기반이 한층 굳어졌다.' },
      opt_b: { label: '부상식 무선 센서 경보 부표 배치', outcome: '표류 닻이 광섬유를 긁기도 전에 즉각 경보가 울리게 됐다.' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: '봉사단, 건조 회랑 산불 저지선 정비',
    text: '{chokePoint} 너머서 주말 봉사자들이 마른 덤불을 베어 방화선을 닦자 지나던 {country} 화물차가 감사 경적을 울렸다.',
    media: { state: '계절 회랑 잡목 정비, 목표대로 원활 완료', market: '핵심 자원 철도, 가을철 안전 지표 개선', tabloid: '봉사 도시락이 너무 맛있어 옆 군도 지원' },
  },
  rlog_war_arms_depot: {
    title: '회랑 감사 후 신형 기상·물류 레이더 증설',
    text: '{megaproject} 따라 점검단이 날렵한 기상·물류 레이더 마스트를 가동해 {country} 24시간 배차 정밀도를 높였다.',
    media: { state: '전략 수송 회랑, 정례 센서 고도화 완료', market: '경로 감시 강화에 장거리 화물 보험 안도', tabloid: '깜빡이는 빨간 탑, 기사들 단골 카페 표지' },
  },
  rlog_dip_treaty_water: {
    title: '자원 공유 협정, 고성 없이 연례 점검 통과',
    text: '{exportPartner} 특사단과 함께 {country} 서기들이 언성 한 번 안 높이고 오후 한나절 만에 연례 자원 점검을 마쳤다.',
    media: { state: '연례 역내 자원 의정서, 정례 심사 통과', market: '예측 가능한 양자 규칙, 화주 신뢰 유지', tabloid: '회담 뒤 디저트 티타임이 본회의보다 20분↑' },
  },
  rlog_dip_expo_craft: {
    title: '무역 박람회 국가관, 지리·특산물 호평',
    text: '{globalNiche} 역량을 앞세운 {country} 전시관이 광물 코어와 지역 간식, {geoFeature} 축소 모형으로 인파를 모았다.',
    media: { state: '무역 전시회, 국토 지리·특화 품목 조명', market: '해외 바이어, 폐막 후 현장 답사 잇따라', tabloid: '미니 화물열차에 아이와 부모 30분 발 묶여' },
  },
  rlog_tech_bio_algae: {
    title: '바이오 연못, 염수를 친환경 비료로 전환',
    text: '{asset} 옆 초록빛 시험 연못이 강인한 미세조류로 {country} 광물 염수를 깨끗한 농업용 비료로 바꿨다.',
    media: { state: '시범 바이오 연못, 산업 염수 순환 입증', market: '특수 녹색 비료, 농협 꾸준한 매수 확보', tabloid: '거대 말차 라떼 닮아 “음용 금지” 팻말 부착' },
  },
  rlog_tech_solar_micro: {
    title: '오지 조사 캠프, 디젤 대신 태양광 전환',
    text: '{geoFeature} 깊은 곳 {country} 조사 캠프가 시끄러운 디젤 발전기를 조용한 태양광으로 바꿔 귀뚜라미 소리가 돌아왔다.',
    media: { state: '독립 태양광 마이크로그리드, 유류 수송↓', market: '오지 현장, 탄소·고비용 연료 운반 절감', tabloid: '요리사 “해 질 녘 팬 지글 소리도 극적”' },
  },
  rlog_dis_oilspill_drill: {
    title: '방제팀, 불시 오일펜스 훈련 18분 만에 완료',
    text: '{chokePoint} 인근 새벽 불시 훈련에서 {country} 방제팀이 정확히 18분 만에 촘촘한 부유 펜스를 전개했다.',
    media: { state: '신속 방제팀, 불시 대응 감사 말끔 통과', market: '탄탄한 대비 태세로 배상 준비금 안정', tabloid: '주황 부표가 웃는 얼굴 그려 조깅객 착각' },
  },
  rlog_dis_dam_gauge: {
    title: '봄 해빙수, 교과서적 발전 수위 적중',
    text: '{geoFeature}의 순한 봄 눈 녹은 물이 {country} 저수지를 기술진이 겨우내 꿈꾸던 교과서 수위에 정확히 채웠다.',
    media: { state: '균형 잡힌 봄 유입량, 수력 발전 든든', market: '청정 수력 호조, 여름 도매 요금 완충', tabloid: '계기판 바늘이 너무 얌전해 풀칠 여부 확인' },
  },
  rlog_wrd_cable_ping: {
    title: '중계기 재부팅 후 응답 지연 14ms 단축',
    text: '{globalNiche} 서버들이 {exportPartner} 방향 중계기 재부팅 직후 14밀리초 핑 단축을 기록해 {country} 업계가 환호했다.',
    media: { state: '정례 간선 정비로 데이터 응답 속도 개선', market: '클라우드 협업·청산 피드 소폭 가속', tabloid: '이스포츠 팀 “배고픈 상어 핑계 소멸”' },
  },
  rlog_dis_locust_watch: {
    title: '정찰기 “밤새 풍향 바뀌어 농지 피해 없어”',
    text: '{geoFeature} 능선 상공 정찰기가 밤사이 바뀐 바람으로 메뚜기 떼가 {country} 농장을 비켜 갔음을 확인했다.',
    media: { state: '역내 병해충 감시망, 주산지 무사 확인', market: '안정 수확 전망에 인근 곡물 선물 진정', tabloid: '“{folkSaying}”, 이번엔 농부들 편' },
  },
  rlog_dis_coral_spawn: {
    title: '야간 잠수팀, 분홍빛 산호 동시 산란 포착',
    text: '{exportPartner} 공동 보호구서 {country} 야간 잠수팀이 눈송이 같은 분홍 산호 동시 산란 영상을 전송했다.',
    media: { state: '공동 수생 감시단, 건강한 자연 번식 기록', market: '자연 다큐 판권, 방송사 문의 잇따라', tabloid: '잠수부들, 마스크 속 함박웃음에 방울 화음' },
  },
  rlog_dip_canal_pilot: {
    title: '갑문 도선팀, 30일 연속 무정체·무사고',
    text: '{chokePoint} 베테랑 도선팀이 {country} 및 경유 선박을 30일간 대기 0건, 긁힌 페인트 0건으로 이끌었다.',
    media: { state: '정밀 일정 관리로 핵심 회랑 효율 향상', market: '안정적 통행료, 분기 운영 수지 보강', tabloid: '포상은 우승 깃발 하나와 버터쿠키 큰 상자' },
  },
  rlog_tech_ocean_buoy: {
    title: '조류·파력 발전 시험 바지선 공개 행사',
    text: '{era3Dream} 예고편처럼 날렵한 조류·파력 시험 바지선이 {country} 학생들에게 갑판을 열어 빛나는 터빈을 보여줬다.',
    media: { state: '수상 에너지 시험 바지선, 주말 학생 호응', market: '소형 수류 R&D, 대학 공동 연구 성사', tabloid: '4학년생 “손전등 충전용 욕조형은 없나요?”' },
  },
  rlog_dis_typhoon_kite: {
    title: '강풍에 셔틀 반나절 멈춰도 진열대는 가득',
    text: '{crisisTrigger} 앞두고 강풍이 {chokePoint} 셔틀을 반나절 세웠으나 {country} 식료품점은 이미 재고를 채워 뒀다.',
    media: { state: '조기 재고 완충으로 스콜 중 생필품 안정', market: '사전 콜드체인 배치, 농산물 급등 억제', tabloid: '사재기 손님, 평소보다 꽉 찬 매대에 양파 2개' },
  },
  rlog_dis_drought_cistern: {
    title: '빗물 탱크 환급제로 옥상 저수조 가득',
    text: '{localLobby} 측과 지자체가 도운 빗물 탱크 환급제 덕에 소나기 한 번으로 {country} 가정 수천 곳이 물을 채웠다.',
    media: { state: '가정 빗물 탱크 지원, 꾸준한 절수 성과', market: '가정용 빗물통·간이 여과 밸브 판매 호조', tabloid: '베란다 토마토, 공짜 빗물 먹고 기세 두 배' },
  },
  rlog_dis_tsunami_siren: {
    title: '연례 경보 사이렌 훈련, 3분 만에 집결',
    text: '{geoFeature} 전역에 울린 연례 경보 훈련에서 {country} 주민들이 정확히 3분 만에 차분히 고지대에 모였다.',
    media: { state: '정례 지역 대피 훈련, 신속 대응 입증', market: '견실한 대비 지표, 안정적 도시 평가 견인', tabloid: '해제 경보 직후 집결 언덕은 즉석 티타임' },
  },
  rlog_dis_glacier_sensor: {
    title: '고산 자동 빙하 센서, 겨울 강풍 완주',
    text: '{megaproject} 상부의 무인 고산 센서가 겨울 강풍을 견디고 {country} 연구소에 완벽한 반사율 데이터를 보냈다.',
    media: { state: '고산 자동 계측기, 수자원 예보 정밀화', market: '내한 원격 계측 장비, 현장 신뢰성 입증', tabloid: '연구실 채팅방, 작은 상자에 박수 아이콘 40개' },
  },
  rlog_dip_maritime_chart: {
    title: '공동 측량단, 최신 안전 항해 수심도 발간',
    text: '{exportPartner} 수로 측량팀과 함께 {country} 조사선이 수심 측정을 마치고 선장들에게 새 해도집을 전했다.',
    media: { state: '공동 수로 해도로 역내 안전 통항 지원', market: '정밀 수심 정보, 수송 사고 위험 완화', tabloid: '50년 전 분실 닻까지 표시해 역사 팬 환호' },
  },
  rlog_econ_mining_assay: {
    title: '암석 코어 시료 자료 경매, 깜짝 흑자',
    text: '{asset} 보관소의 정리된 역사 암석 코어 분석 자료 경매가 {country} 국고에 기분 좋은 예상 밖 잉여금을 안겼다.',
    media: { state: '체계적 지질 아카이브, 공공 가치 창출', market: '탐사 업계, 중복 시추 절감 위해 적극 응찰', tabloid: '낙찰 순간 백발 기록관, 록스타처럼 함박웃음' },
  },
  rlog_econ_tourism_guide: {
    title: '여행 잡지, 숨은 돌길 탐방로 추천 선정',
    text: '{geoFeature} 사이 구불거리는 한적한 돌길이 가을 추천 여행지에 올라 {country} 찻집들이 과일 재고를 늘렸다.',
    media: { state: '저영향 경관 탐방로, 국제 여행 매체 주목', market: '마을 민박·지역 가이드 예약 활기 회복', tabloid: '주민 “유명해진 숨은 명소도 아직 숨은 건가”' },
  },
};

export default EVENT_SKELETONS_RES;
