"use client";
/* ============================================================================
   rev19: ScrollCompanion v2 — the "Sheen sticker" that rides the whole page
   ----------------------------------------------------------------------------
   Brand-kit first (see design-and-templates): instead of repeating one AI photo,
   the companion is a small BRAND OBJECT built only from Sheen's own tokens:
     • a disc whose colour follows the section (teal / orange / deep teal / orange)
     • a ring of text that spins with the scroll: SHEEN · SHAWARMA & MORE · BAHRIA ENCLAVE
     • a centre that CHANGES per section: wrap (picks) -> "DEALS" spark -> wrap
       (signature) -> map pin (find us)
     • a caption chip that changes too: Pick yours / Bring the crew / The signature / Come find us
   No extra photos, no circles of random food. position:fixed, pointer-events:none.
   Rollback: delete <ScrollCompanion/> in src/app/page.js.
   ========================================================================== */
import {useEffect,useState} from "react";
import {motion,useReducedMotion,useScroll,useSpring,useTransform} from "framer-motion";
import Icon from "./Icon";

/* rev19: per-section stop — selector, side, disc colour, centre layer, caption (edit freely) */
const STOPS=[
 {sel:"#picks",side:"R",color:"#087b73",layer:"wrap",label:"Pick yours",rot:-8},
 {sel:".deals-section",side:"L",color:"#073f3b",layer:"deal",label:"Bring the crew",rot:8},
 {sel:".signature-section",side:"R",color:"#f04d17",layer:"wrap",label:"The signature",rot:-8},
 {sel:"#find",side:"L",color:"#f04d17",layer:"pin",label:"Come find us",rot:8},
];
const LAYERS=["wrap","deal","pin"];
const SPRING={stiffness:90,damping:22,mass:.6};
const RING="SHEEN · SHAWARMA & MORE · BAHRIA ENCLAVE · ";

export default function ScrollCompanion(){
 const reduce=useReducedMotion();
 const {scrollY}=useScroll();
 const [k,setK]=useState(null);

 useEffect(()=>{
  if(reduce)return;
  const measure=()=>{
   const vh=window.innerHeight,vw=window.innerWidth,phone=vw<900;
   const d=phone?92:Math.min(168,Math.max(140,vw*.11));
   const sy=window.scrollY;
   const pos=el=>{const r=el.getBoundingClientRect();return {top:r.top+sy,h:r.height};};
   const cover=document.querySelector(".sheen-cover");
   if(!cover)return;
   const cTop=pos(cover).top;
   const right=vw-d-(phone?8:14),left=phone?8:14;   /* fully on screen, hugging the edge */
   const yMid=(vh-d)/2+(phone?vh*.16:0);
   const first=STOPS.find(s=>document.querySelector(s.sel))||STOPS[0];
   const pts=[
    {s:cTop-vh*.5,x:vw*.7,y:vh*.95,r:-40,o:0,stop:-1,c:first.color},
    {s:cTop-vh*.1,x:right,y:vh*.7,r:-20,o:1,stop:-1,c:first.color},
   ];
   STOPS.forEach((st,i)=>{
    const el=document.querySelector(st.sel);if(!el)return;
    const p=pos(el);
    pts.push({s:p.top+p.h*.5-vh*.5,x:st.side==="R"?right:left,y:yMid,r:st.rot,o:1,stop:i,c:st.color});
   });
   const max=document.documentElement.scrollHeight-vh;
   const last=pts[pts.length-1];
   pts.push({s:Math.max(last.s+vh*.4,max),x:last.x,y:vh*.78,r:0,o:0,stop:-1,c:last.c});
   const clean=[];pts.forEach(p=>{if(!clean.length||p.s>clean[clean.length-1].s+8)clean.push(p);});
   setK({pts:clean,d});
  };
  measure();
  const t=setTimeout(measure,900),t2=setTimeout(measure,2500);
  window.addEventListener("resize",measure);
  return()=>{clearTimeout(t);clearTimeout(t2);window.removeEventListener("resize",measure);};
 },[reduce]);

 if(reduce||!k)return null;
 return <Rig k={k} scrollY={scrollY}/>;
}

