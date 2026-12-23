"use client";
import { useId, useState } from "react";
import { whatsappUrl } from "@/lib/orders/demo";
import { restaurant, IS_WHATSAPP } from "@/lib/restaurantData";
import Dialog from "./Dialog";
import Icon from "./Icon";
/* rev25: with onSent this is the last step of a real order (see CheckoutForm).
   Without it, it is the old preview used by demo mode. */
export default function WhatsAppPreview({ open, onClose, message, onSent }) {
  const id = useId();
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const live = IS_WHATSAPP && Boolean(onSent);
  const url = IS_WHATSAPP ? whatsappUrl(message) : null;
  async function copy() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setCopyError("");
    } catch {
      setCopyError(
        "Copy is unavailable here. Select and copy the message below.",
      );
    }
  }
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={live ? "Now press send" : "Your WhatsApp order"}
      id={id}
    >
      <div className="whatsapp-content">
        <p>
          {live
            ? "WhatsApp should now be open with your order written out. Press send there, and Sheen will reply to confirm the time and the total. Nothing is ordered until you press send."
            : url
              ? "Review your message, then choose Open WhatsApp. You decide when to send it."
              : "This is a preview. This message won’t be sent."}
        </p>
        <div
          className="preview-message"
          tabIndex={0}
          role="region"
          aria-label="WhatsApp message preview"
        >
          {message}
        </div>
        <div className="whatsapp-actions">
          {live && (
            <button className="button button-orange" onClick={onSent}>
              I’ve sent it <Icon name="check" />
            </button>
          )}
          {url && (
            <a
              className={"button " + (live ? "button-outline" : "button-teal")}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="chat" />
              {live ? "Open WhatsApp again" : "Open WhatsApp"}
            </a>
          )}
          <button className="button button-outline" onClick={copy}>
            {copied ? "Copied" : "Copy message"}
            <Icon name={copied ? "check" : "chat"} />
          </button>
        </div>
        {live && (
          <p className="field-hint">
            No WhatsApp on this device? Call{" "}
            <a href={"tel:" + restaurant.phone} className="text-link">
              {restaurant.phoneLabel}
            </a>
          </p>
        )}
        <p role="status" className="field-hint">
          {copyError || (copied ? "Message copied." : "")}
        </p>
      </div>
    </Dialog>
  );
}
