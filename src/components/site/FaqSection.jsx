/* rev25: "Good to know" — the questions people type into Google, answered in
   plain text on the page. Prices are read from the menu, so they cannot go out
   of date on their own. Rollback: remove <FaqSection/> from src/app/page.js. */
import Link from "next/link";
import { restaurant, directionsUrl, IS_DEMO } from "@/lib/restaurantData";
import { rupees, DELIVERY_FEE_PAISA, MIN_ORDER_PAISA } from "@/lib/money";
import s from "./FaqSection.module.css";

export default function FaqSection({ items }) {
  const price = (slug) => {
    const item = items.find((entry) => entry.slug === slug);
    return item ? rupees(item.price_paisa) : null;
  };
  const mains = items.filter((item) => item.category_slug === "mains");
  const range = (list) => {
    const prices = list.map((item) => item.price_paisa);
    return [rupees(Math.min(...prices)), rupees(Math.max(...prices))];
  };
  const small = mains.filter((item) => item.slug.startsWith("small-a-"));
  const full = mains.filter((item) => !item.slug.startsWith("small-a-"));
  const questions = [
    {
      q: "Where is Sheen in Islamabad?",
      a: (
        <>
          At {restaurant.address}.{" "}
          <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
            Get directions
          </a>
        </>
      ),
    },
    {
      q: "What time does Sheen open and close?",
      a: (
        <>
          {restaurant.hours.lines
            .map((line) => line.days + ", " + line.time)
            .join(". ")}
          . {restaurant.hours.note}
        </>
      ),
    },
    full.length > 0 &&
      small.length > 0 && {
        q: "How much is a shawarma at Sheen?",
        a: (
          <>
            Full-size wraps run from {range(full)[0]} to {range(full)[1]}. The
            smaller 6-inch Small-A wraps start at {range(small)[0]}.{" "}
            <Link href="/menu">See every price on the menu</Link>
          </>
        ),
      },
    !IS_DEMO && {
      q: "How do I order?",
      a: (
        <>
          Fill your bag on the <Link href="/menu">menu page</Link>, add your
          details at checkout, and send the order to Sheen on WhatsApp. You can
          also call{" "}
          <a href={"tel:" + restaurant.phone}>{restaurant.phoneLabel}</a>.
        </>
      ),
    },
    {
      q: "Does Sheen deliver?",
      a: (
        <>
          Yes. Delivery starts at an order of {rupees(MIN_ORDER_PAISA)} and is
          listed at {rupees(DELIVERY_FEE_PAISA)}. Sheen confirms the final
          charge for your address. Takeaway has no delivery charge.
        </>
      ),
    },
    price("double-sawari") &&
      price("family-sheen") && {
        q: "Are there deals for two or for a family?",
        a: (
          <>
            Double Sawari feeds two for {price("double-sawari")}, and the Family
            Sheen comes with four shawarmas, loaded fries, hummus and drinks for{" "}
            {price("family-sheen")}. <Link href="/menu#deals">See all deals</Link>
          </>
        ),
      },
  ].filter(Boolean);
  return (
    <section className={s.faq + " section-pad"} id="good-to-know">
      <div className={"container " + s.grid}>
        <div>
          <p className="eyebrow">Before you come over</p>
          <h2 className={s.title}>
            GOOD
            <br />
            <span className="orange-text">TO KNOW.</span>
          </h2>
        </div>
        <div>
          {questions.map(({ q, a }, index) => (
            <details key={q} className={s.item} open={index === 0}>
              <summary>
                <h3>{q}</h3>
                <span aria-hidden="true" className={s.mark} />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
