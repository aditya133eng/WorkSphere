
"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { Employee } from "@/lib/api";
import EditEmployeeForm from "./EditEmployeeForm";
import DeleteEmployeeButton from "./DeleteEmployeeButton";

interface EmployeeDirectoryProps {
  initialEmployees: Employee[];
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

export default function EmployeeDirectory({
  initialEmployees,
}: EmployeeDirectoryProps) {
  const [employees, setEmployees] = useState(initialEmployees);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const departments = useMemo(
    () =>
      Array.from(
        new Set(
          initialEmployees
            .map((employee) => employee.department)
            .filter((value): value is string => Boolean(value))
        )
      ).sort(),
    [initialEmployees]
  );

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams();

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (department) {
        params.set("department", department);
      }

      if (status) {
        params.set("status", status);
      }

      const query = params.toString();
      const response = await fetch(
        query ? `/api/employees?${query}` : "/api/employees",
        { cache: "no-store" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to fetch employee records."
        );
      }

      setEmployees(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleClear() {
    setSearch("");
    setDepartment("");
    setStatus("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/employees", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Unable to load employee records."
        );
      }

      setEmployees(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6">
      <div className="mb-6">
        <h2 className="text-lg font-bold">Employee Directory</h2>
        <p className="mt-1 text-sm text-slate-500">
          Search and manage employee records
        </p>
      </div>

      <form
        onSubmit={handleSearch}
        className="mb-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4"
      >
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email or designation..."
          className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        />

        <select
          value={department}
          onChange={(event) => setDepartment(event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Departments</option>
          {departments.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search"}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60"
          >
            Clear
          </button>
        </div>
      </form>

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
          {error}
        </div>
      )}

      <div className="mb-4 text-sm text-slate-500">
        Showing <strong>{employees.length}</strong> employee records
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-400">
              <th className="pb-4">Employee</th>
              <th className="pb-4">Department</th>
              <th className="pb-4">Designation</th>
              <th className="pb-4">Salary</th>
              <th className="pb-4">Status</th>
              <th className="pb-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((employee) => (
              <tr
                key={employee.employee_id}
                className="border-b border-slate-100 last:border-0"
              >
                <td className="py-4">
                  <p className="font-semibold">
                    {employee.first_name} {employee.last_name ?? ""}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {employee.email}
                  </p>
                </td>

                <td className="py-4">
                  {employee.department ?? "—"}
                </td>

                <td className="py-4">
                  {employee.designation ?? "—"}
                </td>

                <td className="py-4 font-medium">
                  {employee.salary !== null
                    ? formatCurrency(Number(employee.salary))
                    : "—"}
                </td>

                <td className="py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      employee.status === "Active"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {employee.status ?? "Unknown"}
                  </span>
                </td>

                <td className="py-4">
                  <div className="flex items-center gap-2">
                    <EditEmployeeForm employee={employee} />
                    <DeleteEmployeeButton
                      employeeId={employee.employee_id}
                      employeeName={`${employee.first_name} ${employee.last_name ?? ""}`}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {employees.length === 0 && (
          <p className="py-8 text-center text-sm text-slate-500">
            No employee records found.
          </p>
        )}
      </div>
    </section>
  );
}
