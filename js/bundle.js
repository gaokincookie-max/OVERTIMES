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

// Original image keys; paths relative to index.html.
const A = {
    "left_normal": "assets/desk/left_normal.webp",
    "left_dark": "assets/desk/left_dark.webp",
    "right_normal": "assets/desk/right_normal.webp",
    "right_dark": "assets/desk/right_dark.webp",
    "coffee": "assets/items/coffee.webp",
    "onigiri": "assets/items/onigiri.webp",
    "tray": "assets/items/tray.webp",
    "matching_medium": "assets/items/matching_medium.webp",
    "receipt_low": "assets/items/receipt_low.webp",
    "approval_low": "assets/items/approval_low.webp",
    "stamp": "assets/items/stamp.webp",
    "filing_low": "assets/items/filing_low.webp",
    "approval_medium": "assets/items/approval_medium.webp",
    "filing_medium": "assets/items/filing_medium.webp",
    "receipt_high": "assets/items/receipt_high.webp",
    "matching_low": "assets/items/matching_low.webp",
    "approval_high": "assets/items/approval_high.webp",
    "filing_high": "assets/items/filing_high.webp",
    "receipt_medium": "assets/items/receipt_medium.webp",
    "matching_high": "assets/items/matching_high.webp",
    "look_normal": "assets/desk/look_normal.jpg",
    "look_dark": "assets/desk/look_dark.jpg",
    "hide_normal": "assets/desk/hide_normal.jpg",
    "hide_dark": "assets/desk/hide_dark.jpg",
    "patrol_pass_normal": "assets/encounters/patrol_pass_normal.jpg",
    "patrol_stop_normal": "assets/encounters/patrol_stop_normal.jpg",
    "patrol_pass_dark": "assets/encounters/patrol_pass_dark.jpg",
    "patrol_stop_dark": "assets/encounters/patrol_stop_dark.jpg",
    "light_pass_dark": "assets/encounters/light_pass_dark.jpg",
    "light_stop_normal": "assets/encounters/light_stop_normal.jpg",
    "light_peek_normal": "assets/encounters/light_peek_normal.jpg",
    "light_stop_dark": "assets/encounters/light_stop_dark.jpg",
    "light_peek_dark": "assets/encounters/light_peek_dark.jpg",
    "pc_normal": "assets/desk/pc_normal.jpg",
    "pc_dark": "assets/desk/pc_dark.jpg",
    "remote": "assets/items/remote.webp",
    "monitor_button": "assets/items/monitor_button.webp",
    "light_rise_pre_normal": "assets/encounters/light_rise_pre_normal.jpg",
    "light_rise_hit_normal": "assets/encounters/light_rise_hit_normal.jpg",
    "light_rise_pre_dark": "assets/encounters/light_rise_pre_dark.jpg",
    "light_rise_hit_dark": "assets/encounters/light_rise_hit_dark.jpg",
    "patrol_attack_pre_normal": "assets/encounters/patrol_attack_pre_normal.jpg",
    "patrol_attack_hit_normal": "assets/encounters/patrol_attack_hit_normal.jpg",
    "patrol_attack_pre_dark": "assets/encounters/patrol_attack_pre_dark.jpg",
    "patrol_attack_hit_dark": "assets/encounters/patrol_attack_hit_dark.jpg"
};

// Prototype settings (unchanged from v0.11).
const config = {
    // 飲食・眠気（coffee/food は現行の固定配置数の参考値）
    coffee: 3,
    food: 2,
    coffeeEffect: 30,
    foodEffect: 0.35,
    foodDuration: 120,
    initialSleep: 25,
    sleepPerSecond: 0.11, darkSleepMultiplier: 1.2, mailNoticeMs: 8000, startMailMs:1000, introDarkMs:400, introClockMs:1000, introFadeMs:1200,
    pauseResumeMs: 1000, nightMs: 1200000, coffeeMs:3000, foodMs:6000, coffeeCost:180, foodCost:250, checkoutMs:15000, additionalCheckoutMs:12000, additionalCancelDelayMs:1500, additionalOpenDelayMs:1500, additionalPC:[8,6,5,5], additionalPaper:[6,8,5,5],
    basePay:8000, speedPay:6000, qualityPay:3000, errorCostPerPercent:100,
    fatigueBands: [
        {min:0, interval:[0,0],duration:[0,0],shade:0, blur:0, mist:0, recovery:0, ghost:0},
        {min:35,interval:[30000,50000],duration:[200,350],shade:.04,blur:.45,mist:.035,recovery:40000,ghost:0},
        {min:55,interval:[18000,30000],duration:[350,600],shade:.12,blur:.85,mist:.06,recovery:30000,ghost:1},
        {min:75,interval:[8000,18000],duration:[600,1000],shade:.25,blur:1.35,mist:.09,recovery:15000,ghost:2},
        {min:90,interval:[3000,8000],duration:[1000,1600],shade:.40,blur:1.9,mist:.12,recovery:6000,ghost:3},
    ],
    fatigueRub:{strokePx:10, strokes:4, maxMs:1500, rangePx:60, clarity:.9, focusInterval:[7000,13000],focusMs:1700},
    // 看守：共通接近値の段階、再出現間隔・滞在時間（ms）
    audit:{correctRelief:1,errorCost:3,warning:15,threshold:30,penalty:5,finalWarning:75,timeStart:4/6},
    wardenMinGapMs:3000, // 通常出現終了後の最低再出現間隔
    wardenBands:[
        {min:0,interval:[70000,100000],stay:[2000,2500]},
        {min:20,interval:[45000,65000],stay:[1500,2000]},
        {min:40,interval:[25000,40000],stay:[1000,1400]},
        {min:60,interval:[12000,20000],stay:[600,900]},
        {min:80,interval:[4000,8000],stay:[250,500]},
    ],
    // 業務
    counts: [14, 14, 8, 12],
    pcCounts: [20, 12, 8, 8],
    darkPaperBrightness: 0.24, outagePaperBrightness: 0.14,
    saveMs: 1200, saveCompleteMs: 700,
    // 視点切り替え・手動テスト
    blinkMs: 100,
    passMs: 650,
    stopMs: 2200,
    peekMs: 1400,
    // 実際の接近・襲撃
    arrivalMs: 3500,
    ambientCaptionMs: 2200,
    encounterPassMs: 1100,
    encounterHoldMs: 2200,
    scarePreMinMs: 750,
    scarePreMaxMs: 1400,
    lightScarePreMinMs: 500, lightScarePreMaxMs: 1050,
    scareHitMs: 150,
    deathBlackMs: 1200,
    deathFadeMs: 1800,
    deathHeadingMs: 400,
    deathDetailsMs: 400,
    sleepCloseMs: 900,
};
const jobs = [['approval', '承認・押印', 37, 70, 23, 35], ['receipt', '領収書仕分け', 25, 94, 22, 29], ['matching', '請求書・納品書照合', 59, 95, 25, 34], ['filing', '資料整理', 77, 76, 24, 34]];
const pcNames = ['売上データ入力', 'メール確認', 'データ照合', '商品登録'];

const initialPCCounts=Object.freeze([...config.pcCounts]), initialPaperCounts=Object.freeze([...config.counts]);

const $ = s => document.getElementById(s);
let view = 'pc', dark = false, labels = false, used = new Set(), remain = [...config.counts], sleep = config.initialSleep, foodUntil = 0, selected = -1, toastTimer, gesture = null;

// under-desk
let phase = 'none', eventType = null, eventTimer = null, blinkTimer = null, lastDesk = 'pc';

// pc
let monitorOn = true, pcZoomed = false, pcRemain = [...config.pcCounts], pcSaved = [...config.pcCounts], saveTimer = null;

// encounters
let powerOut = false, prePower = null;
let encounter = null, encounterTimer = null, defeated = false, riseFrame = null;

function notify(t) {
    $('toast').textContent = t;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { $('toast').textContent = ''; }, 2200);
}
// Ambient sound captions are independent of system notifications and layout.
let ambientCaptionTimer;
function clearAmbientCaption(){clearTimeout(ambientCaptionTimer);$('ambientCaption').textContent='';}
function ambientCaption(t){clearAmbientCaption();if(!$('ambientCaptionSetting').checked)return;$('ambientCaption').textContent=t;ambientCaptionTimer=setTimeout(clearAmbientCaption,config.ambientCaptionMs);}
try{const saved=localStorage.getItem('overtime.ambientCaption');if(saved!==null)$('ambientCaptionSetting').checked=saved==='1';}catch(_){}
$('ambientCaptionSetting').onchange=()=>{clearAmbientCaption();try{localStorage.setItem('overtime.ambientCaption',$('ambientCaptionSetting').checked?'1':'0');}catch(_){}};
function item(key, label, x, y, w, h, fn, id) {
    let b = document.createElement('button');
    b.className = 'item';
    b.style.cssText = `left:${x}%;top:${y}%;width:${w}%;height:${h}%`;
    b.dataset.label = label;
    b.setAttribute('aria-label', label);
    let im = new Image();
    im.src = A[key];
    im.alt = '';
    b.append(im);
    b.onclick = fn;
    b.hidden = used.has(id);
    $('items').append(b);
}
function stats() {
    $('stats').textContent = `${clockText()}${$('sleepGaugeSetting').checked ? `　眠気 ${Math.round(sleep)}%` : ''}　業務 ${totalJobs()-remaining()}/${totalJobs()}　残務 ${remaining()}件`;
    updateCheckout();
}
function render() {
    syncFoodLight();
    // Keep the iframe alive: only the player-facing view is closed.
    $("cameraBlack").hidden = cameraAvailable();
    $("cameraPane").hidden = view !== "camera";
    $("camera").classList.toggle("active", view === "camera");
    $("stage").style.visibility = view === "camera" ? "hidden" : "visible";
    syncPC();
    if (view === "camera") {
        $("underTools").hidden = true;
        $("light").hidden = true;
        $("under").classList.remove("active");
        $("left").classList.remove("active");
        $("right").classList.remove("active");
        stats();
        return;
    }
    $('bg').src = A[underFrame()];
    $('under').classList.toggle('active', isUnder());
    $('underTools').hidden = view !== 'hide';
    $('underAction').hidden = !isUnder() || phase === 'peek';
    $('underAction').textContent = view === 'look' ? '机の下に潜る' : '机から出る';
    $('stage').classList.toggle('scare', !!riseFrame || phase === 'peek' && view === 'hide');
    $('stage').classList.toggle('dark', dark);
    $('stage').classList.toggle('labels', labels);
    $('left').classList.toggle('active', view === 'left');
    $('right').classList.toggle('active', view === 'right');
    $('light').hidden = view === 'pc';
    $('light').textContent = dark ? '点灯' : '消灯';
    $('labels').textContent = labels ? 'ラベル非表示' : 'ラベル表示';
    $('hud').textContent = view === 'pc' ? 'PC業務スペース' : view === 'left' ? '飲食スペース' : view === 'right' ? '書類作業スペース' : view === 'look' ? '足元を見る' : '机の下に隠れている';
    $('items').replaceChildren();
    if (view === 'left') {
        item('coffee', `コーヒー ¥${config.coffeeCost}`, 35, 82, 15, 35, () => inspectFood('coffee'), 'coffee');
        item('onigiri', `おにぎり ¥${config.foodCost}`, 67, 87, 22, 32, () => inspectFood('food'), 'food');
    }
    else if (view === 'right') {
        jobs.forEach(([k, n, x, y, w, h], i) => {
            if (!remain[i])
                return;
            let r = remain[i] / config.counts[i], level = r > 2 / 3 ? 'high' : r > 1 / 3 ? 'medium' : 'low';
            item(k + '_' + level, (window.overseasWorkActive?.()?['海外経費承認','海外領収書仕分け','国際取引書類照合','海外資料整理'][i]:n) + ' ' + remain[i] + '件', x, y, w, h * (level === 'high' ? 1 : level === 'medium' ? .82 : .62), () => openJob(i));
        });
        item('stamp', '印鑑・朱肉', 48, 72, 9, 12, () => openJob(0));
    }
    stats();
}

