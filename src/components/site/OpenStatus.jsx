"use client";
/* rev26: live "Open now" / "Closed now" line, by the clock in Islamabad.
   The server cannot know the visitor's time on a pre-rendered page, so the plain
   hours are shown first and the live status replaces them in the browser. */
import { useSyncExternalStore } from "react";
import { openStatus, restaurant } from "@/lib/restaurantData";
import s from "./OpenStatus.module.css";

const subscribe = (notify) => {
  const timer = setInterval(notify, 60000);
  return () => clearInterval(timer);
};
const inBrowser = () => {
  const status = openStatus();
  return (status.open ? "1" : "0") + status.text;
};
const onServer = () => "";

export default function OpenStatus({ className = "" }) {
  const value = useSyncExternalStore(subscribe, inBrowser, onServer);
  const open = value.startsWith("1");
  const text =
    value.slice(1) || "Open daily, " + restaurant.hours.lines[0].time;
  return (
    <span
      className={s.status + (open ? " " + s.open : "") + " " + className}
      data-open={value ? open : undefined}
    >
      <span className={s.dot} aria-hidden="true" />
      {text}
    </span>
  );
}
