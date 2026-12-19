import {gallery,videos} from './data';

export const bundledMedia=[...gallery,...videos].map(item=>({
 ...item,id:item.video?'video:'+item.video:'photo:'+item.image
}));
export function mergeGallery(records){
 const overrides=new Map(records.map(item=>[item.id,item]));
 const defaults=bundledMedia.map(item=>overrides.get(item.id)??item).filter(item=>!item.deleted);
 const uploads=records.filter(item=>!item.deleted&&!item.id.includes(':'));
 return {
   gallery:[...defaults,...uploads].filter(item=>!item.video),
   videos:[...uploads,...defaults].filter(item=>item.video)
 };
}
