import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEMO_ITEMS,
  DEMO_CATEGORIES,
  displayCategories,
} from "../src/lib/catalogue.js";
import {
  buildCartLine,
  sanitizeCart,
  cartReducer,
  validQuantity,
  lineDetails,
} from "../src/lib/cartModel.js";
import { orderTotals } from "../src/lib/money.js";
import { prepareWhatsAppOrder } from "../src/lib/orders/whatsapp.js";
import { openStatus, restaurant, siteUrl } from "../src/lib/restaurantData.js";
import { menuSchema, restaurantSchema } from "../src/lib/seo.js";
import {
  prepareDemoOrder,
  readDemoOrder,
  validateCustomer,
  whatsappMessage,
  whatsappUrl,
} from "../src/lib/orders/demo.js";
const item = (slug) => DEMO_ITEMS.find((i) => i.slug === slug);
const customer = {
  name: "Demo Guest",
  phone: "03001234567",
  fulfilment: "delivery",
  address: "Sample house 10, Sector G",
  notes: "Demo only",
};
const regular = () => buildCartLine(item("formal-sheen"), { size: "Regular" });
test("visual regrouping preserves every unique listing product", () => {
  const grouped = displayCategories(DEMO_CATEGORIES).flatMap(
    (c) => c.menu_items,
  );
  assert.equal(grouped.length, 37);
  assert.equal(new Set(grouped.map((i) => i.id)).size, 37);
});
test("extras belong to each wrap and multiply with quantity", () => {
  const l = buildCartLine(item("formal-sheen"), {
    qty: 2,
    size: "Regular",
    extras: [item("cheese")],
  });
  assert.equal(l.unitPrice, 99900);
  assert.equal(orderTotals([l], "delivery").total, 209700);
  assert.ok(lineDetails(l).includes("Extra: Cheese"));
});
test("customizations and sizes make distinct lines", () => {
  const a = regular(),
    b = buildCartLine(item("formal-sheen"), { extras: [item("cheese")] }),
    c = buildCartLine(item("small-a-formal"), { size: "Small-A" });
  assert.equal(new Set([a.key, b.key, c.key]).size, 3);
});
test("extra order is irrelevant to line identity", () =>
  assert.equal(
    buildCartLine(item("formal-sheen"), {
      extras: [item("cheese"), item("jalapeno")],
    }).key,
    buildCartLine(item("formal-sheen"), {
      extras: [item("jalapeno"), item("cheese")],
    }).key,
  ));
