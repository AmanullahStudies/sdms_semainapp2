import Head from "next/head";
import Link from "next/link";

const TEAM = [
  {
    id: "A",
    name: "Fahad",
    module: "Auth & Authorization",
    desc: "Login system, JWT sessions, role-based middleware, permission handling.",
    color: "#4f8ef7",
  },
  {
    id: "B",
    name: "Ahsan",
    module: "Inventory & Unit System",
    desc: "Stock management, unit conversion (carton → box → pack), reserved stock, audit logs.",
    color: "#7c5cfc",
  },
  {
    id: "C",
    name: "Ismail",
    module: "Order & Invoice Module",
    desc: "Salesman order creation, manager approval workflow, invoice finalization.",
    color: "#22d3a5",
  },
  {
    id: "D",
    name: "Team D",
    module: "Payments & Customer Ledger",
    desc: "Payment recording, ledger balance tracking, outstanding customer reports.",
    color: "#f59e0b",
  },
  {
    id: "E",
    name: "Amanullah",
    module: "System Architect & Lead",
    desc: "Architecture decisions, DB schema, production merges, cross-team coordination.",
    color: "#e06b6b",
  },
];

const FEATURES = [
  {
    icon: "📦",
    title: "Multi-Unit Inventory",
    desc: "Track stock in Cartons, Boxes, and Packs. Automatic unit conversion keeps everything consistent.",
    color: "#4f8ef7",
  },
  {
    icon: "✅",
    title: "Approval-Based Workflow",
    desc: "Stock only deducted after manager approval — preventing race conditions and inventory conflicts.",
    color: "#7c5cfc",
  },
  {
    icon: "📋",
    title: "Customer Ledger",
    desc: "Running balance per customer — total invoiced vs paid = outstanding. Real distribution accounting.",
    color: "#22d3a5",
  },
  {
    icon: "🔒",
    title: "Role-Based Access",
    desc: "Admin, Manager, and Salesman each see only what they need. Secure JWT-based authentication.",
    color: "#f59e0b",
  },
  {
    icon: "🌐",
    title: "Offline-First",
    desc: "Salesmen can work without internet. Data syncs to server automatically when connectivity returns.",
    color: "#e06b6b",
  },
  {
    icon: "📊",
    title: "Audit Trail",
    desc: "Every stock movement, payment, and approval is logged with who did it, when, and why.",
    color: "#c8a96e",
  },
];

