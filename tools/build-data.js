// 將 metrics.json（計算結果）與官方月報整理的資料合併，輸出網站用的 data.js / series.js
const fs = require("fs");
const OUT = require("path").join(__dirname, "..", "js") + "/";
const { funds: M, corr } = JSON.parse(fs.readFileSync("metrics.json"));
const RAW = { franklin: "B15287", schroder: "B2M1AXH", gaf: "B09091", janus: "B22012", tw50: "A1mZHrw", twhdlv: "A05189", leaders: "A05158", sgehi: "B09324", pimco: "B460127", yuantami: "A05219", allianz: "B20074" };
const r4 = x => x == null ? null : Math.round(x * 10000) / 10000;

// 產業：鉅亨網（Morningstar 產業分類）占「股票部位」比例，換算成 100%
function sectors(key) {
  const d = JSON.parse(fs.readFileSync(`raw/${RAW[key]}.json`)).industries.data;
  const sum = d.reduce((s, x) => s + +x.value, 0);
  return d.map(x => [x.name, Math.round(+x.value / sum * 1000) / 10]);
}

const INFO = {
  franklin: {
    short: "富蘭克林穩定月收益", shareClass: "美元 A(acc) 累積型", isin: "LU1162221912",
    house: "富蘭克林坦伯頓", domicile: "盧森堡", type: "股債混合（偏收益）",
    managers: "Edward Perks（2002 起）、Brendan Circle、Todd Brighton",
    fee: { ocf: 1.67, total: 1.67, src: "官方月報 2026/11/30（Ongoing charges）" },
    alloc: [["股票", 20.00], ["債券", 47.36], ["可轉債／股票連結票據", 29.03], ["現金", 3.62]],
    allocSrc: "官方月報 2026/11/30",
    credit: {
      kind: "sector",
      items: [["非投資等級公司債", 20.33], ["投資等級公司債", 16.58], ["美國公債", 6.57], ["房貸抵押證券（機構）", 3.87]],
      note: "官方月報只揭露「債券類別」，沒有逐級信評。以占全基金比例計：債券 47.4% 中約 43% 是非投資等級公司債；另有 29.0% 的股票連結票據（ELN）由投資銀行發行，另外承擔發行機構信用風險。",
      src: "官方月報 2026/11/30",
    },
    countries: [["美國", 90.6], ["歐元區", 3.3], ["英國", 2.9], ["其他歐洲", 1.4], ["大洋洲", 1.0], ["其他", 0.7]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29（區域分類）",
    holdings: [["美國公債", 6.76], ["Microsoft", 2.62], ["Alphabet", 2.58], ["Amazon", 2.38], ["CCO Holdings（Charter）", 2.22], ["Morgan Stanley", 2.07], ["Community Health Systems", 1.83], ["Chevron", 1.80], ["NextEra Energy", 1.71], ["GNMA 房貸債", 1.67]],
    holdingsSrc: "官方月報 2026/11/30（以發行人合計）",
    intro: "1999 年成立、由 Ed Perks 主導超過 20 年的老牌收益型基金，在台灣多以月配息級別銷售。資產以美國為主，混合高股息股票、非投資等級債、投資等級債與股票連結票據，追求「高收益＋部分資本成長」。",
    special: [
      "股票連結票據（ELN）約占三成（11 月底 29%）：等同「持有個股＋賣出買權」，用放棄部分上漲空間換取高額票息，所以大漲年通常跟不上股市。",
      "累積型 A(acc) 不配息：同一基金的 A(Mdis) 月配級別最近一次配息約有 48% 來自本金，選累積型可避免「配本金」讓淨值縮水的問題。",
      "近 1／3 年波動率約 5%–6%，是十一檔中最低；報酬雖不高，近 3 年 Sharpe 仍有約 0.6。",
    ],
    cautions: [
      "債券部位以非投資等級債為大宗，股債同跌時抗跌力有限：2020 年疫情期間累積型最大回撤約 -23.6%。",
      "10 年年化報酬約 4.9%，長期成長性在有 10 年紀錄的基金中最弱。",
      "幾乎全押美國（約 9 成），沒有分散到其他市場。",
      "A(acc) 級別 2015/1 成立，鉅亨網淨值自 2016/11 起；之前的走勢以 A(Mdis) 含息再投資回推（兩者重疊期間誤差 <0.1%）。",
    ],
  },
  schroder: {
    short: "施羅德環球收益成長", shareClass: "美元 A 累積型", isin: "LU1195516338",
    house: "施羅德", domicile: "盧森堡", type: "多重資產（股票／債券／可轉債三支柱）",
    managers: "Dorian Carrell、Remi Olu-Pitan",
    fee: { ocf: 1.55, total: 1.55, src: "施羅德盧森堡官方月報 2026/10/31（Ongoing charge 1.55%）" },
    alloc: [["股票", 32.8], ["債券", 30.8], ["可轉債", 33.0], ["現金及其他", 3.3]],
    allocSrc: "施羅德盧森堡官方月報 2026/10/31（A 累積美元級別；基金層級資料，合計 99.9% 為四捨五入）",
    credit: {
      kind: "none",
      items: [],
      note: "官方月報未揭露信評分布。前十大持債包含土耳其、墨西哥、哥倫比亞當地貨幣公債與阿曼、韓國、日本公債，比較指標有 30% 是全球非投資等級債指數，可推知債券部位含相當比重的新興市場與非投資等級債（推估，非官方數字）。",
      src: "施羅德盧森堡官方月報 2026/10/31",
    },
    countries: [["美國", 47.3], ["歐元區", 15.6], ["日本", 11.3], ["英國", 7.6], ["已開發亞洲", 6.1], ["其他", 12.1]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29（區域分類）；官方月報（2026/10/31）以區域計：北美 44.5%、新興市場 23.9%、歐洲（不含英國）16.9%、亞太（不含日本）9.3%、日本 8.2%",
    holdings: [["土耳其公債", 1.9], ["墨西哥公債", 0.9], ["ExxonMobil", 0.9], ["韓國公債", 0.9], ["Microsoft", 0.8], ["阿曼公債", 0.8], ["哥倫比亞公債", 0.7], ["日本公債", 0.7], ["NVIDIA", 0.7]],
    holdingsSrc: "施羅德盧森堡官方月報 2026/10/31（前十大，同一發行人合併）",
    intro: "以「全球股票、全球債券、全球可轉債」三大支柱各約三分之一構成的多重資產基金，並大量使用指數期貨、產業期貨與通膨交換等衍生性商品調整曝險，目標是在 3–5 年內兼顧收益與資本成長。",
    special: [
      "可轉債占約三分之一：下跌時有債券保護、上漲時能參與部分股價漲幅，與安聯收益成長是十一檔中可轉債比重最高的兩檔（各約三成）。",
      "債券部位明顯偏向新興市場當地貨幣公債（10 月底前十大有土耳其票息 31%～37%、墨西哥 7.75%、哥倫比亞 7%），收益率高但帶有匯率風險。",
      "近 3 年年化報酬約 12.4%，在境外股債混合基金中僅次於 PIMCO 收益增長（14.1%）。",
    ],
    cautions: [
      "基金歷經多次更名與策略調整（Balanced Portfolio → Global Multi-Asset Allocation → Flexible → 2018 年改為現名），2021 年取消 6%–12% 波動目標，較早的績效與現行策略不完全可比。",
      "官方月報沒有信評分布，新興市場與非投資等級債比重需自行留意。",
      "衍生性商品部位多（期貨、交換），持股明細不容易一眼看懂實際曝險。",
      "內扣費用率 1.55% 取自盧森堡版官方月報，台灣銷售級別的實際費用請以公開說明書與投資人須知為準。",
    ],
  },
  gaf: {
    short: "貝萊德環球資產配置", shareClass: "美元 A2 累積型", isin: "LU0072462426",
    house: "貝萊德", domicile: "盧森堡", type: "全球股債彈性配置",
    managers: "Rick Rieder、Russ Koesterich",
    fee: { ocf: 1.77, total: 1.77, src: "官方月報 2026/10/31（持續性費用）" },
    alloc: [["股票", 57.25], ["債券", 21.67], ["現金", 17.88], ["原物料相關", 3.21]],
    allocSrc: "官方月報 2026/10/31",
    credit: {
      kind: "none",
      items: [],
      note: "官方月報未揭露信評分布。債券約占 22%，依地區為北美 9.8%、歐洲 8.2%、新興市場 2.4%、亞太 1.1%；公開說明書允許部分投資非投資等級債、ABS／MBS（上限 20%）與 CoCo 債（上限 20%）。經理人 10 月評論表示減碼非投資等級債與證券化資產、加碼投資等級公司債。",
      src: "官方月報 2026/10/31、經理人月評（2026/11）",
    },
    countries: [["美國", 73.7], ["歐元區", 7.0], ["已開發亞洲", 5.1], ["日本", 3.7], ["英國", 3.6], ["其他", 6.9]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29（區域分類）",
    holdings: [["NVIDIA", 2.27], ["Microsoft", 2.21], ["Apple", 2.12], ["台積電", 1.27], ["Amazon", 1.26], ["Eli Lilly", 1.25], ["Alphabet", 1.12], ["Broadcom", 0.78], ["ASML", 0.73], ["Meta", 0.69]],
    holdingsSrc: "官方月報 2026/10/31（前十大股票）",
    intro: "1997 年成立、規模約 188 億美元的全球股債配置旗艦基金，股、債、現金、原物料比例都沒有硬性限制，由貝萊德固定收益投資長 Rick Rieder 共同管理，強調「靈活調整」與控制下檔。",
    special: [
      "現金部位高達約 18%、整體有效存續期間僅 1.55 年（債券部位本身約 7.1 年）：目前對利率風險的曝險很低；10 月起股票由「加碼」轉為「大致中性」。",
      "可大量使用衍生性商品調整股債與匯率曝險（預估槓桿比率為淨資產 140%），前十大部位中有多筆 S&P 500 期貨與利率交換。",
      "近 30 年資料完整，是十一檔中歷史最長的基金。",
    ],
    cautions: [
      "近 1 年報酬約 0.3%、近 5 年年化約 3.8%，近年表現落後同類平均與自家參考指標。",
      "2022 年股債雙殺時下跌約 16.3%，最大回撤發生在 2008–2009 年（約 -34%）。",
      "官方月報沒有信評分布，債券信用品質只能從公開說明書的投資限制推估。",
    ],
  },
  janus: {
    short: "駿利亨德森平衡", shareClass: "美元 A2 累積型", isin: "IE0004445015",
    house: "駿利亨德森", domicile: "愛爾蘭", type: "美國股債平衡（約 6：4）",
    managers: "Jeremiah Buckley（2015 起）、Greg Wilensky、Michael Keough",
    fee: { ocf: 1.88, total: 1.88, src: "官方月報 2025/02（OCF 1.88%）；test.de 2025/12/31 同為 1.88%" },
    alloc: [["股票", 60.63], ["債券", 39.14], ["現金", 0.23]],
    allocSrc: "官方月報 2026/10/31",
    credit: {
      kind: "rating",
      items: [["Aaa", 4.29], ["Aa", 21.76], ["A", 4.17], ["Baa", 6.16], ["Ba", 2.20], ["B", 0.25], ["未評等", 0.31]],
      note: "以占全基金比例列示，債券 39.1% 中約 93% 為投資等級。美國公債與機構房貸債依現行評等歸在 Aa。",
      src: "官方月報 2026/10/31（JHI 綜合評等）",
    },
    countries: [["美國", 99.6], ["歐元區", 0.4]],
    countriesSrc: "鉅亨網／Morningstar 2026/08/30（區域分類）",
    holdings: [["美國公債", 5.74], ["NVIDIA", 5.10], ["Microsoft", 4.46], ["Apple", 3.15], ["駿利亨德森 ABS 基金", 3.12], ["Alphabet", 3.08], ["Amazon", 2.70], ["Broadcom", 1.86], ["機構房貸債", 1.69], ["Eli Lilly", 1.68]],
    holdingsSrc: "官方月報 2026/10/31",
    intro: "1998 年成立的經典美國股債平衡基金，股票 35%–70%、債券 30%–65%，至少 80% 投資美國。股票以大型成長股為主，債券以投資等級、機構房貸債與證券化商品為主。",
    special: [
      "債券信用品質高：約 93% 為投資等級，非投資等級債僅約 2.5%，且是少數公布逐級信評的基金。",
      "股票部位高度集中在美國大型科技：NVIDIA、Microsoft、Apple、Alphabet、Amazon、Broadcom 合計約 20%。",
      "10 年年化報酬約 7.8%，在有 10 年紀錄的股債混合基金中最高。",
    ],
    cautions: [
      "債券存續期間約 5.8 年，利率大漲時股債可能同跌：2022 年下跌約 17.6%，在境外股債混合基金中僅次於安聯收益成長（約 −19.7%）。",
      "近期落後：本站計算近 1 年約 −2.2%；官方月報截至 10/31 近 1 年 2.59%，同期 60/40 指標為 7.28%。",
      "經常性費用約 1.88%，是境外基金中最高；年周轉率約 103%。",
      "2024/7 起參考指標由 55/45 改為 60/40，2025/11/21 投資政策調整，之前的績效條件已不相同。",
    ],
  },
  tw50: {
    short: "元大台灣50 連結", shareClass: "新台幣 A 不配息", isin: "TW000T05B2A6",
    house: "元大投信", domicile: "台灣", type: "台股指數（ETF 連結）",
    managers: "張明珠（2023 起）",
    fee: { ocf: 0.11, total: 0.33, src: "連結基金 2025 年費用率 0.11%（MoneyDJ／基金公司）＋ 0050 總管理費用約 0.22%（MoneyDJ）" },
    alloc: [["股票", 99.05], ["現金", 0.95]],
    allocSrc: "MoneyDJ／基金公司 2026/11/30：持有 0050 受益憑證 99.05%、現金 0.95%（0050 本身幾乎全數投資台股，故以股票計）",
    credit: { kind: "na", items: [], note: "純股票基金，無債券部位。", src: "" },
    countries: [["台灣", 99.2], ["美國", 0.8]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29（透視 0050；美國為海外存託憑證等）",
    holdings: [["台積電", 55.7], ["聯發科", 6.65], ["台達電", 3.36], ["鴻海", 2.82], ["日月光投控", 2.14], ["聯電", 1.66], ["欣興", 1.42], ["台光電", 1.32], ["富邦金", 1.15], ["南亞", 1.15]],
    holdingsSrc: "鉅亨網 2026/09/29（0050 持股 × 連結基金持有 0050 比例 98.7%）",
    intro: "把 90% 以上資產投入元大台灣 50（0050）的連結基金，讓投資人用一般基金帳戶就能定期定額投資台灣市值前 50 大公司。A 類型不配息，0050 發的股利會留在基金內自動再投入。",
    special: [
      "費用極低：連結基金本身 2025 年費用率約 0.11%，加上 0050 本身的費用，整體約 0.3% 上下，是十一檔中最便宜。",
      "股利自動再投資、可小額定期定額，適合不想自己買賣 ETF 的長期投資人。",
      "近 3／5 年的年化報酬與 Sharpe 都是十一檔之冠，近 1 年報酬 +41.8% 也最高。",
    ],
    cautions: [
      "高度集中：透視後台積電約占 56%、科技業約占 88%，本質上接近「台積電＋電子股」的單一市場押注。",
      "波動最大：近 3 年年化波動約 29%，2022 年最大回撤約 -34%，2025 年初也曾回落約 -28%。",
      "只投資台灣，和其他基金的分散程度不同，適合當核心之外的成長部位，而非單一持有。",
    ],
  },
  twhdlv: {
    short: "元大高股息低波動 連結", shareClass: "新台幣 A 不配息", isin: "TW000T05C2A5",
    house: "元大投信", domicile: "台灣", type: "台股高股息低波動（ETF 連結）",
    managers: "張明珠",
    fee: { ocf: 0.20, total: 0.92, src: "連結基金 2025 年費用率 0.20%（MoneyDJ／基金公司）＋ 00713 總管理費用約 0.72%（MoneyDJ）" },
    alloc: [["股票", 95.54], ["現金", 4.46]],
    allocSrc: "MoneyDJ／基金公司 2026/11/30：持有 00713 受益憑證 95.54%、現金 4.46%（00713 本身幾乎全數投資台股，故以股票計）",
    credit: { kind: "na", items: [], note: "純股票基金，無債券部位。", src: "" },
    countries: [["台灣", 100]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29",
    holdings: [["台灣大", 8.87], ["統一", 7.75], ["第一金", 6.52], ["統一超", 5.87], ["玉山金", 4.88], ["遠傳", 4.68], ["華南金", 4.17], ["遠東新", 3.39], ["上海商銀", 3.19], ["廣達", 2.03]],
    holdingsSrc: "鉅亨網 2026/09/29（00713 持股 × 連結基金持有 00713 比例 94.8%）。00713 指數 12/16 定期審核 15 進 15 出（12/17 起生效），表中的遠東新已被刪除，新的持股要等鉅亨網資料更新",
    intro: "2024 年 1 月成立，投資元大台灣高股息低波動 ETF（00713）的連結基金。00713 從台股中挑選股利率高、股價波動低的公司，持股偏重電信、金融、食品與通路等內需防禦型產業。",
    special: [
      "和台灣 50 是互補而非重複：產業以金融、消費、電信為主，科技僅約 18%，與 0050 連結基金的週報酬相關係數約 0.7。",
      "近 1 年波動率約 15%，不到 0050 連結基金（約 35%）的一半，符合「低波動」定位。",
      "A 類型不配息，00713 配發的股利留在基金內再投資。",
    ],
    cautions: [
      "成立不到 3 年，沒有 3、5、10 年數據；目前的低波動與高報酬（近 1 年約 +22%）樣本期很短。",
      "2025 全年報酬僅約 3.6%，曾自 2024/7 高點回落約 -16%、到 2026/1 才回本：高股息風格也會長期落後大盤。",
      "00713 本身內扣費用高於 0050，透視後整體費用約 0.9%。",
    ],
  },
  leaders: {
    short: "元大全球優質龍頭平衡", shareClass: "新台幣 A 不配息", isin: "TW000T05B6A7",
    house: "元大投信", domicile: "台灣", type: "全球股債平衡（境內基金）",
    managers: "江怡婷",
    fee: { ocf: 1.95, total: 1.95, src: "基金公司公告 2025 年費用率（MoneyDJ）；經理費 1.68%、保管費 0.26%" },
    alloc: [["股票", 58.91], ["債券", 23.13], ["現金", 17.96]],
    allocSrc: "MoneyDJ／基金公司 2026/11/30（依產業）：公司債 23.13%、現金 17.96%，其餘 58.91% 為股票（資訊科技 18.07%、能源 8.82%、原材料 7.03%、非日常生活消費品 6.24%、工業 6.22%、醫療保健 6.09%、通訊服務 4.18% 等）。10/31 為股票約 68%、債券 15%、現金 17%；12/11 週資料為股票約 55.5%、買斷債券 25.3%、存款 18.3%。",
    credit: {
      kind: "ig",
      items: [["投資等級（BBB- 以上）", 23.13]],
      note: "基金不投資非投資等級債；11 月底前十大中有兩筆公司債：Kinder Morgan（2032 年到期）5.99%、UnitedHealth（2033 年到期）5.41%。9/30 季報持債為 UnitedHealth、Home Depot、Union Pacific、PepsiCo、Abbott、American Express、Kinder Morgan 等美國投資等級公司債。月報未提供逐級分布，故只標示投資等級合計（占全基金比例）。",
      src: "MoneyDJ 2026/11/30（債券比重與前十大）、2026/09/30（季報持債明細）、媒體報導",
    },
    countries: [["美國", 56.2], ["現金", 17.96], ["台灣", 11.35], ["加拿大", 7.87], ["日本", 4.03], ["韓國", 1.16], ["英國", 0.85], ["其他", 0.58]],
    countriesSrc: "MoneyDJ／基金公司 2026/11/30（依國家）",
    holdings: [["台積電", 7.55], ["Kinder Morgan（債）", 5.99], ["Microsoft", 5.44], ["UnitedHealth（債）", 5.41], ["Valero Energy", 5.39], ["Quanta Services", 4.88], ["Alphabet", 3.56], ["Montage Gold", 3.42], ["Amazon", 2.98], ["Royalty Pharma", 2.85]],
    holdingsSrc: "MoneyDJ 2026/11/30（11 月前十大；完整持股每季公布）",
    intro: "2022 年 8 月成立的台灣境內全球平衡基金，以新台幣計價。股票上限原則為 70%、不買非投資等級債，標榜「存好股、選好債」。持股以科技、能源與金礦類股為主，2026 年 10～11 月大幅降低半導體與記憶體比重、提高公司債。",
    special: [
      "主題色彩鮮明：11 月底前十大除了台積電、Microsoft、Alphabet、Amazon，還有 Valero 煉油、Quanta 電力工程、Montage Gold 金礦、Royalty Pharma 與兩筆公司債；NVIDIA、SK hynix、Canadian Natural Resources、ASML 已退出前十大。11/30 產業分布中能源與原物料合計約 16%（10/31 約 22%），配置和其他平衡基金差異很大。",
      "與境外基金的週報酬相關係數多在 0.4–0.65 左右，分散效果相對明顯（但與同為元大、同樣重押科技股的優質收益成長多重資產走勢相近）。",
      "近 3 年年化報酬約 17.3%，在十一檔中僅次於台灣 50 連結。",
    ],
    cautions: [
      "股債比調整幅度很大：10/31 股票約 68%，11/30 降到約 59%，12/11 週資料為股票約 55%、債券約 25%、現金約 18%；不過過去一年多數時間股票在 70% 上下，波動（近 1 年約 19%）仍接近股票型基金。",
      "台幣計價但資產幾乎都在海外，若未避險，新台幣升值會直接侵蝕報酬。",
      "2025 年費用率約 1.95%，是十一檔中最高；2026/6 起回落約 -21%（低點在 2026/11/20），截至資料日尚未回到高點。",
      "成立未滿 5 年，沒有 5、10 年數據。",
    ],
  },
  sgehi: {
    short: "貝萊德全球智慧數據股票入息", shareClass: "美元 A2 累積型", isin: "LU0265550359",
    house: "貝萊德", domicile: "盧森堡", type: "全球股票收益（量化選股）",
    managers: "Robert Fisher、Andrew Huzzey、Muzo Kayacan（貝萊德系統化投資團隊）",
    fee: { ocf: 1.81, total: 1.81, src: "官方月報 2026/11/30（Ongoing charge）" },
    alloc: [["股票", 89.52], ["現金及衍生性商品", 10.49]],
    allocSrc: "官方月報 2026/11/30（大型股 87.95%＋中型股 1.57%）",
    credit: { kind: "na", items: [], note: "股票型基金，無債券部位。", src: "" },
    countries: [["美國", 63.64], ["中國", 6.66], ["日本", 5.43], ["加拿大", 3.67], ["印度", 2.82], ["英國", 2.24], ["義大利", 2.19], ["台灣", 2.15], ["韓國", 1.48], ["法國", 1.36], ["其他", 8.36]],
    countriesSrc: "官方月報 2026/11/30（依國家）",
    holdings: [["Apple", 3.05], ["NVIDIA", 3.04], ["Procter & Gamble", 2.46], ["Costco", 2.39], ["Verizon", 2.13], ["Alphabet", 2.11], ["Bank of America", 1.68], ["Walmart", 1.61], ["Cisco", 1.59], ["CVS Health", 1.58]],
    holdingsSrc: "官方月報 2026/11/30",
    intro: "2006 年成立的全球股票收益基金，由貝萊德系統化（Systematic）團隊以大數據與量化模型選股，持有約 320 檔大型股，追求高收益並以全球最小波動指數作為參考指標。",
    special: [
      "股票型基金卻有接近平衡型的波動：官方 3 年波動率 8.2%（月資料，2026/11/30），本站以日資料計算約 10.6%，與股債混合基金相近。",
      "近 5／10 年年化報酬在境外基金中最高（10 年年化約 8.3%）；近 3 年 12.1%，略低於 PIMCO 收益增長（13.1%）。",
      "產業分散、持股達 320 檔，前十大合計僅約 22%。",
    ],
    cautions: [
      "仍是 100% 股票風險：2020 年疫情最大回撤約 -31%，2022 年下跌約 14.8%。",
      "鉅亨網淨值自 2013/7 起，2008 年金融海嘯期間的回撤未納入「成立以來」計算。",
      "台灣常見的 A6／A8 穩定配息級別可能配本金；本站採用的 A2 累積型不配息。",
      "量化模型選股，持股與產業權重可能快速變動，月報資料僅代表單一時點。",
    ],
  },
};

Object.assign(INFO, {
  pimco: {
    short: "PIMCO 收益增長", shareClass: "美元 M 級累積型", isin: "IE000ITXATA3",
    house: "PIMCO（安聯集團）", domicile: "愛爾蘭", type: "全球股債平衡（約 6：4，搭配衍生性商品）",
    managers: "Emmanuel Sharef、Daniel Ivascyn、Joshua Anderson",
    fee: { ocf: 1.60, total: 1.60, src: "官方月報 2026/10/31（Unified Management Fee 1.60%，已含行政與保管費）" },
    alloc: [["股票", 64.5], ["債券", 35.5]],
    allocSrc: "官方月報 2026/10/31。此處為淨曝險：債券 35.5% ＝ 債券部位 54.4% 扣除 −18.9% 短天期工具淨額（多為期貨等衍生性商品的抵銷部位）。總曝險為股票 64.5%（美股 42.6%、非美成熟 12.6%、新興 9.3%）＋債券 54.4%（美債 43.5%、非美成熟 5.2%、新興 5.7%）＝ 約 118.9%。",
    credit: {
      kind: "avg",
      items: [["平均信用評等 AA-", 35.5]],
      note: "官方月報只揭露平均信評（AA-，PIMCO 內部算法），沒有逐級分布。以存續期間貢獻看，債券風險主要來自證券化／機構房貸（2.9 年）與政府相關（2.8 年），投資等級公司債 0.5 年、新興市場 0.4 年、非投資等級僅 0.1 年。",
      src: "官方月報 2026/10/31",
    },
    countries: [["美國", 65.5], ["已開發亞洲", 7.1], ["歐元區", 7.0], ["日本", 5.1], ["新興亞洲", 4.3], ["其他", 10.9]],
    countriesSrc: "鉅亨網／Morningstar 2026/09/29（區域分類）；官方月報（2026/10/31）股票部位為美股 42.6%、非美成熟市場 12.6%、新興市場 9.3%",
    holdings: [["NVIDIA", 2.5], ["美國機構房貸債", 4.5], ["台積電", 2.0], ["Apple", 1.9], ["Microsoft", 1.3], ["美國公債", 1.3], ["ASML", 1.2], ["Cisco", 1.1]],
    holdingsSrc: "官方月報 2026/10/31（持股仍截至 2026/06/30，不含衍生性商品；三筆 FNMA TBA 合併為美國機構房貸債）",
    intro: "PIMCO 以債券專長起家，這檔是它的旗艦股債平衡基金：淨配置約為股票 65%、債券 35%，並用期貨等衍生性商品調整債券曝險，維持「穩定但有彈性的 60/40」架構。2023/11/29 由「Global Core Asset Allocation Fund」改為現行策略與名稱，規模已達約 205 億美元。",
    special: [
      "債券部位品質高：平均信評 AA-，存續期間主要來自政府公債與機構房貸債，非投資等級信用風險極低；整體存續期間約 2.5 年。",
      "近 3 年年化約 13.1%、Sharpe 0.93，在境外股債混合基金中報酬與風險調整後報酬都最好。",
      "股票偏全球分散（美股約 43%、非美成熟 13%、新興 9%），比駿利亨德森平衡更不集中於美國。",
    ],
    cautions: [
      "現行策略只有約 3 年紀錄（2023/11 才改制），沒有經歷過完整的空頭循環；2022 年那種股債雙殺下的表現無法驗證。",
      "大量使用期貨、交換等衍生性商品，名目曝險超過 100%（股＋債約 119%），存在交易對手與槓桿風險，持股明細也不易看懂。",
      "M 級累積型鉅亨網淨值自 2024/7 起，之前以 M 月收息含息報酬（重疊期間誤差約 0.2%）與機構 H 級（扣除 0.48% 費率差）回推；2023/11/29 前一個月為改制前的舊策略。",
      "官方月報沒有逐級信評，只有平均信評。",
    ],
  },
  yuantami: {
    short: "元大優質收益成長多重資產", shareClass: "新台幣 A 不配息", isin: "TW000T05C6A6",
    house: "元大投信", domicile: "台灣", type: "多重資產（科技成長股＋美國公債＋掩護性買權）",
    managers: "吳昕憓",
    fee: { ocf: 1.75, total: 1.75, src: "經理費 1.50%＋保管費 0.25%（鉅亨網、MoneyDJ）。成立未滿 1 年尚無年度費用率；另有持有 ETF 的內扣與交易成本，實際會略高。" },
    alloc: [["股票", 58.97], ["股票型 ETF", 9.32], ["債券", 27.25], ["現金", 4.46]],
    allocSrc: "MoneyDJ／基金公司 2026/11/30（股票＝扣除政府公債 27.25%、ETF 9.32%、現金 4.46% 後）",
    credit: {
      kind: "ig",
      items: [["美國公債（投資等級）", 27.25]],
      note: "債券部位全為美國長天期公債（如 2044、2045 年到期），不投資非投資等級債，信用風險最低，但存續期間長、對利率較敏感。",
      src: "MoneyDJ 2026/11/30",
    },
    countries: [["美國", 82.91], ["日本", 4.59], ["現金", 4.46], ["台灣", 3.8], ["韓國", 3.73], ["法國", 0.51]],
    countriesSrc: "MoneyDJ／基金公司 2026/11/30（依國家）",
    holdings: [["Alphabet", 4.17], ["Bloom Energy", 3.86], ["Apple", 3.65], ["Microsoft", 3.63], ["Amazon", 2.95], ["Micron", 2.84], ["Meta", 2.68], ["Eli Lilly", 2.42], ["SPDR 健康照護 ETF", 2.36], ["美國公債（2045 年到期）", 2.30]],
    holdingsSrc: "MoneyDJ 2026/11/30（11 月前十大；完整持股每季公布）",
    intro: "2026 年 7 月 16 日才成立的境內多重資產基金，募集規模約 360 億元。股票以 AI 新科技成長股為核心，搭配 ETF 與美國公債，並常態性賣出買權（掩護性買權）收取權利金，追求「收益＋成長」。股票、債券、基金各可投資 3%～70%。",
    special: [
      "科技股比重極高：資訊科技約 31%、通訊服務約 8%、工業約 7%（占全基金），11 月底前幾大是 Alphabet、Bloom Energy、Apple、Microsoft、Amazon、Micron 等，另有約 9% 的股票型 ETF（產業比重為 11/30 資料）。",
      "債券全為美國公債，不碰非投資等級債，是十一檔中債券信用品質最高的。",
      "以掩護性買權收取權利金，盤整或小跌時可增加收益。",
    ],
    cautions: [
      "成立僅約 5 個月，沒有任何 1 年以上的績效、波動與 Sharpe 可以參考，回撤也只反映短期。",
      "掩護性買權會讓大漲時的報酬被封頂，但大跌時仍要承受股價下跌，報酬分配不對稱。",
      "台幣計價、資產約 8 成在美國，未避險時匯率風險與美元基金相同；美國長天期公債對利率也很敏感。",
      "持股與元大全球優質龍頭平衡高度重疊（記憶體、半導體、AI），成立以來約 22 週的週報酬相關係數約 0.9（樣本短，僅供參考），同時持有分散效果有限。",
      "B 類型月配息自 2026 年 11 月開始，配息可能來自本金；本站分析的 A 類型不配息。",
    ],
  },
  allianz: {
    short: "安聯收益成長", shareClass: "美元 AT 累積型", isin: "LU0689472784",
    house: "安聯投資（Allianz GI）", domicile: "盧森堡", type: "美國股票＋可轉債＋非投資等級債（約各三分之一）",
    managers: "Justin Kass、Michael Yee、David Oberto、Ethan Turner、Matt Axline（團隊 2022/7 起隸屬 Voya IM，安聯投資仍為管理公司）",
    fee: { ocf: 1.56, total: 1.56, src: "官方月報 2026/9/30（AT 美元總開支比率 1.56%；單一行政管理費 1.50%）" },
    alloc: [["股票", 32.7], ["債券", 33.0], ["可轉債", 26.8], ["現金", 7.5]],
    allocSrc: "安聯投信月報 2026/10/31（債券＝美國非投資等級債 32.95%；現金＝流動資金 6.28%＋其他 1.28%＋選擇權 −0.02%）",
    credit: {
      kind: "sector",
      items: [["非投資等級債（BBB- 以下）", 31.59], ["可轉債（BBB- 以上）", 23.97], ["可轉債（BBB- 以下，含未評等）", 5.61], ["投資等級債（BBB- 以上）", 0.99]],
      note: "官方月報依「高收益債／可轉債」分別揭露 BBB- 以上與以下的比例（占全基金）。純債券部位幾乎全是非投資等級債（殖利率約 7.8%、存續期間約 4 年）；可轉債則多為投資等級發行人，但價格隨股價波動，股性較強。",
      src: "官方月報 2026/9/30（10/31 台灣月報改以各部位內的信評級距揭露，口徑不同，暫沿用 9/30）",
    },
    countries: [["美國", 92.1], ["盧森堡", 1.3], ["加拿大", 1.2], ["荷蘭", 0.4], ["丹麥", 0.4], ["其他", 1.1], ["現金", 3.5]],
    countriesSrc: "官方月報 2026/9/30（依國家；其他為英國、澳洲、日本、摩納哥；10/31 台灣月報未列國家別）",
    holdings: [["NVIDIA", 3.0], ["Apple", 2.7], ["Microsoft", 2.4], ["Amazon", 1.6], ["Alphabet（債）", 1.2], ["Meta（債）", 0.9], ["Johnson & Johnson", 0.9], ["Live Nation（可轉債）", 0.9], ["AMD", 0.8], ["JPMorgan Chase", 0.7]],
    holdingsSrc: "安聯投信月報 2026/10/31（前十大；Alphabet、Meta 為 2029 年到期公司債）",
    intro: "全球規模逾 500 億美元的大型股債混合基金。資產大致三等分：美國大型股（視情況賣出買權收取權利金）、可轉換公司債、美國非投資等級債，約 9 成以上投資美國。經理團隊於 2022 年轉至 Voya IM，安聯投資仍是基金的管理公司。",
    special: [
      "結構和其他股債混合基金不同：以「股票＋可轉債＋非投資等級債」各約三分之一，沒有公債與投資等級公司債，靠可轉債的股性與高收益債的票息取得報酬。",
      "股票部位會視情況賣出買權收取權利金（掩護性買權），盤整時可增加收益，但大漲時報酬會被封頂。",
      "AT 累積型不配息：同基金 AM 月配級別年化配息率約 8%，配息可能來自本金；選累積型可避免淨值被配息侵蝕。",
      "10 年年化約 7.0%，在有 10 年紀錄的境外股債混合基金中僅次於駿利亨德森平衡。",
    ],
    cautions: [
      "債券部位幾乎全是非投資等級債，加上可轉債，股債同跌時抗跌力有限：2022 年下跌約 19.7%，是十一檔中有該年紀錄的境外基金跌最多；2020 年疫情最大回撤約 −26%。",
      "近期落後：本站計算近 3 年年化約 7.4%、Sharpe 約 0.4，在境外股債混合基金中最低；近 1 年約 −1.0%。",
      "與貝萊德環球資產配置的週報酬相關係數約 0.93、與施羅德環球收益成長約 0.89，同時持有分散效果有限。",
      "超過 9 成集中在美國，股票偏大型科技（NVIDIA、Apple、Microsoft 等）；衍生性商品淨曝險上限可達 50%。",
    ],
  },
});
const ORDER = ["franklin", "schroder", "gaf", "janus", "pimco", "sgehi", "tw50", "twhdlv", "leaders", "yuantami", "allianz"];
const FUNDS = ORDER.map((key, i) => {
  const m = M[key], q = INFO[key];
  const per = {};
  per.si = { cum: r4(m.per.si.cum), vol: r4(m.per.si.vol), months: m.per.si.months };
  for (const n of [1, 3, 5, 10]) per[n] = m.per[n] ? { ret: r4(m.per[n].ret), vol: r4(m.per[n].vol), sharpe: Math.round(m.per[n].sharpe * 100) / 100, rf: r4(m.per[n].rf) } : null;
  const dd = d => ({ dd: r4(d.dd), peak: d.peak, trough: d.trough, recover: d.recover });
  const cal = {}; for (const [y, v] of Object.entries(m.cal)) cal[y] = r4(v);
  return {
    key, no: i + 1, name: m.name, dataNote: { franklin: "2016/11 前以 A(Mdis) 含息回推", pimco: "2024/7 前以 M 月收息含息、H 機構級別回推" }[key] || "", cur: m.cur, inception: m.inception, dataStart: m.dataStart, end: m.end,
    aum: m.aum, aumCur: m.aumCur, category: m.category, risk: "RR" + m.risk,
    per, mdd3: dd(m.mdd3), mddAll: dd(m.mddAll), cal,
    sectors: sectors(key), ...q,
  };
});
// ---------- 配息級別（配息質押試算用）----------
// 預期年配息率＝近 12 個月每一期「配息 ÷ 除息日淨值 × 年配息次數」的平均；含息報酬以配息再投入計算
const DIV_CLASSES = require("./div-classes.js");
const dayTW = t => new Date((t + 8 * 3600) * 1000).toISOString().slice(0, 10);
const DIV = {};
for (const key of ORDER) {
  const c = DIV_CLASSES[key];
  if (!c.id) { DIV[key] = { cls: c.cls, id: null, freq: 0, n12: 0, avg12: 0, yieldNow: 0, ttm: 0, tr: {}, px: {}, hist: [] }; continue; }
  const d = JSON.parse(fs.readFileSync(`raw/div_${key}.json`));
  const s = d.tradeDate.map((t, i) => [dayTW(t), d.nav[i]]).filter(x => x[1] != null).sort((a, b) => a[0] < b[0] ? -1 : 1);
  const dv = d.divs.map(x => ({ d: dayTW(x.excludingDate), v: +x.totalDistribution, cap: x.distributeCapitalRatio == null ? null : +x.distributeCapitalRatio })).filter(x => x.v > 0).sort((a, b) => a.d < b.d ? -1 : 1);
  let units = 1, j = 0; const tr = [];
  for (const [dt, v] of s) { while (j < dv.length && dv[j].d <= dt) { units *= 1 + dv[j].v / v; j++; } tr.push([dt, v * units, v]); }
  const end = tr.at(-1);
  const at = n => { const t = new Date(end[0]); t.setFullYear(t.getFullYear() - n); const ds = t.toISOString().slice(0, 10); const i = tr.findIndex(x => x[0] > ds) - 1; return i >= 0 ? tr[i] : null; };
  const ann = (n, idx) => { const a = at(n); return a ? r4(Math.pow(end[idx] / a[idx], 1 / n) - 1) : null; };
  const cut = new Date(new Date(end[0]).getTime() - 365 * 864e5).toISOString().slice(0, 10);
  const last12 = dv.filter(x => x.d > cut);
  // 年配息次數：由最近幾次配息的間隔中位數判斷（剛開始配息的級別預設為月配）
  const gaps = dv.slice(-7).map((x, i, a) => i ? (new Date(x.d) - new Date(a[i - 1].d)) / 864e5 : null).filter(x => x != null).sort((a, b) => a - b);
  const g = gaps.length ? gaps[gaps.length >> 1] : null;
  const freq = g == null ? (dv.length ? 12 : 0) : g < 45 ? 12 : g < 135 ? 4 : g < 270 ? 2 : 1;
  const navAt = dt => { let v = s[0][1]; for (const x of s) { if (x[0] > dt) break; v = x[1]; } return v; };
  const hist = last12.map(x => [x.d, x.v, r4(x.v / navAt(x.d) * freq), x.cap]);
  const lastD = dv.at(-1), caps = last12.filter(x => x.cap != null);
  DIV[key] = {
    cls: c.cls, id: c.id, end: end[0], nav: end[2], start: s[0][0], freq, n12: last12.length,
    lastDiv: lastD ? lastD.v : null, lastDate: lastD ? lastD.d : null,
    yieldNow: lastD ? r4(lastD.v * freq / end[2]) : 0,
    avg12: hist.length ? r4(hist.reduce((a, x) => a + x[2], 0) / hist.length) : 0,
    ttm: r4(last12.reduce((a, x) => a + x.v, 0) / end[2]),
    // 基金公司揭露的「配息來自本金」比例（近 12 個月有揭露的期數平均，%）
    capRatio: caps.length ? Math.round(caps.reduce((a, x) => a + x.cap, 0) / caps.length * 10) / 10 : null, capN: caps.length,
    tr: { 1: ann(1, 1), 3: ann(3, 1), 5: ann(5, 1) }, px: { 1: ann(1, 2), 3: ann(3, 2), 5: ann(5, 2) }, hist,
  };
}
const CORR = {}; for (const a of ORDER) { CORR[a] = {}; for (const b of ORDER) CORR[a][b] = corr[a][b].n < 26 ? null : Math.round(corr[a][b].r * 100) / 100; }
const ends = ORDER.map(k => [k, M[k].end]);
// updated：執行本腳本的日期（台北時間）；reports：月報資料月份，更新月報時請一併修改
const AS_OF = { updated: new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10), reports: "2026 年 10～11 月", end: ends.map(x => x[1]).sort().at(-1), lagging: ends.filter(x => x[1] < ends.map(y => y[1]).sort().at(-1)).map(([k, d]) => ({ key: k, short: INFO[k].short, end: d })) };
const header = "// 由資料整理腳本產生：淨值計算至 " + AS_OF.end.replace(/-/g, "/") + "，持股與配置為 2026 年 10–11 月月報\n";
fs.writeFileSync(OUT + "data.js", header + "const AS_OF = " + JSON.stringify(AS_OF) + ";\n\nconst FUNDS = " + JSON.stringify(FUNDS, null, 1) + ";\n\nconst CORR = " + JSON.stringify(CORR) + ";\n\n// 配息級別的配息率與含息報酬（配息質押試算用）\nconst DIV = " + JSON.stringify(DIV) + ";\n");
// 以該週週五為日期，讓台股與境外基金的週資料對齊同一組日期
const friday = d => { const t = new Date(d + "T00:00:00Z"); t.setUTCDate(t.getUTCDate() + ((5 - t.getUTCDay() + 7) % 7)); return t.toISOString().slice(0, 10); };
const SERIES = {}; for (const k of ORDER) SERIES[k] = M[k].weekly.map(([d, v]) => [[friday(d), AS_OF.end].sort()[0], v]); // 最後一週尚未過完時，不超過資料截止日
fs.writeFileSync(OUT + "series.js", "// 每週最後一個交易日的淨值（原幣），供走勢圖使用\nconst SERIES = " + JSON.stringify(SERIES) + ";\n");
console.log("ok", fs.statSync(OUT + "data.js").size, fs.statSync(OUT + "series.js").size);
