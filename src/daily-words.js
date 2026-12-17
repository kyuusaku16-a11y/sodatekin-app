const hitomi = { author: '人見絹枝', source: '青空文庫『世界記録と私』', url: 'https://www.aozora.gr.jp/cards/001809/files/56844_65461.html' };
const kano = { author: '嘉納治五郎', source: '講道館「講道館柔道の歴史」', url: 'https://www.kodokan.org/history/' };
const musashi = { author: '宮本武蔵', source: '国立国会図書館『五輪の書』水の巻', url: 'https://dl.ndl.go.jp/pid/1071527/1/23' };
const milestones = {
  3: { ...kano, text: '精力善用' },
  7: { ...musashi, text: '千里の道も一足づつ運ぶなり。' },
  14: { ...hitomi, text: '競技をやっておってよかったと\n初めてうれしかった。' },
  30: { author: '上杉鷹山', text: '成せば成る', source: '米沢市上杉博物館「上杉鷹山書状」', url: 'https://www.denkoku-no-mori.yonezawa.yamagata.jp/togodb/capt.php?ID=21485' },
  50: { author: '二宮尊徳', text: '積小為大', source: '小田原市「積小為大」', url: 'https://www.city.odawara.kanagawa.jp/public-i/facilities/library/hoshizaki/chapter03.html' },
  100: { author: '世阿弥', text: '初心不可忘', source: '文化デジタルライブラリー『花鏡』', url: 'https://www2.ntj.jac.go.jp/dglib/contents/learn/edc9/zeami/gyouseki/kakyou_details.html' },
  250: { ...kano, text: '自他共栄' },
  365: { ...hitomi, text: '元気にしてくれた、世間の人々が。' },
  500: { author: '松尾芭蕉', text: '月日は百代の過客にして、\n行かふ年も又旅人也。', source: '『おくのほそ道』序文', url: 'https://www2.yamanashi-ken.ac.jp/~itoyo/basho/okunohosomichi/okuno011.htm' },
  1000: { ...musashi, text: '千日の稽古を鍛とし、\n万日の稽古を錬とす。' },
};

const readings = {
  2: { source: 'イチローの引退会見を読む（日刊スポーツ）', url: 'https://www.nikkansports.com/baseball/mlb/news/201903220000431.html' },
  6: { source: '内村航平のインタビューを読む（GQ JAPAN）', url: 'https://www.gqjapan.jp/article/20240725-kohei-uchimura-paris-2024-artistic-gymnastics' },
  7: { source: 'イチローの殿堂入りスピーチを読む（MLB）', url: 'https://www.mlb.com/ja/news/2025-baseball-hall-of-fame-induction-ceremony' },
  10: { source: '有森裕子のインタビューを読む（ラジオ関西）', url: 'https://jocr.jp/raditopi/2025/07/23/645564/' },
  24: { source: '三浦知良のインタビューを読む（ONODERA GROUP）', url: 'https://www.onodera-group.jp/brand-partner/interview_kazu.php' },
  30: { source: '国枝慎吾の特集を読む（柏市公式サイト）', url: 'https://www.city.kashiwa.lg.jp/koho/pr/kohokashiwa-archive/r505-r9/r50801.html' },
  48: { source: '大谷翔平のインタビューを読む（日刊スポーツ）', url: 'https://www.nikkansports.com/baseball/mlb/news/202311290000667.html' },
  50: { source: '池江璃花子のメッセージを読む（本人公式サイト）', url: 'https://www.rikako-ikee.jp/information/2021/07/41.html' },
  66: { source: '羽生結弦の会見を読む（朝日新聞GLOBE＋）', url: 'https://globe.asahi.com/article/14673858' },
  100: { source: '高橋尚子のインタビューを読む（TOKYO UPDATES）', url: 'https://www.tokyoupdates.metro.tokyo.lg.jp/post-1622/' },
};

