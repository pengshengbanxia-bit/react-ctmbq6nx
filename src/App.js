import React from "react";import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════ GLOBAL CSS ═══════════════════════ */
const G = `
@import url('https://fonts.googleapis.com/css2?family=Kaisei+Decol:wght@400;700&family=Noto+Sans+JP:wght@400;500;700&family=DM+Mono:wght@500&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
body{background:#1a0a2e;overscroll-behavior:none;}
input,select,button,textarea{font-family:inherit;}
input:focus,select:focus{outline:2px solid #f59e0b;outline-offset:1px;}

@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes popIn{0%{transform:scale(0.5);opacity:0}70%{transform:scale(1.15)}100%{transform:scale(1);opacity:1}}
@keyframes floatY{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
@keyframes shake{0%,100%{transform:rotate(0)}25%{transform:rotate(-8deg)}75%{transform:rotate(8deg)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes gachaSpin{0%{transform:rotate(0) scale(1)}50%{transform:rotate(720deg) scale(1.3)}100%{transform:rotate(1440deg) scale(1)}}
@keyframes rainbowBg{0%{background-position:0% 50%}100%{background-position:200% 50%}}
@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes countUp{from{opacity:0;transform:scale(0.7)}to{opacity:1;transform:scale(1)}}
@keyframes alertPulse{0%,100%{box-shadow:0 0 0 0 #ef444466}50%{box-shadow:0 0 0 8px #ef444400}}
@keyframes xpFloat{0%{opacity:1;transform:translateY(0)}100%{opacity:0;transform:translateY(-50px)}}
@keyframes starBurst{0%{transform:scale(0) rotate(0)}100%{transform:scale(1) rotate(360deg);opacity:0}}
@keyframes gradientShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}

.fade-up{animation:fadeUp .4s ease both;}
.pop-in{animation:popIn .5s cubic-bezier(.34,1.56,.64,1) both;}
.float{animation:floatY 3s ease-in-out infinite;}
.shake{animation:shake .5s ease-in-out infinite;}
.spin{animation:spin 1s linear infinite;}
.slide-up{animation:slideUp .4s cubic-bezier(.32,.72,0,1) both;}
.alert-pulse{animation:alertPulse 1.5s ease-in-out infinite;}

::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-thumb{background:#f59e0b44;border-radius:99px;}
`;

/* ═══════════════════════ CONSTANTS ═══════════════════════ */
const SK = "osaifu_kaiju_v1";

const CATS = {
  食費:   {c:"#f59e0b", bg:"#1c1200", ic:"🛒"},
  日用品: {c:"#60a5fa", bg:"#0c1a3a", ic:"🧴"},
  外食:   {c:"#f87171", bg:"#2d0a0a", ic:"🍜"},
  交通費: {c:"#a78bfa", bg:"#1a0533", ic:"🚃"},
  その他: {c:"#94a3b8", bg:"#0f172a", ic:"📦"},
};

// Monster stages based on spending behavior
const MONSTERS = [
  {lv:1, em:"🥚", nm:"たまご怪獣",  desc:"おとなしい",      xp:0},
  {lv:2, em:"🐣", nm:"ひよこ怪獣",  desc:"節約上手！",      xp:1000},
  {lv:3, em:"🐸", nm:"カエル怪獣",  desc:"いい感じ",        xp:3000},
  {lv:4, em:"🦕", nm:"节約竜",      desc:"すごい！",        xp:7000},
  {lv:5, em:"🐲", nm:"節約龍神",    desc:"伝説レベル",      xp:15000},
  {lv:6, em:"👑", nm:"節約の女王",  desc:"もはや神",        xp:30000},
];

// Gacha items
const GACHA_POOL = [
  {id:"g1", em:"🌸", nm:"桜バッジ",     rarity:"N",  color:"#f9a8d4"},
  {id:"g2", em:"⭐", nm:"星アイテム",   rarity:"N",  color:"#fbbf24"},
  {id:"g3", em:"🍀", nm:"四葉クローバー",rarity:"R",  color:"#4ade80"},
  {id:"g4", em:"💎", nm:"ダイヤ",       rarity:"R",  color:"#60a5fa"},
  {id:"g5", em:"🌈", nm:"レインボー",   rarity:"SR", color:"#a78bfa"},
  {id:"g6", em:"🔥", nm:"炎バッジ",     rarity:"SR", color:"#f97316"},
  {id:"g7", em:"✨", nm:"きらきら",     rarity:"SSR",color:"#ffd700"},
  {id:"g8", em:"👸", nm:"節約女王冠",   rarity:"SSR",color:"#ff6eb4"},
];

const RARITY_COLOR = {N:"#94a3b8", R:"#60a5fa", SR:"#a78bfa", SSR:"#ffd700"};

const REWARDS = [
  {y:200,  l:"コンビニコーヒー", ic:"☕"},
  {y:500,  l:"スタバ1杯",       ic:"🥤"},
  {y:1000, l:"ランチ1回",       ic:"🍱"},
  {y:2000, l:"映画1回",         ic:"🎬"},
  {y:5000, l:"家族焼肉",        ic:"🥩"},
  {y:10000,l:"温泉旅行",        ic:"♨️"},
  {y:20000,l:"家族旅行",        ic:"✈️"},
];

const QUICK_SHOPS = ["コンビニ","スーパー","ドラッグストア","外食","カフェ","100円ショップ"];

const ALERTS = [
  {cond: (r)=> r.filter(x=>x.shop.includes("コンビニ")).length >= 3,
   msg:"またコンビニ😏 今月もう3回行ってるよ。月¥1,500以上飛んでる計算。"},
  {cond: (r)=> r.filter(x=>x.category==="外食").reduce((a,x)=>a+x.amount,0) > 5000,
   msg:"外食費が¥5,000超えてる😱 あと¥2,000抑えると今月の目標達成できるよ！"},
  {cond: (r)=> {const dow = r[0]?.dow; return r.filter(x=>x.dow===dow).length >= 2;},
   msg:"同じ曜日に連続出費😏 習慣になってない？ちょっと気をつけて。"},
];

const MISSIONS = [
  {id:"m1",txt:"コンビニに寄らない",       xp:60,  ic:"🏪"},
  {id:"m2",txt:"外食を1回減らす",           xp:80,  ic:"🍽️"},
  {id:"m3",txt:"まとめ買いをする",           xp:70,  ic:"🛒"},
  {id:"m4",txt:"レシートを記録する",         xp:30,  ic:"📝"},
  {id:"m5",txt:"500円以下でランチ",         xp:100, ic:"🍱"},
  {id:"m6",txt:"特売品を1つ狙う",           xp:50,  ic:"🏷️"},
  {id:"m7",txt:"今日の夕飯を作り置き",       xp:90,  ic:"🍳"},
  {id:"m8",txt:"飲み物を持参する",           xp:40,  ic:"🧋"},
];

