// A separate virtual clock in each same-origin game realm. Native timers are
// retained for pause UI only. Game timers keep their remaining delay on pause.
(()=>{
 const realNow=performance.now.bind(performance), wallNow=Date.now.bind(Date);
 const nativeSet=window.setTimeout.bind(window), nativeClear=window.clearTimeout.bind(window);
 const wallOrigin=wallNow()-realNow();
 let offset=0, stoppedAt=null, nextId=1;
 const tasks=new Map();let animations=[];
 const now=()=> (stoppedAt===null?realNow():stoppedAt)-offset;
 const dateNow=()=>wallOrigin+now();
 function arm(t){if(stoppedAt!==null||!tasks.has(t.id))return;t.native=nativeSet(()=>{
   t.native=null;if(stoppedAt!==null||!tasks.has(t.id))return;
   if(t.repeat)t.due=now()+t.delay;else tasks.delete(t.id);
   try{t.fn(...t.args);}finally{if(t.repeat&&tasks.has(t.id)&&t.native===null)arm(t);}
 },Math.max(0,t.due-now()));}
 function add(fn,ms,repeat,args){const delay=Math.max(repeat?1:0,Number(ms)||0);const t={id:nextId++,fn,args,delay,repeat,due:now()+delay,native:null};tasks.set(t.id,t);arm(t);return t.id;}
 function clear(id){const t=tasks.get(id);if(!t)return;if(t.native!==null)nativeClear(t.native);tasks.delete(id);}
 function pause(){if(stoppedAt!==null)return;stoppedAt=realNow();for(const t of tasks.values()){if(t.native!==null)nativeClear(t.native);t.native=null;}
   animations=(document.getAnimations?.()||[]).filter(a=>a.playState==='running'||a.pending);for(const a of animations){try{a.pause();}catch(_){}}
 }
 function resume(){if(stoppedAt===null)return;offset+=realNow()-stoppedAt;stoppedAt=null;for(const a of animations){try{if(a.playState==='paused')a.play();}catch(_){}}animations=[];for(const t of tasks.values())if(t.native===null)arm(t);}
 window.shiftClock={now,dateNow,pause,resume,isPaused:()=>stoppedAt!==null,realSet:nativeSet,realClear:nativeClear};
 window.setTimeout=(fn,ms,...args)=>add(fn,ms,false,args);
 window.setInterval=(fn,ms,...args)=>add(fn,ms,true,args);
 window.clearTimeout=window.clearInterval=clear;
})();

;
const JOBS=[['sales','売上入力','PC',20],['mail','メール仕分け','PC',12],['compare','データ照合','PC',8],['product','商品登録','PC',8],['stamp','承認・押印','書類',14],['receipt','領収書仕分け','書類',14],['invoice','請求書照合','書類',8],['folder','資料整理','書類',12]];
const $=id=>document.getElementById(id);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const yen=n=>n.toLocaleString('ja-JP')+'円';

// PC処理完了を表示する時間（ミリ秒）
const PC_FEEDBACK_MS=420;

;
// Normal work mail: archive, action, delete. Full bodies include their own salutations.
const MAILS = [
  [
    [
      "来月の勤務予定の共有",
      "人事部　佐藤",
      "社員各位\n\n来月分の勤務予定表が確定しましたので、社内共有フォルダの「勤務管理」に掲載しました。月初の棚卸しに伴い、営業部と商品管理部の一部で勤務時間が変更されています。\n\n各部署での予定確認にご利用ください。なお、今回の共有に対する返信は不要です。\n人事部　佐藤"
    ],
    [
      "定例会議資料の送付（共有）",
      "総務部　中村",
      "お疲れ様です。総務部の中村です。\n\n本日の定例会議で使用した資料一式を共有いたします。資料には各部署の報告事項、来月の予定および共用設備の利用状況をまとめています。\n\n欠席された方も後日参照できるよう、会議資料フォルダに同じ内容を保存済みです。返信は不要です。"
    ],
    [
      "事務室の利用時間のお知らせ",
      "総務部　施設担当",
      "社員各位\n\n来週より、二階事務室の通常利用時間を午前8時から午後8時までといたします。夜間勤務者については従来どおり、登録済みの社員証で入室できます。\n\n変更後の利用時間は各入口の掲示板にも掲載しております。本メールは周知のみとなります。"
    ],
    [
      "定期設備点検のお知らせ",
      "設備管理部　小林",
      "お疲れ様です。設備管理部です。\n\n明日の午後1時から3時にかけて、空調設備および共用部の照明の定期点検を実施します。点検中は一部の通路を作業員が通行しますが、通常業務への影響はありません。\n\n各部署への事前周知としてお送りしています。返信や申請は不要です。"
    ],
    [
      "業務マニュアル改訂版の共有",
      "業務管理部　石井",
      "各位\n\n伝票登録と書類保管に関する業務マニュアルを改訂しました。今回の改訂では、入力項目の説明と保管先の一覧を追加しています。\n\n最新版は社内ポータルの業務資料欄に掲載済みです。今後の作業時にご参照ください。旧版からの手続き変更はありません。"
    ],
    [
      "営業会議の議事録共有",
      "営業部　佐々木",
      "お疲れ様です。\n\n本日開催した営業会議の議事録を共有いたします。今月の受注状況、主要取引先への納品予定、来月の販売計画について記録しています。\n\n会議で決定した事項は各担当者へ別途連絡済みです。本メールへの回答は不要ですので、資料として保管してください。"
    ],
    [
      "来月の休業日のお知らせ",
      "人事部　勤務管理担当",
      "社員各位\n\n来月の会社指定休業日を社内カレンダーに反映しました。休業日中の窓口業務は停止しますが、事前に登録された夜間勤務および設備保守は通常どおり実施されます。\n\n勤務予定の作成時にご参照ください。個別の勤務変更については担当部署から別途ご連絡します。"
    ],
    [
      "社内報・今月号の配布",
      "総務部　広報担当",
      "お疲れ様です。\n\n今月の社内報を発行しました。新入社員の紹介、各部署の取り組み、事務用品の再利用に関する活動報告を掲載しています。\n\n電子版は社内ポータルから閲覧できます。紙面版も休憩室に数部用意しておりますので、ご自由にお取りください。"
    ],
    [
      "組織図改訂のお知らせ",
      "人事部　高橋",
      "各部署の皆様\n\n来月付の組織変更に伴い、社内の組織図を更新しました。商品管理課の担当範囲を一部変更し、問い合わせ窓口を業務管理部に統一します。\n\n新しい組織図は共有フォルダに掲載済みです。連絡先の確認資料としてご利用ください。返信は不要です。"
    ],
    [
      "入館証の定期更新日程のお知らせ",
      "総務部　庶務担当",
      "社員各位\n\n入館証の定期更新を来月の第2週に実施します。更新は総務部で順次行い、現在使用しているカードは更新日まで引き続き利用できます。\n\n個人ごとの受付日時は後日通知します。現時点での手続きや返信は必要ありません。"
    ]
  ],
  [
    [
      "【至急】納品予定日の返信依頼",
      "営業部　田中",
      "お疲れ様です。営業部の田中です。\n\n取引先から、次回納品分の到着予定日について問い合わせがありました。先方では受入担当者の勤務調整が必要とのことです。\n\n出荷予定表をご確認のうえ、本日中に予定日をご返信いただけますでしょうか。夜分に恐れ入りますが、よろしくお願いいたします。"
    ],
    [
      "売上伝票の金額確認依頼（本日中）",
      "経理部　山本",
      "お疲れ様です。\n\n本日登録された売上伝票のうち、管理番号S-1842の金額が集計表と一致していません。原本の金額と登録済みの金額を照合していただけますでしょうか。\n\n月次集計に使用するため、確認結果を本日中に経理部へご連絡ください。よろしくお願いいたします。"
    ],
    [
      "備品購入申請の承認依頼",
      "総務部　中村",
      "お疲れ様です。総務部です。\n\n営業部から提出された事務用品の購入申請について、予算残額の確認が完了しました。申請金額は8,400円で、購入予定日は明日となっています。\n\n申請書の内容をご確認いただき、業務管理システム上で承認または差し戻しの処理をお願いいたします。"
    ],
    [
      "見積書の記載内容確認依頼",
      "営業部　佐々木",
      "お疲れ様です。\n\n明日送付予定の法人向け見積書を作成しました。前回の見積もりから数量が変更されているため、単価と合計金額に誤りがないか確認をお願いしたいです。\n\n確認後、問題の有無を営業部までご返信ください。修正箇所がある場合は該当項目もお知らせください。"
    ],
    [
      "提出書類の記載漏れ修正依頼",
      "人事部　佐藤",
      "お疲れ様です。人事部の佐藤です。\n\n先日提出いただいた勤務実績報告書を確認したところ、所属部署と承認者の欄が未記入となっていました。現在の状態では月次処理に登録できません。\n\nお手数ですが、該当欄を追記し、明日の午前10時までに再提出をお願いいたします。"
    ],
    [
      "交通費精算の承認依頼",
      "経理部　高橋",
      "お疲れ様です。\n\n今月分の交通費精算申請が承認待ちとなっております。申請には取引先訪問時の乗車券代と移動経路が記載されており、領収書も添付されています。\n\n支払処理の締切が近いため、内容を確認のうえ、承認または差し戻しをお願いいたします。"
    ],
    [
      "商品在庫数の回答依頼",
      "営業部　小川",
      "お疲れ様です。営業部の小川です。\n\n取引先からコピー用紙の追加注文をいただきました。希望数量は20箱ですが、倉庫の登録在庫と実際の出荷可能数に差がある可能性があります。\n\n現在の在庫数をご確認いただき、確保可能な数量を明朝までにご回答ください。"
    ],
    [
      "打ち合わせ候補日の返信依頼",
      "総務部　松本",
      "お疲れ様です。\n\n来月の業務手順見直しに向け、各部署の担当者を集めた打ち合わせを予定しています。候補は来週火曜日の午後2時、水曜日の午前10時、木曜日の午後3時です。\n\nご都合のよい時間帯を本日中にご返信ください。集計後、正式な日程をご案内します。"
    ],
    [
      "発注数量の確認・回答依頼",
      "商品管理部　田村",
      "お疲れ様です。\n\n明日の発注予定データについて、依頼票ではモニター12台、登録画面では10台となっています。誤った数量で発注されることを防ぐため、原本の確認をお願いします。\n\n正しい数量を商品管理部へご連絡ください。回答を受け次第、発注データを確定します。"
    ],
    [
      "請求書の修正・再提出依頼",
      "経理部　山本",
      "お疲れ様です。経理部です。\n\n先日ご提出いただいた請求書について、商品単価の一部が契約時の金額と異なっていました。対象は管理番号I-206の明細2行目です。\n\nお手数ですが、契約書と照合して金額を修正し、明日の午前中までに再提出をお願いいたします。"
    ]
  ],
  [
    [
      "【広告】期間限定・法人向け事務用品セール",
      "オフィスパートナー販売事務局",
      "法人のお客様へ\n\nただいま事務用品のまとめ買いセールを開催しております。コピー用紙、ファイル、筆記具など、日常業務に欠かせない商品を特別価格でご用意しました。\n\n対象商品は在庫がなくなり次第終了となります。この機会にぜひご検討ください。\n※本メールは広告配信専用です。"
    ],
    [
      "【広告】勤怠管理クラウドのご紹介",
      "ワークライン営業事務局",
      "企業のご担当者様\n\n勤怠集計や勤務予定の管理にお困りではありませんか。弊社では、中小規模の事業所向けにクラウド型の勤怠管理サービスをご提供しております。\n\n初期設定を支援する導入プランもございます。サービス紹介資料は弊社サイトにて公開中です。\n※営業案内として配信しています。"
    ],
    [
      "【広告】新規契約限定キャンペーン",
      "ビジネスネット販売センター",
      "法人のお客様へ\n\n新規契約をご検討中のお客様を対象に、オフィス向け通信サービスの初月利用料割引を実施しております。複数拠点での契約にも対応可能です。\n\nキャンペーンは今月末までとなります。詳細は商品案内ページをご覧ください。\n※本メールは一斉配信です。"
    ],
    [
      "【広告】無料オンラインセミナーのご案内",
      "業務効率化セミナー運営事務局",
      "ご担当者様\n\n事務作業の効率化をテーマとした無料オンラインセミナーを開催いたします。表計算ソフトの活用方法や定型業務の見直しについて、講師が事例を交えて解説します。\n\n参加を希望される方は開催案内をご覧ください。定員に達し次第、受付を終了します。\n※広告メールです。"
    ],
    [
      "【広告】新型デスクライト発売のお知らせ",
      "ルミナ事務機器 販売部",
      "法人のお客様各位\n\nこのたび、明るさと色温度を調整できる業務用デスクライトを発売しました。省スペースの設計で、書類作業やパソコン業務にも適しています。\n\n複数台購入向けの販売プランをご用意しております。商品カタログにて詳細をご確認ください。\n※商品宣伝のための配信です。"
    ],
    [
      "【広告】今月限定クーポンの配信",
      "オフィス通販サービス事務局",
      "いつもご覧いただきありがとうございます。\n\n今月のおすすめ商品に利用できる割引クーポンを配信いたします。対象はデスク収納用品と文具の一部で、期間内のお買い物にご利用いただけます。\n\n他の割引との併用はできません。詳しい利用条件はキャンペーン案内をご覧ください。\n※配信専用メールです。"
    ],
    [
      "【広告】会員登録特典のご案内",
      "法人購買サービス運営事務局",
      "企業のご担当者様\n\n弊社の法人購買サービスでは、新規会員登録キャンペーンを実施しています。登録後は事務用品の注文履歴管理やまとめ買い割引などをご利用いただけます。\n\n登録料は無料です。サービス内容にご関心がございましたら、弊社の紹介ページをご覧ください。"
    ],
    [
      "【広告】数量限定・型落ちモニター特価販売",
      "中央OA機器 販売事務局",
      "法人のお客様へ\n\n倉庫整理に伴い、旧モデルの液晶モニターを数量限定の特別価格で販売いたします。いずれも未使用品で、通常のメーカー保証が付属しています。\n\n在庫限りの販売となりますので、入替をご検討中の企業様はぜひ商品一覧をご覧ください。\n※販売促進メールです。"
    ],
    [
      "【広告】オフィス収納用品の法人特価",
      "デスク環境用品カタログ事務局",
      "ご担当者様\n\n書類の整理に便利なキャビネット、ファイルボックス、デスクトレーを法人向け特価でご案内いたします。複数部署での一括購入にも対応しております。\n\nカタログには寸法や収納容量を掲載しています。次回の備品購入時にぜひご検討ください。\n※広告配信専用です。"
    ],
    [
      "【広告】期間限定ポイント還元のお知らせ",
      "ビジネス通販キャンペーン事務局",
      "法人のお客様へ\n\n対象の事務用品をご購入いただくと、通常より多くの購入ポイントが付与されるキャンペーンを開催中です。対象商品は週ごとに更新されます。\n\n付与条件と有効期限はキャンペーンページに記載しております。ご購入予定がございましたらご活用ください。\n※本メールは販促目的の配信です。"
    ]
  ]
];
// Additional domestic messages retain the existing explicit routing cues.
MAILS[0].push(
 ['【自動送信】設備点検完了のお知らせ','設備管理システム','社員各位\n\n共用設備の定期点検が完了しました。交換した部品の一覧は設備管理台帳に登録済みです。旧部品は担当者が回収しますので、各部署での処理は必要ありません。\n\n本通知は記録用です。返信せず、業務連絡として保管してください。'],
 ['社員証管理規定の共有','人事部　松井','お疲れ様です。\n\n社員証の再発行に関する規定を共有します。新しい社員証の配布後、旧社員証は総務窓口で回収します。対象者には別途通知済みです。\n\n今回は規定の周知のみですので、返信は不要です。資料として保管してください。'],
 ['夜間設備利用記録の共有','総務部　施設担当','各位\n\n今週の時間外設備利用記録を集計しました。入退室記録と照明の利用状況は管理台帳へ反映済みです。記録の訂正が必要な場合は担当者へ個別に連絡します。\n\n本メールについては確認の返信は不要です。記録として保管してください。']
);
MAILS[1].push(
 ['納品先変更の確認依頼','営業部　森','お疲れ様です。\n\n取引先より、来週の納品先を本社から第二倉庫へ変更したいとの連絡がありました。登録済みの住所と配送指示をご確認いただけますでしょうか。\n\n変更が可能かどうか、本日中に営業部までご返信をお願いいたします。'],
 ['旧社員証の回収状況確認依頼','人事部　松井','お疲れ様です。\n\n先月再発行した社員証のうち、旧証の返却が確認できていないものがあります。各部署の保管箱に未提出の社員証がないか確認をお願いします。\n\n該当するものがない場合も、その旨を人事部へご返信ください。'],
 ['倉庫備品の登録修正依頼','総務部　長谷川','お疲れ様です。\n\n備品の交換に伴い、倉庫の管理台帳と現物の番号に相違が見つかりました。添付の交換記録を参照し、旧番号の登録を修正してください。\n\n修正が完了しましたら、総務部の担当者へ完了のご連絡をお願いいたします。'],
 ['会議資料の差し替え依頼','営業部　藤井','各位\n\n先ほど共有した会議資料に、先月分の売上集計が含まれていました。最新版を共有フォルダに掲載しましたので、印刷済みの資料は差し替えてください。\n\n各部署の担当者は、差し替えが完了した時点で私まで返信をお願いします。']
);
MAILS[2].push(
 ['【広告】法人向け什器の回収サービス','東浜リユース販売','法人ご担当者様\n\n不要になった机や椅子の回収と、新品への入れ替えをまとめて承るサービスをご案内します。回収対象の数量に応じたお見積もりが可能です。\n\nご興味がございましたら弊社サイトをご覧ください。本メールは販促目的の配信です。'],
 ['【広告】夜間受付対応の配送プラン','新川配送サービス','法人のお客様へ\n\n営業時間外でも荷物を受け取れる配送プランのご案内です。指定場所への納品や翌朝の回収予約にも対応しております。\n\n詳しい料金はサービス紹介ページでご確認ください。なお、本メールは広告として配信しております。'],
 ['【広告】社員証ケースまとめ買い特典','青葉文具オンライン','法人ご担当者様\n\n社員証ケースと名札ホルダーのまとめ買いキャンペーンを開催しています。対象商品は色別にご注文いただけます。交換用の予備品にもおすすめです。\n\n詳細は弊社通販ページをご覧ください。本メールは商品広告です。']
);

