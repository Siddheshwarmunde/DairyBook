"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL = "http://localhost:3001";

type Customer = {
  id: string;
  tenantId: string;
  name: string;
  phone: string | null;
  createdAt: string;
  updatedAt: string;
};

type Outstanding = {
  customerId: string;
  customerName: string;
  totalSales: number | string;
  totalPayments: number | string;
  outstanding: number;
};

type LedgerEntry = {
  date: string;
  type: "SALE" | "PAYMENT";
  description: string;
  referenceId: string;
  debit: number;
  credit: number;
  balance: number;
};

type LedgerResponse = {
  customerId: string;
  customerName: string;
  ledger: LedgerEntry[];
  outstanding: number;
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(
    null,
  );

  const [outstanding, setOutstanding] = useState<Outstanding | null>(null);
  const [ledger, setLedger] = useState<LedgerResponse | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    loadCustomers();
  }, []);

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

  async function loadCustomers() {
    try {
      setLoading(true);
      setError("");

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

      setCustomers(data.value ?? []);
    } catch (err) {
      console.error(err);
      setError("Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }

  function openAddForm() {
    setEditingCustomer(null);
    setName("");
    setPhone("");
    setShowForm(true);
    setError("");
  }

  function openEditForm(customer: Customer) {
    setEditingCustomer(customer);
    setName(customer.name);
    setPhone(customer.phone ?? "");
    setShowForm(true);
    setError("");
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingCustomer(null);
    setName("");
    setPhone("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Customer name is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        name: name.trim(),
        phone: phone.trim() || undefined,
      };

      let response: Response;

      if (editingCustomer) {
        response = await fetch(
          `${API_URL}/tenant/customers/${editingCustomer.id}`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          },
        );
      } else {
        response = await fetch(`${API_URL}/tenant/customers`, {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to save customer.");
      }

      await loadCustomers();
      closeForm();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save customer.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteCustomer(customer: Customer) {
    const confirmed = window.confirm(`Delete customer "${customer.name}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/tenant/customers/${customer.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to delete customer.");
      }

      if (selectedCustomer?.id === customer.id) {
        setSelectedCustomer(null);
        setOutstanding(null);
        setLedger(null);
      }

      await loadCustomers();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete customer.");
      }
    }
  }

  async function viewDetails(customer: Customer) {
    try {
      setSelectedCustomer(customer);
      setOutstanding(null);
      setLedger(null);
      setDetailsLoading(true);
      setError("");

      const token = await getToken();

      const [outstandingResponse, ledgerResponse] = await Promise.all([
        fetch(`${API_URL}/tenant/customers/${customer.id}/outstanding`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),

        fetch(`${API_URL}/tenant/customers/${customer.id}/ledger`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (!outstandingResponse.ok) {
        throw new Error("Failed to load outstanding balance.");
      }

      if (!ledgerResponse.ok) {
        throw new Error("Failed to load customer ledger.");
      }

      const outstandingData = await outstandingResponse.json();
      const ledgerData = await ledgerResponse.json();

      setOutstanding(outstandingData);
      setLedger(ledgerData);
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to load customer details.");
      }
    } finally {
      setDetailsLoading(false);
    }
  }

  function closeDetails() {
    setSelectedCustomer(null);
    setOutstanding(null);
    setLedger(null);
  }

  function formatCurrency(value: number | string) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(value));
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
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

            <p className="text-sm text-slate-500">Customer management</p>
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
        {/* Page heading */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Customers</h1>

            <p className="mt-1 text-slate-500">
              Manage your dairy customers and their balances.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            + Add Customer
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Customer count */}
        <div className="mb-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-slate-500">Total Customers</p>

          <p className="mt-1 text-3xl font-bold text-slate-900">
            {customers.length}
          </p>
        </div>

        {/* Customer table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-slate-500">
              Loading customers...
            </div>
          ) : customers.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-4xl">👥</div>

              <h2 className="mt-3 font-semibold text-slate-900">
                No customers yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add your first customer to get started.
              </p>

              <button
                type="button"
                onClick={openAddForm}
                className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add Customer
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Customer
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Phone
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Created
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {customer.name}
                        </div>

                        <div className="mt-1 text-xs text-slate-400">
                          {customer.id}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {customer.phone || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(customer.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => viewDetails(customer)}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                          >
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditForm(customer)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteCustomer(customer)}
                            className="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingCustomer ? "Edit Customer" : "Add Customer"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the customer information below.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="customer-name"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Name
                </label>

                <input
                  id="customer-name"
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Customer name"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div>
                <label
                  htmlFor="customer-phone"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Phone
                </label>

                <input
                  id="customer-phone"
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-emerald-600 px-5 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingCustomer
                      ? "Update Customer"
                      : "Create Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Details Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 p-4">
          <div className="mx-auto mt-10 w-full max-w-5xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 p-6">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedCustomer.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedCustomer.phone || "No phone number"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            {detailsLoading ? (
              <div className="p-10 text-center text-slate-500">
                Loading customer details...
              </div>
            ) : (
              <div className="p-6">
                {/* Summary */}
                {outstanding && (
                  <div className="grid gap-4 md:grid-cols-3">
                    <SummaryCard
                      title="Total Sales"
                      value={formatCurrency(outstanding.totalSales)}
                    />

                    <SummaryCard
                      title="Total Payments"
                      value={formatCurrency(outstanding.totalPayments)}
                    />

                    <SummaryCard
                      title="Outstanding"
                      value={formatCurrency(outstanding.outstanding)}
                      danger={outstanding.outstanding > 0}
                    />
                  </div>
                )}

                {/* Ledger */}
                <div className="mt-8">
                  <div className="mb-4">
                    <h3 className="text-lg font-bold text-slate-900">
                      Customer Ledger
                    </h3>

                    <p className="text-sm text-slate-500">
                      Sales are debits and payments are credits.
                    </p>
                  </div>

                  {!ledger || ledger.ledger.length === 0 ? (
                    <div className="rounded-xl border border-slate-200 p-8 text-center text-slate-500">
                      No ledger entries found.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-200">
                      <table className="w-full min-w-[750px]">
                        <thead className="bg-slate-50">
                          <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                              Date
                            </th>

                            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                              Type
                            </th>

                            <th className="px-4 py-3 text-left text-sm font-semibold text-slate-700">
                              Description
                            </th>

                            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">
                              Debit
                            </th>

                            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">
                              Credit
                            </th>

                            <th className="px-4 py-3 text-right text-sm font-semibold text-slate-700">
                              Balance
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {ledger.ledger.map((entry, index) => (
                            <tr
                              key={`${entry.referenceId}-${index}`}
                              className="border-t border-slate-100"
                            >
                              <td className="px-4 py-3 text-sm text-slate-600">
                                {formatDate(entry.date)}
                              </td>

                              <td className="px-4 py-3">
                                <span
                                  className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                    entry.type === "SALE"
                                      ? "bg-orange-100 text-orange-700"
                                      : "bg-emerald-100 text-emerald-700"
                                  }`}
                                >
                                  {entry.type}
                                </span>
                              </td>

                              <td className="px-4 py-3 text-sm text-slate-700">
                                {entry.description}
                              </td>

                              <td className="px-4 py-3 text-right text-sm font-medium text-red-600">
                                {entry.debit > 0
                                  ? formatCurrency(entry.debit)
                                  : "—"}
                              </td>

                              <td className="px-4 py-3 text-right text-sm font-medium text-emerald-600">
                                {entry.credit > 0
                                  ? formatCurrency(entry.credit)
                                  : "—"}
                              </td>

                              <td className="px-4 py-3 text-right text-sm font-bold text-slate-900">
                                {formatCurrency(entry.balance)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
  title,
  value,
  danger = false,
}: {
  title: string;
  value: string;
  danger?: boolean;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
      <p className="text-sm text-slate-500">{title}</p>

      <p
        className={`mt-2 text-2xl font-bold ${
          danger ? "text-red-600" : "text-slate-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
