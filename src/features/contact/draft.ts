import { z } from 'zod'

const email = z.email()

export function contactRecipient(value: string | undefined) {
  const address = value?.trim()
  return address && email.safeParse(address).success ? address : null
}

export function recipientLink(address: string) {
  return `mailto:${encodeURIComponent(address).replace('%40', '@')}`
}

export function contactDraft(recipient: string, name: string, replyTo: string, message: string) {
  const body = `Nombre: ${name.trim()}\nCorreo de respuesta: ${replyTo.trim()}\n\n${message.trim()}`
  return `${recipientLink(recipient)}?subject=Consulta&body=${encodeURIComponent(body.replace(/\r\n?|\n/g, '\r\n'))}`
}