// National ranking mock data (主婦)
const RANKING = [
  {rank:1,  name:"節約の鬼ママ",    savings:28400, em:"👑"},
  {rank:2,  name:"ミニマリスト主婦", savings:24200, em:"🐲"},
  {rank:3,  name:"業スー信者",       savings:19800, em:"🦕"},
  {rank:47, name:"あなた",           savings:null,  em:"🥚", isMe:true},
  {rank:128,name:"同年代平均",       savings:4200,  em:"📊", isAvg:true},
];

const DAY = ["日","月","火","水","木","金","土"];

function yen(n) { return "¥" + Math.round(n).toLocaleString(); }
function getMonster(xp) { let s=MONSTERS[0]; for(const m of MONSTERS) if(xp>=m.xp) s=m; return s; }
function getNextMonster(xp) { return MONSTERS.find(m=>m.xp>xp)||MONSTERS[MONSTERS.length-1]; }
function getReward(sv) { return [...REWARDS].reverse().find(r=>sv>=r.y)||REWARDS[0]; }
function getNextReward(sv) { return REWARDS.find(r=>r.y>sv)||null; }
function todayMissions() {
  const h = new Date().toDateString().split("").reduce((a,c)=>a*31+c.charCodeAt(0),0);
  return [MISSIONS[h%8], MISSIONS[(h+2)%8], MISSIONS[(h+5)%8]];
}
function drawGacha() {
  const roll = Math.random();
  if (roll < 0.03) return GACHA_POOL.find(g=>g.rarity==="SSR"&&g.id==="g8") || GACHA_POOL[7];
  if (roll < 0.08) return GACHA_POOL[6];
  if (roll < 0.25) return GACHA_POOL[Math.floor(Math.random()*2)+4];
  if (roll < 0.55) return GACHA_POOL[Math.floor(Math.random()*2)+2];
  return GACHA_POOL[Math.floor(Math.random()*2)];
}

/* ═══════════════════════ INIT DATA ═══════════════════════ */
function initData() {
  try { const r=localStorage.getItem(SK); if(r) return JSON.parse(r); } catch {}
  return {
    receipts: [
      {id:1,shop:"イオン",     amount:2840,category:"食費",  date:"3/18",items:"野菜・肉",dow:2,hour:14},
      {id:2,shop:"マツキヨ",   amount:980, category:"日用品",date:"3/19",items:"シャンプー",dow:3,hour:11},
      {id:3,shop:"サイゼリヤ", amount:1240,category:"外食",  date:"3/20",items:"家族ランチ",dow:4,hour:12},
      {id:4,shop:"業務スーパー",amount:3200,category:"食費", date:"3/21",items:"冷凍食品",dow:5,hour:16},
      {id:5,shop:"コンビニ",   amount:480, category:"その他",date:"3/18",items:"コーヒー",dow:2,hour:8},
      {id:6,shop:"コンビニ",   amount:520, category:"その他",date:"3/11",items:"お菓子",dow:2,hour:8},
    ],
    xp: 3200, savings: 3200, persona: "toxic",
    shopMem: {"イオン":"食費","コンビニ":"その他","サイゼリヤ":"外食","マツキヨ":"日用品"},
    completedMissions: [],
    shopList: [{id:1,txt:"牛乳",done:false},{id:2,txt:"卵",done:false},{id:3,txt:"洗剤",done:false}],
    inventory: [],
    aiComments: [
      {type:"warn",title:"習慣バレた😏",  text:"火曜の朝、毎週コンビニ寄ってるよね。月¥2,000以上飛んでるよ😏"},
      {type:"good",title:"外食減ってる！", text:"先月より外食¥1,400減。まあ悪くはないんじゃない？😏"},
      {type:"tip", title:"次の目標",       text:"あと¥320でスタバ1杯分になるよ。あとちょっとだよ😏"},
    ],
    streak: 3,
    lastLoginDate: "",
    loginBonusCollected: false,
    gachaTickets: 2,
    weekScore: 3200,
  };
}

function Spinner({s=18}) {
  return <div className="spin" style={{width:s,height:s,border:"2px solid #ffffff22",borderTop:"2px solid #f59e0b",borderRadius:"50%"}}/>;
}

/* ═══════════════════════ LOGO COMPONENT ═══════════════════════ */
function Logo({size=1}) {
  return (
    <div style={{display:"flex",alignItems:"center",gap:8*size,userSelect:"none"}}>
      <div style={{fontSize:28*size,lineHeight:1,filter:"drop-shadow(0 0 8px #f59e0b88)"}}>🦕</div>
      <div>
        <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:20*size,fontWeight:700,color:"#f59e0b",lineHeight:1,letterSpacing:-0.5*size}}>
          おサイフ怪獣
        </div>
        <div style={{fontSize:9*size,color:"#78716c",letterSpacing:1*size,marginTop:1}}>OSAIFU KAIJU</div>
      </div>
    </div>
  );
}