let eating=null, coffeeUsed=0, foodUsed=0, foodDetail=null;
function inspectFood(k){
    if(!gameActive()||eating||checkoutTimer||defeated||view!=='left')return;
    foodDetail=k;const coffee=k==='coffee';
    $('foodImage').src=A[coffee?'coffee':'onigiri'];
    $('foodName').textContent=coffee?'コーヒー':'おにぎり';
    $('foodDescription').textContent=coffee?'少し眠気が覚める。':'しばらく眠くなりにくい。';
    $('foodPrice').textContent='¥'+(coffee?config.coffeeCost:config.foodCost);
    $('foodConfirm').textContent=coffee?'飲む':'食べる';
    $('foodDetail').hidden=false;syncFoodLight();
}
function syncFoodLight(){$('foodDetail').classList.toggle('food-dark',dark||powerOut);$('eatPanel').classList.toggle('food-dark',dark||powerOut);}
function closeFood(){foodDetail=null;$('foodDetail').hidden=true;}
$('foodClose').onclick=closeFood;
$('foodDetail').onclick=e=>{if(e.target===$('foodDetail'))closeFood();};
$('foodConfirm').onclick=()=>{if(foodDetail)consume(foodDetail);};
function consume(k) {
    if (!gameActive() || eating || checkoutTimer || defeated || view!=='left' || foodDetail!==k) return;
    closeFood();
    if(k==='coffee') coffeeUsed++; else foodUsed++;
    eating={kind:k,start:(typeof shiftClock!=='undefined'?shiftClock.now():performance.now()),duration:k==='coffee'?config.coffeeMs:config.foodMs};
    $('eatPanel').hidden=false; $('eatText').textContent=k==='coffee'?'コーヒーを飲んでいます…':'おにぎりを食べています…';
    $('eatImage').src=A[k==='coffee'?'coffee':'onigiri'];syncFoodLight();
    updateEating((typeof shiftClock!=='undefined'?shiftClock.now():performance.now()));
}
function updateEating(now){if(!eating)return; const p=Math.min(1,(now-eating.start)/eating.duration);$('eatProgress').value=p; if(p<1)return;const k=eating.kind;cancelEating();if(k==='coffee'){sleep=Math.max(0,sleep-config.coffeeEffect);resetSleepEffects(false);}else foodUntil=(typeof shiftClock!=='undefined'?shiftClock.dateNow():Date.now())+config.foodDuration*1000;notify(k==='coffee'?'コーヒーを飲んだ':'食事完了');render();}
function cancelEating(){eating=null;$('eatPanel').hidden=true;closeFood();}

// Visual fatigue only: never changes actual sleep, lighting, or monster safety.
let sleepBlinkAt=0,sleepBlinkEnd=0,sleepBand=-1;
let focusAt=0,focusEnd=0,rubAt=-Infinity,rubClarity=0,rubGesture=null,hintUntil=0,highestSleepBand=0;
const fatigueNow=()=>typeof shiftClock!== 'undefined'?shiftClock.now():performance.now();
function fatigueBand(value){return config.fatigueBands.map(b=>value>=b.min).lastIndexOf(true);}
function randomBetween(range){return range[0]+Math.random()*(range[1]-range[0]);}
function fatigueVisualClarity(b,now){return b.recovery?rubClarity*Math.max(0,1-(now-rubAt)/b.recovery):0;}
function fatigueVisual(b,now){
    const clarity=fatigueVisualClarity(b,now);
    const focus=focusEnd>now?b.ghost:0;
    return {shade:b.shade*(1-clarity*.65),blur:(b.blur+focus*.18)*(1-clarity),mist:b.mist*(1-clarity)*((dark||powerOut)? .25:1),ghost:focus*(1-clarity)};
}
let lastFatigueVisual='';
function setFatigueVisual(v){const key=Object.values(v).map(n=>n.toFixed(2)).join('/');if(key===lastFatigueVisual)return;lastFatigueVisual=key;const o=$('fatigueOverlay');for(const [k,n] of Object.entries(v))o.style.setProperty('--fatigue-'+k,k==='blur'||k==='ghost'?n.toFixed(2)+'px':String(Number(n.toFixed(3))));o.classList.toggle('focus-disturbed',v.ghost>=.4);o.classList.toggle('optical-fatigue',v.blur>=.02||v.mist>=.002);$('fatigueOffset').setAttribute('dx',v.ghost.toFixed(2));$('fatigueOffset').setAttribute('dy',(v.ghost*.35).toFixed(2));}
function cancelFatigueGesture(){rubGesture=null;rubGeneration++;}
let rubGeneration=0;
function resetSleepEffects(full=true){
    sleepBlinkAt=sleepBlinkEnd=focusAt=focusEnd=0;sleepBand=-1;rubAt=-Infinity;rubClarity=0;cancelFatigueGesture();hintUntil=0;
    if(full)highestSleepBand=0;
    $('fatigueOverlay').classList.remove('blinking');setFatigueVisual({shade:0,blur:0,mist:0,ghost:0});
    $('fatigueHint').textContent='';$('fatigueRubArea').textContent='フリックで視点移動';$('fatigueRubArea').classList.remove('rub-ready');$('fatigueRubArea').tabIndex=-1;
}
function fatigueCanRub(){return gameActive()&&!defeated&&!$('app').inert&&!eating&&fatigueBand(sleep)>0;}
function fatigueRub(now,amount=config.fatigueRub.clarity){if(!fatigueCanRub())return false;const b=config.fatigueBands[fatigueBand(sleep)];rubClarity=Math.max(amount,fatigueVisualClarity(b,now));rubAt=now;focusEnd=0;focusAt=now+randomBetween(config.fatigueRub.focusInterval);return true;}
// Local motion window: long transport resets the window, not the held pointer.
function fatigueTrack(x,y,now){return {x,y,start:now,axis:null,extreme:0,dir:1,count:0};}
function fatigueStroke(s,x,y,now){
    const c=config.fatigueRub,dx=x-s.x,dy=y-s.y;
    if(now-s.start>c.maxMs||Math.hypot(dx,dy)>c.rangePx){Object.assign(s,fatigueTrack(x,y,now));return 0;}
    if(!s.axis){const d=Math.hypot(dx,dy);if(d>=c.strokePx){s.axis=[dx/d,dy/d];s.extreme=d;}return 0;}
    const pos=dx*s.axis[0]+dy*s.axis[1];
    if(Math.abs(dx*s.axis[1]-dy*s.axis[0])>c.rangePx*.5){Object.assign(s,fatigueTrack(x,y,now));return 0;}
    if((pos-s.extreme)*s.dir>0)s.extreme=pos;
    else if((pos-s.extreme)*s.dir<=-c.strokePx){s.dir=-s.dir;s.extreme=pos;s.count++;}
    return s.count;
}
function updateSleepEffects(now){
    const o=$('fatigueOverlay'),i=fatigueBand(sleep),b=config.fatigueBands[i];
    if(i!==sleepBand){sleepBand=i;sleepBlinkAt=now+randomBetween(b.interval);focusAt=now+randomBetween(config.fatigueRub.focusInterval);focusEnd=0;
        if(i>highestSleepBand){highestSleepBand=i;$('fatigueHint').textContent=['','少し目が疲れてきた。画面を小さく往復してこすると楽になりそうだ。','画面に焦点が合わない。','まぶたが重い。','このままでは眠ってしまう。'][i];hintUntil=now+3500;}}
    if(hintUntil&&now>=hintUntil){$('fatigueHint').textContent='';hintUntil=0;}
    if(!fatigueCanRub())cancelFatigueGesture();
    const area=$('fatigueRubArea'),label=i>0?'画面をこする：視界回復':'フリックで視点移動';if(area.textContent!==label){area.classList.toggle('rub-ready',i>0);area.textContent=label;area.tabIndex=i>0?0:-1;}
    if(b.ghost&&now>=focusAt){focusEnd=now+config.fatigueRub.focusMs;focusAt=focusEnd+randomBetween(config.fatigueRub.focusInterval);}
    setFatigueVisual(fatigueVisual(b,now));
    if(sleepBlinkEnd&&now>=sleepBlinkEnd){o.classList.remove('blinking');sleepBlinkEnd=0;}
    if(i===0){o.classList.remove('blinking');sleepBlinkEnd=0;return;}
    if(!sleepBlinkEnd&&now>=sleepBlinkAt){const duration=randomBetween(b.duration);o.style.setProperty('--fatigue-duration',duration+'ms');o.classList.remove('blinking');void o.offsetWidth;o.classList.add('blinking');sleepBlinkEnd=now+duration;sleepBlinkAt=sleepBlinkEnd+randomBetween(b.interval);}
}
// Observe pointer events in each same-origin realm without taking capture or
// cancelling pointerup: the existing paper drag owns its entire lifetime.
const fatigueSurface=$('fatigueRubArea');
const fatigueDocuments=new WeakSet();
function installFatigueObserver(doc){
    if(!doc||fatigueDocuments.has(doc))return;fatigueDocuments.add(doc);
    let held=null,suppressClick=false;
    const target=doc.defaultView||doc;
    target.addEventListener('pointerdown',e=>{
        suppressClick=false;held=null;
        if(!e.isPrimary||e.button!==0||!fatigueCanRub())return;
        held={id:e.pointerId,generation:rubGeneration,track:fatigueTrack(e.clientX,e.clientY,fatigueNow()),recognized:false};
    },true);
    target.addEventListener('pointermove',e=>{
        if(!held||held.id!==e.pointerId)return;
        if(held.generation!==rubGeneration||!fatigueCanRub()){held=null;return;}
        const now=fatigueNow(),track=held.track,previous=track.count;
        const n=fatigueStroke(track,e.clientX,e.clientY,now);
        if(n>=2&&n!==previous){
            held.recognized=true;
            fatigueRub(now,config.fatigueRub.clarity*Math.min(1,n/config.fatigueRub.strokes));
            if(n>=config.fatigueRub.strokes)held.track=fatigueTrack(e.clientX,e.clientY,now);
        }
    },true);
    target.addEventListener('pointerup',e=>{
        if(!held||held.id!==e.pointerId)return;
        if(held.recognized){e.fatigueRubbed=true;suppressClick=true;}
        held=null;
    },true);
    const cancel=e=>{if(held?.id===e.pointerId)held=null;};
    target.addEventListener('pointercancel',cancel,true);
    target.addEventListener('lostpointercapture',cancel,true);
    target.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){suppressClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
    doc.defaultView?.addEventListener('blur',()=>{held=null;suppressClick=false;});
}
if(typeof document!=='undefined'){
    installFatigueObserver(document);
    for(const id of ['jobFrame','cameraFrame']){
        const frame=$(id);const connect=()=>{try{installFatigueObserver(frame.contentDocument);}catch(_){}};
        frame.addEventListener('load',connect);connect();
    }
}
// Keyboard alternative for users who cannot perform a repeated pointer gesture.
fatigueSurface.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.repeat||!fatigueCanRub())return;e.preventDefault();const now=fatigueNow();if(!rubGesture||rubGesture.id!=='keyboard'||now-rubGesture.start>config.fatigueRub.maxMs)rubGesture={id:'keyboard',start:now,dir:0,count:0};const d=e.key==='ArrowLeft'?-1:1;if(d!==rubGesture.dir){rubGesture.dir=d;rubGesture.count++;}if(rubGesture.count>=config.fatigueRub.strokes){fatigueRub(now);cancelFatigueGesture();}}});
$('sleepGaugeSetting').onchange=()=>stats();

// UI bridge: iframe isolates mini-game CSS and pointer gestures from desk navigation.
const pcJobIds=['sales','mail','compare','product'];
const paperJobIds=['stamp','receipt','invoice','folder'];
let jobReady=false, jobMode=null, jobKey=null, savedJobs=null, pcTab='sales';
let pcCorrect=[0,0,0,0], paperCorrect=[0,0,0,0], savedCorrect=[0,0,0,0];
function jobApi(){return jobReady ? $('jobFrame').contentWindow.jobAPI : null;}
function resetJobs(){config.pcCounts=[...initialPCCounts];config.counts=[...initialPaperCounts];jobMode=null;jobKey=null;pcTab='sales';savedJobs=null;pcCorrect=config.pcCounts.map(()=>0);savedCorrect=[...pcCorrect];paperCorrect=config.counts.map(()=>0);const api=jobApi();if(api){api.configure(config.pcCounts,config.counts);savedJobs=api.snapshot();api.setSaving(false);}}
function syncJobPane(){const mode=!defeated&&!powerOut&&view==='pc'&&pcZoomed&&monitorOn?'PC':!defeated&&view==='right'&&selected>=0?'書類':null;const key=mode==='書類'?paperJobIds[selected]:null;const api=jobApi();$('jobPane').hidden=!mode;$('jobPane').dataset.mode=mode||'';$('jobPane').classList.toggle('paper-dark',mode==='書類'&&dark);$('jobPane').style.setProperty('--paper-brightness',powerOut?config.outagePaperBrightness:config.darkPaperBrightness);$('pcBack').hidden=mode!=='PC';$('inboxButton').hidden=mode!=='PC';if(mode!=='PC')window.closeInbox?.();$('close').hidden=mode!=='書類';$('pcSave').hidden=mode!=='PC';$('pcStatus').hidden=mode!=='PC';$('jobtitle').textContent=mode==='PC'?'社内業務管理システム':mode==='書類'?(window.overseasWorkActive?.()?['海外経費承認','海外領収書仕分け','国際取引書類照合','海外資料整理'][selected]:jobs[selected][1]):'';if(mode!==jobMode||key!==jobKey){if(api){if(mode)api.show(mode,key||(mode==='PC'?pcTab:null));else api.suspend();}jobMode=mode;jobKey=key;}if(mode==='PC')$('jobPane').style.setProperty('--popup-top',$('jobPane').querySelector('.job-toolbar').offsetHeight+'px');if(api)api.setSound($('jobSound').checked);}
window.jobCanCommit=mode=>gameActive()&&!window.wardenIsActive?.()&&jobReady&&!defeated&&!checkoutTimer&&(mode==='PC'?!powerOut&&view==='pc'&&pcZoomed&&monitorOn&&!saveTimer&&!window.popupIsBlocked?.()&&!window.inboxIsOpen?.():mode==='書類'&&view==='right'&&selected>=0);
window.jobTabChanged=id=>{if(pcJobIds.includes(id))pcTab=id;};
window.jobCommitted=(id,done,correct)=>{const i=pcJobIds.indexOf(id),j=paperJobIds.indexOf(id);if(i>=0&&window.jobCanCommit('PC')){if(done===config.pcCounts[i]-pcRemain[i]+1)window.recordAudit?.(correct>pcCorrect[i]);pcTab=id;pcRemain[i]=config.pcCounts[i]-done;pcCorrect[i]=correct;drawPC();syncPC();}else if(j===selected&&j>=0&&window.jobCanCommit('書類')){if(done===config.counts[j]-remain[j]+1)window.recordAudit?.(correct>paperCorrect[j]);remain[j]=config.counts[j]-done;paperCorrect[j]=correct;render();}stats();window.jobProgress?.();};
$('jobFrame').addEventListener('load',()=>{jobReady=!!$('jobFrame').contentWindow.jobAPI;if(!jobReady)return;resetJobs();syncJobPane();});
$('jobSound').onchange=()=>jobApi()?.setSound($('jobSound').checked);
function rollbackJobs(){jobApi()?.restore(savedJobs);pcCorrect=[...savedCorrect];jobMode=null;jobKey=null;jobApi()?.setSaving(false);}

