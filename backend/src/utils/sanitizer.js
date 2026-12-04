/**
 * FraudLens PII Redaction & Privacy Sanitizer
 * Automatically detects and scrubs sensitive personal data before storage and publication.
 */

// Common regex patterns for PII
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(\+91[\-\s]?)?[6789]\d{9}\b/g;
const CARD_REGEX = /\b(?:\d{4}[-\s]?){3}\d{4}\b/g;
const AADHAAR_REGEX = /\b\d{4}\s\d{4}\s\d{4}\b/g;
const PAN_REGEX = /\b[A-Z]{5}[0-9]{4}[A-Z]{1}\b/gi;
const UPI_HANDLE_REGEX = /[a-zA-Z0-9.\-_]{2,49}@(okhdfcbank|okaxis|oksbi|okicici|paytm|ybl|ibl|upi)\b/gi;
const OTP_KEYWORD_REGEX = /\b(otp|one[-\s]time[-\s]password|pin|password|cvv)[:\s]+[a-zA-Z0-9]{4,8}\b/gi;

export function sanitizeText(text) {
  if (!text || typeof text !== 'string') return '';

  let sanitized = text;

  sanitized = sanitized.replace(EMAIL_REGEX, '[REDACTED_EMAIL]');
  sanitized = sanitized.replace(PHONE_REGEX, '[REDACTED_PHONE]');
  sanitized = sanitized.replace(CARD_REGEX, '[REDACTED_CARD]');
  sanitized = sanitized.replace(AADHAAR_REGEX, '[REDACTED_ID]');
  sanitized = sanitized.replace(PAN_REGEX, '[REDACTED_PAN]');
  sanitized = sanitized.replace(UPI_HANDLE_REGEX, '[REDACTED_UPI]');
  sanitized = sanitized.replace(OTP_KEYWORD_REGEX, '[REDACTED_SECRET]');

  return sanitized.trim();
}

export function detectSensitiveContent(text) {
  if (!text || typeof text !== 'string') return { hasSensitiveData: false, findings: [] };

  const findings = [];
  if (EMAIL_REGEX.test(text)) findings.push('email_detected');
  if (PHONE_REGEX.test(text)) findings.push('phone_number_detected');
  if (CARD_REGEX.test(text)) findings.push('card_number_detected');
  if (AADHAAR_REGEX.test(text) || PAN_REGEX.test(text)) findings.push('gov_id_detected');
  if (UPI_HANDLE_REGEX.test(text)) findings.push('upi_id_detected');

  return {
    hasSensitiveData: findings.length > 0,
    findings,
  };
}