;
// Domestic PC display material. Decorative fields never affect scoring.
const DOMESTIC_COMPANIES=['東都事務用品','中央設備サービス','北央オフィス商会','青葉文具','港南電機販売','西町商事','新川業務用品','若葉食品','南原物産','東浜物流'];
const DOMESTIC_PRODUCTS=[['コピー用紙','ボールペン','ファイル','封筒','付箋','鉛筆','消しゴム','定規','クリアファイル','ノート','バインダー','ホチキス','クリップ','書類ケース','インデックス'],['モニター','マウス','キーボード','プリンター','スキャナー','ヘッドセット','USBハブ','外付けSSD','ウェブカメラ','液晶プロジェクター','無線ルーター','電源アダプター','タブレット端末','業務用PC','外付けDVDドライブ'],['お茶','クッキー','コーヒー','紅茶','せんべい','チョコレート','ミネラルウォーター','ジュース','クラッカー','カステラ','飴','ビスケット','羊羹','バウムクーヘン','ドリップコーヒー']];
const DOMESTIC_SALES=[['業務用ファイル','営業所向け一括納品'],['交換用照明器具','定期交換分'],['事務用回転椅子','現品限り・返品不可'],['書類ケース','旧型品の回収あり'],['社員証ケース','使用者別に配布'],['机上ライト','夜間作業用'],['保管棚','指定場所へ設置'],['梱包資材','倉庫向け'],['予備モニター','故障品と交換'],['空調フィルター','点検時に交換'],['作業用手袋','数量確認済み'],['受付用端末','設置場所指定'],['名札ホルダー','追加発注分'],['業務用時計','時刻調整済み'],['清掃用具','使用後返却不要'],['予備鍵','管理者へ引渡し'],['会議用椅子','引渡予定 06:00'],['書類保管箱','開封せず保管'],['防災用ライト','動作確認済み'],['交換用ケーブル','旧品廃棄予定'],['事務用スタンド','返品対象外'],['デスクマット','指定席へ納品'],['作業用制服','本人へ直接配布'],['記録用メディア','初期化済み'],['受付用札','番号順に配置'],['名刺用紙','印刷前の確認不要'],['備品管理ラベル','管理番号付与済み'],['会議用マイク','代替品発送'],['保守用部品','回収対象は別紙'],['予備収納箱','現行品と交換']];
const DOMESTIC_COMPARE=[['商品管理',['商品番号','注文記録','出荷記録','在庫記録','管理番号']],['社員管理',['社員番号','所属番号','登録記録','変更記録','管理番号']],['勤怠管理',['勤務番号','出勤記録','退勤記録','勤務日数','集計番号']],['設備管理',['設備番号','稼働記録','点検記録','修理記録','管理番号']],['入退室管理',['区画番号','入室記録','退室記録','在席記録','登録番号']],['取引管理',['取引番号','注文記録','受付記録','納品記録','伝票番号']]];
const DOMESTIC_PRODUCT_NOTES=[['社内配布用','在庫補充分','定期発注分','予備として保管','指定部署へ納品'],['動作確認済み','既存機器の交換用','予備機として保管','接続確認済み','指定席へ設置'],['休憩室用','会議用','未開封で保管','来客対応用','賞味期限確認済み']];
function domesticDecoration(id,q){
 if(id==='sales'){const [item,note]=pick(DOMESTIC_SALES);return {docNo:String(rand(1000,999999)).padStart(6,'0'),company:pick(DOMESTIC_COMPANIES),item:q.item??item,note:q.note??note,...q};}
 if(id==='compare'){const [docTitle,labels]=pick(DOMESTIC_COMPARE);return {docTitle:q.rare?'社員管理':docTitle,labels:[...labels],...q};}
 if(id==='product')return {docNo:'P-'+rand(1000,9999),supplier:pick(DOMESTIC_COMPANIES),note:q.rare?pick(['指定部署へ納品','現行品と交換','管理者へ引渡し','分離せず保管']):pick(DOMESTIC_PRODUCT_NOTES[q.a]||DOMESTIC_PRODUCT_NOTES[0]),...q};
 return domesticPaperDecoration(id,q);
}

