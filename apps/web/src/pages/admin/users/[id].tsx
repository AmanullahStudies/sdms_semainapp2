import React, { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { withRoleGuard, getAuthHeader } from "@/core/lib/auth";

interface User {
  id: string;
  name: string;
  email: string; // Used as username
  phone: string | null;
  role: string;
  isActive: boolean;
}

function EditUser() {
  const router = useRouter();
  const { id } = router.query;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Form states
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("SALESMAN");
  const [isActive, setIsActive] = useState(true);
  const [password, setPassword] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (id) {
      fetchUserDetail();
    }
  }, [id]);

  async function fetchUserDetail() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        headers: getAuthHeader(),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to fetch user details.");
      }
      const u = data.data;
      setUser(u);
      setName(u.name);
      setUsername(u.username || u.email);
      setPhone(u.phone || "");
      setRole(u.role);
      setIsActive(u.isActive);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSuccessMsg("");
    setError("");

    if (!name || !username || !role) {
      setError("Name, username, and role are required.");
      return;
    }

    if (password && password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (role === "ADMIN" && user?.role !== "ADMIN") {
      setError("Promoting a user to Admin is not allowed.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/v1/admin/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({
          name,
          username,
          phone: phone || null,
          role,
          isActive,
          ...(password ? { password } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error?.message || "Failed to update user.");
      }
      setSuccessMsg("User account updated successfully.");
      setPassword(""); // Clear password field
      setTimeout(() => {
        router.push("/admin/users");
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh] text-gray-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mr-2"></div>
        Loading user details...
      </div>
    );
  }

  if (error && !user) {
    return (
      <div className="px-8 py-6 max-w-2xl mx-auto w-full">
        <Link href="/admin/users" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 mb-4">
          &larr; Back to User Management
        </Link>
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Edit User — SDMS</title>
      </Head>

      <div className="px-4 sm:px-6 lg:px-8 py-6 max-w-2xl mx-auto w-full">
        {/* Back Link */}
        <Link href="/admin/users" className="text-sm font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1 mb-4">
          &larr; Back to User Management
        </Link>

        {/* Page Header */}
        <div className="pb-6 border-b border-gray-200 mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Edit User Account</h1>
          <p className="text-sm text-gray-500 mt-1">Modify user details, update role, or change active status.</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-lg mb-6 animate-pulse">
            {successMsg}
          </div>
        )}

        {/* Edit Form */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Full Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Username *</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">System Role *</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                disabled={user?.role === "ADMIN"}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full disabled:bg-gray-100 disabled:cursor-not-allowed"
              >
                {user?.role === "ADMIN" && <option value="ADMIN">Admin (Locked)</option>}
                <option value="SALESMAN">Salesman</option>
                <option value="MANAGER">Manager</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-semibold text-gray-700">Reset Password (optional)</label>
              <input
                type="password"
                placeholder="Leave blank to keep current password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-full"
              />
            </div>

            <div className="flex items-center gap-3 py-2 border-y border-gray-100">
              <input
                type="checkbox"
                id="isActive"
                checked={isActive}
                disabled={user?.role === "ADMIN"}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:bg-gray-100"
              />
              <div>
                <label htmlFor="isActive" className="text-sm font-semibold text-gray-900 cursor-pointer">
                  Account is Active
                </label>
                <p className="text-xs text-gray-500">Deactivating the account will immediately revoke access and log the user out.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4">
              <Link
                href="/admin/users"
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {submitting ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

export default withRoleGuard(EditUser, ["ADMIN"]);
