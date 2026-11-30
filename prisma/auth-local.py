"""Fixture de test-auth-local.sh. SMTP sin relay y cliente HTTPS sin redirects automáticos."""
import base64
import hmac
import http.client
import json
import os
import queue
import re
import secrets
import socket
import socketserver
import ssl
import subprocess
import sys
import threading
import time
from email import policy
from email.parser import BytesParser
from html import unescape
from html.parser import HTMLParser
from http.cookies import SimpleCookie
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlsplit


HOST = '127.0.0.1'
EMAIL = 'cliente@example.invalid'
FROM = 'tienda@example.invalid'
API = '/api/auth/'
inbox = queue.Queue()
smtp_password = secrets.token_urlsafe(32)


class Failure(Exception):
    """Solo mensajes constantes o códigos HTTP, nunca cuerpos, cookies ni URLs."""


def check(condition, label):
    if not condition:
        raise Failure(label)


class Sink(socketserver.BaseRequestHandler):
    def handle(self):
        conn = self.request
        conn.settimeout(15)
        stream = conn.makefile('rb')
        secure = authorized = recipient = False
        conn.sendall(b'220 localhost SMTP\r\n')
        try:
            while line := stream.readline(65536):
                cmd = line.rstrip(b'\r\n')
                if cmd.startswith(b'EHLO '):
                    reply = b'250-localhost\r\n' + (b'250 AUTH PLAIN' if secure else b'250 STARTTLS')
                elif cmd == b'STARTTLS' and not secure:
                    conn.sendall(b'220 Ready\r\n')
                    stream.close()
                    conn = self.server.tls.wrap_socket(conn, server_side=True)
                    stream = conn.makefile('rb')
                    secure = True
                    continue
                elif secure and cmd.startswith(b'AUTH PLAIN '):
                    expected = base64.b64encode(b'\0fixture\0' + smtp_password.encode())
                    authorized = hmac.compare_digest(cmd[11:], expected)
                    reply = b'235 OK' if authorized else b'535 Denied'
                elif authorized and cmd == f'MAIL FROM:<{FROM}>'.encode():
                    recipient = False
                    reply = b'250 OK'
                elif authorized and cmd == f'RCPT TO:<{EMAIL}>'.encode():
                    recipient = True
                    reply = b'250 OK'
                elif recipient and cmd == b'DATA':
                    conn.sendall(b'354 End with dot\r\n')
                    data = bytearray()
                    while part := stream.readline(65536):
                        if part == b'.\r\n':
                            break
                        data.extend(part[1:] if part.startswith(b'..') else part)
                        check(len(data) < 262144, 'Tamaño MIME inesperado')
                    else:
                        return
                    inbox.put(BytesParser(policy=policy.default).parsebytes(bytes(data)))
                    recipient = False
                    reply = b'250 Captured'
                elif cmd == b'QUIT':
                    conn.sendall(b'221 Bye\r\n')
                    return
                else:
                    reply = b'550 Denied'
                conn.sendall(reply + b'\r\n')
        finally:
            stream.close()
            conn.close()


class Client:
    def __init__(self, port, tls):
        self.port, self.tls = port, tls
        self.origin = f'https://{HOST}:{port}'
        self.cookies = {}

    def local(self, url):
        u = urlsplit(urljoin(self.origin, url))
        check(u.scheme == 'https' and u.netloc == self.origin[8:], 'Origen de enlace inesperado')
        return u

    def call(self, path, body=None, statuses=(200,), *, form=None):
        u = self.local(path)
        conn = http.client.HTTPSConnection(HOST, self.port, context=self.tls, timeout=15)
        try:
            headers = {'Origin': self.origin, 'Content-Type': 'application/json',
                       'Cookie': '; '.join(f'{k}={v}' for k, v in self.cookies.items())}
            data = None if body is None else json.dumps(body)
            if form is not None:
                boundary = secrets.token_hex(16)
                headers['Content-Type'] = f'multipart/form-data; boundary={boundary}'
                data = (''.join(f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'
                                for k, v in (form.items() if isinstance(form, dict) else form)) + f'--{boundary}--\r\n').encode()
            conn.request('GET' if data is None else 'POST', u.path + ('?' + u.query if u.query else ''), data, headers)
            res = conn.getresponse()
            check(res.status in statuses, f'HTTP inesperado: {res.status}')
            for header in res.headers.get_all('Set-Cookie', []):
                for name, value in SimpleCookie(header).items():
                    self.cookies[name] = value.value
            data = res.read()
            if 300 <= res.status < 400:
                return self.local(res.headers['Location'])
            return json.loads(data) if 'json' in res.headers.get('Content-Type', '') else data.decode('utf-8')
        finally:
            conn.close()

    def session(self, active):
        data = self.call(API + 'get-session')
        check((data and data['user']['email'] == EMAIL and data['user']['emailVerified'] is True)
              if active else data is None, 'Estado de sesión inesperado')


