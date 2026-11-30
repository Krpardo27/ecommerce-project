import assert from 'node:assert/strict'
import { test } from 'node:test'
import { contactDraft, contactRecipient } from './draft'

test('sin un único destinatario válido no hay canal de contacto', () => {
  for (const value of [undefined, '', ' ', 'no-es-un-correo', 'a@example.org,b@example.org', 'a@example.org?cc=b@example.org', 'a@example.org\r\nBcc: b@example.org']) {
    assert.equal(contactRecipient(value), null)
  }
})

test('conserva el buzón configurado, incluido el alias', () => {
  assert.equal(contactRecipient('  tienda+web@example.org  '), 'tienda+web@example.org')
})

test('el texto libre queda en el cuerpo, sin añadir cabeceras ni destinatarios', () => {
  const draft = new URL(contactDraft('tienda+web@example.org', ' Ana ', 'ana@example.org', '¿Stock? &bcc=otro@example.org\n50% #azul'))
  assert.equal(draft.protocol, 'mailto:')
  assert.equal(decodeURIComponent(draft.pathname), 'tienda+web@example.org')
  assert.deepEqual([...draft.searchParams], [
    ['subject', 'Consulta'],
    ['body', 'Nombre: Ana\r\nCorreo de respuesta: ana@example.org\r\n\r\n¿Stock? &bcc=otro@example.org\r\n50% #azul'],
  ])
  assert.equal(draft.hash, '')
})