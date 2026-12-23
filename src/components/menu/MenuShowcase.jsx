"use client";
/* ============================================================================
   rev21: MenuShowcase v2 — colour-block "dish flies through the page" menu
   ----------------------------------------------------------------------------
   Reference: the BAYOU-style site — a cut-out dish straddles two colour blocks,
   garnish drifts around it, and the next dish wipes in over the last one.
   One pinned stage. As you scroll, each Sheen main arrives as its own scene:
     • a colour-block backdrop in Sheen's palette; the next scene WIPES up over it
     • a transparent cut-out of the dish riding the block edge, rising, tilting
     • fresh garnish (lemon, tomato, chilli — Unsplash, cut out) drifting on a
       slower layer for depth, plus a ring badge that turns with the scroll
     • name, ingredient chips (from the live description), counting price and a
       real "Choose & add" button (same item dialog + cart as the menu cards)
   Dish photos are Sheen's own items cut out of their menu shots; the garnish
   are free-to-use Unsplash photos (Unsplash License), background-removed.
   Reduced motion: stacked cards, no pinning. Rollback: remove <MenuShowcase/>
   from MenuExplorer.jsx.
   ========================================================================== */
import {useEffect,useMemo,useRef,useState} from "react";
import {motion,useReducedMotion,useScroll,useTransform} from "framer-motion";
import {useCart} from "@/lib/cart";
import {rupees} from "@/lib/money";
import Icon from "@/components/site/Icon";
import ItemModal from "./ItemModal";
import s from "./MenuShowcase.module.css";

const G={lemon:"/images/cut/lemon.webp",tomato:"/images/cut/tomato.webp",tomato2:"/images/cut/tomato2.webp",chili:"/images/cut/chili.webp"};

/* rev21: scenes — palette, dish, garnish (desktop l/t, phone ml/mt in %, w px, k = parallax speed) */
const PICKS=[
 {slug:"formal-sheen",tag:"The Formal",img:"/images/cut/formal.webp",ratio:1.134,dw:"min(40vw,600px)",
  A:"#073f3b",B:"#f04d17",inkD:"#fff8ef",accD:"#ff641f",btnD:"#f04d17",inkM:"#fff8ef",accM:"#073f3b",btnM:"#073f3b",
  garnish:[{src:G.lemon,l:50,t:20,w:120,k:1,ml:8,mt:10},{src:G.chili,l:91,t:76,w:170,k:1.6,ml:80,mt:30},{src:G.tomato2,l:42,t:80,w:130,k:.7,ml:70,mt:8}]},
 {slug:"af-sheen",tag:"The AF",img:"/images/cut/af.webp",ratio:2.17,dw:"min(54vw,820px)",
  A:"#fff8ef",B:"#087b73",inkD:"#073f3b",accD:"#f04d17",btnD:"#073f3b",inkM:"#fff8ef",accM:"#ffb27a",btnM:"#f04d17",
  garnish:[{src:G.tomato,l:90,t:72,w:130,k:1.2,ml:84,mt:6},{src:G.lemon,l:38,t:82,w:110,k:.8,ml:6,mt:8},{src:G.chili,l:60,t:12,w:160,k:1.8,ml:64,mt:30}]},
 {slug:"beef-sheen",tag:"The Beef",img:"/images/cut/beef.webp",ratio:1.88,dw:"min(52vw,800px)",
  A:"#f04d17",B:"#073f3b",inkD:"#fff8ef",accD:"#073f3b",btnD:"#073f3b",inkM:"#fff8ef",accM:"#ff641f",btnM:"#f04d17",
  garnish:[{src:G.lemon,l:90,t:70,w:125,k:1.1,ml:82,mt:8},{src:G.tomato2,l:40,t:82,w:140,k:.8,ml:6,mt:26},{src:G.chili,l:62,t:88,w:170,k:1.7,ml:58,mt:6}]},
];

function chips(desc=""){
 const hasBread=/house bread/i.test(desc);
 const parts=desc.replace(/\s+in our house bread/i,"").split(/,| and /i).map(x=>x.trim()).filter(Boolean).slice(0,5);
 const out=parts.map(x=>x.charAt(0).toUpperCase()+x.slice(1));
 if(hasBread)out.push("House bread");
 return out.slice(0,6);
}

