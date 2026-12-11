
"use client";

import { useState, type FormEvent } from "react";
import type { Employee } from "@/lib/api";

interface EditEmployeeFormProps {
  employee: Employee;
}

export default function EditEmployeeForm({
  employee,
}: EditEmployeeFormProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    first_name: employee.first_name,
    last_name: employee.last_name ?? "",
    email: employee.email,
    phone: employee.phone ?? "",
    department: employee.department ?? "",
    designation: employee.designation ?? "",
    salary: employee.salary?.toString() ?? "",
    joining_date: employee.joining_date ?? "",
    status: employee.status ?? "Active",
  });

  function handleChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        ...form,
        last_name: form.last_name || null,
        phone: form.phone || null,
        department: form.department || null,
        designation: form.designation || null,
        salary: form.salary ? Number(form.salary) : null,
        joining_date: form.joining_date || null,
      };

      const response = await fetch(
        `/api/employees/${employee.employee_id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof result.detail === "string"
            ? result.detail
            : "Unable to update employee details."
        );
      }

      setMessage("Employee updated successfully!");

      setTimeout(() => {
  window.location.reload();
}, 800);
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
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setMessage("");
          setIsOpen(true);
        }}
        className="rounded-lg border border-indigo-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
      >
        Edit
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-2xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Edit Employee
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Employee ID: {employee.employee_id}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {message && (
              <div className="mb-5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
                {message}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { name: "first_name", label: "First Name", required: true },
                  { name: "last_name", label: "Last Name" },
                  { name: "email", label: "Email Address", required: true, type: "email" },
                  { name: "phone", label: "Phone Number", type: "tel" },
                  { name: "department", label: "Department" },
                  { name: "designation", label: "Designation" },
                  { name: "salary", label: "Salary (INR)", type: "number" },
                  { name: "joining_date", label: "Joining Date", type: "date" },
                ].map((field) => (
                  <div key={field.name}>
                    <label
                      htmlFor={`edit-${field.name}-${employee.employee_id}`}
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      {field.label}
                      {field.required && (
                        <span className="text-red-500"> *</span>
                      )}
                    </label>

                    <input
                      id={`edit-${field.name}-${employee.employee_id}`}
                      name={field.name}
                      type={field.type ?? "text"}
                      value={form[field.name as keyof typeof form]}
                      onChange={handleChange}
                      required={field.required}
                      min={field.name === "salary" ? "0" : undefined}
                      step={field.name === "salary" ? "0.01" : undefined}
                      maxLength={field.name === "phone" ? 15 : undefined}
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </div>
                ))}

                <div className="sm:col-span-2">
                  <label
                    htmlFor={`edit-status-${employee.employee_id}`}
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Employment Status
                  </label>

                  <select
                    id={`edit-status-${employee.employee_id}`}
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {loading ? "Updating..." : "Update Employee"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
