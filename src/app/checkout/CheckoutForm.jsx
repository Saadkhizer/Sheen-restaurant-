"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { IS_DEMO, isOpenAt, restaurant } from "@/lib/restaurantData";
import { orderTotals, MIN_ORDER_PAISA, rupees } from "@/lib/money";
import {
  prepareDemoOrder,
  validateCustomer,
  whatsappMessage,
} from "@/lib/orders/demo";
import { prepareWhatsAppOrder } from "@/lib/orders/whatsapp"; /* rev25 */
import Icon from "@/components/site/Icon";
import CartLines from "@/components/site/CartLines";
import WhatsAppPreview from "@/components/site/WhatsAppPreview";
export default function CheckoutForm() {
  const cart = useCart();
  const router = useRouter();
  const form = useRef(null);
  const submitting = useRef(false);
  const submissionId = useRef(null);
  const [fulfilment, setFulfilment] = useState("delivery");
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [preview, setPreview] = useState(false);
  const [message, setMessage] = useState("");
  /* rev25: the order handed to WhatsApp, and the reference once it was sent */
  const [order, setOrder] = useState(null);
  const [sent, setSent] = useState(null);
  const [closed, setClosed] = useState(false);
  useEffect(() => {
    const check = () => setClosed(!isOpenAt());
    check();
    const timer = setInterval(check, 60000);
    return () => clearInterval(timer);
  }, []);
  function sendOnWhatsApp(details) {
    const prepared = prepareWhatsAppOrder(
      cart.items,
      details,
      cart.catalogue,
      /* the same order keeps its number if the customer goes back and edits */
      order?.reference,
    );
    if (prepared.errors) return displayErrors(prepared.errors);
    if (prepared.error) return setError(prepared.error);
    setErrors({});
    setError("");
    setOrder(prepared.order);
    setMessage(prepared.order.message);
    setPreview(true);
    window.open(prepared.order.url, "_blank", "noopener,noreferrer");
  }
  function confirmSent() {
    setPreview(false);
    setSent(order.reference);
    cart.complete(order.items.map((line) => line.key));
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  /* /rev25 */
  const totals = orderTotals(cart.items, fulfilment);
  const belowMinimum = totals.subtotal < MIN_ORDER_PAISA;
  function details() {
    const data = Object.fromEntries(new FormData(form.current));
    data.fulfilment = fulfilment;
    return validateCustomer(data);
  }
  function displayErrors(fieldErrors) {
    setErrors(fieldErrors);
    setError("");
    const first = Object.keys(fieldErrors)[0];
    if (first) form.current.elements.namedItem(first)?.focus();
  }
  function openPreview() {
    const result = details();
    if (Object.keys(result.errors).length) {
      displayErrors(result.errors);
      return;
    }
    setErrors({});
    setMessage(whatsappMessage(cart.items, result.customer, totals));
    setPreview(true);
  }
  function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    const result = details();
    if (Object.keys(result.errors).length) {
      displayErrors(result.errors);
      return;
    }
    if (!IS_DEMO) {
      sendOnWhatsApp(result.customer); /* rev25 */
      return;
    }
    submitting.current = true;
    setPending(true);
    setErrors({});
    setError("");
    try {
      submissionId.current ||= crypto.randomUUID();
      const prepared = prepareDemoOrder(
        cart.items,
        result.customer,
        submissionId.current,
      );
      if (prepared.error || prepared.errors) {
        setError(prepared.error || "Please check your details.");
        setErrors(prepared.errors || {});
        submitting.current = false;
        setPending(false);
        return;
      }
      cart.complete(prepared.order.items.map((line) => line.key));
      router.push("/order/" + prepared.order.code);
    } catch {
      setError(
        "We couldn’t prepare the demo. Your bag is still here; please try again.",
      );
      submitting.current = false;
      setPending(false);
    }
  }
  if (!cart.ready || pending)
    return (
      <div className="empty-state" role="status">
        <Icon name="bag" size={34} />
        <h2>{pending ? "Preparing your demo…" : "Opening your bag…"}</h2>
        <p>
          {pending
            ? "No order or payment is being sent."
            : "Your saved picks will be here in a moment."}
        </p>
      </div>
    );
  /* rev25: thank-you screen after "I’ve sent it" */
  if (sent)
    return (
      <div className="empty-state order-sent" role="status">
        <div className="empty-icon">
          <Icon name="check" size={36} />
        </div>
        <h2>Over to Sheen.</h2>
        <p>
          Your order is <span className="order-sent-reference">{sent}</span>.
          Watch WhatsApp for the reply that confirms the time and the total.
        </p>
        <p>
          No reply yet? Call{" "}
          <a href={"tel:" + restaurant.phone} className="text-link">
            {restaurant.phoneLabel}
          </a>
        </p>
        <Link href="/menu" className="button button-teal">
          Back to the menu <Icon name="arrow" />
        </Link>
      </div>
    );
  if (!cart.items.length)
    return (
      <div className="empty-state">
        <div className="empty-icon">
          <Icon name="bag" size={36} />
        </div>
        <h2>Your bag is still hungry.</h2>
        <p>
          Choose a shawarma, explore the deals, or add a little something on the
          side.
        </p>
        <Link href="/menu" className="button button-teal">
          Explore the menu <Icon name="arrow" />
        </Link>
      </div>
    );
  return (
    <>
      <form ref={form} onSubmit={submit} noValidate className="checkout-layout">
        <div className="checkout-fields">
          <section className="checkout-panel">
            <h2>
              <span>01</span>How would you like it?
            </h2>
            <fieldset className="fulfilment-options">
              <legend className="sr-only">Fulfilment</legend>
              {[
                ["delivery", "Delivery"],
                ["takeaway", "Takeaway"],
              ].map(([value, label]) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="fulfilment"
                    value={value}
                    checked={fulfilment === value}
                    onChange={() => setFulfilment(value)}
                  />
                  <Icon name={value === "delivery" ? "pin" : "bag"} size={19} />
                  {label}
                </label>
              ))}
            </fieldset>
            <p className="field-hint">
              {fulfilment === "takeaway"
                ? "Collect from " + restaurant.shortAddress + "."
                : IS_DEMO
                  ? "Delivery details are demonstrated using listing information."
                  : "Sheen confirms the delivery charge and time for your address."}
            </p>
          </section>
          <section className="checkout-panel">
            <h2>
              <span>02</span>A few details
            </h2>
            <div className="field-grid">
              <label className="field">
                <span id="name-label">Your name</span>
                <input
                  name="name"
                  aria-labelledby="name-label"
                  autoComplete="name"
                  maxLength={80}
                  required
                  placeholder="Your name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                />
                {errors.name && (
                  <small id="name-error" className="field-error">
                    {errors.name}
                  </small>
                )}
              </label>
              <label className="field">
                <span id="phone-label">Mobile number</span>
                <input
                  name="phone"
                  aria-labelledby="phone-label"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={20}
                  required
                  placeholder="0300 1234567"
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                />
                {errors.phone && (
                  <small id="phone-error" className="field-error">
                    {errors.phone}
                  </small>
                )}
              </label>
            </div>
            {fulfilment === "delivery" && (
              <label className="field">
                <span id="address-label">Delivery address</span>
                <textarea
                  name="address"
                  aria-labelledby="address-label"
                  autoComplete="street-address"
                  required
                  maxLength={400}
                  placeholder="House, street, sector and a nearby landmark"
                  aria-invalid={!!errors.address}
                  aria-describedby={
                    errors.address ? "address-error" : undefined
                  }
                />
                {errors.address && (
                  <small id="address-error" className="field-error">
                    {errors.address}
                  </small>
                )}
              </label>
            )}
            <label className="field">
              <span id="notes-label">
                Anything else? <span className="muted">(optional)</span>
              </span>
              <textarea
                name="notes"
                aria-labelledby="notes-label"
                maxLength={500}
                placeholder={
                  fulfilment === "delivery"
                    ? "Landmark or delivery instructions"
                    : "Collection notes"
                }
                aria-invalid={!!errors.notes}
                aria-describedby={errors.notes ? "notes-error" : undefined}
              />
              {errors.notes && (
                <small id="notes-error" className="field-error">
                  {errors.notes}
                </small>
              )}
            </label>
            {IS_DEMO && (
              <p className="field-hint">
                For this demonstration, use sample details. They stay in this
                browser session.
              </p>
            )}
          </section>
          <section className="checkout-panel">
            <h2>
              <span>03</span>
              {IS_DEMO ? "A preview, not a payment" : "How it works"}
            </h2>
            <p className="small muted">
              {IS_DEMO
                ? "Prepare a demo receipt and explore the WhatsApp handoff. No card details, payment, or real restaurant order."
                : "We open WhatsApp with your order written out. You press send, and Sheen replies to confirm the time and the total. You do not pay anything on this website."}
            </p>
          </section>
        </div>
        <aside className="checkout-panel checkout-aside">
          <h2>Your Sheen selection</h2>
          <CartLines />
          <dl className="totals">
            <div>
              <dt>Subtotal</dt>
              <dd>{rupees(totals.subtotal)}</dd>
            </div>
            <div>
              <dt>
                {fulfilment === "delivery"
                  ? IS_DEMO
                    ? "Delivery"
                    : "Delivery (estimate)"
                  : "Takeaway"}
              </dt>
              <dd>
                {totals.delivery
                  ? rupees(totals.delivery)
                  : "No delivery charge"}
              </dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{rupees(totals.total)}</dd>
            </div>
          </dl>
          {belowMinimum && (
            <p className="notice">
              Add {rupees(MIN_ORDER_PAISA - totals.subtotal)} to reach the{" "}
              {rupees(MIN_ORDER_PAISA)} minimum.
            </p>
          )}
          {Object.keys(errors).length > 0 && (
            <p role="alert" className="form-error">
              Please check the highlighted details.
            </p>
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
          {IS_DEMO ? (
            <button
              type="submit"
              className="button button-orange button-wide checkout-submit"
              disabled={belowMinimum}
            >
              Prepare demo order <Icon name="arrow" />
            </button>
          ) : (
            /* rev25: live ordering */
            <>
              {closed && (
                <p className="notice" role="status">
                  Sheen looks closed right now. You can still send your order,
                  and they will reply when they open.{" "}
                  {restaurant.hours.lines
                    .map((line) => line.days + ", " + line.time)
                    .join(". ")}
                  .
                </p>
              )}
              <button
                type="submit"
                className="button button-orange button-wide checkout-submit"
                disabled={belowMinimum}
              >
                <Icon name="chat" />
                Send order on WhatsApp
              </button>
              <a
                className="button button-outline button-wide mt-3"
                href={restaurant.links.foodpanda}
                target="_blank"
                rel="noopener noreferrer"
              >
                Order on Foodpanda instead <Icon name="arrow" />
              </a>
            </>
          )}
          {IS_DEMO && (
            <button
              type="button"
              className="button button-outline button-wide mt-3"
              onClick={openPreview}
            >
              <Icon name="chat" />
              Preview WhatsApp order
            </button>
          )}
          <p className="demo-note">
            {IS_DEMO
              ? "Demo only · Nothing is sent to the restaurant."
              : "Sheen confirms availability and the final total on WhatsApp."}
          </p>
        </aside>
      </form>
      <WhatsAppPreview
        open={preview}
        onClose={() => setPreview(false)}
        message={message}
        onSent={IS_DEMO ? undefined : confirmSent}
      />
    </>
  );
}