window.addEventListener('DOMContentLoaded',()=>{$('jobFrame').src='jobs/index.html'+(new URLSearchParams(location.search).get('rare')==='1'?'?rare=1':'');});

function openJob(i) {
    if (!gameActive() || eating || defeated) {return;}
    if (!remain[i]) {notify('この業務は完了済み');return;}
    if (!jobReady) {notify('業務システムを読み込み中');return;}
    selected=i; syncJobPane();
}
function closeJob(){selected=-1;syncJobPane();}

function cameraAvailable() {
    return monitorOn && !powerOut;
}
window.cameraIsWatching = () => gameActive() && view === "camera" && cameraAvailable() && !defeated;
function cameraUnavailableNotice() {
    notify(powerOut ? "停電中：監視カメラを使用できません" : "モニター消灯中：電源を入れてください");
}
function change(v) {
    if (defeated || !gameActive() || eating) return;
    if(checkoutTimer)cancelCheckout();
    closeFood();
    closeJob();
    closePC();
    if (v === view)
        return;
    if (!isUnder() && view !== 'camera')
        lastDesk = view;
    if (!encounter)
        cancelEvent();
    blink(() => {
        if (!gameActive() || defeated) return;
        view = v;
        render();
    });
}
$('pc').onclick = () => change('pc');
$('left').onclick = () => change('left');
$('right').onclick = () => change('right');
$('close').onclick = closeJob;
function setLight(on) {
    if (!gameActive() || eating || defeated || phase === 'peek' || powerOut)
        return;
    dark = !on;
    if (!encounter && eventType === 'light' && phase === 'stop' && safeFrom('light')) {
        cancelEvent();
        eventType = 'light';
        phase = 'pass';
        eventTimer = setTimeout(() => transitionPhase('none'), config.passMs);
    }
    render();
}
$('light').onclick = () => setLight(dark);
$('labels').onclick = () => {
    labels = !labels;
    render();
};
$('reset').onclick = () => {
    try {
        $('cameraFrame').contentWindow.resetCamera();
    }
    catch (e) {
    }
    ;
    cancelEating();
    resetSleepEffects();window.wardenReset?.();window.popupResetNight?.();
    clearEncounter();
    cancelEvent();
    used.clear();
    remain = [...config.counts];
    sleep = config.initialSleep;
    foodUntil = 0;
    dark = false;
    powerOut = false; prePower = null; view = 'pc'; lastDesk = 'pc';
    resetJobs();
    remain=[...config.counts];
    window.resetInbox?.();window.resetAudit?.();
    resetPC();
    closeJob();
    render();
};
function flickView(dx,dy) {
    if (!gameActive() || defeated || eating) return false;
    if (Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.4) {
        change(dx<0?(view==='left'?'pc':'right'):(view==='right'?'pc':'left')); return true;
    }
    if (Math.abs(dy)>45 && Math.abs(dy)>Math.abs(dx)*1.2) {
        change(dy<0?(isUnder()?'hide':'look'):(isUnder()?(view==='hide'?'look':lastDesk):'camera')); return true;
    }
    return false;
}
window.jobFlick=(dx,dy)=>((view==='pc'&&pcZoomed)||(view==='right'&&jobMode==='書類'))&&flickView(dx,dy);
let suppressStageClick=false;
$('stage').addEventListener('click',e=>{if(suppressStageClick){suppressStageClick=false;e.preventDefault();e.stopImmediatePropagation();}},true);
$('stage').addEventListener('pointerdown', e=>{
    if(e.target.closest('#pcZoom,#remoteUI'))return;
    suppressStageClick=false;
    gesture=[e.clientX,e.clientY];
});
$('stage').addEventListener('pointerup',e=>{
    if(!gesture)return;
    const [x,y]=gesture;gesture=null;if(!e.fatigueRubbed&&flickView(e.clientX-x,e.clientY-y))suppressStageClick=true;
});
$('stage').addEventListener('pointercancel',()=>{gesture=null;});
// PC業務ツールバーでも同じフリック判定を使う。
let toolbarFlick=null, toolbarSuppress=false;
const toolbar=$('jobPane').querySelector('.job-toolbar');
toolbar.addEventListener('pointerdown',e=>{toolbarSuppress=false;toolbarFlick=jobMode&&e.isPrimary&&e.button===0?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;},true);
toolbar.addEventListener('pointerup',e=>{const s=toolbarFlick;toolbarFlick=null;if(!e.fatigueRubbed&&s&&s.id===e.pointerId&&window.jobFlick(e.clientX-s.x,e.clientY-s.y)){toolbarSuppress=true;e.preventDefault();}},true);
toolbar.addEventListener('pointercancel',()=>{toolbarFlick=null;},true);
toolbar.addEventListener('click',e=>{if(toolbarSuppress){toolbarSuppress=false;e.preventDefault();e.stopImmediatePropagation();}},true);

function isUnder() {
    return view === 'look' || view === 'hide';
}
function underFrame() {
    if (riseFrame)
        return riseFrame;
    let suffix = dark ? 'dark' : 'normal';
    if (view !== 'hide' || phase === 'none')
        return view + '_' + suffix;
    let key = eventType + '_' + phase + '_' + suffix;
    return A[key] ? key : 'hide_' + suffix;
}
function blink(fn) {
    clearTimeout(blinkTimer);
    $('blink').classList.add('closed');
    blinkTimer = setTimeout(() => {
        fn();
        $('blink').classList.remove('closed');
    }, config.blinkMs);
}
function cancelEvent() {
    clearTimeout(eventTimer);
    eventTimer = null;
    phase = 'none';
    eventType = null;
}
function transitionPhase(next) {
    blink(() => {
        phase = next;
        render();
    });
    if (next === 'none')
        eventType = null;
}
function startEvent() {
    if (encounter || view !== 'hide')
        return;
    cancelEvent();
    eventType = $('eventKind').value;
    let type = eventType;
    if (type === 'patrol') {
        transitionPhase('pass');
        eventTimer = setTimeout(() => {
            transitionPhase('stop');
            eventTimer = setTimeout(() => transitionPhase('none'), config.stopMs);
        }, config.passMs);
    }
    else if (dark && !monitorOn) {
        transitionPhase('pass');
        eventTimer = setTimeout(() => transitionPhase('none'), config.passMs);
    }
    else {
        transitionPhase('stop');
        eventTimer = setTimeout(() => {
            if (dark && !monitorOn) {
                cancelEvent();
                render();
                return;
            }
            transitionPhase('peek');
            eventTimer = setTimeout(() => {
                cancelEvent();
                blink(render);
                notify('襲撃演出終了（試作）');
            }, config.peekMs);
        }, config.stopMs);
    }
}
$('under').onclick = () => {
    if (!isUnder())
        lastDesk = view;
    change('look');
};
$('underAction').onclick = () => change(view === 'look' ? 'hide' : 'look');
$('testEvent').onclick = startEvent;
$('clearEvent').onclick = () => {
    clearEncounter();
    cancelEvent();
    blink(render);
};

// Completion feedback is visual only; the original save duration is unchanged.
let saveCompletedUntil=0;
const saveNow=()=>typeof shiftClock!=='undefined'?shiftClock.now():performance.now();
window.clearSaveFeedback=()=>{saveCompletedUntil=0;window.saveTick();};
window.saveTick=()=>{
    const pane=$('savePane');
    const complete=!saveTimer&&saveCompletedUntil>saveNow();
    pane.hidden=!saveTimer&&!complete;
    $('saveHeading').textContent=complete?'保存完了':'保存中…';
    $('saveMessage').textContent=complete?'業務データを保存しました。':'業務データを保存しています。';
    $('saveSymbol').textContent=complete?'✓':'…';
    pane.classList.toggle('save-complete',complete);
};
function dirtyPC() {
    return pcRemain.some((n, i) => n !== pcSaved[i]);
}
function syncPC() {
    const isPC = view === 'pc';
    $('pc').classList.toggle('active', isPC);
    $('pcLayer').hidden = !isPC || !!riseFrame;
    $('screenTap').hidden = !monitorOn;
    $('monitorKey').classList.toggle('off', !monitorOn);
    syncJobPane();
    $('screenStatus').textContent = (dirtyPC() ? '未保存の変更あり' : '保存済み') + ' / 残務 ' + pcRemain.reduce((a, b) => a + b, 0) + '件';
    $('remoteState').textContent = '部屋の照明：' + (dark ? 'OFF' : 'ON');
    $('remoteOn').disabled = !dark;
    $('remoteOff').disabled = dark;
}
function drawPC() {
    const unsaved=pcSaved.reduce((n,v,i)=>n+Math.max(0,v-pcRemain[i]),0);
    $('pcStatus').textContent = saveTimer ? '処理中…' : dirtyPC() ? '未保存 '+unsaved+'件' : '保存済み';
    window.saveTick();
    $('pcSave').disabled = !!saveTimer || !dirtyPC() || !jobReady || !!window.popupIsBlocked?.();
}
function closePC() {
    window.clearSaveFeedback();
    if(typeof checkoutTimer!=="undefined"&&checkoutTimer)cancelCheckout();
    window.closeInbox?.();
    pcZoomed = false;
    $('remoteUI').hidden = true;
    syncPC();
}
function resetPC() {
    clearTimeout(saveTimer);
    saveTimer = null;
    monitorOn = true;
    pcRemain = [...config.pcCounts];
    pcSaved = [...config.pcCounts];
    closePC();
    drawPC();
}
function switchMonitor(on) {
    if (!gameActive() || eating || defeated) return;
    if (powerOut) {
        notify('停電中');
        return;
    }
    if(!on&&checkoutTimer)cancelCheckout();
    monitorOn = on;
    if (!on)
        pcZoomed = false;
    if (!encounter && eventType === 'light' && phase === 'stop' && safeFrom('light')) {
        cancelEvent();
        eventType = 'light';
        phase = 'pass';
        eventTimer = setTimeout(() => transitionPhase('none'), config.passMs);
    }
    syncPC();
    drawPC();
    if (!on && view === 'camera') render();
    notify(on ? 'モニター点灯' : 'モニター消灯（作業データ維持）');
}
$('powerImg').src = A.monitor_button;
$('remoteImg').src = A.remote;
$('screenTap').onclick = () => {
    if (!gameActive() || !jobReady || !monitorOn || powerOut || defeated || eating) return;
    pcZoomed = true;
    syncPC();
    drawPC();
};
$('pcBack').onclick = () => {
    closePC();
};
$('monitorKey').onclick = () => switchMonitor(!monitorOn);
$('pcSave').onclick = () => {
    if (!window.jobCanCommit('PC') || !dirtyPC()) return;
    const snapshot = [...pcRemain];
    const jobSnapshot = jobApi().snapshot();
    const correctSnapshot = [...pcCorrect];
    const countsAtSave = [...config.pcCounts];
    jobApi().setSaving(true);
    saveCompletedUntil=0;
    saveTimer = setTimeout(() => {
        pcSaved = snapshot.map((n,i)=>n+config.pcCounts[i]-countsAtSave[i]);
        for(const [i,id] of pcJobIds.entries())jobSnapshot[id].count=config.pcCounts[i];
        savedJobs = jobSnapshot;
        savedCorrect = correctSnapshot;
        jobApi()?.setSaving(false);
        saveTimer = null;
        saveCompletedUntil=view==='pc'&&pcZoomed&&monitorOn&&!powerOut?saveNow()+config.saveCompleteMs:0;
        syncPC();
        drawPC();

    }, config.saveMs);
    drawPC();
};
function openRemote() {
    $('remoteUI').hidden = false;
    syncPC();
}
$('remoteKey').onclick = openRemote;
$('remoteClose').onclick = () => {
    $('remoteUI').hidden = true;
};
$('remoteOn').onclick = () => {
    setLight(true);
    $('remoteUI').hidden = true;
};
$('remoteOff').onclick = () => {
    setLight(false);
    $('remoteUI').hidden = true;
};

