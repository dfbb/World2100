/**
 * Resource-tag event skeletons: 20 choice + 20 ambient log (40 keys, ja).
 * Strictly uses RESOURCE_PACKS slots and reads naturally across all 6 tags including landlocked.
 */
export const EVENT_SKELETONS_RES = {
  // --- 20 Resource Choice Skeletons ---
  res_dis_typhoon_berth: {
    title: '季節性の嵐が物流ハブを直撃寸前',
    text: '{chokePoint}で猛烈な強風により{crisisTrigger}が発生し、{country}と{exportPartner}を結ぶ回廊が逼迫。重厚な防壁を築くか、内陸倉庫へ備蓄を移すか。',
    media: { state: '運輸司令部が物流拠点の暴風警戒態勢を発動', market: '防壁用セメントと内陸緩衝倉庫の賃料が上昇', tabloid: '「{folkSaying}」と配車係も室内で合羽姿' },
    options: {
      opt_a: { label: '重厚な高潮・浸水防壁を整備する', outcome: '補強壁が連続する嵐を涼しい顔で弾き返し、{localLobby}は安眠を得た。' },
      opt_b: { label: '主要貨物を内陸倉庫へ事前退避する', outcome: '店頭在庫は安上がりに保たれたが、嵐の後の転送トラックが不眠不休に。' },
    },
  },
  res_dis_drought_basin: {
    title: '流域の渇水が輸出と水道を圧迫',
    text: '{geoFeature}一帯の貯水位が数カ月連続で低下し、{country}国内に焦燥が広がる。灌漑メーターの配給制か、太陽光駆動の造水・再生施設か。',
    media: { state: '水利局が節水計画と非常用バックアップを公表', market: 'スマート計量器や循環造水関連に買い集まる', tabloid: '野菜の洗い水まで花壇当番へ正式昇格する家庭続出' },
    options: {
      opt_a: { label: '灌漑と工場の取水メーターを制限', outcome: '中核生態系は潤いを保ったが、{localLobby}は細い割当枠に渋面。' },
      opt_b: { label: '太陽光循環・造水プラントへ投資', outcome: '蛇口が再び歌い技術力も向上——横に堂々たる請求書が添えられた。' },
    },
  },
  res_dis_tsunami_buoy: {
    title: '域内地震で広域監視網が同時警報',
    text: '{exportPartner}方面の回廊付近で強い揺れが走り、{country}と{geoFeature}の共同監視網が鳴動。センサーブイを増設するか、高台避難公園を拡充するか。',
    media: { state: '地震・水文チームがリアルタイム警報データを共有', market: '警報ブイ機器と防災緑地整備の予算が拡大', tabloid: '避難訓練でインコの籠を抱えた店主が坂道最速記録' },
    options: {
      opt_a: { label: '広域共有の監視センサーブイを敷設', outcome: '数分の先行警報が国際的称賛と科学界の静かな誇りを呼び込んだ。' },
      opt_b: { label: '高台の緑地避難パークを拡充する', outcome: '晴天時は穏やかな散歩道、警報時は即席の安全テラスとして機能。' },
    },
  },
  res_dis_locust_belt: {
    title: '暖風がバッタの大群を谷へ押し流す',
    text: '{geoFeature}の上空で監視班が巨大な飛蝗群を捕捉。{country}の穀倉と{asset}拠点へ接近中——航空生物散布に踏み切るか、農家補償券を出すか。',
    media: { state: '病害虫対策班が域内連携で飛蝗迎撃を調整', market: '生物農薬株と穀物スポット相場が小幅に反応', tabloid: '百万匹を睨む案山子が明らかに薄給そうな表情' },
    options: {
      opt_a: { label: 'ピンポイントの航空生物散布を実施', outcome: '主力作物は無事にサイロへ到達。生垣の虫たちは暫く身を潜めた。' },
      opt_b: { label: '農家への補償券と環境罠を支援', outcome: '農家の経営と土壌は守られたが、四半期収穫はわずかに目減り。' },
    },
  },
  res_dis_oilspill_slick: {
    title: '燃料輸送船が主要回廊で油漏れ',
    text: '{chokePoint}付近で接触事故を起こした燃料輸送便から油が流出、{country}の水系と連携漁場を脅かす。厳格な浄化信託を課すか、迅速再開か。',
    media: { state: '応急回収船が流出海域にオイルフェンスを展開', market: '船体保険料と吸着マット関連銘柄が上昇', tabloid: '{localLobby}と環境ボランティアが珍しく同時に深呼吸' },
    options: {
      opt_a: { label: '厳格な浄化保証金と一時航行停止', outcome: '澄んだ水と救われた水鳥で国際評価が上昇。荷主は遅延料を支払った。' },
      opt_b: { label: '速攻で回収し基幹回廊を即再開', outcome: '通行料収入はほぼ無傷。一方、生態学者は渋い顔で採水瓶を並べた。' },
    },
  },
  res_dis_dam_silt: {
    title: '堆積土砂が水力発電出力を削ぐ',
    text: '{geoFeature}の奥地で長年の上流土砂が{country}のタービン効率を低下させた。大掛かりな浚渫と改修か、分散型の小水力堰を導入するか。',
    media: { state: '電力・ダム技術陣が浚渫と小水力案を比較検討', market: '大型浚渫船と小型水車メーカーが入札で競合', tabloid: '浚渫砂があまりに上質でビーチバレー場転用案が浮上' },
    options: {
      opt_a: { label: '貯水池を浚渫し大型水車を改修', outcome: '基幹出力が力強く回復。舞い上がった底泥に魚たちは一瞬驚いた。' },
      opt_b: { label: 'モジュール式の流込小水力堰を増設', outcome: '魚道は快調で電源も分散。巨大ダム級の派手さはないが手堅い。' },
    },
  },
  res_dis_glacier_melt: {
    title: '雪線後退で不安定な氷河湖が拡大',
    text: '{geoFeature}の高所で急速な融雪が脆弱な氷河湖を形成し、{country}流域の上流に迫る。いまサイフォン排水管を通すか、国際研究保護区に指定するか。',
    media: { state: '高山水文班が季節性氷河湖の堤体監視を強化', market: '耐寒排水管と気象ビーコンの受注が伸びる', tabloid: '山頂の強風では麺の蓋を押さえる石が二個要ると測量員' },
    options: {
      opt_a: { label: '制御式サイフォン放流管を敷設', outcome: '整然と計算された排水路の下、下流の谷間は安堵の息をついた。' },
      opt_b: { label: '国際気候研究の保護区を創設する', outcome: '世界水準の観測記録と環境威信が急上昇。開発業者は迂回した。' },
    },
  },
  res_dis_coral_bleach: {
    title: '高水温スパイクが共有礁域を直撃',
    text: '{exportPartner}寄りの浅瀬で暖流が停滞し、{country}と共有する水中保護区が白化危機に。観光船を一時休航させるか、耐熱珊瑚の苗床を育てるか。',
    media: { state: '広域海洋監視機関が高水温保護区警報を発出', market: '観光チャーター業と水生バイオ研の明暗が分かれる', tabloid: '潜水ガイドが陸上写真講座を開講、魚にも有休が必要と' },
    options: {
      opt_a: { label: '商業観光船を休航し礁域を休養', outcome: '自然群落がゆっくり鮮やかさを回復。{localLobby}は帳簿を睨む。' },
      opt_b: { label: '耐熱ポリプ苗床の再生計画に投資', outcome: '高コストながらタフな育成株が観光と生態系の双方を支えた。' },
    },
  },
  res_econ_energy_grid: {
    title: '資源価格の乱高下が工場電力代を直撃',
    text: '{crisisTrigger}のさなか燃料市況が荒れ、{country}の産業電力料金が激震。複数年の固定供給契約を結ぶか、系統用蓄電池の導入を前倒しするか。',
    media: { state: 'エネルギー規制当局が燃料価格変動の緩衝策を検討', market: '長期供給契約勢と大型蓄電池SIで評価が二分', tabloid: '工場長が朝の空模様より先に燃料先物表を見る日課に' },
    options: {
      opt_a: { label: '複数年の固定供給契約を締結する', outcome: '電気代は穏やかに凍結し国庫も潤うが、脱炭素は足踏み状態。' },
      opt_b: { label: '系統用大型蓄電池の整備を加速', outcome: 'クリーン給電がピークを見事に平滑化。国庫の財布は引き締まった。' },
    },
  },
  res_econ_infra_corridor: {
    title: '輸送ボトルネックが輸出車列を足止め',
    text: '{chokePoint}沿いに数キロのトラック渋滞が常態化し、{country}から{exportPartner}への出荷が遅延。重貨物道路を拡幅するか、専用貨物鉄道を電化するか。',
    media: { state: '運輸省が主力輸出ルートの輸送力増強案を審議', market: '道路舗装大手と鉄道電化関連の入札期待が上昇', tabloid: '待機運転手たちが10分で絶品鍋麺を作る技を完成' },
    options: {
      opt_a: { label: '重トラック用幹線道路を迅速拡幅', outcome: '車列が勢いよく流れ生産も上向くが、砂塵と排ガスも増量。' },
      opt_b: { label: '専用の貨物支線鉄道を電化整備', outcome: '初期投資は重いものの、静かな列車一本が百台のトラックを代替。' },
    },
  },
  res_econ_port_automation: {
    title: 'コンテナヤードが処理限界へ接近',
    text: '{asset}周辺でガントリークレーンが連日フル稼働し、{country}の荷役が限界寸前。夜間無人クレーンを導入するか、労組の第2夜勤班を新規雇用するか。',
    media: { state: '拠点管理局が処理能力向上と雇用計画を精査', market: '自動クレーン制御ソフトと運営株が堅調に推移', tabloid: '熟練運転手いわく「機械はまだワイヤーの疲れ音を聴けぬ」' },
    options: {
      opt_a: { label: '高速な夜間自動クレーンを導入', outcome: '荷役記録が一夜で塗り替わると同時に、門前には抗議横断幕が並んだ。' },
      opt_b: { label: '労組の第2夜勤シフトを増員育成', outcome: '安定した好待遇の雇用が地元を沸かせ、処理速度も穏やかに向上。' },
    },
  },
  res_econ_fund_reserve: {
    title: '政府系資源基金が大台を突破',
    text: '{asset}の収益に支えられ、{country}の政府貯蓄基金が節目の残高へ到達。海外の国際指数で分散運用するか、国内の公立学校と研究室に投じるか。',
    media: { state: '基金理事会が規律ある運用益と資産配分を報告', market: '国際運用会社が景気平準化ルールを高く評価', tabloid: '「{folkSaying}」と識者、親たちはまず教室に冷房をと要求' },
    options: {
      opt_a: { label: '海外の分散インデックスで運用', outcome: '複利が滑らかに積み上がり格付も拍手。ただ庶民には少し遠い話。' },
      opt_b: { label: '運用益を学校と科学実験室へ配分', outcome: '明るい理科棟に家庭は大喜び。運用担当は逸失利息を惜しんだ。' },
    },
  },
  res_econ_mining_royalty: {
    title: '地質調査隊が深部の重要鉱脈を発見',
    text: '{geoFeature}の地下深部で試錐ドリルが有望な重要鉱物脈に命中し、{country}が沸く。採掘権を即競売にかけるか、域内精錬所の併設を義務付けるか。',
    media: { state: '地質調査局が深部鉱脈の品位と環境基準を検証', market: '国際鉱山大手と電池合金精錬勢が入札案を準備', tabloid: '試掘祝賀会の数時間後、街道沿い宿の宿泊料が早速一割高' },
    options: {
      opt_a: { label: '迅速に採掘コンセッションを競売', outcome: '巨額の契約金が国庫を即潤す。識者は原石輸出を少し惜しんだ。' },
      opt_b: { label: '域内精錬プラント建設を義務付け', outcome: '初期負担は重いが、熟練の合金加工職が腰を据えて根付いた。', originTitle: '{geoFeature}の域内精錬所' },
    },
  },
  res_econ_harvest_silo: {
    title: '歴史的大豊作で地域のサイロが満杯',
    text: '{geoFeature}を潤した恵みの雨で記録的豊作となり、{country}の集荷場が溢れかえる。即座にスポット輸出を解禁するか、冷蔵緩衝サイロを増設するか。',
    media: { state: '農務・通商部局が過去最大の季節穀物流通を調整', market: '即時輸出枠と低温貯蔵庫メーカーに関心集中', tabloid: '農家の笑顔が眩しすぎ、牽引台車まで黄金色の袋で満席' },
    options: {
      opt_a: { label: '迅速なスポット輸出出荷を認可', outcome: '外貨が勢いよく流入する一方、国内の店頭価格はやや強含み。' },
      opt_b: { label: '冷蔵物流と緩衝穀物サイロを拡充', outcome: '適度な設備費で端境期の棚は安定し、家計にも優しい相場に。' },
    },
  },
  res_econ_tourism_cap: {
    title: 'SNS沸騰で景勝トレイルが観光客の列',
    text: '{geoFeature}の絶景が話題を呼び{country}の遊歩道が満員御礼。{localLobby}と環境団体が対立する中、エコ入域上限を設けるか、高級拠点を開くか。',
    media: { state: '観光局が脆弱な景勝ルートでの入域調整を検討', market: '高級ロッジと認定エコガイドが枠配分を注視', tabloid: '山頂で二時間並び、自撮り時間はわずか十五秒の白熱戦' },
    options: {
      opt_a: { label: '1日当たりのエコ許可上限を導入', outcome: '鳥の声と国際的品格がすぐ戻った。土産店のレジ音は控えめに。' },
      opt_b: { label: '拡張型の高級ビジター拠点を開設', outcome: '売上と税収が急伸する裏で、清掃員は二倍シフトで奮闘。' },
    },
  },
  res_dip_border_rail_gauge: {
    title: '隣国が国境鉄道の統一軌間直通を提案',
    text: '{chokePoint}での積替えに毎回半日を要するため、隣国が{country}へ統一軌間の直通線を打診。共同出資で電化直通するか、手作業の積替拠点を守るか。',
    media: { state: '合同運輸委員会が国境鉄道の軌間統一案を審査', market: '鋼鉄レール供給元と域内フォワーダー株が上昇', tabloid: 'ホームの茶売りが「直通だと軽食休憩は消えるの？」と質問' },
    options: {
      opt_a: { label: '統一軌間の直通電化鉄道を共同建設', outcome: '貨物が{exportPartner}へ一直線に疾走。タカ派は関所の錠を惜しんだ。' },
      opt_b: { label: '現行の手動国境積替ヤードを維持', outcome: '地元の荷役雇用と検問態勢は盤石。荷主は腕時計を睨み続ける。' },
    },
  },
  res_dip_maritime_eez: {
    title: '共有漁場に遠洋トロール船団が出没',
    text: '{exportPartner}との共有水域で{country}の漁獲権付近を他国船がかすめる事案が頻発。多国間の漁獲枠協定を結ぶか、監視ビーコンと巡視艇を増強するか。',
    media: { state: '外務・水産部局が域内ルールの順守を呼びかけ', market: '漁獲割当権と水上追跡ビーコン需要が高まる', tabloid: '漁師いわく「魚は点線を読まぬ、揉めるのは人間だけ」' },
    options: {
      opt_a: { label: '多国間の共同漁獲枠条約に署名', outcome: '資源回復と外交称賛を獲得。タカ派はもう少し強気な姿勢を望んだ。' },
      opt_b: { label: '合同巡視艇と監視ビーコンを増強', outcome: '違法操業が急減し国内は拍手。外交団は硬めの覚書を交わした。' },
    },
  },
  res_dip_canal_toll: {
    title: '渇水で共有水路・閘門に長蛇の列',
    text: '{chokePoint}の閘門で水位低下が続き、{country}経由で{exportPartner}へ向かう船団が滞留。優先通過枠を競売するか、先着平等の外交列を守るか。',
    media: { state: '水路管理局が季節渇水に伴い通航枠を調整', market: '優先通過枠相場と域内運賃指標がじわり上昇', tabloid: '待機80番の船長「船体を丸ごと塗り直す余裕ができた」' },
    options: {
      opt_a: { label: '限定数の優先急行スロットを競売', outcome: '国庫に臨時の通航料が舞い込む一方、小国からは冷ややかな書簡。' },
      opt_b: { label: '先着順・一律料金の条約列を堅持', outcome: '外交的信頼は曇りなし。予算担当官は少し遠くを見つめた。' },
    },
  },
  res_tech_ocean_city_deck: {
    title: 'モジュール式浮体デッキに初期出資案',
    text: '{era3Dream}へ近づく一歩として、出資団が{country}に{geoFeature}の広水域や提携湾での浮体デッキ実証を提案。研究拠点か、自由貿易特区か。',
    media: { state: '工学評議会がモジュール式浮体基盤案を審査', market: '複合ポンツーン製造と特区ファンドが動意づく', tabloid: '読者の最大関心事は「波の強い火曜に熱い麺汁は揺れるか」' },
    options: {
      opt_a: { label: '開かれた海藻・環境研究デッキに', outcome: '公開成果と緑の称賛が世界各地の研究室から次々と届いた。' },
      opt_b: { label: '機動力ある自由貿易特区を指定', outcome: '資金と商談が急増する傍ら、本土都市は税制競争に目を光らせた。' },
    },
  },
  res_wrd_cable_shark: {
    title: '海底光ファイバーを錨と魚がかじる',
    text: '{exportPartner}と{country}を結ぶ対外海底ケーブルが、引き摺られた錨と好奇心旺盛な魚に被覆を傷つけられ瞬断。重装甲の二重環か、音響ブイか。',
    media: { state: '通信各社が迂回回線へ円滑切替、影響は軽微', market: '装甲ケーブル敷設船と音響警告ブイに新規受注', tabloid: 'ゲーマー達は金曜の大型更新を魚が噛み切ったと主張' },
    options: {
      opt_a: { label: '重装甲の二重バックアップ環を敷設', outcome: '回線は盤石の堅牢さを獲得し、{globalNiche}の通信網を強化。' },
      opt_b: { label: '浮上式の無線センサー警報ブイ配備', outcome: '走錨を即座に検知し、光ファイバーに触れる前に警報が鳴る体制に。' },
    },
  },

  // --- 20 Resource Ambient Log Skeletons ---
  rlog_dis_fire_break: {
    title: '住民有志が乾燥回廊の防火帯を整備',
    text: '{chokePoint}の先で週末ボランティアが枯れ草を刈り美しい防火帯を完成。通過する{country}の貨物便が感謝の警笛を鳴らした。',
    media: { state: '季節性の回廊除草・防火帯整備が予定通り完了', market: '主力資源輸送路の秋季安全性評価が改善', tabloid: '配られた弁当が絶品すぎて隣郡からも応援志願が殺到' },
  },
  rlog_war_arms_depot: {
    title: '回廊点検で最新レーダー柱を増設',
    text: '{megaproject}沿いに監査班がスマート気象・物流レーダー柱を稼働させ、{country}の24時間運行管制の精度が一段向上。',
    media: { state: '戦略輸送回廊の定例センサー更新が滞りなく完了', market: '監視精度向上を受け長距離貨物保険業界が安心感', tabloid: '点滅する赤い柱頭が早くも運転手たちの喫茶目印に' },
  },
  rlog_dip_treaty_water: {
    title: '資源共有協定の年次審査が穏便終了',
    text: '{exportPartner}の代表団と{country}の事務官が年次の資源共有見直しを穏やかな午後のうちに完了。荒い声は一度も上がらず。',
    media: { state: '域内資源プロトコルの定例点検が円満に終了', market: '予見可能な二国間規則が越境荷主に安心感を提供', tabloid: '会合後のデザート茶会の方が本会議より二十分長かった' },
  },
  rlog_dip_expo_craft: {
    title: '国際見本市パビリオンで地元風土を展示',
    text: '{globalNiche}を前面に出した{country}館が鉱石コアや郷土軽食、精巧な{geoFeature}模型で盛況を博した。',
    media: { state: '国際展示会で自国の地形資源と特産品を好調発信', market: '海外バイヤーから現地視察の予約が相次ぐ', tabloid: '極小の貨物列車模型が親子連れを三十分足止め' },
  },
  rlog_tech_bio_algae: {
    title: '藻類試験池が塩水を農業肥料へ変換',
    text: '{asset}の隣に並ぶ鮮やかな緑の試験池で、耐塩性藻類が{country}の鉱物かん水をクリーンな農作肥料へ転化させた。',
    media: { state: '実証バイオ池が産業かん水の循環再利用を立証', market: '環境配慮型の特殊肥料に農協から堅調な引き合い', tabloid: '巨大アイス抹茶に見えるため「飲用厳禁」札が特大サイズ' },
  },
  rlog_tech_solar_micro: {
    title: '僻地調査基地が軽油から太陽光へ転換',
    text: '{geoFeature}の奥深く、{country}の調査キャンプが騒々しいディーゼル発電機を静かな追尾式太陽光へ刷新。コオロギの声が戻った。',
    media: { state: '独立型太陽光網が現地調査基地の燃料輸送を削減', market: '遠隔拠点の炭素排出と高額な軽油運搬費を圧縮', tabloid: '料理長「夕暮れのフライパン音が妙に劇的になった」' },
  },
  rlog_dis_oilspill_drill: {
    title: '回収班が抜打ちオイルフェンス訓練で快挙',
    text: '{chokePoint}沖の夜明け、抜打ち訓練に臨んだ{country}の防除チームがわずか18分ちょうどで密閉フェンスを展開完了。',
    media: { state: '即応防除チームが抜打ち監査を好成績で突破', market: '高い漏油対応力が賠償引当金の安定に寄与', tabloid: '橙色の浮きが描いた笑顔の弧に朝ランナーが一瞬ほっこり' },
  },
  rlog_dis_dam_gauge: {
    title: '春の雪解け水が理想の水位線にピタリ',
    text: '穏やかな{geoFeature}の雪解け水が{country}の貯水池を潤し、技術者がひと冬夢見た教科書通りの発電水位へ到達。',
    media: { state: '均衡の取れた春季流入が安定した水力発電を下支え', market: 'クリーン水力増が夏季ピーク卸売電力価を緩和', tabloid: '計器の針が動かぬほど安定、糊付けを疑い確認する職員も' },
  },
  rlog_wrd_cable_ping: {
    title: '中継器再起動で通信遅延が14ms短縮',
    text: '{globalNiche}を支える{country}のサーバー群が、{exportPartner}方面中継器の再起動による14ミリ秒短縮に湧いた。',
    media: { state: '幹線リンクの定期保守でデータ応答速度が改善', market: 'クラウド協業や決済フィードがわずかに高速化', tabloid: 'eスポーツ勢「腹ペコ鮫のせいにする最後の口実が消滅」' },
  },
  rlog_dis_locust_watch: {
    title: '偵察機が風向き変化による作物無傷を確認',
    text: '{geoFeature}の稜線上空で偵察機が夜間の風向転換を確認。移動中のバッタ群は{country}の農地を綺麗に逸れて通過した。',
    media: { state: '広域害虫監視網が主要農地の無傷を確認報告', market: '順調な収穫見通しを受け近隣穀物先物が鎮静化', tabloid: '農家も苦笑い「ついに『{folkSaying}』が味方した」' },
  },
  rlog_dis_coral_spawn: {
    title: '夜間潜水班が珊瑚の一斉産卵を撮影',
    text: '{exportPartner}との共同保護区から、{country}の夜間ダイバーが桃色の雪のごとき珊瑚一斉産卵の鮮明映像を送信。',
    media: { state: '合同水域監視団が健全な自然珊瑚の繁殖を確認', market: '自然記録番組の放映権に各国から活発な照会', tabloid: 'マスク内で満面の笑み、泡が音符のように弾けたとの談' },
  },
  rlog_dip_canal_pilot: {
    title: '水先案内団が30日連続渋滞ゼロを達成',
    text: '熟練の{chokePoint}水先案内人たちが{country}と通過貨物を30日間無傷で捌き切り、渋滞も擦り傷もゼロの新記録。',
    media: { state: '精密な運行調整が主要貨物回廊の効率を押し上げ', market: '安定した通航収入が四半期収支を底支え', tabloid: '表彰の品は誇らしいペナントと特大バタークッキー箱' },
  },
  rlog_tech_ocean_buoy: {
    title: '潮流発電バージが週末の一般見学会を開催',
    text: '{era3Dream}を先取りする潮流・波力実験バージが{country}で甲板を公開。訪れた児童たちが光るタービンに見入った。',
    media: { state: '試作型水流発電バージに週末の学生見学者が賑わう', market: '小型水流発電R&Dが大学との共同研究を獲得', tabloid: '小学四年生「懐中電灯充電用の浴槽サイズをください」' },
  },
  rlog_dis_typhoon_kite: {
    title: '強風でシャトル休止も食料棚は満杯',
    text: '{crisisTrigger}に先立ち強風で{chokePoint}便が半日休止したが、{country}の商店はすでに前倒し入荷を完了済み。',
    media: { state: '早期在庫バッファが荒天時の生活必需品供給を堅持', market: '先行冷蔵配置が青果価格の一時高騰を抑制', tabloid: '買い溜め客が普段より豊富な棚を見て玉葱二個だけ購入' },
  },
  rlog_dis_drought_cistern: {
    title: '雨水タンク助成で屋上貯水が一気に満水',
    text: '{localLobby}と自治体の後押しで進んだ貯水タンク助成が結実。一度の夕立で{country}各地の数千戸の雨水槽が満杯に。',
    media: { state: '家庭用雨水タンク助成が着実な自治体節水を実現', market: '家庭用貯水樽と簡易濾過弁の販売が堅調に推移', tabloid: '無料の雨水を飲んだベランダのトマトが急に堂々たる姿へ' },
  },
  rlog_dis_tsunami_siren: {
    title: '年次サイレン訓練が3分集結を達成',
    text: '{geoFeature}沿いに響いた年次の警報サイレン訓練で、{country}の住民はわずか3分ちょうどで高台へ冷静に集結した。',
    media: { state: '定例の地域避難訓練で迅速な初動対応を実証', market: '高い防災指標が安定した自治体格付を支える', tabloid: '解除合図の直後、避難丘は即席の茶話会会場へ早変わり' },
  },
  rlog_dis_glacier_sensor: {
    title: '高地氷雪センサーが厳冬を越え完走',
    text: '{megaproject}の上空で孤高の自動高山センサーが冬の猛吹雪を耐え抜き、{country}の研究所へ完璧な反射率データを送信。',
    media: { state: '自律型高地観測計が水資源予測の精度を向上', market: '耐寒テレメトリ機器が過酷環境での設計信頼性を実証', tabloid: '研究チャット欄で小さな箱に拍手アイコン40個が贈呈' },
  },
  rlog_dip_maritime_chart: {
    title: '合同測量で安全航行海図を全面更新',
    text: '{exportPartner}の水路測量官と連携し、{country}の調査船が最新の水深測量を完了。船長たちに鮮やかな新版図が手渡された。',
    media: { state: '協力型の水路海図更新が域内の安全通航を下支え', market: '精緻な水深情報が輸送事故リスクの緩和に寄与', tabloid: '50年前に紛失した古錨まで記録され歴史好きが大歓喜' },
  },
  rlog_econ_mining_assay: {
    title: '地質コア試料の競売が思わぬ黒字に',
    text: '{asset}の保管庫から整理出品された過去の岩石コア分析データが、{country}国庫へ嬉しい臨時収入をもたらした。',
    media: { state: '体系化された地質アーカイブが公共価値を創出', market: '不要な試掘を省けると探鉱各社が喜んで応札', tabloid: '最終落札の瞬間、銀髪の記録官がロック歌手並みの笑顔' },
  },
  rlog_econ_tourism_guide: {
    title: '旅雑誌が隠れた石畳トレイルを選出',
    text: '{geoFeature}を縫う静かな石畳の小径が秋の注目旅先に選ばれ、{country}の茶屋が慌てて果物を仕入れ始めた。',
    media: { state: '低負荷の景勝トレイルが国際的な旅行評価を獲得', market: '村の民宿と地元ガイドに活発な予約が寄せられる', tabloid: '住民「大ヒットした穴場は、まだ穴場と呼べるのか？」' },
  },
};

export default EVENT_SKELETONS_RES;
