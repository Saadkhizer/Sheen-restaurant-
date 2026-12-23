/* rev25: live ordering through WhatsApp.
   The site has no order database. Checkout checks the bag and the customer's
   details, writes the message and opens a chat with Sheen. The customer presses
   send, and the order counts once Sheen replies. */
import { sanitizeCart } from "../cartModel.js";
import { MIN_ORDER_PAISA, orderTotals, rupees } from "../money.js";
import { validateCustomer, whatsappMessage, whatsappUrl } from "./demo.js";

/* Easy to read out on the phone: no 0/O, 1/I or similar pairs. */
const LETTERS = "ACDEFGHJKLMNPQRTUVWXY34679";
export function orderReference() {
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  return "SH-" + [...bytes].map((byte) => LETTERS[byte % LETTERS.length]).join("");
}

export function prepareWhatsAppOrder(
  cart,
  input,
  catalogue,
  reference = orderReference(),
) {
  const { errors, customer } = validateCustomer(input);
  if (Object.keys(errors).length) return { errors };
  const items = sanitizeCart(cart, catalogue);
  if (!items.length || items.length !== cart.length)
    return {
      error: "Your order has changed. Please review the items in your bag.",
    };
  const totals = orderTotals(items, customer.fulfilment);
  if (totals.subtotal < MIN_ORDER_PAISA)
    return {
      error: "Add items to reach the " + rupees(MIN_ORDER_PAISA) + " minimum.",
    };
  const message = whatsappMessage(items, customer, totals, reference);
  const url = whatsappUrl(message);
  if (!url) return { error: "Ordering is unavailable. Please call Sheen." };
  return { order: { reference, items, customer, message, url, ...totals } };
}