def mail(client, prefix):
    try:
        msg = inbox.get(timeout=15)
    except queue.Empty:
        raise Failure('No llegó el correo al SMTP local') from None
    check(str(msg['To']) == EMAIL and str(msg['From']) == FROM, 'Cabeceras MIME inesperadas')
    plain = msg.get_body(('plain',)).get_content()
    html = msg.get_body(('html',)).get_content()
    urls = re.findall(r'^https://\S+', plain, re.M)
    check(len(urls) == 1 and urls[0] in map(unescape, re.findall(r'href="([^"]+)"', html)),
          'Enlaces MIME distintos o ausentes')
    check(client.local(urls[0]).path.startswith(API + prefix), 'Ruta de correo inesperada')
    return urls[0]


def flow(a, b):
    initial, changed, reset = (secrets.token_urlsafe(24) for _ in range(3))
    def login(client, password):
        client.call(API + 'sign-in/email', {'email': EMAIL, 'password': password})
        client.session(True)

    print('Registro y correo de verificación', flush=True)
    result = a.call(API + 'sign-up/email', {'email': EMAIL, 'name': 'Prueba', 'password': initial})
    check(result['user']['emailVerified'] is False, 'El registro no quedó pendiente de verificación')
    a.session(False)
    dest = a.call(mail(a, 'verify-email'), statuses=(302, 303, 307))
    check(dest.path == '/auth/login' and parse_qs(dest.query) == {'verified': ['1']}, 'Redirección de verificación inesperada')
    a.call(dest.geturl())
    a.session(False)
    print('Login y cambio de contraseña con dos sesiones', flush=True)
    login(a, initial)
    login(b, initial)
    a.call(API + 'change-password', {'currentPassword': initial, 'newPassword': changed, 'revokeOtherSessions': True})
    a.session(True)
    b.session(False)
    login(b, changed)
    print('Revocación explícita de la otra sesión', flush=True)
    a.call(API + 'revoke-other-sessions', {})
    a.session(True)
    b.session(False)
    time.sleep(11)  # Ventana normal del limitador de login; no cambiar IP ni desactivarlo.
    login(b, changed)
    print('Recuperación por correo y revocación de ambas sesiones', flush=True)
    guest = Client(a.port, a.tls)  # Las páginas /auth son solo para visitantes sin sesión.
    guest.call(API + 'request-password-reset', {'email': EMAIL, 'redirectTo': '/auth/reset-password'})
    dest = guest.call(mail(guest, 'reset-password/'), statuses=(302, 303, 307))
    tokens = parse_qs(dest.query).get('token', [])
    check(dest.path == '/auth/reset-password' and len(tokens) == 1, 'Redirección de recuperación inesperada')
    guest.call(dest.geturl())
    guest.call(API + 'reset-password', {'newPassword': reset, 'token': tokens[0]})
    a.session(False)
    b.session(False)
    guest.call(API + 'sign-in/email', {'email': EMAIL, 'password': changed}, statuses=(401,))
    login(a, reset)
    print('Área de cliente, pedidos propios y salida', flush=True)
    check(a.call('/admin', statuses=(308,)).path == '/admin/dashboard', 'Entrada administrativa incorrecta')
    check(a.call('/auth', statuses=(307,)).path == '/auth/login', 'Entrada de autenticación incorrecta')
    for route in ['/mi-cuenta', '/admin/dashboard', '/admin/dashboard/orders', '/admin/dashboard/cuenta', '/admin/dashboard/cuenta/seguridad']:
        dest = a.call(route, statuses=(302, 303, 307))
        check(dest.path == '/mi-cuenta/mis-datos', 'Destino de cliente inesperado')
    dest = a.call('/admin/dashboard/profile', statuses=(308,))
    check(dest.path == '/mi-cuenta/mis-datos', 'Enlace antiguo de perfil roto')
    for route, heading in [('/mi-cuenta/mis-datos', 'Mi perfil'), ('/mi-cuenta/seguridad', 'Seguridad y sesiones'), ('/mi-cuenta/pedidos', 'No hay pedidos para mostrar.')]:
        html = a.call(route)
        check('Menú de mi cuenta' in html and heading in html, 'Vista del cliente incompleta')
    old = a.call('/order/success?id=anterior', statuses=(308,))
    check(old.path == '/mi-cuenta/pedidos/comprobante' and parse_qs(old.query) == {'id': ['anterior']}, 'Enlace antiguo de comprobante roto')
    a.call(API + 'sign-out', {})
    a.session(False)
    dest = a.call('/mi-cuenta/mis-datos', statuses=(302, 303, 307))
    check(dest.path == '/auth/login', 'Perfil accesible sin sesión')
    old = a.call('/order', statuses=(308,))
    check(old.path == '/mi-cuenta/pedidos' and 'No hay pedidos para mostrar.' in a.call(old.geturl()), 'Historial invitado inaccesible')

    # Fixture exclusiva del clúster temporal, después de cerrar la sesión de cliente.
    subprocess.run(['psql', os.environ['DATABASE_URL'], '-v', 'ON_ERROR_STOP=1', '-c',
                    '''UPDATE "user" SET role='admin' WHERE email='cliente@example.invalid' ''' ],
                   check=True, stdout=subprocess.DEVNULL)
    time.sleep(11)  # Nueva sesión administrativa, fuera de la ventana de intentos anterior.
    login(a, reset)
    for source, expected in [('/mi-cuenta', '/admin/dashboard'), ('/mi-cuenta/mis-datos', '/admin/dashboard/cuenta'), ('/mi-cuenta/seguridad', '/admin/dashboard/cuenta/seguridad')]:
        check(a.call(source, statuses=(302, 303, 307)).path == expected, 'Destino administrativo inesperado')
        html = a.call(expected)
        check('Menú de administración' in html and 'Prueba' in html and EMAIL in html and 'Administrador' in html, 'Identidad administrativa ausente')

    check('No hay pedidos para graficar' in a.call('/admin/dashboard?dias=7'), 'Falta el estado vacío del gráfico')
    subprocess.run(['psql', os.environ['DATABASE_URL'], '-v', 'ON_ERROR_STOP=1'], check=True,
                   stdout=subprocess.DEVNULL, input='''
        INSERT INTO "Order" (id,email,phone,"receiverName","receiverLastName",rut,region,commune,street,number,status,subtotal,total,"createdAt","updatedAt")
        SELECT 'c' || lpad(n::text,24,'0'),'','','','','','','','','',
            CASE WHEN n=2 THEN 'paid' ELSE 'pending' END,1000,1000,
            now() - CASE WHEN n=3 THEN interval '12 days' ELSE interval '0 days' END,now()
        FROM generate_series(1,3) n;
        INSERT INTO "OrderProduct" (id,"orderId",name,image,price,quantity)
        VALUES ('line', 'c' || lpad('1',24,'0'), 'Producto de integración', '', 500, 2);
    ''', text=True)
    dashboard = a.call('/admin/dashboard?dias=7')
    check('Producto de integración' in dashboard and 'No hay pedidos para graficar' not in dashboard, 'Agregados del escritorio incorrectos')
    orders = a.call('/admin/dashboard/orders?dias=7&estado=pending')
    ids = [f'/admin/dashboard/orders/c{n:024d}' for n in (1, 2, 3)]
    check(ids[0] in orders and ids[1] not in orders and ids[2] not in orders, 'Filtro de pedidos incorrecto')
    check('Producto de integración' in a.call(ids[0]), 'Falta la línea real del pedido')
    product_flow(a)
    catalog_table_flow(a)
    site_page_flow(a)


