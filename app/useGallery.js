import {useEffect,useState,useRef} from 'react';
import {mergeGallery} from './catalog';

export function useGallery(){
 const [items,setItems]=useState([]);
 const [failed,setFailed]=useState(false);
 const request=useRef(0);
 useEffect(()=>{
   async function load(){
     const version=++request.current;
     try{
       const response=await fetch('/api/media/',{cache:'no-store'});
       if(!response.ok)throw Error();
       const result=await response.json();
       if(version===request.current){setItems(result);setFailed(false)}
     }catch{if(version===request.current)setFailed(true)}
   }
   load();
   window.addEventListener('focus',load);
   return()=>{request.current++;window.removeEventListener('focus',load)};
 },[]);
 function publish(item){
   request.current++;
   setItems(old=>[item,...old.filter(entry=>entry.id!==item.id)].sort((a,b)=>b.created-a.created));
 }
 return {...mergeGallery(items),failed,publish};
}
const uploaded=name=>/^[0-9a-f-]{36}\./.test(name);
export const photoUrl=item=>uploaded(item.image)?'/api/media/'+item.image+'/':'/images/'+item.image;
export const videoUrl=item=>uploaded(item.video)?'/api/media/'+item.video+'/':'/videos/'+item.video+'.mp4';
