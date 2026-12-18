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
}
