import {MongoClient,GridFSBucket} from 'mongodb';

export async function database(){
 if(!process.env.MONGODB_URI)throw Error('Missing MONGODB_URI');
 if(!globalThis.indralokConnection){
   const client=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:8000,maxPoolSize:10});
   globalThis.indralokConnection=client.connect().catch(()=>{
     delete globalThis.indralokConnection;
     throw Error('MongoDB connection failed');
   });
 }
 const client=await globalThis.indralokConnection;
 return client.db(process.env.MONGODB_DB||'indralokpalace');
}
export const mediaBucket=db=>new GridFSBucket(db,{bucketName:'galleryFiles'});
