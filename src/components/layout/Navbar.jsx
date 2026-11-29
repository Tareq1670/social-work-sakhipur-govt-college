"use client";

import Link from "next/link";
import { Button } from "@heroui/react";
import { authClient } from "@/lib/auth-client";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/notices", label: "Notices" },
  { href: "/blogs", label: "Blogs" },
  { href: "/assignments", label: "Assignments" },
  { href: "/routine", label: "Routine" },
];

export default function Navbar() {
  const { data: session } = authClient.useSession();
  const user = session?.user;

  return (
    <nav className="sticky top-0 z-50 border-b border-separator bg-background">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-bold text-accent">
          Social Work Dept.
        </Link>
        <div className="hidden gap-6 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-foreground/80 transition-colors hover:text-accent"
            >
              {link.label}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Link href="/profile">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 font-semibold text-accent">
                {user.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </Link>
          ) : (
            <>
              <Button variant="ghost" size="sm" href="/auth/login">
                Login
              </Button>
              <Button variant="primary" size="sm" href="/auth/register">
                Register
              </Button>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
