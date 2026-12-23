"use server";
import { IS_DEMO } from "@/lib/restaurantData";
export async function placeOrder() {
  return {
    error: IS_DEMO
      ? "This is a demonstration. Prepare your demo order in the checkout."
      : "Orders are sent through WhatsApp at checkout.",
  };
}
// Real writes must be implemented through one transactional, idempotent RPC.
// The former multi-insert/card redirect path is intentionally not executable.
