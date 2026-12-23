"use client";
import { useEffect, useMemo, useState } from "react";
import { displayCategories } from "@/lib/catalogue";
import { restaurant } from "@/lib/restaurantData";
import { rupees, DELIVERY_FEE_PAISA, MIN_ORDER_PAISA } from "@/lib/money";
import Icon from "@/components/site/Icon";
import CategoryNav from "./CategoryNav";
import MenuCard from "./MenuCard";
import MenuShowcase from "./MenuShowcase"; /* rev20: scroll-driven dish scenes */
import CategoryBand from "./CategoryBand"; /* rev22: colour band per category */
import DealCard from "./DealCard";
export default function MenuExplorer({ categories, degraded }) {
  const groups = useMemo(() => displayCategories(categories), [categories]);
  const [active, setActive] = useState("all");
  const [query, setQuery] = useState("");
  useEffect(() => {
    const sync = () => {
      const slug = window.location.hash.slice(1);
      if (groups.some((group) => group.slug === slug)) setActive(slug);
      else setActive("all");
    };
    sync();
    window.addEventListener("hashchange", sync);
    /* rev24: Next.js links do not fire "hashchange", so tapping Deals or Menu in
       the header while another category was open did nothing. */
    const onLink = (event) => {
      const link = event.target.closest?.('a[href^="/menu"]');
      if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const slug = link.hash.slice(1);
      setQuery("");
      setActive(groups.some((group) => group.slug === slug) ? slug : "all");
    };
    document.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("click", onLink, true);
    };
    /* /rev24 */
  }, [groups]);
  const filtered = groups
    .filter((group) => active === "all" || group.slug === active)
    .map((group) => ({
      ...group,
      menu_items: group.menu_items.filter((item) =>
        (item.name + " " + item.description)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
      ),
    }))
    .filter((group) => group.menu_items.length);
  const count = filtered.reduce(
    (sum, group) => sum + group.menu_items.length,
    0,
  );
  function changeCategory(slug) {
    setActive(slug);
    window.history.replaceState(
      null,
      "",
      slug === "all" ? "/menu" : "/menu#" + slug,
    );
  }
  return (
    <div className="menu-page">
      {/* rev22: showcase opens the page. Only on the full menu, not while searching. Rollback: delete this line */}
      {active === "all" && !query && !degraded && <MenuShowcase groups={groups} />}
      <div className="container" id="full-menu">
        <div className="menu-intro">
          <div>
            <p className="eyebrow">The Sheen menu</p>
            <h1>
              FIND YOUR
              <br />
              <span className="orange-text">NEXT FAVOURITE.</span>
            </h1>
            <p>
              Shawarmas, sides, something to share. Made to order in{" "}
              {restaurant.locality}, {restaurant.city}.
            </p>
          </div>
          <div className="menu-service-note">
            <Icon name="bag" size={28} />
            <span>
              Delivery {rupees(DELIVERY_FEE_PAISA)}
              <br />
              <small>
                {rupees(MIN_ORDER_PAISA)} minimum · Takeaway available
              </small>
            </span>
          </div>
        </div>
        <div className="search-field" role="search">
          <Icon name="search" />
          <label className="sr-only" htmlFor="menu-search">
            Search the menu
          </label>
          <input
            id="menu-search"
            type="search"
            placeholder="What are you craving?"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <Icon name="close" />
            </button>
          )}
          <span className="search-shortcut" aria-hidden="true">
            Find your Sheen
          </span>
        </div>
      </div>
      <div className="menu-sticky">
        <div className="container">
          <CategoryNav
            categories={groups}
            active={active}
            onChange={changeCategory}
          />
        </div>
      </div>
      <div className="container menu-results">
        <p role="status" className="result-count">
          {count} {count === 1 ? "item" : "items"}
          {query ? " matching “" + query + "”" : " to explore"}
        </p>
        {degraded ? (
          <div className="empty-state">
            <Icon name="food" size={32} />
            <h2>The menu is taking a moment.</h2>
            <p>Please try again, or browse Sheen on Foodpanda.</p>
            <a
              className="button button-teal"
              href={restaurant.links.foodpanda}
              target="_blank"
              rel="noreferrer"
            >
              Open Foodpanda <Icon name="arrow" />
            </a>
          </div>
        ) : !count ? (
          <div className="empty-state">
            <Icon name="search" size={36} />
            <h2>{query ? "No bites found." : "Nothing here just yet."}</h2>
            <p>
              {query
                ? "Try “chicken”, “fries”, or a different category."
                : "The menu will be available here."}
            </p>
            <button
              className="button button-teal"
              onClick={() => {
                setQuery("");
                changeCategory("all");
              }}
            >
              See the whole menu
            </button>
          </div>
        ) : (
          filtered.map((group, groupIndex) => (
            <section className="menu-category" key={group.slug} id={group.slug}>
              <CategoryBand group={group} index={groupIndex} />
              <div
                className={group.slug === "deals" ? "deals-grid" : "menu-grid"}
              >
                {group.menu_items.map((item, index) =>
                  group.slug === "deals" ? (
                    <DealCard key={item.id} item={item} index={index} />
                  ) : (
                    <MenuCard key={item.id} item={item} />
                  ),
                )}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
