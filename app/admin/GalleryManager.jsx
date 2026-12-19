import {useEffect,useRef,useState} from 'react';
import {Upload,Pencil,Trash2} from 'lucide-react';
import {photoUrl,videoUrl,useGallery} from '../useGallery';

function usePreview(file){
 const [url,setUrl]=useState('');
 useEffect(()=>{
   if(!file){setUrl('');return}
   const src=URL.createObjectURL(file);
   setUrl(src);
   return()=>URL.revokeObjectURL(src);
 },[file]);
 return url;
}

export default function GalleryManager(){
 const {gallery,videos,publish,failed}=useGallery();

 const [image,setImage]=useState(null),[clip,setClip]=useState(null);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState('');
 const [badImage,imageError]=useState(false),[badClip,clipError]=useState(false);
 const photo=usePreview(image),movie=usePreview(clip);
 const player=useRef(null);
 const [editing,setEditing]=useState(null);
 const panel=useRef(null);
 const video=Boolean(editing?.video||clip);
 function edit(item){
   clear();setNotice('');setEditing(item);
   panel.current.scrollIntoView({block:'start',behavior:'smooth'});
 }
 async function remove(item){
   if(!confirm('Delete “'+item.title+'” from the public gallery? This cannot be undone.'))return;
   setBusy(true);setNotice('');
   try{
     const res=await fetch('/api/media/',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:item.id,revision:item.revision??0})});
     const result=await res.json();
     if(!res.ok){setNotice(result.error);return}
     publish(result);setNotice(result.warning||'Removed from gallery.');
   }catch{setNotice('Could not confirm deletion. Refresh the gallery.')}
   finally{setBusy(false)}
 }
 function actions(item){
   return <div className="mediaActions">
     <button disabled={busy} onClick={()=>edit(item)}><Pencil size={15}/>Edit</button>
     <button disabled={busy||!!editing} onClick={()=>remove(item)}><Trash2 size={15}/>Delete</button>
   </div>
 }
 function chooseFile(e){
   const file=e.target.files[0];
   clear();setNotice('');
   if(!file)return;
   if(editing){if(editing.video)setClip(file);else setImage(file);return}
   if(file.type.startsWith('video/')||/\.(mp4|webm)$/i.test(file.name))setClip(file);
   else setImage(file);
 }
 async function captureCover(){
   const el=player.current;
   if(!el||el.readyState<2)throw Error('Wait for the preview to load, or choose a cover photo.');
   const canvas=document.createElement('canvas');
   const scale=Math.min(1,1280/Math.max(el.videoWidth,el.videoHeight));
   canvas.width=Math.round(el.videoWidth*scale);
   canvas.height=Math.round(el.videoHeight*scale);
   canvas.getContext('2d').drawImage(el,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.9));
   if(!blob)throw Error('Select a cover photo for this video.');
   return blob;
 }
 function clear(){
   setImage(null);setClip(null);imageError(false);clipError(false);
 }
 async function upload(e){
   e.preventDefault();
   const form=e.currentTarget;
   const data=new FormData(form);
   if(!data.get('title').trim())return setNotice('Enter a title.');
   if(image?.size>10485760||clip?.size>104857600)return setNotice('Limit photos to 10 MB and videos to 100 MB.');
   if(badImage||badClip)return setNotice('Choose files that can be displayed in the preview.');
   data.delete('media');data.delete('image');
   if(editing){
     data.set('id',editing.id);
     data.set('revision',editing.revision??0);
   }
   setBusy(true);setNotice('Uploading…');
   try{
     if(clip){
       data.set('seconds',Math.round(player.current?.duration||0));
       data.set('video',clip);
       if(image)data.set('image',image);else{
         try{data.set('image',await captureCover(),'cover.jpg')}
         catch(err){setNotice(err.message);return}
       }
     }else if(image)data.set('image',image);
     const res=await fetch('/api/media/',{method:editing?'PATCH':'POST',body:data});
     const result=await res.json();
     if(!res.ok){setNotice(result.error);return}
     publish(result);
     form.reset();clear();setEditing(null);
     setNotice(result.warning||(editing?'Changes saved.':video?'Video and cover published.':'Photo published.'));
   }catch{setNotice('Could not confirm upload. Check the gallery before retrying.')}
   finally{setBusy(false)}
 }
 return <section ref={panel} className="adminPanel mediaManager">
   <div className="panelTitle"><h3>Gallery</h3><span>{gallery.length} photos · {videos.length} videos</span></div>
   {editing&&<h3>Editing {editing.video?'video':'photo'} · {editing.title}</h3>}
   <form key={editing?.id||'new'} onSubmit={upload}>
     <fieldset disabled={busy}>
       <label>{editing?'Replace '+(video?'video':'photo')+' (optional)':'Choose a photo or video'}
         <input type="file" required={!editing} name="media" accept={editing?(video?'video/mp4,video/webm':'image/jpeg,image/png,image/webp'):'image/jpeg,image/png,image/webp,video/mp4,video/webm'} onChange={chooseFile}/>
       </label>
       <small>JPG, PNG or WebP up to 10 MB · MP4 or WebM up to 100 MB</small>
       <label>Title<input name="title" defaultValue={editing?.title} required maxLength={100} placeholder={video?'Wedding highlights':'Wedding stage'}/></label>
       {video&&<label>Cover photo (optional)
         <input type="file" key={movie} name="image" accept="image/jpeg,image/png,image/webp" onChange={e=>{imageError(false);setImage(e.target.files[0]);setNotice('')}}/>
         <small>{editing&&!clip?'Leave blank to keep the existing cover.':'Without a photo, the current video frame becomes the cover.'}</small>
       </label>}
       <button className="btn maroon" type="submit"><Upload size={17}/>{busy?'Saving…':editing?'Save changes':video?'Publish video':image?'Publish photo':'Publish'}</button>
       {editing&&<button type="button" className="plain" onClick={()=>edit(null)}>Cancel edit</button>}
       <small>Published media is visible to everyone on the website.</small>
     </fieldset>
     <div className="uploadPreview">
       {(photo||editing&&!clip)&&<img src={photo||photoUrl(editing)} alt="Photo preview" onError={()=>imageError(true)}/>}
       {(movie||editing?.video)&&<video ref={player} src={movie||videoUrl(editing)} playsInline controls preload="auto" onError={()=>clipError(true)}/>}
       {!editing&&!photo&&!movie&&<span>Photo or video preview</span>}
     </div>
   </form>
   <p role="status">{badClip||badImage?'Unable to display this file. Choose a different file.':notice}</p>
   {failed&&<p role="alert">Unable to load uploaded media. Refresh to retry.</p>}
   <h3>Photos</h3>
   <div className="adminGallery">{gallery.map(g=><div key={g.image}><img loading="lazy" src={photoUrl(g)} alt={g.title}/><strong>{g.title}</strong>{actions(g)}</div>)}</div>
   <h3 className="adminVideoHeading">Venue videos</h3>
   <div className="adminGallery">{videos.map(v=><div key={v.video}><video controls playsInline preload="none" poster={photoUrl(v)} src={videoUrl(v)}/><strong>{v.title}</strong><small>{v.duration}</small>{actions(v)}</div>)}</div>
 </section>
}
