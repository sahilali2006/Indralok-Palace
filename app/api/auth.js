import {createHmac,timingSafeEqual} from 'node:crypto';


export const lifetime=8*60*60;
export const sign=value=>createHmac('sha256',process.env.ADMIN_PASSWORD).update(process.env.ADMIN_ID+'|'+value).digest('hex');
export function match(a,b){
 const left=Buffer.from(a),right=Buffer.from(b);
 return left.length===right.length&&timingSafeEqual(left,right);
}
export function authorized(req){
 const [expires,signature]=req.cookies.get('palace_admin')?.value.split('.')||[];
 return !!(process.env.ADMIN_ID&&process.env.ADMIN_PASSWORD&&signature&&Number(expires)>Date.now()&&match(signature,sign(expires)));
}
