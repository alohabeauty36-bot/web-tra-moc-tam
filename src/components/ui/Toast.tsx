"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";

type Message = { text: string; link?: { href: string; text: string }; bad?: boolean };
let message: Message | null = null;
const listeners = new Set<() => void>();
const tell = (next: Message | null) => {
  message = next;
  listeners.forEach((f) => f());
};
/** Hiện một câu báo ngắn ở cuối màn hình. */
export const toast = (text: string, options: Omit<Message, "text"> = {}) => tell({ text, ...options });

const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => listeners.delete(f);
};

export function Toast() {
  const now = useSyncExternalStore(
    subscribe,
    () => message,
    () => null,
  );
  useEffect(() => {
    if (!now) return;
    const timer = setTimeout(() => tell(null), now.bad ? 6000 : 4000);
    return () => clearTimeout(timer);
  }, [now]);
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-3 bottom-24 z-50 flex justify-center lg:bottom-8"
    >
      {now && (
        <div
          className={`rounded-card pointer-events-auto flex max-w-md items-center gap-4 px-5 py-3 font-medium text-white shadow-lg ${now.bad ? "bg-sale-ink" : "bg-ink"}`}
        >
          <span>{now.text}</span>
          {now.link && (
            <Link
              href={now.link.href}
              onClick={() => tell(null)}
              className="text-yellow flex min-h-11 flex-none items-center font-semibold underline underline-offset-4"
            >
              {now.link.text}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