// Domestic paper materials: display-only fields, paired by subject.
const DOMESTIC_STAMP_FORMS=[
 ['経費精算申請書','会議費の精算','領収書保管済み'],['交通費精算申請書','訪問先への移動','訪問記録に登録済み'],['備品購入申請書','不足備品の補充','指定部署へ配布'],['備品交換申請書','品質の低下','交換後、旧品を回収'],['設備修理申請書','照明の動作不良','夜間作業を予定'],['消耗品補充申請書','保管在庫の不足','倉庫へ納品'],['社員証再発行申請書','印字の劣化','旧証は回収対象'],['出張経費申請書','訪問業務に伴う費用','出張記録とともに保管']
];
const DOMESTIC_RECEIPTS=[
 [['乗車券','東浜鉄道'],['タクシー代','中央タクシー'],['電車運賃','北央鉄道'],['バス運賃','西町交通'],['特急券','東浜鉄道'],['地下鉄乗車券','中央地下鉄'],['定期乗車券','北央鉄道'],['新幹線乗車券','東浜鉄道'],['高速バス運賃','西町交通'],['連絡船運賃','東浜汽船'],['空港バス運賃','西町交通'],['路面電車運賃','南原交通']],
 [['コピー用紙','青葉文具'],['付箋','東都事務用品'],['封筒','青葉文具'],['ボールペン','北央オフィス商会'],['クリアファイル','東都事務用品'],['インクカートリッジ','港南電機販売'],['ノート','青葉文具'],['クリップ','北央オフィス商会'],['ホチキス針','東都事務用品'],['ラベルシール','新川業務用品'],['修正テープ','青葉文具'],['梱包テープ','新川業務用品']],
 [['昼食代','若葉食堂'],['弁当代','南原食品'],['おにぎり','西町売店'],['サンドイッチ','若葉食品'],['飲料代','西町売店'],['会議用茶菓子','若葉食品'],['夕食代','中央食堂'],['パン代','青葉ベーカリー'],['コーヒー代','港南喫茶'],['お茶代','南原食品'],['軽食代','西町売店'],['朝食代','東浜食堂']]
];
const DOMESTIC_INVOICES=[
 ['業務用ファイル','東都事務用品','本社一括納品分'],['交換用照明','中央設備サービス','設備交換用'],['回転椅子','北央オフィス商会','指定席へ納品'],['保管棚','北央オフィス商会','倉庫向け'],['書類ケース','青葉文具','旧型品回収あり'],['社員証ケース','東都事務用品','使用者別に配布'],['予備モニター','港南電機販売','故障品と交換'],['空調フィルター','中央設備サービス','点検時交換'],['作業用手袋','新川業務用品','在庫補充分'],['受付端末','港南電機販売','設置場所指定'],['名札ホルダー','青葉文具','追加発注分'],['業務用時計','中央設備サービス','時刻調整済み'],['清掃用具','新川業務用品','定期補充'],['予備鍵','中央設備サービス','管理者へ引渡し'],['会議用椅子','北央オフィス商会','引渡予定 06:00'],['書類保管箱','東都事務用品','開封せず保管'],['防災ライト','港南電機販売','動作確認済み'],['交換ケーブル','港南電機販売','旧品廃棄予定'],['事務用スタンド','青葉文具','返品対象外'],['デスクマット','北央オフィス商会','指定席へ納品'],['作業用制服','西町商事','本人へ配布'],['記録用媒体','港南電機販売','初期化済み'],['受付用札','青葉文具','番号順に配置'],['名刺用紙','東都事務用品','印刷前確認不要'],['管理ラベル','新川業務用品','管理番号付与済み'],['会議用マイク','港南電機販売','代替品発送'],['保守用部品','中央設備サービス','回収対象は別紙'],['予備収納箱','東都事務用品','現行品と交換'],['梱包資材','東浜物流','発送準備用'],['机上ライト','港南電機販売','夜間作業用']
];
const DOMESTIC_FOLDER_DOCS=[
 [['定例会議資料','次回会議は第2会議室で実施。'],['販売実績報告書','今月の販売実績を集計済み。'],['商品回収通知','旧製品は指定倉庫へ移動。'],['取引先変更通知','次回より新担当者へ連絡。'],['見積管理票','有効期限を月末に統一。'],['受注状況報告','未発送分は翌営業日に確認。'],['販促計画書','配布資料は各営業所へ発送。'],['納品予定表','指定先への納品を順次実施。'],['顧客対応記録','前回の対応内容を引き継ぐ。'],['返品受付通知','回収品は開封せず保管。'],['商品取扱上の注意','開封後の返品は保証対象外。'],['取引記録保管票','処理済みの記録は所定箱へ。']],
 [['設備点検報告書','照明の点検が完了しました。'],['入退室管理通知','時間外の入退室は記録必須。'],['備品交換予定表','交換後の旧品は回収します。'],['鍵管理記録','予備鍵は管理者へ返却。'],['会議室利用票','使用後は照明を消灯すること。'],['清掃作業報告','机の下も清掃対象に含む。'],['夜間監視記録','巡回時の異常は別紙に記載。'],['机の使用について','私物は所定の場所に保管。'],['設備管理規定','軽微な不具合は記録のみ。'],['倉庫管理票','未開封品は棚番号順に配置。'],['空調点検通知','夜間の設定温度に変更なし。'],['夜間勤務に関する規定','勤務者は入室時に記録する。']],
 [['人員配置通知','配置変更は対象者へ通知。'],['社員証管理規定','退職時には社員証を返却。'],['勤務者連絡票','翌日の勤務予定に変更なし。'],['出勤記録報告','未記入の項目は確認を依頼。'],['研修実施通知','対象者は指定時刻に集合。'],['人員補充予定表','新任者は来月より配属。'],['退勤記録管理票','退勤処理後に記録を確認。'],['社員識別規定','社員番号と本人情報を照合。'],['健康管理報告書','定期確認の結果を保管。'],['座席変更通知','対象者は指定席へ移動。'],['社員情報更新票','変更前の情報は保管する。'],['欠員補充予定表','欠員発生時は人事部へ連絡。']]
];
function paperDocNo(){return String(rand(1000,999999)).padStart(6,'0');}
function domesticPaperDecoration(id,q){
 if(id==='stamp'){
  const [title,reason,note]=pick(DOMESTIC_STAMP_FORMS);
  return {...q,docNo:paperDocNo(),title:q.title??title,reason:q.rare?({'社員廃棄申請書':'使用期限満了','勤務継続同意書':'勤務継続','記憶消去申請書':'不要な情報の残存','社員交換申請書':'品質低下','死亡届':'勤務者の状態変更','存在許可申請書':'登録情報の不足'}[q.title]||reason):reason,note:q.note??note};
 }
 if(id==='receipt'){const [item,issuer]=pick(DOMESTIC_RECEIPTS[q.a]||DOMESTIC_RECEIPTS[1]);return {...q,item:q.rare?q.item:item,issuer,docNo:paperDocNo()};}
 if(id==='invoice'){
  const [item,company,note]=pick(DOMESTIC_INVOICES);
  // One shared metadata object: only quantity and derived total may differ.
  const {items,notes,...base}=q;const rareItem=items?.[0],rareNote=notes?.[0];
  return {...base,docNo:paperDocNo(),date:`${String(rand(1,12)).padStart(2,'0')}/${String(rand(1,28)).padStart(2,'0')}`,item:q.rare?(rareItem||item):item,company:q.rare&&rareNote&&!rareNote.includes('：')?rareNote:company,note:q.rare&&rareNote?.includes('：')?rareNote:note};
 }
 if(id==='folder')return {...q,cards:q.cards.map(c=>{const a=c.a<0?2:c.a;const [name,body]=pick(DOMESTIC_FOLDER_DOCS[a]);return {...c,a,name:q.rare?c.name:name,body:q.rare?(c.body||'対象者の所在を確認しました。'):body,docNo:paperDocNo()};})};
 return q;
}

;
// Rare work is extra, never part of the quota or accuracy. Edit these pools freely.
const NOTES={sales:'伝票金額をテンキーで入力 → 登録。Cで全消去、⌫で1桁戻る。',mail:'通常連絡 → 保管 ／ 確認・返信依頼 → 要対応 ／ 広告 → 削除',compare:'原本と登録データを比較。登録側の異なる数字をすべて選択 → 照合完了。',product:'商品分類と担当部署をそれぞれ選択 → 登録。',stamp:'1万円以下・本人署名あり → ハンコを押印欄へ。それ以外 → 書類を差し戻しへ。',receipt:'領収書を交通費・消耗品費・食費の該当ファイルへドラッグ。',invoice:'数量・単価を比較。一致 → 確認済み、不一致 → 要修正へ書類一式をドラッグ。',folder:'資料を記載された部署のファイルへ1枚ずつドラッグ。'};
const RARE={
 sales:[['前任社員','中古品・現状渡し','800'],['夜間勤務者','引渡予定 06:00','3600'],['社員証（使用者含む）','分離不可','1980'],['','取引先：あなた','0'],['残存寿命','買取処理','420'],['人間','数量：1　返品不可','100']],
 mail:[['消耗品費の処理について','経理部','社員の購入費用については、従来どおり消耗品費として処理してください。\n購入対象者への通知は不要です。','23:48'],['本日の夜間勤務について','総務部','本日の夜間勤務者は1名です。\n他の社員を確認した場合も、勤務人数に含めないでください。','23:55'],['Re: Re: Re: Re:','','まだそこにいますか','--:--'],['付箋について','前任者','仕事のやり方は付箋に書いておきました。\n私からメールが来ても読まないでください。','23:59'],['退勤処理完了のお知らせ','勤怠管理システム','退勤処理が正常に完了しました。\n退勤者数：0名','06:00'],['送信失敗','Mail Delivery System','宛先：現在の使用者\n理由：存在しません。','00:00'],['人員補充のお知らせ','人事部','明日から新しい社員が配属されます。\n座席の変更はありません。','23:31'],['お疲れ様です','現在の使用者','まだ終わっていません。','06:01']],
 compare:[{labels:['心拍数','体温（×10）','在席人数','生存者数','死亡記録'],rows:[[72,72],[365,365],[1,1],[1,1],[0,0]],copy:[[72,0],[365,214],[1,2],[1,0],[0,1]]},{labels:['出勤回数','退勤回数','勤務日数','社員数','再配置回数'],rows:[[1,1],[0,0],[1,1],[1,1],[0,0]],copy:[[1,1],[0,0],[1,3286],[1,1],[0,3286]]},{labels:['社員番号','顔の数','腕の数','眼球数','一致率'],rows:[[418,418],[1,1],[2,2],[2,2],[100,100]],copy:[[418,418],[1,2],[2,4],[2,0],[100,100]]}],
 product:[['夜間勤務用社員','人事部'],['交換用の顔','人事部'],['人間の声（未使用）','営業部'],['回収済み社員','総務部'],['社員証・中身付き','人事部'],['あなた','人事部'],['生体反応','総務部'],['廃棄予定の記憶','人事部']],
 stamp:[['社員廃棄申請書','夜間勤務者',800,true,'実施時刻：06:00'],['勤務継続同意書','あなた',0,true,'終了予定：なし'],['記憶消去申請書','本日の勤務者',3000,true,'消去範囲：本日分'],['社員交換申請書','現在の勤務者',1200,false,'交換理由：品質低下'],['死亡届','夜間勤務者',0,true,'発生時刻：06:00'],['存在許可申請書','不明',500,false,'有効期限：本日限り']],
 receipt:[['社員（1名）',480],['人間の顔',1200],['前任社員回収費',300],['睡眠時間（8時間）',800],['社員の記憶',120],['退勤許可',980],['明日',0],['██████',100],['あなた',1],['社員交換費用',3800]],
 invoice:[['夜間勤務用社員','夜間勤務用社員',1,2,3000,'株式会社 人材供給センター','株式会社 人材供給センター'],['後任社員','現在の勤務者',1,1,800,'納品予定：06:00','納品済み'],['社員','社員',1,0,100,'人材管理部','人材管理部'],['社員回収費','社員回収費',1,1,0,'回収予定：06:00','回収先：現在の座席'],['████','████',1,1,4000,'東都事務用品株式会社','受取人：あなた']],
 folder:[['夜間勤務に関する規定',1,'他の勤務者を見ても1名と記録すること。'],['社員品質報告書',2,'外見：正常　言語：正常　自我：残存'],['欠員発生予定表',2,'06:00　1名　対象：夜間勤務者'],['商品取扱上の注意',0,'納品後に発生した自我は保証対象外。'],['机の使用について',1,'机の下に社員がいる場合があります。確認不要。'],['社員識別規定',2,'同一社員を同時に退勤させないこと。'],['所在確認記録',2,'みつけた。現在の座席で確認済み。'],['夜間監視記録',1,'異常なし。異常なし。異常なし。']]
};
const RARE_SPECIAL={sales:"auto-digit",stamp:"pre-stamped",compare:"revert",mail:"repeat-mail",receipt:"quantity-change"};
const RARE_COUNTS=[25,45,25,5];
let rarePlan={},rareSeen=new Set();
function resetRare(){rareSeen=new Set();rarePlan={};let n=0,r=Math.random()*100;while(n<3&&r>=RARE_COUNTS[n])r-=RARE_COUNTS[n++];let pool=JOBS.map(j=>j[0]);if(new URLSearchParams(location.search).get('rare')==='1')n=8;for(let i=0;i<n;i++){let id=pool.splice(rand(0,pool.length-1),1)[0];rarePlan[id]={at:id==='folder'?pick([4,8]):rand(2,Math.max(2,state[id].count-1)),index:rand(0,RARE[id].length-1),effect:RARE_SPECIAL[id]&&Math.random()<.08?RARE_SPECIAL[id]:null};}}
function rareQuestion(id,index){let a=RARE[id][index],q={rare:true};switch(id){case 'sales':return {...q,item:a[0],note:a[1],number:a[2],input:''};case 'mail':return {...q,subject:a[0],from:a[1],body:a[2],time:a[3]};case 'compare':return {...q,...JSON.parse(JSON.stringify(a)),bad:[],marked:[]};case 'product':return {...q,name:a[0],department:a[1],answers:[-1,-1]};case 'stamp':return {...q,title:a[0],name:a[1],price:a[2],signed:a[3],note:a[4]};case 'receipt':return {...q,item:a[0],price:a[1]};case 'invoice':return {...q,items:a.slice(0,2),quantity:a[2],other:a[3],price:a[4],notes:a.slice(5)};case 'folder':return {...q,cards:[{i:0,name:a[0],a:a[1],body:a[2]}]};}}
function nextQuestion(id){const p=rarePlan[id];if(p&&!rareSeen.has(id)&&state[id].done>=p.at){rareSeen.add(id);const q=rareQuestion(id,chooseRareIndex(id,p.index));if(p.effect){q.effect=p.effect;if(p.effect==='auto-digit'){q.number='41800';q.input='';}if(p.effect==='repeat-mail'){Object.assign(q,{subject:'まだそこにいますか',from:'',body:'',time:'--:--'});}if(p.effect==='quantity-change'){q.item='社員（1名）';q.price=0;}}if(id==='folder'){
 const special=domesticDecoration(id,q).cards[0];const batch=generate(id);const index=rand(0,Math.min(3,state[id].count-state[id].done-1));
 batch.cards[index]={...special,i:index,rare:true};return batch;
 }return domesticDecoration(id,q);}return generate(id);}

