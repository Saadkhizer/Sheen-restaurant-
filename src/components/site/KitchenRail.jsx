"use client";
/* rev26: "More from the kitchen". Replaces the self-moving ProductCarousel.
   Nothing moves on its own: it is a normal sideways list that you swipe, scroll
   or step through with the arrows. It shows dishes that are NOT in the picks
   above, so the home page no longer repeats the same photos. */
import { useEffect, useRef, useState } from "react";
import { rupees } from "@/lib/money";
import { useCart } from "@/lib/cart";
import FoodImage from "@/components/menu/FoodImage";
import ItemModal from "@/components/menu/ItemModal";
import Icon from "./Icon";
import s from "./KitchenRail.module.css";

export default function KitchenRail({ items }) {
  const { open } = useCart();
  const track = useRef(null);
  const [pick, setPick] = useState(items[0]);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [edge, setEdge] = useState({ start: true, end: false });
  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const read = () =>
      setEdge({
        start: element.scrollLeft < 8,
        end:
          element.scrollLeft + element.clientWidth > element.scrollWidth - 8,
      });
    element.addEventListener("scroll", read, { passive: true });
    const observer = new ResizeObserver(read);
    observer.observe(element);
    return () => {
      element.removeEventListener("scroll", read);
      observer.disconnect();
    };
  }, []);
  const step = (direction) =>
    track.current.scrollBy({
      left: direction * track.current.clientWidth * 0.8,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  if (!items.length) return null;
  return (
    <section className={s.rail + " section-pad"} aria-label="More dishes">
      <div className="container">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Sides, sweets and the rest</p>
            <h2>
              MORE FROM
              <br />
              <span className="orange-text">THE KITCHEN.</span>
            </h2>
          </div>
          <div className={s.arrows}>
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={edge.start}
              aria-label="Previous dishes"
            >
              <Icon name="arrow" className={s.back} />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={edge.end}
              aria-label="Next dishes"
            >
              <Icon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <ul className={s.track} ref={track}>
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={s.card}
              onClick={() => {
                setPick(item);
                setSheetOpen(true);
              }}
            >
              <FoodImage
                src={item.image}
                fallback={item.fallbackImage}
                alt=""
                sizes="(max-width: 767px) 70vw, 300px"
                className={s.photo}
              />
              <span className={s.name}>{item.name}</span>
              <span className={s.price}>{rupees(item.price_paisa)}</span>
            </button>
          </li>
        ))}
      </ul>
      <ItemModal
        key={pick.id}
        item={pick}
        open={sheetOpen}
        onClose={(added) => {
          setSheetOpen(false);
          if (added) setTimeout(open, 260);
        }}
      />
    </section>
  );
}
