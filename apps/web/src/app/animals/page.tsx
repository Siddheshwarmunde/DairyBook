"use client";

import { FormEvent, useEffect, useState } from "react";

const API_URL = "http://localhost:3001";

type Animal = {
  id: string;
  tenantId: string;
  tagNumber: string;
  name: string | null;
  type: string;
  breed: string | null;
  gender: string;
  dateOfBirth: string | null;
  status: string;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

export default function AnimalsPage() {
  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState<Animal | null>(null);

  const [tagNumber, setTagNumber] = useState("");
  const [name, setName] = useState("");
  const [type, setType] = useState("BUFFALO");
  const [breed, setBreed] = useState("");
  const [gender, setGender] = useState("FEMALE");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    loadAnimals();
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

  async function loadAnimals() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/tenant/animals`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load animals");
      }

      const data = await response.json();

      setAnimals(Array.isArray(data) ? data : (data.value ?? []));
    } catch (err) {
      console.error(err);
      setError("Unable to load animals.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setTagNumber("");
    setName("");
    setType("BUFFALO");
    setBreed("");
    setGender("FEMALE");
    setDateOfBirth("");
    setStatus("ACTIVE");
    setNotes("");
  }

  function openAddForm() {
    setEditingAnimal(null);
    resetForm();
    setError("");
    setShowForm(true);
  }

  function openEditForm(animal: Animal) {
    setEditingAnimal(animal);

    setTagNumber(animal.tagNumber);
    setName(animal.name ?? "");
    setType(animal.type);
    setBreed(animal.breed ?? "");
    setGender(animal.gender);
    setDateOfBirth(
      animal.dateOfBirth ? animal.dateOfBirth.substring(0, 10) : "",
    );
    setStatus(animal.status);
    setNotes(animal.notes ?? "");

    setError("");
    setShowForm(true);
  }

  function closeForm() {
    if (saving) {
      return;
    }

    setShowForm(false);
    setEditingAnimal(null);
    resetForm();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!tagNumber.trim()) {
      setError("Tag number is required.");
      return;
    }

    if (!type.trim()) {
      setError("Animal type is required.");
      return;
    }

    if (!gender.trim()) {
      setError("Gender is required.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const token = await getToken();

      const payload = {
        tagNumber: tagNumber.trim(),
        name: name.trim() || undefined,
        type: type.trim(),
        breed: breed.trim() || undefined,
        gender: gender.trim(),
        dateOfBirth: dateOfBirth || undefined,
        status: status.trim(),
        notes: notes.trim() || undefined,
      };

      let response: Response;

      if (editingAnimal) {
        response = await fetch(
          `${API_URL}/tenant/animals/${editingAnimal.id}`,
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
        response = await fetch(`${API_URL}/tenant/animals`, {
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

        throw new Error(data?.message || "Unable to save animal.");
      }

      await loadAnimals();
      closeForm();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to save animal.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function deleteAnimal(animal: Animal) {
    const confirmed = window.confirm(`Delete animal "${animal.tagNumber}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      const token = await getToken();

      const response = await fetch(`${API_URL}/tenant/animals/${animal.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.message || "Unable to delete animal.");
      }

      await loadAnimals();
    } catch (err) {
      console.error(err);

      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unable to delete animal.");
      }
    }
  }

  function formatDate(value: string | null) {
    if (!value) {
      return "—";
    }

    return new Date(value).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }

  const activeAnimals = animals.filter(
    (animal) => animal.status === "ACTIVE",
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div>
            <a href="/" className="text-2xl font-bold text-emerald-700">
              DairyBook
            </a>

            <p className="text-sm text-slate-500">Animal management</p>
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
            <h1 className="text-3xl font-bold text-slate-900">Animals</h1>

            <p className="mt-1 text-slate-500">Manage your dairy animals.</p>
          </div>

          <button
            type="button"
            onClick={openAddForm}
            className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            + Add Animal
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Summary */}
        <div className="mb-6 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Animals</p>

            <p className="mt-1 text-3xl font-bold text-slate-900">
              {animals.length}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Active Animals</p>

            <p className="mt-1 text-3xl font-bold text-emerald-600">
              {activeAnimals}
            </p>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {loading ? (
            <div className="p-10 text-center text-slate-500">
              Loading animals...
            </div>
          ) : animals.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-5xl">🐃</div>

              <h2 className="mt-3 font-semibold text-slate-900">
                No animals yet
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Add your first animal to get started.
              </p>

              <button
                type="button"
                onClick={openAddForm}
                className="mt-5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Add Animal
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1000px]">
                <thead className="border-b border-slate-200 bg-slate-50">
                  <tr>
                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Tag
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Name
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Type
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Breed
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Gender
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      DOB
                    </th>

                    <th className="px-5 py-4 text-left text-sm font-semibold text-slate-700">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right text-sm font-semibold text-slate-700">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {animals.map((animal) => (
                    <tr
                      key={animal.id}
                      className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-900">
                          {animal.tagNumber}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-700">
                        {animal.name || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-semibold text-blue-700">
                          {animal.type}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {animal.breed || "—"}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {animal.gender}
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(animal.dateOfBirth)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            animal.status === "ACTIVE"
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {animal.status}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(animal)}
                            className="rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => deleteAnimal(animal)}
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
                {editingAnimal ? "Edit Animal" : "Add Animal"}
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the animal information below.
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="grid gap-5 sm:grid-cols-2">
                {/* Tag */}
                <div>
                  <label
                    htmlFor="tagNumber"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Tag Number *
                  </label>

                  <input
                    id="tagNumber"
                    type="text"
                    value={tagNumber}
                    onChange={(event) => setTagNumber(event.target.value)}
                    placeholder="B003"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Name */}
                <div>
                  <label
                    htmlFor="animalName"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Name
                  </label>

                  <input
                    id="animalName"
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Ganga"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Type */}
                <div>
                  <label
                    htmlFor="animalType"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Type *
                  </label>

                  <select
                    id="animalType"
                    value={type}
                    onChange={(event) => setType(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="BUFFALO">BUFFALO</option>
                    <option value="COW">COW</option>
                    <option value="OTHER">OTHER</option>
                  </select>
                </div>

                {/* Breed */}
                <div>
                  <label
                    htmlFor="breed"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Breed
                  </label>

                  <input
                    id="breed"
                    type="text"
                    value={breed}
                    onChange={(event) => setBreed(event.target.value)}
                    placeholder="Murrah"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Gender */}
                <div>
                  <label
                    htmlFor="gender"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Gender *
                  </label>

                  <select
                    id="gender"
                    value={gender}
                    onChange={(event) => setGender(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="FEMALE">FEMALE</option>
                    <option value="MALE">MALE</option>
                  </select>
                </div>

                {/* DOB */}
                <div>
                  <label
                    htmlFor="dateOfBirth"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Date of Birth
                  </label>

                  <input
                    id="dateOfBirth"
                    type="date"
                    value={dateOfBirth}
                    onChange={(event) => setDateOfBirth(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  />
                </div>

                {/* Status */}
                <div>
                  <label
                    htmlFor="status"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Status
                  </label>

                  <select
                    id="status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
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
                    placeholder="Additional information..."
                    rows={3}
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
                    : editingAnimal
                      ? "Update Animal"
                      : "Create Animal"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
