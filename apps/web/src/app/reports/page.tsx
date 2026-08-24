"use client";

import { useEffect, useState } from "react";

const API_URL = "http://localhost:3001";

type DailyReport = {
  date: string;
  milkCollection: {
    totalLitres: number;
    morningLitres: number;
    eveningLitres: number;
    entries: Array<{
      id: string;
      animalId: string;
      animalTagNumber: string;
      animalName: string;
      session: string;
      quantityLitres: number;
      fat: number | null;
      snf: number | null;
      ratePerLitre: number | null;
      amount: number | null;
    }>;
  };
  sales: {
    totalLitres: number;
    totalAmount: number;
    count: number;
    entries: Array<{
      id: string;
      customerId: string;
      customerName: string;
      quantityLitres: number;
      ratePerLitre: number;
      amount: number;
      paymentStatus: string;
    }>;
  };
  payments: {
    totalAmount: number;
    count: number;
    entries: Array<{
      id: string;
      customerId: string;
      customerName: string;
      milkSaleId: string | null;
      amount: number;
      method: string;
      reference: string | null;
    }>;
  };
};

type MonthlyReport = {
  year: number;
  month: number;
  summary: {
    milkCollectedLitres: number;
    morningMilkLitres: number;
    eveningMilkLitres: number;
    milkSoldLitres: number;
    salesAmount: number;
    paymentsReceived: number;
    outstanding: number;
    customerCount: number;
    activeAnimalCount: number;
    milkCollectionEntries: number;
    salesCount: number;
    paymentsCount: number;
  };
  dailyBreakdown: Array<{
    date: string;
    milkCollectedLitres: number;
    milkSoldLitres: number;
    salesAmount: number;
    paymentsReceived: number;
  }>;
};

type CustomerReport = {
  customer: {
    id: string;
    name: string;
    phone: string | null;
  };
  summary: {
    totalSales: number;
    totalPayments: number;
    outstanding: number;
  };
  sales: Array<{
    id: string;
    date: string;
    quantityLitres: number;
    ratePerLitre: number;
    amount: number;
    paymentStatus: string;
    notes: string | null;
  }>;
  payments: Array<{
    id: string;
    date: string;
    amount: number;
    method: string;
    reference: string | null;
    milkSaleId: string | null;
    notes: string | null;
  }>;
};

