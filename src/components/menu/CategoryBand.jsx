"use client";
/* ============================================================================
   rev22: CategoryBand — every menu category opens with a full-bleed colour band
   ----------------------------------------------------------------------------
   Replaces the plain "Mains 09" heading. The band is a Sheen colour block (cycles
   teal / orange / mid-teal / mint), the big heading slides in on scroll, and a
   transparent cut-out of one of that category's own items rises through the band
   and spills over its bottom edge onto the cards (parallax + slow tilt), with
   a Unsplash lemon/tomato/chilli drifting beside it. So the whole menu page moves,
   not just the top showcase. Rollback: put the old <div className="category-heading">
   back in MenuExplorer.jsx (see the rev22 comment there).
   ========================================================================== */
import {useRef} from "react";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import s from "./CategoryBand.module.css";

const DISH={mains:"band-mains",deals:"band-deals",sides:"band-sides",drinks:"band-drinks",cookies:"band-cookies",extras:"band-extras","ice-cream":"band-ice-cream"};
const GARNISH=["lemon","chili","tomato2","tomato"];
/* bg, ink, accent */
const PAL=[
 ["#073f3b","#fff8ef","#ff641f"],
 ["#f04d17","#fff8ef","#073f3b"],
 ["#087b73","#fff8ef","#ffb27a"],
 ["#dcece5","#073f3b","#f04d17"],
];

export default function CategoryBand({group,index}){
 const reduce=useReducedMotion();
 const ref=useRef(null);
 const {scrollYProgress}=useScroll({target:ref,offset:["start end","end start"]});
 const dishY=useTransform(scrollYProgress,[0,.45,1],[90,0,-70]);
 const dishR=useTransform(scrollYProgress,[0,.5,1],[-16,-2,12]);
 const dishS=useTransform(scrollYProgress,[0,.4,1],[.75,1,.96]);
 const gY=useTransform(scrollYProgress,[0,1],[40,-150]);
 const gR=useTransform(scrollYProgress,[0,1],[-30,80]);
 const hX=useTransform(scrollYProgress,[.05,.38],[-70,0]);
 const hO=useTransform(scrollYProgress,[.05,.3],[0,1]);
 const [bg,ink,acc]=PAL[index%PAL.length];
 const dish=DISH[group.slug]||null;
 const g=GARNISH[index%GARNISH.length];
 const n=String(index+1).padStart(2,"0");
 const st={"--bg":bg,"--ink":ink,"--acc":acc};
 return <div ref={ref} className={s.band} style={st}>
  <div className={"container "+s.inner}>
   <motion.div style={reduce?undefined:{x:hX,opacity:hO}} className={s.head}>
    <p className={s.kicker}><span>//</span> {n} · {String(group.menu_items.length).padStart(2,"0")} {group.menu_items.length===1?"item":"items"}</p>
    <h2 className={s.title}>{group.name}</h2>
   </motion.div>
  </div>
  <span className={s.big} aria-hidden="true">{n}</span>
  {dish&&<motion.div className={s.dish} style={reduce?undefined:{y:dishY,rotate:dishR,scale:dishS}} aria-hidden="true">
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={"/images/cut/"+dish+".webp"} alt=""/>
  </motion.div>}
  <motion.div className={s.garnish} style={reduce?undefined:{y:gY,rotate:gR}} aria-hidden="true">
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={"/images/cut/"+g+".webp"} alt=""/>
  </motion.div>
 </div>;
}
/* /rev22 */
