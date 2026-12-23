"use client";
/* ============================================================================
   rev26: MenuShowcase v3 — the three signature wraps, one after the other
   ----------------------------------------------------------------------------
   Kept from rev21: the pinned stage, the colour blocks, the cut-out dish that
   rises into place, the next dish wiping up over the last one.
   Removed because it got in the way of the food: the price that counted up (it
   showed wrong prices while scrolling), the spinning ring text, the outline
   numbers, the 01/03 labels, the chips that repeated the description, and most
   of the floating garnish. The stage is also a third shorter, and "See the full
   menu" skips it.
   Reduced motion: stacked cards, no pinning. Rollback: remove <MenuShowcase/>
   from MenuExplorer.jsx.
   ========================================================================== */
import {useMemo,useRef,useState} from "react";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import {useCart} from "@/lib/cart";
import {rupees} from "@/lib/money";
import Icon from "@/components/site/Icon";
import ItemModal from "./ItemModal";
import s from "./MenuShowcase.module.css";

const G={lemon:"/images/cut/lemon.webp",tomato:"/images/cut/tomato.webp",chili:"/images/cut/chili.webp"};

/* palette, dish, one garnish each (desktop l/t, phone ml/mt in %, w px, k = drift speed) */
const PICKS=[
 {slug:"formal-sheen",img:"/images/cut/dish-formal.webp",ratio:1.137,dw:"min(40vw,600px)",
  A:"#073f3b",B:"#f04d17",inkD:"#fff8ef",accD:"#ff641f",btnD:"#f04d17",inkM:"#fff8ef",accM:"#073f3b",btnM:"#073f3b",
  garnish:[{src:G.lemon,l:91,t:24,w:110,k:.6,ml:88,mt:9}]},
 {slug:"af-sheen",img:"/images/cut/dish-af.webp",ratio:2.036,dw:"min(48vw,740px)",
  A:"#fff8ef",B:"#087b73",inkD:"#073f3b",accD:"#bb350d",btnD:"#f04d17",inkM:"#fff8ef",accM:"#ffb27a",btnM:"#f04d17",
  garnish:[{src:G.tomato,l:88,t:80,w:120,k:.6,ml:88,mt:7}]},
 {slug:"beef-sheen",img:"/images/cut/dish-beef.webp",ratio:1.876,dw:"min(50vw,780px)",
  A:"#f04d17",B:"#073f3b",inkD:"#fff8ef",accD:"#073f3b",btnD:"#073f3b",inkM:"#fff8ef",accM:"#ff641f",btnM:"#f04d17",
  garnish:[{src:G.chili,l:86,t:82,w:150,k:.6,ml:84,mt:7}]},
];

function Garnish({g,u}){
 const y=useTransform(u,[0,1],[0,-g.k*110]);
 const r=useTransform(u,[0,1],[0,g.k*30]);
 return <div className={s.gOuter} style={{"--l":g.l+"%","--t":g.t+"%","--ml":g.ml+"%","--mt":g.mt+"%","--w":g.w+"px"}}>
  <motion.div style={{y,rotate:r}}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={g.src} alt="" className={s.garnish} style={{animationDelay:-g.k*2+"s"}}/>
  </motion.div>
 </div>;
}

