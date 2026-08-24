const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export type AuthUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  status: string;

  platformRoles?: Array<{
    id?: string;
    userId?: string;
    roleId?: string;

    role?: {
      id?: string;
      name: string;
      description?: string;
      type: string;
    };
  }>;

  memberships?: Array<{
    id?: string;
    tenantId: string;
    userId?: string;
    roleId?: string;

    tenant?: {
      id: string;
      name: string;
      slug: string;
      status: string;
    };

    role?: {
      id?: string;
      name: string;
      description?: string;
      type: string;
    };
  }>;
};

export function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("accessToken");
}

export function setAccessToken(token: string): void {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem("accessToken", token);
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem("accessToken");
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  try {
    const response = await fetch(`${API_URL}/auth/me`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      clearAccessToken();
      return null;
    }

    const user = await response.json();

    return user as AuthUser;
  } catch (error) {
    console.error("Failed to load current user:", error);
    return null;
  }
}

export function isPlatformAdmin(user: AuthUser): boolean {
  return (
    user.platformRoles?.some(
      (membership) => membership.role?.type === "PLATFORM",
    ) ?? false
  );
}

export function isTenantAdmin(user: AuthUser): boolean {
  return (
    user.memberships?.some(
      (membership) => membership.role?.type === "TENANT",
    ) ?? false
  );
}

export function getTenantMembership(user: AuthUser) {
  return (
    user.memberships?.find(
      (membership) => membership.role?.type === "TENANT",
    ) ?? null
  );
}