export default function AboutPage() {
  return (
    <>
      <Head>
        <title>About — SDMS | Sales Distribution Management System</title>
        <meta
          name="description"
          content="Learn about SDMS — an offline-capable, approval-based ERP designed for real-world Pakistani wholesale distribution workflows."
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
            maxWidth: "860px",
            margin: "0 auto",
            padding: "5rem 1.5rem 3rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: "rgba(79,142,247,0.12)",
              border: "1px solid rgba(79,142,247,0.25)",
              borderRadius: "999px",
              padding: "4px 16px",
              fontSize: "0.75rem",
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#4f8ef7",
              marginBottom: "1.5rem",
            }}
          >
            Software Engineering · University Project
          </div>

          <h1
            style={{
              fontSize: "clamp(2rem, 5vw, 3.5rem)",
              fontWeight: 800,
              lineHeight: 1.1,
              letterSpacing: "-0.03em",
              color: "#fff",
              marginBottom: "1.25rem",
            }}
          >
            Sales & Distribution{" "}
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
              fontSize: "1.1rem",
              color: "rgba(255,255,255,0.55)",
              maxWidth: "580px",
              margin: "0 auto 2rem",
              lineHeight: 1.7,
            }}
          >
            An offline-capable, approval-based distribution ERP designed for
            real-world Pakistani wholesale workflows — built by a team of 14
            UET students.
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
              boxShadow: "0 4px 20px rgba(79,142,247,0.30)",
            }}
          >
            Get Started →
          </Link>
        </section>

        {/* ─── Divider ─── */}
        <div
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            height: "1px",
            background: "rgba(255,255,255,0.06)",
          }}
        />

        {/* ─── Features Grid ─── */}
        <section
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "4rem 1.5rem",
          }}
        >
          <SectionLabel>What it does</SectionLabel>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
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
                style={{
                  background: "#0d0f1a",
                  padding: "1.75rem",
                  borderTop: `2px solid ${f.color}`,
                  transition: "background 0.2s",
                }}
                onMouseEnter={(e) =>
                  ((e.currentTarget as HTMLElement).style.background = "#101320")
                }
                onMouseLeave={(e) =>
                  ((e.currentTarget as HTMLElement).style.background = "#0d0f1a")
                }
              >
                <div style={{ fontSize: "1.75rem", marginBottom: "0.75rem" }}>
                  {f.icon}
                </div>
                <h3
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "0.5rem",
                  }}
                >
                  {f.title}
                </h3>
                <p
                  style={{
                    fontSize: "0.8rem",
                    color: "rgba(255,255,255,0.48)",
                    lineHeight: 1.6,
                  }}
                >
                  {f.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── How it works (workflow) ─── */}
        <section
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "0 1.5rem 4rem",
          }}
        >
          <SectionLabel>Core workflow</SectionLabel>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
              gap: "1px",
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: "12px",
              overflow: "hidden",
            }}
          >
            {[
              { n: "01", title: "Order Created", desc: "Salesman selects products & quantities. Stock NOT deducted." },
              { n: "02", title: "Manager Reviews", desc: "Manager sees pending orders, checks available stock." },
              { n: "03", title: "Approval", desc: "On approval — invoice number assigned & stock deducted." },
              { n: "04", title: "Delivery / Return", desc: "Delivered fully, or returned fully. Stock restored on return." },
            ].map((step, i) => (
              <div
                key={step.n}
                style={{
                  background: "#0d0f1a",
                  padding: "1.5rem",
                  borderTop: `2px solid ${["#4f8ef7","#7c5cfc","#22d3a5","#f59e0b"][i]}`,
                }}
              >
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "0.7rem",
                    color: "rgba(255,255,255,0.25)",
                    marginBottom: "0.4rem",
                    letterSpacing: "0.06em",
                  }}
                >
                  {step.n}
                </div>
                <h4
                  style={{
                    fontSize: "0.875rem",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "0.4rem",
                  }}
                >
                  {step.title}
                </h4>
                <p
                  style={{
                    fontSize: "0.78rem",
                    color: "rgba(255,255,255,0.45)",
                    lineHeight: 1.55,
                  }}
                >
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Tech Stack ─── */}
        <section
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "0 1.5rem 4rem",
          }}
        >
          <SectionLabel>Tech stack</SectionLabel>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
            }}
          >
            {[
              "Next.js 16",
              "TypeScript",
              "PostgreSQL",
              "Prisma ORM",
              "NeonDB",
              "JWT Auth",
              "pnpm Monorepo",
              "Turbo",
              "Electron",
              "Capacitor",
            ].map((t) => (
              <span
                key={t}
                style={{
                  fontFamily: "monospace",
                  fontSize: "0.78rem",
                  padding: "5px 14px",
                  borderRadius: "6px",
                  border: "1px solid rgba(79,142,247,0.22)",
                  background: "rgba(79,142,247,0.06)",
                  color: "#4f8ef7",
                  letterSpacing: "0.04em",
                }}
              >
                {t}
              </span>
            ))}
          </div>
        </section>

        {/* ─── Team ─── */}
        <section
          style={{
            maxWidth: "860px",
            margin: "0 auto",
            padding: "0 1.5rem 5rem",
          }}
        >
          <SectionLabel>The team</SectionLabel>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "12px",
            }}
          >
            {TEAM.map((member) => (
              <div
                key={member.name}
                style={{
                  background: "#0d0f1a",
                  border: "1px solid rgba(255,255,255,0.06)",
                  borderLeft: `3px solid ${member.color}`,
                  borderRadius: "10px",
                  padding: "1.25rem 1.5rem",
                }}
              >
                <div
                  style={{
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    background: `${member.color}22`,
                    border: `1px solid ${member.color}44`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "monospace",
                    fontWeight: 600,
                    fontSize: "0.875rem",
                    color: member.color,
                    marginBottom: "0.8rem",
                  }}
                >
                  {member.name[0]}
                </div>
                <div
                  style={{
                    fontSize: "0.95rem",
                    fontWeight: 700,
                    color: "#fff",
                    marginBottom: "2px",
                  }}
                >
                  {member.name}
                </div>
                <div
                  style={{
                    fontFamily: "monospace",
                    fontSize: "0.7rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    color: member.color,
                    marginBottom: "0.6rem",
                  }}
                >
                  {member.module}
                </div>
                <p
                  style={{
                    fontSize: "0.78rem",
                    color: "rgba(255,255,255,0.45)",
                    lineHeight: 1.55,
                  }}
                >
                  {member.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Footer CTA ─── */}
        <div
          style={{
            textAlign: "center",
            padding: "3rem 1.5rem 4rem",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <p style={{ color: "rgba(255,255,255,0.38)", fontSize: "0.85rem", marginBottom: "1.25rem" }}>
            UET · Software Engineering Project · 2026
          </p>
          <Link
            href="/login"
            style={{
              display: "inline-block",
              padding: "10px 28px",
              background: "linear-gradient(135deg, #4f8ef7 0%, #7c5cfc 100%)",
              color: "#fff",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.875rem",
              textDecoration: "none",
            }}
          >
            Open App →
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
        textTransform: "uppercase",
        letterSpacing: "0.14em",
        color: "rgba(255,255,255,0.3)",
        marginBottom: "1.5rem",
      }}
    >
      {children}
      <div
        style={{
          flex: 1,
          height: "1px",
          background: "rgba(255,255,255,0.07)",
        }}
      />
    </div>
  );
}
