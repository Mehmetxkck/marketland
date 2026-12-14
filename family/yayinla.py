from pathlib import Path as P
import subprocess,sys
sites=[p for p in (P.home()/'Desktop').glob('Marketland-10.16-*/web') if (p/'sw113.js').exists()]
if not sites:raise SystemExit('Önce python3 family/build.py --web çalıştır.')
web=max(sites,key=lambda p:(p/'sw113.js').stat().st_mtime)
print('Yalnızca bu web klasörü herkese açık bir adreste yayımlanacak',web)
if input('Cloudflare Pages üzerinde yayımlamak için EVET yazın > ').strip()!='EVET':sys.exit(0)
subprocess.run(['npx','--yes','wrangler@4','pages','deploy',str(web),'--branch','main'],cwd=web.parent,check=True)