function Rig({k,scrollY}){
 const S=k.pts.map(p=>p.s),d=k.d;
 const mk=key=>k.pts.map(p=>p[key]);
 const x=useSpring(useTransform(scrollY,S,mk("x")),SPRING);
 const y=useSpring(useTransform(scrollY,S,mk("y")),SPRING);
 const tilt=useSpring(useTransform(scrollY,S,mk("r")),SPRING);
 const op=useTransform(scrollY,S,mk("o"));
 const color=useTransform(scrollY,S,mk("c"));
 const ringSpin=useTransform(scrollY,v=>v*.22);            /* ring turns with the scroll */
 /* centre layers + caption: each fades in only at its own stop(s) */
 const lay={};
 LAYERS.forEach(L=>{lay[L]=useTransform(scrollY,S,k.pts.map(p=>p.stop>=0&&STOPS[p.stop].layer===L?1:0));});
 const caps=STOPS.map((st,i)=>useTransform(scrollY,S,k.pts.map(p=>p.stop===i?1:0)));
 const font=d*.085;
 return <div aria-hidden="true" style={{position:"fixed",inset:0,zIndex:30,pointerEvents:"none"}}>
  <motion.div style={{position:"absolute",left:0,top:0,x,y,width:d,height:d,opacity:op,rotate:tilt,willChange:"transform"}}>
   {/* disc */}
   <motion.div style={{position:"absolute",inset:0,borderRadius:"50%",background:color,boxShadow:"0 18px 40px rgb(0 0 0 / .28), inset 0 0 0 3px rgb(255 248 239 / .28)"}}/>
   {/* spinning ring text */}
   <motion.svg viewBox="0 0 200 200" width={d} height={d} style={{position:"absolute",inset:0,rotate:ringSpin}}>
    <defs><path id="sheenRing" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/></defs>
    <text fill="#fff8ef" style={{fontFamily:"var(--font-heading),sans-serif",fontWeight:800,fontSize:19,letterSpacing:"3.2px"}}>
     <textPath href="#sheenRing" textLength="498">{RING}</textPath>
    </text>
   </motion.svg>
   {/* centre: wrap pops out of the disc */}
   <motion.img src="/images/story/wrap.webp" alt="" width={d*.82} height={d*.92} style={{position:"absolute",left:d*.09,top:d*.04,opacity:lay.wrap,filter:"drop-shadow(0 12px 14px rgb(0 0 0 / .35))",rotate:-8}}/>
   <motion.div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",opacity:lay.deal,color:"#fff8ef",textAlign:"center"}}>
    <div><Icon name="spark" size={d*.2}/><div style={{fontFamily:"var(--font-heading),sans-serif",fontWeight:800,fontSize:d*.2,lineHeight:.9,marginTop:4}}>DEALS</div></div>
   </motion.div>
   <motion.div style={{position:"absolute",inset:0,display:"grid",placeItems:"center",opacity:lay.pin,color:"#fff8ef"}}>
    <Icon name="pin" size={d*.36}/>
   </motion.div>
   {/* caption chip (counter-rotated so it stays level) */}
   {STOPS.map((st,i)=><motion.div key={st.label} style={{position:"absolute",left:"50%",top:d+8,translateX:"-50%",opacity:caps[i],rotate:useTransform(tilt,v=>-v),whiteSpace:"nowrap",background:"#fff8ef",color:"#073f3b",borderRadius:999,padding:`${font*.45}px ${font*1.1}px`,fontSize:Math.max(11,font*.8),fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",boxShadow:"0 8px 20px rgb(0 0 0 / .2)"}}>{st.label}</motion.div>)}
  </motion.div>
 </div>;
}
/* /rev19 */