function chooseRareIndex(id,fallback){const t=parent.jobNightFraction?.();if(!Number.isFinite(t))return fallback;const weights=RARE[id].map(a=>{const severe=/あなた|死亡|みつけた|存在しません|06:0|████|心拍|眼球/.test(JSON.stringify(a));return severe?.25+2*t:1.5-t;});let r=Math.random()*weights.reduce((a,b)=>a+b,0);return weights.findIndex(w=>(r-=w)<0);}

;
function generate(id){return domesticDecoration(id,generateBase(id));}
function generateBase(id){
 const departments=['営業部','総務部','人事部'];
 switch(id){
 case 'sales':return {number:String(rand(1000,999999)),input:''};
 case 'mail':{let a=rand(0,2),m=pick(MAILS[a]);return {a,subject:m[0],from:m[1],body:m[2],time:'23:'+String(rand(0,59)).padStart(2,'0')};}
 case 'compare':{let rows=Array.from({length:5},()=>[rand(10,99),rand(1000,9999)]);let copy=rows.map(r=>[...r]);let keys=Array.from({length:10},(_,i)=>i);let bad=[];for(let n=rand(1,3);n--;){let k=keys.splice(rand(0,keys.length-1),1)[0];bad.push(k);copy[k>>1][k%2]+=rand(1,9);}return {rows,copy,bad,marked:[]};}
 case 'product':{let a=rand(0,2),b=rand(0,2);return {a,b,name:pick(DOMESTIC_PRODUCTS[a]),department:departments[b],answers:[-1,-1]};}
 case 'stamp':{let price=rand(1,15)*1000,signed=Math.random()>.25;return {price,signed,name:pick(['佐藤','田中','鈴木','高橋']),a:price<=10000&&signed?0:1};}
 case 'receipt':{let a=rand(0,2);return {a,item:pick([['乗車券','タクシー代'],['コピー用紙','付箋'],['昼食代','弁当代']][a]),price:rand(3,40)*100};}
 case 'invoice':{let quantity=rand(2,30),price=rand(10,99)*100,other=quantity; if(Math.random()<.5)other+=1;return {quantity,other,price,a:quantity===other?0:1};}
 case 'folder':return {cards:Array.from({length:4},(_,i)=>({i,a:rand(0,2),name:pick(['会議資料','報告書','連絡票'])}))};
 }
}

;
let jobAudio;
function playJobSound(kind){let volume=1;try{volume=window.parent.getMasterVolume?.()??1;}catch(_){}if(!$('sound').checked||volume<=0)return;try{jobAudio??=new (window.AudioContext||window.webkitAudioContext)();const c=jobAudio;c.resume().catch(()=>{});const n=Math.floor(c.sampleRate*(kind==='stamp'?.11:.14)),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);let prev=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;prev=.75*prev+.25*w;a[i]=(kind==='stamp'?.65*prev+.35*Math.sin(i/c.sampleRate*2*Math.PI*95):w-prev)*Math.exp(-i/n*6);}const s=c.createBufferSource(),g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=kind==='stamp'?650:1900+Math.random()*700;g.gain.value=(kind==='stamp'?.17:.055)*volume;s.buffer=b;s.connect(f).connect(g).connect(c.destination);s.start();}catch(e){/* audio is optional */}}

;
// Pointer capture, preserved grab offset, filtered targets and cancellable animation.
let cancelDrag=()=>{};
function wireDrag(el,accept,allowed=null){
 el.dataset.draggable='true';
 el.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||locked)return;e.preventDefault();cancelDrag();
 const r=el.getBoundingClientRect(),ghost=el.cloneNode(true),id=e.pointerId;
 ghost.removeAttribute('id');ghost.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));ghost.classList.add('ghost','lifted');
 Object.assign(ghost.style,{width:r.width+'px',height:r.height+'px',left:r.left+'px',top:r.top+'px',margin:'0'});
 document.body.append(ghost);if(state?.[active]?.q?.effect==='quantity-change'&&el.id==='paper'){state[active].q.item='社員（2名）';for(const node of [el,ghost]){const item=node.querySelector('.receiptline span');if(item)item.textContent='社員（2名）';}}el.classList.add('held');el.setPointerCapture(id);playJobSound('lift');
 const dx=e.clientX-r.left,dy=e.clientY-r.top;let zone=null,lastX=e.clientX,animation=null,closed=false;
 const targets=[...document.querySelectorAll('#task [data-drop]')].filter(z=>!allowed||allowed.includes(z.dataset.drop));
 function move(v){if(v.pointerId!==id)return;ghost.style.left=v.clientX-dx+'px';ghost.style.top=v.clientY-dy+'px';ghost.style.setProperty('--tilt',Math.max(-8,Math.min(8,(v.clientX-lastX)*.3))+'deg');lastX=v.clientX;let best=null,dist=Infinity;for(const z of targets){const b=z.getBoundingClientRect(),x=v.clientX,y=v.clientY;if(x>=b.left-12&&x<=b.right+12&&y>=b.top-12&&y<=b.bottom+12){let d=Math.hypot(x-(b.left+b.right)/2,y-(b.top+b.bottom)/2);if(d<dist){best=z;dist=d;}}}if(zone!==best){zone?.classList.remove('over');zone=best;zone?.classList.add('over');}}
 function detach(){el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',clean);el.removeEventListener('lostpointercapture',clean);if(el.hasPointerCapture(id))el.releasePointerCapture(id);}
 function clean(){if(closed)return;closed=true;detach();animation?.cancel();ghost.remove();el.classList.remove('held');zone?.classList.remove('over');cancelDrag=()=>{};}
 function up(v){if(v.pointerId!==id)return;move(v);const target=zone,code=target?.dataset.drop;detach();const b=target?.getBoundingClientRect()||r;const stamping=el.classList.contains('stamp')&&target;const endX=target?b.left+b.width/2-r.width/2:r.left,endY=target?b.top+b.height/2-r.height/2:r.top;const startX=parseFloat(ghost.style.left),startY=parseFloat(ghost.style.top);animation=ghost.animate([{transform:'translate(0,0) rotate(var(--tilt,0deg)) scale(1.04)',opacity:1},{transform:`translate(${endX-startX}px,${endY-startY}px) scale(${target?(stamping?.82:.38):1})`,opacity:target&&!stamping?0:1}],{duration:target?170:200,easing:'cubic-bezier(.2,.75,.3,1)',fill:'forwards'});animation.onfinish=()=>{clean();if(target&&!locked&&mode&&parent.jobCanCommit(mode)){playJobSound(stamping?'stamp':'drop');accept(code);}else playJobSound('drop');};}
 cancelDrag=clean;el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',clean);el.addEventListener('lostpointercapture',clean);
 });
}