// Shared encounter state: independent of the currently visible screen.
const risePreload = Object.keys(A).filter(k => k.startsWith('light_rise_') || k.startsWith('light_peek_') || k.startsWith('patrol_attack_')).map(k => {
    const img = new Image();
    img.src = A[k];
    return img;
});
const safeFrom = t => t === 'patrol' ? view === 'hide' : dark && !monitorOn;
function encounterPhase(p) {
    phase = p;
    if (view === 'hide')
        blink(render);
    else
        render();
}
function clearEncounter() {
    clearTimeout(encounterTimer);
    encounterTimer = null;
    encounter = null;
    defeated = false;
    riseFrame = null;
    clearTimeout(blinkTimer);
    $('blink').classList.remove('closed');
    phase = 'none';
    eventType = null;
    $('failure').hidden = true;
}
window.encounterBusy = () => !!encounter || defeated;
window.cancelCameraEncounter = () => {
    if (defeated)
        return;
    if (encounter) {
        clearEncounter();
        render();
    }
};
window.cameraArrival = function (type, side) {
    if (encounter || defeated || !gameActive())
        return;
    cancelEvent();
    encountersSeen++;
    encounter = { type, side, stage: 'approach' };
    eventType = type;
    ambientCaption((side === -1 ? '左' : '右') + 'の入口から足音が聞こえる……');
    encounterTimer = setTimeout(resolveArrival, config.arrivalMs);
    return true;
};
function resolveArrival() {
    if (!encounter)
        return;
    const t = encounter.type;
    encounter.stage = 'present';
    if (t === 'patrol' && !safeFrom(t)) {
        loseEncounter(t);
        return;
    }
    if (t === 'light' && !safeFrom(t)) {
        encounterPhase('stop');
        encounterTimer = setTimeout(() => {
            if (safeFrom(t))
                beginPass();
            else
                loseEncounter(t);
        }, config.encounterHoldMs);
        return;
    }
    beginPass();
}
function beginPass() {
    if (!encounter)
        return;
    encounter.stage = 'pass';
    encounterPhase('pass');
    encounterTimer = setTimeout(() => {
        if (!encounter)
            return;
        if (!safeFrom(encounter.type)) {
            loseEncounter(encounter.type);
            return;
        }
        if (encounter.type === 'patrol') {
            encounter.stage = 'hold';
            encounterPhase('stop');
            encounterTimer = setTimeout(endPass, config.encounterHoldMs);
        }
        else
            endPass();
    }, config.encounterPassMs);
}
function endPass() {
    if (!encounter)
        return;
    if (!safeFrom(encounter.type)) {
        loseEncounter(encounter.type);
        return;
    }
    encountersAvoided++;
    clearEncounter();
    if (view === 'hide')
        blink(render);
    else
        render();
    ambientCaption('足音が遠ざかっていく……');
}
function loseEncounter(t) {
    if (defeated)
        return;
    clearTimeout(encounterTimer);
    defeated = true;
    freezeNight();
    encounter.stage = 'failed';
    try {
        $('cameraFrame').contentWindow.pausePatrol();
    }
    catch (_) {
    }
    closePC();
    closeJob();
    clearTimeout(blinkTimer);
    $('blink').classList.remove('closed');
    const suffix = dark ? 'dark' : 'normal';
    // 専用の全画面レイヤーで、どの視点から死亡しても同じタイミングを保証。
    // 机下の光型には既存の覗き込み画像を構えとして使う。
    const pre = t === 'patrol' ? 'patrol_attack_pre_' + suffix
        : view === 'hide' ? 'light_peek_' + suffix : 'light_rise_pre_' + suffix;
    const hit = (t === 'patrol' ? 'patrol_attack_hit_' : 'light_rise_hit_') + suffix;
    playDeathScare(t, A[pre], A[hit]);
}
setInterval(() => {
    if (!encounter || defeated)
        return;
    if ((encounter.stage === 'pass' || encounter.stage === 'hold') && !safeFrom(encounter.type))
        loseEncounter(encounter.type);
    else if (encounter.stage === 'present' && encounter.type === 'light' && safeFrom('light')) {
        clearTimeout(encounterTimer);
        beginPass();
    }
}, 100);

$('retry').onclick = () => $('reset').click();
window.cameraPower = function (out) {
    if (out === powerOut)
        return;
    powerOut = out;
    if (out) {
        window.popupPowerOut?.();
        outages++; lostWork += pcSaved.reduce((s,n,i)=>s+Math.max(0,n-pcRemain[i]),0);
        cancelCheckout();
        prePower = { dark, monitorOn };
        clearTimeout(saveTimer);
        saveTimer = null;
        pcRemain = [...pcSaved];
        rollbackJobs();
        dark = true;
        monitorOn = false;
        closePC();
        if(view !== 'right') closeJob();
        drawPC();
        notify('停電：未保存のPC作業を消失');
    }
    else if (prePower) {
        dark = prePower.dark;
        monitorOn = prePower.monitorOn;
        prePower = null;
        notify('電力復旧');
    }
    render();
};
$('camera').onclick = () => change('camera');
$('cameraBack').onclick = () => change('pc');
$('cameraFrame').addEventListener('load', () => {
    const d = $('cameraFrame').contentDocument;
    if (!d)
        return;
    const screen = d.querySelector('.screen');
    if (!screen)
        return;
    let start = null;
    const finish = (x, y) => {
        if (window.shiftIsPaused?.() || !start)
            return;
        const dx = x - start.x, dy = y - start.y;
        start = null;
        if (view === 'camera' && dy <= -35 && -dy > Math.abs(dx) * 1.2)
            change('pc');
    };
    const eligible = e => !e.target.closest('button,select,.map');
    if ('PointerEvent' in d.defaultView) {
        screen.addEventListener('pointerdown', e => {
            start = null;
            if (!e.isPrimary || !eligible(e))
                return;
            start = { x: e.clientX, y: e.clientY, id: e.pointerId };
            try {
                screen.setPointerCapture(e.pointerId);
            }
            catch (_) {
            }
        });
        screen.addEventListener('pointerup', e => {
            if (e.fatigueRubbed) start=null;
            else if (start && start.id === e.pointerId)
                finish(e.clientX, e.clientY);
        });
        screen.addEventListener('pointercancel', () => {
            start = null;
        });
        screen.addEventListener('lostpointercapture', () => {
            start = null;
        });
    }
    else {
        screen.addEventListener('touchstart', e => {
            start = null;
            if (e.touches.length !== 1 || !eligible(e))
                return;
            const t = e.touches[0];
            start = { x: t.clientX, y: t.clientY };
        }, { passive: true });
        screen.addEventListener('touchend', e => {
            const t = e.changedTouches[0];
            if (t)
                finish(t.clientX, t.clientY);
        });
        screen.addEventListener('touchcancel', () => {
            start = null;
        });
    }
});
$('cameraFrame').src = 'camera/index.html';

// Brief dimming only, without changing the actual power or lighting state.
window.cameraFlicker=on=>{const stage=$('stage');stage.classList.toggle('breaker-flicker',!!on&&!dark&&!powerOut);};

