import { config } from '../config/env.js';
import { supabase, isLiveSupabase } from '../config/supabase.js';

const welcomedUserIds = new Set();

export class EmailService {
  static async sendFirstLoginEmail(user) {
    if (!user?.id || !user?.email) {
      return { sent: false, reason: 'missing_user' };
    }

    if (welcomedUserIds.has(user.id) || user.user_metadata?.welcome_email_sent) {
      return { sent: false, alreadySent: true };
    }

    // Mark in memory immediately to avoid duplicate sends on parallel requests
    welcomedUserIds.add(user.id);

    if (!config.brevoApiKey) {
      return { sent: false, reason: 'brevo_api_key_not_configured' };
    }

    const displayName = user.user_metadata?.full_name || user.email.split('@')[0] || 'there';
    const provider = user.app_metadata?.provider === 'google' ? 'Google' : 'Email';

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #102542;">
        <h2 style="color: #1668e3; margin-top: 0;">Welcome to FraudLens, ${displayName}!</h2>
        <p style="line-height: 1.6;">
          Your account (<strong>${user.email}</strong>) was signed in to <strong>FraudLens</strong> for the first time using <strong>${provider}</strong>.
        </p>
        <p style="line-height: 1.6;">
          You can now report cyber-fraud incidents privately, check suspect UPI IDs/links with <strong>Scam Checker</strong>, generate structured <strong>Complaint Dossiers</strong>, and explore <strong>Digital Sensitization</strong> lessons.
        </p>
        <div style="padding: 12px 14px; background: #fff8e6; border-left: 4px solid #e69f24; border-radius: 6px; margin: 18px 0; font-size: 13px;">
          <strong>Emergency reminder:</strong> If you have lost money in an active cyber fraud in India, call <strong>1930</strong> immediately or report at <strong>cybercrime.gov.in</strong>.
        </div>
        <p style="font-size: 12px; color: #64748b;">
          If you did not sign in to FraudLens, please secure your ${provider} account immediately.
        </p>
      </div>
    `;

    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': config.brevoApiKey,
        },
        body: JSON.stringify({
          sender: { name: 'FraudLens', email: config.brevoSenderEmail },
          to: [{ email: user.email, name: displayName }],
          subject: 'Welcome to FraudLens — First-time Sign-In Confirmation',
          htmlContent,
        }),
      });

      if (!res.ok) {
        welcomedUserIds.delete(user.id);
        return { sent: false, reason: 'brevo_request_failed' };
      }

      // Persist welcome_email_sent flag in Supabase user_metadata so it never re-sends after restarts
      if (isLiveSupabase && supabase && config.supabaseServiceKey) {
        await supabase.auth.admin
          .updateUserById(user.id, {
            user_metadata: { ...(user.user_metadata || {}), welcome_email_sent: true },
          })
          .catch(() => {});
      }

      return { sent: true };
    } catch {
      welcomedUserIds.delete(user.id);
      return { sent: false, reason: 'network_error' };
    }
  }

  static async sendPasswordResetEmail(email, redirectTo) {
    if (!email) {
      throw Object.assign(new Error('Email address is required.'), { statusCode: 400 });
    }
    if (!isLiveSupabase || !supabase || !config.supabaseServiceKey) {
      throw Object.assign(new Error('Password reset service is not configured on the server.'), { statusCode: 503 });
    }
    if (!config.brevoApiKey) {
      throw Object.assign(new Error('Email delivery (BREVO_API_KEY) is not configured on the server.'), { statusCode: 503 });
    }

    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email,
      options: { redirectTo },
    });

    if (error || !data?.properties?.action_link) {
      throw Object.assign(
        new Error(error?.message || 'Could not generate password reset link. Check that this email is registered.'),
        { statusCode: 400 }
      );
    }

    const resetLink = data.properties.action_link;
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; color: #102542;">
        <h2 style="color: #1668e3; margin-top: 0;">Reset your FraudLens password</h2>
        <p style="line-height: 1.6;">
          We received a request to reset the password for your FraudLens account (<strong>${email}</strong>).
        </p>
        <p style="margin: 24px 0;">
          <a href="${resetLink}" style="display: inline-block; padding: 12px 22px; background: #1668e3; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700;">
            Reset Password
          </a>
        </p>
        <p style="font-size: 12px; color: #64748b; line-height: 1.5;">
          If the button doesn't work, copy and paste this link into your browser:<br />
          <a href="${resetLink}" style="color: #1668e3; word-break: break-all;">${resetLink}</a>
        </p>
        <p style="font-size: 12px; color: #64748b;">
          If you did not request a password reset, you can safely ignore this email.
        </p>
      </div>
    `;

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': config.brevoApiKey,
      },
      body: JSON.stringify({
        sender: { name: 'FraudLens', email: config.brevoSenderEmail },
        to: [{ email }],
        subject: 'Reset your FraudLens password',
        htmlContent,
      }),
    });

    if (!res.ok) {
      const errBody = await res.text().catch(() => '');
      throw Object.assign(
        new Error(`Email delivery failed via Brevo (${res.status}). ${errBody.slice(0, 140)}`),
        { statusCode: 502 }
      );
    }

    return { sent: true };
  }

  static async sendFamilyTriageAlertEmail(recipients = [], circle = {}, triageRequest = {}) {
    const validRecipients = recipients
      .filter((r) => r?.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r.email))
      .map((r) => ({ email: r.email, name: r.display_name || 'Family Member' }));

    if (validRecipients.length === 0) {
      return { sent: false, reason: 'no_recipient_emails', count: 0 };
    }
    if (!config.brevoApiKey || process.env.NODE_ENV === 'test') {
      return { sent: false, reason: 'brevo_skipped_or_unconfigured', count: validRecipients.length };
    }

    const riskColor =
      triageRequest.auto_risk_level === 'High'
        ? '#dc2626'
        : triageRequest.auto_risk_level === 'Medium'
          ? '#d97706'
          : '#047857';
    const escapeHtml = (val) =>
      String(val || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const findingsHtml = (triageRequest.auto_findings || [])
      .map((f) => `<li style="margin-bottom:4px;">${escapeHtml(f)}</li>`)
      .join('');
    const familyUrl = `${config.corsOrigin}/family`;

    const safeCircleName = escapeHtml(circle.name || 'Family Circle');
    const safeRequester = escapeHtml(triageRequest.requester_name || 'A family member');
    const safeChannel = escapeHtml(triageRequest.channel || 'WhatsApp');
    const safeAmount = escapeHtml(triageRequest.amount_requested || '');
    const safeRisk = escapeHtml(triageRequest.auto_risk_level || 'Medium');
    const safeCategory = escapeHtml(triageRequest.auto_category || 'Suspicious Message');
    const safeMessage = escapeHtml(triageRequest.message_text || '');
    const safeIdentifier = escapeHtml(triageRequest.identifier || '');

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; color: #102542;">
        <div style="padding: 6px 12px; background: #eff6ff; color: #1d4ed8; display: inline-block; border-radius: 999px; font-size: 12px; font-weight: 700;">
          FRAUDLENS FAMILY SHIELD ALERT · ${safeCircleName}
        </div>
        <h2 style="margin: 14px 0 8px; color: #0f172a;">
          ${safeRequester} asked you to verify a suspicious message
        </h2>
        <p style="margin: 0 0 14px; font-size: 14px; color: #475569;">
          Channel: <strong>${safeChannel}</strong>
          ${safeAmount ? ` · Amount Asked: <strong>${safeAmount}</strong>` : ''}
        </p>
        <div style="padding: 12px 14px; border-left: 4px solid ${riskColor}; background: #f8fafc; border-radius: 6px; margin-bottom: 14px;">
          <strong style="color: ${riskColor};">Auto Risk: ${safeRisk} (${safeCategory})</strong>
          <p style="margin: 8px 0 0; font-size: 14px; color: #0f172a;">${safeMessage}</p>
          ${safeIdentifier ? `<p style="margin: 6px 0 0; font-size: 13px;"><strong>Identifier:</strong> ${safeIdentifier}</p>` : ''}
        </div>
        <ul style="font-size: 13px; color: #334155; padding-left: 18px; margin-bottom: 18px;">
          ${findingsHtml}
        </ul>
        <p style="margin: 20px 0;">
          <a href="${familyUrl}" style="display: inline-block; padding: 12px 20px; background: #1668e3; color: #ffffff; text-decoration: none; border-radius: 8px; font-weight: 700;">
            Open Family Shield to Advise (Safe / Scam)
          </a>
        </p>
        <div style="padding: 10px 12px; background: #fef2f2; border-radius: 6px; font-size: 12px; color: #991b1b;">
          <strong>Safety Reminder:</strong> Tell your family member NOT to pay, scan QR codes, or share OTP/UPI PIN until verified. For active fraud in India, dial <strong>1930</strong> or visit <strong>cybercrime.gov.in</strong>.
        </div>
      </div>
    `;

    try {
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'api-key': config.brevoApiKey,
        },
        body: JSON.stringify({
          sender: { name: 'FraudLens Family Shield', email: config.brevoSenderEmail },
          to: validRecipients,
          subject: `[Family Check] ${triageRequest.requester_name} needs help verifying a ${triageRequest.auto_risk_level}-risk message`,
          htmlContent,
        }),
      });
      return { sent: res.ok, count: res.ok ? validRecipients.length : 0 };
    } catch {
      return { sent: false, reason: 'network_error', count: 0 };
    }
  }
}
