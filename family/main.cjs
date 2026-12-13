const {app,BrowserWindow,protocol,net}=require('electron');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
protocol.registerSchemesAsPrivileged([{scheme:'market',privileges:{standard:true,secure:true,supportFetchAPI:true,corsEnabled:true}}]);
let win;
function launch(){
 win=new BrowserWindow({width:1300,height:820,minWidth:780,minHeight:500,autoHideMenuBar:true,backgroundColor:'#e6f2ff',webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(e,url)=>{if(!url.startsWith('market://local/'))e.preventDefault()});
 win.loadURL('market://local/index.html');
}
if(!app.requestSingleInstanceLock())app.quit();
else{
 app.on('second-instance',()=>{if(win&&!win.isDestroyed()){win.restore();win.focus()}});
 app.whenReady().then(()=>{
  const root=path.resolve(__dirname,'web');
  protocol.handle('market',request=>{
   const u=new URL(request.url);
   const file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
   if(u.host!=='local'||!file.startsWith(root+path.sep))return new Response('',{status:403});
   return net.fetch(pathToFileURL(file).href);
  });
  launch();
 });
 app.on('window-all-closed',()=>app.quit());
}
