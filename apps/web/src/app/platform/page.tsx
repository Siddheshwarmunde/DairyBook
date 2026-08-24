"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import {
  clearAccessToken,
  getAccessToken,
  getCurrentUser,
  isPlatformAdmin,
} from "../../lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type Tenant = {
  id: string;
  name: string;
  slug: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type TenantResponse =
  | Tenant[]
  | {
      value?: Tenant[];
      Count?: number;
      count?: number;
    };

export default function PlatformPage() {
  const router = useRouter();

  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState<string | null>(null);

  async function loadTenants() {
    const user = await getCurrentUser();

    if (!user) {
      router.replace("/login");
      return;
    }

    if (!isPlatformAdmin(user)) {
      router.replace("/");
      return;
    }

    const token = getAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    try {
      setError("");

      const response = await fetch(`${API_URL}/platform/tenants`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }

      if (response.status === 403) {
        router.replace("/");
        return;
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(errorData?.message || "Unable to load tenants.");
      }

      const data = (await response.json()) as TenantResponse;

      if (Array.isArray(data)) {
        setTenants(data);
      } else {
        setTenants(data.value ?? []);
      }
    } catch (error) {
      console.error("Platform tenants error:", error);

      setError(
        error instanceof Error ? error.message : "Unable to load tenants.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTenants();
  }, []);

  async function updateTenantStatus(
    tenant: Tenant,
    status: "ACTIVE" | "SUSPENDED",
  ) {
    const token = getAccessToken();

    if (!token) {
      router.replace("/login");
      return;
    }

    const action = status === "SUSPENDED" ? "suspend" : "enable";

    const confirmed = window.confirm(
      status === "SUSPENDED"
        ? `Suspend ${tenant.name}? Users of this tenant will lose access.`
        : `Enable ${tenant.name}? Users of this tenant will regain access.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setActionLoading(tenant.id);
      setError("");

      const response = await fetch(`${API_URL}/platform/tenants/${tenant.id}`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
        }),
      });

      if (response.status === 401) {
        clearAccessToken();
        router.replace("/login");
        return;
      }

      if (response.status === 403) {
        throw new Error("You do not have permission to modify this tenant.");
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);

        throw new Error(errorData?.message || `Unable to ${action} tenant.`);
      }

      const updatedTenant = (await response.json()) as Tenant;

      setTenants((currentTenants) =>
        currentTenants.map((item) =>
          item.id === updatedTenant.id ? updatedTenant : item,
        ),
      );
    } catch (error) {
      console.error("Tenant status update error:", error);

      setError(
        error instanceof Error ? error.message : `Unable to ${action} tenant.`,
      );
    } finally {
      setActionLoading(null);
    }
  }

  function logout() {
    clearAccessToken();
    router.replace("/login");
  }

  const trialTenants = tenants.filter(
    (tenant) => tenant.status === "TRIAL",
  ).length;

  const activeTenants = tenants.filter(
    (tenant) => tenant.status === "ACTIVE",
  ).length;

  const suspendedTenants = tenants.filter(
    (tenant) => tenant.status === "SUSPENDED",
  ).length;

  return (
    <main className="min-h-screen bg-slate-100">
      {/* HEADER */}

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl text-white">
              D
            </div>

            <div>
              <h1 className="text-xl font-bold text-slate-900">DairyBook</h1>

              <p className="text-xs text-slate-500">Platform Administration</p>
            </div>
          </div>

          <button
            onClick={logout}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </header>

      {/* CONTENT */}

      <div className="mx-auto max-w-7xl px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">
            Platform Dashboard
          </h2>

          <p className="mt-1 text-slate-500">Manage DairyBook tenants</p>
        </div>

        {/* STATISTICS */}

        <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Total Tenants</p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {tenants.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Active</p>

            <p className="mt-2 text-3xl font-bold text-emerald-600">
              {activeTenants}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Trial</p>

            <p className="mt-2 text-3xl font-bold text-amber-600">
              {trialTenants}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-sm text-slate-500">Suspended</p>

            <p className="mt-2 text-3xl font-bold text-red-600">
              {suspendedTenants}
            </p>
          </div>
        </div>

        {/* ERROR */}

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* TENANTS */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <h3 className="text-lg font-semibold text-slate-900">Tenants</h3>

            <p className="mt-1 text-sm text-slate-500">
              Manage tenant accounts and access.
            </p>
          </div>

          {loading ? (
            <div className="p-8 text-center text-slate-500">
              Loading tenants...
            </div>
          ) : tenants.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              No tenants found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Name
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Slug
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Status
                    </th>

                    <th className="px-6 py-4 text-sm font-semibold text-slate-600">
                      Created
                    </th>

                    <th className="px-6 py-4 text-right text-sm font-semibold text-slate-600">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {tenants.map((tenant) => {
                    const isSuspended = tenant.status === "SUSPENDED";

                    const isLoading = actionLoading === tenant.id;

                    return (
                      <tr key={tenant.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 font-medium text-slate-900">
                          {tenant.name}
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {tenant.slug}
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={
                              isSuspended
                                ? "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700"
                                : tenant.status === "ACTIVE"
                                  ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700"
                                  : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700"
                            }
                          >
                            {tenant.status}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-slate-500">
                          {new Date(tenant.createdAt).toLocaleDateString()}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {isSuspended ? (
                            <button
                              type="button"
                              disabled={isLoading}
                              onClick={() =>
                                updateTenantStatus(tenant, "ACTIVE")
                              }
                              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isLoading ? "Enabling..." : "Enable"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isLoading}
                              onClick={() =>
                                updateTenantStatus(tenant, "SUSPENDED")
                              }
                              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {isLoading ? "Suspending..." : "Suspend"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