type Customer = {
  id: string;
  name: string;
  phone: string | null;
};

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState<"daily" | "monthly" | "customer">(
    "daily",
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [dailyDate, setDailyDate] = useState(getTodayDate());
  const [dailyReport, setDailyReport] = useState<DailyReport | null>(null);

  const [monthlyYear, setMonthlyYear] = useState(new Date().getFullYear());

  const [monthlyMonth, setMonthlyMonth] = useState(new Date().getMonth() + 1);

  const [monthlyReport, setMonthlyReport] = useState<MonthlyReport | null>(
    null,
  );

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");

  const [customerReport, setCustomerReport] = useState<CustomerReport | null>(
    null,
  );

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (activeTab === "daily") {
      loadDailyReport();
    }

    if (activeTab === "monthly") {
      loadMonthlyReport();
    }

    if (activeTab === "customer" && selectedCustomerId) {
      loadCustomerReport(selectedCustomerId);
    }
  }, [activeTab, dailyDate, monthlyYear, monthlyMonth, selectedCustomerId]);

  async function getToken() {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: "admin@ananddairy.com",
        password: "TenantAdmin@12345",
      }),
    });

    if (!response.ok) {
      throw new Error("Login failed");
    }

    const data = await response.json();

    if (!data.accessToken) {
      throw new Error("Access token was not returned");
    }

    return data.accessToken;
  }

  async function loadInitialData() {
    try {
      const token = await getToken();

      const response = await fetch(`${API_URL}/tenant/customers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load customers");
      }

      const data = await response.json();

      const customerList = Array.isArray(data) ? data : (data.value ?? []);

      setCustomers(customerList);

      if (customerList.length > 0) {
        setSelectedCustomerId(customerList[0].id);
      }
    } catch (err) {
      console.error(err);
      setError("Unable to load report data.");
    }
  }

  async function loadDailyReport() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/tenant/reports/daily?date=${dailyDate}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load daily report");
      }

      const data = await response.json();

      setDailyReport(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load daily report.");
    } finally {
      setLoading(false);
    }
  }

  async function loadMonthlyReport() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/tenant/reports/monthly?year=${monthlyYear}&month=${monthlyMonth}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load monthly report");
      }

      const data = await response.json();

      setMonthlyReport(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load monthly report.");
    } finally {
      setLoading(false);
    }
  }

  async function loadCustomerReport(customerId: string) {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/tenant/reports/customer/${customerId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        throw new Error("Failed to load customer report");
      }

      const data = await response.json();

      setCustomerReport(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load customer report.");
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatMonth(year: number, month: number) {
    return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
      month: "long",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <a href="/" className="text-2xl font-bold text-emerald-700">
              DairyBook
            </a>

            <p className="text-sm text-slate-500">Reports & analytics</p>
          </div>

          <a
            href="/"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Dashboard
          </a>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-6 py-8">
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Reports</h1>

          <p className="mt-1 text-slate-500">
            View daily, monthly, and customer-wise business reports.
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-2 shadow-sm">
          <button
            type="button"
            onClick={() => setActiveTab("daily")}
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold ${
              activeTab === "daily"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Daily Report
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("monthly")}
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold ${
              activeTab === "monthly"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Monthly Report
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("customer")}
            className={`rounded-lg px-5 py-2.5 text-sm font-semibold ${
              activeTab === "customer"
                ? "bg-emerald-600 text-white"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Customer Report
          </button>
        </div>

        {loading && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white p-5 text-center text-slate-500">
            Loading report...
          </div>
        )}

        {/* DAILY */}
        {activeTab === "daily" && dailyReport && (
          <section>
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end sm:justify-between">
              <div>
                <label
                  htmlFor="dailyDate"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Report Date
                </label>

                <input
                  id="dailyDate"
                  type="date"
                  value={dailyDate}
                  onChange={(event) => setDailyDate(event.target.value)}
                  className="rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div className="text-sm text-slate-500">
                Report for{" "}
                <span className="font-semibold text-slate-900">
                  {formatDate(dailyReport.date)}
                </span>
              </div>
            </div>

            <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Milk Collected"
                value={`${dailyReport.milkCollection.totalLitres.toFixed(2)} L`}
                icon="🥛"
              />

              <StatCard
                title="Milk Sold"
                value={`${dailyReport.sales.totalLitres.toFixed(2)} L`}
                icon="🚚"
              />

              <StatCard
                title="Sales Amount"
                value={formatCurrency(dailyReport.sales.totalAmount)}
                icon="💰"
              />

              <StatCard
                title="Payments Received"
                value={formatCurrency(dailyReport.payments.totalAmount)}
                icon="✅"
              />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <ReportCard title="Milk Collection">
                <div className="grid grid-cols-2 gap-4">
                  <MiniStat
                    label="Morning"
                    value={`${dailyReport.milkCollection.morningLitres.toFixed(2)} L`}
                  />

                  <MiniStat
                    label="Evening"
                    value={`${dailyReport.milkCollection.eveningLitres.toFixed(2)} L`}
                  />
                </div>

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                          Animal
                        </th>

                        <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                          Session
                        </th>

                        <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                          Litres
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {dailyReport.milkCollection.entries.map((entry) => (
                        <tr
                          key={entry.id}
                          className="border-b border-slate-100"
                        >
                          <td className="px-3 py-3 text-sm">
                            <div className="font-medium text-slate-900">
                              {entry.animalName}
                            </div>

                            <div className="text-xs text-slate-500">
                              {entry.animalTagNumber}
                            </div>
                          </td>

                          <td className="px-3 py-3 text-sm text-slate-600">
                            {entry.session}
                          </td>

                          <td className="px-3 py-3 text-right text-sm font-semibold">
                            {entry.quantityLitres.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {dailyReport.milkCollection.entries.length === 0 && (
                    <EmptyState text="No milk collection entries." />
                  )}
                </div>
              </ReportCard>

              <ReportCard title="Milk Sales">
                <div className="mb-4 flex justify-between text-sm">
                  <span className="text-slate-500">Sales count</span>

                  <span className="font-semibold text-slate-900">
                    {dailyReport.sales.count}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                          Customer
                        </th>

                        <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                          Litres
                        </th>

                        <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {dailyReport.sales.entries.map((entry) => (
                        <tr
                          key={entry.id}
                          className="border-b border-slate-100"
                        >
                          <td className="px-3 py-3 text-sm font-medium text-slate-900">
                            {entry.customerName}
                          </td>

                          <td className="px-3 py-3 text-right text-sm text-slate-600">
                            {entry.quantityLitres.toFixed(2)}
                          </td>

                          <td className="px-3 py-3 text-right text-sm font-semibold">
                            {formatCurrency(entry.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {dailyReport.sales.entries.length === 0 && (
                    <EmptyState text="No sales entries." />
                  )}
                </div>
              </ReportCard>

              <ReportCard title="Payments Received">
                <div className="mb-4 flex justify-between text-sm">
                  <span className="text-slate-500">Payment count</span>

                  <span className="font-semibold text-slate-900">
                    {dailyReport.payments.count}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200">
                        <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                          Customer
                        </th>

                        <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">
                          Method
                        </th>

                        <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                          Amount
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {dailyReport.payments.entries.map((entry) => (
                        <tr
                          key={entry.id}
                          className="border-b border-slate-100"
                        >
                          <td className="px-3 py-3 text-sm font-medium text-slate-900">
                            {entry.customerName}
                          </td>

                          <td className="px-3 py-3 text-center">
                            <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">
                              {entry.method}
                            </span>
                          </td>

                          <td className="px-3 py-3 text-right text-sm font-semibold text-emerald-700">
                            {formatCurrency(entry.amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {dailyReport.payments.entries.length === 0 && (
                    <EmptyState text="No payments received." />
                  )}
                </div>
              </ReportCard>
            </div>
          </section>
        )}

        {/* MONTHLY */}
        {activeTab === "monthly" && monthlyReport && (
          <section>
            <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-end">
              <div>
                <label
                  htmlFor="monthlyYear"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Year
                </label>

                <input
                  id="monthlyYear"
                  type="number"
                  value={monthlyYear}
                  onChange={(event) =>
                    setMonthlyYear(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 sm:w-32"
                />
              </div>

              <div>
                <label
                  htmlFor="monthlyMonth"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Month
                </label>

                <select
                  id="monthlyMonth"
                  value={monthlyMonth}
                  onChange={(event) =>
                    setMonthlyMonth(Number(event.target.value))
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 sm:w-48"
                >
                  {Array.from({ length: 12 }, (_, index) => index + 1).map(
                    (month) => (
                      <option key={month} value={month}>
                        {new Date(2000, month - 1, 1).toLocaleDateString(
                          "en-IN",
                          {
                            month: "long",
                          },
                        )}
                      </option>
                    ),
                  )}
                </select>
              </div>

              <div className="pb-2 text-sm text-slate-500">
                {formatMonth(monthlyReport.year, monthlyReport.month)}
              </div>
            </div>

            <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Milk Collected"
                value={`${monthlyReport.summary.milkCollectedLitres.toFixed(2)} L`}
                icon="🥛"
              />

              <StatCard
                title="Milk Sold"
                value={`${monthlyReport.summary.milkSoldLitres.toFixed(2)} L`}
                icon="🚚"
              />

              <StatCard
                title="Sales"
                value={formatCurrency(monthlyReport.summary.salesAmount)}
                icon="💰"
              />

              <StatCard
                title="Payments"
                value={formatCurrency(monthlyReport.summary.paymentsReceived)}
                icon="✅"
              />
            </div>

            <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                title="Outstanding"
                value={formatCurrency(monthlyReport.summary.outstanding)}
                icon="⏳"
              />

              <StatCard
                title="Customers"
                value={String(monthlyReport.summary.customerCount)}
                icon="👥"
              />

              <StatCard
                title="Active Animals"
                value={String(monthlyReport.summary.activeAnimalCount)}
                icon="🐃"
              />

              <StatCard
                title="Sales Count"
                value={String(monthlyReport.summary.salesCount)}
                icon="📋"
              />
            </div>

            <ReportCard title="Daily Breakdown">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                  <thead>
                    <tr className="border-b border-slate-200">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500">
                        Date
                      </th>

                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                        Milk Collected
                      </th>

                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                        Milk Sold
                      </th>

                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                        Sales
                      </th>

                      <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500">
                        Payments
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {monthlyReport.dailyBreakdown.map((day) => (
                      <tr key={day.date} className="border-b border-slate-100">
                        <td className="px-4 py-3 text-sm font-medium text-slate-900">
                          {formatDate(day.date)}
                        </td>

                        <td className="px-4 py-3 text-right text-sm">
                          {day.milkCollectedLitres.toFixed(2)} L
                        </td>

                        <td className="px-4 py-3 text-right text-sm">
                          {day.milkSoldLitres.toFixed(2)} L
                        </td>

                        <td className="px-4 py-3 text-right text-sm font-semibold">
                          {formatCurrency(day.salesAmount)}
                        </td>

                        <td className="px-4 py-3 text-right text-sm font-semibold text-emerald-700">
                          {formatCurrency(day.paymentsReceived)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {monthlyReport.dailyBreakdown.length === 0 && (
                  <EmptyState text="No activity for this month." />
                )}
              </div>
            </ReportCard>
          </section>
        )}

        {/* CUSTOMER */}
        {activeTab === "customer" && (
          <section>
            <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <label
                htmlFor="customer"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Select Customer
              </label>

              <select
                id="customer"
                value={selectedCustomerId}
                onChange={(event) => setSelectedCustomerId(event.target.value)}
                className="w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="">Select customer</option>

                {customers.map((customer) => (
                  <option key={customer.id} value={customer.id}>
                    {customer.name}
                    {customer.phone ? ` - ${customer.phone}` : ""}
                  </option>
                ))}
              </select>
            </div>

            {customerReport && (
              <>
                <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h2 className="text-2xl font-bold text-slate-900">
                    {customerReport.customer.name}
                  </h2>

                  {customerReport.customer.phone && (
                    <p className="mt-1 text-sm text-slate-500">
                      {customerReport.customer.phone}
                    </p>
                  )}
                </div>

                <div className="mb-6 grid gap-5 md:grid-cols-3">
                  <StatCard
                    title="Total Sales"
                    value={formatCurrency(customerReport.summary.totalSales)}
                    icon="💰"
                  />

                  <StatCard
                    title="Total Payments"
                    value={formatCurrency(customerReport.summary.totalPayments)}
                    icon="✅"
                  />

                  <StatCard
                    title="Outstanding"
                    value={formatCurrency(customerReport.summary.outstanding)}
                    icon="⏳"
                  />
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <ReportCard title="Sales History">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px]">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                              Date
                            </th>

                            <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                              Litres
                            </th>

                            <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                              Amount
                            </th>

                            <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">
                              Status
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {customerReport.sales.map((sale) => (
                            <tr
                              key={sale.id}
                              className="border-b border-slate-100"
                            >
                              <td className="px-3 py-3 text-sm">
                                {formatDate(sale.date)}
                              </td>

                              <td className="px-3 py-3 text-right text-sm">
                                {sale.quantityLitres.toFixed(2)}
                              </td>

                              <td className="px-3 py-3 text-right text-sm font-semibold">
                                {formatCurrency(sale.amount)}
                              </td>

                              <td className="px-3 py-3 text-center">
                                <span
                                  className={`rounded-full px-2 py-1 text-xs font-semibold ${
                                    sale.paymentStatus === "PAID"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : "bg-red-100 text-red-700"
                                  }`}
                                >
                                  {sale.paymentStatus}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {customerReport.sales.length === 0 && (
                        <EmptyState text="No sales found." />
                      )}
                    </div>
                  </ReportCard>

                  <ReportCard title="Payment History">
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[600px]">
                        <thead>
                          <tr className="border-b border-slate-200">
                            <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                              Date
                            </th>

                            <th className="px-3 py-3 text-center text-xs font-semibold text-slate-500">
                              Method
                            </th>

                            <th className="px-3 py-3 text-right text-xs font-semibold text-slate-500">
                              Amount
                            </th>

                            <th className="px-3 py-3 text-left text-xs font-semibold text-slate-500">
                              Reference
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {customerReport.payments.map((payment) => (
                            <tr
                              key={payment.id}
                              className="border-b border-slate-100"
                            >
                              <td className="px-3 py-3 text-sm">
                                {formatDate(payment.date)}
                              </td>

                              <td className="px-3 py-3 text-center">
                                <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold">
                                  {payment.method}
                                </span>
                              </td>

                              <td className="px-3 py-3 text-right text-sm font-semibold text-emerald-700">
                                {formatCurrency(payment.amount)}
                              </td>

                              <td className="px-3 py-3 text-sm text-slate-600">
                                {payment.reference || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>

                      {customerReport.payments.length === 0 && (
                        <EmptyState text="No payments found." />
                      )}
                    </div>
                  </ReportCard>
                </div>
              </>
            )}

            {!selectedCustomerId && customers.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
                Select a customer to view their report.
              </div>
            )}

            {customers.length === 0 && (
              <div className="rounded-2xl border border-orange-200 bg-orange-50 p-10 text-center text-orange-700">
                No customers found.
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: string;
  icon: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>

          <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
        </div>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

function ReportCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="mb-5 text-lg font-bold text-slate-900">{title}</h2>

      {children}
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-500">{label}</p>

      <p className="mt-1 text-lg font-bold text-slate-900">{value}</p>
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return <div className="py-8 text-center text-sm text-slate-500">{text}</div>;
}
