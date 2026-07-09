"use client";

import Link from "next/link";
import Head from "next/head";
import { useState } from "react";

const ROLES = [
  {
    icon: "⚙",
    role: "Admin",
    desc: "Manage system configuration, users, products, and customers",
    color: "#4f8ef7",
    links: [
      { label: "Manage Customers", href: "/admin/customers" },
      { label: "Manage Products", href: "/admin/products" },
      { label: "Manage Users", href: "/admin/users" },
    ],
  },
  {
    icon: "◈",
    role: "Manager",
    desc: "Track operations, monitor payments, and view detailed reports",
    color: "#22d3a5",
    links: [
      { label: "View Invoices", href: "/manager/invoices" },
      { label: "Track Orders", href: "/manager/orders" },
      { label: "Payment Status", href: "/manager/payments" },
      { label: "Sales Reports", href: "/manager/reports/sales" },
    ],
  },
  {
    icon: "◎",
    role: "Salesman",
    desc: "Create orders, manage customer relationships, and record payments",
    color: "#7c5cfc",
    links: [
      { label: "View Orders", href: "/salesman/orders" },
      { label: "View Customers", href: "/salesman/customers" },
      { label: "Create Order", href: "/salesman/orders/new" },
      { label: "Record Payment", href: "/salesman/payments/new" },
    ],
  },
];

const FEATURES = [
  { icon: "📋", title: "Invoice Management", desc: "Create, track, and manage invoices with ease" },
  { icon: "📦", title: "Order Tracking", desc: "Monitor orders from placement to delivery" },
  { icon: "👥", title: "Customer Database", desc: "Organize and manage all customer information" },
  { icon: "💳", title: "Payment Processing", desc: "Handle payments and reconciliation efficiently" },
];