test("required deal choices cannot be omitted or invented", () => {
  assert.throws(() => buildCartLine(item("solo-sheen")));
  assert.throws(() =>
    buildCartLine(item("solo-sheen"), { choices: { wrap: "Invented" } }),
  );
  assert.equal(
    buildCartLine(item("solo-sheen"), { choices: { wrap: "KF Sheen" } }).choices
      .wrap,
    "KF Sheen",
  );
});
test("malformed persistence is safely discarded", () => {
  for (const value of [null, {}, "broken", [null], Array(3).fill({ qty: 1 })])
    assert.deepEqual(sanitizeCart(value, DEMO_ITEMS), []);
});
test("stored prices, names, images and keys are never trusted", () => {
  const stored = {
    ...regular(),
    name: "Fake",
    price_paisa: 1,
    unitPrice: 1,
    key: "fake",
    image: "bad",
  };
  const [clean] = sanitizeCart([stored], DEMO_ITEMS);
  assert.equal(clean.unitPrice, 88800);
  assert.equal(clean.name, "Formal Sheen");
  assert.notEqual(clean.image, "bad");
  assert.notEqual(clean.key, "fake");
});
test("invalid, fractional, extreme and nonnumeric quantities are rejected", () => {
  for (const qty of [0, -1, 1.5, 51, Infinity, "2", null]) {
    assert.equal(validQuantity(qty), false);
    assert.deepEqual(sanitizeCart([{ ...regular(), qty }], DEMO_ITEMS), []);
  }
  assert.equal(validQuantity(50), true);
});
test("unavailable and unknown IDs are rejected", () => {
  assert.deepEqual(
    sanitizeCart([{ ...regular(), productId: "unknown" }], DEMO_ITEMS),
    [],
  );
  assert.deepEqual(
    sanitizeCart(
      [regular()],
      DEMO_ITEMS.map((i) => ({ ...i, is_available: false })),
    ),
    [],
  );
});
test("extras are repriced and invalid extras rejected", () => {
  const l = buildCartLine(item("formal-sheen"), { extras: [item("cheese")] });
  l.extras[0].price_paisa = 1;
  assert.equal(sanitizeCart([l], DEMO_ITEMS)[0].unitPrice, 99900);
  assert.deepEqual(
    sanitizeCart([{ ...l, extras: [{ slug: "coke" }] }], DEMO_ITEMS),
    [],
  );
});
test("identical lines merge and clamp at 50", () => {
  assert.equal(
    sanitizeCart(
      [
        { ...regular(), qty: 30 },
        { ...regular(), qty: 30 },
      ],
      DEMO_ITEMS,
    )[0].qty,
    50,
  );
});
test("completion removes only submitted keys, not later additions", () => {
  const a = regular(),
    b = buildCartLine(item("plain-fries"));
  assert.deepEqual(cartReducer([a, b], { type: "complete", keys: [a.key] }), [
    b,
  ]);
});
test("takeaway removes delivery fee and empty cart costs zero", () => {
  assert.equal(orderTotals([regular()], "takeaway").delivery, 0);
  assert.equal(orderTotals([], "delivery").total, 0);
  assert.equal(orderTotals([regular()], "delivery").delivery, 9900);
});
test("customer validation handles phone, address, fulfilment and notes", () => {
  assert.deepEqual(validateCustomer(customer).errors, {});
  assert.ok(validateCustomer({ ...customer, phone: "invalid" }).errors.phone);
  assert.ok(validateCustomer({ ...customer, address: "x" }).errors.address);
  assert.ok(
    validateCustomer({ ...customer, fulfilment: "flight" }).errors.fulfilment,
  );
  assert.ok(
    validateCustomer({ ...customer, notes: "x".repeat(501) }).errors.notes,
  );
  assert.deepEqual(
    validateCustomer({ ...customer, fulfilment: "takeaway", address: "" })
      .errors,
    {},
  );
});
test("demo enforces minimum and rejects empty cart", () => {
  assert.ok(prepareDemoOrder([], customer, "empty").error);
  assert.ok(
    prepareDemoOrder([buildCartLine(item("coke"))], customer, "below").error,
  );
});
test("demo is idempotent and receipt preserves customization", () => {
  const l = buildCartLine(item("formal-sheen"), {
    qty: 2,
    size: "Regular",
    extras: [item("cheese")],
  });
  const first = prepareDemoOrder([l], customer, "same");
  const second = prepareDemoOrder([l], customer, "same");
  assert.equal(first.order.code, second.order.code);
  assert.match(first.order.code, /^DEMO-[A-F0-9]{8}$/);
  assert.equal(
    readDemoOrder(first.order.code).items[0].extras[0].slug,
    "cheese",
  );
});
test("WhatsApp message contains the full order and goes to Sheen", () => {
  const l = buildCartLine(item("formal-sheen"), {
    qty: 2,
    size: "Regular",
    extras: [item("cheese")],
  });
  const text = whatsappMessage([l], customer, orderTotals([l], "delivery"));
  for (const expected of [
    "Sheen Order",
    "2 × Formal Sheen",
    "Extra: Cheese",
    "Size: Regular",
    "Sample house 10",
    "Demo only",
    "2,097",
  ])
    assert.ok(text.includes(expected), expected);
  assert.equal(
    whatsappUrl(text),
    "https://wa.me/" + restaurant.whatsapp + "?text=" + encodeURIComponent(text),
  );
});
test("unknown receipts do not expose other order details", () =>
  assert.equal(readDemoOrder("DEMO-00000000"), null));

/* rev25: live ordering, opening hours and structured data */
test("a WhatsApp order is priced from the menu, not from the browser", () => {
  const tampered = { ...regular(), unitPrice: 1, price_paisa: 1, qty: 2 };
  const { order } = prepareWhatsAppOrder([tampered], customer, DEMO_ITEMS);
  assert.equal(order.total, 187500);
  assert.match(order.reference, /^SH-[A-Z0-9]{5}$/);
  assert.ok(order.message.startsWith("Sheen Order " + order.reference));
  assert.ok(order.url.startsWith("https://wa.me/923122999951?text="));
});
test("a WhatsApp order needs details, items and the minimum", () => {
  assert.ok(prepareWhatsAppOrder([regular()], {}, DEMO_ITEMS).errors.name);
  assert.ok(prepareWhatsAppOrder([], customer, DEMO_ITEMS).error);
  assert.ok(
    prepareWhatsAppOrder([buildCartLine(item("coke"))], customer, DEMO_ITEMS)
      .error,
  );
});
test("opening hours follow the clock in Islamabad, past midnight too", () => {
  /* 24 December 2026 is a Thursday; Islamabad is UTC+5 */
  const at = (text) => openStatus(new Date(text + ":00+05:00"));
  assert.equal(at("2026-12-24T13:59").text, "Closed now, opens at 2pm");
  assert.equal(at("2026-12-24T14:00").text, "Open now until 2am");
  assert.equal(at("2026-12-25T01:59").open, true);
  assert.equal(at("2026-12-25T02:00").text, "Closed now, opens at 3pm");
  assert.equal(at("2026-12-25T14:30").open, false);
  assert.equal(at("2026-12-25T15:00").open, true);
});
test("structured data points at the public site and carries every dish", () => {
  assert.ok(siteUrl.startsWith("https://"));
  const [place] = restaurantSchema()["@graph"];
  assert.equal(place.telephone, "+923122999951");
  assert.equal(place.openingHoursSpecification.length, 2);
  const [menu] = menuSchema(displayCategories(DEMO_CATEGORIES))["@graph"];
  const dishes = menu.hasMenuSection.flatMap((s) => s.hasMenuItem);
  assert.equal(dishes.length, 37);
  assert.ok(dishes.every((d) => Number(d.offers.price) > 0));
  assert.ok(!JSON.stringify([place, menu]).includes("localhost"));
});