function Chip({text,u,at}){
 const o=useTransform(u,[at,at+.07],[0,1]);
 const y=useTransform(u,[at,at+.07],[14,0]);
 return <motion.li style={{opacity:o,y}}>{text}</motion.li>;
}
function Garnish({g,u}){
 const y=useTransform(u,[0,1],[0,-g.k*150]);
 const r=useTransform(u,[0,1],[0,g.k*70]);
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
 const dishY=useTransform(u,[0,.18,.85,1],["38%","0%","-3%","-12%"]);
 const dishR=useTransform(u,[0,.2,1],[-16,-3,8]);
 const dishS=useTransform(u,[0,.18,1],[.78,1,.94]);
 const ringR=useTransform(u,[0,1],[0,200]);
 const price=useTransform(u,[.12,.34],[i===0?d.item.price_paisa/100:d.item.price_paisa*.6/100,d.item.price_paisa/100]);
 const priceText=useTransform(price,v=>"Rs "+Math.round(v).toLocaleString("en-PK"));
 const list=chips(d.item.description);
 const vars={"--A":d.A,"--B":d.B,"--inkD":d.inkD,"--accD":d.accD,"--btnD":d.btnD,"--inkM":d.inkM,"--accM":d.accM,"--btnM":d.btnM,zIndex:i+1,clipPath:clip,WebkitClipPath:clip};
 return <motion.div className={s.scene} style={vars}>
  <div className={s.blockB} aria-hidden="true"/>
  {/* garnish behind the dish */}
  {d.garnish.slice(0,3).map((g,k)=><Garnish key={k} g={g} u={u}/>)}
  <motion.div className={s.dishBox} style={{opacity:content,y:dishY,rotate:dishR,scale:dishS,"--dw":d.dw,"--ratio":d.ratio}}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={d.img} alt={d.item.name} className={s.dish}/>
  </motion.div>
  {/* turning ring badge */}
  <motion.svg className={s.ring} viewBox="0 0 200 200" aria-hidden="true" style={{rotate:ringR,opacity:content}}>
   <defs><path id={"ring"+i} d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"/></defs>
   <text style={{fontFamily:"var(--font-heading),sans-serif",fontWeight:800,fontSize:19,letterSpacing:"3px",fill:"currentColor"}}><textPath href={"#ring"+i} textLength="486">FRESH OFF THE GRILL · SHEEN · </textPath></text>
  </motion.svg>
  <motion.div className={"container "+s.copyOuter} style={{opacity:content}}>
   <div className={s.copy}>
    <p className={s.kicker}><span>//</span> {String(i+1).padStart(2,"0")} · {d.tag}</p>
    <h2 className={s.name}>{d.item.name.split(" ").map((w,k,arr)=>k===arr.length-1?<span key={k} className={s.accent}>{w}</span>:<span key={k}>{w} </span>)}</h2>
    <p className={s.desc}>{d.item.description}</p>
    <ul className={s.chips} aria-label="Ingredients">{list.map((c,k)=><Chip key={c} text={c} u={u} at={.04+k*.045}/>)}</ul>
    <div className={s.row}>
     <motion.strong className={s.price}>{priceText}</motion.strong>
     <button className={"button "+s.cta} onClick={()=>onPick(d.item)} disabled={!d.item.is_available}>Choose &amp; add <Icon name="arrow" size={17}/></button>
    </div>
   </div>
  </motion.div>
  <span className={s.big} aria-hidden="true">{String(i+1).padStart(2,"0")}</span>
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
 const [cur,setCur]=useState(0);
 useEffect(()=>scrollYProgress.on("change",v=>setCur(Math.min(n-1,Math.max(0,Math.floor((v+.04)*n))))),[scrollYProgress,n]);
 const rail=useTransform(scrollYProgress,[0,1],["0%","100%"]);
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
    <div className="container"><p className={s.kicker}><span>//</span> {String(i+1).padStart(2,"0")} · {d.tag}</p><h2 className={s.name}>{d.item.name}</h2><p className={s.desc}>{d.item.description}</p>
    <div className={s.row}><strong className={s.price}>{rupees(d.item.price_paisa)}</strong><button className={"button "+s.cta} style={{"--btnD":d.btnD}} onClick={()=>openSheet(d.item)}>Choose &amp; add</button></div></div>
   </article>)}
   {modal}
  </section>;
 }

 return <section ref={section} className={s.wrap} style={{height:n*100+40+"svh"}} aria-label="Sheen mains, scroll to explore">
  <div className={s.sticky}>
   {dishes.map((d,i)=><Scene key={d.slug} d={d} i={i} n={n} p={scrollYProgress} onPick={openSheet}/>)}
   <div className={"container "+s.hud} style={{color:dishes[cur].inkD}} aria-hidden="true"><span>SHWN <i/> The Sheens</span><span>{String(cur+1).padStart(2,"0")} <i/> {String(n).padStart(2,"0")}</span></div>
   <div className={s.rail} aria-hidden="true"><motion.span style={{width:rail,background:dishes[cur].inkD}}/></div>
  </div>
  {modal}
 </section>;
}
/* /rev21 */
