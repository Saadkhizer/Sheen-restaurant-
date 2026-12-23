import Link from "next/link";
export default function NotFound() {
  return (
    <div className="container section-pad empty-state">
      <p className="eyebrow">404 · A little off-menu</p>
      <h1>
        LET’S GET YOU
        <br />
        BACK TO SHEEN.
      </h1>
      <p>We couldn’t find that page. There’s plenty to explore on the menu.</p>
      <Link className="button button-teal" href="/menu">
        Explore the menu →
      </Link>
    </div>
  );
}