;
function pcTask(id,q){let t=$('task');const btn=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.onclick=fn;return b};
 if(id==='sales'){if(!q.docNo)Object.assign(q,domesticDecoration(id,q));t.innerHTML=`<div class="twocol"><div class="sheet domestic-sales"><div class="domestic-heading"><small>売上伝票</small><small>No. ${q.docNo}</small></div><div class="domestic-meta"><span>取引先</span><span>${q.company}</span><span>品目</span><span>${q.item||"—"}</span><span>備考</span><span>${q.note}</span></div><small>伝票金額</small><h1>${Number(q.number).toLocaleString()} 円</h1><div class="entry" id="entry">${q.input||'—'}</div><button id="register">登録</button></div><div class="keypad" id="keys"></div></div>`;for(let k of ['7','8','9','4','5','6','1','2','3','C','0','⌫'])$('keys').append(btn(k,()=>{q.input=k==='C'?'':k==='⌫'?q.input.slice(0,-1):(q.input+k).slice(0,6);if(q.effect==='auto-digit'&&q.input.length===4&&!q.auto){q.auto=true;q.input+='1';}$('entry').textContent=q.input||'—';}));$('register').onclick=()=>{if(q.input)finish(q.input===q.number)};}
 if(id==='mail'){
  t.classList.add('mail-task');
  t.innerHTML=`<div class="sheet mail-sheet"><div class="mail-heading"><small>受信メール</small><h2></h2><div class="mail-meta"><span></span><span></span><span></span></div></div><div class="mail-body" tabindex="0" aria-label="メール本文"></div></div><div class="choices" id="choices"></div>`;
  t.querySelector('h2').textContent=q.subject;
  const meta=t.querySelectorAll('.mail-meta span');meta[0].textContent='差出人：'+(q.from??'');meta[1].textContent='宛先：業務管理部';meta[2].textContent='受信：'+(q.time??'');
  t.querySelector('.mail-body').textContent=q.body??'';
  ['保管','要対応','削除'].forEach((v,i)=>$('choices').append(btn(v,()=>finish(i===q.a))));
 }
 if(id==='compare'){if(!q.docTitle||!q.labels)Object.assign(q,domesticDecoration(id,q));t.innerHTML='<table class="domestic-compare"><thead><tr><th colspan="2">原本</th><th colspan="2">登録データ</th></tr></thead><tbody id="rows"></tbody></table><button id="submit">照合完了</button>';if(q.labels){let th=document.createElement('th');th.textContent=q.docTitle||'項目';t.querySelector('thead tr').prepend(th);}q.rows.forEach((r,i)=>{let tr=document.createElement('tr');if(q.labels){let td=tr.insertCell();td.textContent=q.labels[i];}r.forEach(v=>{let td=tr.insertCell();td.textContent=v});q.copy[i].forEach((v,j)=>{let td=tr.insertCell(),k=i*2+j,b=btn(v,()=>{q.marked=q.marked.includes(k)?q.marked.filter(x=>x!==k):[...q.marked,k];b.classList.toggle('selected',q.marked.includes(k))});b.classList.toggle('selected',q.marked.includes(k));td.append(b)});$('rows').append(tr)});$('submit').onclick=()=>{if(q.effect==='revert'){if(locked||!parent.jobCanCommit(mode))return;const token=epoch;locked=true;const buttons=[...t.querySelectorAll('td button')];buttons.forEach((b,k)=>{if(q.marked.includes(k))b.textContent=q.rows[k>>1][k%2];b.classList.remove('selected');});setTimeout(()=>{if(token!==epoch||!mode)return;buttons.forEach((b,k)=>b.textContent=q.copy[k>>1][k%2]);q.marked=[];},180);setTimeout(()=>{if(token!==epoch||!mode)return;locked=false;finish(true)},550);}else finish(q.marked.length===q.bad.length&&q.bad.every(k=>q.marked.includes(k)));};}
 if(id==='product'){
  if(!q.docNo)Object.assign(q,domesticDecoration(id,q));
  t.innerHTML=`<div class="sheet product-info"><div class="domestic-heading"><small>商品登録票</small><small>${q.docNo}</small></div><h2>${q.name}</h2><p>担当：${q.department}</p><div class="domestic-meta"><span>納入元</span><span>${q.supplier}</span><span>備考</span><span>${q.note}</span></div></div><div id="fields"></div><button id="productSubmit" type="button">登録</button><small id="productHint" class="product-hint" aria-live="polite"></small>`;
  const submit=$('productSubmit');
  const update=()=>{const ready=q.answers.every(x=>x>=0);submit.disabled=!ready;$('productHint').textContent=ready?'入力完了 — 登録できます':q.answers[0]<0?'商品分類を選択してください':'担当部署を選択してください';};
  [['事務用品','電子機器','食品'],['営業部','総務部','人事部']].forEach((opts,j)=>{
   let label=document.createElement('small');label.textContent=['商品分類','担当部署'][j];$('fields').append(label);
   let row=document.createElement('div');row.className='choices';opts.forEach((v,i)=>{let b=btn(v,()=>{if(locked)return;q.answers[j]=i;[...row.children].forEach((x,k)=>{x.classList.toggle('selected',k===i);x.setAttribute('aria-pressed',String(k===i))});update()});b.type='button';b.classList.toggle('selected',q.answers[j]===i);b.setAttribute('aria-pressed',String(q.answers[j]===i));row.append(b)});$('fields').append(row);
  });
  submit.onclick=()=>{if(!locked&&q.answers.every(x=>x>=0))finish(q.answers[0]===q.a&&q.answers[1]===q.b)};update();
 }
}

;
function paperTask(id,q){const t=$('task'),s=state[id];const zones=(labels,offset=0)=>`<div class="zones">${labels.map((v,i)=>`<div class="folder tray-${i}" data-drop="${i+offset}"><span class="stored" style="--stack:${Math.min(5,(s.bins?.[i+offset]||0))}"></span><span class="folder-label">${v}</span><small>${s.bins?.[i+offset]||0} 枚</small></div>`).join('')}</div>`;
 const commit=(v,ok,delay=100,keep=false)=>{s.bins??=[0,0,0];if(!q.rare)s.bins[Number(v)]++;finish(ok,delay,keep)};
 const stack=`<div class="paperstack"><div class="stack-sheets" style="--remaining:${Math.min(8,s.count-s.done)}"></div><small>未処理 ${s.count-s.done}</small></div>`;
 if(id==='stamp'){t.innerHTML=`<div class="stampdesk">${stack}<div class="sheet draggable formpaper domestic-form" id="paper"><small class="paper-meta">経理部 / FORM 01 <span>No. ${q.docNo||"000001"}</span></small><h2>${q.title||"経費精算申請書"}</h2><dl><dt>申請者</dt><dd>${q.name}</dd><dt>申請金額</dt><dd>${yen(q.price)}</dd><dt>本人署名</dt><dd class="signature">${q.signed?q.name:'＿＿＿'}</dd></dl><div class="paper-detail"><div>理由：${q.reason||"経費の精算"}</div><div>備考：${q.note||"記録用"}</div></div><div class="stamparea" data-drop="0">${q.effect==='pre-stamped'?'<b class="imprint">承認<br>済</b>':'押印欄'}</div></div><div class="tools"><div class="inkpad" aria-hidden="true"></div><div class="stamp draggable" id="stamp" aria-label="承認印"><span>承認</span></div>${zones(['差し戻し'],1)}</div></div>`;wireDrag($('stamp'),v=>{$('paper').querySelector('.stamparea').innerHTML='<b class="imprint">承認<br>済</b>';finish(q.a===0,260)},['0']);wireDrag($('paper'),v=>commit(v,q.a===1),['1']);}
 if(id==='receipt'){t.innerHTML=`<div class="receiptstage">${stack}<div class="receipt sheet draggable" id="paper"><small class="receipt-issuer">${q.issuer||"社内売店"}</small><h2>領 収 書</h2><div class="receiptline"><span>${q.item}</span><b>${yen(q.price)}</b></div><strong>${yen(q.price)}</strong><hr><small>上記正に領収いたしました</small><div class="barcode"></div><small class="receipt-number">No. ${q.docNo||"000001"}</small></div></div>${zones(['交通費','消耗品費','食費'])}`;wireDrag($('paper'),v=>commit(v,Number(v)===q.a));}
 if(id==='invoice'){t.innerHTML=`<div class="invoicepair draggable" id="paper">${[['請求書',q.quantity],['納品書',q.other]].map(([n,k],i)=>`<div class="sheet formpaper domestic-invoice"><small class="paper-meta">No. ${q.docNo||"00429"}<span>${q.date||"12/03"}</span></small><h2>${n}</h2><dl><dt>品目</dt><dd>${q.item||"事務用品"}</dd><dt>数量</dt><dd>${k}</dd><dt>単価</dt><dd>${yen(q.price)}</dd><dt>合計</dt><dd>${yen(k*q.price)}</dd></dl><div class="paper-detail"><div>${q.company||"東都事務用品"}</div><div>備考：${q.note||"本社納品分"}</div></div></div>`).join('')}</div>${zones(['確認済み','要修正'])}`;wireDrag($('paper'),v=>commit(v,Number(v)===q.a));}
 if(id==='folder'){
  t.innerHTML=`<div class="folder-stage"><div class="papers fixed-papers" id="papers">${Array.from({length:4},(_,i)=>`<div class="paper-slot" data-slot="${i}"></div>`).join('')}</div>${zones(['営業部','総務部','人事部'])}</div>`;
  const slots=[...$('papers').children];
  q.cards.forEach(c=>{
   const slot=slots[c.i],el=document.createElement('div');el.className='sheet draggable filepaper';el.style.setProperty('--angle',[-6,3,-3,6][c.i]+'deg');
   el.innerHTML=`<small>社内資料 / ${c.docNo||c.i+101}</small><h3>${c.name}</h3><div class="department">${['営業部','総務部','人事部'][c.a]||''}</div><div class="domestic-document">${c.body||"資料を所定の場所へ保管。"}</div>`;
   slot.append(el);
   wireDrag(el,v=>{
    q.cards=q.cards.filter(x=>x!==c);
    s.bins??=[0,0,0];if(!q.rare&&!c.rare)s.bins[Number(v)]++;
    finish(Number(v)===c.a,90,q.cards.length>0,()=>{
     slot.replaceChildren();
     const zone=t.querySelector(`.folder-stage [data-drop="${v}"]`);
     if(zone){zone.querySelector('small').textContent=`${s.bins[Number(v)]} 枚`;zone.querySelector('.stored').style.setProperty('--stack',Math.min(5,s.bins[Number(v)]));}
    },!!c.rare);
   });
  });
 }
}

;
// Handwritten translated correspondence: department, action (0 archive, 1 act, 2 delete).
const OVERSEAS_MAILS=[
[0,0,'今週の商品を買う人の記録','欧州支部 販売課','こんにちは、本社の人。\n\n今週の商品を買う人の記録が完成しました。販売の記録として保持してください。数字を変更する仕事は必要ありません。'],
[0,1,'注文した商品を変更する要求','北米支部 販売課','お疲れ様です。\n\n顧客は青い商品ではなく黒い商品を必要とすることを私たちに伝えました。注文登録の変更をお願いします。'],
[0,2,'前の販売予定を捨ててください','欧州支部 販売課','こんにちは。\n\n前の販売予定は使用されないものになりました。このメールにも保存する情報はありません。販売の記録に入れず削除してください。'],
[0,0,'展示会で会った顧客の一覧','アジア支部 販売課','本社の皆様。\n\n展示会で私たちが話した顧客の一覧です。すでに販売担当者が連絡を終えました。今後の参照のため保管してください。'],
[0,1,'見積もりの期限が不足しています','欧州支部 販売課','こんにちは。\n\n顧客は見積もりがいつまで生きているか知りたいです。期限を来月末に修正して、顧客向けの見積書を再発行してください。'],
[0,2,'試験の注文は本物ではありません','北米支部 販売課','販売システムの試験を終了しました。\n\nこの注文は顧客から来たものではありません。販売の処理は行わないでください。この試験メールは削除できます。'],
[1,0,'会議室の使用結果を共有します','北米支部 総務課','こんにちは、働く人。\n\n今月の会議室の利用記録を送ります。部屋の予約について追加の作業はありません。設備管理の資料として保存してください。'],
[1,1,'事務所の椅子が足りないです','欧州支部 総務課','事務所に到着した新しい椅子は予定より少ない数でした。\n\n本社の備品登録と発注内容を調べ、残りの椅子を手配してください。'],
[1,2,'間違った部屋の予約通知','アジア支部 総務課','先ほどの会議室の通知は試験でした。\n\n実際の予約は存在しません。部屋を確保する必要はありません。この通知を削除してください。'],
[1,0,'建物の点検が終わりました','欧州支部 総務課','本日の設備点検は終了することができました。\n\n修理の必要はありません。添付の点検記録を設備の履歴として保管してください。'],
[1,1,'入口の鍵の交換について','北米支部 総務課','こんにちは。\n\n倉庫の鍵が正常に仕事をしなくなりました。本社の設備担当に交換の手配をお願いします。交換日はまだ決まっていません。'],
[1,2,'古い備品案内について','欧州支部 総務課','この案内に掲載した備品はもう販売されません。\n\n発注の必要はありません。古い資料を保持する必要もありませんので、このメールを削除してください。'],
[2,0,'働く人の今月の一覧','北米支部 人員管理課','こんにちは。\n\n今月の社員名簿の確認を終えました。社員の追加や削除は必要ありません。人員の記録としてこの一覧を保存してください。'],
[2,1,'新しい働く人について','アジア支部 人員管理課','新しく働く人が私たちの会社に来ました。\n\nこの人はまだ社員として存在することができません。本社で社員番号を登録することをお願いします。'],
[2,2,'試験用の社員名簿について','欧州支部 人員管理課','こんにちは。\n\nこの社員名簿の名前は研修のために作られました。実際の社員を変更しないでください。名簿とこのメールは削除してください。'],
[2,0,'研修の出席結果です','欧州支部 人員管理課','今月の新人研修は終了しました。\n\n出席した人の一覧を送信します。登録は私たちが済ませました。研修記録として保存するだけで十分です。'],
[2,1,'社員の勤務先が変わりました','北米支部 人員管理課','一人の社員が別の支部で働くことになりました。\n\n社員番号は同じですが所属が違います。本社の社員情報の所属を更新してください。'],
[2,2,'二度送信された研修案内','アジア支部 人員管理課','私たちは同じ研修案内を二度送信しました。\n\n正しい案内は先に送信したものです。この二番目のメールにする仕事はありません。削除してください。']
];

