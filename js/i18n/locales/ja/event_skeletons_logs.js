/**
 * Culture ambient log event skeletons (95 keys, ja).
 * Short openings place a distinctive culture slot inside the first few chars.
 * Era-[1,2,3] entries avoid anachronistic buzzwords; waterfront items stay landlocked-safe.
 */
export const EVENT_SKELETONS_LOGS = {
  clog_dis_typhoon_shutter: {
    title: '金物店で暴風養生テープが早朝完売',
    text: '{marketHub}の売店で夜明け前に養生テープが完売。通り過ぎる突風に備え、{country}の店主らが窓へ米字貼りを施した。',
    media: { state: '気象局が雨戸固定とベランダ鉢植え撤去を助言', market: '養生テープと懐中電灯電池が朝方から好調回転', tabloid: '角の喫茶店が窓ガラスに緻密な幾何学模様を貼付' },
  },
  clog_dis_drought_lawn: {
    title: '公園が水食い芝生を枯山水風石庭へ刷新',
    text: '{climateStress}の後、{country}の自治体班は水を大量消費する芝生を在来の砂利床と丈夫な低木へと植え替えた。',
    media: { state: '節水型の公園緑化計画が予定通り穏やかに進捗', market: '在来耐乾苗木と造園用砂利の受注が小幅上昇', tabloid: '近所の犬たちは回転スプリンクラー引退を惜しむ' },
  },
  clog_dis_tsunami_sign: {
    title: '蓄光式の高台避難矢印を鮮やかに再塗装',
    text: '{civicLandmark}の先で夜光性の高台誘導矢印が塗り直され、{country}の夜間走者も水辺の散歩客も迷わず進める。',
    media: { state: '防災班が蓄光式の高台避難標識を定例刷新', market: '自治体の反射塗料保守事業が予算内で完了', tabloid: '道に迷った観光客が矢印を辿り最高の夕日絶景へ' },
  },
  clog_dis_locust_net: {
    title: '農家が市場向け香草へ白い防虫網を展開',
    text: '{foodRitual}用の香草に賑やかな夏の虫が集まり、{country}の農園主は小さな天蓋のように白い細目網を掛けた。',
    media: { state: '農学指針が重農薬より細目ネット防除を推奨', market: '生ハーブ束が小幅高、防虫網の販売が好調', tabloid: '蝉の声が大きすぎ露天商に無料の自然リバーブ' },
  },
  clog_dis_oilspill_bird: {
    title: '食器洗剤で水鳥を洗う講習会が満員御礼',
    text: '{youthTrend}世代の週末有志が{country}の流域診療所へ詰めかけ、模擬油汚れ羽毛を優しく洗う手順を実習した。',
    media: { state: '若年層の環境保全訓練が地域水系の即応力を強化', market: '穏やかな植物性洗剤ブランドに温かい注目', tabloid: '訓練用アヒル人形が磁器より眩しく磨き上がる' },
  },
  clog_dis_dam_tour: {
    title: '洪水吐ブリッジが秋の散策向けに一般開放',
    text: '{energySource}流域の近くで技術陣が放流路の歩道橋を開放し、{country}の家族連れが季節水門を見学した。',
    media: { state: '主要貯水池ステーションが秋季安全見学会を開催', market: '郊外民宿と週末シャトル券が緩やかな売上増', tabloid: '来訪者の質問首位は依然「下に巨大魚はいる？」' },
  },
  clog_dis_glacier_post: {
    title: '百年前の雪線写真と現在を並べる企画展',
    text: '{heritageGuild}の記録係と組み、{country}の画廊が百年前の稜線雪線と今朝の鮮明写真を並置し静かな人波を呼んだ。',
    media: { state: '気候写真アーカイブが高山環境の長期変化を紹介', market: 'エコ旅冊子と科学書の貸出件数が着実に増加', tabloid: '隠居者が1920年の隅に祖父のラバを発見し歓喜' },
  },
  clog_dis_coral_glass: {
    title: '水系配慮の日焼け止めが売店で品切れ',
    text: '{festival}の行楽前、{country}の旅行売店から鉱物由来で水環境に優しい日焼け止めが補充便より先に売り切れた。',
    media: { state: '環境旅行案内がエコ認証アウトドア用品を牽引', market: '低負荷トイレタリーと旅具が堅調な伸び', tabloid: '店員「厚塗り亜鉛クリームで客が陶器艶の輝き」' },
  },
  clog_econ_energy_meter: {
    title: 'スマート計量ランキングが節電競争を点火',
    text: '{energySource}配電線の匿名街区ランキングが、{country}の近隣住民同士を熾烈なスイッチ消しライバルへ変えた。',
    media: { state: '自主的なピーク削減が夕方の系統余力を下支え', market: 'スマートメーターと省エネ家電がじわり堅調', tabloid: '3号棟が首位死守へ月明かりで{civicDrink}を嗜む' },
  },
  clog_econ_infra_bridge: {
    title: '塗り立て高架橋が朝の通勤客を晴れやかに',
    text: '{infraBottleneck}の橋桁が端正な藍灰色の防錆塗装へ一新され、車線規制ゼロで{country}の朝渋滞に彩りを添えた。',
    media: { state: '予防的な橋梁防錆塗装が四半期予定より早く完了', market: '保護塗料と道路保守チームの受注が安定推移', tabloid: '運転手ら「次は橋脚一本を巨大バーコード柄に」' },
  },
  clog_econ_port_ferry: {
    title: '税関スキャナー刷新で小包通関が40分短縮',
    text: '{exportGood}の出荷箱が{country}の拠点から軽快に旅立った——新レーン導入で平均通関時間が40分も短縮。',
    media: { state: '税関デジタル化が小口輸出業者の摩擦を軽減', market: '域内小包の回転率が各商社デスクで着実改善', tabloid: '熟練検印係が手首の早上がり休暇に小さく乾杯' },
  },
  clog_econ_fund_audit: {
    title: '政府準備金報告書がデザイン金賞を受賞',
    text: '{bureaucracyProp}から生まれた{country}の年次準備金冊子が、端正な組版でまさかの全国グラフィック大賞を総なめ。',
    media: { state: '分かりやすい財政小冊子が市民の可読性評価獲得', market: '明瞭な準備金開示が長期国債投資家に安心感', tabloid: '審査員「折れ線表は飛ばしたが配色が癒やし系」' },
  },
  clog_econ_mining_museum: {
    title: '役目を終えた採石場で弦楽音響コンサート',
    text: '{flagshipIndustry}の旧採石場が暖かな灯りの下で弦楽四重奏を迎え、澄んだ自然残響で{country}の聴衆を魅了した。',
    media: { state: '再生産業遺産が創造的文化会場として活況', market: '夜の遺産コンサートが周辺飲食売上を押し上げ', tabloid: '最後の礼で指揮者が自らの木霊にも丁寧に一礼' },
  },
  clog_econ_harvest_fair: {
    title: '優勝カボチャの計量に倉庫フォークリフト',
    text: '{marketHub}の秋季品評会で、{country}首位に輝いた巨大カボチャは重さを量るため倉庫のフォークリフトを借用した。',
    media: { state: '季節の地域農業祭が底堅い営農の成果を披露', market: '特産青果露店と日帰り鉄道利用が賑わいを維持', tabloid: '優勝農家「秘訣は毎朝ツルへ民謡を鼻歌で歌唱」' },
  },
  clog_econ_tourism_stamp: {
    title: '小駅の記念スタンプが週末周遊ブーム創出',
    text: '{transitMode}の小さな停留所に手彫りスタンプが登場し、{country}の通勤客が日曜に静かな郊外町を巡り始めた。',
    media: { state: 'マイクロ観光スタンプが支線駅へ人流を誘導', market: '閑散時間帯切符と小型スタンプ帳が好調な売れ行', tabloid: '完走した収集家がついでに麺屋6軒を制覇する珍事' },
  },
  clog_dip_rail_dining: {
    title: '国境急行に二国融合の朝食食堂車を連結',
    text: '{transitCorridor}の急行列車に新設された合同食堂車が、{country}の焼きパンと隣国果樹園ジャムの共演を提供。',
    media: { state: '越境鉄道のもてなしが日常の善隣関係を深化', market: '国際列車の乗車率と車内販売売上が小幅上昇', tabloid: '乗客が隣国ビスケットを{civicDrink}浸しで大流行' },
  },
  clog_dip_maritime_regatta: {
    title: '親善帆船展示会に週末の家族連れが大集結',
    text: '{festival}の後、帆船模型と提携港の親善船員らが水辺展示を開き、{country}各地から陽気な見物客が詰めかけた。',
    media: { state: '海事文化交流が温かい地域の友好ムードを醸成', market: '水辺の飲食店と土産ブースが晴朗な売上を記録', tabloid: '子供「真鍮の羅針盤でお菓子の場所も探せる？」' },
  },
  clog_dip_canal_lantern: {
    title: '歴史ある閘門が通算100万隻目の艀を祝福',
    text: '{heritageGuild}の世話役が{country}の古い閘門沿いに温かい紙提灯を吊るし、100万隻目の無事故通過を祝った。',
    media: { state: '内陸水運遺産が安全な現代貨物輸送の節目を達成', market: '低排出の艀輸送が優れた輸送単価を維持継続', tabloid: '100万隻目の船長へ薔薇と{civicDrink}一箱贈呈' },
  },
  clog_tech_ocean_kelp: {
    title: '浮体ポンツーン喫茶の海藻平パンが大好評',
    text: '{youthTrend}の探検好きが{country}の涼やかな水上喫茶へ集結、驚くほど香ばしい炙り海藻平パンに舌鼓を打った。',
    media: { state: '代替水生食材が創造的な都市食文化を刺激', market: '持続可能藻類スナックが緩やかな小売需要獲得', tabloid: '卓上札「日傘と最後のパリパリ一片は必死に保持」' },
  },
  clog_wrd_cable_map: {
    title: 'レトロ調の海底光ケーブル図が午前で完売',
    text: '{metroHub}の科学館売店で、{country}の通信網と繋がる深海ケーブルを描いた復刻ポスターが昼前に完売した。',
    media: { state: '通信展示が見えざる国際デジタル動脈に焦点', market: '博物館の版画・印刷物が好調な季節収益を記録', tabloid: '購入者「眠そうな猫写真も半地球を泳ぐのか」' },
  },
  clog_dis_quake_drill: {
    title: '児童らが極小ヘルメットで20秒避難達成',
    text: '{civicLandmark}の隣で{country}の小学生たちが黄色いミニヘルメットを被り、20秒で机の下へ綺麗に退避完了。',
    media: { state: '定例の学校安全訓練が確かな防災習慣を定着', market: '児童向け防災セットに安定した自治体発注', tabloid: '一年生一人がクマ人形救出に2秒費やし話題に' },
  },
  clog_dis_volcano_spa: {
    title: '調査班「噴気は静穏、温泉は極上の湯加減」',
    text: '{energySource}の点検後、地質学者は{country}全土の静穏を報告——「温泉の湯加減は理想的」と陽気なメモ付き。',
    media: { state: '地熱監視網が全国の穏やかな火山基準値を確認', market: '渓谷の温泉旅館で週末予約の稼働率が上昇', tabloid: '公式PDFに欠けた一文は「スリッパ必携」のみ' },
  },
  clog_dis_blizzard_plow: {
    title: 'ダジャレ公募で主力除雪車の愛称が決定',
    text: '{transitMode}の利用者投票で選ばれた秀逸な霜ダジャレが、{country}の街路を拓く先頭除雪車の排雪板に描かれた。',
    media: { state: '遊び心ある除雪車命名が冬季の市民参加を促進', market: '自治体サービス満足度調査が緩やかに上昇', tabloid: '子供たちが曇り窓越しに芸能人並みの大歓声' },
  },
  clog_dis_gridout_candle: {
    title: '15分の小停電がベランダ弾き語り会へ発展',
    text: '{metroHub}の一区画が15分間暗転すると、{country}の住民がランタンを灯し三階のギターに合わせ合唱を始めた。',
    media: { state: '電力補修班が局地的な配電遮断を迅速に復旧', market: '住宅街の単独遮断で産業負荷への影響はゼロ', tabloid: '街灯がパッと再点灯した瞬間、中庭からアンコール' },
  },
  clog_dis_smog_breeze: {
    title: '爽やかな秋風前線が遠方の山脈をくっきり',
    text: '{civicLandmark}の上空を爽快な寒冷前線が洗い流し、{country}の通勤客へ朝食前から遠い連峰の稜線を見せた。',
    media: { state: '好調な秋風により全国の大気質指数が大幅改善', market: '日帰り登山用品と屋上カフェ席が小幅に賑わう', tabloid: 'SNSがほぼ同じ角度の青空写真千枚で埋め尽くし' },
  },
  clog_dis_sinkhole_cone: {
    title: '道路班が難所の窪みを夜明け前に完全補修',
    text: '{infraBottleneck}脇で悪名高かった裏通りの窪みを道路班が未明に舗装し、{country}の蛇行運転に終止符を打った。',
    media: { state: '即応舗装チームが小規模路面異常を迅速解消', market: '定例のアスファルト保守が予算枠内で順調推移', tabloid: '二週間番人役だった橙色コーンに住民が惜別礼' },
  },
  clog_dis_acidrain_ph: {
    title: '高校化学部が過去10年で最も清浄な雨記録',
    text: '{climateStress}の合間、{country}の高校化学部員が過去10年間で最も均衡の取れた清浄な雨水数値を観測した。',
    media: { state: '継続的な大気基準が大雨水質の明確改善へ結実', market: '低排出の産業順守姿勢が市民から温かい喝采', tabloid: '顧問教諭は祝賀に滴定レポート2頁追加を出題' },
  },
  clog_dis_asteroid_star: {
    title: '流星群観測で丘の芝生が毛布だらけに',
    text: '{festival}顔負けの人出——無害な流星群が{country}の丘を折畳み椅子とパジャマ姿、{civicDrink}で埋め尽くした。',
    media: { state: '天文台の生配信が年次流星群ピークへ家族を誘う', market: 'レジャー毛布・保温筒・小型双眼鏡が好調回転', tabloid: '流れ星一つごとに「短い月曜」の願いが十連発' },
  },
  clog_econ_tradewar_label: {
    title: '朝茶の傍らジャム瓶の産地表示を楽しく比較',
    text: '{civicDrink}を啜りながら、朝の{country}買い物客がジャム瓶底の極小産地表記を和気藹々と見比べていた。',
    media: { state: '日常の消費者が地元工芸ラベルへ活発な関心', market: '国産食品棚と輸入品が穏やかな競争均衡を維持', tabloid: '缶詰屋が果物名より大きく「すぐ近所で瓶詰」印' },
  },
  clog_econ_chips_wafer: {
    title: '工科大学が学生向け露光実習室を開設',
    text: '{flagshipIndustry}の支援を受け、{country}の工科大学がピカピカの半導体実習室を公開。新入生の予約で即満席。',
    media: { state: '工科系大学が実践的な微細電子教育を拡充', market: '実験機器ベンダーと産学連携の裾野が拡大', tabloid: '初の無塵服集合写真「陽気な宇宙飛行士団」評' },
  },
  clog_econ_housing_balcony: {
    title: '涼風通う協同アパートが建築デザイン賞',
    text: '{metroHub}の控えめな協同住宅が、涼しい通り風を招く蔓棚中庭で{country}の建築デザイン栄誉に輝いた。',
    media: { state: '自然冷却設計が新築集合住宅の快適性を向上', market: '低炭素ルーバーと煉瓦建材へ開発業者が関心', tabloid: '住民「7月に冷房つまみを触ったのはたった2回」' },
  },
  clog_econ_strike_coffee: {
    title: '昼休みのピケが焼きたてパイで円満終結',
    text: '{marketHub}の荷捌き場で行われた礼儀正しい昼ピケは、{country}の管理職が温かいパイとシフト改定書を持参し終結。',
    media: { state: '建設的な現場対話で倉庫シフト問題が即解決', market: '1時間の小休止のみで日次出荷への影響は極微', tabloid: '野次馬「今年最もサクサク香ばしい労使協定」' },
  },
  clog_econ_tariff_cheese: {
    title: '関税コード1行改定で柑橘類がちょい値下げ',
    text: '{bureaucracyProp}内の静かなコード微調整ひとつで、{country}の街角商店の祝祭用柑橘がコイン二枚分安くなった。',
    media: { state: '定例の技術的関税改定が混乱なく円滑発効', market: '季節果実の輸入と地元果樹園が心地よく均衡', tabloid: '気づいたのは深夜に小数点を直した開発者だけ' },
  },
  clog_econ_pension_chess: {
    title: 'シニア会館が夕暮れ盤上クラブを大幅拡張',
    text: '{civicLandmark}の木陰に石卓12基が新設され、{country}退職者らの夕暮れ対局・散歩リーグが賑わいの拠点に。',
    media: { state: '生涯現役型の地域公園が夕方の憩いを拡充', market: 'ウォーキング靴と地域趣味クラブが堅調需要', tabloid: '「観戦者無言」の古則は大概3手目で崩壊' },
  },
  clog_pol_coup_rumor_cat: {
    title: '噂の黒塗り車列、正体は撮影隊の弁当バン',
    text: '{mediaTrope}が騒いだ{country}横断の黒バン10台は爆笑決着——映画班が早朝の{foodRitual}弁当を運んでいた。',
    media: { state: '警察「朝の車列は許可済み映画撮影隊」と確認', market: '一瞬の噂は即鎮静、取引所への波及は皆無', tabloid: '監督は謝意を述べつつちゃっかり公開日を宣伝' },
  },
  clog_pol_census_surname: {
    title: '統計局の「人気赤ちゃん名前番付」が大人気',
    text: '{bureaucracyProp}より遥かに賑やか——{country}年次命名番付が、今年最も読まれた政府刊行物に輝いた。',
    media: { state: '統計局が毎年の命名トレンド文化レポートを公開', market: '名入れ記念品や絵本業界が素早く企画連動', tabloid: '首位の名前が人気すぎ教室で呼ぶと5人が振向く' },
  },
  clog_pol_const_pocket: {
    title: 'ポケット版国家憲章が大学構内で静かな流行',
    text: '{youthTrend}のトートバッグに収まる布装の{country}国家憲章小冊子が、予想外の第2刷重版へ突入した。',
    media: { state: '携帯型の市民教育冊子が若年読者の共感を獲得', market: '大学印刷部が堅調な単行本増刷ペースを報告', tabloid: '新入生「ぐらつく机の脚詰めにも絶妙な厚み」' },
  },
  clog_pol_amnesty_book: {
    title: '40年延滞の地図帳が丁寧な謝罪文付きで返却',
    text: '{heritageGuild}の路地近くで茶封筒が届き、{country}図書館の地図帳が40年遅れでチャーミングな手紙と共に帰還。',
    media: { state: '延滞料免除週間で貴重な旧蔵書数十冊を回収', market: '公立図書館の会員登録と週末来館者が微増', tabloid: '司書は巨額延滞金を免除し薄荷飴一缶を受領' },
  },
  clog_pol_monarchy_guard: {
    title: '儀仗楽隊が真顔でポップスメドレーを演奏',
    text: '{civicLandmark}前で、儀典ブラス隊が硬い行進曲を真顔の{country}名曲メドレーへ切替え割れんばかりの拍手。',
    media: { state: '伝統儀仗式典が軽妙な演奏で観客を魅了', market: '広場の珈琲売店と案内ツアー売上が上向き', tabloid: '小太鼓手は完全無表情、ただし眉だけ一度ぴくり' },
  },
  clog_pol_coalition_tea: {
    title: '夕立の下で与野党幹事が保温筒を仲良く共有',
    text: '湯気立つ{civicDrink}が党派色を和らげた——急な夕立で足止めされた{country}の対立幹事二人が軒下でスポーツ談義。',
    media: { state: '雨天休会中の温かい議会礼節が好感を集める', market: '節度ある超党派ムードが国債の安定推移を支える', tabloid: '目撃談「唯一の対立は蒸らし3分か5分かのみ」' },
  },
  clog_war_skirmish_whistle: {
    title: '国境歩哨が柵越えの迷いボールをトス返球',
    text: '{transitCorridor}の柵を越えたバレーボールを、隣国と{country}の歩哨が微笑みながら綺麗なトスで返し合った。',
    media: { state: '国境現場職員が礼儀正しい日常連絡を維持', market: '越境貨物レーンは定刻通り平穏に運行継続', tabloid: '読者「いっそ毎週日曜に本物のネットを張ろう」' },
  },
  clog_war_worldwar_archive: {
    title: '博物館が百年前の和平書簡を無料電子公開',
    text: '{heritageGuild}の有志と組み、{country}の記録官が脆い百年前の休戦書簡をスキャンし世界へ無償公開した。',
    media: { state: '歴史的和平書簡コレクションがオンライン公開', market: 'デジタル保存助成に大学横断の支援が集まる', tabloid: '色褪せた手紙の数十通が同じ結び「{foodRitual}楽しみ」' },
  },
  clog_war_blockade_cargo: {
    title: '貨物保険各社が遠方迂回チャートを微修正',
    text: '{exportGood}の取扱業者へ2頁の航路メモが到着——{country}の貨物保険会社が遠方海域演習に伴い図面を更新。',
    media: { state: '通商局が定例の対外航路安全情報を共有', market: '長距離貨物特約に軽微な季節調整が入る', tabloid: '物流担当「また蛍光ペン1本が地図上で尽きた」' },
  },
  clog_war_cyberwar_patch: {
    title: '深夜パッチで悪戯バナー貼付けを寸前阻止',
    text: '{metroHub}の眠い管理者が午前3時に{country}気象ページへパッチを当て、巨大笑顔バナー悪戯を鮮やかに阻止。',
    media: { state: '24時間IT衛生管理が円滑な行政サイトを維持', market: '基礎セキュリティ更新で保守予算は安定推移', tabloid: '翌朝キーボード横に謎の温かいパイ箱が2つ出現' },
  },
  clog_war_drone_race: {
    title: '大学レスキュー無人機チームが域内金賞',
    text: '{sportObsession}のトロフィーの隣に新栄冠——{country}の学生らが軽量救助ドローンで煙輪を抜け優勝した。',
    media: { state: '大学工学チームが捜索救助競技会で快挙達成', market: '軽量電池と民生航空電子新興が卒業生に熱視線', tabloid: '主将「滑らかな親指は裏庭のトンボ追い由来」' },
  },
  clog_war_mercenary_audit: {
    title: '警備審査会が識別バッジの透明性を強化',
    text: '改定された{bureaucracyProp}指針により、{country}の全認可民間警備員は照合可能な鮮明番号バッジ着用が必須に。',
    media: { state: '民間警備業の許認可制度が公的監視を明確化', market: '認定警備各社への顧客信頼が着実に高まる', tabloid: '商業施設警備員「光る札は駐車場でよく映える」' },
  },
  clog_war_peacekeep_band: {
    title: '帰還した医療PKO部隊を金管楽隊が出迎え',
    text: '{festival}さながらの温もり——滑走路のブラス演奏と家族の抱擁が、海外任務を終えた{country}の医療班を迎えた。',
    media: { state: '任務完遂の人道医療部隊が模範的功績で顕彰', market: '良好な国際好感度が友好国連携を後押し', tabloid: '荷物カートの運転手までリズム通りライト点滅' },
  },
  clog_war_airstrike_radar: {
    title: '新人管制官が迷子気象気球を満点で追跡',
    text: '{infraBottleneck}の上空で糸の切れた気象気球が即席実技試験となり、{country}の新人航空管制官らが見事突破。',
    media: { state: '航空管制訓練生が定例空域追跡で鮮明な手腕', market: '国内航空安全指標が域内で高水準を維持', tabloid: '脱走気球は驚いたカボチャ畑へそっと軟着陸' },
  },
  clog_war_insurgency_radio: {
    title: '高地ラジオ局に太陽光中継器を新設',
    text: '{energySource}の機材を用い、作業班が{country}の遠隔稜線へ太陽光中継器を設置。天気予報も民謡もくっきり届く。',
    media: { state: '山間渓谷で公共放送の防災耐性が大きく拡大', market: '独立型太陽光通信機器に堅調な地方需要', tabloid: '記念すべき最初のリクエスト曲で迷子山羊も発見' },
  },
  clog_war_siege_biscuit: {
    title: '防災製パン所が絶品非常食クラッカーを開発',
    text: '{foodRitual}の香辛風味を取り入れ、{country}の民間防衛製パン所が登山客も欲しがる香ばしい保存ビスケットを発売。',
    media: { state: '備蓄入替事業が栄養価と美味しさを大幅刷新', market: '行動食の共同販売が倉庫維持費の一部を相殺', tabloid: '検査官「最大の棚リスクは職員の茶菓子摘み食い」' },
  },
  clog_war_spy_pigeon: {
    title: '謎の脚環ハト、正体はレースクラブ3位選手',
    text: '{civicLandmark}の庇に舞い降りた記号脚環のふっくらハトに{country}警備が首を捻った末、愛鳩会が3位入賞鳥と判明。',
    media: { state: '定例の鳥類脚環確認がクラブ再会で円満終了', market: '地域の伝書鳩愛好団体にほのぼの注目集まる', tabloid: '事情聴取中、容疑鳥は餌皿を一粒残らず完食' },
  },
  clog_war_proxy_brief: {
    title: '外交白書が「冷静な緩和」を名文で提唱',
    text: '{bureaucracyProp}風に製本された{country}の年次外交白書が巧みな筆致で対話を促し、各国特使が一週間引用し続けた。',
    media: { state: '外交白書が平和的な地域安定方針を再確認', market: '予見可能な外交姿勢が越境通商に安心感付与', tabloid: '言語学者が第3章を「礼儀正しき含蓄A+」評定' },
  },
  clog_war_mutiny_chef: {
    title: '食堂の新シチューで駐屯地の士気が急上昇',
    text: '家庭味の{foodRitual}レシピが{country}各地の兵営大鍋へ導入され、夕食の整列が朝の起床ラッパより素早くなった。',
    media: { state: '地産地消の駐屯地給食改善が部隊士気を向上', market: '農家と食堂の直接契約が近隣産地を下支え', tabloid: '大隊長告白「今の最高褒賞はスープ一番杓子権」' },
  },
  clog_war_draft_boots: {
    title: '補給局が通気性抜群の新型編上靴を支給',
    text: '{heritageGuild}の靴職人の助言で{country}新兵用の軽量通気ブーツが完成し、靴擦れ絆創膏の発注が綺麗さっぱり激減。',
    media: { state: '人間工学に基づく靴刷新が隊員の日常負担軽減', market: '地元製革業と機能靴底メーカーが安定受注', tabloid: '退役軍人が柔らかな中敷を押し「5年遅い」と呟' },
  },
  clog_war_ceasefire_bell: {
    title: '正午の静かな三打鐘が停戦記念日を刻む',
    text: '{civicLandmark}と水辺の広場に穏やかな正午の鐘が三度響き、{country}の街が域内停戦記念日にそっと黙祷した。',
    media: { state: '慎ましやかな市民式典が地域停戦の節目を追悼', market: '持続的な平和の配当が安定した越境往来を牽引', tabloid: '三打目の瞬間、広場の鳩たちが整列隊形で離陸' },
  },
  clog_war_spacewar_laser: {
    title: '軌道追跡班が10年漂う迷子レンチを精密把握',
    text: '{sciFiTwist}の管制卓付近で、{country}解析官が10年前の紛失レンチの軌道を精査し現役衛星を余裕で迂回させた。',
    media: { state: '軌道カタログ班が稼働通信衛星の安全を堅持', market: '精密デブリ警報サービスへ商業契約が増加', tabloid: '職員の愛称は「天空で最も頑固な居候工具」' },
  },
  clog_dip_other_stamp: {
    title: '渡り鶴を讃える国際共同記念切手が発売',
    text: '{heritageGuild}の画家が手掛けた渡り鶴の共同切手が{country}と提携国の窓口に登場、夜明けから収集家の列。',
    media: { state: '共同記念切手が国境を越える野生生物を祝福', market: '記念切手シートの初動売上が好調な滑り出し', tabloid: '手紙を出す人が減り大半は即座に額縁行きへ' },
  },
  clog_dip_aid_blanket: {
    title: '有志の毛布救援トラックに隣国から一面謝辞',
    text: '{transitCorridor}を走った{country}有志の毛布満載トラックが、隣国紙の一面で温かい感謝の言葉を受けた。',
    media: { state: '草の根の人道輸送隊が温かい善隣の絆を実証', market: '慈善貨物ロジスティクスが遅延ゼロで円滑完了', tabloid: '帰りの荷台は空——のはずが返礼の林檎で満杯' },
  },
  clog_dip_embassy_garden: {
    title: '文化の日に各国大使館の薔薇園を一般開放',
    text: '{civicDrink}の香りが鉄門を越えて漂う週末、{country}の領事館群が満開の薔薇庭園を市民へ心地よく開放した。',
    media: { state: '外交公館の庭園開放が寛いだ文化交流を促進', market: '地元園芸店と週末街歩きツアーが緩やかに活況', tabloid: '庭師長がアブラムシ対策伝授で大使超えの自撮り' },
  },
  clog_dip_extradition_desk: {
    title: '法務事務官らの合意で公証書類が半減',
    text: '分厚い{bureaucracyProp}の重さが半分に——{country}と提携国の法務担当が相互認証チェックリストを承認した。',
    media: { state: '越境公証手続きの簡素化で市民の事務負担減', market: '国際契約の認証手数料が着実に低下傾向', tabloid: '郵便秤「領事館封筒が急に200g痩せました」' },
  },
  clog_dip_bloc_plug: {
    title: '充電器プラグ規格の統一に旅行者が大歓声',
    text: '{transitCorridor}沿いの各駅で歓声——{country}と近隣諸国がついに共通の旅行用充電プラグ規格へ完全統一。',
    media: { state: '電源コネクタ規格統一が域内移動の利便性向上', market: '電子機器周辺メーカーが単一金型へ順調集約', tabloid: '各家庭の「謎ACアダプタ絡まり引き出し」が伝説化' },
  },
  clog_dip_sports_cheer: {
    title: 'U-20フットサル代表が終了間際同点で突破',
    text: '熱狂する{sportObsession}ファンが総立ち——{country}の青年代表がロスタイム弾で劇的な予選突破を決めた。',
    media: { state: '青年代表の健闘と快活な試合運びに温かい称賛', market: '深夜飲食店と代表ユニフォーム売上が一時上昇', tabloid: '守護神「最後の好セーブは反射神経と大盛朝食」' },
  },
  clog_dip_debtswap_tree: {
    title: '監査団が流域植樹100万本目の活着を確認',
    text: '乾いた{climateStress}の斜面が緑へ転換——{country}のグリーン債協定下で100万本目の苗木活着が公式確認された。',
    media: { state: '検証済み植林の節目が環境金融の信頼を強化', market: '政府環境債に腰の据わった機関投資家需要', tabloid: '100万本目の苗に幹より背の高い祝賀リボン装着' },
  },
  clog_dip_refugee_bakery: {
    title: '移住者の創作パン屋に夜明けから陽気な行列',
    text: '{marketHub}の角で新住民のパン屋が異国の香辛料を{country}の伝統生地へ練り込み、日の出前から行列を呼んだ。',
    media: { state: '開かれた商店街が新住民の起業定着を後押し', market: '地域の職人系食品露店が底堅い活力を示す', tabloid: '看板のカルダモン塩ねじりパンは毎朝8時5分完売' },
  },
  clog_dip_patent_open: {
    title: '大学が陶器製浄水フィルター設計を無償公開',
    text: '{heritageGuild}の陶芸技術と微細孔研究を融合し、{country}の大学が安価な浄水フィルター設計図を世界へ開放。',
    media: { state: '公的研究機関が実用的な低価格浄水技術を共有', market: 'オープン工学の姿勢が国際研究助成の好感獲得', tabloid: '論文1行目の謝辞「階下の陶工様、粘土感謝」' },
  },
  clog_dip_spyswap_chess: {
    title: '静かな握手で数カ月の鞄取り違えが落着',
    text: '{metroHub}ターミナルの短い握手で、{country}と相手公館の数カ月に及ぶ伝令トランク取り違えが穏便解決。',
    media: { state: '専門の領事担当が定例手荷物手違いを円滑解消', market: '通常の二国間渡航および通商業務は支障なし', tabloid: '噂の中身は礼服と「絶対に譲れぬ特製ソース瓶2本」' },
  },
  clog_tech_bci_music: {
    title: '病院実証で麻痺のある作曲家が新曲初演',
    text: '{civicLandmark}近くの病院で、体に麻痺のある{country}作曲家が非侵襲ヘッドバンドで温かい和音を初演した。',
    media: { state: '支援医療技術が芸術表現の新たな地平を拓く', market: '非侵襲リハビリ機器へ慈善研究資金が流入', tabloid: '5分間の拍手に厳格な院長までそっと目頭を拭う' },
  },
  clog_tech_battery_bus: {
    title: '静音電動バスが黒煙の旧路線と世代交代',
    text: '刷新された{transitMode}路線に無音の電動バスが登場し、{country}の並木道では歩道の会話も囁き声で届くように。',
    media: { state: 'クリーン交通刷新が街頭騒音と排ガスを抑制', market: '車庫充電器と電動バス保守業が堅調稼働', tabloid: '歩行者唯一の課題「忍者級の静かさに耳を澄ませ」' },
  },
  clog_tech_agri_bee: {
    title: '巣箱マイクが羽音変化でダニを2週前検知',
    text: '{exportGood}の花咲く傍ら、極小マイクが羽音の高低変化を捉え{country}養蜂家へ2週間早く異変を通知した。',
    media: { state: '省電力農業センサーが貴重な送粉昆虫を保護', market: '農協向け音響センサーキットの普及が順調', tabloid: '養蜂家「毎朝ミツバチの『発声検診』が日課に」' },
  },
  clog_tech_print3d_bench: {
    title: '再生キャップ3D印刷ベンチが座り心地首位',
    text: '{youthTrend}の若手設計陣が再生ボトル蓋から波型ベンチを印刷し、{country}広場の試験で鉄製ベンチに勝利。',
    media: { state: '再生樹脂家具が自治体廃棄物へ新たな命を付与', market: '循環型の街路家具入札へ新規予算が緩やか増', tabloid: '高評価理由「7月に火傷せず1月に凍らぬ座面」' },
  },
  clog_tech_clone_orchid: {
    title: '研究所が希少な断崖蘭数百株を野生復帰',
    text: '{heritageGuild}の植物画家と協力し、{country}の研究所が激減していた断崖蘭数百株を本来の岩壁へ戻した。',
    media: { state: '域外保全からの植物復帰が在来多様性を強化', market: '植物園入園券とエコツアー需要が緩やかに上昇', tabloid: '保護官は正確な岩棚位置を従兄弟にも極秘厳守' },
  },
  clog_tech_nano_window: {
    title: '自己洗浄遮熱ガラスが8月の冷房代を抑制',
    text: '{metroHub}のオフィス2棟が自己洗浄型の遮熱ガラスを試行し、{country}の盛夏8月も冷房メーターが終始穏やか。',
    media: { state: 'スマート外装ガラスが手軽な都市省エネを実現', market: '商業ビルの窓改修業者に照会件数が増加', tabloid: '窓拭き職人「作業が楽になり景色鑑賞の余裕」' },
  },
  clog_wrd_meme_sign: {
    title: '高速電光掲示板の親父ギャグが運転手に人気',
    text: '{transitCorridor}上の掲示板が「急ぐな、家に{foodRitual}が待つ」と表示し、{country}運転手の心を鷲掴み。',
    media: { state: '親しみやすい安全標語が記憶定着率を押し上げ', market: '連休中の軽微な追突保険請求が同路線で微減', tabloid: '読者「同じ名文家を納税督促状にも起用せよ」' },
  },
  clog_wrd_timezone_watch: {
    title: 'うるう秒の調整忘れで時計塔が正午を2回打鐘',
    text: '{civicLandmark}高層の校正ピン忘れで{country}に正午の鐘が二度響き、全員へ60秒間の昼休みボーナスが贈られた。',
    media: { state: '機械式時計保守班が迅速に精密調律を完了', market: '電子決済の時刻印には一切の影響なしと確認', tabloid: '驚いた鳩が途中で離陸し一周して照れくさく着地' },
  },
  clog_wrd_ghost_skate: {
    title: 'スケーター団が静かな吹抜けをレトロリンクに',
    text: '{youthTrend}の元気な愛好家らが{country}の閑散大理石ホールを借り週末ローラディスコを開き、周囲の店も活気回復。',
    media: { state: '創造的ポップアップ賃貸が遊休吹抜けへ温もり', market: 'ローラースケートと近隣飲料売店が急回復', tabloid: '三晩見守った夜間警備員も遂に自分用膝当て購入' },
  },
  clog_wrd_bird_crow: {
    title: '賢い公園カラスが紙くずと落花生を物々交換',
    text: '{marketHub}の芝生に置いた給餌器で、{country}のカラスが2日で「紙切れ1枚＝落花生2粒」を完全習得した。',
    media: { state: '遊び心ある動物装置がゴミ拾いの好話題を喚起', market: '体験型科学展示で週末の公園来訪者が増加', tabloid: '1枚の切符を10片に千切る猛者が現れ投入口改良' },
  },
  clog_wrd_ufo_lantern: {
    title: '夜空の発光三角形、正体は凧揚げ愛好会',
    text: '夜の{mediaTrope}が円盤特報寸前——実際は{country}の凧クラブが発光提灯の編隊飛行を練習していただけだった。',
    media: { state: '航空局が夜間凧クラブへ事前届出を優しく周知', market: 'LEDスタント凧と発光糸のネット売上が好調', tabloid: '会長は丁寧に謝罪した直後「土曜8時も観覧歓迎」' },
  },
  clog_wrd_aicult_poem: {
    title: '街角の占い端末が優しい三行詩へ路線変更',
    text: '{marketHub}のアーチ下でジョーク端末が厳しい説教を卒業し、{country}の歩行者へ休息を勧める三行詩を配り始めた。',
    media: { state: '穏やかなデジタル街角芸術が都心に彩りを添える', market: '小銭式の対話端末売上が着実に上向き推移', tabloid: '疲れた職員が韻を踏む紙を3枚引き花束を買帰宅' },
  },
  clog_wrd_sleeptax_owl: {
    title: '星空配慮の街灯笠で裏庭に天の川が復活',
    text: '{metroHub}外縁の街灯に下向き遮光フードが装着され、{country}の子供たちが裏庭からくっきり天の川を指差した。',
    media: { state: '遮光街灯が防犯安全性と夜空生態系を両立', market: '指向性低眩光LED照明の更新が円滑に進捗', tabloid: '混乱していた夜鳴き小鳥もようやく定時就寝へ' },
  },
  clog_wrd_emoji_plaque: {
    title: '路線図の静音車両アイコンに居眠り猫を採用',
    text: '{transitMode}の新掲示で静音車両に「シーッ」と眠る猫を描いたところ、{country}車内の私語が8デシベル減少。',
    media: { state: '親しみやすい乗客案内表示が温かい好評を獲得', market: '七宝焼の静音猫ピンバッジが窓口で飛ぶ売れ行', tabloid: '厳罰10条より効く——誰も印刷猫を起こせぬ心理' },
  },
  clog_wrd_heist_key: {
    title: '行方不明の絵画、コート掛けの裏から発見',
    text: '{heritageGuild}の一瞬の騒動が笑顔に——紛失とされた{country}の小風景画が館長の冬コート掛け裏に立て掛けてあった。',
    media: { state: '美術館が額装保管室の内部台帳管理を刷新', market: '愉快な誤報効果で週末の来館者数が小幅増加', tabloid: '赤面の館長が夜警全員へ1週間{civicDrink}奢り' },
  },
  clog_wrd_weather_rainbow: {
    title: '二重の虹が白熱ダービーを1分間だけ中断',
    text: '{sportObsession}の激戦中、天気雨の空に鮮やかな二重虹が架かり、{country}の敵味方ファンが揃って写真撮影。',
    media: { state: '週末ダービー戦が温かなスポーツ精神で閉幕', market: '中継リプレイと観戦記念品が心地よい伸び', tabloid: '主審「景勝気象中断」として追加時間1分を宣告' },
  },
  clog_wrd_botstrike_roomba: {
    title: '清掃ロボが大道芸人の終演まで静かに周回',
    text: '{civicLandmark}の石畳で観客に囲まれた清掃ロボが、{country}のアコーディオン奏者の周囲を最終和音まで礼儀正しく周回。',
    media: { state: 'スマート清掃機のセンサーが人混み安全回避実証', market: '芸人の投げ銭帽と広場カフェ席が嬉しい賑わい', tabloid: '観客議論「靴を避けたのかワルツが好きなのか」' },
  },
  clog_wrd_moon_cake: {
    title: '月面クレーター模様の焼菓子が分点の大ヒット',
    text: '{foodRitual}の熟練菓子職人がクレーター型押しのサクサク菓子を焼き上げ、{country}各地の店頭で正午前に完売。',
    media: { state: '宇宙モチーフの楽しい製菓が老舗店を活性化', market: '季節限定の贈答缶が街の洋菓子売上を牽引', tabloid: '食通「北の海から齧るか南の縁か」を深刻討論' },
  },
  clog_wrd_vintage_tram: {
    title: '復元木造路面電車の環状運行が即満席',
    text: '{transitMode}愛好家が歓喜——復元されたマホガニー木造電車が鐘を鳴らし、{country}の三世代家族を乗せて快走。',
    media: { state: '歴史的路面電車の記念運行が週末行楽を彩る', market: '日曜レトロ乗車券は3週先まで完売続き', tabloid: '車掌が硬券を切る真鍮音があまりに映画的と評判' },
  },
  clog_wrd_bunker_cheese: {
    title: '廃止トンネルで熟成したチーズが国際金賞',
    text: '{heritageGuild}の目利き酪農家が{country}の涼しい旧丘陵トンネルを賃借し、初仕込みの一玉で見事世界金賞を獲得。',
    media: { state: '遊休地下空間が生産的な食文化拠点へ再生', market: '職人熟成乳製品と洞窟試飲会が予約満杯', tabloid: '唯一の副作用：北換気口付近に漂う芳醇なチーズ風' },
  },
  clog_dis_other_rainbow: {
    title: '豪雨前に住民有志が側溝の落ち葉を一掃',
    text: '{climateStress}警報を受け、{country}の住民らが縁石の排水溝から落ち葉を掻き出し、夜の豪雨から全店舗を守った。',
    media: { state: '草の根の街区チームが地域の豪雨耐性を底上げ', market: '路面店舗が高額な浸水損害請求を未然回避', tabloid: '作業後は乾いた靴下で熱い{foodRitual}を囲み乾杯' },
  },
  clog_pol_election_dog: {
    title: '投票所前の「お利口わんこ」写真がSNS席巻',
    text: '{civicLandmark}の投票所入口で飼い主を待つ犬たちが、{country}の選挙日を尻尾揺れる全国パレードへと変えた。',
    media: { state: '各投票所で終日穏やかで礼節ある投票が進行', market: 'ペット用蝶ネクタイと朝の珈琲売上が好調増', tabloid: '小帽姿のコーギーが非公式「最冷静立会人」に' },
  },
  clog_pol_lobby_badge: {
    title: '来訪者記録の公開で議会カフェが急に静穏',
    text: '{civicDrink}の日次注文が急減——{country}議会が廊下の来訪者受付カレンダーを即時公開し始めた週の出来事だ。',
    media: { state: '定例の来訪者記録開示が計画通り円滑運用', market: '渉外コンサル各社が正式届出ルールへ素早く適応', tabloid: '店員「今の常連は雨宿り中の記者さんだけです」' },
  },
  clog_pol_surv_lens: {
    title: '個人情報監督官が期限切れ街頭映像を消去',
    text: '{bureaucracyProp}へ署名した{country}のプライバシー保護官が、3年経過の交通映像定例消去に立ち会い好評を得た。',
    media: { state: 'データ保持監査が法定の個人情報期限を厳守', market: '自治体サーバ室がスッキリ保存容量を回復', tabloid: '市民歓喜「寝癖のままパン屋へ走った映像が消滅」' },
  },
  clog_pol_whistle_box: {
    title: '目安箱の投書で未使用FAX80回線を解約',
    text: '{satireTitle}さえ目を丸くした——庁舎の匿名提案箱の一言で、{country}は埃まみれのFAX80回線分の月額を節約。',
    media: { state: '庁内の倹約提案が旧来型間接経費を着実削減', market: '小さな事務費節約が市民向け事業財源を捻出', tabloid: '最古機の最終印刷は壁掛け暦の発注確認書だった' },
  },
  clog_war_navy_beacon: {
    title: '百年石造灯台が太陽光LEDへ鮮やか換装',
    text: '{energySource}の電池を用い、{country}の百年石造航路標識が鮮明な太陽光LED電球へ刷新、到達距離も大幅延伸。',
    media: { state: '環境改修が歴史標識を保全しつつ視認性を強化', market: '高耐久マリン太陽光光学器に港湾から照会増', tabloid: '元灯台守「光は明るいが灯油の匂いは少し恋しい」' },
  },
  clog_tech_gene_vault: {
    title: '種子ライブラリーが10万品種目を低温封印',
    text: '{heritageGuild}の長老らが見守る中、{country}の低温保存庫が10万番目となる在来作物品種を安全に封印した。',
    media: { state: '国家種子庫の節目が長期食料基盤を力強く補強', market: '頑健な在来作物遺産が将来の農学研究を下支え', tabloid: '記念の10万番目は祖母秘蔵の紫甘豆の一袋だった' },
  },
  clog_wrd_collapse_zine: {
    title: '真顔の同人誌が「最高の妄想ベンチ」格付け',
    text: '{mediaTrope}から派生したホチキス留めの風刺冊子が、{country}の公園ベンチ30脚を日差し角度と静けさで厳正評価。',
    media: { state: '軽妙な地域小冊子が肩の抜けた市民の粋を表現', market: '独立系書店と公園珈琲カートが週末特需を享受', tabloid: '首位「静寂ベンチ」に日曜正午20人の待機行列' },
  },
  clog_wrd_cat_station: {
    title: '駅長トラ猫が自動改札機の上でぐっすり昼寝',
    text: '{transitMode}の通勤客が{country}のラッシュ時にそろり抜き足——2番改札で丸くなる大柄トラ猫を起こさぬよう配慮。',
    media: { state: '愛される駅マスコットが朝の通勤に柔らかな彩り', market: '限定肉球デザイン交通カードが30分で完売', tabloid: '駅員「報酬は厳格に魚おやつ缶・月2缶のみ」' },
  },
};

export default EVENT_SKELETONS_LOGS;
