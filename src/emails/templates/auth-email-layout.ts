import { storeName } from "@/src/shared/brand";
import { emailConfig } from "../config/config";
import { authLink, escapeHtml } from "./safe-content";

type Copy = { title: string; preview: string; action: string; note: string };

export function renderAuthEmail(
  data: { name: string; url: string },
  copy: Copy,
) {
  const link = authLink(data.url);
  const href = escapeHtml(link);
  const greeting = data.name.trim() ? `Hola, ${data.name.trim()}:` : "Hola:";
  const expiry = `Este enlace caduca en ${emailConfig.tokenExpiration}.`;
  const subject = `${copy.title} · ${storeName}`;
  const signature = `Atención al cliente de ${storeName}`;
  const text = [
    subject,
    greeting,
    copy.preview,
    `${copy.action}:\n${link}`,
    expiry,
    copy.note,
    signature,
  ].join("\n\n");
  const html = `<!doctype html>
<html lang="es">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${subject}</title></head>
<body style="margin:0;background-color:#f5f5f4;color:#18181b;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${copy.preview}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f5f5f4;">
    <tr><td align="center" style="padding:24px 12px;">
      <!--[if mso]><table role="presentation" width="560" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;table-layout:fixed;background-color:#ffffff;border:1px solid #dededb;border-radius:12px;">
        <tr><td style="padding:20px 24px;background-color:#18181b;border-bottom:4px solid #ad3030;border-radius:12px 12px 0 0;color:#ffffff;font-size:24px;font-weight:bold;">${storeName}</td></tr>
        <tr><td style="padding:28px 24px;">
          <p style="margin:0 0 10px;color:#933030;font-size:13px;font-weight:bold;">Mi cuenta</p>
          <h1 style="margin:0 0 24px;font-size:26px;line-height:1.2;">${copy.title}</h1>
          <p style="margin:0 0 8px;font-size:16px;line-height:1.5;overflow-wrap:anywhere;">${escapeHtml(greeting)}</p>
          <p style="margin:0 0 22px;font-size:16px;line-height:1.5;">${copy.preview}</p>
          <table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#ad3030" style="border-radius:6px;mso-padding-alt:14px 20px;">
            <a href="${href}" style="display:inline-block;padding:14px 20px;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none;">${copy.action}</a>
          </td></tr></table>
          <p style="margin:14px 0 24px;color:#52525b;font-size:14px;line-height:1.5;">${expiry}</p>
          <p style="margin:0 0 6px;padding-top:18px;border-top:1px solid #dededb;color:#52525b;font-size:14px;">Si el botón no funciona, copia este enlace en tu navegador:</p>
          <p style="margin:0;font-size:13px;line-height:1.5;color:#52525b;word-break:break-all;overflow-wrap:anywhere;">${href}</p>
        </td></tr>
        <tr><td style="padding:18px 24px;background-color:#fafafa;border-top:1px solid #dededb;color:#52525b;font-size:13px;line-height:1.5;">
          ${copy.note}<br><strong>${signature}</strong>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td></tr>
  </table>
</body></html>`;
  return { subject, text, html };
}
