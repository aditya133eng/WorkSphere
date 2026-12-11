
import {
  getDashboardAnalytics,
  getEmployees,
  type DashboardAnalytics,
  type Employee,
} from "@/lib/api";

import DepartmentChart from "./components/DepartmentChart";
import EmployeeDirectory from "./components/EmployeeDirectory";
import { Suspense } from "react";
import AddEmployeeForm from "./components/AddEmployeeForm";
import { connection } from "next/server";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

async function DashboardContent() {
  await connection();

  let employees: Employee[] = [];
  let analytics: DashboardAnalytics | null = null;
  let apiError = "";

  try {
    [employees, analytics] = await Promise.all([
      getEmployees(),
      getDashboardAnalytics(),
    ]);
  } catch (error) {
    console.error("WorkSphere API error:", error);

    apiError =
      error instanceof Error
        ? error.message
        : "Unable to connect to the backend.";
  }

  const summary = analytics?.summary;

  const stats = [
    {
      label: "Total Employees",
      value: summary?.total_employees ?? 0,
    },
    {
      label: "Active Employees",
      value: summary?.active_employees ?? 0,
    },
    {
      label: "Inactive Employees",
      value: summary?.inactive_employees ?? 0,
    },
    {
      label: "Average Salary",
      value: summary
        ? formatCurrency(summary.average_salary)
        : "₹0",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50 p-5 text-slate-800 md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-indigo-600">
              WORKSPACE MANAGEMENT
            </p>

            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              WorkSphere Dashboard
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Employee overview and organizational analytics
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <AddEmployeeForm />

            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm">
              <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
              Live Dashboard
            </div>
          </div>
        </header>

        {/* API Error */}
        {apiError ? (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5">
            <h2 className="font-semibold text-red-700">
              Backend connection failed
            </h2>

            <p className="mt-2 text-sm text-red-600">
              {apiError}
            </p>

            <p className="mt-2 text-sm text-slate-600">
              Check that FastAPI is running on port 8000 and
              apps/web/.env.local contains the correct API_BASE_URL.
            </p>
          </div>
        ) : null}

        {/* Dashboard Statistics */}
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <p className="text-sm font-medium text-slate-500">
                {stat.label}
              </p>

              <p className="mt-4 text-3xl font-bold tracking-tight">
                {stat.value}
              </p>
            </div>
          ))}
        </section>

        {/* Analytics */}
        <section className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
            <h2 className="text-lg font-bold">
              Department Distribution
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Employee count by department
            </p>

            <div className="mt-6">
              <DepartmentChart
                data={analytics?.department_distribution ?? []}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-bold">
              Salary Overview
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Organization salary statistics
            </p>

            <div className="mt-6 space-y-6">
              <div>
                <p className="text-sm text-slate-500">
                  Highest Salary
                </p>

                <p className="mt-1 text-xl font-bold">
                  {formatCurrency(summary?.highest_salary ?? 0)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Average Salary
                </p>

                <p className="mt-1 text-xl font-bold">
                  {formatCurrency(summary?.average_salary ?? 0)}
                </p>
              </div>

              <div>
                <p className="text-sm text-slate-500">
                  Lowest Salary
                </p>

                <p className="mt-1 text-xl font-bold">
                  {formatCurrency(summary?.lowest_salary ?? 0)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Employee Directory */}
        <EmployeeDirectory initialEmployees={employees} />

        {/* Footer */}
        <footer className="py-8 text-center text-xs text-slate-400">
          WorkSphere Enterprise · Employee Management System
        </footer>

      </div>
    </main>
  );
}

// Home component - Suspense wrapper
export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-slate-50 p-10">
          <div className="mx-auto max-w-7xl">
            <p className="text-sm text-slate-500">
              Loading WorkSphere Dashboard...
            </p>
          </div>
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