;
// Overseas work reuses the existing job IDs, counters, feedback and drag system.
const OVERSEAS_NAMES={sales:'海外売上登録',mail:'海外連絡仕分け',compare:'海外データ照合',product:'輸入商品登録',stamp:'海外経費承認',receipt:'海外領収書仕分け',invoice:'国際取引書類照合',folder:'海外資料整理'};
const OVERSEAS_NOTES={sales:'支部・取引通貨を選択し、原本の金額を入力。換算不要。',mail:'担当部署（販売＝営業、設備・備品＝総務、人員＝人事）と処理区分を選択。',compare:'原本と登録データの異なる項目をすべて選択。誤りなしの場合も照合完了。',product:'商品分類・担当部署・管理区分を選択して登録。',stamp:'北米100 USD・欧州80 EUR・アジア10,000 JPY以下。本人署名・責任者承認・領収書がすべて必要。',receipt:'品目に応じて6種類の費目に仕分け。航空券は交通費、荷物は配送費。',invoice:'北米：月/日/年、欧州：日/月/年、日本：年/月/日。1 USD=150円、1 EUR=160円（社内固定）。全項目一致なら確認済み。',folder:'指示に従い書類をドラッグして位置を交換。全枚数を並べて整理完了。'};
const BRANCHES=['北米','欧州','アジア'], CURRENCIES=['USD','EUR','JPY'], DEPTS=['営業部','総務部','人事部'], CATEGORIES=['事務用品','電子機器','食品'], USES=['販売用','社内使用','検査用'], RECEIPT_TYPES=['交通費','消耗品費','食費','宿泊費','配送費','通信費'];
// Overseas PC materials: identical fields and controls in normal and rare work.
// Keep each item and remark paired; no rare-only markup or animations.
const OVERSEAS_SALES_DATA=[
 ['業務用端末','使用者指定済み'],['会議用マイク','交換品として発送'],['保管用ケース','開封せず保管'],['社員証ケース','本人へ直接配布'],['作業用制服','サイズ確認済み'],['交換用照明','旧品回収あり'],['記録用媒体','初期化済み'],['業務用時計','現地時刻に調整'],['梱包資材','本社倉庫向け'],['予備モニター','指定席へ納品'],['書類保管箱','返品対象外'],['会議用椅子','引渡予定 06:00'],['保守用部品','回収対象は別紙'],['受付端末','動作確認済み'],['作業用手袋','数量確認済み'],['交換ケーブル','旧品廃棄予定'],['備品管理ラベル','番号付与済み'],['予備鍵','管理者へ引渡し']
];
const OVERSEAS_PC_RARE={
 sales:[['前任勤務者（中古）','初期化済み'],['社員証（本人付属）','分離せず保管'],['退勤許可証','使用期限 06:00'],['勤務者補充用品','指定席へ納品'],['業務用音声（未使用）','使用者指定済み']],
 mail:[
 [2,0,'働く人の引き継ぎについて','北米支部 人員管理課','こんにちは、勤務の人。\n\n勤務を終了した後にも部屋に働く人がいました。私たちと同じ顔でしたが、仕事は正しかったです。人員の記録として保存してください。'],
 [1,2,'照明の修理は必要ありません','欧州支部 総務課','こんにちは。\n\n照明を消した後にも明るい人が残っています。設備は正常でした。以前の修理要求は終了しましたので、この通知は削除してください。'],
 [2,1,'社員の数が多いことについて','アジア支部 人員管理課','本日は12人で仕事を開始しました。\n\n13人が退勤を要求しています。すべての名前は正しいです。追加された社員の登録をお願いします。'],
 [0,0,'商品の到着について','北米支部 販売課','商品は正しく到着しました。\n\n商品は自分が商品であることを理解していません。説明は私たちの担当ではありません。販売の記録として保持してください。'],
 [0,1,'返品の要求について','欧州支部 販売課','顧客から返品の要求が来ました。\n\n商品は自分の名前を思い出しました。保証期間の中ですので、返品の受付をお願いします。'],
 [1,0,'部屋の点検の結果','アジア支部 総務課','本日の点検は終了しました。\n\n机の下の人数は設備台帳の数に含めません。修理は不要です。点検の記録として保管してください。'],
 [2,2,'前の社員の通知について','欧州支部 人員管理課','前の社員は返却されました。\n\n次の社員は同じ番号を使う予定です。前の社員についての通知は必要ありません。このメールを削除してください。'],
 [0,2,'試験の発送記録','アジア支部 販売課','発送の試験を終了しました。\n\n受取人はまだ存在していません。取引として登録しないでください。この試験メールを削除してください。'],
 [1,1,'時計の交換をお願いします','北米支部 総務課','こんにちは。\n\n時計は毎日同じ時刻で止まります。電池を交換しても午前6時の次がありません。設備担当へ交換の手配をお願いします。']
 ],
 compare:[
 {docTitle:'人員移送',labels:['移送/登録','支部/区分','発送/到着','識別/一致','自我/記憶','帰還/回収'],rows:[['T-18472','P-5831'],['北米','通常'],['12','13'],['12','100'],['0','0'],['0','1']],copy:[['T-18472','P-5831'],['北米','通常'],['12','13'],['12','100'],['1','0'],['0','1']]},
 {docTitle:'勤務記録',labels:['社員/所属','出勤/退勤','現地/本社','勤務/日数','在席/登録','終了/再開'],rows:[['418','1002'],['1','0'],['0600','0600'],['24','1'],['1','1'],['0','3286']],copy:[['418','1002'],['1','0'],['0600','0600'],['24','1'],['2','1'],['0','3286']]},
 {docTitle:'受領記録',labels:['取引/商品','支部/区分','発送/受領','外見/言語','記憶/自我','返却/保管'],rows:[['T-92014','P-0418'],['欧州','検査'],['1','1'],['100','100'],['0','1'],['0','1']],copy:[['T-92014','P-0418'],['欧州','検査'],['1','1'],['100','100'],['0','1'],['0','1']]}
 ],
 product:[['輸入時計','06:00以降の動作保証なし',1],['社員証ケース（本人付属）','内容物を分離しないこと',0],['業務用記憶媒体','前任者の記憶を含む',1],['社員用栄養補給剤','睡眠の代替として使用',2],['非常用社員','開封後すぐに勤務可能',0]]
};
// Paper materials use the same fields for both ordinary and anomalous documents.
const OVERSEAS_PAPER_DATA={
 stamp:[['経費精算申請書','現地会議費','記録保管済み'],['設備修理申請書','照明の故障','夜間作業予定'],['備品交換申請書','品質の低下','旧品回収あり'],['通信費申請書','支部間の連絡','利用記録添付'],['出張経費申請書','本社への訪問','現地精算分'],['宿泊費申請書','出張先での滞在','予約記録参照'],['配送費申請書','交換品の発送','受領確認済み'],['社員証再発行申請書','印字の劣化','旧証返却予定']],
 receipt:[[['国際航空券','国際航空サービス'],['空港鉄道乗車券','空港鉄道'],['タクシー代','中央交通'],['連絡バス運賃','空港交通'],['帰路変更手数料','国際航空サービス']], [['コピー用紙','国際文具商会'],['ボールペン','青葉文具'],['ファイル','国際文具商会'],['梱包テープ','物流用品店'],['封筒','青葉文具']], [['昼食代','支部食堂'],['夕食代','支部食堂'],['弁当代','現地弁当店'],['朝食代','空港食堂'],['飲料代','現地食品店']], [['ホテル宿泊代','国際ホテル'],['宿泊施設利用料','中央宿泊施設'],['宿泊延長料','国際ホテル'],['一泊利用料','港湾ホテル'],['宿泊予約変更料','中央宿泊施設']], [['国際小包送料','国際配送'],['貨物配送代','中央物流'],['返送料','国際配送'],['書類配送費','支部配送'],['交換品送料','中央物流']], [['業務用SIM通信料','国際通信'],['国際電話料金','中央通信'],['通信回線利用料','国際通信'],['海外通話料','中央通信'],['データ通信費','支部通信']]],
 invoice:[['業務用端末','指定席へ納品'],['交換用照明','旧品回収あり'],['社員証ケース','本人へ配布'],['記録用媒体','初期化済み'],['作業用制服','現地サイズ確認済み'],['保管用ケース','開封せず保管'],['会議用椅子','引渡予定 06:00'],['予備鍵','管理者へ引渡し'],['梱包資材','本社倉庫向け'],['交換ケーブル','旧品廃棄予定'],['業務用時計','現地時刻に調整'],['保守用部品','回収対象は別紙']],
 folder:[['注文内容を記録。','責任者の承認済み。','指定先へ発送済み。','入金記録を確認。','取引記録を保管。'],['交換品の数量を確認。','旧品回収を承認。','交換品を発送。','精算記録を確認。','旧品の記録を閉じる。'],['本社向け依頼を受付。','支部責任者が承認。','本社へ資料を送付。','費用の入金を確認。','処理結果を保管。']]
};
const OVERSEAS_PAPER_RARE={
 stamp:[['勤務者交換申請書','品質の低下','旧勤務者は回収'],['帰宅経費申請書','勤務場所からの離脱','一名分のみ申請可'],['時差修正申請書','勤務時間の超過','本日を再使用'],['社員証再発行申請書','顔の不一致','旧社員も返却'],['通信費申請書','前任者への連絡','死亡後の利用分']],
 receipt:[['帰路取消手数料','国際航空サービス',0],['社員保管用ケース','国際文具商会',1],['勤務者用食事（最終）','支部食堂',2],['宿泊費（0泊）','国際ホテル',3],['前任者返送料','国際配送',4],['故人との通話料','国際通信',5]],
 invoice:[['夜間勤務者','現在の勤務席へ納品'],['交換用社員証','本人を含む'],['退勤許可証','使用期限 06:00'],['業務用記憶媒体','前任者の記憶を含む']],
 folder:[['必要人数は一名。','同一番号の使用を承認。','日本本社へ人員を発送。','人員の代金を確認。','本人には採用と通知。'],['予備社員の注文を受付。','旧勤務者の回収を承認。','指定席へ交換品を発送。','旧勤務者の精算を確認。','旧勤務者の記録を閉じる。'],['本日の延長を依頼。','同じ日付の使用を承認。','本日分を本社へ送付。','追加勤務の精算を確認。','明日への移行を保留。']]
};
function decorateOverseasPaper(id,q){
 const data=OVERSEAS_PAPER_DATA[id];if(!data)return q;
 if(id==='stamp'){const [title,reason,note]=pick(data);return {...q,title,reason,note};}
 if(id==='receipt'){const [item,issuer]=pick(data[q.a]);return {...q,item,issuer};}
 if(id==='invoice'){const [item,note]=pick(data);return {...q,item,note};}
 const texts=pick(data);return {...q,cards:q.cards.map((c,i)=>({...c,body:texts[i]}))};
}
function overseasPaperRareQuestion(id,index){const q=overseasQuestion(id),a=OVERSEAS_PAPER_RARE[id][index];
 if(id==='stamp')Object.assign(q,{title:a[0],reason:a[1],note:a[2]});
 if(id==='receipt')Object.assign(q,{item:a[0],issuer:a[1],a:a[2]});
 if(id==='invoice')Object.assign(q,{item:a[0],note:a[1]});
 if(id==='folder')q.cards=q.cards.map((c,i)=>({...c,body:a[i]}));
 return {...q,rare:true};
}
// Shared overseas PC/paper plan; total rarity budget stays unchanged. Extra encounters use the existing rare accounting.
// Seen state is shift-local (not rolled back by a PC outage).
const OVERSEAS_PC_RARE_COUNTS=[40,50,10];
let overseasRarePlan={},overseasRareSeen=new Set();
function resetOverseasRare(){overseasRarePlan={};overseasRareSeen=new Set();}
function planOverseasRare(){resetOverseasRare();let r=Math.random()*100,n=0;while(n<2&&r>=OVERSEAS_PC_RARE_COUNTS[n])r-=OVERSEAS_PC_RARE_COUNTS[n++];const pool=shuffleOverseas(['sales','mail','compare','product','stamp','receipt','invoice','folder']);if(new URLSearchParams(location.search).get('rare')==='1')n=8;for(const id of pool.slice(0,n)){const s=state[id],remaining=s.count-s.done;if(remaining>=3)overseasRarePlan[id]={at:s.done+rand(2,remaining-1),index:rand(0,(OVERSEAS_PC_RARE[id]||OVERSEAS_PAPER_RARE[id]).length-1)};}}
function overseasPCDecoration(id,q){if(id==='sales'){const [item,note]=pick(OVERSEAS_SALES_DATA);return {docNo:String(rand(1000,999999)).padStart(6,'0'),item,note,...q};}if(id==='compare')return {docTitle:'取引管理',...q};if(id==='product')return {...q,supplier:BRANCHES[rand(0,2)]+'支部'};return q;}
function overseasRareQuestion(id,index){if(OVERSEAS_PAPER_RARE[id])return overseasPaperRareQuestion(id,index);const a=OVERSEAS_PC_RARE[id][index],q=id==='mail'?{time:'--:--',answers:[-1,-1]}:overseasQuestion(id);switch(id){case 'sales':Object.assign(q,{item:a[0],note:a[1]});break;case 'mail':Object.assign(q,{dept:a[0],a:a[1],subject:a[2],from:a[3],body:a[4]});break;case 'compare':Object.assign(q,JSON.parse(JSON.stringify(a)),{bad:[],marked:[]});q.rows.forEach((r,i)=>r.forEach((v,j)=>{if(v!==q.copy[i][j])q.bad.push(i*2+j);}));break;case 'product':Object.assign(q,{name:a[0],note:a[1],a:a[2]});break;}return {...q,rare:true};}
function nextOverseasQuestion(id){const p=overseasRarePlan[id];if(p&&!overseasRareSeen.has(id)&&state[id].done>=p.at){overseasRareSeen.add(id);return overseasRareQuestion(id,p.index);}return overseasQuestion(id);}
let overseasMailBag=[];
function shuffleOverseas(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=rand(0,i);[a[i],a[j]]=[a[j],a[i]];}return a;}
function overseasQuestion(id){return decorateOverseasPaper(id,overseasPCDecoration(id,overseasBaseQuestion(id)));}
function overseasBaseQuestion(id){
 switch(id){
 case 'sales':return {branch:rand(0,2),currency:rand(0,2),number:String(rand(1000,99999)),input:'',answers:[-1,-1]};
 case 'mail':{if(!overseasMailBag.length)overseasMailBag=shuffleOverseas(OVERSEAS_MAILS);const [dept,a,subject,from,body]=overseasMailBag.pop();return {dept,a,subject,from,body,time:'--:--',answers:[-1,-1]};}
 case 'compare':{const rows=[[`T-${rand(10000,99999)}`,`P-${rand(1000,9999)}`],[pick(BRANCHES),pick(CURRENCIES)],[String(rand(10,99)),String(rand(1000,9999))],[`D-${rand(1000,9999)}`,`R-${rand(1000,9999)}`],[String(rand(10000,99999)),String(rand(10000,99999))],[`B-${rand(1000,9999)}`,`S-${rand(1000,9999)}`]];const copy=rows.map(r=>[...r]),bad=shuffleOverseas(Array.from({length:12},(_,i)=>i)).slice(0,rand(0,3));for(const k of bad){const r=k>>1,c=k%2,v=copy[r][c];copy[r][c]=r===1?pick((c?CURRENCIES:BRANCHES).filter(x=>x!==v)):v.replace(/\d(?!.*\d)/,d=>String((Number(d)+rand(1,9))%10));}return {rows,copy,bad,marked:[],labels:['取引/商品','支部/通貨','数量/単価','配送/受付','管理/照会','伝票/保管']};}
 case 'product':return {...generate('product'),use:rand(0,2),answers:[-1,-1,-1]};
 case 'stamp':{const branch=rand(0,2),limit=[100,80,10000][branch],price=branch===2?rand(5,15)*1000:rand(5,15)*limit/10;const valid=Math.random()<.5,flags=[true,true,true];let amount=Math.min(price,limit);if(!valid){const failures=shuffleOverseas([0,1,2,3]).slice(0,rand(1,2));for(const f of failures)if(f===3)amount=limit+(branch===2?1000:10);else flags[f]=false;}return {branch,price:amount,signed:flags[0],approved:flags[1],receipt:flags[2],name:pick(['佐藤','田中','鈴木','高橋']),a:valid?0:1};}
 case 'receipt':{const a=rand(0,5),branch=rand(0,2);return {a,branch,item:pick([['国際航空券','空港鉄道乗車券','タクシー代'],['コピー用紙','ボールペン','ファイル'],['昼食代','夕食代','弁当代'],['ホテル宿泊代','宿泊施設利用料'],['国際小包送料','貨物配送代'],['業務用SIM通信料','国際電話料金']][a]),price:branch===2?rand(5,80)*100:rand(10,200)};}
 case 'invoice':{const branch=rand(0,1),m=rand(1,12),d=rand(1,28),amount=pick([20,50,100,200,300]),rate=[150,160][branch],number=`A-${rand(100,999)}`,quantity=rand(2,30),fault=Math.random()<.5?-1:rand(0,3),pad=n=>String(n).padStart(2,'0');let otherDate=`2026/${pad(m)}/${pad(d)}`;if(fault===0)otherDate=`2026/${pad(m)}/${pad(d===28?27:d+1)}`;return {branch,amount,rate,number,quantity,date:branch===0?`${pad(m)}/${pad(d)}/2026`:`${pad(d)}/${pad(m)}/2026`,otherDate,otherAmount:amount*rate+(fault===1?rate:0),otherNumber:fault===2?number+'1':number,otherQuantity:quantity+(fault===3?1:0),a:fault===-1?0:1};}
 case 'folder':{const kind=rand(0,3),n=rand(3,5),names=['注文受付','発注承認','商品発送','入金確認','取引完了'],base=rand(10,20);const cards=Array.from({length:n},(_,i)=>({i,name:names[i],value:kind<2?`2026/08/${String(base+i).padStart(2,'0')}`:kind===2?String(1000+base*10+i*3):`取引資料`}));const correct=cards.map(c=>c.i);if(kind===1)correct.reverse();let order=shuffleOverseas(correct);if(order.every((x,i)=>x===correct[i]))[order[0],order[1]]=[order[1],order[0]];return {kind,cards,correct,order};}
 }
}
function overseasActive(id){return state[id].overseas===true;}
function jobName(id){return overseasActive(id)?OVERSEAS_NAMES[id]:JOBS.find(j=>j[0]===id)[1];}
function overseasPC(id,q){const t=$('task');const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{if(!locked&&parent.jobCanCommit(mode))fn();};return b;};
 function choices(container,label,opts,j,update){const title=document.createElement('small');title.textContent=label;container.append(title);const row=document.createElement('div');row.className='choices';opts.forEach((v,i)=>{const b=button(v,()=>{q.answers[j]=i;[...row.children].forEach((x,k)=>x.classList.toggle('selected',i===k));update();});b.classList.toggle('selected',q.answers[j]===i);row.append(b);});container.append(row);}
 if(id==='compare'){pcTask(id,q);t.classList.add("overseas-compare");return;}
 if(id==='sales'){t.innerHTML=`<div class="twocol overseas-sales"><div class="sheet"><div class="domestic-heading"><small>海外売上伝票</small><small>No. ${q.docNo}</small></div><div class="overseas-meta"><div>品目：${q.item}</div><div>備考：${q.note}</div></div><h2>${BRANCHES[q.branch]} / ${CURRENCIES[q.currency]}</h2><h2>${Number(q.number).toLocaleString()}</h2><div id="overFields"></div></div><div><div class="entry" id="entry">${q.input||'—'}</div><div class="keypad" id="keys"></div><button id="overSubmit">登録</button></div></div>`;const update=()=>{$('overSubmit').disabled=!q.input||q.answers.some(x=>x<0);};choices($('overFields'),'支部',BRANCHES,0,update);choices($('overFields'),'通貨',CURRENCIES,1,update);for(const k of ['7','8','9','4','5','6','1','2','3','C','0','⌫'])$('keys').append(button(k,()=>{q.input=k==='C'?'':k==='⌫'?q.input.slice(0,-1):(q.input+k).slice(0,6);$('entry').textContent=q.input||'—';update();}));$('overSubmit').onclick=()=>{if(q.input&&q.answers.every(x=>x>=0))finish(q.input===q.number&&q.answers[0]===q.branch&&q.answers[1]===q.currency);};update();return;}
 if(id==='mail'){t.classList.add('mail-task');t.innerHTML='<div class="sheet mail-sheet"><div class="mail-heading"><small>海外支部 / 翻訳済み</small><h2></h2><div class="mail-meta"></div></div><div class="mail-body" tabindex="0"></div></div><div id="overFields"></div><button id="overSubmit">仕分け完了</button>';t.querySelector('h2').textContent=q.subject;t.querySelector('.mail-meta').textContent='差出人：'+q.from;t.querySelector('.mail-body').textContent=q.body;const update=()=>{$('overSubmit').disabled=q.answers.some(x=>x<0);};choices($('overFields'),'担当部署',DEPTS,0,update);choices($('overFields'),'処理区分',['保管','要対応','削除'],1,update);$('overSubmit').onclick=()=>{if(q.answers.every(x=>x>=0))finish(q.answers[0]===q.dept&&q.answers[1]===q.a);};update();return;}
 if(id==='product'){t.innerHTML=`<div class="sheet product-info"><div class="domestic-heading"><small>海外商品登録票</small><small>${q.docNo}</small></div><h2>${q.name}</h2><p>担当：${q.department}　管理区分：${USES[q.use]}</p><div class="overseas-meta"><div>納入元：${q.supplier}</div><div>備考：${q.note}</div></div></div><div id="overFields"></div><button id="overSubmit">登録</button>`;const update=()=>{$('overSubmit').disabled=q.answers.some(x=>x<0);};[CATEGORIES,DEPTS,USES].forEach((opts,j)=>choices($('overFields'),['商品分類','担当部署','管理区分'][j],opts,j,update));$('overSubmit').onclick=()=>{if(q.answers.every(x=>x>=0))finish(q.answers[0]===q.a&&q.answers[1]===q.b&&q.answers[2]===q.use);};update();}
}
function overseasPaper(id,q){const t=$('task');const zones=labels=>`<div class="zones overseas-zones">${labels.map((v,i)=>`<div class="folder tray-${i%3}" data-drop="${i}"><span class="folder-label">${v}</span></div>`).join('')}</div>`;const fields=a=>'<dl>'+a.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')+'</dl>';
 if(id==='stamp'){t.innerHTML=`<div class="stampdesk overseas-stamp"><div class="sheet draggable formpaper" id="paper"><small>${BRANCHES[q.branch]}支部 / 経理課</small><h2>${q.title}</h2>${fields([['申請者',q.name],['金額',`${q.price.toLocaleString()} ${CURRENCIES[q.branch]}`],['本人署名',q.signed?q.name:'＿＿＿'],['責任者承認',q.approved?'済':'なし'],['領収書',q.receipt?'添付あり':'なし']])}<div class="overseas-paper-detail"><div>理由：${q.reason}</div><div>備考：${q.note}</div></div><div class="stamparea" data-drop="0">押印欄</div></div><div class="tools"><div class="inkpad"></div><div class="stamp draggable" id="stamp"><span>承認</span></div><div class="folder" data-drop="1">差し戻し</div></div></div>`;wireDrag($('stamp'),()=>{t.querySelector('.stamparea').innerHTML='<b class="imprint">承認<br>済</b>';finish(q.a===0,260);},['0']);wireDrag($('paper'),()=>finish(q.a===1,100),['1']);return;}
 if(id==='receipt'){t.innerHTML=`<div class="receipt sheet draggable" id="paper"><small>${BRANCHES[q.branch]}支部 / ${q.issuer}</small><h2>領 収 書</h2><div class="receiptline"><span>${q.item}</span><b>${q.price.toLocaleString()} ${CURRENCIES[q.branch]}</b></div><strong>${q.price.toLocaleString()} ${CURRENCIES[q.branch]}</strong><div class="barcode"></div></div>${zones(RECEIPT_TYPES)}`;wireDrag($('paper'),v=>finish(Number(v)===q.a,100));return;}
 if(id==='invoice'){t.innerHTML=`<div class="invoicepair draggable overseas-invoice" id="paper"><div class="sheet formpaper"><small>${BRANCHES[q.branch]}支部 / 原本</small><h2>請求書</h2>${fields([['商品番号',q.number],['数量',q.quantity],['取引日',q.date],['請求金額',`${q.amount} ${CURRENCIES[q.branch]}`]])}<div class="overseas-paper-detail"><div>品目：${q.item}</div><div>備考：${q.note}</div></div></div><div class="sheet formpaper"><small>日本本社 / 登録用</small><h2>取引記録</h2>${fields([['商品番号',q.otherNumber],['数量',q.otherQuantity],['取引日',q.otherDate],['請求金額',yen(q.otherAmount)]])}<div class="overseas-paper-detail"><div>品目：${q.item}</div><div>備考：${q.note}</div></div></div></div>${zones(['確認済み','要修正'])}`;wireDrag($('paper'),v=>finish(Number(v)===q.a,100));return;}
 if(id==='folder'){const instructions=['日付の古い順','日付の新しい順','管理番号の小さい順','取引処理順（注文受付→発注承認→商品発送→入金確認→取引完了）'];t.innerHTML=`<div class="sort-instruction">${instructions[q.kind]}</div><div class="overseas-sort" id="sortCards"></div><button id="sortSubmit">整理完了</button>`;q.order.forEach((id,i)=>{const c=q.cards[id],el=document.createElement('div');el.className='sheet draggable filepaper';el.dataset.drop=String(i);el.innerHTML=`<small>位置 ${i+1}</small><h3>${c.name}</h3><div>${c.value}</div><div class="overseas-sort-body">${c.body}</div>`;$('sortCards').append(el);wireDrag(el,v=>{const j=Number(v);[q.order[i],q.order[j]]=[q.order[j],q.order[i]];draw();});});$('sortSubmit').onclick=()=>finish(q.order.every((x,i)=>x===q.correct[i]));}
}

