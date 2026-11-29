"use client";

import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import Icon from "@/components/Icon";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import { authClient } from "@/lib/auth-client";
import { ROLE_LABELS } from "@/utils/constants";
import { optimizedImageUrl } from "@/utils/image";

// Non-critical, home-only marquee. Code-split so `react-fast-marquee` stays out
// of the shared header bundle that every route loads (TASK 6.4).
const NoticeTicker = dynamic(() => import("@/components/layout/NoticeTicker"));

const navItems = [
  { label: "হোম", href: "/" },
  { label: "নোটিশ", href: "/notices" },
  { label: "ব্লগ", href: "/blogs" },
  { label: "অ্যাসাইনমেন্ট", href: "/assignments" },
  { label: "ক্লাস রুটিন", href: "/routine" },
  { label: "বিভাগ পরিচিতি", href: "/department-info" },
];

const ROLE_DASHBOARD = {
  teacher: "/dashboard/teacher/overview",
  moderator: "/dashboard/moderator/overview",
  admin: "/dashboard/admin/overview",
};

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);
  const userMenuRef = useRef(null);

  const { data: sessionData, isPending: sessionPending } = authClient.useSession();
  const user = sessionData?.user ?? null;
  const role = user?.role ?? null;
  const initial = (user?.name ?? "?").trim().charAt(0) || "?";

  const renderAvatar = () =>
    user.avatar ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={optimizedImageUrl(user.avatar, 128)} alt="" loading="lazy" decoding="async" />
    ) : (
      <span aria-hidden="true">{initial}</span>
    );

  const isHome = pathname === "/";
  const isAuth = pathname?.startsWith("/auth");
  const isDashboard = pathname?.startsWith("/dashboard");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the account dropdown on outside pointer-down, Escape, or a route
  // change. Touch users open it with a tap (no :hover), so pointer-down on
  // the scrim/outside is the reliable way to dismiss it.
  useEffect(() => {
    if (!userMenuOpen) return undefined;
    const onPointer = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [userMenuOpen]);

  // The drawer only exists up to 767px (see site-header.css; 768px+ shows the
  // horizontal nav). While it is open: lock page scroll, close on Escape, and
  // close if the viewport grows past the breakpoint (rotation / window resize)
  // so the body is never left with overflow: hidden behind a drawer that CSS
  // no longer renders.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onResize = () => {
      if (window.innerWidth > 767) setMenuOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  if (isAuth || isDashboard) return null;

  const jump = (id) => {
    setMenuOpen(false);
    if (isHome) {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    } else {
      router.push(`/#${id}`);
    }
  };

  const go = (href) => {
    setMenuOpen(false);
    setUserMenuOpen(false);
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    if (href.startsWith("/#")) {
      const id = href.slice(2);
      if (isHome) {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    router.push(href);
  };

  // The header box routes into the notices list's URL-driven search
  // (/notices?search=…); an empty term just opens the full list.
  const submitHeaderSearch = (event) => {
    event.preventDefault();
    setSearchOpen(false);
    const term = searchValue.trim();
    go(term ? `/notices?search=${encodeURIComponent(term)}` : "/notices");
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setUserMenuOpen(false);
    setMenuOpen(false);
    try {
      await authClient.signOut();
    } finally {
      setSigningOut(false);
      setSignOutOpen(false);
      router.push("/");
    }
  };

  const pageWithRedirect = (authPage) => {
    if (isAuth || !pathname) return authPage;
    const current = pathname + window.location.search;
    return `${authPage}?redirect=${encodeURIComponent(current)}`;
  };

  const isActive = (href) => {
    if (href === "/") return pathname === "/";
    if (href.startsWith("/#")) return false;
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <>
      {isHome && (
        <div className="site-header">
          <div className="top-strip">
            <div className="container strip-content">
              <span><Icon name="mail" size={15}/> socialwork@sgc.edu.bd</span>
              <span className="strip-location"><Icon name="map" size={15}/> সখিপুর, টাঙ্গাইল</span>
              <div className="strip-links">
                <button onClick={() => jump("contact")}>যোগাযোগ</button>
                <span className="strip-line" />
                <button aria-label="Facebook"><Icon name="facebook" size={15}/></button>
                <button aria-label="Website"><Icon name="globe" size={15}/></button>
              </div>
            </div>
          </div>

          <header className="brand-header">
            <div className="container brand-row">
              <button className="brand" onClick={() => router.push("/")} aria-label="Home">
                <div className="seal">
                  <Icon name="graduation" size={29}/>
                  <span>১৯৪৯</span>
                </div>
                <div>
                  <strong>সখিপুর সরকারি কলেজ</strong>
                  <span>সমাজকর্ম বিভাগ</span>
                  <small>SAKHIPUR GOVT. COLLEGE • EST. 1949</small>
                </div>
              </button>
              <div className="brand-message">
                <span>বিভাগীয় তথ্যসেবা</span>
                <strong>জ্ঞান, দক্ষতা ও মানবিক মূল্যবোধ</strong>
              </div>
            </div>
          </header>
        </div>
      )}

      <div className={`site-header nav-wrap${scrolled ? " scrolled" : ""}`}>
        <nav className="main-nav">
          <div className={`container nav-content${isHome ? "" : " has-brand"}`}>
            {!isHome && (
              <button className="nav-brand" onClick={() => go("/")} aria-label="Home">
                <span className="nav-brand-badge"><Image src="/Images/Logo-Social.jpg" alt="" width={42} height={42} /></span>
                <span className="nav-brand-copy">
                  <strong>সমাজকর্ম বিভাগ</strong>
                  <small>সখিপুর সরকারি কলেজ</small>
                </span>
              </button>
            )}
            <button
              className="mobile-menu"
              onClick={() => { setSearchOpen(false); setMenuOpen(!menuOpen); }}
              aria-label="Menu"
              aria-expanded={menuOpen}
            >
              <Icon name={menuOpen ? "x" : "menu"} size={24}/>
            </button>
            <div className={`nav-links ${menuOpen ? "open" : ""}`}>
              {navItems.map((item) => (
                <button key={item.label} className={isActive(item.href) ? "active" : ""} onClick={() => go(item.href)}>
                  {item.label}
                </button>
              ))}
              <div className="nav-drawer-auth">
                <span className="drawer-auth-label">অ্যাকাউন্ট</span>
                {user ? (
                  <div className="nav-drawer-user">
                    <div className="drawer-user-card">
                      <span className="drawer-user-avatar">{renderAvatar()}</span>
                      <span className="drawer-user-copy">
                        <strong>{user.name}</strong>
                        <small>{ROLE_LABELS[role] ?? "সদস্য"}</small>
                      </span>
                    </div>
                    <button className="drawer-user-action" onClick={() => go("/profile")}><Icon name="user" size={16}/> আমার প্রোফাইল</button>
                    {ROLE_DASHBOARD[role] && (
                      <button className="drawer-user-action" onClick={() => go(ROLE_DASHBOARD[role])}><Icon name="dashboard" size={16}/> ড্যাশবোর্ড</button>
                    )}
                    <button className="drawer-user-action drawer-logout" onClick={() => { setMenuOpen(false); setSignOutOpen(true); }} disabled={signingOut}>
                      <Icon name="logout" size={16}/> {signingOut ? "লগ আউট হচ্ছে…" : "লগ আউট"}
                    </button>
                  </div>
                ) : (
                  <>
                    <button className="drawer-login" onClick={() => go(pageWithRedirect("/auth/login"))}>Log in</button>
                    <button className="drawer-register" onClick={() => go(pageWithRedirect("/auth/register"))}>Register</button>
                  </>
                )}
              </div>
            </div>
            <div className="nav-actions">
              <button className="search-button" onClick={() => { setMenuOpen(false); setSearchOpen(!searchOpen); }} aria-label="Search"><Icon name="search"/></button>
              {sessionPending ? (
                <span className="nav-auth-skeleton" aria-hidden="true" />
              ) : user ? (
                <div
                  className={`user-menu${userMenuOpen ? " open" : ""}`}
                  ref={userMenuRef}
                >
                  <button
                    className="user-menu-trigger"
                    aria-label="অ্যাকাউন্ট মেনু"
                    aria-haspopup="menu"
                    aria-expanded={userMenuOpen}
                    onClick={() => { setMenuOpen(false); setUserMenuOpen((o) => !o); }}
                  >
                    <span className="user-avatar">{renderAvatar()}</span>
                    <span className="user-menu-name">{user.name}</span>
                    <Icon name="chevron" size={15} className="user-menu-caret"/>
                  </button>
                  <div className="user-menu-panel" role="menu">
                    <div className="user-menu-head">
                      <span className="user-menu-avatar">{renderAvatar()}</span>
                      <span className="user-menu-id">
                        <b>{user.name}</b>
                        <small>{ROLE_LABELS[role] ?? "সদস্য"} · {user.email}</small>
                      </span>
                    </div>
                    <div className="user-menu-links" role="none">
                      <button type="button" role="menuitem" onClick={() => go("/profile")}><Icon name="user" size={16}/> আমার প্রোফাইল</button>
                      {ROLE_DASHBOARD[role] && (
                        <button type="button" role="menuitem" onClick={() => go(ROLE_DASHBOARD[role])}><Icon name="dashboard" size={16}/> ড্যাশবোর্ড</button>
                      )}
                    </div>
                    <div className="user-menu-sep" />
                    <button type="button" role="menuitem" className="user-menu-logout" onClick={() => { setUserMenuOpen(false); setSignOutOpen(true); }} disabled={signingOut}><Icon name="logout" size={16}/> {signingOut ? "লগ আউট হচ্ছে…" : "লগ আউট"}</button>
                  </div>
                </div>
              ) : (
                <>
                  <button className="login-button" onClick={() => router.push(pageWithRedirect("/auth/login"))}><span className="login-label">Log in</span></button>
                  <button className="register-button" onClick={() => router.push(pageWithRedirect("/auth/register"))}><span className="register-label">Register</span></button>
                </>
              )}
            </div>
            {menuOpen && (
              <button className="nav-scrim" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
            )}
            {searchOpen && (
              <form className="search-panel" role="search" onSubmit={submitHeaderSearch}>
                <Icon name="search" size={19}/>
                <input
                  autoFocus
                  aria-label="Search"
                  placeholder="Search notices, blogs or information..."
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                />
                <button type="button" onClick={() => setSearchOpen(false)} aria-label="Close"><Icon name="x" size={18}/></button>
              </form>
            )}
          </div>
        </nav>
      </div>

      {isHome && <NoticeTicker />}

      <ConfirmDialog
        isOpen={signOutOpen}
        onOpenChange={setSignOutOpen}
        status="accent"
        title="অ্যাকাউন্ট থেকে লগ আউট করবেন?"
        description="অ্যাকাউন্ট ব্যবহার করতে আবার লগইন করতে হবে। অসংরক্ষিত পরিবর্তন হারিয়ে যাবে।"
        confirmLabel="লগ আউট"
        cancelLabel="বাতিল"
        pendingLabel="লগ আউট হচ্ছে…"
        isPending={signingOut}
        onConfirm={handleSignOut}
      />
    </>
  );
}
