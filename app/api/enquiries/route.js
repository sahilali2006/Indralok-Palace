import {database} from '../db';
import {eventTypes} from '../../data';
import {authorized} from '../auth';

export const dynamic='force-dynamic';
const enquiries=async()=> (await database()).collection('enquiries');
const fail=status=>new Response(null,{status});
async function body(req){
 if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length'))>12000)return null;
 return req.json().catch(()=>null);
}
export async function POST(req){
 const data=await body(req);
 const fields=['id','name','phone','event','date','guests','message'];
 if(!fields.every(k=>typeof data?.[k]==='string'))return fail(400);
 const [id,name,phone,event,date,guests,message]=fields.map(k=>data[k].trim());
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
 const day=new Date(date);
 if(!/^[a-f0-9]{32}$/.test(id)||!name||name.length>100||message.length>700||
   !/^[+]?[0-9 ()-]{10,20}$/.test(phone)||!/^\d{10,15}$/.test(phone.replace(/\D/g,''))||
   !eventTypes.includes(event)||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<today||
   !Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date||
   !/^[1-9]\d{0,5}$/.test(guests))return fail(400);
 const collection=await enquiries();
 await collection.updateOne({_id:id},{$setOnInsert:{id,name,phone,event,date,guests:Number(guests),message,status:'New',createdAt:new Date().toISOString()}},{upsert:true});
 return Response.json({ok:true},{status:201});
}
export async function GET(req){
 if(!authorized(req))return fail(401);
 const rows=await (await enquiries()).find({},{projection:{_id:0}}).sort({createdAt:-1}).toArray();
 return Response.json(rows,{headers:{'Cache-Control':'private, no-store'}});
}
export async function PATCH(req){
 if(!authorized(req))return fail(401);
 const data=await body(req);
 if(typeof data?.id!=='string'||!['New','Contacted','Confirmed','Closed'].includes(data.status))return fail(400);
 const result=await (await enquiries()).updateOne({_id:data.id},{$set:{status:data.status}});
 return result.matchedCount?Response.json({ok:true}):fail(404);
}
export async function DELETE(req){
 if(!authorized(req))return fail(401);
 const data=await body(req);
 if(typeof data?.id!=='string')return fail(400);
 const result=await (await enquiries()).deleteOne({_id:data.id});
 return result.deletedCount?Response.json({ok:true}):fail(404);
}
