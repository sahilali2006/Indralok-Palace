

import {randomUUID} from 'node:crypto';
import {authorized} from '../auth';
import {database,mediaBucket} from '../db';
import {Readable} from 'node:stream';
import {pipeline} from 'node:stream/promises';

export const dynamic='force-dynamic';
export async function GET(){
 const db=await database();
 const entries=await db.collection('gallery').find({},{projection:{_id:0}}).sort({created:-1}).toArray();
 return Response.json(entries,{headers:{'Cache-Control':'no-store'}});
}
const error=(message,status=400)=>Response.json({error:message},{status});
const MB=1024*1024;
async function format(file){
 const bytes=Buffer.from(await file.slice(0,32).arrayBuffer());
 if(bytes.length<12)return null;
 if(bytes.subarray(0,8).toString('hex')==='89504e470d0a1a0a')return 'png';
 if(bytes.subarray(0,3).toString('hex')==='ffd8ff')return 'jpg';
 if(bytes.toString('ascii',0,4)==='RIFF'&&bytes.toString('ascii',8,12)==='WEBP')return 'webp';
 if(bytes.toString('ascii',4,8)==='ftyp'&&file.type==='video/mp4')return 'mp4';
 if(bytes.readUInt32BE()===0x1a45dfa3&&file.type==='video/webm')return 'webm';
 return null;
}
import {bundledMedia} from '../../catalog';

async function current(db,id){
 if(typeof id!=='string'||id.length>120)return null;
 const stored=await db.collection('gallery').findOne({_id:id},{projection:{_id:0}});
 if(stored?.deleted)return null;
 return stored??bundledMedia.find(item=>item.id===id);
}
function versionFilter(item){
 return {_id:item.id,revision:item.revision??{$exists:false}};
}
async function cleanup(db,old,next){
 const bucket=mediaBucket(db);
 const names=[old.image,old.video].filter(name=>name&&!name.startsWith('.')&&/^[a-f0-9-]{36}\./.test(name)&&name!==next.image&&name!==next.video);
 for(const filename of names){
   const file=await bucket.find({filename}).limit(1).next();
   if(file)await bucket.delete(file._id);
 }
}
async function commit(db,old,item){
 const collection=db.collection('gallery');
 if(old?.created){
   const result=await collection.replaceOne(versionFilter(old),item);
   if(!result.matchedCount)return false;
 }else{
   try{await collection.insertOne({...item,_id:item.id})}
   catch(err){if(err.code===11000)return false;throw err}
 }
 return true;
}
const conflict=()=>error('Gallery changed. Refresh and try again.',409);
export async function DELETE(req){
 if(!authorized(req))return error('Sign in again.',401);
 if(req.headers.get('content-type')!=='application/json')return error('Invalid request.');
 const data=await req.json().catch(()=>null);
 const db=await database();
 const old=await current(db,data?.id);
 if(!old||data.revision!==(old.revision??0))return conflict();
 const removed={id:old.id,deleted:true,created:Date.now(),revision:data.revision+1};
 if(old.id.includes(':')){
   if(!await commit(db,old,removed))return conflict();
 }else{
   const result=await db.collection('gallery').deleteOne(versionFilter(old));
   if(!result.deletedCount)return conflict();
 }
 return finish(db,old,removed);
}
async function finish(db,old,item){
 try{if(old)await cleanup(db,old,item)}
 catch{return Response.json({...item,warning:'Gallery updated, but old file cleanup failed.'})}
 return Response.json(item,{status:old?200:201});
}
export async function POST(req){return saveMedia(req,false)}
export async function PATCH(req){return saveMedia(req,true)}
async function saveMedia(req,editing){
 if(!authorized(req))return error('Sign in again to manage media.',401);
 const size=Number(req.headers.get('content-length'));
 if(!size||size>111*MB)return error('Upload is too large or missing a file size.',413);
 const data=await req.formData().catch(()=>null);
 const title=data?.get('title'),image=data?.get('image'),video=data?.get('video');
 if(typeof title!=='string'||!title.trim()||title.length>100)return error('Enter a title.');
 const db=await database();
 const old=editing?await current(db,data.get('id')):null;
 if(editing&&(!old||data.get('revision')!==String(old.revision??0)))return conflict();
 if(old&&!old.video&&video!==null)return error('Choose a photo replacement.');
 const id=old?.id??randomUUID();
 const item={...old,id,title:title.trim(),created:old?.created??Date.now(),revision:(old?.revision??0)+1};
 if(image!==null||!old){
   if(!(image instanceof File)||!image.size||image.size>10*MB)return error('Choose a photo up to 10 MB.');
   const ext=await format(image);
   if(!['png','jpg','webp'].includes(ext))return error('Choose a JPG, PNG or WebP photo.');
   item.image=randomUUID()+'.'+ext;
 }
 if(video!==null){
   if(!(video instanceof File)||!video.size||video.size>100*MB)return error('Choose a video up to 100 MB.');
   const type=await format(video);
   if(!['mp4','webm'].includes(type))return error('Choose an MP4 or WebM video.');
   item.video=randomUUID()+'.'+type;
   delete item.duration;
   const seconds=Number(data.get('seconds'));
   if(Number.isSafeInteger(seconds)&&seconds>0)item.duration=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 }
 const bucket=mediaBucket(db);
 const pending=[];
 async function save(name,file){
   const upload=bucket.openUploadStream(name);
   pending.push(upload.id);
   await pipeline(Readable.fromWeb(file.stream()),upload);
 }
 try{
   if(image)await save(item.image,image);
   if(video)await save(item.video,video);
   if(await commit(db,old,item))return finish(db,old,item);
 }catch{
   await Promise.allSettled(pending.map(id=>bucket.delete(id)));
   return error('Could not save files. Check storage and retry.',500);
 }
 await Promise.allSettled(pending.map(id=>bucket.delete(id)));
 return conflict();
}
