import type {
  CompareOffersResponse,
  DemoProfileResponse,
  GapCloserResponse,
  GradBuddyPlanResult,
  SampleLetterSummary,
  ShockConfig,
  SimulationParams,
  SimulationResult,
  StressTestResponse,
  UniversityOffer,
  UniversityOfferBase,
  XRayAnalysisResult,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  async health(): Promise<{
    status: string;
    gradbuddy_mode: string;
    gemini_mode: string;
  }> {
    return fetchJson("/api/health");
  },

  async getDemoProfile(): Promise<DemoProfileResponse> {
    return fetchJson("/api/demo/profile");
  },

  async resetDemoProfile(): Promise<DemoProfileResponse> {
    return fetchJson("/api/demo/reset", { method: "POST" });
  },

  async updateProfile(payload: {
    name: string;
    high_school: string;
    gpa: number;
    intended_major: string;
  }): Promise<DemoProfileResponse["profile"]> {
    return fetchJson("/api/demo/profile", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
  },

  async createOffer(offer: UniversityOfferBase): Promise<UniversityOffer> {
    return fetchJson("/api/offers", {
      method: "POST",
      body: JSON.stringify(offer),
    });
  },

  async deleteOffer(offerId: string): Promise<void> {
    const res = await fetch(`${API_BASE}/api/offers/${offerId}`, { method: "DELETE" });
    if (!res.ok && res.status !== 204) {
      throw new Error(`Failed to delete offer (${res.status})`);
    }
  },

  async simulateTrajectory(offer: UniversityOffer, params: SimulationParams): Promise<SimulationResult> {
    return fetchJson("/api/simulate/trajectory", {
      method: "POST",
      body: JSON.stringify({ offer, params }),
    });
  },

  async getGradBuddyPlan(offer: UniversityOffer, params: SimulationParams): Promise<GradBuddyPlanResult> {
    return fetchJson("/api/simulate/gradbuddy-plan", {
      method: "POST",
      body: JSON.stringify({ offer, params }),
    });
  },

  async compareOffers(offers: UniversityOffer[], params: SimulationParams): Promise<CompareOffersResponse> {
    return fetchJson("/api/simulate/compare", {
      method: "POST",
      body: JSON.stringify({ offers, params }),
    });
  },

  async runStressTest(
    offers: UniversityOffer[],
    params: SimulationParams,
    shocks: ShockConfig
  ): Promise<StressTestResponse> {
    return fetchJson("/api/simulate/stress-test", {
      method: "POST",
      body: JSON.stringify({ offers, params, shocks }),
    });
  },

  async listXRaySamples(): Promise<SampleLetterSummary[]> {
    return fetchJson("/api/xray/samples");
  },

  async analyzeXRaySample(sampleId: string): Promise<XRayAnalysisResult> {
    return fetchJson(`/api/xray/samples/${sampleId}`, { method: "POST" });
  },

  async analyzeXRayUpload(file: File, rawTextHint = ""): Promise<XRayAnalysisResult> {
    const formData = new FormData();
    formData.append("file", file);
    if (rawTextHint.trim()) {
      formData.append("raw_text_hint", rawTextHint);
    }
    const res = await fetch(`${API_BASE}/api/xray/analyze`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`X-Ray Upload Error (${res.status}): ${text}`);
    }
    return res.json() as Promise<XRayAnalysisResult>;
  },

  async optimizeGapCloser(payload: {
    offer: UniversityOffer;
    params: SimulationParams;
    max_effort_budget: number;
    allow_housing_change: boolean;
    allow_credit_acceleration: boolean;
    allow_internships: boolean;
    excluded_lever_ids: string[];
  }): Promise<GapCloserResponse> {
    return fetchJson("/api/optimize/gap-closer", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