class FormActions(HTMLParser):
    def __init__(self):
        super().__init__()
        self.forms = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == 'form':
            self.current = {}
        elif tag == 'input' and self.current is not None:
            attrs = dict(attrs)
            name = attrs.get('name', '')
            if name.startswith('$ACTION_'):
                self.current[name] = attrs.get('value', '')

    def handle_endtag(self, tag):
        if tag == 'form' and self.current is not None:
            if self.current:
                self.forms.append(self.current)
            self.current = None


def product_flow(admin):
    def sql(statement):
        return subprocess.check_output(['psql', os.environ['DATABASE_URL'], '-XAtq', '-v', 'ON_ERROR_STOP=1', '-c', statement], text=True).strip()

    def forms(path):
        parser = FormActions()
        parser.feed(admin.call(path))
        return parser.forms

    def has_alert(html, message):
        return any(message in alert for alert in re.findall(r'<p\b[^>]*role="alert"[^>]*>(.*?)</p>', html, re.S))

    listing = '/admin/dashboard/products'
    new = listing + '/new'
    category = sql('''INSERT INTO "Category" (name, slug) VALUES ('Prueba', 'prueba') RETURNING id''')
    payload = dict(forms(new)[0], name='Lámpara admin', description='Descripción de prueba', price='19000',
                   discountPrice='15000', image='/images/home/flashsales/flashsale-1.png', categoryId=category, stock='5')
    guest = Client(admin.port, admin.tls)
    check(guest.call(new, statuses=(303, 307)).path == '/auth/login', 'Formulario administrativo público')
    check(guest.call(new, statuses=(303,), form=payload).path == '/auth/login', 'Alta permitida sin sesión')
    invalid_create = admin.call(new, form=dict(payload, name='', price='19.000'))
    check(has_alert(invalid_create, 'Escribe el nombre del producto') and has_alert(invalid_create, 'entero positivo'),
          'El alta no mostró ambos errores de validación')
    check(re.search(r'<input\b(?=[^>]*name="price")(?=[^>]*aria-invalid="true")(?=[^>]*value="19\.000")[^>]*>', invalid_create),
          'El precio inválido no quedó marcado o se perdió al reenviar el formulario')
    check(admin.call(new, statuses=(303,), form=payload).path == listing, 'El alta no regresó al catálogo')
    dashboard_products = admin.call(listing + '?q=l%C3%A1mpara')
    check('<table' in dashboard_products and 'Tabla de productos' in dashboard_products, 'Falta la tabla de productos')
    check('No hay productos que coincidan' in admin.call(listing + '?q=%25'), 'La búsqueda interpreta % como comodín')
    match = re.search(r'<a\b[^>]*href="' + re.escape(listing) + r'/(\d+)"[^>]*>Lámpara admin</a>', dashboard_products)
    check(match is not None, 'El nombre del producto no enlaza a su edición')
    product_id = match[1]
    edit = f'{listing}/{product_id}'
    public = '/productos/lampara-admin'
    check('Lámpara admin' in admin.call(public), 'El alta no se reflejó en la tienda')
    catalog = admin.call('/productos?q=l%C3%A1mpara')
    check(re.search(r'<p\b[^>]*line-clamp-2[^>]*>Descripción de prueba</p>', catalog), 'La tarjeta no muestra la descripción guardada')

    save, _ = forms(edit)
    fields = {k: v for k, v in payload.items() if not k.startswith('$ACTION_')}
    fields['previousStock'] = '5'
    stock_query = f'SELECT stock FROM "Product" WHERE id={product_id}'
    check(sql(stock_query) == '5', 'El alta no guardó el stock')
    revision = f'SELECT xmin::text FROM "Product" WHERE id={product_id}'
    before = sql(revision)
    equivalent = dict(fields, name='  Lámpara admin  ', price='019000')
    check('No se registraron cambios' in admin.call(edit, form={**save, **equivalent}), 'Falta el aviso sin cambios efectivos')
    check(sql(revision) == before, 'El guardado sin cambios escribió en PostgreSQL')
    invalid = dict(fields, discountPrice='19000')
    check(has_alert(admin.call(edit, form={**save, **invalid}), 'debe ser menor'), 'La edición no mostró el error de oferta')
    edited = dict(fields, name='Lámpara editada', discountPrice='')
    check('Cambios guardados' in admin.call(edit, form={**save, **edited}), 'No se guardó la edición')
    check('Lámpara editada' in admin.call(public), 'Cambió la URL o la tienda quedó desactualizada')
    check(sql(f'''SELECT "discountPrice" IS NULL FROM "Product" WHERE id={product_id}''') == 't', 'La edición no quitó la oferta')
    saved_version = sql(revision)
    check(saved_version != before, 'Los cambios no se persistieron')
    check('No se registraron cambios' in admin.call(edit, form={**save, **edited}), 'Repetir el guardado se trató como una edición')
    check(sql(revision) == saved_version, 'Repetir el guardado actualizó el producto')
    check('Cambios guardados' in admin.call(edit, form={**save, **dict(edited, discountPrice='15000')}),
          'Agregar una oferta fue detectado como guardado sin cambios')
    check('Cambios guardados' in admin.call(edit, form={**save, **edited}), 'Quitar solo la oferta no se guardó')
    sql(f'UPDATE "Product" SET stock=4 WHERE id={product_id}')
    check('Cambios guardados' in admin.call(edit, form={**save, **dict(edited, description='Edición sin ajustar existencias')}),
          'No se guardó una edición que no cambia el stock')
    check(sql(stock_query) == '4', 'Una edición obsoleta repuso stock vendido')
    check(has_alert(admin.call(edit, form={**save, **dict(edited, stock='8')}), 'El stock cambió mientras editabas'),
          'Se permitió ajustar stock con datos obsoletos')
    check('Cambios guardados' in admin.call(edit, form={**save, **dict(edited, stock='0', previousStock='4')}), 'No se guardó el stock cero')
    check(sql(stock_query) == '0' and 'Lámpara editada agotado' in admin.call(public), 'La tienda no marcó el producto agotado')

    collection_flow(admin, guest, forms, has_alert, listing, product_id)
    check('Lámpara editada' in admin.call(public), 'Eliminar una colección borró un producto')

    sql(f'''INSERT INTO "Rating" (value,"productId") VALUES (5,{product_id})''')
    _, remove = forms(edit)
    check(has_alert(admin.call(edit, form=remove), 'No se puede eliminar'), 'No se mostró el bloqueo por valoraciones')
    sql(f'''DELETE FROM "Rating" WHERE "productId"={product_id};
            WITH collection AS (INSERT INTO "Collection" (name, slug) VALUES ('Prueba', 'prueba') RETURNING id)
            INSERT INTO "ProductCollection" ("productId", "collectionId") SELECT {product_id}, id FROM collection;''')
    check('No se puede eliminar' in admin.call(edit, form=remove), 'No se protegieron las colecciones')
    sql(f'''DELETE FROM "ProductCollection" WHERE "productId"={product_id};
            UPDATE "OrderProduct" SET "productId"={product_id} WHERE id='line';''')
    check(admin.call(edit, statuses=(303,), form=remove).path == listing, 'No se eliminó el producto')
    check('Lámpara editada' not in admin.call(listing), 'El producto eliminado sigue en el catálogo')
    check(sql('''SELECT "productId" IS NULL AND name='Producto de integración' FROM "OrderProduct" WHERE id='line' ''') == 't',
          'La eliminación no conservó el historial del pedido')


