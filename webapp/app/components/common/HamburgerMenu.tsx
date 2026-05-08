"use client";

import { Calendar, Check, MessageCircle, Menu } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const ITEMS: Array<{
  href: string;
  label: string;
  Icon: typeof MessageCircle;
}> = [
  { href: "/conversations", label: "Conversations", Icon: MessageCircle },
  { href: "/appointments", label: "Appointments", Icon: Calendar },
];

export function HamburgerMenu() {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const activeLabel =
    ITEMS.find((item) => pathname.startsWith(item.href))?.label ?? "Menu";

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        aria-label="Open navigation menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-wa-text transition-colors hover:bg-wa-active"
      >
        <Menu className="h-5 w-5" />
        <span className="text-lg font-semibold tracking-tight">
          {activeLabel}
        </span>
      </button>

      {open ? (
        <div
          role="menu"
          className="absolute left-0 top-full z-30 mt-2 w-56 overflow-hidden rounded-lg border border-wa-divider bg-wa-panel shadow-lg"
        >
          <ul className="py-1">
            {ITEMS.map(({ href, label, Icon }) => {
              const isActive = pathname.startsWith(href);
              return (
                <li key={href}>
                  <Link
                    href={href}
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors hover:bg-wa-panel-hover ${
                      isActive
                        ? "text-wa-text"
                        : "text-wa-text-secondary hover:text-wa-text"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-wa-text-secondary" />
                    <span className="flex-1 font-medium">{label}</span>
                    {isActive ? (
                      <Check className="h-4 w-4 text-wa-accent" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
