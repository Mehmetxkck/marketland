// ML10.9

// Project the face of each wallpaper onto the same sloped wall section.
// Discard the baked side of the panel and keep the pattern and mouldings.
export function paperKey103(scene,art,section=0){
 const source='ml102-'+art,key='face103-'+art+'-'+(section&1),tm=scene.textures;
 if(!tm?.createCanvas||!tm.exists(source))return source;
 if(tm.exists(key))return key;
 const image=tm.get(source).getSourceImage(),w=image.width,h=image.height;
 const scratch=document.createElement('canvas');
 scratch.width=w;scratch.height=h;
 const input=scratch.getContext('2d');
 input.drawImage(image,0,0);
 const rgba=input.getImageData(0,0,w,h).data;
 const output=tm.createCanvas(key,128,364),ctx=output.getContext();
 for(let x=0;x<128;x++){
  const col=Math.floor(w*(.08+.755*((section&1)?127-x:x)/127));
  let t=0,b=h-1;
  while(t<b&&rgba[4*(t*w+col)+3]<210)t++;
  while(b>t&&rgba[4*(b*w+col)+3]<210)b--;
  const y=Math.floor(x/2);
  ctx.drawImage(image,col,t+4,1,Math.max(1,b-t-8),x,y,1,301);
 }
 output.refresh();
 return key;
}
