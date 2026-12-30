"""Раздаёт пробные ролики симулятору по https. server.py ПАПКА СЕРТИФИКАТ КЛЮЧ: порт 8443, только этот компьютер."""
import http.server
import ssl
import sys
from functools import partial

folder, cert, key = sys.argv[1:]
server = http.server.ThreadingHTTPServer(('127.0.0.1', 8443), partial(http.server.SimpleHTTPRequestHandler, directory=folder))
context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
context.load_cert_chain(cert, key)
server.socket = context.wrap_socket(server.socket, server_side=True)
server.serve_forever()