// Game lifecycle: real elapsed time, independent of camera and job views.
let nightState='title', elapsed=0, lastTick=0, checkoutTimer=null, outages=0,lostWork=0,encountersSeen=0,encountersAvoided=0;
const gameActive=()=>nightState==='playing'&&!window.shiftIsPaused?.();
const remaining=()=>[...remain,...pcRemain].reduce((a,b)=>a+b,0);
const totalJobs=()=>[...config.counts,...config.pcCounts].reduce((a,b)=>a+b,0);
// Monotonic progress against the full workload, including not-yet-received work.
let peakWork=0;
const fullWork=()=>[...initialPCCounts,...initialPaperCounts,...config.additionalPC,...config.additionalPaper].reduce((a,b)=>a+b,0);
window.jobProgress=()=>{peakWork=Math.max(peakWork,totalJobs()-remaining());return Math.min(1,peakWork/fullWork());};
function sleepGain(dt,dim,food){return dt/1000*config.sleepPerSecond*(dim?config.darkSleepMultiplier:1)*(food?config.foodEffect:1);}
function clockText(){const m=Math.min(360,Math.floor(elapsed/config.nightMs*360));return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');}
function cancelCheckout(){clearTimeout(checkoutTimer);checkoutTimer=null;window.hideCheckout?.();window.checkoutInterrupted?.();jobApi()?.setSaving(false);updateCheckout();}
function updateCheckout(){const b=$('checkout');b.hidden=remaining()!==0||!gameActive()||(typeof jobMode!=='undefined'&&jobMode!=='PC');b.disabled=!!checkoutTimer||!!saveTimer||dirtyPC()||!monitorOn||powerOut||window.popupIsBlocked?.();b.textContent=checkoutTimer?'送信中…':dirtyPC()?'保存後に退勤申請':'退勤申請';}
function freezeNight(){clearAmbientCaption();window.cameraFlicker?.(false);nightState='ending';window.pauseShiftEnded?.();window.popupResetNight?.();resetSleepEffects();window.wardenReset?.();cancelEating();cancelCheckout();clearTimeout(saveTimer);saveTimer=null;clearTimeout(blinkTimer);clearTimeout(eventTimer);try{$('cameraFrame').contentWindow.pausePatrol();}catch(_){};closePC();closeJob();$('app').inert=true;}
let deathTimers=[];
function deathAfter(ms,fn){deathTimers.push(setTimeout(fn,ms));}
function resetDeathPresentation(){deathTimers.forEach(clearTimeout);deathTimers=[];const o=$('deathOverlay');o.hidden=true;o.className='';$('deathImage').removeAttribute('src');$('resultScreen').classList.remove('deathReveal');$('rejoin').disabled=$('returnTitle').disabled=false;}
function deathBlack(reason){const o=$('deathOverlay');o.className='black';deathAfter(config.deathBlackMs,()=>showResult(reason));}
function playDeathScare(reason,pre,hit){const o=$('deathOverlay'),img=$('deathImage');o.className='pre';img.src=pre;o.hidden=false;const min=reason==='light'?config.lightScarePreMinMs:config.scarePreMinMs,max=reason==='light'?config.lightScarePreMaxMs:config.scarePreMaxMs;const delay=min+Math.random()*(max-min);deathAfter(delay,()=>{img.src=hit;o.className='hit';deathAfter(config.scareHitMs,()=>deathBlack(reason));});}
function endNight(reason){if(!gameActive())return;defeated=true;clearTimeout(encounterTimer);freezeNight();if(reason==='sleep'){const o=$('deathOverlay');o.style.setProperty('--sleep-close',config.sleepCloseMs+'ms');o.className='sleepClose';o.hidden=false;deathAfter(config.sleepCloseMs,()=>deathBlack(reason));}else if((reason==='timeout'||reason==='audit')&&window.wardenDeath){window.wardenDeath(reason);}else showResult(reason);}
function revealResult(reason){const screen=$('resultScreen');$('deathOverlay').hidden=true;const death=reason!=='clear';screen.classList.toggle('deathReveal',death);if(!death)return;screen.style.setProperty('--death-fade',config.deathFadeMs+'ms');screen.style.setProperty('--death-heading',config.deathHeadingMs+'ms');screen.style.setProperty('--death-details',config.deathDetailsMs+'ms');$('rejoin').disabled=$('returnTitle').disabled=true;deathAfter(config.deathFadeMs+config.deathHeadingMs+config.deathDetailsMs,()=>{$('rejoin').disabled=$('returnTitle').disabled=false;});}
function showResult(reason){window.menuResult?.(reason);nightState='result';$('resultScreen').hidden=false;$('titleScreen').hidden=true;const success=reason==='clear';const done=totalJobs()-remaining(),correct=[...pcCorrect,...paperCorrect].reduce((a,b)=>a+b,0),accuracy=done?100*correct/done:0;const speed=Math.round(config.speedPay*(1-elapsed/config.nightMs)),quality=Math.round(config.qualityPay*accuracy/100),mistakes=Math.round((100-accuracy)*config.errorCostPerPercent),drink=coffeeUsed*config.coffeeCost,meal=foodUsed*config.foodCost,pay=Math.max(0,config.basePay+speed+quality-mistakes-drink-meal);const yen=n=>'¥'+n.toLocaleString('ja-JP');const row=(a,b)=>`<div class="record"><span>${a}</span><b>${b}</b></div>`;const details=row('勤務終了',clockText())+row('業務処理',`${done} / ${totalJobs()}件`)+row('正確率',accuracy.toFixed(1)+'%')+row('停電 / 消失業務',`${outages}回 / ${lostWork}件`)+row('怪異遭遇 / 回避',`${encountersSeen} / ${encountersAvoided}回`);$('resultBody').innerHTML=success?`<article class="payslip"><small>人事労務管理部　社員番号 000184</small><h2>時間外勤務給与明細</h2><div class="stampMark">退勤許可</div><h3>支給</h3>${row('業務完了報酬',yen(config.basePay))}${row('早期退勤手当',yen(speed))}${row('業務精度手当',yen(quality))}<h3>控除</h3>${row('誤処理控除','−'+yen(mistakes))}${row('社内飲料費 '+coffeeUsed+'点','−'+yen(drink))}${row('社内食事費 '+foodUsed+'点','−'+yen(meal))}<h3>差引支給額</h3><div class="payTotal">${yen(pay)} <small>評価 ${pay>=14000?'S':pay>=12000?'A':pay>=10000?'B':pay>=8000?'C':'D'}</small></div>${details}<p>本日もお疲れ様でした。明日も通常どおり出勤してください。</p></article>`:`<article class="deathReport"><div class="employeeCard"><header>社員証　 EMPLOYEE ID</header><div class="idContent"><div class="photo"><svg viewBox="0 0 100 120" aria-label="顔写真は塗りつぶされています"><rect width="100" height="120" fill="#737d76"/>${'<g stroke="#211e1c" stroke-linecap="round" fill="none"><path d="M5 5L30 41L64 79L95 115M96 5L71 38L33 80L4 115" stroke-width="17"/><path d="M4 17L93 104M13 2L98 91M91 16L2 103M99 26L12 116M20 33L82 81L16 79L85 29L31 96L78 101L8 52L91 65" stroke-width="10"/></g>'}</svg></div><div>社員番号<br><strong>000184</strong><hr>所属　業務管理部<hr>勤務資格　${'無効'}<div class="stampMark">${'登録抹消'}</div></div></div></div><h2>${reason==='timeout'?'規定勤務時間超過':reason==='audit'?'業務監査による処分':'勤務継続不能'}</h2>${row('処理区分',({patrol:'所在確認不能',light:'勤務継続不能',sleep:'勤務中の意識消失',timeout:'退勤記録なし',audit:'勤務資格取消'})[reason]||reason)}${details}<p>${reason==='timeout'?'規定の勤務時間を超過しました。欠員が発生しました。':'欠員が発生しました。後任社員の手配を開始します。'}</p></article>`;revealResult(reason);}
function startNight(){
    if(nightState==='intro'||gameActive())return;
    clearAmbientCaption();if(!jobReady||!$('cameraFrame').contentWindow.startNight){$('startStatus').textContent='業務システムを読み込み中です。';return;}
    resetDeathPresentation();window.wardenReset?.();$('app').inert=true;
    const mode=$('breakerMode').value,overlay=$('startOverlay');
    nightState='intro';overlay.hidden=false;overlay.className='';
    overlay.style.setProperty('--intro-fade',config.introFadeMs+'ms');
    deathAfter(config.introDarkMs,()=>{
        window.menuStop?.();$('resultScreen').hidden=true;$('titleScreen').hidden=true;$('reset').click();
        elapsed=0;peakWork=0;outages=lostWork=encountersSeen=encountersAvoided=coffeeUsed=foodUsed=0;cancelEating();render();overlay.className='clock';
    });
    deathAfter(config.introDarkMs+config.introClockMs,()=>{overlay.className='fade';});
    deathAfter(config.introDarkMs+config.introClockMs+config.introFadeMs,()=>{
        overlay.hidden=true;overlay.className='';nightState='playing';lastTick=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());$('app').inert=false;$('cameraFrame').contentWindow.startNight(mode);render();window.pauseShiftStarted?.();
    });
}
$('startNight').onclick=startNight;$('rejoin').onclick=startNight;$('returnTitle').onclick=()=>{resetDeathPresentation();$('resultScreen').hidden=true;$('titleScreen').hidden=false;nightState='title';window.menuEnter?.();};
$('checkout').onclick=()=>{if(!gameActive()||remaining()||dirtyPC()||saveTimer||powerOut||!monitorOn||checkoutTimer||window.popupIsBlocked?.())return;jobApi()?.setSaving(true);window.beginCheckout?.();checkoutTimer=setTimeout(()=>{if(window.checkAdditional?.())return;checkoutTimer=null;if(gameActive()&&!remaining()&&!dirtyPC()&&!powerOut&&monitorOn&&view==='pc'&&pcZoomed){const effective=elapsed+Math.max(0,(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())-lastTick);const reason=window.wardenDeathReason?.(effective)||(effective>=config.nightMs?'timeout':null);if(reason){elapsed=Math.min(config.nightMs,effective);endNight(reason);return;}freezeNight();if(window.clearPresentation)window.clearPresentation();else showResult('clear');}else cancelCheckout();},config.checkoutMs);updateCheckout();};
setInterval(()=>{if(!gameActive())return;const now=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now()),dt=Math.max(0,now-lastTick);lastTick=now;elapsed=Math.min(config.nightMs,elapsed+dt);sleep=Math.min(100,sleep+sleepGain(dt,dark||powerOut,(typeof shiftClock!=='undefined'?shiftClock.dateNow():Date.now())<foodUntil));const reason=window.wardenDeathReason?.()||(elapsed>=config.nightMs?'timeout':null);if(reason){endNight(reason);return;}if(sleep>=100){endNight('sleep');return;}window.wardenTick?.();window.inboxTick?.();window.checkoutTick?.();window.saveTick?.();window.popupUpdate?.(dt);updateEating(now);updateSleepEffects(now);stats();},100);
$('cameraBlack').addEventListener('pointerdown',e=>gesture=[e.clientX,e.clientY]);$('cameraBlack').addEventListener('pointerup',e=>{if(!e.fatigueRubbed&&gesture&&gesture[1]-e.clientY>35)change('pc');gesture=null;});

// Quality violations survive PC rollback. Only a new shift resets the record.
let violationValue=0,wardenPenalty=0,auditNotices=new Set();
function resetAudit(){violationValue=0;wardenPenalty=0;auditNotices.clear();}
window.resetAudit=resetAudit;
function auditMail(key,subject,body){if(auditNotices.has(key))return;auditNotices.add(key);mailReceive('業務監査部',subject,body);}
function recordAudit(correct){
    const a=config.audit;
    violationValue=Math.max(0,violationValue+(correct?-a.correctRelief:a.errorCost));
    if(correct)return;
    if(violationValue>=a.warning)auditMail('warning','業務品質に関する注意喚起','お疲れ様です。\n\n現在処理されている業務について、通常よりも多くの誤処理が確認されています。\n\n業務の早期完了よりも、正確な処理を優先してください。\n\n引き続き業務品質に問題が確認された場合、所定の監査を実施いたします。\n\nご理解とご協力をお願いいたします。');
    if(violationValue>=a.threshold){
        const alreadyDispatched=auditNotices.has('audit');
        auditMail('audit','監査担当者の派遣について','業務品質の改善が確認できませんでした。\n\nこれに伴い、監査担当者を派遣いたします。\n\n担当者が到着するまで、現在の業務を継続してください。\n\nなお、監査を拒否することはできません。');
        if(!alreadyDispatched)return;
        wardenPenalty=Math.min(100,wardenPenalty+a.penalty);
        if(wardenPenalty>=a.finalWarning)auditMail('final','勤務資格に関する最終通知','監査は最終段階に移行しました。\n\nこれ以上の業務違反は認められません。\n\n正確に業務を継続してください。\n\n担当者は既に到着しております。');
    }
}
window.recordAudit=recordAudit;
function wardenTimeValue(ms){const start=config.nightMs*config.audit.timeStart;return ms<start?0:Math.min(100,Math.max(1,(ms-start)/(config.nightMs-start)*100));}
window.wardenValue=(ms=elapsed)=>Math.min(100,wardenTimeValue(ms)+wardenPenalty);
window.wardenDeathReason=(ms=elapsed)=>window.wardenValue(ms)>=100?(ms>=config.nightMs?'timeout':'audit'):null;

// Deadline apparition. Separate from fatigue and the three CCTV agents.
let wardenActive=false,wardenNext=Infinity,wardenBand=-1,wardenTimers=[],wardenOwnsInput=false;
let wardenVisitEnded=false,wardenCooldownUntil=0;
const wardenRange=range=>range[0]+Math.random()*(range[1]-range[0]);
function wardenAfter(ms,fn){wardenTimers.push(setTimeout(fn,ms));}
function wardenClearTimers(){wardenTimers.forEach(clearTimeout);wardenTimers=[];}
function wardenRelease(){wardenClearTimers();wardenActive=false;$('wardenOverlay').hidden=true;$('wardenOverlay').className='';if(wardenOwnsInput&&gameActive())$('app').inert=false;wardenOwnsInput=false;}
window.wardenReset=()=>{wardenRelease();wardenBand=-1;wardenNext=Infinity;wardenVisitEnded=false;wardenCooldownUntil=0;};
window.wardenIsActive=()=>wardenActive;
function wardenPose(height,top){const s=$('wardenFigure').style;s.setProperty('--warden-height',height+'%');s.setProperty('--warden-top',top+'%');}
function wardenShow(cls){const o=$('wardenOverlay');o.hidden=false;o.className=cls;}
function wardenVisit(stay){
    wardenActive=true;wardenOwnsInput=!$('app').inert;$('app').inert=true;gesture=null;
    // A fixed vanishing point, feet advance down the floor as the figure grows.
    const closeness=[0,.24,.47,.72,.98][wardenBand];
    const h=11+108*Math.pow(closeness,1.65);
    wardenPose(h,43-24*Math.pow(closeness,1.25));
    wardenShow('closing');
    wardenAfter(180,()=>{wardenShow('opening');wardenAfter(150,()=>{wardenShow('hall');wardenAfter(stay,()=>{wardenShow('hallClosing');wardenAfter(140,()=>{wardenShow('returning');wardenAfter(140,()=>{wardenRelease();wardenVisitEnded=true;});});});});});
}
window.wardenTick=()=>{
    const value=window.wardenValue();
    let band=-1;for(let i=0;i<config.wardenBands.length;i++)if(value>config.wardenBands[i].min)band=i;
    if(band<0)return;const b=config.wardenBands[band];
    // Start the cooldown on the first tick after the entire visit ends.
    // This avoids using a stale elapsed value inside the animation timer.
    if(wardenVisitEnded){
        wardenVisitEnded=false;
        wardenCooldownUntil=elapsed+config.wardenMinGapMs;
        wardenNext=elapsed+wardenRange(config.wardenBands[wardenBand].interval);
    }
    if(band!==wardenBand){
        wardenBand=band;
        // An ongoing visit already satisfies the stage-change apparition.
        // Otherwise request one visit, but never bypass the cooldown.
        if(!wardenActive)wardenNext=Math.max(elapsed,wardenCooldownUntil);
    }
    // Do not interrupt an already active attack, nor the middle of a view transition.
    if(wardenActive||encounter||(typeof eating!=='undefined'&&eating)||$('blink').classList?.contains('closed')||elapsed<wardenNext||elapsed<wardenCooldownUntil)return;
    const stay=wardenRange(b.stay);wardenNext=Infinity;wardenVisit(stay);
};
window.wardenDeath=(reason="timeout")=>{
    wardenClearTimers();wardenActive=true;wardenPose(135,14);wardenShow('black');
    deathAfter(300,()=>{wardenShow('hall');});
    deathAfter(1200,()=>wardenShow('black'));
    deathAfter(1400,()=>{wardenPose(245,0);wardenShow('hall');});
    deathAfter(1900,()=>wardenShow('black'));
    deathAfter(2000,()=>wardenShow('eye'));
    deathAfter(2400,()=>{$('deathOverlay').hidden=false;deathBlack(reason);wardenRelease();});
};