export default function Home() {
  const [dbStatus, setDbStatus] = useState<{
    success?: boolean;
    message?: string;
    loading?: boolean;
  }>({});

  const testDatabase = async () => {
    setDbStatus({ loading: true });
    try {
      const response = await fetch("/api/test-db");
      const data = await response.json();
      setDbStatus(data);
    } catch (error) {
      setDbStatus({
        success: false,
        message: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
      });
    }
  };

  return (
    <>
      <Head>
        <title>SDMS — Sales Distribution Management System</title>
        <meta
          name="description"
          content="An offline-capable, approval-based distribution ERP designed for real-world Pakistani wholesale workflows."
        />
      </Head>

      <div
        style={{
          minHeight: "100vh",
          background: "#0a0b12",
          color: "#e8e6df",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
        }}
      >
        {/* ─── Hero ─── */}
        <section
          style={{
            maxWidth: "900px",
            margin: "0 auto",
            padding: "5rem 1.5rem 4rem",
            textAlign: "center",
          }}
        >
          {/* Pill badge */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "6px",
              background: "rgba(79,142,247,0.10)",
              border: "1px solid rgba(79,142,247,0.22)",
              borderRadius: "999px",
              padding: "4px 16px",
              fontSize: "0.72rem",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase" as const,
              color: "#4f8ef7",
              marginBottom: "2rem",
            }}
          >
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#4f8ef7", display: "inline-block" }} />
            Distribution ERP · Pakistan
          </div>

          <h1
            style={{
              fontSize: "clamp(2.2rem, 6vw, 4rem)",
              fontWeight: 800,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: "#fff",
              marginBottom: "1.25rem",
            }}
          >
            Sales & Distribution{" "}
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Management System
            </span>
          </h1>

          <p
            style={{
              fontSize: "1.05rem",
              color: "rgba(255,255,255,0.52)",
              maxWidth: "560px",
              margin: "0 auto 2.5rem",
              lineHeight: 1.7,
            }}
          >
            An offline-capable, approval-based ERP for real-world Pakistani wholesale 
            workflows — built by a team of UET students.
          </p>

          <div style={{ display: "flex", gap: "12px", justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              href="/login"
              style={{
                display: "inline-block",
                padding: "12px 32px",
                background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
                color: "#fff",
                borderRadius: "10px",
                fontWeight: 600,
                fontSize: "0.95rem",
                textDecoration: "none",
                boxShadow: "0 4px 20px rgba(79,142,247,0.28)",
              }}
            >
              Sign In →
            </Link>
            <Link
              href="/about"
              style={{
                display: "inline-block",
                padding: "12px 28px",
                background: "rgba(255,255,255,0.07)",
                color: "rgba(255,255,255,0.75)",
                borderRadius: "10px",
                fontWeight: 500,
                fontSize: "0.95rem",
                textDecoration: "none",
                border: "1px solid rgba(255,255,255,0.10)",
              }}
            >
              Learn More
            </Link>

            {/* DB Test Button — small, utility */}
            <button
              onClick={testDatabase}
              disabled={dbStatus.loading}
              style={{
                padding: "12px 20px",
                borderRadius: "10px",
                border: "1px solid rgba(255,255,255,0.10)",
                background: dbStatus.success
                  ? "rgba(34,211,165,0.10)"
                  : dbStatus.success === false
                  ? "rgba(239,68,68,0.10)"
                  : "rgba(255,255,255,0.05)",
                color: dbStatus.success
                  ? "#22d3a5"
                  : dbStatus.success === false
                  ? "#f87171"
                  : "rgba(255,255,255,0.45)",
                fontSize: "0.82rem",
                fontWeight: 500,
                cursor: dbStatus.loading ? "not-allowed" : "pointer",
                opacity: dbStatus.loading ? 0.6 : 1,
                fontFamily: "inherit",
              }}
            >
              {dbStatus.loading ? "Testing…" : dbStatus.success ? "✓ DB OK" : dbStatus.success === false ? "✗ DB Error" : "Test DB"}
            </button>
          </div>

          {dbStatus.message && (
            <div
              style={{
                marginTop: "1rem",
                padding: "10px 18px",
                borderRadius: "8px",
                background: dbStatus.success ? "rgba(34,211,165,0.08)" : "rgba(239,68,68,0.08)",
                border: `1px solid ${dbStatus.success ? "rgba(34,211,165,0.2)" : "rgba(239,68,68,0.2)"}`,
                color: dbStatus.success ? "#22d3a5" : "#f87171",
                fontSize: "0.8rem",
                display: "inline-block",
              }}
            >
              {dbStatus.message}
            </div>
          )}
        </section>

        {/* ─── Divider ─── */}
        <div style={{ maxWidth: "860px", margin: "0 auto", height: "1px", background: "rgba(255,255,255,0.06)" }} />

        {/* ─── Role Cards ─── */}
        <section style={{ maxWidth: "900px", margin: "0 auto", padding: "4rem 1.5rem" }}>
          <SectionLabel>Choose your role</SectionLabel>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: "16px",
            }}
          >
            {ROLES.map((r) => (
              <div
                key={r.role}
                style={{
                  background: "#0d0f1a",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderTop: `2px solid ${r.color}`,
                  borderRadius: "12px",
                  padding: "1.75rem",
                }}
              >
                <div style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}>{r.icon}</div>
                <h2
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "0.4rem",
                  }}
                >
                  {r.role}
                </h2>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "rgba(255,255,255,0.45)",
                    lineHeight: 1.55,
                    marginBottom: "1.2rem",
                  }}
                >
                  {r.desc}
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                  {r.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      style={{
                        fontSize: "0.8rem",
                        color: r.color,
                        textDecoration: "none",
                        padding: "3px 0",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        opacity: 0.85,
                      }}
                    >
                      <span style={{ fontSize: "0.6rem" }}>→</span> {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Features ─── */}
        <section
          id="features"
          style={{ maxWidth: "900px", margin: "0 auto", padding: "0 1.5rem 4rem" }}
        >
          <SectionLabel>Key features</SectionLabel>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
              gap: "1px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px",
              overflow: "hidden",
            }}
          >
            {FEATURES.map((f) => (
              <div
                key={f.title}
                style={{ background: "#0d0f1a", padding: "1.5rem" }}
              >
                <div style={{ fontSize: "1.4rem", marginBottom: "0.6rem" }}>{f.icon}</div>
                <h3 style={{ fontSize: "0.875rem", fontWeight: 600, color: "#fff", marginBottom: "0.3rem" }}>
                  {f.title}
                </h3>
                <p style={{ fontSize: "0.78rem", color: "rgba(255,255,255,0.42)", lineHeight: 1.5 }}>
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── CTA ─── */}
        <div
          style={{
            textAlign: "center",
            padding: "3rem 1.5rem 5rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <h2
            style={{
              fontSize: "1.75rem",
              fontWeight: 700,
              color: "#fff",
              marginBottom: "0.75rem",
            }}
          >
            Ready to get started?
          </h2>
          <p style={{ color: "rgba(255,255,255,0.42)", fontSize: "0.9rem", marginBottom: "1.75rem" }}>
            Select your role above or sign in to continue
          </p>
          <Link
            href="/login"
            style={{
              display: "inline-block",
              padding: "12px 32px",
              background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
              color: "#fff",
              borderRadius: "10px",
              fontWeight: 600,
              fontSize: "0.95rem",
              textDecoration: "none",
              boxShadow: "0 4px 20px rgba(79,142,247,0.25)",
            }}
          >
            Sign In Now
          </Link>
        </div>
      </div>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "12px",
        fontFamily: "monospace",
        fontSize: "0.7rem",
        textTransform: "uppercase" as const,
        letterSpacing: "0.14em",
        color: "rgba(255,255,255,0.3)",
        marginBottom: "1.5rem",
      }}
    >
      {children}
      <div style={{ flex: 1, height: "1px", background: "rgba(255,255,255,0.07)" }} />
    </div>
  );
}
