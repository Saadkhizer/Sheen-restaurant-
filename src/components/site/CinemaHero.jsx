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
   • Big condensed headline changes with each shot
   • Reduced-motion: no scrubbing, poster frame + all copy stacked & readable
   Rollback: in src/app/page.js swap <CinemaHero/> for <BayouHero/> (or
   <ShawarmaStory/>); delete nothing else.
   ========================================================================== */
import {useEffect,useRef,useState,useSyncExternalStore} from "react";
import Link from "next/link";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import Icon from "./Icon";
import OpenStatus from "./OpenStatus";
import s from "./CinemaHero.module.css";

/* rev26: the first screen now says what this is (shawarma, Bahria Enclave), if
   Sheen is open, and carries the order button from the first pixel. The film-set
   labels (01/03 counter, "05 ingredients", "// 02 the cut") are gone. */
const CHAPTERS=[
 {lines:["Big on","shawarma."],copy:"Grilled chicken, pickles, garlic sauce and hummus, wrapped in our house bread."},
 {lines:["Stacked to","the edge."],copy:"Grilled chicken and pickles packed in tight, all the way to the last bite."},
 {lines:["Sauced to","perfection."],copy:"Creamy garlic sauce, poured the Sheen way."},
];
const N=CHAPTERS.length;

/* One headline is always fully visible: it switches with the film shot instead of
   fading with the scroll, so the screen never rests on an empty headline. */
function Chapter({c,on}){
 return <div className={s.chapter} data-on={on} aria-hidden={!on}>
  <p className={s.headline} role="heading" aria-level={2}>
   <span>{c.lines[0]}</span> <span className={s.accent}>{c.lines[1]}</span>
  </p>
  <p className={s.copy}>{c.copy}</p>
 </div>;
}

function Actions(){
 return <div className={s.row}>
  <Link href="/menu" className={"button "+s.cta}>See the menu <Icon name="arrow" size={17}/></Link>
  <Link href="/menu#deals" className={"button "+s.ghost}>Deals</Link>
 </div>;
}

export default function CinemaHero(){
 const reduce=useReducedMotion();
 const section=useRef(null),video=useRef(null);
 const [ready,setReady]=useState(false);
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

 /* which headline belongs to the current scroll position. Read straight from the
    scroll value, so it is also right after a refresh in the middle of the film. */
 const chapter=useSyncExternalStore(
  notify=>p.on("change",notify),
  ()=>Math.min(N-1,Math.floor(p.get()*N)),
  ()=>0,
 );
 const hint=useTransform(p,[0,.05],[1,0]);

 /* reduced motion: static poster + all copy readable, no scroll hijack */
 if(reduce){
  return <section className={s.static} aria-label="Sheen story">
   <h1 className={s.srOnly}>Sheen Shawarma, big on shawarma in Bahria Enclave, Islamabad</h1>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src="/video/poster.webp" alt="A Sheen shawarma wrap" className={s.staticImg}/>
   <div className={"container "+s.staticCopy}>
    <div>
     <p className={s.kicker}>Shawarma in Bahria Enclave, Islamabad</p>
     <p className={s.headline} role="heading" aria-level={2}><span>{CHAPTERS[0].lines[0]}</span> <span className={s.accent}>{CHAPTERS[0].lines[1]}</span></p>
     <p className={s.copy}>{CHAPTERS[0].copy}</p>
     <Actions/>
     <OpenStatus className={s.status}/>
    </div>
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

   {/* copy: the place, the headline (changes with the film), order buttons, open/closed */}
   <div className={"container "+s.stack}>
    <div className={s.block}>
     <p className={s.kicker}>Shawarma in Bahria Enclave, Islamabad</p>
     <div className={s.chapters}>
      {CHAPTERS.map((c,i)=><Chapter key={c.lines[0]} c={c} on={i===chapter}/>)}
     </div>
     <Actions/>
     <OpenStatus className={s.status}/>
    </div>
   </div>

   <motion.div className={s.cue} style={{opacity:hint}} aria-hidden="true"><i/></motion.div>
  </div>
 </section>;
}
/* /rev16 */
