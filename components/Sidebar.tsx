"use client";

import clsx from "clsx";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Cross1Icon,
  DashboardIcon,
  HamburgerMenuIcon,
  ListBulletIcon,
} from "@radix-ui/react-icons";

const links = [
  { href: "/", label: "Dashboard", Icon: DashboardIcon },
  { href: "/transactions", label: "Transactions", Icon: ListBulletIcon },
];

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {links.map(({ href, label, Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          aria-current={pathname === href ? "page" : undefined}
          className={clsx(
            "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black",
            pathname === href
              ? "bg-black text-white"
              : "text-neutral-700 hover:bg-neutral-100",
          )}
        >
          <Icon className="size-4" />
          {label}
        </Link>
      ))}
    </nav>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <aside className="lg:w-1/7 lg:shrink-0">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="rounded-md border border-neutral-200 p-2 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black lg:hidden"
      >
        <HamburgerMenuIcon className="size-5" />
      </button>

      <div className="hidden lg:block">
        <p className="mb-4 px-3 text-lg font-semibold">Financial Tracker</p>
        <NavLinks />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/50"
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <motion.div
              className="relative h-full w-1/2 min-w-52 bg-white p-5 shadow-xl"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.2 }}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold">Finance Tracker</p>
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setOpen(false)}
                  className="rounded-md p-2 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
                >
                  <Cross1Icon className="size-4" />
                </button>
              </div>
              <NavLinks onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