def collection_flow(admin, guest, forms, has_alert, products_path, product_id):
    listing = products_path + '/collections'
    new = listing + '/new'
    menu = admin.call(products_path)
    check(f'href="{listing}"' in menu, 'La navegación no enlaza a Colecciones')
    [create] = forms(new)
    payload = {**create, 'name': 'Regalos de verano'}
    check(guest.call(new, statuses=(303,), form=payload).path == '/auth/login', 'Alta de colección permitida sin sesión')
    check(has_alert(admin.call(new, form={**create, 'name': '  '}), 'Escribe el nombre'), 'Falta validación de la colección')
    edit = admin.call(new, statuses=(303,), form=payload).path
    check(re.fullmatch(re.escape(listing) + r'/\d+', edit), 'No se abrió la colección creada')
    check(has_alert(admin.call(new, form=payload), 'Ya existe una colección'), 'Se permitió una colección duplicada')
    filtered = admin.call(listing + '?q=verano')
    check('Regalos de verano' in filtered, 'La colección no se puede encontrar')
    current_link = r'<a\b(?=[^>]*aria-current="page")(?=[^>]*href="' + re.escape(listing) + r'")[^>]*>'
    check(re.search(current_link, filtered), 'Colecciones no aparece como enlace activo')

    save, add, _ = forms(edit)
    check('Cambios guardados' in admin.call(edit, form={**save, 'name': 'Regalos de invierno'}), 'No se guardó el nombre')
    renamed = admin.call(edit)
    check('Regalos de invierno' in renamed and 'regalos-de-verano' in renamed, 'No se conservó el identificador al renombrar')
    no_results = admin.call(edit + '?q=inexistente').replace('<!-- -->', '')
    check('No hay productos disponibles para esa búsqueda' in no_results, 'La búsqueda de productos no se aplicó')
    check('Producto agregado.' in admin.call(edit, form={**add, 'productId': product_id}), 'No se agregó el producto')
    with_member = admin.call(edit).replace('<!-- -->', '')
    check('Productos de la colección (1)' in with_member, 'La colección no cuenta sus productos')
    _, _, remove, _ = forms(edit)
    admin.call(edit, form={**remove, 'productId': product_id})
    check('Todavía no hay productos en esta colección.' in admin.call(edit), 'No se quitó el producto')

    admin.call(edit, form={**add, 'productId': product_id})
    _, _, _, delete = forms(edit)
    check(admin.call(edit, statuses=(303,), form=delete).path == listing, 'No se eliminó la colección')
    check('Regalos de invierno' not in admin.call(listing), 'La colección eliminada sigue en el listado')