function Scene({d,i,n,p,onPick}){
 const a=i/n,b=(i+1)/n;
 /* wipe-in: scene i>0 slides up over the previous one just before its own turn */
 const wipe=useTransform(p,[Math.max(0,a-.075),a+.02],[0,1],{clamp:true});
 const clip=useTransform(wipe,v=>i===0?"inset(0% 0 0 0)":"inset("+(100-v*100)+"% 0 0 0)");
 const content=useTransform(wipe,[.55,1],[i===0?1:0,1]);   /* first scene is visible from the very first pixel */
 const u=useTransform(p,[Math.max(0,a-.06),b],[0,1],{clamp:true});
 const dishY=useTransform(u,[0,.18,.85,1],[i===0?"0%":"30%","0%","-2%","-8%"]);
 const dishR=useTransform(u,[0,.2,1],[-9,-2,3]);
 const dishS=useTransform(u,[0,.18,1],[i===0?1:.86,1,.97]);
 const vars={"--A":d.A,"--B":d.B,"--inkD":d.inkD,"--accD":d.accD,"--btnD":d.btnD,"--inkM":d.inkM,"--accM":d.accM,"--btnM":d.btnM,zIndex:i+1,clipPath:clip,WebkitClipPath:clip};
 return <motion.div className={s.scene} style={vars}>
  <div className={s.blockB} aria-hidden="true"/>
  {/* garnish behind the dish */}
  {d.garnish.slice(0,3).map((g,k)=><Garnish key={k} g={g} u={u}/>)}
  <motion.div className={s.dishBox} style={{opacity:content,y:dishY,rotate:dishR,scale:dishS,"--dw":d.dw,"--ratio":d.ratio}}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={d.img} alt={d.item.name} className={s.dish}/>
  </motion.div>
  <motion.div className={"container "+s.copyOuter} style={{opacity:content}}>
   <div className={s.copy}>
    <p className={s.kicker}>{i===0?"The one to start with":i===1?"Chicken and sausage":"For the beef crowd"}</p>
    <h2 className={s.name}>{d.item.name.split(" ").map((w,k,arr)=>k===arr.length-1?<span key={k} className={s.accent}>{w}</span>:<span key={k}>{w} </span>)}</h2>
    <p className={s.desc}>{d.item.description}</p>
    <div className={s.row}>
     <strong className={s.price}>{rupees(d.item.price_paisa)}</strong>
     <button className={"button "+s.cta} onClick={()=>onPick(d.item)} disabled={!d.item.is_available}>Choose &amp; add <Icon name="arrow" size={17}/></button>
    </div>
    <a href="#full-menu" className={s.skip}>See the full menu</a>
   </div>
  </motion.div>
 </motion.div>;
}

export default function MenuShowcase({groups}){
 const reduce=useReducedMotion();
 const {open}=useCart();
 const [pick,setPick]=useState(null);
 const [sheetOpen,setSheetOpen]=useState(false); /* rev24 */
 const dishes=useMemo(()=>{
  const all=groups.flatMap(g=>g.menu_items||[]);
  return PICKS.map(p=>({...p,item:all.find(i=>i.slug===p.slug)})).filter(d=>d.item);
 },[groups]);
 const section=useRef(null);
 const {scrollYProgress}=useScroll({target:section,offset:["start start","end end"]});
 const n=dishes.length;
 if(!n)return null;
 /* rev24: one dialog PER DISH (key). ItemModal remembers its selected product, so
    without the key "Choose & add" on AF or Beef put a Formal Sheen in the bag. */
 const sheetItem=pick||dishes[0].item;
 const openSheet=item=>{setPick(item);setSheetOpen(true);};
 const modal=<ItemModal key={sheetItem.id} item={sheetItem} open={sheetOpen} onClose={added=>{setSheetOpen(false);if(added)setTimeout(open,260);}}/>;
 /* /rev24 */

 if(reduce){
  return <section className={s.static} aria-label="Sheen mains">
   {dishes.map((d,i)=><article key={d.slug} className={s.sCard} style={{background:d.A,color:d.inkD}}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={d.img} alt={d.item.name}/>
    <div className="container"><h2 className={s.name}>{d.item.name}</h2><p className={s.desc}>{d.item.description}</p>
    <div className={s.row}><strong className={s.price}>{rupees(d.item.price_paisa)}</strong><button className={"button "+s.cta} style={{"--btnD":d.btnD}} onClick={()=>openSheet(d.item)}>Choose &amp; add</button></div></div>
   </article>)}
   {modal}
  </section>;
 }

 return <section ref={section} className={s.wrap} style={{height:n*70+30+"svh"}} aria-label="Sheen mains, scroll to explore">
  <div className={s.sticky}>
   {dishes.map((d,i)=><Scene key={d.slug} d={d} i={i} n={n} p={scrollYProgress} onPick={openSheet}/>)}
  </div>
  {modal}
 </section>;
}
/* /rev26 */
