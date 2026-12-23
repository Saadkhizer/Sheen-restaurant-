"use client";
/* ============================================================================
   rev26: CategoryBand v2 — a calm colour band above every menu category.
   One heading, one dish, one gentle movement: the dish drifts up a little while
   you scroll past. The spinning, the flying lemons and chillies and the giant
   outline numbers of rev22 are gone. Rollback: git show 7b48ad8:<this file>
   ========================================================================== */
import {useRef} from "react";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import s from "./CategoryBand.module.css";

/* image, width/height ratio, and "cut" for photos whose bottom edge is cropped:
   those sit on the floor of the band so the crop is never visible */
const DISH={
 mains:{img:"dish-formal",r:1.137},
 deals:{img:"dish-beef",r:1.876},
 sides:{img:"band-sides",r:1.025},
 drinks:{img:"band-drinks",r:.966},
 cookies:{img:"band-cookies",r:1.007,cut:true,fade:true},
 extras:{img:"dish-sauces",r:1.749},
 "ice-cream":{img:"band-ice-cream",r:.955,cut:true},
};
const PAL=[["#073f3b","#fff8ef"],["#f04d17","#fff8ef"],["#087b73","#fff8ef"],["#dcece5","#073f3b"]];

export default function CategoryBand({group,index}){
 const reduce=useReducedMotion();
 const ref=useRef(null);
 const {scrollYProgress}=useScroll({target:ref,offset:["start end","end start"]});
 const dish=DISH[group.slug]||null;
 const y=useTransform(scrollYProgress,[0,1],dish?.cut?[26,0]:[34,-34]);
 const [bg,ink]=PAL[index%PAL.length];
 const count=group.menu_items.length;
 return <div ref={ref} className={s.band} style={{"--bg":bg,"--ink":ink}}>
  <div className={"container "+s.inner}>
   <h2 className={s.title}>{group.name}</h2>
   <p className={s.count}>{count} {count===1?"item":"items"}</p>
   {dish&&<motion.div className={s.dish+(dish.cut?" "+s.cut:"")+(dish.fade?" "+s.fade:"")} style={{y:reduce?0:y,"--r":dish.r}} aria-hidden="true">
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={"/images/cut/"+dish.img+".webp"} alt="" loading="lazy"/>
   </motion.div>}
  </div>
 </div>;
}
/* /rev26 */
