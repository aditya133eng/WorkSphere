
const API_BASE_URL = process.env.API_BASE_URL;

export interface Employee {
  employee_id: number;
  first_name: string;
  last_name: string | null;
  email: string;
  phone: string | null;
  department: string | null;
  designation: string | null;
  salary: string | number | null;
  joining_date: string | null;
  status: string | null;
  created_at: string | null;
}

export interface DashboardAnalytics {
  summary: {
    total_employees: number;
    active_employees: number;
    inactive_employees: number;
    average_salary: number;
    highest_salary: number;
    lowest_salary: number;
  };
  department_distribution: {
    department: string;
    employee_count: number;
  }[];
}

async function apiFetch<T>(endpoint: string): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error("API_BASE_URL is not configured.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}


export interface EmployeeFilters {
  search?: string;
  department?: string;
  status?: string;
}

export function getEmployees(
  filters: EmployeeFilters = {}
): Promise<Employee[]> {
  const params = new URLSearchParams();

  params.set("limit", "100");

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  if (filters.department) {
    params.set("department", filters.department);
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  return apiFetch<Employee[]>(
    `/api/v1/employees/?${params.toString()}`
  );
}


export function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  return apiFetch<DashboardAnalytics>("/api/v1/analytics/dashboard");
}
