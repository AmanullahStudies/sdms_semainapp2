import React, { useState } from "react";
import Head from "next/head";
import { useAuth } from "@/core/lib/auth";

type ActiveTab = "signin" | "signup";
type Role = "ADMIN" | "MANAGER" | "SALESMAN";

function SignInForm({ onSwitch }: { onSwitch: () => void }) {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!email || !password) { setError("Please fill in all fields."); return; }
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-sm text-gray-500 mt-1">Sign in to your SDMS account</p>
      </div>

      <div className="flex gap-2">
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-red-100 text-red-700">Admin</span>
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-700">Manager</span>
        <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-700">Salesman</span>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

<div className="flex flex-col gap-1">
  <label htmlFor="signin-email" className="text-sm font-medium text-gray-700">Email address</label>
  <input
    id="signin-email" type="email" value={email}
    onChange={(e) => setEmail(e.target.value)}
    placeholder="you@company.com" autoComplete="email" required
    className="text-gray-900 bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
  /> 
</div>

      <div className="flex flex-col gap-1">
        <label htmlFor="signin-password" className="text-sm font-medium text-gray-700">Password</label>
        <div className="relative">
          <input
            id="signin-password" type={showPw ? "text" : "password"} value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••" autoComplete="current-password" required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm pr-16 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button type="button" onClick={() => setShowPw(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 font-medium">
            {showPw ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors">
        {loading ? "Signing in…" : "Sign in"}
      </button>

      <p className="text-sm text-center text-gray-500">
        Don&apos;t have an account?{" "}
        <button type="button" onClick={onSwitch} className="text-blue-600 font-medium hover:underline">
          Create one
        </button>
      </p>
    </form>
  );
}

function SignUpForm({ onSwitch }: { onSwitch: () => void }) {
  const { token } = useAuth();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role | "">("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(""); setSuccess("");
    if (!name || !email || !role || !password) { setError("Please fill in all required fields."); return; }
    if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ name, phone, email, role, password }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error?.message || "Account creation failed.");
      setSuccess(`Account created for ${name} (${role}).`);
      setName(""); setPhone(""); setEmail(""); setRole(""); setPassword("");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const inputCls = "border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Create account</h1>
        <p className="text-sm text-gray-500 mt-1">Admin-created accounts only</p>
      </div>

      {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>}
      {success && <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg">{success}</div>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-name" className="text-sm font-medium text-gray-700">Full name</label>
          <input id="signup-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" required className={inputCls} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="signup-phone" className="text-sm font-medium text-gray-700">Phone (optional)</label>
          <input id="signup-phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+92 300 0000000" className={inputCls} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="signup-email" className="text-sm font-medium text-gray-700">Email address</label>
        <input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@company.com" required className={inputCls} />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="signup-role" className="text-sm font-medium text-gray-700">Role</label>
        <select id="signup-role" value={role} onChange={(e) => setRole(e.target.value as Role)} required className={inputCls}>
          <option value="">Select a role…</option>
          <option value="ADMIN">Admin — full system control</option>
          <option value="MANAGER">Manager — approvals &amp; reports</option>
          <option value="SALESMAN">Salesman — field orders &amp; payments</option>
        </select>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="signup-password" className="text-sm font-medium text-gray-700">Password</label>
        <div className="relative">
          <input id="signup-password" type={showPw ? "text" : "password"} value={password}
            onChange={(e) => setPassword(e.target.value)} placeholder="Min 8 characters" autoComplete="new-password" required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm pr-16 focus:outline-none focus:ring-2 focus:ring-blue-500" />
          <button type="button" onClick={() => setShowPw(v => !v)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-600 font-medium">
            {showPw ? "Hide" : "Show"}
          </button>
        </div>
      </div>

      <button type="submit" disabled={loading}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm transition-colors">
        {loading ? "Creating…" : "Create account"}
      </button>

      <p className="text-sm text-center text-gray-500">
        Already have an account?{" "}
        <button type="button" onClick={onSwitch} className="text-blue-600 font-medium hover:underline">Sign in</button>
      </p>
    </form>
  );
}

export default function LoginPage() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("signin");

  return (
    <>
      <Head><title>Sign in — SDMS</title></Head>

      <div className="min-h-screen flex flex-col md:flex-row bg-gray-50">
        {/* Sidebar */}
        <aside className="hidden md:flex w-64 bg-white border-r border-gray-200 flex-col p-6 gap-8 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">S</div>
            <div>
              <div className="font-bold text-gray-900">SDMS</div>
              <div className="text-xs text-gray-500">Distribution System</div>
            </div>
          </div>

          <nav className="flex flex-col gap-1">
            <button onClick={() => setActiveTab("signin")}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "signin" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}>
              Sign in
            </button>
            <button onClick={() => setActiveTab("signup")}
              className={`text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "signup" ? "bg-blue-50 text-blue-700" : "text-gray-600 hover:bg-gray-100"}`}>
              Create account
            </button>
          </nav>

          <div className="mt-auto bg-gray-50 rounded-lg p-3 text-xs text-gray-500 flex flex-col gap-1">
            <div className="font-semibold text-gray-700 mb-1">Test credentials</div>
            <div>admin@sdms.com</div>
            <div>manager@sdms.com</div>
            <div>salesman@sdms.com</div>
            <div className="mt-1 font-medium text-gray-600">Password: Test@1234</div>
          </div>
        </aside>

        {/* Mobile Header (Only visible on small screens) */}
        <div className="md:hidden bg-white border-b border-gray-200 p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-sm">S</div>
            <div className="font-bold text-gray-900">SDMS</div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => setActiveTab("signin")} className={`text-xs px-3 py-1.5 rounded-md font-medium ${activeTab === "signin" ? "bg-blue-50 text-blue-700" : "text-gray-600"}`}>Sign In</button>
            <button onClick={() => setActiveTab("signup")} className={`text-xs px-3 py-1.5 rounded-md font-medium ${activeTab === "signup" ? "bg-blue-50 text-blue-700" : "text-gray-600"}`}>Sign Up</button>
          </div>
        </div>

        {/* Form area */}
        <main className="flex-1 flex flex-col items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-gray-200 p-6 sm:p-8">
            {activeTab === "signin"
              ? <SignInForm onSwitch={() => setActiveTab("signup")} />
              : <SignUpForm onSwitch={() => setActiveTab("signin")} />}
          </div>
        </main>
      </div>
    </>
  );
}
