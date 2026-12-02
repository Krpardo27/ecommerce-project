import { renderVerificationEmail } from "../templates/verification-email";
import { renderPasswordResetEmail } from "../templates/password-reset-email";
import {
  PasswordResetEmailData,
  VerificationEmailData,
} from "../types/email.types";
import { EmailService } from "./EmailService";

export class AuthEmailService {
  static async sendVerificationEmail(
    data: VerificationEmailData,
  ): Promise<void> {
    await EmailService.send({
      to: data.email,
      ...renderVerificationEmail(data),
    });
  }

  static async sendPasswordResetToken(
    data: PasswordResetEmailData,
  ): Promise<void> {
    await EmailService.send({
      to: data.email,
      ...renderPasswordResetEmail(data),
    });
  }
}