def catalog_table_flow(admin):
    subprocess.run(['psql', os.environ['DATABASE_URL'], '-Xq', '-v', 'ON_ERROR_STOP=1'], check=True,
                   stdout=subprocess.DEVNULL, input='''
        INSERT INTO "Product" (name, slug, description, image, price, "discountPrice", "categoryId")
        SELECT 'Tabla ' || lpad(n::text, 2, '0'), 'tabla-' || n, 'Prueba', '/images/home/flashsales/flashsale-1.png',
               1000 + n, CASE WHEN n = 22 THEN 50 END, (SELECT id FROM "Category" WHERE slug = 'prueba')
        FROM generate_series(1, 22) n;
        INSERT INTO "Product" (name, slug, description, image, price, "categoryId")
        SELECT 'Fuera 100%', 'fuera-100', 'Prueba', '/images/home/flashsales/flashsale-1.png', 5, id
        FROM "Category" WHERE slug = 'prueba';
        INSERT INTO "Collection" (name, slug)
        SELECT 'Grupo ' || lpad(n::text, 2, '0'), 'grupo-' || n FROM generate_series(1, 22) n;
        INSERT INTO "ProductCollection" ("productId", "collectionId")
        SELECT p.id, c.id FROM "Product" p CROSS JOIN "Collection" c WHERE p.slug = 'tabla-1' AND c.slug = 'grupo-2';
    ''', text=True)

    def names(path, prefix):
        html = admin.call(path)
        body = re.search(r'<tbody\b[^>]*>(.*?)</tbody>', html, re.S)
        check(body is not None, 'Faltan filas de la tabla')
        return re.findall(r'>' + prefix + r' (\d{2})</a>', body[1]), html

    products = '/admin/dashboard/products?q=Tabla&orden=price&dir=asc'
    first, html = names(products, 'Tabla')
    second, final = names(products + '&pagina=2', 'Tabla')
    check(first == ['22'] + [f'{n:02}' for n in range(1, 20)] and second == ['20', '21'],
          'El precio efectivo no se ordenó sobre todas las páginas')
    check('aria-sort="ascending"' in html and 'rel="next"' in html and 'rel="prev"' in final,
          'La tabla no expone orden y navegación accesibles')
    check(names(products + '&pagina=999999', 'Tabla')[0] == second, 'No se acotó una página fuera de rango')
    percent = admin.call(products.replace('Tabla', '%25'))
    check('Fuera 100%' in percent and 'Tabla 01' not in percent, 'El orden por precio alteró la búsqueda literal')
    category = subprocess.check_output(['psql', os.environ['DATABASE_URL'], '-XAt', '-c',
                                        '''SELECT id FROM "Category" WHERE slug='prueba' '''], text=True).strip()
    filtered_path = products + f'&categoria={category}&oferta=no&porPagina=10'
    filtered, page = names(filtered_path, 'Tabla')
    check(filtered == [f'{n:02}' for n in range(1, 11)] and '21 registros' in page.replace('<!-- -->', ''),
          'No se aplicaron juntos búsqueda, categoría y oferta')
    check('Stock' in page and 'Agotado' in page, 'No se muestra el stock cero en el catálogo')
    check(names(filtered_path + '&pagina=3', 'Tabla')[0] == ['21'], 'La última página no usó el tamaño solicitado')
    check(len(names(products + '&porPagina=100', 'Tabla')[0]) == 22, 'No se aplicó el tamaño de página 100')

    collections = '/admin/dashboard/products/collections?q=Grupo&orden=products&dir=desc'
    groups, html = names(collections, 'Grupo')
    last, _ = names(collections + '&pagina=2', 'Grupo')
    check(groups == ['02'] + [f'{n:02}' for n in range(22, 3, -1)] and last == ['03', '01'],
          'Las colecciones no ordenaron por cantidad o perdieron el desempate')
    check('aria-sort="descending"' in html and 'Columnas' in html, 'Falta el orden o el selector de columnas')
    check(names(collections + '&productos=con', 'Grupo')[0] == ['02'], 'El filtro de colecciones no se combinó con la búsqueda')
    orders = '/admin/dashboard/orders?dias=7&estado=pending&q=Producto%20de%20integraci%C3%B3n&orden=total&dir=desc&porPagina=10'
    orders_html = admin.call(orders).replace('<!-- -->', '')
    check('Tabla de pedidos' in orders_html and '1 registro' in orders_html and 'aria-sort="descending"' in orders_html,
          'Pedidos no combinó período, estado, búsqueda y orden en el servidor')
    check('No hay pedidos para mostrar.' in admin.call(orders.replace('pending', 'paid')), 'La búsqueda ignoró el filtro de estado')
    expanded_menu_flow(admin)


