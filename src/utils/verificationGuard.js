/**
 * Centralized handling of backend verification-restriction API responses.
 * Backend remains the authority — this only maps responses to UI messaging.
 */

export const VERIFICATION_ERROR_CODES = [
  "USER_NOT_VERIFIED",
  "TARGET_USER_NOT_VERIFIED",
  "COUNTERPARTY_NOT_VERIFIED",
  "VERIFICATION_REQUIRED",
  "USER_VERIFICATION_REQUIRED",
  "TRANSACTION_USER_NOT_VERIFIED",
];

export const CONNECTION_REQUIRED_CODE = "CONNECTION_REQUIRED";

const INTERACTION_WARNING =
  "The user you are attempting to interact with has not been verified. Please proceed with caution.";

const TRANSACTION_WARNING =
  "Transactions are not permitted with unverified users. Please verify the user's identity before proceeding.";

const CONNECTION_REQUIRED_WARNING =
  "Please establish a connection first and then book sessions.";

function collectErrorParts(err) {
  const data = err?.response?.data ?? err?.data ?? {};
  const code = String(
    data.reasonCode ??
      data.ReasonCode ??
      data.code ??
      data.errorCode ??
      data.ErrorCode ??
      data.type ??
      data.title ??
      ""
  ).toUpperCase();
  const message = String(
    data.message ?? data.detail ?? data.Message ?? err?.message ?? ""
  );
  const combined = `${code} ${message}`.toUpperCase();
  return { data, code, message, combined };
}

export function isVerificationRestrictionError(err) {
  const { code, combined, data } = collectErrorParts(err);
  if (VERIFICATION_ERROR_CODES.some((c) => code.includes(c) || combined.includes(c))) {
    return true;
  }
  if (data?.requiresVerification === true || data?.userNotVerified === true) {
    return true;
  }
  // Common ASP.NET phrasing
  if (
    /not been verified|not verified|unverified user|verification required|verify.*identity/i.test(
      collectErrorParts(err).message
    )
  ) {
    return true;
  }
  return false;
}

export function isTransactionVerificationError(err) {
  const { code, combined, message } = collectErrorParts(err);
  if (
    code.includes("TRANSACTION") ||
    combined.includes("TRANSACTION_USER_NOT_VERIFIED") ||
    /transaction|payment|booking|financial/i.test(message)
  ) {
    return isVerificationRestrictionError(err);
  }
  // Booking/create flows often use the same USER_NOT_VERIFIED code
  return isVerificationRestrictionError(err);
}

/**
 * @param {unknown} err
 * @param {"interaction"|"transaction"} context
 * @returns {{ restricted: boolean, message: string|null }}
 */
export function interpretVerificationApiError(err, context = "interaction") {
  if (!isVerificationRestrictionError(err)) {
    return { restricted: false, message: null };
  }
  if (context === "transaction" || isTransactionVerificationError(err)) {
    return { restricted: true, message: TRANSACTION_WARNING };
  }
  return { restricted: true, message: INTERACTION_WARNING };
}

export function isConnectionRequiredError(err) {
  const { code, combined, message } = collectErrorParts(err);
  return (
    code.includes(CONNECTION_REQUIRED_CODE) ||
    combined.includes(CONNECTION_REQUIRED_CODE) ||
    /establish a connection first|connection required|connect first.*book/i.test(
      message
    )
  );
}

export function getConnectionRequiredMessage(err) {
  if (!isConnectionRequiredError(err)) return null;
  const { message } = collectErrorParts(err);
  return message || CONNECTION_REQUIRED_WARNING;
}

/** User-facing message for booking/payment flows when restricted. */
export function getTransactionVerificationMessage(err) {
  const connectionMessage = getConnectionRequiredMessage(err);
  if (connectionMessage) return connectionMessage;
  const result = interpretVerificationApiError(err, "transaction");
  return result.restricted ? result.message : null;
}

/** User-facing message for messaging/interaction flows when restricted. */
export function getInteractionVerificationMessage(err) {
  const result = interpretVerificationApiError(err, "interaction");
  return result.restricted ? result.message : null;
}
