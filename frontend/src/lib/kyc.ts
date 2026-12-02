import { api } from "@/lib/api";

export type KycState = "not_started" | "pending" | "verified" | "rejected";

export interface KycStatus {
  status: KycState;
  sandboxHint?: string | null;
}

export async function getKycStatus(): Promise<KycStatus> {
  const res = await api.get<KycStatus>("/kyc/status");
  return res.data;
}

export async function startKyc(): Promise<KycStatus> {
  const res = await api.post<KycStatus>("/kyc/start");
  return res.data;
}

export async function confirmKyc(code: string): Promise<KycStatus> {
  const res = await api.post<KycStatus>("/kyc/confirm", { code });
  return res.data;
}
