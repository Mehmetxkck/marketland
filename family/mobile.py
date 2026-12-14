"""Build self-contained native projects using the latest local web export."""
from pathlib import Path as P
import json, shutil, sys, subprocess, os, tempfile, zipfile
targets=sys.argv[1:] or ['android']
if not set(targets)<= {'android','ios'}:raise SystemExit('python3 family/mobile.py android ios')
def run(*cmd):subprocess.run([str(x) for x in cmd],check=True)
desktop=P.home()/'Desktop'
webs=[p for p in desktop.glob('Marketland-10.16-*/web') if (p/'sw113.js').exists()]
if not webs:raise SystemExit('Önce python3 family/build.py --web çalıştır.')
web=max(webs,key=lambda p:(p/'sw113.js').stat().st_mtime)
root=P(tempfile.mkdtemp(prefix='Marketland-Mobile-',dir=desktop))
print('Mobil proje',root,flush=True)
shutil.copytree(web,root/'www',ignore=shutil.ignore_patterns('sw113.js'))
os.chdir(root)
P('package.json').write_text(json.dumps(dict(name='marketland-mobile',private=True,version='10.16.0')))
P('capacitor.config.json').write_text(json.dumps(dict(appId='com.mehmetkocak.marketland',appName='Marketland',webDir='www'),indent=2))
run('npm','install','@capacitor/core','@capacitor/cli',*['@capacitor/'+t for t in targets])
cap=root/'node_modules/.bin/cap'
for target in targets:
 run(cap,'add',target)
 run(cap,'sync',target)
 if target=='ios':print('Xcode ile açmak için',f'cd "{root}" && npx cap open ios')
if 'android' in targets:
 sdk=P(os.getenv('ANDROID_HOME') or os.getenv('ANDROID_SDK_ROOT') or P.home()/'Library/Android/sdk')
 if sdk.is_dir():os.environ['ANDROID_HOME']=str(sdk)
 jdk=P('/Applications/Android Studio.app/Contents/jbr/Contents/Home')
 if jdk.exists():os.environ.setdefault('JAVA_HOME',str(jdk))
 print('Android Studio ile açmak için',f'cd "{root}" && npx cap open android',flush=True)
 os.chdir(root/'android')
 run('./gradlew','assembleDebug')
 apk=P('app/build/outputs/apk/debug/app-debug.apk')
 with zipfile.ZipFile(apk) as z:
  if 'assets/public/index.html' not in z.namelist():raise RuntimeError('Oyun pakete eklenmedi')
 print('Test APK hazır',shutil.copy2(apk,web.parent/'Marketland-Android-test.apk'))
