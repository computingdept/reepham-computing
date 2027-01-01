// Homework-only photo compression; never uploads until the final submit action.
export const MAX_PHOTOS=8,MAX_JPEG=180000;
const n=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(label,fn)=>{const b=n('button',label);b.type='button';b.onclick=fn;return b};
async function compress(file){
 if(!file.type.startsWith('image/')||/svg|gif/i.test(file.type)||file.size>30*1024*1024)throw Error('Choose a photograph under 30 MB (not a video or animated image).');
 const url=URL.createObjectURL(file),image=new Image();
 try{
  await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(Error('This image could not be opened. Try JPEG or PNG.'));image.src=url});
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  if(!ctx||!image.naturalWidth||!image.naturalHeight)throw Error('Image unavailable.');
  for(const limit of [1800,1600,1400,1200,1000]){
   const scale=Math.min(1,limit/Math.max(image.naturalWidth,image.naturalHeight));canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);
   for(const quality of [.8,.68,.55,.43]){
    const data=canvas.toDataURL('image/jpeg',quality).split(',')[1];
    if(data&&data.length<=MAX_JPEG)return data;
   }
  }
  throw Error('Photograph too complex to compress. Try photographing one page at a time.');
 }finally{URL.revokeObjectURL(url)}
}
export function mountPhotoPicker(host,{photos,onChange,onBusy=()=>{},locked=()=>false}){
 const file=n('input');file.type='file';file.accept='image/*';file.multiple=true;file.setAttribute('aria-label','Add photographs of handwritten answers');
 const hint=n('p','Add clear photographs of numbered answers. Check that every answer is readable. Up to 8 photographs.','hw-recall-hint');
 const status=n('p');status.setAttribute('role','status');const list=n('div',undefined,'hw-photo-grid');let reading=false;
 function render(){
  list.replaceChildren();photos.forEach((jpeg,i)=>{
   const box=n('figure',undefined,'hw-photo-card'),img=n('img');img.src='data:image/jpeg;base64,'+jpeg;img.alt='Photograph '+(i+1);
   const enlarge=button('Enlarge photo '+(i+1),()=>{const d=n('dialog',undefined,'hw-photo-dialog'),big=n('img');big.src=img.src;big.alt=img.alt;d.append(button('Close',()=>d.close()),big);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal()});
   const remove=button('Remove',()=>{if(reading||locked())return;photos.splice(i,1);render();onChange()});remove.disabled=reading||locked();box.append(img,n('figcaption','Photo '+(i+1)),enlarge,remove);list.append(box);
  });file.disabled=reading||locked()||photos.length>=MAX_PHOTOS;
 }
 file.onchange=async()=>{if(reading||locked())return;const selected=[...file.files];file.value='';if(selected.length+photos.length>MAX_PHOTOS){status.textContent='Choose no more than 8 photographs altogether.';return}reading=true;onBusy(true);render();status.textContent='Preparing photographs…';
  try{for(const image of selected)photos.push(await compress(image));status.textContent='Check the previews before submitting.'}
  catch(e){status.textContent=e.message}
  finally{reading=false;onBusy(false);render();onChange()}
 };
 const label=n('label','＋ Add photographs','hw-add-photos');label.append(file);host.append(hint,label,status,list);render();return {render};
}
export function renderSubmittedPhotos(host,data){
 host.replaceChildren();
 if(data.expired){host.append(n('p','Photographs expired after 21 days. Marks and feedback are retained.'));return}
 const grid=n('div',undefined,'hw-photo-grid');
 for(const p of data.photos||[]){
  const img=n('img');img.src='data:image/jpeg;base64,'+p.jpeg;img.alt='Submitted photograph '+p.position;img.style.maxWidth='100%';img.style.height='auto';img.loading='lazy';
  const details=n('details');details.append(n('summary','Photograph '+p.position),img);grid.append(details);
 }
 host.append(grid);if(data.photos?.length!==data.photoCount)host.append(n('p','Some photographs could not be retrieved.'));
}
