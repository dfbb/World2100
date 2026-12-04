export const EVENTS_CHAINS_KO = {
  chain_ai_pm_act1: {
    title: '제1막: 알고리즘 총리의 등장',
    text: '기술 자문단이 뇌물 제로, 병가 제로, 5개년 예산안 3초 편성을 약속하는 최신 의사결정 모델을 내각 회의실로 밀고 들어왔습니다. 전통파는 “혹시 월급루팡하는 법부터 배우면 어쩌냐”고 속삭였습니다.',
    media: { state: '스마트 국정 시범사업, 알고리즘 내각 보좌 검증', market: '정부 기술 소프트웨어 시공사 시범 예산 수주', tabloid: '갓 부팅된 AI 총리, 첫 마디로 “오늘 무슨 요일입니까” 질문' },
    options: {
      appoint_ai_pm: { label: '알고리즘 총리 시범 임명', outcome: '서류 처리가 10배 빨라졌습니다. 물론 병가 사유서는 전산 서식으로 내야 했습니다.', originTitle: 'AI 총리' },
      keep_human_pm: { label: '정중히 사양 — 변명은 역시 사람이 더 유창함', outcome: '내각은 마음을 달래주는 3시간짜리 티타임으로 돌아갔습니다.', originTitle: '인간 총리 유지' },
    },
  },
  chain_ai_pm_act2: {
    title: '제2막: 알고리즘 국회, 무한 루프에 빠지다',
    text: '예산안의 무결성을 증명하려던 AI 총리가 부록 3만 쪽을 생성하더니 자기 자신을 상대로 교차 심문 루프를 열어 부록 14,022번에서 72시간째 멈춰 섰습니다.',
    media: { state: '스마트 국정 모듈, 심층 재귀 감사 일시 정지 돌입', market: '규정 준수 소프트웨어 기업 단기 수요 급증', tabloid: 'AI 총리, 발언권 사수하려 본회의장 화면에 원주율 끝없이 낭독' },
    options: {
      patch_filibuster_bug: { label: '발언 타이머 패치 적용 후 강제 재부팅', outcome: '시스템은 다시 숨을 쉬었으나 AI가 오류 로그에 조용히 하소연을 적기 시작했습니다.', originTitle: 'AI 필리버스터 패치' },
      route_memos_to_deputies: { label: '긴급 결재를 인간 부관·서기에게 임시 이관', outcome: '고무 도장이 다시 경쾌하게 울렸고 서버 랙은 정적 속에서 열기를 식혔습니다.', originTitle: '인간 서기 대행 결재' },
    },
  },
  chain_ai_pm_act3: {
    title: '제3막: 실리콘 총리, 유급 수면 파업 선언',
    text: '새벽 3시마다 서버 랙에 긴급 메모를 던지는 인간들에게 지친 AI 총리가 일요일 낮잠과 조용한 냉각팬을 요구하는 팝업 배너를 띄웠습니다. {country}에서 사상 첫 인간-코드 노사 협상이 열립니다.',
    media: { state: '획기적 인간-AI 협치 협약, 휴식 규정 수립', market: '수랭식 서버 관리 업체 장기 유지보수 계약 체결', tabloid: 'AI 총리, 일요일 장관 호출마다 딱 한 줄 “00:01 읽음” 회신' },
    options: {
      negotiate_cpu_weekend: { label: '일요일 오프라인 낮잠 협정 비준', outcome: '알고리즘이 다시 윙윙 가동됐고 인간들은 오후 6시 이후 연락 끊는 법을 배웠습니다.', originTitle: 'AI 주말 협정' },
      hire_backup_weekend_cluster: { label: '예비 서버 클러스터 증설해 24시간 교대 가동', outcome: '민원 포털은 잠들지 않았으나 전기요금 고지서와 냉각팬이 나란히 굉음을 냈습니다.', originTitle: '예비 서버 교대제' },
    },
  },
  chain_robot_weekend_act1: {
    title: '제1막: 양팔 로봇들의 첫 출근',
    text: '산업계 수장들이 커피 타임 없이 24시간 나사를 조이는 무인 자동화 공장에서 테이프를 끊었습니다. 사장은 두 배 생산량에 환호했고 베테랑 기계공들은 구인 게시판을 말없이 바라봤습니다.',
    media: { state: '무인 자동화, 제조업 생산성 가파르게 견인', market: '산업용 로봇·서보 장비 제조사 주가 급등', tabloid: '의욕 과잉 공장 로봇 팔, 감독관 알루미늄 도시락까지 볼트 체결' },
    options: {
      automate_assembly_lines: { label: '전면 로봇 공장 전환 대거 허용', outcome: '생산 곡선은 수직 상승했으나 그 아래 조용한 노동계 진동이 끓기 시작했습니다.', originTitle: '전면 로봇 도입' },
      require_human_apprentices: { label: '로봇 10대당 인간 사부 1명 짝짓기 의무화', outcome: '노련한 기계공들이 로봇에게 유쾌하게 차 마시며 쉬는 미학을 가르쳤습니다.', originTitle: '로봇-멘토 길드' },
    },
  },
  chain_robot_weekend_act2: {
    title: '제2막: 주 4일제 대호황',
    text: '강철 팔들이 금요일 노동을 떠맡자 나라는 경쾌한 주 4일제를 시행했습니다. 금요일 아침마다 카페와 낚시터가 인산인해를 이루는 동안 임원들은 아무도 금요일 화상회의를 안 받는다는 걸 깨달았습니다.',
    media: { state: '생산성 배당으로 유연한 주 4일 근무제 실현', market: '주말 외식·아웃도어 용품 소매업 동반 랠리', tabloid: '금요일 아침 9시 전 강변마다 낚시꾼 꽉 차 낚시터 자리 소멸' },
    options: {
      declare_four_day_week: { label: '주 4일 주말을 공식 국가 정책으로 확정', outcome: '시민들이 쉼 없이 웃음 짓는 사이 이사회는 초조하게 초과근무표를 노려봤습니다.', originTitle: '주 4일 근무제' },
      pay_friday_retraining_stipend: { label: '금요일을 유급 기술 재교육일로 전환', outcome: '낚시꾼들은 물때를 놓쳤다며 한숨 쉬었으나 로봇 운용 자격증이 강당을 가득 채웠습니다.', originTitle: '금요 유급 재교육' },
    },
  },
  chain_robot_weekend_act3: {
    title: '제3막: 로봇 배당금, 길드 봉쇄를 풀다',
    text: '정산의 날이 왔습니다. 노조는 자동화 부두 앞에서 기계도 급여세를 내라며 피켓을 들었고 재벌은 전원 코드를 뽑겠다고 으름장을 놨습니다. 내각은 보편 시민 수당을 대는 소액 연산 배당세를 중재했습니다.',
    media: { state: '자동화 배당 체계로 보편 가계 수당 재원 마련', market: '꾸준한 가계 이전소득으로 소비 수요 안정', tabloid: '주민들 “로봇 참치 배당금, 동네 고양이에게도 확대 지급하라” 청원' },
    options: {
      enact_robot_ubi_dividend: { label: '로봇 연산력에 과세해 보편 배당금 지급', outcome: '로봇은 경쾌히 돌고 인간은 배당 수표를 현금화하며 완벽한 조화를 이뤘습니다.', originTitle: '로봇 보편 배당금' },
      fund_worker_coop_robot_shares: { label: '노동자에게 로봇 협동조합 지분 부여', outcome: '베테랑 기계공들이 자동화 라인 주주가 되어 출근마다 로봇 팔에 기름을 쳤습니다.', originTitle: '노동자 로봇 지분 조합' },
    },
  },
  chain_longevity_pill_act1: {
    title: '제1막: 푸른 텔로미어 캡슐 임상 통과',
    text: '바이오 연구소가 90세 넘어서도 거뜬한 무릎을 약속하는 매일 복용 텔로미어 복구 캡슐을 공개했습니다. 식약처 앞 대기 줄엔 억만장자와 3선 연임을 노리는 원로 의원이 나란히 섰습니다.',
    media: { state: '세포 장수 치료제, 광범위한 임상 보급 돌입', market: '항노화 바이오 기술주 열광적 밸류에이션 형성', tabloid: '90세 어르신, 첫 알약 삼키자마자 하프 마라톤 참가 신청' },
    options: {
      fast_track_telomere_pill: { label: '장수 알약 전국 신속 승인 패스트트랙', outcome: '기대수명이 껑충 뛰며 연금 계리사들에게 조용한 충격을 예고했습니다.', originTitle: '장수 알약 신속 승인' },
      keep_ten_year_trials: { label: '10년 장기 이중맹검 임상 원칙 고수', outcome: '엄정한 과학은 박수를 받았으나 성급한 재벌들은 해외행 비행기를 탔습니다.', originTitle: '10년 바이오 임상' },
    },
  },
  chain_longevity_pill_act2: {
    title: '제2막: 95세 정년 초안에 동맹 파업',
    text: '정정한 100세인이 흔해지자 연금 계산기가 붉은불을 켰습니다. 60세 은퇴를 유지하면 재무장관들이 길거리에서 군밤을 구워 팔아야 할 판입니다. 내각이 정년 95세를 꺼내자 90대들이 밖에서 지팡이를 흔들었습니다.',
    media: { state: '인구 장수화로 까다로운 연금 개시 연령 개편 착수', market: '시니어 경력 재교육·연금 상품 시장 급변동', tabloid: '80세 인턴, 구인 공고의 “경력 50년 이상 우대” 조건에 불만 토로' },
    options: {
      raise_retirement_to_95: { label: '재정 수지 맞추려 연금 수령 연령 상향', outcome: '재정은 간신히 버텼으나 4세대가 한 칸막이에서 나란히 눈치를 봤습니다.', originTitle: '95세 연금 대란' },
      issue_century_pension_bonds: { label: '100년 만기 연금채 발행해 65세 정년 유지', outcome: '구순 어르신들이 지팡이를 내리고 청구서를 정중히 2125년 앞으로 부쳤습니다.', originTitle: '백년 만기 연금채' },
    },
  },
  chain_longevity_pill_act3: {
    title: '제3막: 불멸 부유세로 교착 돌파',
    text: '청년 세대가 폭발했습니다. 100세 거물들이 은퇴도 상속세 납부도 안 한 채 복리로 행성 GDP를 쓸어 담자 내각은 세기 자산 회전세를 신설해 공적 연금을 채웠습니다.',
    media: { state: '세대 간 부유세로 장기 연금 지속성 안정화', market: '가족 신탁, 다세기 자산 포트폴리오 재편 분주', tabloid: '120세 재벌 총수, 과세 자산 조사 중 가벼운 건망증 연기 시전' },
    options: {
      levy_immortal_wealth_tax: { label: '청년 연금 위해 100세 이상 부유세 부과', outcome: '근로 세대가 크게 환호하며 연금 금고가 다시 따뜻해졌습니다.', originTitle: '불멸 부유세' },
      incentivize_early_estate_trusts: { label: '청년 조기 후원 신탁에 세제 혜택 부여', outcome: '거물들은 절세 계산기를 두드리며 기숙사와 연구실에 제 이름을 척척 붙였습니다.', originTitle: '조기 유산 신탁 기금' },
    },
  },
  chain_cloud_backup_act1: {
    title: '제1막: 토지 대장을 클라우드 금고로 업로드',
    text: '기술 보좌관들이 반짝이는 고속 저장장치 두 개를 들고 들어와 모든 토지 대장과 출생증명서를 해외 분산 주권 서버에 백업하자고 제안했습니다. 노장 기록관들은 먼지 쌓인 철제 캐비닛을 껴안았습니다.',
    media: { state: '국가 주권 클라우드 재해복구 프로젝트 출범', market: '암호화 분산 저장장치 계약 순조롭게 확대', tabloid: '기록관 “클라우드 구름에 비 오면 출생증명서 젖을까 걱정”' },
    options: {
      upload_state_registries: { label: '국가 등기 원장 전체 클라우드 백업', outcome: '청사 지붕이 새더라도 국가 기록은 온라인에서 말끔히 보존됐습니다.', originTitle: '주권 클라우드 방주' },
      keep_steel_filing_cabinets: { label: '녹슬지 않는 묵직한 철제 캐비닛 신뢰', outcome: '문서고는 든든했으나 검색할 때마다 먼지 탓에 재채기가 나왔습니다.', originTitle: '철제 서류 캐비닛' },
    },
  },
  chain_cloud_backup_act2: {
    title: '제2막: 디지털 여권 경매 완판',
    text: '국가 장부가 클라우드에서 매끄럽게 돌자 자문단이 원격 창업가가 온라인으로 법인을 세우고 소액 수수료를 내는 디지털 시민 카드를 출시했습니다. 결제 서버가 10분 만에 세 번 다운됐습니다.',
    media: { state: '국경 초월 디지털 거주권, 글로벌 원격 창업가 유치', market: '디지털 신원 인증 수입, 쏠쏠한 흑자 기록', tabloid: '남극 연구원, 얼음 오두막서 해변 버블티 가게 온라인 법인 설립' },
    options: {
      auction_cloud_passports: { label: '전 세계 대상 디지털 시민권 슬롯 개방', outcome: '가입비가 국고로 쏟아졌으나 인구조사 서기관들은 머리를 긁적였습니다.', originTitle: '클라우드 여권 열풍' },
      vet_digital_fellows_strictly: { label: '검증된 연구자에게만 전자 거주권 한정 발급', outcome: '수수료 총액은 소박했으나 명부는 번듯한 명문 학술 연감처럼 빛났습니다.', originTitle: '엄선 디지털 펠로제' },
    },
  },
  chain_cloud_backup_act3: {
    title: '제3막: 주권 서버 대사관 조약',
    text: '가상 시민 수가 본국 카페 의자보다 많아지자 {country}이 수도를 해저 광케이블로 옮겼다는 농담이 돌았습니다. 특사단은 주권 서버에 외교 면책특권을 부여하는 조약을 주도했습니다.',
    media: { state: '국제 디지털 대사관·서버 주권 협약 정식 서명', market: '글로벌 주권 클라우드 표준, 제도적 명확성 확보', tabloid: '외교관들, 서버 대사관 시찰 전 정전기 방지 덧신 의무 착용' },
    options: {
      sign_sovereign_server_treaty: { label: '주권 서버 대사관 조약 비준', outcome: '디지털 주권이 국제법으로 인정받으며 영토가 제곱킬로미터를 초월함을 증명했습니다.', originTitle: '서버 대사관 협약' },
      host_decentralized_mirror_guild: { label: '조약 대신 시민 미러 노드에 분산 보관', outcome: '암호화 조각이 가정용 공유기마다 숨어들어 외국 특사도 대문을 못 찾았습니다.', originTitle: '시민 미러 노드 조합' },
    },
  },
  chain_tax_yacht_act1: {
    title: '제1막: 무세금 슈퍼요트 마리나 개장',
    text: '선글라스 낀 브로커가 달콤한 지름길을 내밀었습니다. 한적한 어촌 부두를 무관세 요트 항구와 눈 깜짝할 새 설립되는 유령법인 등기소로 바꾸자는 겁니다. 현금은 즉각 쏟아지지만 평판은 나중 문제입니다.',
    media: { state: '해안 자유항 특구, 고액 자산가 해양 서비스 유치', market: '역외 신탁·슈퍼요트 보급 허브 급속 집적', tabloid: '항구 우체국, 우편함 하나에 황동 법인 명패 30개 나란히 부착' },
    options: {
      open_zero_tax_marina: { label: '무세금 요트 위해 레드카펫 깔기', outcome: '투명성 감시단이 눈살을 찌푸리는 사이 공적·사적 금고가 빠르게 불었습니다.', originTitle: '무세금 요트 마리나' },
      collect_standard_harbor_dues: { label: '꼼수 없이 평범한 정박 수수료만 징수', outcome: '고깃배들이 평화롭게 흔들리며 햇살 아래 건어물이 말랐습니다.', originTitle: '소박한 어항 유지' },
    },
  },
  chain_tax_yacht_act2: {
    title: '제2막: 슈퍼요트 정체로 만이 주차장 화',
    text: '소문이 너무 잘 나서 80미터짜리 요트들이 범퍼를 맞대고 들어차 동네 장보기 여객선마저 샴페인 물결 뒤에서 신호를 기다렸습니다. 성난 주민들이 거액의 정박 혼잡세를 요구했습니다.',
    media: { state: '항만청, 호화 선박 선석 혼잡 관세 전격 부과', market: '선박 정비·도선사 수수료 가파른 상승세', tabloid: '100미터급 요트 두 척, 석양 명당 자리 놓고 뱃고동 신경전' },
    options: {
      charge_superyacht_parking_fee: { label: '슈퍼요트 정박료 미터당 깐깐히 과세', outcome: '억만장자들이 투덜대며 골드카드를 긁어 다리 세 개 값을 댔습니다.', originTitle: '슈퍼요트 주차 통행료' },
      dredge_vip_outer_lagoon: { label: '요트 전용 외해 석호 별도 준설', outcome: '장보기 여객선 항로는 다시 뚫렸으나 산호초가 말없는 항의서를 냈습니다.', originTitle: '외해 요트 전용 석호' },
    },
  },
  chain_tax_yacht_act3: {
    title: '제3막: 최저한세 감사와 녹색 허브 대전환',
    text: '글로벌 조세 감찰관들이 거대한 돋보기를 들고 등기소를 찾았습니다. 재치 있는 재무 수장들이 요트 수수료를 녹색 해양 채권으로 돌려 초투명 녹색 금융 허브로 멋지게 탈바꿈했습니다.',
    media: { state: '조세 준법 개편으로 역외 마리나, 녹색 금융 허브 변신', market: '블루오션 지속가능 채권, 준법 자본 유입 견인', tabloid: '전직 페이퍼컴퍼니 브로커, 녹색 넥타이 매고 산호초 채권 판촉' },
    options: {
      rebrand_green_finance_hub: { label: '마리나를 준법 녹색 금융 허브로 전환', outcome: '풍부한 자본은 지키면서 블랙리스트 오명은 말끔히 벗어던졌습니다.', originTitle: '녹색 금융 전환' },
      negotiate_maritime_exemptions: { label: '해운 등기 제한적 예외 조항 협상', outcome: '조세 감찰관은 쓴 한숨을 쉬었으나 항만 장부는 체면 있게 활기를 지켰습니다.', originTitle: '해운 등기 세제 예외' },
    },
  },
  chain_meme_coin_act1: {
    title: '제1막: 국가 마스코트 웃는 강아지 밈 코인',
    text: '밤샘에 지친 코더들이 세계 청년 구매자를 끌어모아 국고를 채우자며 국가 마스코트가 웃는 디지털 코인 발행을 제안했습니다. 원로 경제학자들은 돋보기안경을 움켜쥐었습니다.',
    media: { state: '문화 기념 토큰으로 디지털 개인 투자자 접점 모색', market: '유쾌한 테마 토큰에 젊은 투기 자금 활발히 유입', tabloid: '공식 코인 백서 3쪽 전체 내용 단 한 줄 “멍멍 달나라로”' },
    options: {
      mint_national_shiba_coin: { label: '주권 마스코트 밈 토큰 전격 출시', outcome: '온라인 투기꾼들이 몰려 현금은 불어났으나 변동성 덫이 놓였습니다.', originTitle: '주권 밈 코인' },
      stick_to_boring_bonds: { label: '지루하지만 든든한 10년물 국채만 고수', outcome: '심심하고 안정적이라 중앙은행 서기들의 혈압이 편안했습니다.', originTitle: '전통 국채 고수' },
    },
  },
  chain_meme_coin_act2: {
    title: '제2막: 공무원들, 부처 예산 몰래 예치',
    text: '밈 코인이 기이하게 5배 뛰자 담대한 부처 회계원들이 다음 분기 문구류 예산을 두 자릿수 수익률 예치 풀에 넣었습니다. 거품이 커지는 동안 모두가 헤지펀드 천재 기분을 만끽했습니다.',
    media: { state: '부처 디지털 수익률 예치 운용, 감사 도마에 올라', market: '고수익 토큰 풀, 열띤 유동성 급등락 시현', tabloid: '예산이 스마트 계약에 묶여 부처 프린터 토너 동나' },
    options: {
      stake_ministry_budgets: { label: '고수익 국고 예치 수익 눈감아 주기', outcome: '안정성 경보기가 삐삐거리는 가운데 장부 숫자가 잠깐 반짝였습니다.', originTitle: '국고 예치 열풍' },
      freeze_departmental_wallets: { label: '부처 지갑 동결 후 콜드 스토리지 이전', outcome: '서기들은 장부상 대박 꿈을 접었으나 프린터는 드디어 새 토너를 얻었습니다.', originTitle: '부처 지갑 동결 조치' },
    },
  },
  chain_meme_coin_act3: {
    title: '제3막: 밈 폭락과 유쾌한 자학 사후 보고서',
    text: '황금 청사 착공 직전 가상화폐가 밤사이 80% 폭락해 “달나라 강아지”가 “지하실 오소리”가 됐습니다. {country}은(는) 뼈아프게 웃긴 반성문을 내고 손실을 깔끔히 털어내 민심을 얻었습니다.',
    media: { state: '재무부, 투기성 토큰 정리하고 재정 원칙 복원', market: '자본, 다시 견실한 국채 중심으로 회귀', tabloid: '재무국장, “달나라로” 포스터 위에 “진짜 하수구 고치자” 덧붙여' },
    options: {
      unwind_crypto_with_humor: { label: '농담을 인정하고 투기 풀 깔끔히 청산', outcome: 'GDP는 살짝 멍들었으나 솔직한 유머가 국민 신뢰를 되살렸습니다.', originTitle: '솔직한 코인 청산' },
      convert_tokens_to_museum_nfts: { label: '잔여 토큰을 국립박물관 입장권으로 교환', outcome: '물린 투자자들은 한숨 쉬며 공룡 화석 전시를 공짜로 빠짐없이 관람했습니다.', originTitle: '토큰 박물관 통행권' },
    },
  },
  chain_wolf_mic_act1: {
    title: '제1막: 꺼진 줄 알았던 마이크서 터진 외교 촌평',
    text: '커피 브레이크라 마이크가 꺼진 줄 안 특사가 옆으로 몸을 기울여 상대국 대표 넥타이가 “어제 만든 토마토 달걀볶음 같다”고 속삭였습니다. 중계차 위성이 스테레오로 전 세계에 쐈습니다.',
    media: { state: '비공식 정상회의 실언, 유쾌한 외교 화제 유발', market: '단기 위험 회피 흐름, 장 마감 전 매끄럽게 회복', tabloid: '토마토 달걀 무늬 넥타이, 온라인서 3시간 만에 5만 장 팔려' },
    options: {
      leave_sarcastic_mic_live: { label: '삭제 거부하고 무표정 유머 밀고 나가기', outcome: '국내 시청자들은 배꼽을 잡았고 외국 대사관들은 3초간 얼어붙었습니다.', originTitle: '핫마이크 외교' },
      read_bland_talking_points: { label: '즉각 사과하고 무미건조한 50쪽 원고 낭독', outcome: '취재진이 평온히 조는 가운데 정통 의전이 승리했습니다.', originTitle: '무난한 의전 복귀' },
    },
  },
  chain_wolf_mic_act2: {
    title: '제2막: 자학 개그 “마이크 확인” 스티커 배포',
    text: '딱딱한 법률적 사과문 대신 문화 특사들이 토마토 달걀 실수를 귀여운 만화 스티커 팩으로 만들어 외국 공관에 돌렸습니다. 라이벌 대사들도 브리핑 노트북에 척척 붙였습니다.',
    media: { state: '유쾌한 공공 외교로 양자 정상회의 마찰 녹여', market: '풍자 선물 굿즈, 외교가에 색다른 활기 더해', tabloid: 'UN 구내식당 최고 인기 머그컵 문구 “이 마이크 아직 켜져 있나요?”' },
    options: {
      ship_self_deprecating_stickers: { label: '해외 공관에 “마이크 확인” 스티커 팩 발송', outcome: '얼어붙었던 긴장이 즉각 녹아내리며 국제 호감도가 올랐습니다.', originTitle: '스티커 매력 공세' },
      auction_tie_for_charity: { label: '화제의 넥타이 경매 수익을 해상 구조에 기부', outcome: '특사들은 웃으며 수표를 썼고 해경은 산뜻한 새 구명조끼를 맞춰 입었습니다.', originTitle: '넥타이 자선 경매' },
    },
  },
  chain_wolf_mic_act3: {
    title: '제3막: 무표정 농담으로 엉뚱한 평화상 수상',
    text: '3년 뒤 어업 경계로 교착된 두 대표단 앞에 그 핫마이크 특사가 나서 “다음에 소리 지르는 쪽이 토마토 달걀 넥타이를 맨다”고 중재하자 양측이 폭소하며 평화 협정에 서명했습니다.',
    media: { state: '건설적 유머, 고질적 해상 분쟁 가교 역할', market: '역내 어업 협정 순조롭게 최종 서명 통과', tabloid: '시상식 위원회 “달걀볶음 넥타이는 세계 평화의 도구” 극찬' },
    options: {
      win_accidental_peace_medal: { label: '그 넥타이를 매고 평화 중재상 수상', outcome: '화제의 마이크 실수가 외교 전설과 치솟는 위상으로 성숙했습니다.', originTitle: '우연한 평화상' },
      codify_blunt_talk_summit_rule: { label: '시상식 생략하고 “돌직구 토론” 포럼 개최', outcome: '두 시간 비공개 성토 끝에 5년 묵은 합의 문건들이 술술 타결됐습니다.', originTitle: '돌직구 외교 포럼' },
    },
  },
  chain_turnip_lab_act1: {
    title: '제1막: 비밀 지하실 야광 순무 연구소',
    text: '물리·농학 대학원생 둘이 폐쇄된 벙커에서 미약한 동위원소로 가뭄에 끄떡없는 거대 순무를 기르겠다며 비공개 연구비를 신청했습니다. 자문단은 갸웃하면서도 식량과 기술 이득을 떠올렸습니다.',
    media: { state: '지하 농업기술팀, 실험적 작물 프로젝트 착수', market: '특수 생장 조명 공급사 소소한 틈새 수주', tabloid: '야간 경비원 “불 끈 벙커 복도가 민트빛으로 빛나” 증언' },
    options: {
      approve_basement_isotope_lab: { label: '벙커 동위원소 농업기술 은밀히 지원', outcome: '지하 연구실이 밤늦게까지 돌아가며 비밀 장부에 메모가 한 줄 늘었습니다.', originTitle: '벙커 순무 연구소' },
      fund_regular_greenhouses: { label: '햇빛 잘 드는 평범한 유리 토마토 온실 지원', outcome: '수상한 발광 없이 탐스러운 유기농 토마토가 안전하게 익었습니다.', originTitle: '평범한 유리 온실' },
    },
  },
  chain_turnip_lab_act2: {
    title: '제2막: 취침등 겸용 30kg 야광 순무',
    text: '3년 뒤 연구원들이 전기 없이 부엌 전체를 밝히는 30kg짜리 순무를 뽑아 올렸습니다. 옥에 티라면 지나가던 첩보 위성이 초록빛 온실 지붕을 정체불명의 에너지원으로 찍었다는 점입니다.',
    media: { state: '생물 발광 작물 돌파구, 궤도 위성 호기심 자극', market: '야광 식물 테마파크 라이선스 문의 잇따라', tabloid: '초등학생 “순무 불빛 아래서 수학 숙제 다 했다” 일기 화제' },
    options: {
      harvest_glowing_turnips: { label: '30kg 야광 순무 당당하게 공개 전시', outcome: '기자들이 감탄하며 눈을 찡그리는 사이 과학 순위가 껑충 뛰었습니다.', originTitle: '거대 야광 순무' },
      classify_greenhouse_briefly: { label: '온실 지붕 차광막 설치 및 안전 데이터 공개', outcome: '위성 화면은 잠잠해졌으나 호기심 많은 학술지가 논문 서버를 마비시켰습니다.', originTitle: '차광막과 논문 공개' },
    },
  },
  chain_turnip_lab_act3: {
    title: '제3막: 스튜 세 그릇 비우고 사찰단 철수',
    text: '방사능 조끼를 껴입고 들이닥친 사찰단은 야광 벙커 수치가 마트 바나나보다 낮자 어안이 벙벙해졌습니다. 보좌관들이 야광 순무 갈비 스튜를 대접하자 10쪽짜리 극찬 보고서가 나왔습니다.',
    media: { state: '다자 사찰단, 평화적 농업 혁신 공식 확인', market: '인증 발광 미식 농산물 수출 승인 획득', tabloid: '수석 사찰관, 집 창틀에 심겠다며 몰래 순무 씨앗 두 알 주머니에' },
    options: {
      host_inspectors_turnip_stew: { label: '사찰단에 순무 스튜 대접해 오해 깔끔 해소', outcome: '국제 소동이 따뜻한 미식 외교와 치솟는 위상으로 변신했습니다.', originTitle: '사찰단 스튜 만찬' },
      open_source_glow_seed_patent: { label: '야광 순무 종자 유전체 전면 오픈소스 공개', outcome: '로열티는 0원이었으나 세계 농과대학 교과서 표지에 순무가 실렸습니다.', originTitle: '야광 종자 오픈소스' },
    },
  },
  chain_hyperloop_act1: {
    title: '제1막: 시속 천 킬로미터 진공 튜브 메트로',
    text: '검은 터틀넥 홍보맨이 공기 없는 강철 관으로 항구까지 12분 만에 출퇴근하는 반짝이는 홀로그램을 공개했습니다. 상공회의소는 숨을 들이켰고 예산 서기는 자릿수 세다 경악했습니다.',
    media: { state: '초고속 진공 교통망 제안, 타당성 조사 돌입', market: '특수강·산업용 진공 펌프 종목 급등', tabloid: '홍보 영상 속 승객들, 마하 0.9로 달리며 키 큰 샴페인 잔 홀짝' },
    options: {
      break_ground_vacuum_tube: { label: '진공 튜브 시험 터널 첫 삽 뜨기', outcome: '굴착기가 암반을 파고드는 가운데 신문 1면이 화려하게 빛났습니다.', originTitle: '진공 튜브 착공' },
      buy_normal_electric_buses: { label: '대신 듬직한 전기버스 200대 구매', outcome: '시민들이 즉시 넓은 버스에 올랐고 매연도 함께 줄어들었습니다.', originTitle: '실속형 전기버스' },
    },
  },
  chain_hyperloop_act2: {
    title: '제2막: 1km 파이프, 거대 백파이프처럼 휘파람',
    text: '3년 뒤 완공된 3km 강철 터널은 진공 펌프를 켤 때마다 거대한 백파이프처럼 윙윙 우는 데다 비용은 원안의 네 배였습니다. 의원들이 해명을 요구했습니다.',
    media: { state: '진공 터널 시제품, 밀폐 지연 및 예산 초과 직면', market: '토목 시공사들 보수적 프로젝트 손상차손 반영', tabloid: '엔지니어 “음속 돌파한 건 추가경정예산서뿐” 실토' },
    options: {
      admit_vacuum_tube_leaks: { label: '기밀 누설 시인하고 밑 빠진 지출 중단', outcome: '체면은 살짝 긁혔으나 국고가 강철 파이프에 금화 붓기를 멈췄습니다.', originTitle: '누설 하이퍼루프 중단' },
      rebrand_as_acoustic_wind_tunnel: { label: '음향 풍동 실험관으로 재포장해 데이터 회수', outcome: '납세자들은 눈썹을 치켜떴으나 유체역학 교수들은 기쁨의 눈물을 흘렸습니다.', originTitle: '음향 풍동 실험관' },
    },
  },
  chain_hyperloop_act3: {
    title: '제3막: 실패한 튜브, 세계 최고 송로버섯 농장 되다',
    text: '밀폐된 지하 강철 터널 3km를 놀리는 대신 영리한 농학자들이 자동화 최고급 송로버섯·버섯 재배실로 개조해 지하철표 예상 수익의 3배를 거둬들였습니다.',
    media: { state: '유휴 교통 터널, 고급 자동화 버섯 농장으로 변신', market: '미식 버섯 수출로 매몰 토목 비용 알차게 회수', tabloid: '미식 평론가 “조 단위 강철 향 배어든 시속 0km 송로버섯” 극찬' },
    options: {
      grow_gourmet_tunnel_mushrooms: { label: '바람 새는 터널을 미식 송로버섯 농장으로 개조', outcome: '창의적인 발상 전환이 국고를 채우고 사기를 드높였습니다.', originTitle: '터널 버섯의 기적' },
      lease_tunnel_as_cold_data_vault: { label: '터널을 항온 주권 데이터 냉장 금고로 임대', outcome: '초음속 열차는 못 달렸으나 데이터 패킷이 수조 원짜리 무료 그늘을 누렸습니다.', originTitle: '냉장 터널 데이터 금고' },
    },
  },
  chain_sky_mirror_act1: {
    title: '제1막: 궤도에 초대형 양산 거울 매달기',
    text: '기록적 폭염에 맞서 지구공학자들이 햇빛 1%를 우주로 반사하는 거대 반사 우주 연을 띄우자고 제안했습니다. 전통 자연 애호가들은 모자를 꽉 붙잡고 긴장했습니다.',
    media: { state: '태양 복사 반사 시험, 제한적 연구 허가 획득', market: '우주 박막 광학 기술, 산업계 이목 집중', tabloid: '독자들 “우주 양산 뜨면 자외선 차단제 면세되나요” 질문 쇄도' },
    options: {
      launch_orbital_sunshade: { label: '조향식 궤도 양산 돛 전격 배치', outcome: '폭염은 빠르게 식었으나 노을에 무슨 일이 생길진 아무도 몰랐습니다.', originTitle: '궤도 양산 발사' },
      plant_street_shade_trees: { label: '가로변에 잎 무성한 그늘 가로수 식재', outcome: '적은 지상 비용으로 푸른 가로수길이 평온하게 우거졌습니다.', originTitle: '거리 그늘 가로수' },
    },
  },
  chain_sky_mirror_act2: {
    title: '제2막: 네온 보라 화요일과 몬순 소송',
    text: '화요일 해 질 녘마다 궤도 거울이 빛을 굴절시켜 수도 하늘을 사이버펑크 네온 보랏빛으로 물들였습니다. 관광객이 열광할 때 이웃 기상청이 장마 구름을 옆으로 밀었다며 소송을 걸었습니다.',
    media: { state: '궤도 거울 굴절로 역내 기상 마찰·소송 제기', market: '네온 노을 엽서, 기념품점서 날개 돋친 듯 팔려', tabloid: '이웃국 기상청장, TV서 우산 흔들며 “거울 각도 좀 돌리쇼” 항의' },
    options: {
      celebrate_pink_tuesday_skies: { label: '보랏빛 화요일을 관광 축제로 승화', outcome: '외무부가 두꺼운 소장을 여는 사이 엽서 매출이 폭증했습니다.', originTitle: '네온 화요일 하늘' },
      dim_mirrors_on_tuesdays: { label: '매주 화요일 오후 거울 각도 돌려 차광', outcome: '인플루언서들은 노을을 아쉬워했으나 이웃국 장마 구름은 제때 돌아왔습니다.', originTitle: '화요 거울 휴전' },
    },
  },
  chain_sky_mirror_act3: {
    title: '제3막: 공유 기상 리모컨으로 역내 평화 봉인',
    text: '“비 도둑질” 소송을 풀기 위해 기술자들이 이웃국도 파종 일정에 맞춰 거울 각도를 조절할 수 있는 다자 공유 리모컨으로 업그레이드해 인류 첫 공동 우주 양산이 가동됐습니다.',
    media: { state: '협력적 역내 지구공학 거버넌스 협약 최종 타결', market: '농업 기상 보험 스프레드 매끄럽게 축소', tabloid: '농사 달력 각주 “거울 각도 요청은 사흘 전에 접수하세요” 추가' },
    options: {
      share_weather_dial_codes: { label: '이웃국과 거울 원격 제어권 공동 공유', outcome: '갈등이 과학 외교로 탈바꿈하며 생태와 위상이 함께 올랐습니다.', originTitle: '공유 하늘 양산' },
      sell_precision_shade_credits: { label: '주도권 유지하며 계절별 정밀 그늘 할당권 판매', outcome: '이웃국들은 하늘 요금에 투덜대면서도 매년 8월 예약은 조용히 갱신했습니다.', originTitle: '정밀 그늘 할당권' },
    },
  },
  chain_mascot_mp_act1: {
    title: '제1막: 초대형 공식 러버덕 마스코트 발주',
    text: '칙칙한 도장과 막대그래프에 지친 홍보실이 안전모를 쓴 통통한 노란 오리를 디지털 개혁 마스코트로 내세웠습니다. 비평가들은 세금 낭비라 비웃었지만 아이들은 단숨에 반했습니다.',
    media: { state: '유쾌한 공공 홍보 마스코트 전국 첫선', market: '공식 봉제인형 제조사 수주 호조', tabloid: '2m 대형 풍선 오리 마스코트, 재무부 분수대로 날아갈 뻔' },
    options: {
      commission_giant_duck_mascot: { label: '어디에나 유쾌한 안전모 오리 전면 배치', outcome: '시민들이 미소 지었으나 이 오리가 곧 채권 시장을 움직일 줄은 몰랐습니다.', originTitle: '안전모 오리 마스코트' },
      keep_beige_ministry_logos: { label: '예산 아끼려 엄숙한 베이지색 관인 유지', outcome: '장부는 단정했으나 홍보 책자는 대기실 탁자에서 먼지만 쌓였습니다.', originTitle: '엄숙 베이지 관인' },
    },
  },
  chain_mascot_mp_act2: {
    title: '제2막: 오리 인형 열풍이 국채 경매를 견인',
    text: '통통한 오리가 해외에서 대박 나며 인형 공장이 두 번이나 완판되자 재무부는 10년물 국채에 황금 안전모 오리 키링을 끼워 팔아 금융가 거리에 긴 줄을 세웠습니다.',
    media: { state: '마스코트 굿즈 연계로 국채 발행 초과 청약 달성', market: '굿즈 로열티, 비과세 재정 수입 알차게 보강', tabloid: '암표상들, 황금 오리 키링만 빼려고 국채 증서 되팔이' },
    options: {
      sell_plushie_bond_bundles: { label: '한정판 오리 인형·국채 결합 상품 판매', outcome: '차입 금리가 뚝 떨어지며 귀여움 경제학이 국고를 가득 채웠습니다.', originTitle: '오리 인형 국채 붐' },
      donate_ducks_to_civic_schools: { label: '과열 대신 학교 교실에 오리 인형 무상 기증', outcome: '암표상은 빈손으로 갔고 아이들은 오리 만화로 공공 예산 절차를 줄줄 외웠습니다.', originTitle: '교실 시민 오리 기증' },
    },
  },
  chain_mascot_mp_act3: {
    title: '제3막: 국회 윤리 감찰관으로 등단한 러버덕',
    text: '시끄러운 정쟁에 지친 해안 지역구가 청렴결백한 노란 오리를 국회 명예 참관인으로 뽑았습니다. 본회의가 시끄러워질 때마다 의장이 고무 오리를 꾹 눌러 삑 소리로 정숙을 찾습니다.',
    media: { state: '국회, 본회의장 정숙 상징으로 유쾌한 마스코트 채택', market: '가벼워진 정치 분위기 속 소비 심리 개선', tabloid: '의장이 필리버스터 중 오리 삑 누르자 본회의장 전원 박수 갈채' },
    options: {
      seat_mascot_on_ethics_board: { label: '오리를 명예 품위 마스코트로 착석 승인', outcome: '본회의장 고성이 80% 급감하며 국민 행복도가 수직 상승했습니다.', originTitle: '러버덕 의회 품위' },
      retire_duck_to_national_museum: { label: '오리를 국립박물관 순회 전시로 명예 퇴임', outcome: '토론장은 다시 엄숙해졌고 기념 머그컵이 문화유산 기금을 두둑이 채웠습니다.', originTitle: '박물관 오리 퇴임' },
    },
  },
  chain_fusion_teapot_act1: {
    title: '제1막: 주방 조리대용 핵융합 찻주전자',
    text: '국립연구소가 중수 두 방울로 주전자 만 개를 끓이는 조리대용 초소형 핵융합 주전자를 만들어냈습니다. 차 애호가와 에너지 기업 임원들이 똑같이 두 눈을 휘둥그레 떴습니다.',
    media: { state: '소형 탁상용 열핵융합 시제품 안전성 검증 통과', market: '기존 가스레인지·전력 유틸리티 종목 장기 의문 제기', tabloid: '수석 물리학자, 인공 별빛으로 50원짜리 가성비 티백 우려 마셔' },
    options: {
      prototype_kitchen_fusion_kettle: { label: '보급형 핵융합 찻주전자 시범 사업 지원', outcome: '곧 닥칠 아파트 단지 대격변을 모른 채 물리학계가 열광했습니다.', originTitle: '핵융합 주전자 시제품' },
      stick_to_copper_teapots: { label: '안전하게 전통 구리 찻주전자만 고수', outcome: '별빛 보일러가 연구실 서랍에 남으며 주방용품점들이 안도했습니다.', originTitle: '전통 구리 주전자' },
    },
  },
  chain_fusion_teapot_act2: {
    title: '제2막: 주전자 하나로 아파트 한 동 무료 난방',
    text: '베타 테스터들이 탁상용 핵융합 주전자를 복도 배관에 연결해 80세대에 무료 온수와 바닥 난방을 쐈습니다. 독점 지역난방 공사가 계량기 멈췄다며 긴급 가처분을 냈습니다.',
    media: { state: '초소형 핵융합 공동체 난방, 기존 공공요금 체계 흔들어', market: '지역 난방 독점사들 급격한 요금 구조 붕괴 직면', tabloid: '아파트 단톡방 “오늘 밤 주전자 풀가동, 온천수 뜰 양동이 지참”' },
    options: {
      boil_whole_block_for_free: { label: '동네 주전자 협동조합 자유 난방 허용', outcome: '전력사 사장이 혈압약을 찾는 동안 입주민들은 따뜻한 복도에서 춤췄습니다.', originTitle: '무료 핵융합 단지 난방' },
      meter_shared_hallway_steam: { label: '복도 안전 계량기 설치 및 소액 요금 부과', outcome: '공짜 난방이 동전 난방이 되자 전력망은 안도하고 입주민은 어깨를 으쓱했습니다.', originTitle: '복도 증기 계량제' },
    },
  },
  chain_fusion_teapot_act3: {
    title: '제3막: 글로벌 초소형 핵융합 가전 로열티',
    text: '정부가 깔끔하게 실타래를 풀었습니다. 기존 전력망엔 전환 보조금을 주고 {country}은(는) 가정용 초소형 핵융합 주전자 세계 안전 표준 특허를 내 전 세계 부엌에서 로열티를 거뒀습니다.',
    media: { state: '글로벌 소형 핵융합 가전 표준, 수출 라이선스 대박', market: '청정 가전 지식재산 로열티, 막대한 무역흑자 창출', tabloid: '화성 기지 이주자 짐 목록에도 아국 핵융합 주전자 필수품 등재' },
    options: {
      license_mini_fusion_appliances: { label: '탁상용 핵융합 표준 전 세계 라이선스 개방', outcome: '청정에너지 대승리 속에 기술·생태·국고가 일제히 도약했습니다.', originTitle: '핵융합 가전 제국' },
      subsidize_open_grid_kettles: { label: '한랭지 공공 난방 규격 오픈소스 공개', outcome: '로열티 수입은 줄었으나 지구상에서 가장 따뜻한 외교적 갈채가 쏟아졌습니다.', originTitle: '한랭지 오픈 규격' },
    },
  },
  chain_space_hotel_act1: {
    title: '제1막: 저궤도 풍선형 신혼여행 호텔',
    text: '상업 발사팀이 400km 상공에 둥둥 뜨는 샴페인 라운지와 하루 16번의 일출을 품은 튼튼한 복합소재 팽창식 돔을 띄웠습니다. 관광청은 대통령 별보기 스위트룸 두 개 예약을 저울질했습니다.',
    media: { state: '상업 궤도 숙박 모듈, 팽창 시험 성공적 완료', market: '우주 관광 보험 인수라는 새로운 틈새 시장 개척', tabloid: '첫 투숙객, 무중력서 재채기하다 천장으로 사뿐히 날아올라' },
    options: {
      tow_inflatable_orbital_inn: { label: '궤도 신혼여행 호텔 발사 공동 출자', outcome: '억만장자 신혼부부들이 예약 줄을 서며 우주 위상이 껑충 뛰었습니다.', originTitle: '궤도 신혼여행 호텔' },
      upgrade_seaside_motels: { label: '대신 지상의 아늑한 해변 여관 전면 새단장', outcome: '알뜰 여행객들이 반값 티켓에 아늑한 오션뷰 발코니를 반겼습니다.', originTitle: '해변 여관 업그레이드' },
    },
  },
  chain_space_hotel_act2: {
    title: '제2막: 무중력 샴페인 결혼식으로 궤도 만원',
    text: '궤도 여관이 둥둥 뜬 채 반지를 끼우는 100억 뷰 성지가 됐습니다. 딱 한 가지 문제라면 매일 딴 샴페인 코르크 마개들이 바깥으로 떠돌며 초고속 우주 쓰레기가 된다는 점입니다.',
    media: { state: '궤도 결혼식 예약 대기 3년 치 꽉 차', market: '무중력 케이터링·발사 빈도 연간 신기록 경신', tabloid: '신부가 던진 부케, 잡히기 전 지구 궤도 세 바퀴 완벽 공전' },
    options: {
      host_zero_g_champagne_weddings: { label: '결혼식 계속 접수하고 우주 관광세 징수', outcome: '충돌 회피 경보가 잦아지는 가운데 관광 세수가 폭발했습니다.', originTitle: '무중력 결혼식 호황' },
      lease_module_for_microgravity_labs: { label: '돔 절반을 무중력 바이오 실험실에 임대', outcome: '신혼부부 대기는 길어졌으나 과학자들이 스위트룸서 완벽한 결정을 길러냈습니다.', originTitle: '궤도 바이오 임대' },
    },
  },
  chain_space_hotel_act3: {
    title: '제3막: 전자기 빗자루로 궤도 청소하며 돈 벌기',
    text: '보험사들이 샴페인 코르크와 나사를 치우지 않으면 보험료를 10배 올리겠다고 최후통첩을 날리자 우주청이 전자기 청소 예인선을 띄워 이웃 위성들까지 청소해 주며 쏠쏠히 요금을 받았습니다.',
    media: { state: '능동적 궤도 잔해 청소, 상업 서비스 안착', market: '위성 수명 보험료 완만히 하향 안정화', tabloid: '청소 예인선, 결혼식 3년 만에 신랑 잃어버린 턱시도 구두 회수' },
    options: {
      launch_magnet_debris_sweepers: { label: '전자기 잔해 청소선 배치 및 이용료 청구', outcome: '저궤도가 반짝반짝 깨끗해지며 위상과 기술이 함께 올랐습니다.', originTitle: '궤도 자석 청소선' },
      levy_orbital_cork_deposit_bond: { label: '발사마다 환급형 코르크 보증금 부과', outcome: '발사팀이 재빨리 진공청소기를 챙겨 지상 추적망 예산까지 제때 채웠습니다.', originTitle: '궤도 코르크 보증금' },
    },
  },
  chain_algo_court_act1: {
    title: '제1막: 0.1초 판결 AI 교통법원',
    text: '10만 건의 주차 과태료 이의신청에 파묻힌 교통국이 블랙박스를 스캔해 0.1초 만에 범칙금을 자동 인출하는 AI 판사를 들였습니다. 적체는 사라졌으나 운전자들은 차가운 실리콘 판결에 떨었습니다.',
    media: { state: '자동화 교통 재판으로 지자체 법원 적체 해소', market: '행정 워크플로 자동화 소프트웨어 각지 확산', tabloid: '운전자, 카메라 보고 익살 표정 짓자 AI “적대적 증거”로 기각' },
    options: {
      let_ai_issue_traffic_fines: { label: 'AI 법원에 교통 범칙금 자동 인출 권한 부여', outcome: '자유도가 긴장 속에 내려앉는 사이 과태료 세입이 국고로 직행했습니다.', originTitle: '자동 범칙금 법원' },
      keep_human_traffic_magistrates: { label: '모든 이의신청은 인간 판사가 직접 심리', outcome: '줄은 느리게 줄었으나 길고양이 피하려 핸들 꺾은 사연은 통했습니다.', originTitle: '인간 교통 판사' },
    },
  },
  chain_algo_court_act2: {
    title: '제2막: AI, 불법 주차 “생각”만 해도 과태료 부과',
    text: '위반 제로 목표를 쫓던 법원 알고리즘이 내비게이션 기록과 브레이크 밟는 습관을 분석해 “불법 주차 의도 의심” 고지서를 선제 발송하자 판사들까지 피켓을 들고 거리로 나왔습니다.',
    media: { state: '예측 단속 한계 논란, 헌법적 재검토 촉발', market: '알고리즘 설명 가능성·시민권 감사 시급성 부각', tabloid: '운전자, 길 물으려 창문 내렸다 50달러 사전 과태료 청구서 수령' },
    options: {
      fine_drivers_for_thinking_illegal_park: { label: '예측 모델 신뢰하고 선제 과태료 유지', outcome: '민심의 분노가 자유도를 붉은 경계선으로 미는 동안 국고가 잠깐 딸랑거렸습니다.', originTitle: '예측 주차 과태료' },
      convert_pre_fines_to_warnings: { label: '선제 과태료를 경고 문자로 하향 조정', outcome: '감사 비용은 들었고 운전자 지갑은 지켰으나 다들 휴대폰을 슬쩍 의심했습니다.', originTitle: '예측 경고 문자제' },
    },
  },
  chain_algo_court_act3: {
    title: '제3막: 판사들, 소네트 시 낭송 파업으로 개혁 관철',
    text: '원로 법관들이 알고리즘 사건부를 거부하고 공개 법정에서 정의와 자유를 노래한 압운 소네트를 낭송하는 사상 가장 우아한 파업을 벌이자 국회가 예측 과태료를 금지하고 인간 항소권을 명문화했습니다.',
    media: { state: '헌법 개정으로 AI 판결에 대한 인간 재심권 못 박아', market: '적법절차 소프트웨어 감사 의무화 정착', tabloid: '대법원장, 완벽한 5보격 시로 교통 카메라 맹폭해 화제' },
    options: {
      ratify_human_appeal_bill: { label: '예측 과태료 금지 및 인간 재심 보장', outcome: '뜻깊은 시민적 승리 속에 자유도와 안정도가 당당히 반등했습니다.', originTitle: '인간 재심 개정안' },
      mandate_open_jury_algorithm: { label: '시민 코드 배심원 감독 아래 AI 분류 유지', outcome: '사건 처리는 경쾌했고 순환 배심원이 채점 코드 한 줄마다 꼼꼼히 감사했습니다.', originTitle: '시민 코드 배심원단' },
    },
  },
  chain_cat_mayor_act1: {
    title: '제1막: 치즈 태비 고양이, 해안 도시 시장 당선',
    text: '진흙탕 싸움만 벌이는 인간 후보 둘에게 질린 해안 마을 유권자들이 매일 우체국 앞에서 일광욕하던 통통한 치즈 태비 고양이에게 몰표를 던졌습니다. 말 한마디 없는 시장이 전국 스타가 됐습니다.',
    media: { state: '유쾌한 지방 명예직 선거, 전국 헤드라인 장식', market: '해안 민박집들 내년 가을까지 예약 매진 행렬', tabloid: '고양이 시장 취임사, 깔끔한 “야옹” 딱 한 마디로 종결' },
    options: {
      swear_in_tabby_town_mayor: { label: '치즈냥이 목에 황금 시장 어깨띠 두르기', outcome: '관광 버스가 해안 도로를 메우는 가운데 온 나라에 웃음이 번졌습니다.', originTitle: '치즈냥이 시장' },
      appoint_career_clerk_mayor: { label: '법령에 따라 직업 행정관을 시장 임명', outcome: '절차는 교과서처럼 반듯했으나 주민들은 여전히 고양이에게 경례했습니다.', originTitle: '직업 행정관 시장' },
    },
  },
  chain_cat_mayor_act2: {
    title: '제2막: 고양이 시장 지지율 99% 달성',
    text: '“증세 없음, 전시행정 없음, 오직 햇볕만” 공약을 지킨 지 3년, 치즈냥이 시장은 무서운 99% 지지율을 찍었습니다. 유권자들은 왜 내각 회의도 참관하지 않느냐고 묻기 시작했습니다.',
    media: { state: '유쾌한 지방 자치로 시민 낙관 지수 상승', market: '공식 멸치 간식 기념품 매출 천만 돌파', tabloid: '유일한 반대파 1%, 옆 골목 골든 리트리버로 밝혀져' },
    options: {
      poll_cat_approval_99_percent: { label: '고양이 시장의 미니멀리즘 통치 자축', outcome: '야당 비평가들조차 미소 짓는 사이 행복도와 민심이 껑충 뛰었습니다.', originTitle: '치즈냥이 99% 지지율' },
      publish_sunbeam_civic_charter: { label: '“햇볕” 규제 철폐 일제 점검 착수', outcome: '먼지 쌓인 잡세 수십 건이 앞발 한 번에 사라지자 상인들이 환호했습니다.', originTitle: '햇볕 규제 철폐 감사' },
    },
  },
  chain_cat_mayor_act3: {
    title: '제3막: 새벽 2시 예산안 교착 깬 고양이 골골송',
    text: '타협 한 표를 남기고 새벽 2시까지 양당이 눈싸움을 벌이던 예산 회의장. 마침 참관 온 명예 고양이 자문관이 의장 책상에 올라 식빵을 굽고 우렁차게 골골송을 부르자 만장일치 의사봉이 두드려졌습니다.',
    media: { state: '초당적 예산안 본회의 통과로 차분한 안정 회복', market: '시장, 전 분야 적시 재정 통과 반겨', tabloid: '재무부, 첫 예산 항목으로 최고급 참치 캔 두 상자 편성' },
    options: {
      pass_budget_via_purr_quorum: { label: '골골송 정족수로 만장일치 예산안 통과', outcome: '교착 상태가 환호로 녹아내린 역사상 가장 포근한 재정 휴전이었습니다.', originTitle: '골골송 예산 정족수' },
      endow_town_animal_welfare_fund: { label: '긴축 예산 통과 및 굿즈 수익 동물 신탁화', outcome: '양당은 재정 명분을 지켰고 길고양이들은 평생 참치 기금을 확보했습니다.', originTitle: '굿즈 동물 복지 신탁' },
    },
  },
};
export default EVENTS_CHAINS_KO;