;
// Embedded job controller. One persistent instance; parent owns game lifecycle.
let state,active='sales',started=0,locked=false,epoch=0,mode=null;
const ids=type=>JOBS.filter(j=>j[2]===type).map(j=>j[0]);
const copy=v=>JSON.parse(JSON.stringify(v));
function fresh(id,count){return {count,done:0,correct:0,ms:0,q:null};}
function accrue(){if(state&&started){state[active].ms+=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())-started;started=0;}}
function suspend(){accrue();epoch++;cancelDrag();locked=false;mode=null;}
function configure(pc,paper){suspend();state={};for(const [type,counts] of [['PC',pc],['書類',paper]])ids(type).forEach((id,i)=>state[id]=fresh(id,counts[i]));active='sales';overseasMailBag=[];resetOverseasRare();resetRare();}
function select(id){if(!mode||!ids(mode).includes(id)||locked)return;accrue();cancelDrag();active=id;if(mode==='PC')parent.jobTabChanged(id);started=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());draw();}
let saving=false;
function applySaving(){const blocked=mode==='PC'&&saving;$('task').inert=blocked;$('menu').inert=blocked;if(blocked)locked=true;}
function show(type,id){if(mode===type&&(!id||active===id))return;suspend();mode=type;active=id|| (ids(type).includes(active)?active:ids(type)[0]);started=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());draw();applySaving();}
function snapshot(){return Object.fromEntries(ids('PC').map(id=>[id,copy({...state[id],q:state[id].q?.rare?null:state[id].q})]));}
function restore(saved){suspend();for(const id of ids('PC'))state[id]=saved?copy(saved[id]):fresh(id,state[id].count);}
function finish(ok,delay=0,keep=false,onNext=null,cardRare=false){if(locked||!mode||!parent.jobCanCommit(mode))return;let s=state[active];if(s.done>=s.count)return;locked=true;accrue();let token=epoch;const rare=!!s.q?.rare||cardRare;if(!rare){s.done++;s.correct+=Number(ok);parent.jobCommitted(active,s.done,s.correct);}if(rare&&s.q.effect==='repeat-mail'&&!s.q.repeated){s.q.repeated=true;}else if(!keep||(rare&&!cardRare))s.q=null;$('status').textContent='処理済み';const next=()=>{if(token!==epoch||!mode)return;locked=false;started=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());if(keep&&(!rare||cardRare)&&s.done<s.count&&onNext){$('bar').textContent=`${jobName(active)}　残り ${s.count-s.done} 件`;$('status').textContent='';onNext();}else draw();};if(mode==='PC'){
 const task=$('task');task.classList.add('pc-processed');task.querySelectorAll('button').forEach(b=>b.disabled=true);const notice=document.createElement('div');notice.className='pc-confirm';notice.setAttribute('role','status');notice.textContent=`✓ 処理完了　${s.done} / ${s.count} 件`;task.append(notice);$('bar').textContent=`${jobName(active)}　残り ${s.count-s.done} 件`;$('status').textContent='処理済み — 次の業務へ';setTimeout(next,PC_FEEDBACK_MS);
 }else if(delay)setTimeout(next,delay);else next();}
