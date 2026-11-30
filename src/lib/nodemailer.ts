import nodemailer from "nodemailer";

<<<<<<< HEAD
type TransportConfig = {
  host: string;
  port: number;
  auth: {
    user: string;
    pass: string;
  };
};

const config = (): TransportConfig => {
  return {
    host: process.env.EMAIL_HOST!,
    port: +process.env.EMAIL_PORT!,
    auth: {
      user: process.env.EMAIL_USER!,
      pass: process.env.EMAIL_PASS!,
    },
  };
};

export const transporter = nodemailer.createTransport(config());
=======
let transporter: ReturnType<typeof nodemailer.createTransport> | undefined;

export function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.EMAIL_HOST?.trim();
  const port = Number(process.env.EMAIL_PORT);
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535 || !user || !pass) {
    throw new Error("Configuración de correo incompleta.");
  }
  transporter = nodemailer.createTransport({
    host, port, auth: { user, pass }, secure: port === 465, requireTLS: true,
    tls: { minVersion: "TLSv1.2", rejectUnauthorized: true },
    disableFileAccess: true, disableUrlAccess: true,
  });
  return transporter;
}
>>>>>>> origin/23-nov
