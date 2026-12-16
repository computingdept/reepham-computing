// Fixed QR Model 2, version 4-L, byte mode, mask 0.
// The worksheet links fit within its 78-byte payload capacity.
// ISO/IEC 18004 module placement, GF(256) Reed-Solomon parity.
// No network service or runtime package is required.
const SIZE=33,DATA=80,ECC=20;
function multiply(a,b){
 let r=0;
 while(b){if(b&1)r^=a;b>>=1;a<<=1;if(a&256)a^=0x11d;}
 return r;
}
function parity(data){
 let generator=[1],root=1;
 for(let i=0;i<ECC;i++){
  const next=Array(generator.length+1).fill(0);
  for(let j=0;j<generator.length;j++){next[j]^=generator[j];next[j+1]^=multiply(generator[j],root);}
  generator=next;root=multiply(root,2);
 }
 const result=[...data,...Array(ECC).fill(0)];
 for(let i=0;i<DATA;i++){
  const factor=result[i];
  for(let j=0;j<generator.length;j++)result[i+j]^=multiply(generator[j],factor);
 }
 return result.slice(DATA);
}
export function qrMatrix(url){
 const bytes=Array.from(new TextEncoder().encode(url));
 if(bytes.length>78)throw Error("QR URL exceeds version 4-L capacity");
 const bits=[],append=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>>i)&1);};
 append(4,4);append(bytes.length,8);for(const b of bytes)append(b,8);
 append(0,Math.min(4,DATA*8-bits.length));while(bits.length%8)bits.push(0);
 const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((v,b)=>(v<<1)|b,0));
 while(data.length<DATA)data.push((data.length-bits.length/8)%2===0?0xec:0x11);
 const words=[...data,...parity(data)];
 const modules=Array.from({length:SIZE},()=>Array(SIZE).fill(false));
 const reserved=Array.from({length:SIZE},()=>Array(SIZE).fill(false));
 const set=(x,y,v)=>{if(x>=0&&x<SIZE&&y>=0&&y<SIZE){modules[y][x]=!!v;reserved[y][x]=true;}};
 for(let i=0;i<SIZE;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
 for(const [cx,cy] of [[3,3],[SIZE-4,3],[3,SIZE-4]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  const d=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,d!==2&&d!==4);
 }
 for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)set(26+dx,26+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);
 const format=0x77c4,bit=i=>(format>>>i)&1;
 for(let i=0;i<=5;i++)set(8,i,bit(i));
 set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));
 for(let i=9;i<15;i++)set(14-i,8,bit(i));
 for(let i=0;i<8;i++)set(SIZE-1-i,8,bit(i));
 for(let i=8;i<15;i++)set(8,SIZE-15+i,bit(i));
 set(8,SIZE-8,true);
 let index=0;
 for(let right=SIZE-1;right>=1;right-=2){
  if(right===6)right=5;
  for(let vert=0;vert<SIZE;vert++){
   const y=((right+1)&2)===0?SIZE-1-vert:vert;
   for(let j=0;j<2;j++){
    const x=right-j;if(reserved[y][x])continue;
    const v=index<words.length*8?(words[index>>>3]>>>(7-(index&7)))&1:0;
    modules[y][x]=Boolean(v)^((x+y)%2===0)?true:false;index++;
   }
  }
 }
 if(index!==807)throw Error("QR module count mismatch");
 return modules;
}
export function qrSVG(url){
 const m=qrMatrix(url),path=[];
 for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(m[y][x])path.push("M"+(x+4)+" "+(y+4)+"h1v1h-1z");
 return '<svg class="challenge-qr" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 41 41" role="img" aria-label="Scan to open this Coding Lab challenge" shape-rendering="crispEdges"><rect width="41" height="41" fill="white"/><path d="'+path.join("")+'" fill="black"/></svg>';
}
