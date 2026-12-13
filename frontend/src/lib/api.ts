import axios from "axios";
export const api = axios.create({ baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000", withCredentials: true, timeout: 40000, headers: { "Content-Type": "application/json" } });
export function apiMessage(error: unknown, fallback: string) { if (axios.isAxiosError(error)) return error.response?.data?.message || fallback; return fallback; }
export function apiCode(error: unknown) {
  if (!axios.isAxiosError(error)) return undefined;
  const code: unknown = error.response?.data?.code;
  return typeof code === "string" ? code : undefined;
}
