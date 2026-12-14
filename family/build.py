from pathlib import Path as P
import hashlib, json, subprocess, shutil, sys, tempfile, zipfile, os
from urllib.parse import quote
root=P(__file__).resolve().parents[1]
os.chdir(root)
def run(*args):
    subprocess.run(list(map(str,args)),check=True)
def make_web(web):
    run('node','node_modules/vite/bin/vite.js','build','--outDir',web)
    for size in (192,512):
        run('sips','-z',size,size,web/'assets/normal-menu/warehouse.png','--out',web/f'app{size}.png')
    files=sorted(p for p in web.rglob('*') if p.is_file() and p.name!='sw113.js')
    urls=[]
    h=hashlib.sha256()
    for p in files:
        url='/'+quote(p.relative_to(web).as_posix())
        urls.append(url)
        h.update(url.encode());h.update(p.read_bytes())
    if '/index.html' not in urls or '/manifest113.webmanifest' not in urls:raise RuntimeError('Uygulama girişi eksik')
    (web/'sw113.js').write_text(P('family/sw.js').read_text().replace('__HASH__',h.hexdigest()[:16]).replace('__URLS__',json.dumps(urls)))
    with zipfile.ZipFile(web.parent/'Marketland-Web.zip','w',zipfile.ZIP_DEFLATED) as archive:
        for p in files+[web/'sw113.js']:archive.write(p,p.relative_to(web))
def desktops(web,targets):
    with tempfile.TemporaryDirectory(prefix='ml113-') as tmp:
        stage=P(tmp)/'game'; stage.mkdir()
        shutil.copytree(web,stage/'web')
        shutil.copy2('family/main.cjs',stage)
        (stage/'package.json').write_text(json.dumps(dict(name='marketland',productName='Marketland',main='main.cjs',version='10.16.0',author='Mehmet',description='Kendi marketini yönet')))
        version=subprocess.check_output(['npm','view','electron','dist-tags.latest'],text=True).strip()
        if not all(x.isdigit() for x in version.split('.')) or len(version.split('.'))!=3:raise ValueError(version)
        failed=[]
        for label,system,cpu in targets:
            try:
                output=P(tmp)/label
                run('npx','--yes','@electron/packager@18.4.4',stage,'Marketland','--platform='+system,'--arch='+cpu,'--electron-version='+version,'--out='+str(output),'--no-prune','--app-bundle-id=com.mehmet.marketland')
                folder=output/f'Marketland-{system}-{cpu}'
                dest=web.parent/('Marketland-'+label+'.zip')
                if system=='darwin':
                    app=folder/'Marketland.app'
                    run('codesign','--force','--deep','--sign','-',app)
                    run('codesign','--verify','--deep',app)
                    run('ditto','-c','-k','--keepParent',app,dest)
                else:
                    if not (folder/'Marketland.exe').is_file():raise RuntimeError('EXE eksik')
                    shutil.make_archive(str(dest.with_suffix('')),'zip',output,folder.name)
                with zipfile.ZipFile(dest) as z:
                    if z.testzip():raise RuntimeError('Arşiv okunamadı')
                print('Hazır',dest,flush=True)
                shutil.rmtree(output)
            except Exception as e:
                failed.append(label);print('Paket oluşturulamadı',label,e)
        if failed:raise SystemExit('Eksik paketler '+', '.join(failed))
if __name__=='__main__':
    products=[('Windows-x64','win32','x64'),('Mac-Apple-Silicon','darwin','arm64'),('Mac-Intel','darwin','x64')]
    out=P(tempfile.mkdtemp(prefix='Marketland-10.16-',dir=P.home()/'Desktop'))
    print('Çıktı klasörü',out,flush=True)
    make_web(out/'web')
    print('Telefon ve web paketi hazır',out/'Marketland-Web.zip',flush=True)
    if '--web' not in sys.argv:desktops(out/'web',products)
