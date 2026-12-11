
import { NextResponse } from "next/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  const apiBaseUrl = process.env.API_BASE_URL;
  const { id } = await params;

  if (!apiBaseUrl) {
    return NextResponse.json(
      { detail: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid employee ID." },
      { status: 400 }
    );
  }

  try {
    const employeeData = await request.json();

    const response = await fetch(
      `${apiBaseUrl}/api/v1/employees/${id}`,
      {
        method: "PUT",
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
    console.error("Employee update proxy error:", error);

    return NextResponse.json(
      { detail: "Unable to communicate with the backend." },
      { status: 502 }
    );
  }
}


export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  const apiBaseUrl = process.env.API_BASE_URL;
  const { id } = await params;

  if (!apiBaseUrl) {
    return NextResponse.json(
      { detail: "Backend API URL is not configured." },
      { status: 500 }
    );
  }

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json(
      { detail: "Invalid employee ID." },
      { status: 400 }
    );
  }

  try {
    const response = await fetch(
      `${apiBaseUrl}/api/v1/employees/${id}`,
      {
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (response.status === 204) {
      return new Response(null, { status: 204 });
    }

    const result = await response.json();

    return NextResponse.json(result, {
      status: response.status,
    });
  } catch (error) {
    console.error("Employee deletion proxy error:", error);

    return NextResponse.json(
      { detail: "Unable to communicate with the backend." },
      { status: 502 }
    );
  }
}
