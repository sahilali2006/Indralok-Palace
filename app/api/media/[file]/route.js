

import {Readable} from 'node:stream';

import {database,mediaBucket} from '../../db';
import {formats} from '../storage';

export async function GET(req,{params}){
 const {file}=await params;
 const match=/^[0-9a-f-]{36}\.(jpg|png|webp|mp4|webm)$/.exec(file);
 if(!match)return new Response(null,{status:404});
 const bucket=mediaBucket(await database());
 const info=await bucket.find({filename:file}).limit(1).next();
 if(!info)return new Response(null,{status:404});
 const size=info.length;
 const headers={'Content-Type':formats[match[1]],'Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=31536000,immutable'};
 let start=0,end=size-1;
 const range=req.headers.get('range');
 if(range){
   const parts=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(parts){
     start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]));
     if(parts[1]&&parts[2])end=Math.min(end,Number(parts[2]));
   }
   if(!parts||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
   headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
 }
 headers['Content-Length']=String(end-start+1);
 return new Response(Readable.toWeb(bucket.openDownloadStream(info._id,{start,end:end+1})),{status:range?206:200,headers});
}
