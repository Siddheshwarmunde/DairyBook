"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

import { setAccessToken } from "../../lib/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

type LoginResponse = {
  accessToken: string;

  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    status: string;
  };
};

type MeResponse = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;

  platformRoles?: Array<{
    role?: {
      type: string;
    };
  }>;

  memberships?: Array<{
    tenantId: string;

    tenant?: {
      id: string;
      name: string;
      slug: string;
      status: string;
    };

    role?: {
      type: string;
    };
  }>;
};

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      // ---------------------------------------------
      // LOGIN
      // ---------------------------------------------

      const loginResponse = await fetch(`${API_URL}/auth/login`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email,
          password,
        }),
      });

      const loginData = (await loginResponse.json()) as
        | LoginResponse
        | { message?: string };

      if (!loginResponse.ok) {
        throw new Error(
          "message" in loginData && loginData.message
            ? loginData.message
            : "Invalid email or password",
        );
      }

      if (!("accessToken" in loginData) || !loginData.accessToken) {
        throw new Error("Login succeeded but no access token was returned.");
      }

      // ---------------------------------------------
      // SAVE TOKEN
      // ---------------------------------------------

      setAccessToken(loginData.accessToken);

      // ---------------------------------------------
      // GET CURRENT USER / ROLE
      // ---------------------------------------------

      const meResponse = await fetch(`${API_URL}/auth/me`, {
        method: "GET",

        headers: {
          Authorization: `Bearer ${loginData.accessToken}`,
        },

        cache: "no-store",
      });

      if (!meResponse.ok) {
        throw new Error("Unable to determine your account role.");
      }

      const user = (await meResponse.json()) as MeResponse;

      // ---------------------------------------------
      // PLATFORM ADMIN
      // ---------------------------------------------

      const isPlatformAdmin =
        user.platformRoles?.some((item) => item.role?.type === "PLATFORM") ??
        false;

      if (isPlatformAdmin) {
        router.replace("/platform");
        return;
      }

      // ---------------------------------------------
      // TENANT ADMIN
      // ---------------------------------------------

      const isTenantAdmin =
        user.memberships?.some((item) => item.role?.type === "TENANT") ?? false;

      if (isTenantAdmin) {
        router.replace("/");
        return;
      }

      // ---------------------------------------------
      // NO VALID ROLE
      // ---------------------------------------------

      localStorage.removeItem("accessToken");

      throw new Error("Your account does not have access to DairyBook.");
    } catch (error) {
      console.error("Login error:", error);

      setError(error instanceof Error ? error.message : "Unable to login.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md">
        {/* Logo */}

        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-3xl shadow-lg">
            🥛
          </div>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">DairyBook</h1>

          <p className="mt-1 text-sm text-slate-500">Dairy Management System</p>
        </div>

        {/* Login Card */}

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
          <h2 className="text-2xl font-bold text-slate-900">Sign in</h2>

          <p className="mt-1 mb-6 text-sm text-slate-500">
            Sign in to continue to DairyBook
          </p>

          {/* Error */}

          {error && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Form */}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-emerald-600 px-4 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">DairyBook</p>
      </div>
    </main>
  );
}
