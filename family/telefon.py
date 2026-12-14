from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from functools import partial
import socket
sites=[p for p in (Path.home()/'Desktop').glob('Marketland-10.16-*/web') if (p/'sw113.js').exists()]
if not sites: raise SystemExit('Önce python3 family/build.py --web çalıştır.')
folder=max(sites,key=lambda p:(p/'sw113.js').stat().st_mtime)
with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
    s.connect(('192.0.2.1',80))
    ip=s.getsockname()[0]
with ThreadingHTTPServer((ip,4183),partial(SimpleHTTPRequestHandler,directory=str(folder))) as server:
    print('Aynı Wi-Fi ağındaki telefonda aç',f'http://{ip}:4183/','Durdurmak için Ctrl+C',flush=True)
    try:server.serve_forever()
    except KeyboardInterrupt:pass
