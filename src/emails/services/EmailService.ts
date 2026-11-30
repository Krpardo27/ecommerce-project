import { Resend } from "resend";
import { getTransporter } from "@/lib/nodemailer";
import { EmailOptions } from "../types/email.types";
import { z } from "zod";

export class EmailService {
  static async send(options: EmailOptions): Promise<void> {
    try {
      const to = z.email().parse(options.to);
      if (
        process.env.RESEND_API_KEY !== undefined ||
        process.env.RESEND_FROM_EMAIL !== undefined
      ) {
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
        if (error) throw new Error("Resend rechazó el envío");
        return;
      }
      const from = z.email().parse(process.env.EMAIL_FROM);
      await getTransporter().sendMail({ ...options, from, to });
    } catch {
      throw new Error("No se pudo enviar el email");
    }
  }
}