// Event catalogue. Edit text, button labels, timing and colors here.
const popupConfig={firstMs:[240000,360000],gapMs:[180000,300000],maxEvents:4,idleMs:15000,endMs:2000,floodMs:4500,maxWindows:48,recoveryMs:10000,weights:{A:40,B:20,C:15,D:15,E:10}};
const popupEvents=[];
function popupEvent(id,title,steps,extra={}){popupEvents.push({id,title,steps,...extra});}
const msg=(text,buttons=['OK'],extra={})=>({text,buttons,...extra});
[
['社内安全管理','社内に異常が検出されました。\n注意してください。'],['社内安全管理','社内に異常は検出されませんでした。\n作業を続けてください。'],['','ここは安全ではありません'],['','見つからないでください'],['','それはあなたを見ています'],['','まだ気づかれていません'],['在席管理','現在の在席人数：2名\n登録社員数：1名'],['','目を合わせないでください'],['監視システム','あなたの監視を開始しました。'],['','聞こえていても応答しないでください'],['','まだ人間ですか'],['勤務管理','退勤予定時刻を取得できませんでした。'],['','それは社員ではありません'],['','この通知は送信されていません'],['','ひとりではありません']
].forEach(([t,b],i)=>popupEvent('A-'+String(i+1).padStart(2,'0'),t,[msg(b)]));
[
['社内アンケート',['仕事は好きですか？','残業は好きですか？','まだそこにいますか？'],'確認しました',true],['在席確認',['現在、一人ですか？','あなた以外に誰かいますか？','あなたの回答は必要ありません。'],'2名を確認しました',false],['社員認証',['あなたは社員ですか？','あなたは人間ですか？','証明できますか？'],'識別不能',true],['社内安全調査',['現在、安全な場所にいますか？','安全であることを確認しましたか？','何を確認しましたか？'],'安全は保証されません',false],['生体情報確認',['この文章が読めますか？','現在、意識がありますか？','現在も生存していますか？'],'応答を記録しました',false],['',['そこにいますか？','まだそこにいますか？','そこにいてください'],'すぐに戻ります',true]
].forEach(([t,qs,end,invert],i)=>popupEvent('B-0'+(i+1),t,[...qs.map((q,j)=>msg(q,i===0?['はい','はい']:j===2&&[1,5].includes(i)?['OK']:i===3&&j===2?['　','　']:['はい','いいえ'])),msg(end,[],{ms:2000,style:invert?'invert':''})]));
[
['社内安全管理',['社内に異常が検出されました。','社内に異常は検出されませんでした。','直前の通知を信用しないでください']],['在席管理',['現在の在席人数：1名','現在の在席人数：2名','現在の在席人数：1名']],['監視システム',['監視を終了しました。','監視は継続されています。']],['社員認証',['現在の使用者は正常です。','現在の使用者は正常ではありません。','現在の使用者は正常です。']],['',['ここは安全です','ここは安全ではありません','ここは安全です']]
].forEach(([t,qs],i)=>popupEvent('C-0'+(i+1),t,qs.map(q=>msg(q,['OK'],{ms:2500,closeOnAnswer:true}))));
popupEvent('D-01','在席管理システム',[msg('登録社員数：1名\n検出人数：2名\n未登録者の位置を取得しますか？',['取得']),msg('位置情報を取得しています。\n座標取得：失敗',[],{ms:1500,style:'invert'}),msg('座標取得：成功\n使用者との距離：0.00 m',[],{ms:3000,style:'invert'})]);
// D-02/D-03 reserved until dedicated artwork is available.
popupEvent('D-04','通信システム',[msg('通信要求を受信しました。',['接続','取消'],{cancel:['取消']}),...['接続中','接続先を取得できません','接続しました','きこえますか','通信を切断しました'].map((s,i)=>msg(s,[],{ms:i===3?3000:2000}))]);
popupEvent('D-05','',['作業を続けてください。','作業をつづけてください','つづけてください','つづけて','つづけてつづけてつづけて'].map(s=>msg(s,['OK'],{ms:1100,closeOnAnswer:true})));
popupEvent('D-06','',[msg('みえていますか',['はい','いいえ'],{style:'invert'}),msg('',[],{ms:2000,style:'invert'}),msg('そうですか',[],{ms:2000,style:'invert'})]);
[
[['すぐきます'],['OK'],'すぐきます','#a00000','#fff'],[['あなたを探しています','照合を実行しますか？'],['OK','照合'],'みつけた','#080808','#fff'],[['すぐに消せ'],['OK'],'すぐに消せ','#eee','#ad0000'],[['退勤しますか？','本当に退勤しますか？'],['はい','はい'],'逃げられない','#970000','#080808'],[['異常が検出されました。','異常を除去しますか？'],['詳細','実行'],'手遅れ','#080808','#e64b4b'],[['うしろ'],['OK'],'うしろ','#080808','#fff'],[['未登録の在席者を検出しました。','検出を終了しますか？'],['確認','終了'],'まだいる','#750000','#fff'],[['だれですか'],['OK'],'だれですか','#fff','#000']
].forEach(([qs,bs,text,bg,fg],i)=>popupEvent('E-0'+(i+1),'',qs.map((q,j)=>msg(q,[bs[j]])),{flood:{text,bg,fg}}));

