import { config } from "../config/index";
import { Logger } from "../logs/index";

export class EmailService {
  /**
   * Send a generic email. Fallback to logging when Resend is unconfigured.
   */
  static async sendEmail(to: string, subject: string, html: string): Promise<boolean> {
    try {
      if (!config.resendApiKey) {
        Logger.info("EmailService", `[SANDBOX TESTING MODE] Email Simulated successfully:
          To: ${to}
          Subject: ${subject}
          Body: (HTML content truncated for safety)
        `);
        return true;
      }

      // If resend is configured, we can do a real API call
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${config.resendApiKey}`
        },
        body: JSON.stringify({
          from: "CivicAI Support <no-reply@civicai.gov>",
          to,
          subject,
          html
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Resend API failed: ${errText}`);
      }

      Logger.info("EmailService", `Email dispatched successfully via Resend to ${to}`);
      return true;
    } catch (error) {
      Logger.error("EmailService", `Failed to send email to ${to}`, error);
      return false;
    }
  }

  /**
   * Dispatch Onboarding & Registration Emails
   */
  static async sendWelcomeEmail(userName: string, userEmail: string, ip?: string, browser?: string, os?: string) {
    const adminEmail = config.adminEmail;
    const time = new Date().toLocaleString();
    
    const userHtml = `
      <div style="font-family: sans-serif; padding: 24px; color: #1e293b;">
        <h2 style="color: #2563eb; margin-bottom: 16px;">Welcome to CivicAI, ${userName}!</h2>
        <p>Your citizen account has been successfully registered on the CivicAI Platform.</p>
        <p>Now you can write formal municipal letters, trace redressal timelines, and chat with your legal drafting advisor.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 11px; color: #94a3b8;">Registered from IP: ${ip || "Unknown"} | Browser: ${browser || "Unknown"} | OS: ${os || "Unknown"}</p>
      </div>
    `;

    const adminHtml = `
      <div style="font-family: sans-serif; padding: 24px; color: #1e293b; border-left: 4px solid #2563eb;">
        <h3 style="color: #0f172a; margin-top: 0;">[Admin Alert] New Citizen Registration</h3>
        <p>A new user has registered on the CivicAI platform.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 16px;">
          <tr><td style="padding: 6px 0; font-weight: bold; width: 140px;">Citizen Name:</td><td>${userName}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Email Address:</td><td>${userEmail}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">Registration Time:</td><td>${time}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">IP Address:</td><td>${ip || "Unknown"}</td></tr>
          <tr><td style="padding: 6px 0; font-weight: bold;">User Agent:</td><td>${browser || "Unknown"} (${os || "Unknown"})</td></tr>
        </table>
      </div>
    `;

    // Send to User
    await this.sendEmail(userEmail, "Welcome to CivicAI", userHtml);
    
    // Alert ADMIN_EMAIL
    await this.sendEmail(adminEmail, `[Admin Alert] New CivicAI User: ${userName}`, adminHtml);
  }

  /**
   * Dispatch Login Alert Emails
   */
  static async sendLoginAlert(userName: string, userEmail: string, loginCount: number, ip?: string, browser?: string, os?: string) {
    const adminEmail = config.adminEmail;
    const time = new Date().toLocaleString();

    const loginHtml = `
      <div style="font-family: sans-serif; padding: 24px; color: #1e293b;">
        <h3 style="color: #0f172a;">New Login Alert</h3>
        <p>Hello ${userName}, we detected a successful login to your CivicAI account.</p>
        <table style="margin-top: 12px; font-size: 13px; color: #475569;">
          <tr><td style="font-weight: bold; padding-right: 12px;">Time:</td><td>${time}</td></tr>
          <tr><td style="font-weight: bold; padding-right: 12px;">Device / OS:</td><td>${os || "Unknown"}</td></tr>
          <tr><td style="font-weight: bold; padding-right: 12px;">Browser:</td><td>${browser || "Unknown"}</td></tr>
          <tr><td style="font-weight: bold; padding-right: 12px;">IP Address:</td><td>${ip || "Unknown"}</td></tr>
          <tr><td style="font-weight: bold; padding-right: 12px;">Login Count:</td><td>${loginCount}</td></tr>
        </table>
        <p style="font-size: 11px; color: #ef4444; margin-top: 16px;">If this wasn't you, please secure your credentials immediately.</p>
      </div>
    `;

    const adminHtml = `
      <div style="font-family: sans-serif; padding: 24px; color: #1e293b; border-left: 4px solid #10b981;">
        <h3 style="color: #0f172a; margin-top: 0;">[Admin Alert] User Login Activity</h3>
        <p>A user logged into their account.</p>
        <table style="width: 100%; border-collapse: collapse; margin-top: 12px;">
          <tr><td style="padding: 4px 0; font-weight: bold; width: 140px;">Name:</td><td>${userName}</td></tr>
          <tr><td style="padding: 4px 0; font-weight: bold;">Email:</td><td>${userEmail}</td></tr>
          <tr><td style="padding: 4px 0; font-weight: bold;">Total Logins:</td><td>${loginCount}</td></tr>
          <tr><td style="padding: 4px 0; font-weight: bold;">IP Address:</td><td>${ip || "Unknown"}</td></tr>
          <tr><td style="padding: 4px 0; font-weight: bold;">Browser:</td><td>${browser || "Unknown"}</td></tr>
        </table>
      </div>
    `;

    // Send to User
    await this.sendEmail(userEmail, "CivicAI - New Login Detected", loginHtml);

    // Alert ADMIN_EMAIL
    await this.sendEmail(adminEmail, `[Admin Alert] CivicAI Login: ${userName}`, adminHtml);
  }
}
