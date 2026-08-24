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
  customerId: string;
  saleDate: string;
  quantityLitres: number | string;
  ratePerLitre: number | string;
  amount: number | string;
  paymentStatus: string;
  customer: Customer;
};

type Payment = {
  id: string;
  tenantId: string;
  customerId: string;
  milkSaleId: string | null;
  paymentDate: string;
  amount: number | string;
  method: string;
  reference: string | null;
  notes: string | null;
  customer: Customer;
  milkSale: MilkSale | null;
  createdAt: string;
  updatedAt: string;
};

export default function PaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [sales, setSales] = useState<MilkSale[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);

  const [customerId, setCustomerId] = useState("");
  const [milkSaleId, setMilkSaleId] = useState("");
  const [paymentDate, setPaymentDate] = useState("");
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("CASH");
  const [reference, setReference] = useState("");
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

      const [paymentsResponse, customersResponse, salesResponse] =
        await Promise.all([
          fetch(`${API_URL}/tenant/payments`, {
            headers,
          }),

          fetch(`${API_URL}/tenant/customers`, {
            headers,
          }),

          fetch(`${API_URL}/tenant/milk-sales`, {
            headers,
          }),
        ]);

      if (!paymentsResponse.ok) {
        throw new Error("Failed to load payments");
      }

      if (!customersResponse.ok) {
        throw new Error("Failed to load customers");
      }

      if (!salesResponse.ok) {
        throw new Error("Failed to load milk sales");
      }

      const paymentsData = await paymentsResponse.json();
      const customersData = await customersResponse.json();
      const salesData = await salesResponse.json();

      setPayments(
        Array.isArray(paymentsData) ? paymentsData : (paymentsData.value ?? []),
      );

      setCustomers(
        Array.isArray(customersData)
          ? customersData
          : (customersData.value ?? []),
      );

      setSales(Array.isArray(salesData) ? salesData : (salesData.value ?? []));
    } catch (err) {
      console.error(err);
      setError("Unable to load payments.");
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

    setMilkSaleId("");
    setPaymentDate(getTodayDate());
    setAmount("");
    setMethod("CASH");
    setReference("");
    setNotes("");
  }

  function openAddForm() {
    setEditingPayment(null);
    resetForm();
    setError("");
    setShowForm(true);
  }

  function openEditForm(payment: Payment) {
    setEditingPayment(payment);

    setCustomerId(payment.customerId);
    setMilkSaleId(payment.milkSaleId ?? "");

    setPaymentDate(
      payment.paymentDate
        ? payment.paymentDate.substring(0, 10)
        : getTodayDate(),
    );

    setAmount(String(payment.amount));
    setMethod(payment.method);
    setReference(payment.reference ?? "");
    setNotes(payment.notes ?? "");

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingPayment(null);
    resetForm();
  }

  function getCustomerSales(customerIdValue: string) {
    return sales.filter((sale) => sale.customerId === customerIdValue);
  }

  function getSaleRemainingAmount(sale: MilkSale) {
    const alreadyPaid = payments
      .filter(
        (payment) =>
          payment.milkSaleId === sale.id && payment.id !== editingPayment?.id,
      )
      .reduce((total, payment) => total + Number(payment.amount), 0);

    return Math.max(0, Number(sale.amount) - alreadyPaid);
  }

  function handleCustomerChange(value: string) {
    setCustomerId(value);
    setMilkSaleId("");

    const customerSales = getCustomerSales(value);

    if (customerSales.length === 1) {
      setMilkSaleId(customerSales[0].id);
    }
  }

  function handleSaleChange(value: string) {
    setMilkSaleId(value);

    const sale = sales.find((item) => item.id === value);

    if (sale) {
      const remaining = getSaleRemainingAmount(sale);

      if (remaining > 0) {
        setAmount(remaining.toFixed(2));
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!customerId) {
      setError("Please select a customer.");
      return;
    }

    if (!paymentDate) {
      setError("Payment date is required.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Payment amount must be greater than zero.");
      return;
    }

    if (!method) {
      setError("Payment method is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        customerId,
        milkSaleId: milkSaleId || undefined,
        paymentDate,
        amount: Number(amount),
        method,
        reference: reference.trim() || undefined,
        notes: notes.trim() || undefined,
      };

      let response: Response;

      if (editingPayment) {
        response = await fetch(
          `${API_URL}/tenant/payments/${editingPayment.id}`,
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
        response = await fetch(`${API_URL}/tenant/payments`, {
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

        throw new Error(data?.message || "Unable to save payment.");
      }

      await loadData();
      closeForm();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save payment.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deletePayment(payment: Payment) {
    const confirmed = window.confirm(
      `Delete this payment of ${formatCurrency(payment.amount)}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/tenant/payments/${payment.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to delete payment.");
      }

      await loadData();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete payment.");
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

  const totalPayments = payments.reduce(
    (total, payment) => total + Number(payment.amount),
    0,
  );

  const cashPayments = payments
    .filter((payment) => payment.method === "CASH")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  const upiPayments = payments
    .filter((payment) => payment.method === "UPI")
    .reduce((total, payment) => total + Number(payment.amount), 0);

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <a href="/" className="text-2xl font-bold text-emerald-700">
              DairyBook
            </a>

            <p className="text-sm text-slate-500">Payment management</p>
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
            <h1 className="text-3xl font-bold text-slate-900">Payments</h1>

            <p className="mt-1 text-slate-500">
              Record and manage customer payments.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            disabled={customers.length === 0}
            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Payment
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary */}
        <div className="mb-6 grid gap-5 sm:grid-cols-3">
          <SummaryCard
            title="Total Received"
            value={formatCurrency(totalPayments)}
            icon="💰"
          />

          <SummaryCard
            title="Cash"
            value={formatCurrency(cashPayments)}
            icon="💵"
          />

          <SummaryCard
            title="UPI"
            value={formatCurrency(upiPayments)}
            icon="📱"
          />
        </div>

        {/* No customers */}
        {!loading && customers.length === 0 && (
          <div className="mb-6 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4">
            <p className="font-semibold text-orange-800">No customers found.</p>

            <p className="mt-1 text-sm text-orange-700">
              Add a customer before recording a payment.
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
              Loading payments...
            </div>
          ) : payments.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">💰</div>

              <h2 className="mt-3 font-semibold text-slate-900">
                No payments yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Record your first customer payment.
              </p>

              {customers.length > 0 && (
                <button
                  type="button"
                  onClick={openAddForm}
                  className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Add Payment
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

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Sale
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Amount
                    </th>

                    <th className="px-5 py-4 text-center text-sm font-semibold text-slate-700">
                      Method
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Reference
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
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(payment.paymentDate)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {payment.customer?.name || "Unknown Customer"}
                        </div>

                        {payment.customer?.phone && (
                          <div className="mt-1 text-xs text-slate-500">
                            {payment.customer.phone}
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {payment.milkSale ? (
                          <div>
                            <div>
                              {Number(payment.milkSale.quantityLitres).toFixed(
                                2,
                              )}{" "}
                              L
                            </div>

                            <div className="mt-1 text-xs text-slate-400">
                              {formatCurrency(payment.milkSale.amount)}
                            </div>
                          </div>
                        ) : (
                          "General payment"
                        )}
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-emerald-700">
                        {formatCurrency(payment.amount)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            payment.method === "UPI"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-emerald-100 text-emerald-700"
                          }`}
                        >
                          {payment.method}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {payment.reference || "—"}
                      </td>

                      <td className="max-w-[180px] px-5 py-4 text-sm text-slate-600">
                        <span className="line-clamp-2">
                          {payment.notes || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(payment)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deletePayment(payment)}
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
                {editingPayment ? "Edit Payment" : "Add Payment"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Record money received from a customer.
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
                    onChange={(event) =>
                      handleCustomerChange(event.target.value)
                    }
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

                {/* Sale */}
                <div>
                  <label
                    htmlFor="milkSaleId"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Related Milk Sale
                  </label>

                  <select
                    id="milkSaleId"
                    value={milkSaleId}
                    onChange={(event) => handleSaleChange(event.target.value)}
                    disabled={!customerId}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none disabled:bg-slate-100 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">General payment</option>

                    {getCustomerSales(customerId).map((sale) => {
                      const remaining = getSaleRemainingAmount(sale);

                      return (
                        <option key={sale.id} value={sale.id}>
                          {formatDate(sale.saleDate)} —{" "}
                          {Number(sale.quantityLitres).toFixed(2)} L — Remaining{" "}
                          {formatCurrency(remaining)}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label
                    htmlFor="paymentDate"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Payment Date *
                  </label>

                  <input
                    id="paymentDate"
                    type="date"
                    value={paymentDate}
                    onChange={(event) => setPaymentDate(event.target.value)}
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
                    placeholder="300"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  {milkSaleId && (
                    <p className="mt-2 text-xs text-slate-500">
                      Remaining on selected sale:{" "}
                      {formatCurrency(
                        getSaleRemainingAmount(
                          sales.find((sale) => sale.id === milkSaleId)!,
                        ),
                      )}
                    </p>
                  )}
                </div>

                {/* Method */}
                <div>
                  <label
                    htmlFor="method"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Payment Method *
                  </label>

                  <select
                    id="method"
                    value={method}
                    onChange={(event) => setMethod(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="CASH">CASH</option>
                    <option value="UPI">UPI</option>
                  </select>
                </div>

                {/* Reference */}
                <div>
                  <label
                    htmlFor="reference"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Reference
                  </label>

                  <input
                    id="reference"
                    type="text"
                    value={reference}
                    onChange={(event) => setReference(event.target.value)}
                    placeholder="UPI-001"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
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
                    placeholder="Payment details..."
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
                    : editingPayment
                      ? "Update Payment"
                      : "Create Payment"}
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
