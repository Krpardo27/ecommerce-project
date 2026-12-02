import { Resend } from "resend";
import { getTransporter } from "@/lib/nodemailer";
import { EmailOptions } from "../types/email.types";
import { z } from "zod";

export class EmailService {
  static async send(options: EmailOptions): Promise<void> {
    const useResend =
      process.env.RESEND_API_KEY !== undefined ||
      process.env.RESEND_FROM_EMAIL !== undefined;
    let resendFailure: { name: string; statusCode: number | null } | undefined;

    try {
      const to = z.email().parse(options.to);
      if (useResend) {
        const key = z.string().trim().min(1).parse(process.env.RESEND_API_KEY);
        const from = z
          .string()
          .trim()
          .min(1)
          .parse(process.env.RESEND_FROM_EMAIL);
        const { error } = await new Resend(key).emails.send({
          ...options,
          from,
          to,
        });
        if (error) {
          resendFailure = { name: error.name, statusCode: error.statusCode };
          throw new Error("Resend rechazó el envío");
        }
        return;
      }
      const from = z.email().parse(process.env.EMAIL_FROM);
      await getTransporter().sendMail({ ...options, from, to });
    } catch (error) {
      console.error("No se pudo enviar el email.", {
        provider: useResend ? "Resend" : "SMTP",
        errorName:
          resendFailure?.name ??
          (error instanceof Error ? error.name : "UnknownError"),
        ...(resendFailure ? { statusCode: resendFailure.statusCode } : {}),
      });
      throw new Error("No se pudo enviar el email");
    }
  }
}
