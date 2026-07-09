import Link from "next/link";
import { useRouter } from "next/router";
import { useState, useEffect } from "react";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Features", href: "/#features" },
];

export default function PublicNavbar() {
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return router.pathname === "/";
    if (href.startsWith("/#")) return false;
    return router.pathname.startsWith(href);
  };

  const navBg = scrolled
    ? "rgba(10, 11, 18, 0.95)"
    : "rgba(10, 11, 18, 0.78)";
  const navBorder = scrolled
    ? "1px solid rgba(255,255,255,0.09)"
    : "1px solid rgba(255,255,255,0.04)";

  return (
    <>
      {/* Inline CSS for responsive hamburger — avoids any styled-jsx issues */}
      <style>{`
        .sdms-pub-nav { font-family: 'Inter', 'Segoe UI', sans-serif; }
        .sdms-desktop-links { display: flex; }
        .sdms-hamburger { display: none !important; }
        @media (max-width: 600px) {
          .sdms-desktop-links { display: none !important; }
          .sdms-hamburger { display: block !important; }
        }
        .sdms-nav-link { transition: color 0.15s, background 0.15s; }
        .sdms-nav-link:hover { color: #fff !important; background: rgba(255,255,255,0.07) !important; }
        .sdms-login-btn { transition: opacity 0.15s, transform 0.15s; }
        .sdms-login-btn:hover { opacity: 0.88 !important; transform: translateY(-1px) !important; }
      `}</style>

      {/* Fixed Navbar */}
      <nav
        className="sdms-pub-nav"
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 200,
          height: "60px",
          display: "flex",
          alignItems: "center",
          padding: "0 1.5rem",
          justifyContent: "space-between",
          background: navBg,
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderBottom: navBorder,
          transition: "background 0.3s ease, border-color 0.3s ease",
        }}
      >
        {/* Brand */}
        <Link
          href="/"
          style={{
            fontWeight: 700,
            fontSize: "1.05rem",
            letterSpacing: "-0.02em",
            color: "#fff",
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "28px",
              height: "28px",
              background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
              borderRadius: "7px",
              fontSize: "13px",
              fontWeight: 800,
              color: "#fff",
              flexShrink: 0,
            }}
          >
            S
          </span>
          SDMS
        </Link>

        {/* Desktop nav links */}
        <div
          className="sdms-desktop-links"
          style={{ alignItems: "center", gap: "2px" }}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="sdms-nav-link"
              style={{
                padding: "6px 14px",
                borderRadius: "8px",
                fontSize: "0.875rem",
                fontWeight: isActive(link.href) ? 600 : 400,
                color: isActive(link.href) ? "#fff" : "rgba(255,255,255,0.60)",
                textDecoration: "none",
                background: isActive(link.href) ? "rgba(255,255,255,0.10)" : "transparent",
                display: "block",
              }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Link
            href="/login"
            className="sdms-login-btn"
            style={{
              padding: "7px 20px",
              borderRadius: "8px",
              fontSize: "0.875rem",
              fontWeight: 600,
              color: "#fff",
              textDecoration: "none",
              background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
              boxShadow: "0 2px 12px rgba(79,142,247,0.28)",
              display: "inline-block",
            }}
          >
            Login
          </Link>

          {/* Hamburger */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="sdms-hamburger"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
              color: "rgba(255,255,255,0.75)",
            }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              {menuOpen ? (
                <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M6 6l12 12M6 18L18 6" />
              ) : (
                <path stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </nav>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          style={{
            position: "fixed",
            top: "60px",
            left: 0,
            right: 0,
            zIndex: 199,
            background: "rgba(10,11,18,0.97)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            padding: "1rem 1.5rem 1.25rem",
            display: "flex",
            flexDirection: "column",
            gap: "4px",
          }}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              style={{
                display: "block",
                padding: "10px 14px",
                borderRadius: "8px",
                fontSize: "0.925rem",
                fontWeight: isActive(link.href) ? 600 : 400,
                color: isActive(link.href) ? "#fff" : "rgba(255,255,255,0.62)",
                textDecoration: "none",
                background: isActive(link.href) ? "rgba(255,255,255,0.09)" : "transparent",
              }}
            >
              {link.label}
            </Link>
          ))}
          <div style={{ height: "1px", background: "rgba(255,255,255,0.07)", margin: "6px 0" }} />
          <Link
            href="/login"
            onClick={() => setMenuOpen(false)}
            style={{
              display: "block",
              padding: "10px 14px",
              borderRadius: "8px",
              fontSize: "0.925rem",
              fontWeight: 600,
              color: "#4f8ef7",
              textDecoration: "none",
            }}
          >
            Login →
          </Link>
        </div>
      )}

      {/* Spacer */}
      <div style={{ height: "60px" }} />
    </>
  );
}
