import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import nodemailer, { Transporter } from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter: Transporter;
  private readonly from: string;
  private readonly webOrigin: string;

  constructor(config: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: config.get<string>('MAIL_HOST'),
      port: Number(config.get<number>('MAIL_PORT')),
      secure: config.get<string>('MAIL_SECURE') === 'true',
      auth:
        config.get<string>('MAIL_USER') && config.get<string>('MAIL_PASSWORD')
          ? {
              user: config.get<string>('MAIL_USER')!,
              pass: config.get<string>('MAIL_PASSWORD')!,
            }
          : undefined,
    });
    this.from = config.get<string>('MAIL_FROM')!;
    this.webOrigin = config.get<string>('WEB_ORIGIN')!;
  }

  async send(to: string, subject: string, text: string, html?: string): Promise<void> {
    try {
      await this.transporter.sendMail({ from: this.from, to, subject, text, html });
    } catch (err) {
      this.logger.error(`Failed to send mail to ${to}`, err as Error);
    }
  }

  async sendPasswordResetEmail(
    to: string,
    name: string,
    userId: string,
    token: string,
  ): Promise<void> {
    const link = `${this.webOrigin}/password-reset/${userId}/${token}`;
    const subject = 'Reset your 3aweni password';
    const text = `Hi ${name},\n\nWe received a request to reset your 3aweni password. Click the link below within 30 minutes to set a new password:\n\n${link}\n\nIf you did not request this, ignore this email.`;
    await this.send(to, subject, text);
  }

  async sendVerificationEmail(
    to: string,
    name: string,
    userId: string,
    token: string,
  ): Promise<void> {
    const link = `${this.webOrigin}/verify-email/${userId}/${token}`;
    const subject = 'Verify your 3aweni email';
    const text = `Hi ${name},\n\nConfirm your email address to activate your 3aweni account:\n\n${link}`;
    await this.send(to, subject, text);
  }

  async sendContactMessage(to: string, fromName: string, fromEmail: string, message: string) {
    const subject = `New message from ${fromName}`;
    const text = `From: ${fromName} <${fromEmail}>\n\n${message}`;
    await this.send(to, subject, text);
  }
}
