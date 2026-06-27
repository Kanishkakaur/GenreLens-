const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";

type TokenResponse = {
  access_token: string;
  token_type: string;
  user: {
    id: string;
    email: string;
    full_name?: string | null;
  };
};

type PredictionResponse = {
  percentages: Record<string, number>;
};

type FilePredictionResponse = {
  filename: string;
  chunks_processed?: number;
  percentages: Record<string, number>;
};

function getAuthToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return window.localStorage.getItem("bookscope_token");
}

export function saveAuthToken(token: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem("bookscope_token", token);
  }
}

export function clearAuthToken() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem("bookscope_token");
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  const token = getAuthToken();

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  if (!(init.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => ({}))
    : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      typeof payload === "object" && payload && "detail" in payload
        ? String((payload as { detail?: string }).detail)
        : "Request failed";
    throw new Error(message);
  }

  return payload as T;
}

export async function loginUser(email: string, password: string): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function registerUser(email: string, password: string, fullName: string): Promise<TokenResponse> {
  return request<TokenResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, full_name: fullName || null }),
  });
}

export async function analyzeText(text: string): Promise<PredictionResponse> {
  return request<PredictionResponse>("/predict/text", {
    method: "POST",
    body: JSON.stringify({ text }),
  });
}

export async function analyzeFile(file: File): Promise<FilePredictionResponse> {
  const formData = new FormData();
  formData.append("file", file);

  return request<FilePredictionResponse>("/predict/file", {
    method: "POST",
    body: formData,
  });
}
