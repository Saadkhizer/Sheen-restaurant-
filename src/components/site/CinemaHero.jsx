"use client";
/* ============================================================================
   rev16: CinemaHero — scroll-scrubbed cinematic food hero for Sheen
   ----------------------------------------------------------------------------
   One continuous 15-second food film (3 shots) that plays as you scroll:
     01 THE WRAP  — the wrap opens, its ingredients float apart and re-wrap
     02 THE CUT   — camera glides into the grilled-chicken filling
     03 THE SAUCE — creamy garlic sauce pours over the wrap
   The film is made from Sheen's own ingredient photos (AI image-to-video),
   stitched into /public/video/story-d.mp4 (desktop) and story-m.mp4 (phone).
   Both files are all-keyframe so seeking while scrolling stays smooth.

   • Scroll position -> video.currentTime (smoothed with a little easing)
   • Big condensed chapter text fades in per shot, HUD counter + progress rail
   • Reduced-motion: no scrubbing, poster frame + all copy stacked & readable
   Rollback: in src/app/page.js swap <CinemaHero/> for <BayouHero/> (or
   <ShawarmaStory/>); delete nothing else.
   ========================================================================== */
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import Icon from "./Icon";
import s from "./CinemaHero.module.css";

/* rev16: chapter copy — edit freely */
const CHAPTERS=[
 {no:"01",tag:"The wrap",lines:["Open it","up."],copy:"House bread, grilled chicken, pickles, garlic sauce and hummus, every layer in one wrap.",stat:["05","ingredients"]},
 {no:"02",tag:"The cut",lines:["Stacked to","the edge."],copy:"Grilled chicken and pickles packed in tight, juicy in every bite.",stat:["01","wrap, no shortcuts"]},
 {no:"03",tag:"The sauce",lines:["Sauced to","perfection."],copy:"Creamy garlic sauce poured the Sheen way. This is the one you came for.",stat:["01","signature Sheen"],cta:true},
];
const N=CHAPTERS.length;

function Chapter({c,i,p}){
 /* each chapter owns a third of the scroll; fade in/out at its edges */
 const a=i/N,b=(i+1)/N,e=.045;
 const opacity=useTransform(p,[a,a+e,b-e,b],[i===0?1:0,1,1,i===N-1?1:0]);
 const y=useTransform(p,[a,a+e,b-e,b],[i===0?0:34,0,0,i===N-1?0:-34]);
 const events=useTransform(opacity,v=>v>.5?"auto":"none");
 return <motion.div className={s.chapter} style={{opacity,y,pointerEvents:events}} aria-hidden={false}>
  <p className={s.kicker}><span>//</span> {c.no} · {c.tag}</p>
  <p className={s.headline} role="heading" aria-level={2}>
   <span>{c.lines[0]}</span><span className={s.accent}>{c.lines[1]}</span>
  </p>
  <p className={s.copy}>{c.copy}</p>
  <div className={s.row}>
   <div className={s.stat}><b>{c.stat[0]}</b><span>{c.stat[1]}</span></div>
   {c.cta&&<Link href="/menu" className={"button "+s.cta}>Order the Formal Sheen <Icon name="arrow" size={17}/></Link>}
  </div>
 </motion.div>;
}

export default function CinemaHero({price}){
 const reduce=useReducedMotion();
 const section=useRef(null),video=useRef(null);
 const [ready,setReady]=useState(false);
 const [chapter,setChapter]=useState(0);
 const {scrollYProgress}=useScroll({target:section,offset:["start start","end end"]});
 /* rev17: the next section slides OVER the pinned film during the last ~16% of the scroll,
    so the film itself finishes at 84% of the raw scroll progress */
 const p=useTransform(scrollYProgress,[0,.84],[0,1],{clamp:true});

 /* pick the phone or desktop film once, on mount (phones: smaller file) */
 const [src,setSrc]=useState(null);
 useEffect(()=>{setSrc(window.matchMedia("(max-width:899px)").matches?"/video/story-m.mp4":"/video/story-d.mp4");},[]);

 /* scroll -> currentTime, eased every animation frame */
 useEffect(()=>{
  const v=video.current;if(!v||!src||reduce)return;
  let raf=0,cur=0,dur=0;
  const onMeta=()=>{dur=v.duration||0;setReady(true);};
  v.addEventListener("loadedmetadata",onMeta);
  if(v.readyState>=1)onMeta();
  /* some browsers only decode after a play/pause kick */
  const kick=v.play&&v.play();if(kick&&kick.then)kick.then(()=>v.pause()).catch(()=>{});
  const tick=()=>{
   if(dur){
    const want=Math.min(dur-.04,Math.max(0,p.get()*dur));
    cur+=(want-cur)*.14;
    if(Math.abs(v.currentTime-cur)>.012)v.currentTime=cur;
   }
   raf=requestAnimationFrame(tick);
  };
  raf=requestAnimationFrame(tick);
  return()=>{cancelAnimationFrame(raf);v.removeEventListener("loadedmetadata",onMeta);};
 },[src,reduce,p]);

 /* HUD: current chapter number */
 useEffect(()=>p.on("change",v=>setChapter(Math.min(N-1,Math.floor(v*N)))),[p]);
 const rail=useTransform(p,[0,1],["0%","100%"]);
 const hint=useTransform(p,[0,.05],[1,0]);

 /* reduced motion: static poster + all copy readable, no scroll hijack */
 if(reduce){
  return <section className={s.static} aria-label="Sheen story">
   <h1 className={s.srOnly}>Sheen Shawarma, big on shawarma in Bahria Enclave, Islamabad</h1>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src="/video/poster.webp" alt="A Sheen shawarma wrap" className={s.staticImg}/>
   <div className={"container "+s.staticCopy}>
    {CHAPTERS.map(c=><div key={c.no}>
     <p className={s.kicker}><span>//</span> {c.no} · {c.tag}</p>
     <p className={s.headline} role="heading" aria-level={2}><span>{c.lines[0]}</span><span className={s.accent}>{c.lines[1]}</span></p>
     <p className={s.copy}>{c.copy}</p>
    </div>)}
    <Link href="/menu" className={"button "+s.cta}>Order the Formal Sheen <Icon name="arrow" size={17}/></Link>
   </div>
  </section>;
 }

 return <section ref={section} className={s.hero} aria-label="Sheen story, scroll to play">
  <h1 className={s.srOnly}>Sheen Shawarma, big on shawarma in Bahria Enclave, Islamabad</h1>
  <div className={s.sticky}>
   {/* film */}
   <div className={s.film}>
    <video ref={video} className={s.video+(ready?" "+s.videoOn:"")} src={src||undefined} poster="/video/poster.webp"
     muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true"/>
    <div className={s.shade} aria-hidden="true"/>
   </div>

   {/* HUD */}
   <div className={"container "+s.hud} aria-hidden="true">
    <span className={s.hudLeft}>SHWN <i/> Formal Sheen{price?" · "+price:""}</span>
    <span className={s.hudRight}>{CHAPTERS[chapter].no} <i/> 0{N}</span>
   </div>

   {/* chapters */}
   <div className={"container "+s.stack}>
    {CHAPTERS.map((c,i)=><Chapter key={c.no} c={c} i={i} p={p}/>)}
   </div>

   {/* scroll cue + progress rail */}
   <motion.div className={s.cue} style={{opacity:hint}} aria-hidden="true"><span>Scroll</span><i/></motion.div>
   <div className={s.rail} aria-hidden="true"><motion.span style={{width:rail}}/></div>
  </div>
 </section>;
}
/* /rev16 */
