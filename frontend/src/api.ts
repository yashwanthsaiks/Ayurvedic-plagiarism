import type {
    DetectPlagiarismRequest,
    DetectPlagiarismResponse,
    IngestResponse,
} from "./types";

const RAW_BASE_URL =
    import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const API_BASE_URL = RAW_BASE_URL.replace(/\/+$/, "");

async function parseErrorDetail(response: Response): Promise<string> {
    try {
        const data = await response.json();
        if (typeof data?.detail === "string") {
            return data.detail;
        }
        if (Array.isArray(data?.detail)) {
            return data.detail
                .map((item: { msg?: string }) => item?.msg || JSON.stringify(item))
                .join("; ");
        }
        return JSON.stringify(data);
    } catch {
        const text = await response.text().catch(() => "");
        return text || `Request failed with status ${response.status}`;
    }
}

export async function ingestFile(file: File): Promise<IngestResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE_URL}/ingest`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const detail = await parseErrorDetail(response);
        throw new Error(detail);
    }

    return (await response.json()) as IngestResponse;
}

export async function ingestUrl(url: string): Promise<IngestResponse> {
    const formData = new FormData();
    formData.append("url", url);

    const response = await fetch(`${API_BASE_URL}/ingest`, {
        method: "POST",
        body: formData,
    });

    if (!response.ok) {
        const detail = await parseErrorDetail(response);
        throw new Error(detail);
    }

    return (await response.json()) as IngestResponse;
}

export async function detectPlagiarism(
    payload: DetectPlagiarismRequest
): Promise<DetectPlagiarismResponse> {
    const response = await fetch(`${API_BASE_URL}/detect-plagiarism`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
    });

    if (!response.ok) {
        const detail = await parseErrorDetail(response);
        throw new Error(detail);
    }

    return (await response.json()) as DetectPlagiarismResponse;
}