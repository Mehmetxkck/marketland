function explain118() {
    if (document.getElementById('screen-help118')) return;
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const app = navigator.standalone || matchMedia('(display-mode: standalone)').matches ||
        matchMedia('(display-mode: fullscreen)').matches || window.Capacitor?.isNativePlatform?.();
    const note = document.createElement('dialog');
    note.id = 'screen-help118';
    note.style.cssText='position:fixed;inset:0;margin:auto;width:min(340px,90vw);max-height:90dvh;overflow:auto;padding:18px;border:4px solid white;border-radius:14px;background:#e5f1ff;color:#23445c;text-align:center;font:600 17px/1.35 Fredoka,system-ui';
    note.textContent = app ? 'Oyun uygulama modunda açık. Sistem çubuklarını cihazın yönetiyor.' :
        apple ? 'Tarayıcı çubuklarını gizlemek için Safari’de Paylaş → Ana Ekrana Ekle’yi seç. Varsa “Web Uygulaması Olarak Aç”ı etkinleştir. Oyunu ana ekrandaki simgeden aç.' :
        'Tarayıcı tam ekrana geçemedi. Tam ekran iznini kontrol et veya tarayıcı menüsünden oyunu ana ekrana ekleyip simgesinden aç.';
    const ok=document.createElement('button');
    ok.style.cssText='display:block;margin:14px auto 0;background:#468226;color:white;border-radius:8px;padding:9px 24px;font:inherit';
    ok.textContent='Tamam';
    ok.onclick=()=>note.close();
    note.append(ok);
    note.onclose=()=>note.remove();
    document.body.append(note);
    note.showModal();
}

export async function toggleScreen118() {
    const root=document.documentElement;
    try {
        if (document.fullscreenElement || document.webkitFullscreenElement) {
            await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        } else if (root.requestFullscreen && document.fullscreenEnabled !== false) {
            await root.requestFullscreen({navigationUI:'hide'});
        } else if (root.webkitRequestFullscreen && document.webkitFullscreenEnabled !== false) {
            await root.webkitRequestFullscreen();
        } else {
            explain118();
        }
    } catch { explain118(); }
}