// 通算日順。外国語の原典から訳したものは、表示と共有の両方に「試訳」を添える。
const dailyQuotes = [
  {
    text: 'まずは、\n小さなことから始めよう。',
    author: 'エピクテトス', source: '『提要』第12章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/45109/pg45109-images.html#c4',
  },
  {
    text: '僕の前に道はない　\n僕の後ろに道は出来る',
    author: '高村光太郎', source: '『道程』',
    url: 'https://www.aozora.gr.jp/cards/001168/files/59185_75168.html',
  },
  {
    text: 'オレに勝てるのは\nオレだけだ',
    character: '青峰大輝', author: '藤巻忠俊', work: '『黒子のバスケ』',
    url: 'https://news.mynavi.jp/article/20220510-2332586/',
  },
  {
    text: '明日は新しい一日で、\nまだ一つも失敗していないんだもの。',
    author: 'L・M・モンゴメリ', source: '『赤毛のアン』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/45/pg45-images.html#link2HCH0021',
  },
  {
    text: '知っている人より、好きな人。\n好きな人より、楽しむ人。',
    author: '孔子', source: '『論語』 雍也', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00145',
  },
  {
    text: '怖くないふりをしていたら、\nだんだん怖くなくなった。',
    author: 'セオドア・ルーズベルト', source: '『自伝』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/3335/pg3335-images.html',
  },
  {
    text: 'ふたたびサビついた\nスパイクシューズを手入れした。',
    author: '人見絹枝', source: '『世界記録と私』',
    url: 'https://www.aozora.gr.jp/cards/001809/files/56844_65461.html',
  },
  {
    text: '成功は、どこまで登ったかより、\n何を乗り越えたかで測るものだ。',
    author: 'ブッカー・T・ワシントン', source: '『Up from Slavery』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2376/pg2376-images.html#link2HCH0002',
  },
  {
    text: 'オレは………\nオレは今なんだよ!!',
    character: '桜木花道', author: '井上雄彦', work: '『SLAM DUNK』',
    url: 'https://www.animatetimes.com/news/details.php?id=1624597546',
  },
  {
    text: '歩く習慣は歩くことで、\n走る習慣は走ることで身につく。',
    author: 'エピクテトス', source: '『語録』第2巻第18章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/10661/pg10661-images.html',
  },
  {
    text: 'その人の身体及び趣好に\n適した運動を遣れば好いのである。',
    author: '大隈重信', source: '『運動』',
    url: 'https://www.aozora.gr.jp/cards/001879/files/58101_64634.html',
  },
  {
    text: '失敗は、もっといいやり方で\nやり直す機会にすぎない。',
    author: 'ヘンリー・フォード', source: '『My Life and Work』序章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/7213/pg7213-images.html#id00069',
  },
  {
    text: 'こんなにうまい水が\nあふれてゐる',
    author: '種田山頭火', source: '『草木塔』',
    url: 'https://www.aozora.gr.jp/cards/000146/files/749_34457.html',
  },
  {
    text: '覚えるには時間も練習も要ったが、\nそのかいはあったと思う。',
    author: 'ジョン・モンゴメリー・ウォード', source: '『Base-Ball』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/19975/pg19975-images.html#chapter12',
  },
  {
    text: 'ところで平凡な俺よ、\n下を向いている暇はあるのか？',
    character: '田中龍之介', author: '古舘春一', work: '『ハイキュー!!』',
    url: 'https://realsound.jp/book/2024/07/post-1712745.html',
  },
  {
    text: '焦ると神経が乱れ、\nプレーが崩れる。',
    author: 'ハリー・バードン', source: '『The Complete Golfer』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/28107/pg28107-images.html#Page_164',
  },
  {
    text: '抱えきれないほどの大木も、\n産毛ほどの芽から育つ。',
    author: '老子', source: '『道徳経』第64章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: '嵐は怖くないわ。\n自分の船の操り方を\n覚えているところだもの。',
    author: 'ルイーザ・メイ・オルコット', source: '『若草物語』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/514/pg514-images.html#chap44',
  },
  {
    text: '僕は、きょうから\n日記をつける。',
    author: '太宰治', source: '『正義と微笑』',
    url: 'https://www.aozora.gr.jp/cards/000035/files/1577_8581.html',
  },
  {
    text: '失敗をこわがる人は\n科学者にはなれない。',
    author: '寺田寅彦', source: '『科学者とあたま』',
    url: 'https://www.aozora.gr.jp/cards/000042/files/2359_13797.html',
  },
  {
    text: '疲れを残さないくらいに少しずつ。\n練習量はゆっくり増やす。',
    author: 'メアリー・C・モーガン', source: '『Girls and Athletics』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/56134/pg56134-images.html#Page_9',
  },
  {
    text: '人には、自分の運命を\n自分で決められる時がある。',
    author: 'ウィリアム・シェイクスピア', source: '『ジュリアス・シーザー』第1幕第2場', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1522/pg1522-images.html#sceneI_17.2',
  },
  {
    text: 'この山には三度挑んだ。\n三度とも、みごとに失敗した。',
    author: 'エドワード・ウィンパー', source: '『アルプス登攀記』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/41234/pg41234-images.html#chap05',
  },
  {
    text: '私は、私のままでここにいる。\nそれで十分だ。',
    author: 'ウォルト・ホイットマン', source: '『草の葉』 ぼく自身の歌', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1322/pg1322-images.html#link2H_4_0027',
  },
  {
    text: '強いって、\n一体どんな気持ちですか？',
    character: '幕之内一歩', author: '森川ジョージ', work: '『はじめの一歩』',
    url: 'https://shonenmagazine.com/special_page/hajimenoippo/',
  },
  {
    text: 'ああここにおれの\n進むべき道があった！',
    author: '夏目漱石', source: '『私の個人主義』',
    url: 'https://www.aozora.gr.jp/cards/000148/files/772_33100.html',
  },
  {
    text: '誰かが努力する姿を見て、\n私たちも努力を始め、続けていく。',
    author: 'ウィリアム・ジェームズ', source: '『心理学についての教師への講話』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/16287/pg16287-images.html#VII__WHAT_THE_NATIVE_REACTIONS_ARE',
  },
  {
    text: '水の尽きるところまで歩き、\n座って雲がわくのを見る。',
    author: '王維', source: '「終南別業」', translated: true,
    url: 'https://zh.wikisource.org/wiki/終南別業',
  },
  {
    text: 'いい打者にいちばん\n大切なのは、勇気だ。',
    author: 'ジョン・モンゴメリー・ウォード', source: '『Base-Ball』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/19975/pg19975-images.html#chapter12',
  },
  {
    text: '昨日に戻ってもしかたないわ。\n昨日の私は別人だもの。',
    author: 'ルイス・キャロル', source: '『不思議の国のアリス』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/11/pg11-images.html#chap10',
  },
  {
    text: '職人は、いい仕事をするために、\nまず道具を研ぐ。',
    author: '孔子', source: '『論語』 衛霊公', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00399',
  },
  {
    text: '一日をよく過ごせば、\n心地よい眠りが訪れる。',
    author: 'レオナルド・ダ・ヴィンチ', source: '『手記』第1173節', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/5000/pg5000-images.html#id04974',
  },
  {
    text: '海賊王に\nおれはなる!!!!',
    character: 'モンキー・D・ルフィ', author: '尾田栄一郎', work: '『ONE PIECE』',
    url: 'https://one-piece.com/story/east_blue/index.html',
  },
  {
    text: 'どうすれば自分がわかるか。\n考えるよりも、やってみることだ。',
    author: 'ヨハン・ヴォルフガング・フォン・ゲーテ', source: '『箴言と省察』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/33670/pg33670-images.html#a2',
  },
  {
    text: '刻む手を止めなければ、\n金属にも石にも彫り込める。',
    author: '荀子', source: '『荀子』勧学篇', translated: true,
    url: 'https://zh.wikisource.org/wiki/荀子/勸學篇',
  },
  {
    text: '自分に聞こえている音楽に\n合わせて歩かせてやろう。',
    author: 'ヘンリー・デイヴィッド・ソロー', source: '『ウォールデン』 結び', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/205/pg205-images.html#chap19',
  },
  {
    text: '分け入つても\n分け入つても青い山',
    author: '種田山頭火', source: '『草木塔』',
    url: 'https://www.aozora.gr.jp/cards/000146/files/749_34457.html',
  },
  {
    text: '思いどおりに投げるには、\n長く根気よく練習する必要がある。',
    author: 'ジョン・モンゴメリー・ウォード', source: '『Base-Ball』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/19975/pg19975-images.html#chapter3',
  },
  {
    text: '人は良き習慣を\n造らねばならぬ',
    author: '渋沢栄一', source: '『論語と算盤』人生は努力にあり',
    url: 'https://eiichi.shibusawa.or.jp/features/rongotosoroban/chapter3-9.html',
  },
  {
    text: '今の今まで、自分のことが\nわかっていなかった。',
    author: 'ジェイン・オースティン', source: '『高慢と偏見』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1342/pg1342-images.html#page_259',
  },
  {
    text: '雲の向こうでは、\n今も太陽が輝いている。',
    author: 'ヘンリー・ワズワース・ロングフェロー', source: '『詩集』 雨の日', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1365/pg1365-images.html#chap26',
  },
  {
    text: '小さな成功が、\n大きな成功につながることもある。',
    author: 'アーノルド・ベネット', source: '『自分の時間』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2274/pg2274-images.html#chap03',
  },
  {
    text: '翌日に響くほどやるより、\n少しずつ続けたほうが\nいいことが多い。',
    author: 'メアリー・C・モーガン', source: '『Girls and Athletics』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/56134/pg56134-images.html#Page_9',
  },
  {
    text: '今日はどんな良いことを\nしようか。',
    author: 'ベンジャミン・フランクリン', source: '『自伝』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/20203/pg20203-images.html#IX',
  },
  {
    text: '俺の敵は\nだいたい俺です',
    character: '南波六太', author: '小山宙哉', work: '『宇宙兄弟』',
    url: 'https://koyamachuya.com/about/character/nambamutta/',
  },
  {
    text: '風に乗り、波を破って\n進む時が、きっと来る。',
    author: '李白', source: '「行路難」其の一', translated: true,
    url: 'https://zh.wikisource.org/wiki/行路難_(李白)',
  },
  {
    text: 'まじめに取り組んで失敗しても、\n恥じることはない。',
    author: 'ヘンリー・フォード', source: '『My Life and Work』序章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/7213/pg7213-images.html#id00069',
  },
  {
    text: '幸福は力である。',
    author: '三木清', source: '『人生論ノート』幸福について',
    url: 'https://www.aozora.gr.jp/cards/000218/files/1914_63525.html',
  },
  {
    text: 'たった一人でも\n心が折れるのを防げたら、\n私の人生には意味がある。',
    author: 'エミリー・ディキンソン', source: '『詩集』第1集', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2678/pg2678-images.html#id00052',
  },
  {
    text: '難関に出会っても\n存外どうにかして\nそれを切り抜けて行く。',
    author: '寺田寅彦', source: '『科学者とあたま』',
    url: 'https://www.aozora.gr.jp/cards/000042/files/2359_13797.html',
  },
  {
    text: '三人で歩けば、\n必ず誰かが私の先生になる。',
    author: '孔子', source: '『論語』 述而', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00177',
  },
  {
    text: '私は鳥じゃない。\n私を捕らえておける\n網なんてない。',
    author: 'シャーロット・ブロンテ', source: '『ジェイン・エア』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1260/pg1260-images.html',
  },
  {
    text: '花を見る事が何より楽しみであって\n厭く事を知らない。',
    author: '牧野富太郎', source: '『牧野富太郎自叙伝』',
    url: 'https://www.aozora.gr.jp/cards/001266/files/55789_52788.html',
  },
  {
    text: '上の空で八時間練習するより、\n集中して二時間弾くほうがいい。',
    author: 'レオポルト・アウアー', source: '『Violin Mastery』第2章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/15535/pg15535-images.html#Page_14',
  },
  {
    text: '流れる水は、くぼみを\n満たしてから先へ進む。',
    author: '孟子', source: '『孟子』尽心上', translated: true,
    url: 'https://zh.wikisource.org/wiki/孟子/盡心上',
  },
  {
    text: '新しい事態を前に、\n考え方も行動も\n新たにしなければならない。',
    author: 'エイブラハム・リンカーン', source: '『リンカーン文書集』 1862年の年次教書', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/3253/pg3253-images.html',
  },
  {
    text: '何かに挑んだ。\n何かをやり遂げた。\n今夜はゆっくり休める。',
    author: 'ヘンリー・ワズワース・ロングフェロー', source: '『詩集』 村の鍛冶屋', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1365/pg1365-images.html#chap23',
  },
  {
    text: '“弱さ”があるから\n本当の“強さ”を知れるんだ',
    character: '河了貂', author: '原泰久', work: '『キングダム』',
    url: 'https://news.mynavi.jp/article/20230116-2539596/',
  },
  {
    text: '心が静かでなければ、\n遠くまでは行けない。',
    author: '諸葛亮', source: '「誡子書」', translated: true,
    url: 'https://zh.wikisource.org/wiki/誡子書',
  },
  {
    text: 'お互いの暮らしを\n少しでも楽にするために、\n生きてるんじゃない？',
    author: 'ジョージ・エリオット', source: '『ミドルマーチ』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/145/pg145-images.html#chap72',
  },
  {
    text: '挑戦して勝つことの\n次にすてきなのは、\n挑戦して負けることよ。',
    author: 'L・M・モンゴメリ', source: '『赤毛のアン』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/45/pg45-images.html#link2HCH0035',
  },
  {
    text: '根気とは、\n何かを始めることではなく、\n続けることだ。',
    author: 'レオナルド・ダ・ヴィンチ', source: '『手記』第690節', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/5000/pg5000-images.html#id02715',
  },
  {
    text: '私たちの強さは、\n弱さから育つ。',
    author: 'ラルフ・ウォルドー・エマーソン', source: '『エッセイ』第1集 報償', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2944/pg2944-images.html#link2H_4_0003',
  },
  {
    text: '見逃しやすいことに気づき、\nじっくり観察するのは得意だと思う。',
    author: 'チャールズ・ダーウィン', source: '『自伝』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2010/pg2010-images.html#link2H_4_0007',
  },
  {
    text: '人に勝つ者には力がある。\n自分に勝つ者は強い。',
    author: '老子', source: '『道徳経』第33章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: 'よく考えて、ゆっくりと。\n急ぐ者はつまずく。',
    author: 'ウィリアム・シェイクスピア', source: '『ロミオとジュリエット』第2幕第3場', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1513/pg1513-images.html#sceneII_30.3',
  },
  {
    text: '涙を恥じることなんて、\n少しもない。',
    author: 'チャールズ・ディケンズ', source: '『大いなる遺産』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1400/pg1400-images.html#chap19',
  },
  {
    text: '急がず、一歩一歩、\n足元をよく見ること。',
    author: 'エドワード・ウィンパー', source: '『アルプス登攀記』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/41234/pg41234-images.html#chap22',
  },
  {
    text: '熱意なしに成し遂げられた\n偉業は一つもない。',
    author: 'ラルフ・ウォルドー・エマーソン', source: '『エッセイ』第1集 円', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2944/pg2944-images.html#link2H_4_0010',
  },
  {
    text: '何度でも\n生まれ変わってやる',
    character: '潔世一', author: '金城宗幸・ノ村優介', work: '『ブルーロック』',
    url: 'https://otalab.net/anime/bluelock_meigen/',
  },
  {
    text: '雨風に吹かれた道を振り返る。\n帰ろう。もう雨も晴れもない。',
    author: '蘇軾', source: '「定風波」', translated: true,
    url: 'https://zh.wikisource.org/wiki/定風波_(莫聽穿林打葉聲)',
  },
  {
    text: '本を読むだけで、\nチェスがうまくなる人はいない。',
    author: 'ホセ・ラウル・カパブランカ', source: '『チェスの基礎』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/33870/pg33870-images.html#page13',
  },
  {
    text: '体と同じように、\n心も日陰から日なたへ移せる。',
    author: 'アンドリュー・カーネギー', source: '『Autobiography of Andrew Carnegie』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/17976/pg17976-images.html#Page_3',
  },
  {
    text: 'どこまでもどこまでも\n一緒に行こう。',
    author: '宮沢賢治', source: '『銀河鉄道の夜』',
    url: 'https://www.aozora.gr.jp/cards/000081/files/456_15050.html',
  },
  {
    text: '終わりにも、始めたときと\n同じだけ心を配れば、\nしくじらない。',
    author: '老子', source: '『道徳経』第64章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: '友だちが欲しければ、\n自分が友だちになるしかない。',
    author: 'ラルフ・ウォルドー・エマーソン', source: '『エッセイ』第1集 友情', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2944/pg2944-images.html#link2H_4_0006',
  },
  {
    text: '何が起ころうと、\nどんなにつらい一日も過ぎていく。',
    author: 'ウィリアム・シェイクスピア', source: '『マクベス』第1幕第3場', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1533/pg1533-images.html#sceneI_20.3',
  },
  {
    text: '知っていることと、\n知らないことをわきまえる。\nそれが知ることだ。',
    author: '孔子', source: '『論語』 為政', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00036',
  },
  {
    text: 'なんとかなるよ、\n絶対だいじょうぶだよ',
    character: '木之本桜', author: 'CLAMP', work: '『カードキャプターさくら』',
    url: 'https://ccsakura-official.com/25th/core_sys/images/main/special/sp_vol01.pdf#page=2',
  },
  {
    text: '何かを決めたら、実行できる\n最初の機会を逃さないこと。',
    author: 'ウィリアム・ジェームズ', source: '『心理学についての教師への講話』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/16287/pg16287-images.html#VIII__THE_LAWS_OF_HABIT',
  },
  {
    text: '歩きつづける\n彼岸花咲きつづける',
    author: '種田山頭火', source: '『草木塔』',
    url: 'https://www.aozora.gr.jp/cards/000146/files/749_34457.html',
  },
  {
    text: '先を恐れ、失敗を恐れると、\n自分の行動に限りを設けてしまう。',
    author: 'ヘンリー・フォード', source: '『My Life and Work』序章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/7213/pg7213-images.html#id00069',
  },
  {
    text: '私はいつだって、\n体面を保つより、幸せでいたい。',
    author: 'シャーロット・ブロンテ', source: '『ジェイン・エア』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1260/pg1260-images.html',
  },
  {
    text: '早くやろうとすれば、\nかえってたどり着けない。',
    author: '孔子', source: '『論語』 子路', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00330',
  },
  {
    text: '友情は、行動の中で育ち、\n行動によって続いていく。',
    author: 'ヨハン・ヴォルフガング・フォン・ゲーテ', source: '『箴言と省察』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/33670/pg33670-images.html#a248',
  },
  {
    text: '今この瞬間から、\n限界を脱ぎ捨てようと私は決める。',
    author: 'ウォルト・ホイットマン', source: '『草の葉』 大道の歌', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1322/pg1322-images.html#link2H_4_0084',
  },
  {
    text: '小さな流れも、\n集まらなければ大河にならない。',
    author: '荀子', source: '『荀子』勧学篇', translated: true,
    url: 'https://zh.wikisource.org/wiki/荀子/勸學篇',
  },
  {
    text: '間接の努力は準備の努力で、\n基礎となり源泉となるものである。',
    author: '幸田露伴', source: '『努力論』',
    url: 'https://www.aozora.gr.jp/cards/000051/files/4331_42264.html',
  },
  {
    text: '俺を誰だと\n思っていやがる!',
    character: 'カミナ', author: 'GAINAX', work: '『天元突破グレンラガン』',
    url: 'https://www.gurren-lagann.net/spe/kawakami.html',
  },
  {
    text: '夢を見る人たちが、\n世界を救う。',
    author: 'ジェームズ・アレン', source: '『As a Man Thinketh』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/4507/pg4507-images.html#visions',
  },
  {
    text: '難しいことには、\nまだ易しいうちに取りかかる。',
    author: '老子', source: '『道徳経』第63章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: '脅かされるたびに、\nかえって勇気がわいてくるんです。',
    author: 'ジェイン・オースティン', source: '『高慢と偏見』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1342/pg1342-images.html#page_218',
  },
  {
    text: '万全の準備をした人に、\n勝利は訪れる。\n人はそれを運と呼ぶ。',
    author: 'ロアール・アムンセン', source: '『南極点』第2章', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/4229/pg4229-images.html#ix',
  },
  {
    text: '学んだことを折にふれて試す。\nこれもまた楽しい。',
    author: '孔子', source: '『論語』 学而', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00003',
  },
  {
    text: '一人で行く人は、\n今日出発できる。',
    author: 'ヘンリー・デイヴィッド・ソロー', source: '『ウォールデン』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/205/pg205-images.html',
  },
  {
    text: '世の中を少しずつ良くしているのは、\n歴史に残らない行いでもある。',
    author: 'ジョージ・エリオット', source: '『ミドルマーチ』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/145/pg145-images.html#chap87',
  },
  {
    text: '慎重さを欠けば、\n勇気も力も役に立たない。',
    author: 'エドワード・ウィンパー', source: '『アルプス登攀記』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/41234/pg41234-images.html#chap22',
  },
  {
    text: '自分の力に自信が持てるまで、\n練習しなさい。',
    author: 'メアリー・C・モーガン', source: '『Girls and Athletics』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/56134/pg56134-images.html#Page_9',
  },
  {
    text: '柔らかく弱いものが、\n硬く強いものに勝つ。',
    author: '老子', source: '『道徳経』第36章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: '心の穏やかさは、\n知恵がもたらす美しい宝石の一つだ。',
    author: 'ジェームズ・アレン', source: '『As a Man Thinketh』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/4507/pg4507-images.html#serenity',
  },
  {
    text: 'どの一打にも、\n自信と落ち着きがいる。',
    author: 'ハリー・バードン', source: '『The Complete Golfer』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/28107/pg28107-images.html#Page_173',
  },
  {
    text: 'もっと明るく生き生きと\n生活をする道を見付けたい',
    author: '宮沢賢治', source: '『農民芸術概論綱要』',
    url: 'https://www.aozora.gr.jp/cards/000081/files/2386_13825.html',
  },
  {
    text: '俺は、俺の責務を\n全うする！',
    character: '煉獄杏寿郎', author: '吾峠呼世晴', work: '『鬼滅の刃』',
    url: 'https://www.oricon.co.jp/news/2214739/full/',
  },
  {
    text: '朝ごはんの前に、\nありえないことを六つも\n信じたことがあるよ。',
    author: 'ルイス・キャロル', source: '『鏡の国のアリス』', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/12/pg12-images.html#link2HCH0005',
  },
  {
    text: '沈んだ舟のそばを千の帆が過ぎ、\n病んだ木の前では万の木に春が来る。',
    author: '劉禹錫', source: '「酬楽天揚州初逢席上見贈」', translated: true,
    url: 'https://zh.wikisource.org/wiki/酬樂天揚州初逢席上見贈',
  },
  {
    text: '私が気にかけるのは\n自分が何をすべきかだ。\n人の思惑ではない。',
    author: 'ラルフ・ウォルドー・エマーソン', source: '『エッセイ』第1集 自己信頼', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2944/pg2944-images.html#link2H_4_0002',
  },
  {
    text: '私も、生まれながらにして\n知っていたわけではない。',
    author: '孔子', source: '『論語』 述而', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/23839/pg23839-images.html#id00175',
  },
  {
    text: '成功の甘さを\nいちばんよく知るのは、\n成功したことのない人。',
    author: 'エミリー・ディキンソン', source: '『詩集』第1集', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2678/pg2678-images.html#id00031',
  },
  {
    text: '今日の道の\nたんぽぽ咲いた',
    author: '種田山頭火', source: '『草木塔』',
    url: 'https://www.aozora.gr.jp/cards/000146/files/749_34457.html',
  },
  {
    text: '働くことを学ぼう。\nそして、待つことも。',
    author: 'ヘンリー・ワズワース・ロングフェロー', source: '『詩集』 人生讃歌', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1365/pg1365-images.html#chap04',
  },
  {
    text: '山と川に道が尽きたと思えば、\n柳と花の向こうにまた村がある。',
    author: '陸游', source: '「遊山西村」', translated: true,
    url: 'https://zh.wikisource.org/wiki/遊山西村',
  },
  {
    text: '私にも、誰にも、\nあなたの代わりにその道を\n歩くことはできない。',
    author: 'ウォルト・ホイットマン', source: '『草の葉』 ぼく自身の歌', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1322/pg1322-images.html',
  },
  {
    text: '止めどきを知れば、\n危うい目にあわず、長く続けられる。',
    author: '老子', source: '『道徳経』第44章', translated: true,
    url: 'https://zh.wikisource.org/wiki/道德經_(王弼本)',
  },
  {
    text: 'いいものはみんな、\n野生で、自由だ。',
    author: 'ヘンリー・デイヴィッド・ソロー', source: '「歩く」', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1022/pg1022-images.html',
  },
  {
    text: 'やってみなければ、\n成功することは決してない。',
    author: 'エイブラハム・リンカーン', source: '『リンカーン文書集』 1862年10月13日の書簡', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/3253/pg3253-images.html#Flink2H_4_0202',
  },
  {
    text: '歩きつかれて\n枯草のうへでたより書く',
    author: '種田山頭火', source: '『行乞記』',
    url: 'https://www.aozora.gr.jp/cards/000146/files/44913_30581.html',
  },
  {
    text: '君はヒーローになれる',
    character: 'オールマイト', author: '堀越耕平', work: '『僕のヒーローアカデミア』',
    url: 'https://www.animatetimes.com/news/details.php?id=1625636261',
  },
  {
    text: '私は、自分で思っていたよりも\n大きく、ずっといい人間だった。',
    author: 'ウォルト・ホイットマン', source: '『草の葉』 大道の歌', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/1322/pg1322-images.html#link2H_4_0084',
  },
  {
    text: '自分を信じなさい。',
    author: 'ラルフ・ウォルドー・エマーソン', source: '『エッセイ』第1集 自己信頼', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2944/pg2944-images.html#link2H_4_0002',
  },
  {
    text: '何よりも、\n自分自身に誠実であれ。',
    author: 'ウィリアム・シェイクスピア', source: '『ハムレット』第1幕第3場', translated: true,
    url: 'https://www.gutenberg.org/cache/epub/2265/pg2265-images.html#id00147',
  },
];

const milestoneDays = Object.keys(milestones).map(Number);

export function wordsForDay(days) {
  if (!Number.isSafeInteger(days) || days < 1) return null;
  // 節目では通常の言葉と写真をどちらも次の記録日に持ち越す。
  const regularIndex = milestones[days] ? null : days - 1 - milestoneDays.filter(day => day < days).length;
  const entry = milestones[days] ?? dailyQuotes[regularIndex % dailyQuotes.length];
  // 台詞は話者を言葉のそばに、原作者と作品名を出典に表示する。
  const credit = entry.character ?? entry.author + (entry.translated ? '（試訳）' : '');
  const source = entry.work ? entry.author + entry.work : entry.source;
  // 文章の区切りに入れた改行は、正方形の画像だけで使う。
  const cardLines = entry.text.split('\n');
  return { ...entry, regularIndex, text: cardLines.join(''), cardLines, credit, source, quoted: true, reading: readings[days] };
}