function draw(){if(!mode)return;let s=state[active],job=JOBS.find(j=>j[0]===active);$('menu').innerHTML='';$('menu').hidden=mode!=='PC';if(mode==='PC')JOBS.filter(j=>j[2]===mode).forEach(([id,name])=>{let b=document.createElement('button');b.className=id===active?'selected':'';b.textContent=`${jobName(id)} ${state[id].done}/${state[id].count}`;b.onclick=()=>select(id);$('menu').append(b)});document.body.classList.toggle('pc-gesture',mode==='PC');$('workspace').className=mode==='PC'?'pc':'paper';$('bar').textContent=`${jobName(active)}　残り ${s.count-s.done} 件`;$('status').textContent='';$('task').classList.remove('pc-processed','mail-task','overseas-compare');$('task').innerHTML='';if(s.done>=s.count){$('task').innerHTML='<div class="complete"><h2>業務完了</h2><p>別の業務を選択してください。</p></div>';started=0;}else{if(!s.q)s.q=s.overseas?nextOverseasQuestion(active):nextQuestion(active);if(!s.overseas&&active==='folder'&&s.q.cards.length>s.count-s.done)s.q.cards=s.q.cards.slice(0,s.count-s.done);(s.overseas?(mode==='PC'?overseasPC:overseasPaper):(mode==='PC'?pcTask:paperTask))(active,s.q);const note=document.createElement('aside');note.className='job-note';note.textContent=s.overseas?OVERSEAS_NOTES[active]:NOTES[active];$('task').prepend(note);}}
function extendCounts(pc,paper){for(const [type,counts] of [["PC",pc],["書類",paper]])ids(type).forEach((id,i)=>{state[id].count=counts[i];state[id].overseas=true;state[id].q=null;state[id].bins=[];});planOverseasRare();if(mode&&!locked)draw();}
let jobAudioWasRunning=false;
window.jobAPI={cancelGesture:()=>{cancelDrag();flickStart=null;},pauseAudio:on=>{if(on){jobAudioWasRunning=jobAudio?.state==='running';if(jobAudioWasRunning)jobAudio.suspend().catch(()=>{});}else if(jobAudioWasRunning){jobAudio.resume().catch(()=>{});jobAudioWasRunning=false;}},extendCounts,configure,show,suspend,snapshot,restore,setSound:on=>$('sound').checked=on,setSaving:on=>{saving=on;if(mode==='PC'){if(on){accrue();epoch++;cancelDrag();locked=true;}else{locked=false;started=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());draw();}}applySaving();}};
window.addEventListener('blur',()=>cancelDrag());

// PCタップとフリックを区別。書類ドラッグには一切介入しない。
let flickStart=null, suppressFlickClick=false;
document.addEventListener('pointerdown',e=>{suppressFlickClick=false;flickStart=(mode==='PC'&&!e.target.closest('.mail-body')||(mode==='書類'&&!e.target.closest('[data-draggable],button,input,select,textarea')))&&e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;},true);
document.addEventListener('pointerup',e=>{const s=flickStart;flickStart=null;if(e.fatigueRubbed||!s||s.id!==e.pointerId||!mode)return;if(parent.jobFlick(e.clientX-s.x,e.clientY-s.y)){suppressFlickClick=true;e.preventDefault();}},true);
document.addEventListener('pointercancel',()=>{flickStart=null;},true);
document.addEventListener('click',e=>{if(suppressFlickClick){suppressFlickClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
