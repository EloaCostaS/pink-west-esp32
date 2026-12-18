// Rebuild the LCD source frames. Run with Node.js and npm install @napi-rs/canvas.
const fs=require('fs'),path=require('path'),vm=require('vm'),{createCanvas}=require('@napi-rs/canvas');
const ROOT=path.resolve(__dirname,'..');
const context={document:{createElement:()=>createCanvas(64,64)},window:{}};vm.createContext(context);vm.runInContext(fs.readFileSync(path.join(__dirname,'art.js'),'utf8'),context);
const states={happy:'FELIZ',fed:'COMEU!',excited:'BRINCANDO',sleeping:'DORMINDO',hungry:'COM FOME',sad:'CANSADO',affection:'CARINHO',listening:'OUVINDO',talking:'FALANDO'};
const font={A:['01110','10001','10001','11111','10001','10001','10001'],B:['11110','10001','10001','11110','10001','10001','11110'],C:['01111','10000','10000','10000','10000','10000','01111'],D:['11110','10001','10001','10001','10001','10001','11110'],E:['11111','10000','10000','11110','10000','10000','11111'],F:['11111','10000','10000','11110','10000','10000','10000'],G:['01111','10000','10000','10111','10001','10001','01111'],H:['10001','10001','10001','11111','10001','10001','10001'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00010','00010','00010','10010','10010','01100'],K:['10001','10010','10100','11000','10100','10010','10001'],L:['10000','10000','10000','10000','10000','10000','11111'],M:['10001','11011','10101','10101','10001','10001','10001'],N:['10001','11001','10101','10011','10001','10001','10001'],O:['01110','10001','10001','10001','10001','10001','01110'],P:['11110','10001','10001','11110','10000','10000','10000'],Q:['01110','10001','10001','10001','10101','10010','01101'],R:['11110','10001','10001','11110','10100','10010','10001'],S:['01111','10000','10000','01110','00001','00001','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['10001','10001','10001','10001','10001','10001','01110'],V:['10001','10001','10001','10001','10001','01010','00100'],W:['10001','10001','10001','10101','10101','11011','10001'],X:['10001','10001','01010','00100','01010','10001','10001'],Y:['10001','10001','01010','00100','00100','00100','00100'],Z:['11111','00001','00010','00100','01000','10000','11111'],'!':['00100','00100','00100','00100','00100','00000','00100'],' ':['00000','00000','00000','00000','00000','00000','00000']};
function bitmapText(c,text,y,scale,color){const width=(text.length*6-1)*scale;let x=Math.floor((128-width)/2);c.fillStyle=color;for(const ch of text){const rows=font[ch]||font[' '];rows.forEach((row,yy)=>[...row].forEach((v,xx)=>{if(v==='1')c.fillRect(x+xx*scale,y+yy*scale,scale,scale)}));x+=6*scale}}
const preview=createCanvas(128,128),src=createCanvas(128,128);
const outDir=path.join(ROOT,'assets/frames'),rawDir=path.join(ROOT,'esp32/frames');fs.mkdirSync(outDir,{recursive:true});fs.mkdirSync(rawDir,{recursive:true});
const manifest={width:128,height:128,format:'RGB565',byteOrder:'little-endian',frameMs:520,states:{}};
for(const [state,label] of Object.entries(states)){
 manifest.states[state]=[];
 for(let i=0;i<2;i++){
  context.window.PinkDisplay.draw(src,state,i===0?0:2);
  const c=preview.getContext('2d');c.imageSmoothingEnabled=false;c.fillStyle='#fbb5d5';c.fillRect(0,0,128,128);
  c.drawImage(src,15,11,98,98);
  c.fillStyle='#f69dc8';c.fillRect(0,0,128,13);c.fillRect(0,108,128,20);
  bitmapText(c,'PINK WEST',3,1,'#8e315e');
  bitmapText(c,label,111,2,'#562144');
  // Use one RGB565 master; browser PNG is derived from the same exact bit values.
  const img=c.getImageData(0,0,128,128),raw=Buffer.alloc(128*128*2);
  for(let p=0;p<128*128;p++){const k=p*4,r=img.data[k]>>3,g=img.data[k+1]>>2,b=img.data[k+2]>>3,v=(r<<11)|(g<<5)|b;raw.writeUInt16LE(v,p*2);img.data[k]=(r<<3)|(r>>2);img.data[k+1]=(g<<2)|(g>>4);img.data[k+2]=(b<<3)|(b>>2);img.data[k+3]=255}
  c.putImageData(img,0,0);const name=state+'-'+i;
  fs.writeFileSync(path.join(outDir,name+'.png'),preview.toBuffer('image/png'));fs.writeFileSync(path.join(rawDir,name+'.rgb565'),raw);
  manifest.states[state].push(name+'.rgb565');
 }
}
fs.writeFileSync(path.join(ROOT,'esp32','frames.json'),JSON.stringify(manifest,null,2));
const icon=createCanvas(512,512),ic=icon.getContext('2d'),{loadImage}=require('@napi-rs/canvas');
(async()=>{const image=await loadImage(path.join(outDir,'happy-0.png'));ic.imageSmoothingEnabled=false;ic.drawImage(image,0,0,512,512);fs.writeFileSync(path.join(ROOT,'assets/icon.png'),icon.toBuffer('image/png'))})();
