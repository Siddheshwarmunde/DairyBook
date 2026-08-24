"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL = "http://localhost:3001";

type Animal = {
  id: string;
  tagNumber: string;
  name: string | null;
  type: string;
  status: string;
};

type MilkCollection = {
  id: string;
  tenantId: string;
  animalId: string;
  collectionDate: string;
  session: string;
  quantityLitres: number | string;
  fat: number | string | null;
  snf: number | string | null;
  ratePerLitre: number | string | null;
  amount: number | string | null;
  notes: string | null;
  animal: Animal;
  createdAt: string;
  updatedAt: string;
};

export default function MilkCollectionsPage() {
  const [collections, setCollections] = useState<MilkCollection[]>([]);
  const [animals, setAnimals] = useState<Animal[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingCollection, setEditingCollection] =
    useState<MilkCollection | null>(null);

  const [animalId, setAnimalId] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [session, setSession] = useState("MORNING");
  const [quantityLitres, setQuantityLitres] = useState("");
  const [fat, setFat] = useState("");
  const [snf, setSnf] = useState("");
  const [ratePerLitre, setRatePerLitre] = useState("");
  const [amount, setAmount] = useState("");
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

      const [collectionsResponse, animalsResponse] = await Promise.all([
        fetch(`${API_URL}/tenant/milk-collections`, {
          headers,
        }),
        fetch(`${API_URL}/tenant/animals`, {
          headers,
        }),
      ]);

      if (!collectionsResponse.ok) {
        throw new Error("Failed to load milk collections");
      }

      if (!animalsResponse.ok) {
        throw new Error("Failed to load animals");
      }

      const collectionsData = await collectionsResponse.json();
      const animalsData = await animalsResponse.json();

      setCollections(
        Array.isArray(collectionsData)
          ? collectionsData
          : (collectionsData.value ?? []),
      );

      setAnimals(
        Array.isArray(animalsData) ? animalsData : (animalsData.value ?? []),
      );
    } catch (err) {
      console.error(err);
      setError("Unable to load milk collection data.");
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
    setAnimalId(animals.length > 0 ? animals[0].id : "");
    setCollectionDate(getTodayDate());
    setSession("MORNING");
    setQuantityLitres("");
    setFat("");
    setSnf("");
    setRatePerLitre("");
    setAmount("");
    setNotes("");
  }

  function openAddForm() {
    setEditingCollection(null);
    resetForm();
    setError("");
    setShowForm(true);
  }

  function openEditForm(collection: MilkCollection) {
    setEditingCollection(collection);

    setAnimalId(collection.animalId);

    setCollectionDate(
      collection.collectionDate
        ? collection.collectionDate.substring(0, 10)
        : getTodayDate(),
    );

    setSession(collection.session);
    setQuantityLitres(String(collection.quantityLitres));
    setFat(collection.fat !== null ? String(collection.fat) : "");
    setSnf(collection.snf !== null ? String(collection.snf) : "");
    setRatePerLitre(
      collection.ratePerLitre !== null ? String(collection.ratePerLitre) : "",
    );
    setAmount(collection.amount !== null ? String(collection.amount) : "");
    setNotes(collection.notes ?? "");

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingCollection(null);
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

    if (!animalId) {
      setError("Please select an animal.");
      return;
    }

    if (!collectionDate) {
      setError("Collection date is required.");
      return;
    }

    if (!session) {
      setError("Session is required.");
      return;
    }

    if (!quantityLitres || Number(quantityLitres) <= 0) {
      setError("Quantity must be greater than zero.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        animalId,
        collectionDate,
        session,
        quantityLitres: Number(quantityLitres),
        fat: fat ? Number(fat) : undefined,
        snf: snf ? Number(snf) : undefined,
        ratePerLitre: ratePerLitre ? Number(ratePerLitre) : undefined,
        amount: amount ? Number(amount) : undefined,
        notes: notes.trim() || undefined,
      };

      let response: Response;

      if (editingCollection) {
        response = await fetch(
          `${API_URL}/tenant/milk-collections/${editingCollection.id}`,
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
        response = await fetch(`${API_URL}/tenant/milk-collections`, {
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

        throw new Error(data?.message || "Unable to save milk collection.");
      }

      await loadData();
      closeForm();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save milk collection.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteCollection(collection: MilkCollection) {
    const animalName =
      collection.animal?.name || collection.animal?.tagNumber || "this animal";

    const confirmed = window.confirm(
      `Delete ${collection.session.toLowerCase()} milk collection for ${animalName}?`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/tenant/milk-collections/${collection.id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to delete milk collection.");
      }

      await loadData();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete milk collection.");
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

  function formatNumber(value: number | string | null) {
    if (value === null || value === undefined) {
      return "—";
    }

    return Number(value).toFixed(2);
  }

  function formatCurrency(value: number | string | null) {
    if (value === null || value === undefined) {
      return "—";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(value));
  }

  const totalLitres = collections.reduce(
    (total, collection) => total + Number(collection.quantityLitres),
    0,
  );

  const morningLitres = collections
    .filter((collection) => collection.session === "MORNING")
    .reduce(
      (total, collection) => total + Number(collection.quantityLitres),
      0,
    );

  const eveningLitres = collections
    .filter((collection) => collection.session === "EVENING")
    .reduce(
      (total, collection) => total + Number(collection.quantityLitres),
      0,
    );

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <a href="/" className="text-2xl font-bold text-emerald-700">
              DairyBook
            </a>

            <p className="text-sm text-slate-500">Milk collection management</p>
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
            <h1 className="text-3xl font-bold text-slate-900">
              Milk Collection
            </h1>

            <p className="mt-1 text-slate-500">
              Record and manage daily milk production.
            </p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            disabled={animals.length === 0}
            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            + Add Collection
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
            title="Total Milk"
            value={`${totalLitres.toFixed(2)} L`}
            icon="🥛"
          />

          <SummaryCard
            title="Morning"
            value={`${morningLitres.toFixed(2)} L`}
            icon="🌅"
          />

          <SummaryCard
            title="Evening"
            value={`${eveningLitres.toFixed(2)} L`}
            icon="🌆"
          />
        </div>

        {/* No animals warning */}
        {!loading && animals.length === 0 && (
          <div className="mb-6 rounded-xl border border-orange-200 bg-orange-50 px-5 py-4">
            <p className="font-semibold text-orange-800">No animals found.</p>

            <p className="mt-1 text-sm text-orange-700">
              Add an animal before recording milk collection.
            </p>

            <a
              href="/animals"
              className="mt-3 inline-block font-semibold text-orange-800 underline"
            >
              Go to Animals
            </a>
          </div>
        )}

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-slate-500">
              Loading milk collections...
            </div>
          ) : collections.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">🥛</div>

              <h2 className="mt-3 font-semibold text-slate-900">
                No milk collections yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Record your first milk collection.
              </p>

              {animals.length > 0 && (
                <button
                  type="button"
                  onClick={openAddForm}
                  className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Add Collection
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
                      Animal
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Session
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Quantity
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Fat
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      SNF
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Rate
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Amount
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {collections.map((collection) => (
                    <tr
                      key={collection.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(collection.collectionDate)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">
                          {collection.animal?.name || "Unnamed"}
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {collection.animal?.tagNumber}
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            collection.session === "MORNING"
                              ? "bg-amber-100 text-amber-700"
                              : "bg-indigo-100 text-indigo-700"
                          }`}
                        >
                          {collection.session}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {formatNumber(collection.quantityLitres)} L
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-slate-600">
                        {formatNumber(collection.fat)}
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-slate-600">
                        {formatNumber(collection.snf)}
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-slate-600">
                        {formatCurrency(collection.ratePerLitre)}
                      </td>

                      <td className="px-5 py-4 text-right font-semibold text-slate-900">
                        {formatCurrency(collection.amount)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(collection)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteCollection(collection)}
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

      {/* Add/Edit modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-slate-900">
                {editingCollection
                  ? "Edit Milk Collection"
                  : "Add Milk Collection"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the milk collection information.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Animal */}
                <div>
                  <label
                    htmlFor="animalId"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Animal *
                  </label>

                  <select
                    id="animalId"
                    value={animalId}
                    onChange={(event) => setAnimalId(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="">Select animal</option>

                    {animals
                      .filter((animal) => animal.status === "ACTIVE")
                      .map((animal) => (
                        <option key={animal.id} value={animal.id}>
                          {animal.tagNumber}
                          {animal.name ? ` - ${animal.name}` : ""}
                        </option>
                      ))}
                  </select>
                </div>

                {/* Date */}
                <div>
                  <label
                    htmlFor="collectionDate"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Date *
                  </label>

                  <input
                    id="collectionDate"
                    type="date"
                    value={collectionDate}
                    onChange={(event) => setCollectionDate(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Session */}
                <div>
                  <label
                    htmlFor="session"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Session *
                  </label>

                  <select
                    id="session"
                    value={session}
                    onChange={(event) => setSession(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="MORNING">MORNING</option>
                    <option value="EVENING">EVENING</option>
                  </select>
                </div>

                {/* Quantity */}
                <div>
                  <label
                    htmlFor="quantityLitres"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Quantity (Litres) *
                  </label>

                  <input
                    id="quantityLitres"
                    type="number"
                    step="0.01"
                    min="0"
                    value={quantityLitres}
                    onChange={(event) => setQuantityLitres(event.target.value)}
                    placeholder="7.20"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Fat */}
                <div>
                  <label
                    htmlFor="fat"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Fat %
                  </label>

                  <input
                    id="fat"
                    type="number"
                    step="0.01"
                    min="0"
                    value={fat}
                    onChange={(event) => setFat(event.target.value)}
                    placeholder="7.00"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* SNF */}
                <div>
                  <label
                    htmlFor="snf"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    SNF %
                  </label>

                  <input
                    id="snf"
                    type="number"
                    step="0.01"
                    min="0"
                    value={snf}
                    onChange={(event) => setSnf(event.target.value)}
                    placeholder="8.90"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Rate */}
                <div>
                  <label
                    htmlFor="ratePerLitre"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Rate / Litre
                  </label>

                  <input
                    id="ratePerLitre"
                    type="number"
                    step="0.01"
                    min="0"
                    value={ratePerLitre}
                    onChange={(event) => setRatePerLitre(event.target.value)}
                    onBlur={calculateAmount}
                    placeholder="55"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label
                    htmlFor="amount"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Amount
                  </label>

                  <input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="396"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />

                  <button
                    type="button"
                    onClick={calculateAmount}
                    className="mt-2 text-xs font-semibold text-emerald-700 hover:underline"
                  >
                    Calculate from quantity × rate
                  </button>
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
                    : editingCollection
                      ? "Update Collection"
                      : "Create Collection"}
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