// Popup clocks are advanced by the night loop; no independent timers survive a reset.
let popupActive=null,popupSeen=new Set(),popupNext=0,popupCount=0,popupCrashUntil=0;
const popupRand=range=>range[0]+Math.random()*(range[1]-range[0]);
function popupVisible(){return gameActive()&&!defeated&&!powerOut&&monitorOn&&view==='pc'&&pcZoomed&&!checkoutTimer&&!window.inboxIsOpen?.()&&!window.inboxNoticeActive?.();}
function popupBlocked(){return !!popupCrashUntil||popupActive?.phase==='flood';}
function popupReset(){popupActive=null;popupSeen.clear();popupCount=0;popupCrashUntil=0;popupNext=popupRand(popupConfig.firstMs);popupDraw();}
function popupClear(animate=false){
  const layer=$('popupLayer'),d=layer?.firstElementChild;
  popupActive=null;
  if(animate&&d?.classList.contains('popup-notice')&&typeof d.animate==='function'&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){
    d.style.pointerEvents='none';
    d.style.animation='none';
    const animation=d.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(110%)',opacity:0}],{duration:200,easing:'ease-in',fill:'forwards'});
    animation.onfinish=()=>d.remove();
    animation.oncancel=()=>d.remove();
  }else popupDraw();
}
function popupDraw(){const layer=$('popupLayer');if(!layer)return;layer.replaceChildren();layer.classList.remove('crashed');if(popupCrashUntil){layer.classList.add('crashed');const el=document.createElement('div');el.className='popupCrash';el.textContent='システムは応答していません。\n再起動しています。';layer.append(el);return;}if(!popupActive)return;const a=popupActive;if(a.phase==='flood'){popupFloodDraw();return;}const s=a.event.steps[a.step];const placement=a.interacted?'popup-detail':'popup-notice';layer.append(popupWindow(a.event.title,s.text,s.buttons,[placement,s.style,a.step===0?'popup-enter':''].filter(Boolean).join(' '),()=>popupClear(true),b=>popupAnswer(b)));}
function popupWindow(title,text,buttons,style,close,answer){const d=document.createElement('section');d.className='retroPopup '+(style||'');const h=document.createElement('header');const label=document.createElement('span');label.textContent=title||(style?.includes('popup-notice')?'社内通知':'　');h.append(label);const x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','通知を閉じる');x.onclick=close;h.append(x);d.append(h);const p=document.createElement('p');p.textContent=text;d.append(p);const row=document.createElement('div');row.className='retroButtons';for(const b of buttons){const btn=document.createElement('button');btn.textContent=b;btn.onclick=()=>answer(b);row.append(btn);}d.append(row);return d;}
function popupStart(event){popupCount++;popupSeen.add(event.id);popupActive={event,step:0,age:0,phase:'dialog',shown:0,interacted:false};popupNext=elapsed+popupRand(popupConfig.gapMs);popupDraw();}
function popupChoose(){const groups=Object.keys(popupConfig.weights).map(k=>({k,events:popupEvents.filter(e=>e.id[0]===k&&!popupSeen.has(e.id))})).filter(g=>g.events.length);if(!groups.length)return null;let n=Math.random()*groups.reduce((s,g)=>s+(popupConfig.weights[g.k]*(g.k==="E"||g.k==="D"?0.25+1.5*(window.jobProgress?.()??0):1)),0);const g=groups.find(g=>(n-=(popupConfig.weights[g.k]*(g.k==="E"||g.k==="D"?0.25+1.5*(window.jobProgress?.()??0):1)))<0)||groups.at(-1);const late=typeof elapsed!=="undefined"?(window.jobProgress?.()??0):0;const weights=g.events.map(e=>{const severity=e.flood?5:e.id[0]==="D"?4:e.id[0]==="B"||e.id[0]==="C"?3:/みつけた|手遅れ|見ています|安全ではありません/.test(JSON.stringify(e))?4:1;return 0.3+Math.pow(late+.25,severity-1)*2+Math.pow(1-late,2)*(6-severity)/3;});let r=Math.random()*weights.reduce((a,b)=>a+b,0);return g.events[weights.findIndex(w=>(r-=w)<0)]||g.events.at(-1);}
function popupAdvance(){const a=popupActive;if(!a)return;if(a.step+1<a.event.steps.length){a.step++;a.age=0;popupDraw();}else popupClear(true);}
function popupAnswer(b){const a=popupActive;if(!a||a.phase!=='dialog')return;const s=a.event.steps[a.step];if(s.closeOnAnswer||s.cancel?.includes(b)){popupClear(true);return;}if(a.event.flood&&a.step===a.event.steps.length-1){a.phase='flood';a.age=0;a.shown=0;clearTimeout(saveTimer);saveTimer=null;window.clearSaveFeedback?.();cancelCheckout();jobApi()?.setSaving(true);drawPC();popupDraw();return;}if(a.step+1<a.event.steps.length)a.interacted=true;popupAdvance();}
function popupFloodDraw(){const a=popupActive,layer=$('popupLayer');const count=Math.min(popupConfig.maxWindows,Math.floor(popupConfig.maxWindows*Math.pow(Math.max(0,a.age-400)/(popupConfig.floodMs-400),2.5)));while(a.shown<count){const i=a.shown++;const d=popupWindow('',a.event.flood.text,['OK'],'flood',()=>{},()=>{});d.style.left=(Math.random()*67)+'%';d.style.top=(Math.random()*70)+'%';if(i>=6){d.style.setProperty('--popup-bg',a.event.flood.bg);d.style.setProperty('--popup-fg',a.event.flood.fg);}layer.append(d);}}
function popupCrash(){lostWork+=pcSaved.reduce((s,n,i)=>s+Math.max(0,n-pcRemain[i]),0);clearTimeout(saveTimer);saveTimer=null;window.clearSaveFeedback?.();cancelCheckout();pcRemain=[...pcSaved];rollbackJobs();popupActive=null;popupCrashUntil=elapsed+popupConfig.recoveryMs;syncJobPane();drawPC();popupDraw();stats();}
function popupTick(dt){if(powerOut){if(popupActive)popupClear();return;}if(popupCrashUntil){if(elapsed>=popupCrashUntil){popupCrashUntil=0;popupDraw();syncJobPane();drawPC();}return;}if(popupActive?.phase==='flood'){popupActive.age+=dt;popupFloodDraw();if(popupActive.age>=popupConfig.floodMs)popupCrash();return;}if(!popupVisible()){if(popupActive){popupActive.age+=dt;if(popupActive.age>=popupConfig.idleMs)popupClear();}return;}if(popupActive){const a=popupActive;a.age+=dt;const s=a.event.steps[a.step];if(a.age>=(s.ms??popupConfig.idleMs)){if(s.ms)popupAdvance();else popupClear(true);}return;}if(elapsed>=popupNext&&popupCount<popupConfig.maxEvents&&!saveTimer){const e=popupChoose();if(e)popupStart(e);}}
// Gesture starting on a notification can still move the view; cancel synthetic button click.
let popupGesture=null,popupSuppress=false;
$('popupLayer').addEventListener('pointerdown',e=>{popupSuppress=false;popupGesture={x:e.clientX,y:e.clientY,id:e.pointerId};},true);
$('popupLayer').addEventListener('pointerup',e=>{const g=popupGesture;popupGesture=null;if(!e.fatigueRubbed&&g&&g.id===e.pointerId&&window.jobFlick(e.clientX-g.x,e.clientY-g.y)){popupSuppress=true;e.preventDefault();}},true);
$('popupLayer').addEventListener('pointercancel',()=>{popupGesture=null;});
$('popupLayer').addEventListener('click',e=>{if(popupSuppress){popupSuppress=false;e.stopImmediatePropagation();e.preventDefault();}},true);

window.popupIsBlocked=popupBlocked;window.popupResetNight=popupReset;window.popupUpdate=popupTick;window.popupPowerOut=()=>{popupActive=null;popupCrashUntil=0;popupDraw();};

// Persistent personal inbox; separate from graded work and PC save snapshots.
let additionalMailId=null,additionalOpenAt=null,checkoutCancelledView=false;
let inbox=[],detected=new Set(),additionalSent=false,inboxOpen=false,mailQueue=[],noticeUntil=0,noticeId=null,checkoutStarted=0,startMailSent=false,noticePausedAt=null;
const overseasBody='こんにちは、勤務の人。\n\nこちらの仕事はまだ終了することができませんでした。\nあなたの仕事がほとんど終了していることを確認しました。\n\n追加の仕事をあなたに送信しました。\n今日の中にこれを終了してください。\n\n仕事を分けることができて嬉しいです';
function mailReceive(from,subject,body,attachment=''){const m={id:inbox.length,from,subject,body,attachment,time:clockText(),read:false};inbox.push(m);mailQueue.push(m.id);drawInboxButton();if(inboxOpen)drawInbox();return m;}
function drawInboxButton(){const n=inbox.filter(m=>!m.read).length;$('inboxBadge').textContent=String(n);$('inboxBadge').hidden=!n;$('inboxButton').setAttribute?.('aria-label','受信トレイ'+(n?' 未読'+n+'件':''));$('mailUnread').textContent='✉ 未読 '+n+'件';$('mailUnread').hidden=!n;}
function resetInbox(){inbox=[];additionalMailId=additionalOpenAt=null;checkoutCancelledView=false;$('checkoutPane').hidden=true;detected.clear();additionalSent=false;startMailSent=false;noticePausedAt=null;mailQueue=[];noticeId=null;noticeUntil=0;closeInbox();$('mailNotice').hidden=true;drawInboxButton();}
window.resetInbox=resetInbox;window.overseasWorkActive=()=>additionalSent;
window.cameraDetected=(kind,cam)=>{if(!gameActive()||detected.has(kind))return;detected.add(kind);const loc='検出位置：CAM '+String(cam).padStart(2,'0');if(kind==='patrol')mailReceive('夜間在席管理システム','未登録の勤務者を検出しました',loc+'\n\n本日の夜間勤務者は1名です。\n監視カメラから状況を確認してください。');if(kind==='light')mailReceive('社内監視システム','光を探しています',loc+'\n\n光を探しています\n光を探しています\n光を探しています');if(kind==='breaker')mailReceive('設備管理システム','設備への接触を検出しました',loc+'（電気室）\n\n設備点検の予定はありません。\n入室記録は存在しません。\n\n映像を確認してください。');};
// Once the transfer email arrives, leaving the PC cannot discard the assigned work.
const checkoutNow=()=>typeof shiftClock!=='undefined'?shiftClock.now():performance.now();
function registerAdditional(){
    if(additionalMailId===null||additionalSent||!gameActive())return false;
    additionalSent=true;config.pcCounts=config.pcCounts.map((n,i)=>n+config.additionalPC[i]);config.counts=config.counts.map((n,i)=>n+config.additionalPaper[i]);pcRemain=pcRemain.map((n,i)=>n+config.additionalPC[i]);pcSaved=pcSaved.map((n,i)=>n+config.additionalPC[i]);remain=remain.map((n,i)=>n+config.additionalPaper[i]);for(const [i,id] of pcJobIds.entries())if(savedJobs?.[id])Object.assign(savedJobs[id],{count:config.pcCounts[i],overseas:true,q:null,bins:[]});jobApi().extendCounts(config.pcCounts,config.counts);
    inbox[additionalMailId].attachment='追加業務データ：48件（登録済み）';
    additionalOpenAt=checkoutNow()+config.additionalOpenDelayMs;
    return true;
}
window.checkoutInterrupted=()=>{if(registerAdditional()){render();drawPC();}};
window.checkAdditional=()=>{
    if(!gameActive()||!checkoutTimer)return false;
    if(additionalMailId!==null&&!additionalSent){
        if(checkoutNow()-checkoutStarted>=config.additionalCheckoutMs+config.additionalCancelDelayMs){
            cancelCheckout();
            // The cancellation hook registers the transferred workload before unlocking PC work.
            $('checkoutHeading').textContent='退勤申請が取り消されました';
            $('checkoutText').textContent='未処理の業務が検出されました。追加業務：48件';
            $('checkoutProgress').hidden=$('checkoutPercent').hidden=$('checkoutCancel').hidden=true;
            $('checkoutInstruction').textContent='業務管理システムに戻ります。';
            $('checkoutPane').hidden=false;checkoutCancelledView=true;
        }
        return true;
    }
    if(additionalSent||remaining()!==0)return false;
    $('checkoutProgress').value=99;$('checkoutPercent').textContent='99%';$('checkoutText').textContent='サーバーからの応答を待っています。';
    additionalMailId=mailReceive('海外支部 業務管理部','仕事の共有について',overseasBody,'追加業務データ：48件').id;
    // Prioritize the transfer notification over other queued notices.
    if(noticeId!==null&&!inbox[noticeId].read&&!mailQueue.includes(noticeId))mailQueue.unshift(noticeId);
    noticeId=null;noticePausedAt=null;
    mailQueue=[additionalMailId,...mailQueue.filter(id=>id!==additionalMailId)];
    window.inboxTick();
    return true;
};
let selectedMail=null;
function drawInbox(){const list=$('mailList'),body=$('mailBody');list.replaceChildren();for(const m of [...inbox].reverse()){const b=document.createElement('button');b.textContent=(m.read?'':'● ')+m.time+'  '+m.subject;b.classList.toggle('selected',m.id===selectedMail);b.onclick=()=>openMail(m.id);list.append(b);}body.replaceChildren();const m=inbox[selectedMail];if(!m){body.textContent='受信したメールはありません。';return;}for(const [tag,text] of [['h2',m.subject],['small','差出人：'+m.from+'　受信：'+m.time],['p',m.body],['small',m.attachment]]){if(!text)continue;const el=document.createElement(tag);el.textContent=text;body.append(el);}}
function openMail(id){if(!inbox[id])return;selectedMail=id;inbox[id].read=true;mailQueue=mailQueue.filter(x=>x!==id);if(noticeId===id){noticeId=null;noticePausedAt=null;$('mailNotice').hidden=true;}drawInboxButton();drawInbox();}
function openInbox(id){if(!gameActive()||!pcZoomed||powerOut||!monitorOn||saveTimer||checkoutTimer||window.popupIsBlocked?.()||window.wardenIsActive?.())return;window.clearSaveFeedback?.();inboxOpen=true;$('inboxPane').hidden=false;if(id!=null)openMail(id);else drawInbox();}
function closeInbox(){inboxOpen=false;selectedMail=null;$('inboxPane').hidden=true;}
window.closeInbox=closeInbox;window.inboxIsOpen=()=>inboxOpen;window.inboxNoticeActive=()=>noticeId!==null||mailQueue.length>0;window.jobNightFraction=()=>window.jobProgress();
$('inboxButton').onclick=()=>inboxOpen?closeInbox():openInbox();$('inboxClose').onclick=closeInbox;
// Notifications are delivered independently of the PC; display and sound wait for safe access.
function mailAvailable(){return gameActive()&&!powerOut&&monitorOn&&!window.wardenIsActive?.()&&!encounter&&!eating&&!saveTimer&&(!checkoutTimer||(additionalMailId!==null&&!additionalSent))&&!window.popupIsBlocked?.()&&!$('blink').classList?.contains('closed');}
function startShiftMail(){if(startMailSent||elapsed<config.startMailMs)return;startMailSent=true;const pc=initialPCCounts.reduce((a,b)=>a+b,0),paper=initialPaperCounts.reduce((a,b)=>a+b,0);mailReceive('業務管理部','残業業務開始のお知らせ',`お疲れ様です。\n\n本日の残業業務を開始してください。\n\n現在、PC業務${pc}件、書類業務${paper}件、計${pc+paper}件の未処理業務が割り当てられています。\n\n午前6時までにすべての業務を完了し、退勤処理を済ませてください。\n\nなお、勤務中は定期的に作業内容を保存し、業務の正確性にも十分注意してください。\n\n勤務中、周囲の環境や設備に違和感を覚える場合がございますが、業務に支障のない限り、気にせず作業を継続してください。\n\nそれでは、引き続きよろしくお願いいたします。`);}
$('mailNotice').onclick=()=>{
    if(noticeId===null||!mailAvailable()||!jobReady||checkoutTimer)return;
    const id=noticeId;
    // Never turn on a monitor or change lighting. Preserve the current PC tab and work state.
    if(view==='pc'&&pcZoomed){openInbox(id);return;}
    closeFood();closeJob();closePC();cancelEvent();
    blink(()=>{if(!gameActive()||powerOut||!monitorOn||encounter||window.wardenIsActive?.())return;view='pc';lastDesk='pc';pcZoomed=true;render();openInbox(id);});
};
window.inboxTick=()=>{
    if(gameActive())startShiftMail();
    if(additionalOpenAt!==null&&checkoutNow()>=additionalOpenAt){
        if(checkoutCancelledView){$('checkoutPane').hidden=true;checkoutCancelledView=false;}
        if(inbox[additionalMailId]?.read){additionalOpenAt=null;}
        else if(view==='pc'&&pcZoomed&&mailAvailable()&&!checkoutTimer){openInbox(additionalMailId);if(inboxOpen)additionalOpenAt=null;}
    }
    if(!mailAvailable()){
        if(noticeId!==null&&noticePausedAt===null)noticePausedAt=elapsed;
        $('mailNotice').hidden=true;return;
    }
    if(noticePausedAt!==null){noticeUntil+=elapsed-noticePausedAt;noticePausedAt=null;}
    if(noticeId!==null&&elapsed>=noticeUntil){noticeId=null;$('mailNotice').hidden=true;}
    if(noticeId===null&&mailQueue.length&&(!checkoutTimer||mailQueue[0]===additionalMailId)){
        noticeId=mailQueue.shift();noticeUntil=elapsed+config.mailNoticeMs;
        const m=inbox[noticeId],location=m.body.match(/^検出位置：[^\n]+/)?.[0];
        $('mailNotice').textContent='✉ 新着メール　'+m.from+'\n'+m.subject+(location?'\n'+location:'');playMailSound();
    }
    if(noticeId!==null)$('mailNotice').hidden=false;
};
window.beginCheckout=()=>{window.clearSaveFeedback?.();closeInbox();checkoutStarted=checkoutNow();$('checkoutHeading').textContent='退勤処理中…';$('checkoutInstruction').textContent='処理が完了するまで画面を移動しないでください。';$('checkoutProgress').hidden=$('checkoutPercent').hidden=$('checkoutCancel').hidden=false;$('checkoutProgress').value=0;$('checkoutPercent').textContent='0%';$('checkoutText').textContent='業務データを確認しています。';$('checkoutPane').hidden=false;};
window.hideCheckout=()=>{$('checkoutPane').hidden=true;checkoutCancelledView=false;};$('checkoutCancel').onclick=cancelCheckout;
window.checkoutTick=()=>{if($('checkoutPane').hidden||!checkoutTimer)return;const t=checkoutNow()-checkoutStarted;if(t>=config.additionalCheckoutMs&&window.checkAdditional())return;const v=t<10000?Math.min(98,Math.floor(t/100)):99;$('checkoutProgress').value=v;$('checkoutPercent').textContent=v+'%';$('checkoutText').textContent=t<3000?'業務データを確認しています。':t<6000?'勤務記録を送信しています。':t<10000?'退勤許可を取得しています。':'サーバーからの応答を待っています。';};
window.clearPresentation=()=>{const o=$('deathOverlay');o.hidden=false;o.className='black';const msg=document.createElement('div');msg.className='clearMessage';msg.textContent='退勤処理完了\n本日の勤務、お疲れ様でした。';o.append(msg);deathAfter(2000,()=>{msg.textContent='シャットダウンしています…';});deathAfter(4000,()=>msg.remove());deathAfter(7000,()=>showResult('clear'));};
for(const id of ['inboxPane','checkoutPane','savePane']){let start=null,suppress=false;$(id).addEventListener('pointerdown',e=>{suppress=false;start=[e.clientX,e.clientY];},true);$(id).addEventListener('pointerup',e=>{if(!e.fatigueRubbed&&start&&window.jobFlick(e.clientX-start[0],e.clientY-start[1])){suppress=true;e.preventDefault();}start=null;},true);$(id).addEventListener('click',e=>{if(suppress){e.stopImmediatePropagation();e.preventDefault();suppress=false;}},true);}

let mailAudio=null;document.addEventListener('pointerdown',()=>{try{mailAudio??=new (window.AudioContext||window.webkitAudioContext)();mailAudio.resume().catch(()=>{});}catch(_){}},{once:true});
function playMailSound(){const volume=window.getMasterVolume?.()??1;if(!mailAudio||!$('jobSound').checked||volume<=0)return;try{const t=mailAudio.currentTime;for(let i=0;i<2;i++){const o=mailAudio.createOscillator(),g=mailAudio.createGain(),a=t+i*.11;o.type='sine';o.frequency.value=i?880:660;g.gain.setValueAtTime(.0001,a);g.gain.linearRampToValueAtTime(Math.max(.0001,.025*volume),a+.012);g.gain.exponentialRampToValueAtTime(.0001,a+.13);o.connect(g).connect(mailAudio.destination);o.start(a);o.stop(a+.14);}}catch(_){}}

// Menu-only atmosphere, deliberately independent of the night simulation.
const menuConfig={holdMs:5000,departMs:400,checkMs:10000,cooldownMs:8000,bootChance:.008,events:[
 {id:'flicker',name:'照明のちらつき',tier:0,ms:350}, {id:'noise',name:'映像ノイズ',tier:0,ms:650}, {id:'tint',name:'色調異常',tier:0,ms:600}, {id:'blackout',name:'一時消灯',tier:1,ms:1200},
 {id:'message',name:'説明文の異常',tier:1,ms:3500,values:['未処理の業務が確認されています。','前回の退勤処理が確認できませんでした。','勤務者数が一致していません。','退勤可能な勤務者が見つかりませんでした。','勤務者の生存を確認できませんでした。','まだそこにいたのですか。','こちらからは見えています。']},
 {id:'button',name:'開始ボタンの異常',tier:1,ms:2200,values:['残業を継続する','勤務に戻る','残業を終了できません']}, {id:'clock',name:'時刻の異常',tier:1,ms:1200,values:['06:01','23:60','00:00']},
 {id:'title',name:'タイトルの異常',tier:2,ms:280,values:['永勤','勤務中','残業中']}, {id:'english',name:'英字タイトルの異常',tier:2,ms:280,values:['NO EXIT','OVER AND OVER','OVERTIME_']}, {id:'idle',name:'長時間放置',tier:2,ms:5000,values:['勤務を開始してください。 勤務を開始してください。 勤務を開始してください。']}
],results:{patrol:'来訪者への応対は必要ありません。',light:'不要な照明は消灯してください。',sleep:'勤務中の睡眠は禁止されています。',audit:'前回の勤務資格が失効しています。',timeout:'未完了の業務が引き継がれました。',clear:'本日も出勤ありがとうございます。'}};
function menuOdds(seconds){return seconds<10?[0,0,0]:seconds<30?[.1,0,0]:seconds<60?[.2,.03,.005]:seconds<120?[.25,.06,.01]:seconds<180?[.3,.1,.02]:[.3,.12,.03];}

(()=>{
 const el=id=>document.getElementById(id), scene=el('titleScene'), home=el('titleHome'), panels=['manualPanel','settingsPanel','developerPanel'];
 const defaults={masterVolume:'100',menuJobSound:'1',ambientCaptionSetting:'1',sleepGaugeSetting:'0',breakerMode:'persistent',menuEffects:'1',menuFrequency:'normal'};
 let entered=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now()), active=null, endTimer=null, last=null, cooldown=0, rare=false, panel=null, result=null, hold=null, held=false, pointer=null, blockedClick=false;
 const store=(id,v)=>{try{localStorage.setItem(id==='ambientCaptionSetting'?'overtime.ambientCaption':'overtime.menu.'+id,v);}catch(_){}};
 const load=id=>{try{return localStorage.getItem(id==='ambientCaptionSetting'?'overtime.ambientCaption':'overtime.menu.'+id)??defaults[id];}catch(_){return defaults[id];}};
 const apply=(id,v)=>{const n=el(id);if(n.type==='checkbox')n.checked=v==='1';else n.value=v;};
 function syncAudio(){el('volumeValue').textContent=el('masterVolume').value+'%';el('jobSound').checked=el('menuJobSound').checked;jobApi()?.setSound(el('jobSound').checked);}
 window.getMasterVolume=()=>Math.max(0,Math.min(1,Number(el('masterVolume').value)/100));
 Object.keys(defaults).forEach(id=>{apply(id,load(id));el(id).addEventListener(id==='masterVolume'?'input':'change',()=>{const n=el(id);store(id,n.type==='checkbox'?(n.checked?'1':'0'):n.value);syncAudio();});});
 el('jobSound').addEventListener('change',()=>{el('menuJobSound').checked=el('jobSound').checked;store('menuJobSound',el('jobSound').checked?'1':'0');});syncAudio();
 function restore(){clearTimeout(endTimer);endTimer=null;active=null;scene.classList.remove('flicker','noise','blackout','tint');el('titleName').textContent='残業';el('titleEnglish').textContent='OVERTIME';el('titleClock').textContent='23:59';el('titleMessage').textContent='本日の業務が残っています。';el('startNight').textContent='残業を開始する';}
 function visible(){return nightState==='title'&&!el('titleScreen').hidden&&!panel&&!document.hidden;}
 function play(id,forced=false){if(!visible()||(!forced&&(!el('menuEffects').checked||active||(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())<cooldown)))return false;const e=menuConfig.events.find(x=>x.id===id);if(!e)return false;restore();active=id;last=id;if(e.tier===2)rare=true;const target={message:'titleMessage',button:'startNight',clock:'titleClock',title:'titleName',english:'titleEnglish',idle:'titleMessage'}[id];if(target)el(target).textContent=e.values[Math.floor(Math.random()*e.values.length)];else scene.classList.add(id);endTimer=setTimeout(()=>{restore();cooldown=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())+menuConfig.cooldownMs;},e.ms);return true;}
 function open(id){restore();if(id==='manualPanel')showPage(0);panel=id;home.hidden=!!id;panels.forEach(p=>el(p).hidden=p!==id);if(!id)cooldown=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())+menuConfig.cooldownMs;}
 let page=0;const pages=[...document.querySelectorAll('.manualPage')];function showPage(n){page=Math.max(0,Math.min(pages.length-1,n));pages.forEach((p,i)=>p.hidden=i!==page);el('manualNumber').textContent=`${page+1} / ${pages.length}`;el('manualPrev').disabled=page===0;el('manualNext').disabled=page===pages.length-1;}el('manualPrev').onclick=()=>showPage(page-1);el('manualNext').onclick=()=>showPage(page+1);
 el('manualOpen').onclick=()=>open('manualPanel');document.querySelectorAll('.titleBack').forEach(b=>b.onclick=()=>open(null));
 const settings=el('settingsOpen');function cancelHold(){clearTimeout(hold);hold=null;pointer=null;}
 settings.addEventListener('pointerdown',e=>{if(e.button!==0)return;cancelHold();held=false;blockedClick=false;pointer=e.pointerId;hold=setTimeout(()=>{held=true;blockedClick=true;cancelHold();open('developerPanel');},menuConfig.holdMs);});
 settings.addEventListener('pointermove',e=>{if(pointer!==e.pointerId)return;const r=settings.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){blockedClick=true;cancelHold();}});settings.addEventListener('pointerleave',()=>{if(pointer!==null){blockedClick=true;cancelHold();}});settings.addEventListener('pointercancel',()=>{blockedClick=true;cancelHold();});window.addEventListener('pointerup',e=>{if(pointer===e.pointerId)cancelHold();});settings.addEventListener('contextmenu',e=>e.preventDefault());settings.onclick=()=>{if(held||blockedClick){held=false;blockedClick=false;return;}open('settingsPanel');};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel)open(null);});
 menuConfig.events.forEach(e=>{const o=document.createElement('option');o.value=e.id;o.textContent=e.name;el('effectPreview').append(o);});el('previewEffect').onclick=()=>{const id=el('effectPreview').value;open(null);play(id,true);};
 el('resetMenuSettings').onclick=()=>{Object.entries(defaults).forEach(([id,v])=>{apply(id,v);store(id,v);});syncAudio();};
 window.menuResult=reason=>{result=reason;};window.menuStop=()=>{cancelHold();restore();scene.classList.add('departing');};
 window.menuEnter=()=>{scene.classList.remove('departing');open(null);entered=(typeof shiftClock!=='undefined'?shiftClock.now():performance.now());cooldown=entered;rare=false;last=null;if(result&&menuConfig.results[result]&&el('menuEffects').checked){el('titleMessage').textContent=menuConfig.results[result];active='result';endTimer=setTimeout(restore,5000);}result=null;};

 setInterval(()=>{if(!visible()||!el('menuEffects').checked||active||(typeof shiftClock!=='undefined'?shiftClock.now():performance.now())<cooldown||scene.classList.contains('departing'))return;const seconds=((typeof shiftClock!=='undefined'?shiftClock.now():performance.now())-entered)/1000,odds=menuOdds(seconds),factor=el('menuFrequency').value==='high'?3:1,r=Math.random();let tier=r<odds[2]*factor?2:r<(odds[2]+odds[1])*factor?1:r<(odds[2]+odds[1]+odds[0])*factor?0:-1;if(tier<0||tier===2&&rare)return;const options=menuConfig.events.filter(e=>e.tier===tier&&e.id!==last&&(e.id!=='idle'||seconds>=300));if(options.length)play(options[Math.floor(Math.random()*options.length)].id);},menuConfig.checkMs);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelHold();restore();}});if(el('menuEffects').checked&&Math.random()<menuConfig.bootChance)play('message',true);
})();

