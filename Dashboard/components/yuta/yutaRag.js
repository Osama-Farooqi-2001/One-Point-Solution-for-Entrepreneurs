/**
 * Legacy client-side Yuta mock — no longer used.
 * Replies come from POST /api/ai/yuta via src/api/yutaApi.js.
 */

export const SECURITY_WARNING =
  "I can't help with passwords, CNIC, payment secrets, or changing records. Use the dashboard screens for those.";

export function isSensitiveQuery() {
  return false;
}

export async function buildYutaReply() {
  throw new Error("Yuta client RAG is disabled. Use sendYutaMessage from src/api/yutaApi.js.");
}