/* ═══════════════════════ MAIN APP ═══════════════════════ */
export default function App() {
  const [data, setData]           = useState(initData);
  const [tab, setTab]             = useState("home");
  const [form, setForm]           = useState({shop:"",amount:"",category:"食費",items:""});
  const [imgPrev, setImgPrev]     = useState(null);
  const [ocrLoad, setOcrLoad]     = useState(false);
  const [aiLoad, setAiLoad]       = useState(false);
  const [addOK, setAddOK]         = useState(false);
  const [xpPop, setXpPop]         = useState(null);
  const [lvModal, setLvModal]     = useState(null);
  const [gachaModal, setGachaModal] = useState(false);
  const [gachaResult, setGachaResult] = useState(null);
  const [gachaSpinning, setGachaSpinning] = useState(false);
  const [loginModal, setLoginModal] = useState(false);
  const [shareModal, setShareModal] = useState(false);
  const [alertMsg, setAlertMsg]   = useState(null);
  const [animSav, setAnimSav]     = useState(0);
  const [animXP, setAnimXP]       = useState(0);
  const [quickAmt, setQuickAmt]   = useState("");
  const fileRef = useRef();

  // Persist
  useEffect(() => { try { localStorage.setItem(SK, JSON.stringify(data)); } catch {} }, [data]);

  // Login bonus check
  useEffect(() => {
    const today = new Date().toDateString();
    if (data.lastLoginDate !== today) {
      const yesterday = new Date(); yesterday.setDate(yesterday.getDate()-1);
      const wasYesterday = data.lastLoginDate === yesterday.toDateString();
      setData(d => ({
        ...d,
        streak: wasYesterday ? d.streak+1 : 1,
        lastLoginDate: today,
        loginBonusCollected: false,
      }));
      setTimeout(() => setLoginModal(true), 600);
    }
  }, []);

  // Count-up on home
  useEffect(() => {
    if (tab !== "home") return;
    let sv=0, xv=0;
    const ts=data.savings/50, tx=data.xp/50;
    const t = setInterval(() => {
      sv=Math.min(sv+ts,data.savings); xv=Math.min(xv+tx,data.xp);
      setAnimSav(Math.round(sv)); setAnimXP(Math.round(xv));
      if(sv>=data.savings&&xv>=data.xp) clearInterval(t);
    }, 16);
    return () => clearInterval(t);
  }, [tab]);

  // Alert check
  useEffect(() => {
    if (!data.receipts.length) return;
    for (const alert of ALERTS) {
      if (alert.cond(data.receipts)) { setAlertMsg(alert.msg); break; }
    }
  }, [data.receipts.length]);

  const monster   = getMonster(data.xp);
  const nextMon   = getNextMonster(data.xp);
  const xpPct     = nextMon.xp > monster.xp ? Math.min(((data.xp-monster.xp)/(nextMon.xp-monster.xp))*100,100) : 100;
  const reward    = getReward(data.savings);
  const nextRw    = getNextReward(data.savings);
  const missions  = todayMissions();
  const bycat     = Object.keys(CATS).map(c=>({c,t:data.receipts.filter(r=>r.category===c).reduce((a,r)=>a+r.amount,0)})).filter(x=>x.t>0);
  const dayPat    = DAY.map((d,i)=>({d,t:data.receipts.filter(r=>r.dow===i).reduce((a,r)=>a+r.amount,0)}));
  const maxDay    = Math.max(...dayPat.map(x=>x.t),1);
  const totalSpend = data.receipts.reduce((a,r)=>a+r.amount,0);
  const avgNational = 4200;
  const rankingWithMe = RANKING.map(r => r.isMe ? {...r, savings:data.savings} : r);

  // Predicted overspend
  const dayOfMonth = new Date().getDate();
  const projectedMonthly = totalSpend * (30 / Math.max(dayOfMonth,1));
  const avgMonthlyBudget = 50000;
  const projectedOver = Math.max(projectedMonthly - avgMonthlyBudget, 0);

  /* ── Auto-learn ─────────────────────────────────────────── */
  useEffect(() => {
    if (!form.shop) return;
    const mem = data.shopMem[form.shop];
    if (mem && mem !== form.category) setForm(f=>({...f,category:mem}));
  }, [form.shop, data.shopMem]);

  /* ── Image OCR ──────────────────────────────────────────── */
  const handleFile = useCallback((file) => {
    if (!file) return;
    const r = new FileReader();
    r.onload = async (e) => {
      const url = e.target.result;
      setImgPrev(url);
      setOcrLoad(true);
      try {
        const b64 = url.split(",")[1];
        const res = await fetch("https://api.anthropic.com/v1/messages", {
          method:"POST", headers:{"Content-Type":"application/json"},
          body: JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:400,
            messages:[{role:"user",content:[
              {type:"image",source:{type:"base64",media_type:file.type||"image/jpeg",data:b64}},
              {type:"text",text:`レシートまたは支払い画面から読み取りJSONのみ（前置き不要）:
{"shop":"店名","amount":数値,"items":"品目3つ以内カンマ区切り","category":"食費|日用品|外食|交通費|その他"}
該当なし: {"error":"1"}`}
            ]}]
          })
        });
        const j = await res.json();
        const txt = j.content?.map(c=>c.text||"").join("")||"";
        const p = JSON.parse(txt.replace(/```json|```/g,"").trim());
        if (!p.error) setForm(f=>({...f,shop:p.shop||f.shop,amount:p.amount?String(p.amount):f.amount,items:p.items||f.items,category:p.category||f.category}));
        else alert("読み取れませんでした。");
      } catch { alert("エラーが発生しました"); }
      finally { setOcrLoad(false); }
    };
    r.readAsDataURL(file);
  }, []);

  /* ── Submit ─────────────────────────────────────────────── */
  const submit = useCallback(async () => {
    if (!form.shop || !form.amount) return;
    const amt = parseInt(form.amount);
    const now = new Date();
    const nr = {id:Date.now(),shop:form.shop,amount:amt,category:form.category,
      date:`${now.getMonth()+1}/${now.getDate()}`,items:form.items,dow:now.getDay(),hour:now.getHours()};
    const gainXP = Math.floor(amt*0.05)+15+(data.streak*3);
    const oldXP = data.xp;
    const newXP = oldXP+gainXP;
    const oldMon = getMonster(oldXP);
    const newMon = getMonster(newXP);
    const leveled = newMon.lv > oldMon.lv;
    const gainedTicket = Math.random() < 0.3;

    setData(d=>({...d,
      receipts:[nr,...d.receipts],
      savings:d.savings+Math.floor(amt*0.03),
      xp:newXP,
      weekScore:d.weekScore+gainXP,
      shopMem:{...d.shopMem,[form.shop]:form.category},
      gachaTickets:gainedTicket?d.gachaTickets+1:d.gachaTickets,
    }));

    setXpPop(`+${gainXP} XP${gainedTicket?" 🎰ガチャチケット+1":""}`);
    setTimeout(()=>setXpPop(null),2500);
    if (leveled) setTimeout(()=>setLvModal(newMon),800);

    // AI comment
    setAiLoad(true);
    try {
      const sum = [nr,...data.receipts].slice(0,8).map(r=>`${r.date} ${DAY[r.dow]}曜${r.hour}時 ${r.shop} ${r.category} ${yen(r.amount)}`).join("\n");
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:500,
          messages:[{role:"user",content:`主婦の支出記録:\n${sum}\n\n毒舌AIとして😏絵文字混じりに3つアドバイスJSONのみ（前置き不要）:
[{"type":"warn|good|tip","title":"8文字以内","text":"55文字以内、毒舌口調で"}]`}]
        })
      });
      const j = await res.json();
      const txt = j.content?.map(c=>c.text||"").join("")||"";
      const p = JSON.parse(txt.replace(/```json|```/g,"").trim());
      if (Array.isArray(p)) setData(d=>({...d,aiComments:p}));
    } catch {}
    finally { setAiLoad(false); }

    setAddOK(true);
    setForm({shop:"",amount:"",category:"食費",items:""});
    setImgPrev(null);
    setQuickAmt("");
    setTimeout(()=>{setAddOK(false);setTab("home");},1400);
  }, [form, data]);

  /* ── Quick submit ───────────────────────────────────────── */
  const quickSubmit = useCallback((shop) => {
    if (!quickAmt) return;
    const cat = data.shopMem[shop] || "その他";
    setForm({shop,amount:quickAmt,category:cat,items:""});
    setTimeout(()=>{
      const f={shop,amount:quickAmt,category:cat,items:""};
      const amt=parseInt(quickAmt);
      const now=new Date();
      const nr={id:Date.now(),shop,amount:amt,category:cat,
        date:`${now.getMonth()+1}/${now.getDate()}`,items:"",dow:now.getDay(),hour:now.getHours()};
      const gainXP=Math.floor(amt*0.05)+15;
      setData(d=>({...d,receipts:[nr,...d.receipts],savings:d.savings+Math.floor(amt*0.03),xp:d.xp+gainXP,weekScore:d.weekScore+gainXP,shopMem:{...d.shopMem,[shop]:cat}}));
      setXpPop(`+${gainXP} XP`);setTimeout(()=>setXpPop(null),2000);
      setQuickAmt("");
      setAlertMsg(null);
    },50);
  },[quickAmt,data.shopMem]);

  /* ── Mission complete ───────────────────────────────────── */
  const completeMission = useCallback((mid,xpg)=>{
    if(data.completedMissions.includes(mid))return;
    setData(d=>({...d,xp:d.xp+xpg,completedMissions:[...d.completedMissions,mid]}));
    setXpPop(`+${xpg} XP ミッション完了！🎉`);setTimeout(()=>setXpPop(null),2500);
  },[data.completedMissions]);

  /* ── Login bonus ────────────────────────────────────────── */
  const collectLoginBonus = useCallback(()=>{
    if(data.loginBonusCollected)return;
    const bonus = data.streak>=7?300:data.streak>=3?150:50;
    const tickets = data.streak>=7?2:data.streak>=3?1:0;
    setData(d=>({...d,xp:d.xp+bonus,gachaTickets:d.gachaTickets+tickets,loginBonusCollected:true}));
    setXpPop(`ログインボーナス +${bonus} XP${tickets ? ` 🎰×${tickets}` : ""}`);
    setTimeout(()=>setXpPop(null),3000);
    setLoginModal(false);
  },[data.streak,data.loginBonusCollected]);

  /* ── Gacha ──────────────────────────────────────────────── */
  const playGacha = useCallback(()=>{
    if(data.gachaTickets<=0)return;
    setGachaSpinning(true);
    setGachaResult(null);
    setData(d=>({...d,gachaTickets:d.gachaTickets-1}));
    setTimeout(()=>{
      const result=drawGacha();
      setData(d=>({...d,inventory:[...d.inventory,result.id]}));
      setGachaResult(result);
      setGachaSpinning(false);
    },2000);
  },[data.gachaTickets]);

  /* ── Share text ─────────────────────────────────────────── */
  const shareText = `【今月のおサイフ怪獣🦕】\n${monster.em} ${monster.nm}\n\n今月の節約: ${yen(data.savings)}\n${reward.ic} ${reward.l}分節約した！\n🔥 ${data.streak}日連続記録中\n\n全国${rankingWithMe.find(r=>r.isMe)?.rank || 47}位 / 同年代平均より${data.savings>avgNational?`+${yen(data.savings-avgNational)}上`:`${yen(avgNational-data.savings)}下`}\n\n#おサイフ怪獣 #節約 #主婦の節約術 #家計管理`;

  /* ════════════════════════ RENDER ════════════════════════ */
  const dark = "#1a0a2e";
  const mid  = "#241332";
  const card = "#2d1a40";
  const border = "#ffffff0f";
  const text1 = "#fef3c7";
  const text2 = "#a78bfa";
  const acc   = "#f59e0b";

  return (
    <>
      <style>{G}</style>
      <div style={{minHeight:"100vh",background:"#0d0817",display:"flex",justifyContent:"center"}}>
      <div style={{width:"100%",maxWidth:390,minHeight:"100vh",background:dark,position:"relative",paddingBottom:80,fontFamily:"'Noto Sans JP',sans-serif",color:text1,boxShadow:"0 0 100px rgba(245,158,11,0.15)"}}>

        {/* ─── XP POP ─── */}
        {xpPop&&<div className="pop-in" style={{position:"fixed",top:56,left:"50%",transform:"translateX(-50%)",background:"linear-gradient(135deg,#f59e0b,#d97706)",color:"#1c1200",fontWeight:700,fontSize:13,padding:"8px 18px",borderRadius:99,zIndex:500,whiteSpace:"nowrap",boxShadow:"0 4px 20px #f59e0b66"}}>{xpPop}</div>}

        {/* ─── LOGIN BONUS MODAL ─── */}
        {loginModal&&(
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400,padding:20}}>
            <div className="pop-in" style={{background:card,border:`1px solid ${acc}44`,borderRadius:28,padding:"36px 28px",textAlign:"center",maxWidth:320,width:"100%"}}>
              <div style={{fontSize:48,marginBottom:8}}>🎁</div>
              <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:20,fontWeight:700,color:acc,marginBottom:4}}>ログインボーナス！</div>
              <div style={{fontSize:13,color:"#78716c",marginBottom:20}}>
                🔥 {data.streak}日連続ログイン
              </div>
              <div style={{display:"flex",justifyContent:"center",gap:12,marginBottom:24}}>
                <div style={{background:"#1c1200",borderRadius:14,padding:"14px 20px",textAlign:"center"}}>
                  <div style={{fontSize:24,marginBottom:4}}>⭐</div>
                  <div style={{fontSize:18,fontWeight:700,color:acc}}>{data.streak>=7?300:data.streak>=3?150:50} XP</div>
                  <div style={{fontSize:10,color:"#78716c"}}>経験値</div>
                </div>
                {data.streak>=3&&(
                  <div style={{background:"#1a0533",borderRadius:14,padding:"14px 20px",textAlign:"center"}}>
                    <div style={{fontSize:24,marginBottom:4}}>🎰</div>
                    <div style={{fontSize:18,fontWeight:700,color:"#a78bfa"}}>×{data.streak>=7?2:1}</div>
                    <div style={{fontSize:10,color:"#78716c"}}>ガチャチケット</div>
                  </div>
                )}
              </div>
              <button onClick={collectLoginBonus} style={{width:"100%",padding:14,borderRadius:14,border:"none",background:`linear-gradient(135deg,${acc},#d97706)`,color:"#1c1200",fontSize:16,fontWeight:700,cursor:"pointer"}}>
                受け取る！
              </button>
            </div>
          </div>
        )}

        {/* ─── LEVEL UP MODAL ─── */}
        {lvModal&&(
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.9)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400}} onClick={()=>setLvModal(null)}>
            <div className="pop-in" style={{background:card,border:`2px solid ${acc}`,borderRadius:28,padding:"40px 32px",textAlign:"center",maxWidth:300,margin:16}}>
              <div style={{fontSize:80,lineHeight:1,marginBottom:8,filter:`drop-shadow(0 0 20px ${acc})`}}>{lvModal.em}</div>
              <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:11,color:"#78716c",marginBottom:4,letterSpacing:2}}>進化！</div>
              <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:24,fontWeight:700,color:acc}}>{lvModal.nm}</div>
              <div style={{fontSize:13,color:"#78716c",marginTop:4}}>{lvModal.desc}</div>
              <div style={{marginTop:20,padding:"10px",background:"#ffffff0a",borderRadius:12,fontSize:12,color:"#78716c"}}>タップして閉じる</div>
            </div>
          </div>
        )}

        {/* ─── GACHA MODAL ─── */}
        {gachaModal&&(
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400,padding:20}}>
            <div className="slide-up" style={{background:card,border:`1px solid #a78bfa44`,borderRadius:28,padding:"32px 24px",textAlign:"center",maxWidth:340,width:"100%"}}>
              <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:20,fontWeight:700,color:"#a78bfa",marginBottom:4}}>🎰 節約ガチャ</div>
              <div style={{fontSize:12,color:"#6b7280",marginBottom:20}}>チケット残り: {data.gachaTickets}枚</div>

              {!gachaResult&&!gachaSpinning&&(
                <div style={{marginBottom:20}}>
                  <div style={{fontSize:72,marginBottom:16}}>🎱</div>
                  <div style={{fontSize:13,color:"#6b7280",marginBottom:16}}>節約するとチケットが貯まる！</div>
                </div>
              )}

              {gachaSpinning&&(
                <div style={{marginBottom:20}}>
                  <div style={{fontSize:72,display:"inline-block",animation:"gachaSpin 2s ease-in-out"}}>✨</div>
                  <div style={{fontSize:13,color:"#a78bfa",marginTop:8}}>引いてる...</div>
                </div>
              )}

              {gachaResult&&!gachaSpinning&&(
                <div className="pop-in" style={{marginBottom:20}}>
                  <div style={{fontSize:80,marginBottom:8,filter:`drop-shadow(0 0 16px ${RARITY_COLOR[gachaResult.rarity]})`}}>{gachaResult.em}</div>
                  <div style={{display:"inline-block",background:RARITY_COLOR[gachaResult.rarity]+"22",border:`1px solid ${RARITY_COLOR[gachaResult.rarity]}`,borderRadius:99,padding:"3px 12px",fontSize:12,color:RARITY_COLOR[gachaResult.rarity],marginBottom:8,fontWeight:700}}>{gachaResult.rarity}</div>
                  <div style={{fontSize:18,fontWeight:700,color:text1}}>{gachaResult.nm}</div>
                  {gachaResult.rarity==="SSR"&&<div style={{fontSize:12,color:RARITY_COLOR.SSR,marginTop:4}}>✨ 超レア！おめでとう！</div>}
                </div>
              )}

              <div style={{display:"flex",gap:8,flexDirection:"column"}}>
                <button onClick={playGacha} disabled={data.gachaTickets<=0||gachaSpinning}
                  style={{width:"100%",padding:14,borderRadius:14,border:"none",background:data.gachaTickets>0?"linear-gradient(135deg,#7c3aed,#a78bfa)":"#ffffff11",color:data.gachaTickets>0?"#fff":"#334155",fontSize:15,fontWeight:700,cursor:data.gachaTickets>0?"pointer":"not-allowed",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                  {gachaSpinning?<><Spinner s={18}/> 引いてる...</>:`🎰 ガチャを引く（チケット×1）`}
                </button>
                <button onClick={()=>{setGachaModal(false);setGachaResult(null);}} style={{width:"100%",padding:12,borderRadius:12,border:"1px solid #ffffff11",background:"transparent",color:"#6b7280",fontSize:13,cursor:"pointer"}}>閉じる</button>
              </div>
            </div>
          </div>
        )}

        {/* ─── ALERT ─── */}
        {alertMsg&&(
          <div className="alert-pulse" style={{margin:"12px 16px 0",background:"#2d0a0a",border:"1px solid #ef444444",borderRadius:14,padding:"12px 14px",display:"flex",gap:10,alignItems:"flex-start"}}>
            <span style={{fontSize:18,flexShrink:0}}>😏</span>
            <div style={{flex:1}}>
              <div style={{fontSize:11,fontWeight:700,color:"#f87171",marginBottom:2}}>浪費アラート</div>
              <div style={{fontSize:12,color:"#fca5a5",lineHeight:1.6}}>{alertMsg}</div>
            </div>
            <button onClick={()=>setAlertMsg(null)} style={{background:"none",border:"none",color:"#6b7280",cursor:"pointer",fontSize:16,flexShrink:0}}>×</button>
          </div>
        )}

        {/* ─── SHARE MODAL ─── */}
        {shareModal&&(
          <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.88)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:400,padding:20}} onClick={()=>setShareModal(false)}>
            <div className="pop-in" style={{background:card,borderRadius:24,padding:20,width:"100%",maxWidth:340}} onClick={e=>e.stopPropagation()}>
              {/* Share card */}
              <div style={{background:"linear-gradient(135deg,#1c1200 0%,#2d1a00 50%,#1a0a2e 100%)",borderRadius:20,padding:"28px 20px",textAlign:"center",marginBottom:16,border:`1px solid ${acc}33`,position:"relative",overflow:"hidden"}}>
                <div style={{position:"absolute",top:-30,right:-30,width:120,height:120,borderRadius:"50%",background:`radial-gradient(circle,${acc}22,transparent)`}}/>
                <Logo size={0.9}/>
                <div className="float" style={{fontSize:60,lineHeight:1,margin:"16px 0 8px",filter:`drop-shadow(0 0 12px ${acc}66)`}}>{monster.em}</div>
                <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:13,color:`${acc}88`,marginBottom:2}}>{monster.nm} Lv.{monster.lv}</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:38,fontWeight:700,color:acc,letterSpacing:-1}}>{yen(data.savings)}</div>
                <div style={{fontSize:13,color:text1,marginTop:6}}>{reward.ic} {reward.l}分節約！</div>
                <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:12}}>
                  <div style={{background:"#ffffff0d",borderRadius:10,padding:"5px 12px",fontSize:11,color:acc}}>🔥 {data.streak}日連続</div>
                  <div style={{background:"#ffffff0d",borderRadius:10,padding:"5px 12px",fontSize:11,color:"#a78bfa"}}>全国{rankingWithMe.find(r=>r.isMe)?.rank||47}位</div>
                </div>
              </div>
              <button onClick={()=>{navigator.clipboard?.writeText(shareText).then(()=>alert("コピーしました！Xやインスタに貼ってね🔥")).catch(()=>alert(shareText));}} style={{width:"100%",padding:13,borderRadius:12,border:"none",background:`linear-gradient(135deg,${acc},#d97706)`,color:"#1c1200",fontSize:14,fontWeight:700,cursor:"pointer",marginBottom:8}}>
                📋 テキストをコピー
              </button>
              <button onClick={()=>setShareModal(false)} style={{width:"100%",padding:11,borderRadius:12,border:"1px solid #ffffff11",background:"transparent",color:"#6b7280",fontSize:13,cursor:"pointer"}}>閉じる</button>
            </div>
          </div>
        )}

        {/* ══════════ HOME TAB ══════════ */}
        {tab==="home"&&(
          <div>
            {/* Header */}
            <div style={{background:`linear-gradient(160deg,#0d0817 0%,#1a0a2e 60%,#241332 100%)`,padding:"14px 20px 28px",position:"relative",overflow:"hidden"}}>
              <div style={{position:"absolute",top:-50,right:-50,width:200,height:200,borderRadius:"50%",background:`radial-gradient(circle,${acc}11,transparent)`}}/>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
                <Logo />
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>setGachaModal(true)} style={{background:"#1a0533",border:"1px solid #a78bfa44",borderRadius:99,padding:"6px 12px",fontSize:12,color:"#a78bfa",cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                    🎰 {data.gachaTickets}枚
                  </button>
                  <div style={{background:"#1c1200",border:`1px solid ${acc}44`,borderRadius:99,padding:"6px 12px",fontSize:12,color:acc,display:"flex",alignItems:"center",gap:4}}>
                    🔥{data.streak}日
                  </div>
                </div>
              </div>

              {/* Monster */}
              <div style={{textAlign:"center"}}>
                <div className="float" style={{fontSize:80,lineHeight:1,filter:`drop-shadow(0 0 24px ${acc}55)`}}>{monster.em}</div>
                <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:18,fontWeight:700,color:acc,marginTop:6}}>{monster.nm}</div>
                <div style={{fontSize:12,color:"#78716c"}}>Lv.{monster.lv} · {animXP} XP · {monster.desc}</div>
                {/* XP bar */}
                <div style={{margin:"10px auto 0",width:"65%",height:6,background:"#ffffff0d",borderRadius:99,overflow:"hidden"}}>
                  <div style={{height:"100%",width:`${xpPct}%`,background:`linear-gradient(90deg,${acc},#fbbf24)`,borderRadius:99,transition:"width 1.2s ease"}}/>
                </div>
                <div style={{fontSize:10,color:"#4c3b00",marginTop:4}}>
                  {nextMon.lv>monster.lv?`次の進化まで ${yen(nextMon.xp-data.xp)} XP`:"最高レベル達成👑"}
                </div>
              </div>

              {/* Savings */}
              <div style={{textAlign:"center",marginTop:16}}>
                <div style={{fontSize:11,color:`${acc}88`,letterSpacing:2}}>今月の節約</div>
                <div style={{fontFamily:"'DM Mono',monospace",fontSize:46,fontWeight:700,color:acc,letterSpacing:-2,lineHeight:1}}>{yen(animSav)}</div>
                <div style={{fontSize:13,color:"#78716c",marginTop:2}}>{reward.ic} {reward.l}分貯まった！</div>
              </div>

              {/* Next reward */}
              {nextRw&&(
                <div style={{marginTop:12,background:"#ffffff05",borderRadius:14,padding:"10px 16px",border:`1px solid ${acc}22`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{fontSize:12,color:"#78716c"}}>次の目標</div>
                  <div style={{fontSize:13,color:text1,fontWeight:600}}>{nextRw.ic} {nextRw.l} まで {yen(nextRw.y-data.savings)}</div>
                </div>
              )}
            </div>

            {/* Future prediction alert */}
            {projectedOver > 0 && (
              <div style={{margin:"12px 16px 0",background:"#2d0a0a",border:"1px solid #ef444433",borderRadius:14,padding:"12px 14px"}}>
                <div style={{fontSize:11,fontWeight:700,color:"#f87171",marginBottom:2}}>📊 今月の予測</div>
                <div style={{fontSize:13,color:"#fca5a5"}}>このペースだと今月は予算より <span style={{fontWeight:700}}>{yen(projectedOver)}オーバー</span> する見込みです</div>
              </div>
            )}

            {/* Missions */}
            <div style={{padding:"16px 16px 0"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <div style={{fontSize:12,fontWeight:700,color:"#6b7280",letterSpacing:.5}}>📅 今日のミッション</div>
                <div style={{fontSize:11,color:"#4c3b00"}}>{missions.filter(m=>data.completedMissions.includes(m.id)).length}/{missions.length}</div>
              </div>
              {missions.map((m,i)=>{
                const done=data.completedMissions.includes(m.id);
                return(
                  <button key={m.id} onClick={()=>completeMission(m.id,m.xp)} className="fade-up" style={{animationDelay:`${i*60}ms`,width:"100%",display:"flex",alignItems:"center",gap:12,padding:"11px 13px",borderRadius:12,border:`1px solid ${done?`${acc}44`:border}`,background:done?"#1c120044":"#ffffff03",marginBottom:7,cursor:done?"default":"pointer",textAlign:"left",transition:"all .2s"}}>
                    <div style={{width:28,height:28,borderRadius:"50%",background:done?acc:"#ffffff0a",display:"flex",alignItems:"center",justifyContent:"center",fontSize:done?12:16,flexShrink:0,color:done?"#1c1200":"inherit"}}>{done?"✓":m.ic}</div>
                    <div style={{flex:1,fontSize:13,color:done?"#4c3b00":text1,textDecoration:done?"line-through":"none"}}>{m.txt}</div>
                    <div style={{fontSize:12,color:acc,fontFamily:"'DM Mono',monospace"}}>+{m.xp}XP</div>
                  </button>
                );
              })}
            </div>

            {/* AI comments */}
            <div style={{padding:"16px 16px 0"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#6b7280",letterSpacing:.5,marginBottom:10}}>😏 怪獣のひとこと</div>
              {aiLoad&&<div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 0",color:"#6b7280",fontSize:12}}><Spinner/> 分析中...</div>}
              {data.aiComments.map((c,i)=>(
                <div key={i} className="fade-up" style={{animationDelay:`${i*70}ms`,borderRadius:12,padding:"11px 13px",marginBottom:7,
                  background:c.type==="warn"?"#2d0a0a44":c.type==="good"?"#1c120044":"#1a053344",
                  borderLeft:`2.5px solid ${c.type==="warn"?"#f87171":c.type==="good"?acc:"#a78bfa"}`}}>
                  <div style={{fontSize:11,fontWeight:700,color:"#6b7280",marginBottom:2}}>{c.title}</div>
                  <div style={{fontSize:13,color:"#a8a29e",lineHeight:1.6}}>{c.text}</div>
                </div>
              ))}
            </div>

            {/* Ranking */}
            <div style={{padding:"16px 16px 0"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#6b7280",letterSpacing:.5,marginBottom:10}}>🏆 全国主婦ランキング</div>
              <div style={{background:"#ffffff03",border:`1px solid ${border}`,borderRadius:16,overflow:"hidden"}}>
                {rankingWithMe.map((r,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 14px",borderBottom:i<rankingWithMe.length-1?`1px solid ${border}`:"none",background:r.isMe?`${acc}0a`:"transparent"}}>
                    <div style={{width:28,textAlign:"center",fontSize:r.rank<=3?18:13,color:r.rank===1?acc:r.rank===2?"#94a3b8":r.rank===3?"#b45309":"#4c3b00",fontWeight:700,flexShrink:0}}>
                      {r.rank<=3?["🥇","🥈","🥉"][r.rank-1]:r.rank}
                    </div>
                    <div style={{fontSize:22,flexShrink:0}}>{r.em}</div>
                    <div style={{flex:1}}>
                      <div style={{fontSize:13,color:r.isMe?acc:r.isAvg?"#6b7280":text1,fontWeight:r.isMe?700:400}}>{r.name}</div>
                      {r.isAvg&&<div style={{fontSize:10,color:"#4c3b00"}}>同年代の平均値</div>}
                    </div>
                    <div style={{fontFamily:"'DM Mono',monospace",fontSize:14,color:r.isMe?acc:r.isAvg?"#6b7280":"#78716c",fontWeight:r.isMe?700:400}}>
                      {r.savings!==null?yen(r.savings):"---"}
                    </div>
                  </div>
                ))}
              </div>
              {data.savings > avgNational ? (
                <div style={{marginTop:8,fontSize:12,color:"#4ade80",background:"#052e1644",borderRadius:10,padding:"7px 12px"}}>
                  🎉 同年代平均より {yen(data.savings-avgNational)} 多く節約しています！
                </div>
              ) : (
                <div style={{marginTop:8,fontSize:12,color:"#f87171",background:"#2d0a0a44",borderRadius:10,padding:"7px 12px"}}>
                  平均まであと {yen(avgNational-data.savings)}。怪獣を育てよう！
                </div>
              )}
            </div>

            {/* Category */}
            <div style={{padding:"16px 16px 0"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#6b7280",letterSpacing:.5,marginBottom:10}}>カテゴリ別内訳</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {bycat.map(({c,t},i)=>(
                  <div key={c} className="fade-up" style={{animationDelay:`${i*50}ms`,background:CATS[c]?.bg,borderRadius:14,padding:"12px 13px",border:`1px solid ${CATS[c]?.c}22`}}>
                    <div style={{fontSize:20,marginBottom:3}}>{CATS[c]?.ic}</div>
                    <div style={{fontSize:11,color:"#6b7280"}}>{c}</div>
                    <div style={{fontSize:18,fontWeight:700,color:CATS[c]?.c,fontFamily:"'DM Mono',monospace"}}>{yen(t)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Day chart */}
            <div style={{padding:"16px 16px 0"}}>
              <div style={{fontSize:12,fontWeight:700,color:"#6b7280",letterSpacing:.5,marginBottom:10}}>📊 曜日別支出</div>
              <div style={{background:"#ffffff03",border:`1px solid ${border}`,borderRadius:14,padding:"14px"}}>
                <div style={{display:"flex",gap:4,alignItems:"flex-end",height:52}}>
                  {dayPat.map(({d,t})=>{
                    const h=t?Math.max((t/maxDay)*40,4):4;
                    const isMax=t===maxDay&&t>0;
                    return(
                      <div key={d} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                        <div style={{width:"100%",height:h,background:isMax?"#f87171":`${acc}44`,borderRadius:"3px 3px 0 0",transition:"height 1s ease"}}/>
                        <div style={{fontSize:10,color:isMax?"#f87171":"#4c3b00",fontWeight:isMax?700:400}}>{d}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Share */}
            <div style={{padding:"16px 16px 0"}}>
              <button onClick={()=>setShareModal(true)} style={{width:"100%",padding:13,borderRadius:14,border:`1px solid ${acc}44`,background:"#1c1200",color:acc,fontSize:14,fontWeight:700,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                📤 今月の怪獣をシェア
              </button>
            </div>
          </div>
        )}

        {/* ══════════ ADD TAB ══════════ */}
        {tab==="add"&&(
          <div style={{padding:"20px 20px 100px"}}>
            <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:20,fontWeight:700,color:acc,marginBottom:4}}>レシートを記録</div>
            <div style={{fontSize:12,color:"#6b7280",marginBottom:16}}>記録するたびに怪獣が成長するよ🦕</div>

            {addOK?(
              <div style={{textAlign:"center",padding:"56px 0"}}>
                <div className="pop-in" style={{fontSize:72,marginBottom:12}}>{monster.em}</div>
                <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:18,fontWeight:700,color:acc}}>記録完了！</div>
                <div style={{fontSize:13,color:"#6b7280",marginTop:4}}>怪獣が成長しました</div>
              </div>
            ):<>
              {/* Quick input */}
              <div style={{background:"#ffffff03",border:`1px solid ${border}`,borderRadius:16,padding:"14px",marginBottom:18}}>
                <div style={{fontSize:12,fontWeight:700,color:"#6b7280",marginBottom:10}}>⚡ 3秒クイック入力</div>
                <input type="number" placeholder="金額を入力" value={quickAmt} onChange={e=>setQuickAmt(e.target.value)}
                  style={{width:"100%",padding:"11px 14px",borderRadius:10,border:"1.5px solid #ffffff11",fontSize:16,color:text1,background:"#ffffff08",marginBottom:10}}/>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {QUICK_SHOPS.map(shop=>(
                    <button key={shop} onClick={()=>quickSubmit(shop)} disabled={!quickAmt}
                      style={{padding:"7px 12px",borderRadius:99,fontSize:12,border:`1px solid ${quickAmt?`${acc}44`:border}`,background:quickAmt?"#1c1200":"transparent",color:quickAmt?acc:"#4c3b00",cursor:quickAmt?"pointer":"not-allowed",transition:"all .15s"}}>
                      {shop}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image */}
              <div style={{marginBottom:16}}>
                <div style={{fontSize:12,fontWeight:700,color:"#6b7280",marginBottom:8}}>📷 レシート・PayPayスクショ</div>
                <div onClick={()=>fileRef.current?.click()} style={{border:`1.5px dashed ${acc}44`,borderRadius:14,padding:18,textAlign:"center",cursor:"pointer",background:imgPrev?"#000":"#1c1200",minHeight:100,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:6,position:"relative",overflow:"hidden"}}>
                  {imgPrev?<img src={imgPrev} alt="" style={{maxHeight:140,maxWidth:"100%",borderRadius:8,opacity:ocrLoad?.4:1}}/>
                  :<><div style={{fontSize:28}}>🧾</div><div style={{fontSize:13,color:acc,fontWeight:600}}>タップして選択</div><div style={{fontSize:11,color:"#6b7280"}}>AIが自動で読み取ります</div></>}
                  {ocrLoad&&<div style={{position:"absolute",inset:0,background:"rgba(0,0,0,0.65)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,borderRadius:12}}><Spinner s={26}/><div style={{color:acc,fontSize:13,fontWeight:600}}>読み取り中...</div></div>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{display:"none"}} onChange={e=>handleFile(e.target.files?.[0])}/>
              </div>

              {data.shopMem[form.shop]&&<div style={{fontSize:11,color:"#4ade80",background:"#052e1633",border:"1px solid #4ade8022",borderRadius:8,padding:"5px 10px",marginBottom:12}}>🧠 前回 {form.shop} → {data.shopMem[form.shop]}（自動設定）</div>}

              {[{label:"お店の名前",key:"shop",type:"text",ph:"例：イオン"},{label:"金額（円）",key:"amount",type:"number",ph:"例：1500"}].map(({label,key,type,ph})=>(
                <div key={key} style={{marginBottom:13}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#6b7280",marginBottom:6}}>{label}</div>
                  <input type={type} placeholder={ph} value={form[key]} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))}
                    style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1.5px solid #ffffff11",fontSize:15,color:text1,background:"#ffffff08"}}/>
                </div>
              ))}

              <div style={{marginBottom:13}}>
                <div style={{fontSize:12,fontWeight:700,color:"#6b7280",marginBottom:8}}>カテゴリ</div>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {Object.entries(CATS).map(([cat,{c,bg,ic}])=>(
                    <button key={cat} onClick={()=>setForm(f=>({...f,category:cat}))}
                      style={{padding:"7px 11px",borderRadius:99,fontSize:12,fontWeight:600,cursor:"pointer",border:`1.5px solid ${form.category===cat?c:"#ffffff11"}`,background:form.category===cat?bg:"transparent",color:form.category===cat?c:"#6b7280",transition:"all .15s"}}>
                      {ic} {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{marginBottom:18}}>
                <div style={{fontSize:12,fontWeight:700,color:"#6b7280",marginBottom:6}}>買ったもの（任意）</div>
                <input type="text" placeholder="例：野菜・お肉・お菓子" value={form.items} onChange={e=>setForm(f=>({...f,items:e.target.value}))}
                  style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1.5px solid #ffffff11",fontSize:15,color:text1,background:"#ffffff08"}}/>
              </div>

              <button onClick={submit} disabled={!form.shop||!form.amount||ocrLoad}
                style={{width:"100%",padding:15,borderRadius:14,border:"none",background:(!form.shop||!form.amount)?`${acc}22`:`linear-gradient(135deg,${acc},#d97706)`,color:(!form.shop||!form.amount)?"#4c3b00":"#1c1200",fontSize:16,fontWeight:700,cursor:(!form.shop||!form.amount)?"not-allowed":"pointer",boxShadow:(!form.shop||!form.amount)?"none":`0 4px 24px ${acc}44`,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
                {aiLoad?<><Spinner s={18}/> AIが分析中...</>:"記録する ＋XP🦕"}
              </button>
              <button onClick={()=>{if(window.confirm("全データを削除しますか？")){localStorage.removeItem(SK);setData(initData());setTab("home");}}}
                style={{width:"100%",marginTop:10,padding:11,borderRadius:12,border:"1px solid #ef444433",background:"transparent",color:"#ef4444",fontSize:13,cursor:"pointer"}}>
                データをリセット
              </button>
            </>}
          </div>
        )}

        {/* ══════════ SHOP LIST TAB ══════════ */}
        {tab==="list"&&(
          <div style={{padding:"20px 20px 100px"}}>
            <div style={{fontFamily:"'Kaisei Decol',serif",fontSize:20,fontWeight:700,color:acc,marginBottom:4}}>🛒 買い物リスト</div>
            <div style={{fontSize:12,color:"#6b7280",marginBottom:16}}>事前リストで衝動買いゼロに！</div>
            <div style={{display:"flex",gap:8,marginBottom:14}}>
              <input id="si" type="text" placeholder="追加する商品" onKeyDown={e=>{if(e.key==="Enter"){const el=document.getElementById("si");if(el&&el.value.trim()){setData(d=>({...d,shopList:[...d.shopList,{id:Date.now(),txt:el.value.trim(),done:false}]}));el.value="";}}}}
                style={{flex:1,padding:"11px 14px",borderRadius:12,border:"1.5px solid #ffffff11",fontSize:14,color:text1,background:"#ffffff08"}}/>
              <button onClick={()=>{const el=document.getElementById("si");if(el&&el.value.trim()){setData(d=>({...d,shopList:[...d.shopList,{id:Date.now(),txt:el.value.trim(),done:false}]}));el.value="";}}}
                style={{padding:"11px 16px",borderRadius:12,border:"none",background:acc,color:"#1c1200",fontWeight:700,cursor:"pointer",fontSize:14}}>追加</button>
            </div>
            {data.shopList.map((item,i)=>(
              <div key={item.id} className="fade-up" style={{animationDelay:`${i*40}ms`,display:"flex",alignItems:"center",gap:12,padding:"12px 13px",background:"#ffffff03",border:`1px solid ${border}`,borderRadius:13,marginBottom:8}}>
                <button onClick={()=>setData(d=>({...d,shopList:d.shopList.map(x=>x.id===item.id?{...x,done:!x.done}:x)}))}
                  style={{width:24,height:24,borderRadius:"50%",border:`2px solid ${item.done?acc:"#ffffff22"}`,background:item.done?acc:"transparent",display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",flexShrink:0,color:item.done?"#1c1200":"transparent",fontSize:13}}>✓</button>
                <div style={{flex:1,fontSize:14,color:item.done?"#4c3b00":text1,textDecoration:item.done?"line-through":"none"}}>{item.txt}</div>
                <button onClick={()=>setData(d=>({...d,shopList:d.shopList.filter(x=>x.id!==item.id)}))} style={{background:"none",border:"none",color:"#4c3b00",cursor:"pointer",fontSize:18}}>×</button>
              </div>
            ))}
            {data.shopList.some(x=>x.done)&&(
              <button onClick={()=>setData(d=>({...d,shopList:d.shopList.filter(x=>!x.done)}))} style={{width:"100%",padding:11,borderRadius:12,border:`1px solid ${border}`,background:"transparent",color:"#6b7280",fontSize:13,cursor:"pointer",marginTop:6}}>完了済みをクリア</button>
            )}
          </div>
        )}

        {/* ══════════ NAV ══════════ */}
        <div style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:390,background:"rgba(26,10,46,0.97)",backdropFilter:"blur(20px)",borderTop:`1px solid ${border}`,display:"flex",justifyContent:"space-around",padding:"10px 0 24px",zIndex:40}}>
          {[{id:"home",ic:"🦕",lb:"ホーム"},{id:"add",ic:"📝",lb:"記録"},{id:"list",ic:"🛒",lb:"リスト"},{id:"gacha_",ic:"🎰",lb:"ガチャ"}].map(({id,ic,lb})=>(
            <button key={id} onClick={()=>id==="gacha_"?setGachaModal(true):setTab(id)}
              style={{display:"flex",flexDirection:"column",alignItems:"center",gap:3,background:"none",border:"none",cursor:"pointer",color:tab===id?acc:"#4c3b00",fontSize:11,fontWeight:tab===id?700:400,transition:"color .2s"}}>
              <span style={{fontSize:22}}>{ic}</span>{lb}
            </button>
          ))}
        </div>
      </div>
      </div>
    </>
  );
}