def expanded_menu_flow(admin):
    dashboard = '/admin/dashboard'
    page = admin.call(dashboard)

    def check_submenu(html, name, expanded):
        label = ('Ocultar' if expanded else 'Mostrar') + ' submenú de ' + name
        state = 'true' if expanded else 'false'
        button = re.search(r'<button\b(?=[^>]*aria-label="' + label + r'")(?=[^>]*aria-expanded="' + state + r'")[^>]*aria-controls="([^"]+)"[^>]*>', html)
        check(button is not None, f'Estado de submenú incorrecto: {name}')
        panel = re.search(r'<ul\b[^>]*id="' + re.escape(button[1]) + r'"[^>]*>', html)
        check(panel is not None and (' hidden' in panel[0]) != expanded, f'Visibilidad de submenú incorrecta: {name}')

    check_submenu(page, 'Productos', False)
    check_submenu(page, 'Contenido', False)
    check_submenu(admin.call(dashboard + '/products/collections'), 'Productos', True)
    check_submenu(admin.call(dashboard + '/pages'), 'Contenido', True)
    routes = {
        '/products/categories': 'Listado de categorías',
        '/products/inventory': 'Tabla de inventario',
        '/customers': 'El directorio de clientes aún no está habilitado',
        '/content': 'Accesos a páginas e imágenes',
        '/finance': 'no representan ingresos cobrados',
        '/discounts': 'Tabla de productos en oferta',
    }
    for route, heading in routes.items():
        check(f'href="{dashboard}{route}"' in page, f'Falta el enlace {route}')
        check(heading in admin.call(dashboard + route), f'El enlace {route} no llegó al módulo esperado')
    check(f'href="{dashboard}#analitica"' in page and 'id="analitica"' in page, 'Falta el acceso a Analítica')
    content = admin.call(dashboard + '/content')
    check(all(f'href="{dashboard}/{route}"' in content for route in ('pages', 'media')), 'Contenido perdió sus enlaces')
    guest = Client(admin.port, admin.tls)
    check(guest.call(dashboard + '/products/inventory', statuses=(307,)).path == '/auth/login', 'Inventario visible sin sesión')

    subprocess.run(['psql', os.environ['DATABASE_URL'], '-Xq', '-v', 'ON_ERROR_STOP=1'], check=True,
                   stdout=subprocess.DEVNULL, input='''
        INSERT INTO "Product" (name, slug, description, image, price, "discountPrice", "categoryId")
        SELECT 'Oferta inválida', 'oferta-invalida', 'Prueba', '/images/home/flashsales/flashsale-1.png', 1000, 1000, id
        FROM "Category" WHERE slug = 'prueba';
    ''', text=True)
    for suffix in ('', '?q=Tabla&orden=price&dir=asc'):
        offers = admin.call(dashboard + '/discounts' + suffix)
        check('Tabla 22' in offers and 'Tabla 21' not in offers and 'Oferta inválida' not in offers,
              'Descuentos incluyó productos sin una oferta válida')
    ordered = admin.call(dashboard + '/discounts?orden=price&dir=asc')
    check('aria-sort="ascending"' in ordered and 'Oferta inválida' not in ordered,
          'El orden de Descuentos no conservó el filtro')