render();

// Pause is orthogonal to the shift lifecycle: the existing view and job state
// remain mounted. A real-time timer is used only for the resume transition.
(()=>{
 const overlay=$('pauseOverlay'),button=$('pauseButton'),home=$('pauseHome'),settings=$('pauseSettings'),confirm=$('pauseConfirm'),clock=window.shiftClock;
 let paused=false,resuming=false,priorInert=false,action=null,resumeTimer=null,focusBefore=null,mailWasRunning=false;
 const frames=()=>['cameraFrame','jobFrame'].map(id=>$(id).contentWindow);
 function audio(on){if(!on){mailWasRunning=typeof mailAudio!=='undefined'&&mailAudio?.state==='running';if(mailWasRunning)mailAudio.suspend().catch(()=>{});}else if(mailWasRunning){mailAudio.resume().catch(()=>{});mailWasRunning=false;}try{jobApi()?.pauseAudio?.(!on);}catch(_){}}
 function page(name){home.hidden=name!=='home';settings.hidden=name!=='settings';confirm.hidden=name!=='confirm';if(name==='settings')syncSettings();}
 function syncSettings(){$('pauseVolume').value=$('masterVolume').value;$('pauseVolumeValue').textContent=$('masterVolume').value+'%';$('pauseSound').checked=$('menuJobSound').checked;$('pauseSubtitle').checked=$('ambientCaptionSetting').checked;}
 function setSetting(source,target,event){$(target).value=$(source).value;if($(source).type==='checkbox')$(target).checked=$(source).checked;$(target).dispatchEvent(new Event(event,{bubbles:true}));syncSettings();}
 $('pauseVolume').oninput=()=>setSetting('pauseVolume','masterVolume','input');$('pauseSound').onchange=()=>setSetting('pauseSound','menuJobSound','change');$('pauseSubtitle').onchange=()=>setSetting('pauseSubtitle','ambientCaptionSetting','change');
 function enter(){if(!gameActive()||defeated||paused)return;paused=true;priorInert=$('app').inert;focusBefore=document.activeElement;clock.pause();for(const f of frames())f.shiftClock?.pause();jobApi()?.cancelGesture?.();gesture=null;toolbarFlick=null;cancelFatigueGesture();$('app').inert=true;audio(false);$('pauseTime').textContent=clockText();$('pauseWork').textContent=`${totalJobs()-remaining()} / ${totalJobs()}`;$('pauseProgress').max=totalJobs();$('pauseProgress').value=totalJobs()-remaining();page('home');overlay.hidden=false;button.hidden=true;$('pauseResume').focus();}
 function unfreeze(restoreInput=true){for(const f of frames())f.shiftClock?.resume();clock.resume();audio(true);paused=false;resuming=false;overlay.classList.remove('resuming');overlay.hidden=true;if(restoreInput){$('app').inert=priorInert;button.hidden=false;try{focusBefore?.focus({preventScroll:true});}catch(_){}}}
 function cancelResume(){if(resumeTimer!==null)clock.realClear(resumeTimer);resumeTimer=null;resuming=false;overlay.classList.remove('resuming');page('home');}
 function resume(){if(!paused||resuming||document.hidden)return;resuming=true;overlay.classList.add('resuming');resumeTimer=clock.realSet(()=>{resumeTimer=null;if(document.hidden){cancelResume();return;}unfreeze();},config.pauseResumeMs);}
 function ask(kind){action=kind;$('pauseConfirmTitle').textContent=kind==='restart'?'最初からやり直しますか？':'タイトルに戻りますか？';page('confirm');}
 function abandon(){if(!paused||resuming)return;const restart=action==='restart';freezeNight();clearEncounter();cancelEvent();$('reset').click();resetDeathPresentation();unfreeze(false);nightState='title';$('titleScreen').hidden=false;$('resultScreen').hidden=true;window.menuEnter?.();if(restart)startNight();}
 button.onclick=enter;$('pauseResume').onclick=resume;$('pauseSettingsOpen').onclick=()=>page('settings');$('pauseSettingsBack').onclick=()=>page('home');$('pauseRestart').onclick=()=>ask('restart');$('pauseExit').onclick=()=>ask('exit');$('pauseCancel').onclick=()=>page('home');$('pauseAccept').onclick=abandon;
 function escape(e){if(e.key!=='Escape'||e.repeat)return;if(paused){e.preventDefault();if(resuming)return;if(!home.hidden)resume();else page('home');}else if(gameActive()&&!defeated){e.preventDefault();enter();}}
 document.addEventListener('keydown',escape);for(const id of ['cameraFrame','jobFrame'])$(id).addEventListener('load',()=>$(id).contentDocument?.addEventListener('keydown',escape));
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(resuming)cancelResume();else enter();}});
 window.pauseShiftStarted=()=>{button.hidden=false;if(document.hidden)enter();};window.pauseShiftEnded=()=>{button.hidden=true;};window.shiftIsPaused=()=>paused;
})();

