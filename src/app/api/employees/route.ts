
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    return NextResponse.json(
      { detail: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const incomingUrl = new URL(request.url);
    const params = new URLSearchParams();

    const allowedParams = [
      "search",
      "department",
      "status",
      "limit",
      "offset",
    ];

    for (const key of allowedParams) {
      const value = incomingUrl.searchParams.get(key);

      if (value !== null && value.trim() !== "") {
        params.set(key, value);
      }
    }

    if (!params.has("limit")) {
      params.set("limit", "100");
    }

    const response = await fetch(
      `${apiBaseUrl}/api/v1/employees/?${params.toString()}`,
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error("Employee fetch proxy error:", error);

    return NextResponse.json(
      { detail: "Unable to communicate with the backend." },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    return NextResponse.json(
      { detail: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  try {
    const employeeData = await request.json();

    const response = await fetch(
      `${apiBaseUrl}/api/v1/employees/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(employeeData),
        cache: "no-store",
      }
    );

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error("Employee creation proxy error:", error);

    return NextResponse.json(
      { detail: "Unable to communicate with the backend." },
      { status: 502 }
    );
  }
}