def site_page_flow(admin):
    listing = '/admin/dashboard/pages'
    new = listing + '/new'
    public = '/paginas/envios-y-garantias'
    guest = Client(admin.port, admin.tls)

    def forms(path):
        parser = FormActions()
        parser.feed(admin.call(path))
        return parser.forms

    def payload(action, intent, title, blocks=(), description=''):
        result = [*action.items(), ('title', title), ('intent', intent), ('description', description)]
        for kind, value, alt in blocks:
            result.extend((('blockType', kind), ('blockValue', value), ('blockAlt', alt)))
        return result

    [create] = forms(new)
    draft = payload(create, 'draft', 'Envíos y garantías')
    check(guest.call(new, statuses=(303,), form=draft).path == '/auth/login', 'Creación de páginas pública')
    check('antes de publicar' in admin.call(new, form=payload(create, 'publish', 'Envíos y garantías')), 'Se permitió publicar sin contenido')
    edit = admin.call(new, statuses=(303,), form=draft).path
    check(re.fullmatch(re.escape(listing) + r'/\d+', edit), 'La creación no abrió el editor')
    check('Borrador' in admin.call(listing), 'El borrador no aparece en el panel')
    check('Envíos y garantías' not in guest.call(public, statuses=(404,)), 'El borrador se filtró al público')
    check(public not in guest.call('/sitemap.xml'), 'El sitemap incluye un borrador')
    check('Esa URL ya está en uso' in admin.call(new, form=draft), 'Se permitió repetir una URL')

    [save] = forms(edit)
    blocks = [('heading', 'Plazos de despacho', ''), ('text', 'Versión pública <b>sin HTML</b>', ''),
              ('image', '/images/home/bestselling/north-coat.png', 'Abrigo de ejemplo')]
    check('Página publicada.' in admin.call(edit, form=payload(save, 'publish', 'Envíos y garantías', blocks, 'Resumen público de envíos.')), 'No se publicó la página')
    live = guest.call(public)
    check(re.search(r'<meta\b(?=[^>]*name="description")(?=[^>]*content="Resumen público de envíos\.")[^>]*>', live), 'No se publicó la descripción SEO')
    check(re.search(r'<h1\b[^>]*>Envíos y garantías</h1>', live) and re.search(r'<h2\b[^>]*>Plazos de despacho</h2>', live), 'La página pública no muestra título y subtítulo')
    check('&lt;b&gt;sin HTML&lt;/b&gt;' in live and 'alt="Abrigo de ejemplo"' in live, 'Bloques de texto e imagen no renderizados correctamente')
    check(public in guest.call('/sitemap.xml'), 'La página publicada no aparece en el sitemap')

    save, _ = forms(edit)
    check('Borrador guardado.' in admin.call(edit, form=payload(save, 'draft', 'Cambios privados', [('text', 'Texto privado', '')], 'Resumen privado')), 'No se guardó la revisión')
    live = guest.call(public)
    check('Texto privado' not in live and 'Cambios privados' not in live and 'Versión pública' in live, 'Guardar un borrador cambió la publicación')
    check('Resumen privado' not in live and 'Resumen público de envíos.' in live, 'La descripción SEO del borrador se filtró al público')
    save, _ = forms(edit)
    admin.call(edit, form=payload(save, 'publish', 'Cambios privados', [('text', 'Texto privado', '')]))
    current = guest.call(public)
    check(re.search(r'<meta\b(?=[^>]*name="description")(?=[^>]*content="Texto privado")[^>]*>', current), 'No se usó el primer bloque como descripción alternativa')
    _, unpublish = forms(edit)
    admin.call(edit, form=unpublish)
    check('Texto privado' in admin.call(edit), 'El retiro borró el borrador')
    guest.call(public, statuses=(404,))
    check(public not in guest.call('/sitemap.xml'), 'La página retirada sigue en el sitemap')
    check(all(f'href="{href}"' in admin.call(listing) for href in ('/about', '/contact')), 'Se perdieron páginas del sistema')


