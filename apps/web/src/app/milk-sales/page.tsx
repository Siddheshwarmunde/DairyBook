"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL = "http://localhost:3001";

type Customer = {
  id: string;
  name: string;
  phone: string | null;
};

type MilkSale = {
  id: string;
  tenantId: string;
  customerId: string;
  saleDate: string;
  quantityLitres: number | string;
  ratePerLitre: number | string;
  amount: number | string;
  paymentStatus: string;
  notes: string | null;
  customer: Customer;
  createdAt: string;
  updatedAt: string;
};

export default function MilkSalesPage() {
  const [sales, setSales] = useState<MilkSale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingSale, setEditingSale] = useState<MilkSale | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [saleDate, setSaleDate] = useState("");
  const [quantityLitres, setQuantityLitres] = useState("");
  const [ratePerLitre, setRatePerLitre] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("UNPAID");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadData();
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

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [salesResponse, customersResponse] = await Promise.all([
        fetch(`${API_URL}/tenant/milk-sales`, {
          headers,
        }),
        fetch(`${API_URL}/tenant/customers`, {
          headers,
        }),
      ]);

      if (!salesResponse.ok) {
        throw new Error("Failed to load milk sales");
      }

      if (!customersResponse.ok) {
        throw new Error("Failed to load customers");
      }

      const salesData = await salesResponse.json();
      const customersData = await customersResponse.json();

      setSales(Array.isArray(salesData) ? salesData : (salesData.value ?? []));

      setCustomers(
        Array.isArray(customersData)
          ? customersData
          : (customersData.value ?? []),
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load milk sales.");
    } finally {
      setLoading(false);
    }
  }

  function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  function resetForm() {
    setCustomerId(customers.length > 0 ? customers[0].id : "");
    setSaleDate(getTodayDate());
    setQuantityLitres("");
    setRatePerLitre("");
    setAmount("");
    setPaymentStatus("UNPAID");
    setNotes("");
  }

  function openAddForm() {
    setEditingSale(null);
    resetForm();
    setError("");
    setShowForm(true);
  }

  function openEditForm(sale: MilkSale) {
    setEditingSale(sale);

    setCustomerId(sale.customerId);

    setSaleDate(
      sale.saleDate ? sale.saleDate.substring(0, 10) : getTodayDate(),
    );

    setQuantityLitres(String(sale.quantityLitres));
    setRatePerLitre(String(sale.ratePerLitre));
    setAmount(String(sale.amount));
    setPaymentStatus(sale.paymentStatus);
    setNotes(sale.notes ?? "");

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingSale(null);
    resetForm();
  }

  function calculateAmount() {
    const quantity = Number(quantityLitres);
    const rate = Number(ratePerLitre);

    if (
      Number.isFinite(quantity) &&
      Number.isFinite(rate) &&
      quantity > 0 &&
      rate > 0
    ) {
      setAmount((quantity * rate).toFixed(2));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (!saleDate) {
      setError("Sale date is required.");
      return;
    }

    if (!quantityLitres || Number(quantityLitres) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    if (!ratePerLitre || Number(ratePerLitre) <= 0) {
      setError("Rate must be greater than zero.");
      return;
    }

    if (!amount || Number(amount) < 0) {
      setError("Amount is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        customerId,
        saleDate,
        quantityLitres: Number(quantityLitres),
        ratePerLitre: Number(ratePerLitre),
        amount: Number(amount),
        paymentStatus,
        notes: notes.trim() || undefined,
      };

      let response: Response;

      if (editingSale) {
        response = await fetch(
          `${API_URL}/tenant/milk-sales/${editingSale.id}`,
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
        response = await fetch(`${API_URL}/tenant/milk-sales`, {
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

        throw new Error(data?.message || "Unable to save milk sale.");
      }

      await loadData();
      closeForm();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save milk sale.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteSale(sale: MilkSale) {
    const confirmed = window.confirm(
      `Delete this milk sale for "${sale.customer?.name}"?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/tenant/milk-sales/${sale.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to delete milk sale.");
      }

      await loadData();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete milk sale.");
      }
    }
  }

  function formatDate(value: string) {
    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  function formatCurrency(value: number | string) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  const totalLitres = sales.reduce(
    (total, sale) => total + Number(sale.quantityLitres),
    0,
  );

  const totalAmount = sales.reduce(
    (total, sale) => total + Number(sale.amount),
    0,
  );

  const unpaidAmount = sales
    .filter((sale) => sale.paymentStatus === "UNPAID")
    .reduce((total, sale) => total + Number(sale.amount), 0);

  const paidAmount = sales
    .filter((sale) => sale.paymentStatus === "PAID")
    .reduce((total, sale) => total + Number(sale.amount), 0);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <a href="/" className="text-2xl font-bold text-emerald-700">
              DairyBook
            </a>

            <p className="text-sm text-slate-500">Milk sales management</p>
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
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Milk Sales</h1>

            <p className="mt-1 text-slate-500">
              Record milk sold to your customers.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            disabled={customers.length === 0}
            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Sale
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary */}
        <div className="mb-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <SummaryCard
            title="Milk Sold"
            value={`${totalLitres.toFixed(2)} L`}
            icon="🥛"
          />

          <SummaryCard
            title="Sales"
            value={formatCurrency(totalAmount)}
            icon="💰"
          />

          <SummaryCard
            title="Paid"
            value={formatCurrency(paidAmount)}
            icon="✅"
          />

          <SummaryCard
            title="Unpaid"
            value={formatCurrency(unpaidAmount)}
            icon="⏳"
          />
        </div>

        {/* No customers */}
        {!loading && customers.length === 0 && (
          <div className="mb-6 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4">
            <p className="font-semibold text-orange-800">No customers found.</p>

            <p className="mt-1 text-sm text-orange-700">
              Add a customer before recording a milk sale.
            </p>

            <a
              href="/customers"
              className="mt-3 inline-block font-semibold text-orange-800 underline"
            >
              Go to Customers
            </a>
          </div>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-slate-500">
              Loading milk sales...
            </div>
          ) : sales.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">🥛</div>

              <h2 className="mt-3 font-semibold text-slate-900">
                No milk sales yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Record your first milk sale.
              </p>

              {customers.length > 0 && (
                <button
                  type="button"
                  onClick={openAddForm}
                  className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Add Sale
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Date
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Customer
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Quantity
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Rate
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Amount
                    </th>

                    <th className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                      Payment
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Notes
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {sales.map((sale) => (
                    <tr
                      key={sale.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(sale.saleDate)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {sale.customer?.name || "Unknown Customer"}
                        </div>

                        {sale.customer?.phone && (
                          <div className="mt-1 text-xs text-slate-500">
                            {sale.customer.phone}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {Number(sale.quantityLitres).toFixed(2)} L
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-slate-600">
                        {formatCurrency(sale.ratePerLitre)}
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {formatCurrency(sale.amount)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            sale.paymentStatus === "PAID"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {sale.paymentStatus}
                        </span>
                      </td>

                      <td className="max-w-[180px] px-5 py-4 text-sm text-slate-600">
                        <span className="line-clamp-2">
                          {sale.notes || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(sale)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteSale(sale)}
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

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingSale ? "Edit Milk Sale" : "Add Milk Sale"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the milk sale information.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Customer */}
                <div>
                  <label
                    htmlFor="customerId"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Customer *
                  </label>

                  <select
                    id="customerId"
                    value={customerId}
                    onChange={(event) => setCustomerId(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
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

                {/* Date */}
                <div>
                  <label
                    htmlFor="saleDate"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Sale Date *
                  </label>

                  <input
                    id="saleDate"
                    type="date"
                    value={saleDate}
                    onChange={(event) => setSaleDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Quantity */}
                <div>
                  <label
                    htmlFor="quantity"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Quantity (Litres) *
                  </label>

                  <input
                    id="quantity"
                    type="number"
                    min="0"
                    step="0.01"
                    value={quantityLitres}
                    onChange={(event) => setQuantityLitres(event.target.value)}
                    placeholder="10"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Rate */}
                <div>
                  <label
                    htmlFor="rate"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Rate / Litre *
                  </label>

                  <input
                    id="rate"
                    type="number"
                    min="0"
                    step="0.01"
                    value={ratePerLitre}
                    onChange={(event) => setRatePerLitre(event.target.value)}
                    onBlur={calculateAmount}
                    placeholder="60"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label
                    htmlFor="amount"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Amount *
                  </label>

                  <input
                    id="amount"
                    type="number"
                    min="0"
                    step="0.01"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="600"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  <button
                    type="button"
                    onClick={calculateAmount}
                    className="mt-2 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Calculate quantity × rate
                  </button>
                </div>

                {/* Payment status */}
                <div>
                  <label
                    htmlFor="paymentStatus"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Payment Status
                  </label>

                  <select
                    id="paymentStatus"
                    value={paymentStatus}
                    onChange={(event) => setPaymentStatus(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="UNPAID">UNPAID</option>
                    <option value="PAID">PAID</option>
                  </select>
                </div>

                {/* Notes */}
                <div className="sm:col-span-2">
                  <label
                    htmlFor="notes"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Notes
                  </label>

                  <textarea
                    id="notes"
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    rows={3}
                    placeholder="Additional information..."
                    className="w-full resize-none rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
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
                    : editingSale
                      ? "Update Sale"
                      : "Create Sale"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function SummaryCard({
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
