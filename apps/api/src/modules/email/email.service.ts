import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface WelcomeEmailData {
  to: string;
  name: string;
  companyName: string;
  loginUrl: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly transporter: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.config.get<string>('smtp.host', 'smtp.gmail.com'),
      port: this.config.get<number>('smtp.port', 587),
      secure: false,
      auth: {
        user: this.config.get<string>('smtp.user'),
        pass: this.config.get<string>('smtp.pass'),
      },
    });
  }

  async sendWelcomeEmail(data: WelcomeEmailData): Promise<void> {
    const smtpUser = this.config.get<string>('smtp.user');

    if (!smtpUser) {
      this.logger.warn(`[Email skipped] No SMTP_USER — would have sent welcome email to ${data.to}`);
      this.logger.log(`Login URL for ${data.to}: ${data.loginUrl}`);
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.config.get<string>('email.from', `RecoLayer <${smtpUser}>`),
        to: data.to,
        subject: `Your RecoLayer workspace is ready — ${data.companyName}`,
        html: this.buildHtml(data),
      });
      this.logger.log(`Welcome email sent to ${data.to}`);
    } catch (err) {
      this.logger.error('Failed to send welcome email', err);
    }
  }

  private buildHtml(data: WelcomeEmailData): string {
    return `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#f7f9fb;font-family:Inter,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0">
    <tr><td align="center" style="padding:40px 16px;">
      <table width="560" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;border:1px solid #e0e2eb;overflow:hidden;">
        <tr>
          <td style="background:#3525cd;padding:32px 40px;">
            <span style="color:#fff;font-size:22px;font-weight:700;letter-spacing:-0.5px;">RecoLayer</span>
          </td>
        </tr>
        <tr>
          <td style="padding:40px;">
            <h1 style="margin:0 0 8px;font-size:22px;color:#191c1e;">Your workspace is ready 🎉</h1>
            <p style="margin:0 0 24px;color:#44474e;font-size:15px;line-height:1.6;">
              Hi ${data.name}, your RecoLayer workspace for <strong>${data.companyName}</strong> has been created.
              You can log in and start integrating intelligent recommendations into your store.
            </p>
            <a href="${data.loginUrl}"
               style="display:inline-block;padding:14px 28px;background:#3525cd;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
              Go to your dashboard →
            </a>
            <p style="margin:24px 0 0;color:#44474e;font-size:14px;">
              Bookmark your login URL:<br>
              <code style="background:#f7f9fb;padding:4px 8px;border-radius:4px;font-size:13px;">${data.loginUrl}</code>
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 40px;border-top:1px solid #e0e2eb;">
            <p style="margin:0;color:#8a8fa8;font-size:12px;">RecoLayer · Recommendation as a Service</p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }
}
