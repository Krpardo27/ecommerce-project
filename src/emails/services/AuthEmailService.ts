<<<<<<< HEAD
import { emailConfig } from "../config/config";
import { renderPasswordResetEmail, renderPasswordResetEmailText } from "../templates/PasswordResetEmail";
import {
  renderVerificationEmail,
  renderVerificationEmailText,
} from "../templates/VerificationEmail";
import { PasswordResetEmailData, VerificationEmailData } from "../types/email.types";
=======
import { renderPasswordResetEmail } from "../templates/password-reset-email";
import { renderVerificationEmail } from "../templates/verification-email";
import {
  PasswordResetEmailData,
  VerificationEmailData,
} from "../types/email.types";
>>>>>>> origin/23-nov
import { EmailService } from "./EmailService";

export class AuthEmailService {
  static async sendVerificationEmail(
    data: VerificationEmailData,
  ): Promise<void> {
    await EmailService.send({
<<<<<<< HEAD
      from: emailConfig.from.verification,
      to: data.email,
      subject: "Ecommerce Project - Confirma tu cuenta",
      text: renderVerificationEmailText(data),
      html: renderVerificationEmail(data),
=======
      to: data.email,
      ...renderVerificationEmail(data),
>>>>>>> origin/23-nov
    });
  }

  static async sendPasswordResetToken(
    data: PasswordResetEmailData,
  ): Promise<void> {
    await EmailService.send({
<<<<<<< HEAD
      from: emailConfig.from.passwordReset,
      to: data.email,
      subject: "Ecommerce Project - Reestablece tu Password",
      text: renderPasswordResetEmailText(data),
      html: renderPasswordResetEmail(data),
    });
  }
}

=======
      to: data.email,
      ...renderPasswordResetEmail(data),
    });
  }
}
>>>>>>> origin/23-nov
