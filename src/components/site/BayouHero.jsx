"use client";
/* ============================================================================
   rev15: BayouHero — colour-block hero carousel for Sheen
   ----------------------------------------------------------------------------
   Inspired by the "bold headline + floating food + colour panels" restaurant
   hero style. Everything is built from Sheen's own assets (real ingredient
   cut-outs, real shop photos) and Sheen's own palette (teal / orange / cream).

   • 5 slides, auto-advance (progress dot), pause button, arrows, swipe on touch
   • Each slide: big condensed headline (line-by-line reveal), hero cut-out that
     floats, ingredient chips drifting with mouse parallax (desktop), rounded
     shop-photo card, rotating "Bahria Enclave" badge
   • Reduced-motion: no autoplay, no float / parallax, only simple fades
   Rollback: in src/app/page.js swap <BayouHero/> back to <ShawarmaStory/>.
   ========================================================================== */
import {useState,useRef,useCallback} from "react";
import Link from "next/link";
import {AnimatePresence,motion,useMotionValue,useReducedMotion,useSpring,useTransform} from "framer-motion";
import Icon from "./Icon";
import s from "./BayouHero.module.css";

const ING={
 bread:{src:"/images/story/bread.webp",label:"House bread"},
 chicken:{src:"/images/story/chicken.webp",label:"Grilled chicken"},
 pickles:{src:"/images/story/pickles.webp",label:"Pickles"},
 garlic:{src:"/images/story/garlic.webp",label:"Garlic sauce"},
 hummus:{src:"/images/story/hummus.webp",label:"Hummus"},
};

/* rev15: slide content — edit copy / images here, nothing else needs touching */
const SLIDES=[
 {id:"big",tone:"cream",kicker:"Bahria Enclave, Islamabad",lines:["Big on","Shawarma."],accent:1,
  copy:"Meet your kind of wrap. Chicken, beef, house bread and all the good stuff in between.",
  hero:{src:"/images/story/wrap.webp",w:900,h:1012,kind:"wrap",alt:"The Formal Sheen shawarma wrap"},
  photo:{src:"/images/story/exterior.webp",alt:"Sheen shop front on a Bahria Enclave street"},
  bits:[{ing:"bread",x:6,y:10,size:92,depth:1.4,rot:-12},{ing:"pickles",x:84,y:72,size:84,depth:-1.2,rot:10}]},
 {id:"bread",tone:"teal",kicker:"01 · House bread",lines:["Baked","to warm."],accent:1,
  copy:"Soft, toasted on the grill and wrapped around everything we love.",
  hero:{...ING.bread,w:420,h:420,kind:"plate",alt:"Fresh house bread"},
  bits:[{ing:"chicken",x:10,y:66,size:96,depth:1.5,rot:8},{ing:"garlic",x:82,y:12,size:78,depth:-1.4,rot:-6}]},
 {id:"chicken",tone:"orange",kicker:"02 · Grilled chicken",lines:["Grilled","to golden."],accent:1,
  copy:"Marinated, stacked and carved off the spit, juicy in every bite.",
  hero:{...ING.chicken,w:420,h:420,kind:"plate",alt:"Grilled chicken"},
  bits:[{ing:"pickles",x:8,y:14,size:86,depth:1.3,rot:-10},{ing:"bread",x:84,y:70,size:92,depth:-1.5,rot:12}]},
 {id:"sauce",tone:"mint",kicker:"04 · Garlic sauce",lines:["Sauced to","perfection."],accent:1,
  copy:"Creamy garlic sauce and smooth hummus, the finish that makes it a Sheen.",
  hero:{...ING.garlic,w:420,h:420,kind:"plate",alt:"Garlic sauce"},
  bits:[{ing:"hummus",x:84,y:14,size:92,depth:-1.4,rot:8},{ing:"pickles",x:8,y:68,size:80,depth:1.2,rot:-8}]},
 {id:"order",tone:"peach",kicker:"Signature · Formal Sheen",lines:["Stacked","to order."],accent:1,
  copy:"Pick your wrap, make it yours and have it ready when you are.",
  hero:{src:"/images/story/wrap.webp",w:900,h:1012,kind:"wrap",alt:"The Formal Sheen shawarma wrap"},
  photo:{src:"/images/story/inside.webp",alt:"Inside the Sheen dining room"},
  bits:[{ing:"garlic",x:7,y:68,size:84,depth:1.4,rot:-6},{ing:"chicken",x:86,y:58,size:88,depth:-1.3,rot:10}],priceChip:true},
];

const ease=[.22,1,.36,1];
const SLIDE_MS=6500;