def main():
    tmp = Path.cwd().parent
    check(tmp.name.startswith('auth-test.') and Path.cwd().name == 'app' and not list(Path.cwd().glob('.env*'))
          and os.environ.get('DATABASE_URL') == f'postgresql://auth_test@localhost:55432/postgres?host={tmp}',
          'Ejecutar únicamente desde el lanzador aislado')
    server_tls = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
    server_tls.load_cert_chain(tmp / 'cert', tmp / 'key')
    client_tls = ssl.create_default_context(cafile=str(tmp / 'cert'))
    with socketserver.ThreadingTCPServer((HOST, 0), Sink) as smtp, socket.socket() as port_selector:
        smtp.tls = server_tls
        threading.Thread(target=smtp.serve_forever, daemon=True).start()
        port_selector.bind((HOST, 0))
        port = port_selector.getsockname()[1]
        a, b = Client(port, client_tls), Client(port, client_tls)
        env = dict(os.environ, NODE_ENV='production', BETTER_AUTH_URL=a.origin, NEXT_PUBLIC_SITE_URL=a.origin,
                   BETTER_AUTH_SECRET=secrets.token_hex(32), NODE_EXTRA_CA_CERTS=str(tmp / 'cert'),
                   EMAIL_HOST=HOST, EMAIL_PORT=str(smtp.server_address[1]), EMAIL_USER='fixture',
                   EMAIL_PASS=smtp_password, EMAIL_FROM=FROM, PORT=str(port))
        print('Build aislada con PostgreSQL temporal', flush=True)
        check(subprocess.run(['npm', 'run', 'build'], env=env, stdout=subprocess.DEVNULL,
                             stderr=subprocess.DEVNULL).returncode == 0, 'Falló la build aislada')
        port_selector.close()
        # Terminación TLS local y cabecera que en despliegue fija el proxy de confianza.
        server = """const fs=require('node:fs'), next=require('next')({dev:false,hostname:'127.0.0.1',port:+process.env.PORT});
        next.prepare().then(()=>require('node:https').createServer({key:fs.readFileSync('../key'),cert:fs.readFileSync('../cert')},
          (req,res)=>{req.headers['x-real-ip']=req.socket.remoteAddress;return next.getRequestHandler()(req,res)})
          .listen(+process.env.PORT,'127.0.0.1'));"""
        proc = subprocess.Popen(['node', '-e', server], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            for _ in range(100):
                check(proc.poll() is None, 'Next terminó antes de servir HTTPS')
                try:
                    a.session(False)
                    break
                except ConnectionRefusedError:
                    time.sleep(.1)
            else:
                raise Failure('Next no inició a tiempo')
            flow(a, b)
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                proc.kill()
                proc.wait()
            smtp.shutdown()
    print('OK: recorrido HTTPS y SMTP local')


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        sys.exit(str(exc) if isinstance(exc, Failure) else f'Fallo local: {type(exc).__name__}')