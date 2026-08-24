"use client";

import { useEffect, useState } from "react";

type DashboardData = {
  today: {
    milkCollectedLitres: number;
    milkSalesLitres: number;
    milkSalesAmount: number;
    paymentsReceived: number;
  };
  customers: {
    total: number;
    outstanding: number;
  };
  animals: {
    total: number;
    active: number;
  };
};

type TenantData = {
  tenant: {
    id: string;
    name: string;
    slug: string;
    status: string;
  };
  role: {
    id: string;
    name: string;
    type: string;
  };
};

const API_URL = "http://localhost:3001";

export default function Home() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [tenant, setTenant] = useState<TenantData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        /*
         * Temporary development login.
         *
         * Later we will replace this with a proper login page
         * and store the JWT securely.
         */
        const loginResponse = await fetch(`${API_URL}/auth/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: "admin@ananddairy.com",
            password: "TenantAdmin@12345",
          }),
        });

        if (!loginResponse.ok) {
          throw new Error("Login failed");
        }

        const loginData = await loginResponse.json();

        const token = loginData.accessToken;

        if (!token) {
          throw new Error("Access token was not returned");
        }

        const headers = {
          Authorization: `Bearer ${token}`,
        };

        const [tenantResponse, dashboardResponse] = await Promise.all([
          fetch(`${API_URL}/tenant/me`, {
            headers,
          }),
          fetch(`${API_URL}/tenant/dashboard`, {
            headers,
          }),
        ]);

        if (!tenantResponse.ok) {
          throw new Error("Failed to load tenant");
        }

        if (!dashboardResponse.ok) {
          throw new Error("Failed to load dashboard");
        }

        const tenantData = await tenantResponse.json();
        const dashboardData = await dashboardResponse.json();

        setTenant(tenantData);
        setDashboard(dashboardData);
      } catch (err) {
        console.error(err);
        setError("Unable to load DairyBook dashboard.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-3xl font-bold text-emerald-700">DairyBook</div>

          <p className="mt-2 text-slate-500">Loading your dairy dashboard...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-2xl bg-white border border-red-200 p-8 shadow-sm text-center">
          <div className="text-4xl">⚠️</div>

          <h1 className="mt-4 text-xl font-bold text-slate-900">
            Dashboard unavailable
          </h1>

          <p className="mt-2 text-slate-500">{error}</p>

          <p className="mt-4 text-sm text-slate-400">
            Make sure the DairyBook API is running on port 3001.
          </p>
        </div>
      </main>
    );
  }

  if (!dashboard || !tenant) {
    return null;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-emerald-700">
              DairyBook
            </h1>

            <p className="text-sm text-slate-500">Dairy management system</p>
          </div>

          <div className="text-right">
            <p className="font-semibold text-slate-900">{tenant.tenant.name}</p>

            <p className="text-sm text-slate-500">{tenant.role.name}</p>
          </div>
        </div>
      </header>

      {/* Main */}
      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-900">Dashboard</h2>

          <p className="mt-1 text-slate-500">Overview of your dairy business</p>
        </div>

        {/* Today's statistics */}
        <section>
          <h3 className="mb-4 text-lg font-semibold text-slate-800">Today</h3>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Milk Collected"
              value={`${dashboard.today.milkCollectedLitres} L`}
              description="Today's collection"
              icon="🥛"
            />

            <StatCard
              title="Milk Sold"
              value={`${dashboard.today.milkSalesLitres} L`}
              description="Today's sales"
              icon="🧾"
            />

            <StatCard
              title="Sales Amount"
              value={formatCurrency(dashboard.today.milkSalesAmount)}
              description="Today's milk sales"
              icon="💰"
            />

            <StatCard
              title="Payments Received"
              value={formatCurrency(dashboard.today.paymentsReceived)}
              description="Today's payments"
              icon="💵"
            />
          </div>
        </section>

        {/* Business overview */}
        <section className="mt-10">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">
            Business Overview
          </h3>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Customers"
              value={String(dashboard.customers.total)}
              description="Total customers"
              icon="👥"
            />

            <StatCard
              title="Outstanding"
              value={formatCurrency(dashboard.customers.outstanding)}
              description="Customer outstanding"
              icon="📒"
            />

            <StatCard
              title="Animals"
              value={String(dashboard.animals.total)}
              description="Total animals"
              icon="🐃"
            />

            <StatCard
              title="Active Animals"
              value={String(dashboard.animals.active)}
              description="Currently active"
              icon="✅"
            />
          </div>
        </section>

        {/* Quick actions */}
        <section className="mt-10">
          <h3 className="mb-4 text-lg font-semibold text-slate-800">
            Quick Actions
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <QuickAction title="Customers" icon="👥" />
            <QuickAction title="Animals" icon="🐃" />
            <QuickAction title="Milk Collection" icon="🥛" />
            <QuickAction title="Milk Sales" icon="🧾" />
          </div>
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>

          <p className="mt-1 text-xs text-slate-400">{description}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

function QuickAction({ title, icon }: { title: string; icon: string }) {
  return (
    <button
      type="button"
      className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-emerald-300 hover:bg-emerald-50"
    >
      <span className="text-2xl">{icon}</span>

      <span>
        <span className="block font-semibold text-slate-900">{title}</span>

        <span className="text-sm text-slate-500">
          Manage {title.toLowerCase()}
        </span>
      </span>
    </button>
  );
}
