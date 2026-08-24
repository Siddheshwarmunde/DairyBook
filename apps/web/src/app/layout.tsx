import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "DairyBook",
  description: "Dairy farm management system",
};

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: "📊",
  },
  {
    name: "Customers",
    href: "/customers",
    icon: "👥",
  },
  {
    name: "Animals",
    href: "/animals",
    icon: "🐃",
  },
  {
    name: "Milk Collection",
    href: "/milk-collections",
    icon: "🥛",
  },
  {
    name: "Milk Sales",
    href: "/milk-sales",
    icon: "🚚",
  },
  {
    name: "Payments",
    href: "/payments",
    icon: "💰",
  },
  {
    name: "Reports",
    href: "/reports",
    icon: "📈",
  },
];

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-900">
        <div className="flex min-h-screen">
          {/* Sidebar */}
          <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:flex lg:flex-col">
            {/* Logo */}
            <div className="border-b border-slate-200 px-6 py-5">
              <a href="/" className="block">
                <div className="flex items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-xl">
                    🥛
                  </div>

                  <div>
                    <div className="text-xl font-bold text-emerald-700">
                      DairyBook
                    </div>

                    <div className="text-xs text-slate-500">
                      Dairy Management
                    </div>
                  </div>
                </div>
              </a>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-5">
              <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Management
              </p>

              <div className="space-y-1">
                {navigation.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
                  >
                    <span className="flex w-6 justify-center text-lg">
                      {item.icon}
                    </span>

                    <span>{item.name}</span>
                  </a>
                ))}
              </div>
            </nav>

            {/* Tenant */}
            <div className="border-t border-slate-200 p-4">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs text-slate-500">Current Dairy</p>

                <p className="mt-1 font-semibold text-slate-900">Anand Dairy</p>

                <p className="mt-1 text-xs text-emerald-600">Tenant Admin</p>
              </div>
            </div>
          </aside>

          {/* Main */}
          <div className="flex min-w-0 flex-1 flex-col">
            {/* Mobile header */}
            <header className="sticky top-0 z-40 border-b border-slate-200 bg-white lg:hidden">
              <div className="flex items-center justify-between px-4 py-3">
                <a href="/" className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600">
                    🥛
                  </div>

                  <span className="font-bold text-emerald-700">DairyBook</span>
                </a>

                <div className="text-xs font-medium text-slate-500">
                  Anand Dairy
                </div>
              </div>

              {/* Mobile navigation */}
              <nav className="overflow-x-auto border-t border-slate-100 px-3 py-2">
                <div className="flex min-w-max gap-2">
                  {navigation.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      <span>{item.icon}</span>
                      <span>{item.name}</span>
                    </a>
                  ))}
                </div>
              </nav>
            </header>

            {/* Page content */}
            <div className="flex-1">{children}</div>
          </div>
        </div>
      </body>
    </html>
  );
}