/* ingredient chip: floats, reacts to mouse parallax (px,py are motion values) */
function Bit({bit,px,py,reduce,i}){
 const ing=ING[bit.ing];
 const tx=useTransform(px,v=>v*bit.depth*18);
 const ty=useTransform(py,v=>v*bit.depth*14);
 return <motion.div className={s.bit} style={{left:bit.x+"%",top:bit.y+"%",width:bit.size,x:tx,y:ty}}
  initial={reduce?{opacity:0}:{opacity:0,scale:.3,rotate:bit.rot*3}}
  animate={reduce?{opacity:1}:{opacity:1,scale:1,rotate:bit.rot}}
  exit={reduce?{opacity:0}:{opacity:0,scale:.4}}
  transition={{duration:.7,ease,delay:.35+i*.12}}>
  <motion.div animate={reduce?undefined:{y:[0,-12,0]}} transition={{duration:4.5+i,repeat:Infinity,ease:"easeInOut",delay:i*.6}}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={ing.src} alt="" width={420} height={420} draggable={false}/>
   <span className={s.chip}>{ing.label}</span>
  </motion.div>
 </motion.div>;
}

export default function BayouHero({price}){
 const reduce=useReducedMotion();
 const [index,setIndex]=useState(0);
 const [dir,setDir]=useState(1);
 const [paused,setPaused]=useState(false); /* manual pause button */
 const [hover,setHover]=useState(false);   /* hover / focus pause */
 const stage=useRef(null);
 const mx=useMotionValue(0),my=useMotionValue(0);
 const px=useSpring(mx,{stiffness:70,damping:18}),py=useSpring(my,{stiffness:70,damping:18});
 const slide=SLIDES[index];
 const go=useCallback((to,d)=>{setDir(d??(to>index?1:-1));setIndex((to+SLIDES.length)%SLIDES.length);},[index]);
 const next=()=>go(index+1,1),prev=()=>go(index-1,-1);
 const onMove=e=>{if(reduce||!stage.current)return;const r=stage.current.getBoundingClientRect();mx.set((e.clientX-r.left)/r.width-.5);my.set((e.clientY-r.top)/r.height-.5);};
 const autoplayOff=paused||hover||reduce;
 const y0=reduce?{opacity:0}:{opacity:0,y:"110%"};

 return <section className={s.hero} data-tone={slide.tone} aria-roledescription="carousel" aria-label="Sheen highlights"
  onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setHover(true)} onBlur={()=>setHover(false)}>
  <h1 className={s.srOnly}>Sheen Shawarma, big on shawarma in Bahria Enclave, Islamabad</h1>

  {/* colour block behind the art — wipes in per slide */}
  <AnimatePresence initial={false} custom={dir}>
   <motion.div key={"block-"+slide.id} className={s.block} aria-hidden="true"
    initial={reduce?{opacity:0}:{opacity:1,clipPath:dir>0?"inset(0 0 0 100%)":"inset(0 100% 0 0)"}}
    animate={reduce?{opacity:1}:{opacity:1,clipPath:"inset(0 0 0 0%)"}}
    exit={reduce?{opacity:0}:{opacity:0}}
    transition={{duration:.8,ease}}/>
  </AnimatePresence>

  <div className={"container "+s.inner}>
   {/* ----- text column ----- */}
   <div className={s.text}>
    <AnimatePresence mode="wait" initial={false}>
     <motion.div key={"t-"+slide.id} role="group" aria-roledescription="slide" aria-label={(index+1)+" of "+SLIDES.length}
      initial="in" animate="show" exit="out">
      <motion.p className={s.kicker} variants={{in:{opacity:0,x:-16},show:{opacity:1,x:0,transition:{duration:.5,ease}},out:{opacity:0,transition:{duration:.2}}}}>
       <Icon name="pin" size={15}/>{slide.kicker}
      </motion.p>
      <p className={s.headline} role="heading" aria-level={2}>
       {slide.lines.map((line,li)=><span className={s.line} key={line}>
        <motion.span className={li===slide.accent?s.accent:undefined}
         variants={{in:y0,show:{opacity:1,y:0,transition:{duration:.75,ease,delay:.08+li*.1}},out:{opacity:0,y:reduce?0:"-60%",transition:{duration:.25}}}}>{line}</motion.span>
       </span>)}
      </p>
      <motion.p className={s.copy} variants={{in:{opacity:0,y:14},show:{opacity:1,y:0,transition:{duration:.6,ease,delay:.35}},out:{opacity:0,transition:{duration:.2}}}}>{slide.copy}</motion.p>
      <motion.div className={s.ctas} variants={{in:{opacity:0,y:14},show:{opacity:1,y:0,transition:{duration:.6,ease,delay:.45}},out:{opacity:0,transition:{duration:.2}}}}>
       <Link href="/menu" className={"button "+s.cta}>Explore the menu <Icon name="arrow" size={17}/></Link>
       <Link href="/menu" className={s.ghost}>Build your order</Link>
       {slide.priceChip&&price&&<span className={s.price}>Formal Sheen · {price}</span>}
      </motion.div>
     </motion.div>
    </AnimatePresence>
   </div>

   {/* ----- art stage ----- */}
   <div className={s.stage} ref={stage} onMouseMove={onMove}
    onMouseLeave={()=>{mx.set(0);my.set(0);}}>
    <AnimatePresence mode="popLayout" initial={false} custom={dir}>
     <motion.div key={"a-"+slide.id} className={s.art}
      drag={reduce?false:"x"} dragConstraints={{left:0,right:0}} dragElastic={.18}
      onDragEnd={(_,info)=>{if(info.offset.x<-60)next();else if(info.offset.x>60)prev();}}>
      {slide.photo&&<motion.div className={s.photo}
       initial={reduce?{opacity:0}:{opacity:0,x:dir*80,rotate:dir*6}} animate={reduce?{opacity:1}:{opacity:1,x:0,rotate:-3}}
       exit={reduce?{opacity:0}:{opacity:0,x:-dir*60}} transition={{duration:.8,ease}}>
       {/* eslint-disable-next-line @next/next/no-img-element */}
       <img src={slide.photo.src} alt={slide.photo.alt} draggable={false}/>
      </motion.div>}

      <motion.div className={s.heroWrap+" "+(slide.hero.kind==="plate"?s.plate:s.wrap)}
       initial={reduce?{opacity:0}:{opacity:0,y:90,scale:.82,rotate:dir*-10}} animate={reduce?{opacity:1}:{opacity:1,y:0,scale:1,rotate:0}}
       exit={reduce?{opacity:0}:{opacity:0,y:-70,scale:.92,rotate:dir*8}} transition={{duration:.9,ease}}>
       <motion.div animate={reduce?undefined:{y:[0,-16,0],rotate:slide.hero.kind==="plate"?[0,4,0]:[0,-1.5,0]}} transition={{duration:6,repeat:Infinity,ease:"easeInOut"}}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slide.hero.src} alt={slide.hero.alt} width={slide.hero.w} height={slide.hero.h} draggable={false} fetchPriority={index===0?"high":undefined}/>
       </motion.div>
       <span className={s.heroGlow} aria-hidden="true"/>
      </motion.div>

      {slide.bits.map((b,i)=><Bit key={slide.id+b.ing} bit={b} px={px} py={py} reduce={reduce} i={i}/>)}
     </motion.div>
    </AnimatePresence>

    {/* rotating badge */}
    <div className={s.badge} aria-hidden="true">
     <svg viewBox="0 0 120 120" className={reduce?undefined:s.spinBadge}>
      <defs><path id="bayouCircle" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0"/></defs>
      <text><textPath href="#bayouCircle">FRESH DAILY • BAHRIA ENCLAVE • SHWN •</textPath></text>
     </svg>
     <span>SH<br/>WN</span>
    </div>
   </div>
  </div>

  {/* ----- controls ----- */}
  <div className={"container "+s.controlsRow}>
   <div className={s.dots} role="tablist" aria-label="Choose slide">
    {SLIDES.map((sl,i)=><button key={sl.id} role="tab" aria-selected={i===index} aria-label={"Slide "+(i+1)}
     className={s.dot+(i===index?" "+s.dotOn:"")} onClick={()=>go(i)}>
     {i===index&&<span key={"p-"+index+(autoplayOff?"off":"on")} className={s.dotFill}
      style={{animationDuration:SLIDE_MS+"ms",animationPlayState:autoplayOff?"paused":"running"}}
      onAnimationEnd={()=>{if(!autoplayOff)next();}}/>}
    </button>)}
   </div>
   <div className={s.arrows}>
    <button type="button" onClick={()=>setPaused(p=>!p)} aria-label={paused?"Play slideshow":"Pause slideshow"} className={s.ctrl}>
     {paused||reduce
      ?<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M4 2.5v11l9-5.5z"/></svg>
      :<svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M3.5 2h3v12h-3zM9.5 2h3v12h-3z"/></svg>}
    </button>
    <button type="button" onClick={prev} aria-label="Previous slide" className={s.ctrl}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3 5 8l5 5"/></svg></button>
    <button type="button" onClick={next} aria-label="Next slide" className={s.ctrl}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 3 5 5-5 5"/></svg></button>
   </div>
  </div>
 </section>;
}
/* /rev15 */
