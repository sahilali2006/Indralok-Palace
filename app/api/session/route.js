import {NextResponse} from 'next/server';
import {sign,match,lifetime} from '../auth';
export async function POST(req){
 if(!process.env.ADMIN_ID||!process.env.ADMIN_PASSWORD||req.headers.get('content-type')!=='application/json')return new Response(null,{status:403});
 const body=await req.json().catch(()=>null);
 if(typeof body?.adminId!=='string'||!match(body.adminId.trim(),process.env.ADMIN_ID)||typeof body?.password!=='string'||!match(body.password,process.env.ADMIN_PASSWORD))
   return new Response(null,{status:401});
 const expires=String(Date.now()+lifetime*1000);
 const res=NextResponse.json({ok:true});
 res.cookies.set('palace_admin',expires+'.'+sign(expires),{httpOnly:true,sameSite:'strict',secure:req.nextUrl.protocol==='https:',path:'/api/',maxAge:lifetime});
 return res;
}
export function DELETE(){
 const res=NextResponse.json({ok:true});
 res.cookies.set('palace_admin','',{path:'/api/',maxAge:0});
 return res;
}
