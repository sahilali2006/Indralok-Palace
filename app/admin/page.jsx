'use client';
import {useState,useEffect} from 'react';
import {LayoutDashboard,CalendarDays,Image,Menu,X,ArrowUpRight,Search,ChevronRight,CheckCircle2,Clock,UsersRound,CalendarCheck,ExternalLink,Trash2} from 'lucide-react';
import GalleryManager from './GalleryManager';
import {readLocal} from '../data';
import './admin.css';
const tabs=[['Overview',LayoutDashboard],['Enquiries',CalendarDays],['Gallery',Image]];
function AdminLogo(){
 return <img className="adminBrand" src="/images/maroon-gold.png" width="2172" height="724" alt="Indralok Palace and Banquet Hall"/>;
}
export default function Admin(){const [tab,setTab]=useState('Overview'),[rows,setRows]=useState([]),[query,setQuery]=useState(''),[filter,setFilter]=useState('All'),[drawer,setDrawer]=useState(false),[details,setDetails]=useState(null);
const [loggedIn,setLoggedIn]=useState(null);
const [error,setError]=useState('');
function lock(){
 setRows([]);setDetails(null);setLoggedIn(false);
}
async function refresh(){
 try{
   const res=await fetch('/api/enquiries/',{cache:'no-store'});
   if(res.status===401){lock();return}
   if(!res.ok)throw Error();
   const entries=await res.json();
   const local=readLocal('indralok-enquiries',[]).map(row=>({...row,legacy:true}));
   setRows([...entries,...local]);
   setLoggedIn(true);setError('');
 }catch{setError('Could not load enquiries. Please retry.')}
}
useEffect(()=>{refresh()},[]);
useEffect(()=>{
 if(!loggedIn)return;
 const timer=setInterval(refresh,10000);
 window.addEventListener('focus',refresh);
 return()=>{clearInterval(timer);window.removeEventListener('focus',refresh)};
},[loggedIn]);
async function login(e){
 e.preventDefault();
 const adminId=e.currentTarget.elements.adminId.value;
 const password=e.currentTarget.elements.password.value;
 try{
   const res=await fetch('/api/session/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({adminId,password})});
   if(!res.ok){setError('Login failed. Check your admin ID and password.');return}
   await refresh();
 }catch{setError('Cannot connect to the server.')}
}
async function logout(){
 try{
   const res=await fetch('/api/session/',{method:'DELETE'});
   if(!res.ok)throw Error();
   window.location.reload();
 }catch{setError('Sign out failed. Please retry.')}
}
async function change(id,status){
 const legacy=rows.find(row=>row.id===id)?.legacy;
 try{
   if(legacy){
     const old=readLocal('indralok-enquiries',[]);
     localStorage.setItem('indralok-enquiries',JSON.stringify(status?old.map(row=>row.id===id?{...row,status}:row):old.filter(row=>row.id!==id)));
   }else{
     const res=await fetch('/api/enquiries/',{method:status?'PATCH':'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,status})});
     if(res.status===401){lock();return}
     if(!res.ok)throw Error();
   }
   setDetails(null);await refresh();
 }catch{setError('Could not save the change. Please try again.')}
}
const update=change;
const remove=id=>{if(confirm('Delete this enquiry?'))change(id)};
if(!loggedIn)return <main className="adminLogin">
 <form onSubmit={login}>
   <AdminLogo/>
   <h1>Venue management</h1>
   <label>Admin ID<input name="adminId" autoComplete="username" required/></label>
   <label>Admin password<input type="password" name="password" autoComplete="current-password" required/></label>
   {error&&<p role="alert">{error}</p>}
   <button className="btn maroon">Sign in</button><a href="/">Back to website</a>
 </form>
</main>;
const shown=rows.filter(r=>(filter==='All'||r.status===filter)&&[r.name,r.event,r.phone].join(' ').toLowerCase().includes(query.toLowerCase()));const cardData=[['Total enquiries',rows.length,CalendarDays],['New enquiries',rows.filter(r=>r.status==='New').length,Clock],['Contacted',rows.filter(r=>r.status==='Contacted').length,UsersRound],['Confirmed',rows.filter(r=>r.status==='Confirmed').length,CalendarCheck]];
return <div className="adminShell"><button className={'adminOverlay '+(drawer?'open':'')} onClick={()=>setDrawer(false)} aria-label="Close menu"/><aside className={'adminSide '+(drawer?'open':'')}><a href="/"><AdminLogo/></a><p>VENUE MANAGEMENT</p>{tabs.map(([t,Icon])=><button className={tab===t?'active':''} key={t} onClick={()=>{setTab(t);setDrawer(false)}}><Icon size={20}/>{t}<ChevronRight size={15}/></button>)}<a className="viewSite" href="/"><ExternalLink size={19}/> View website</a></aside><main className="adminMain"><header><div className="adminHeaderLeft"><button className="adminMenu" onClick={()=>setDrawer(true)} aria-label="Open admin menu"><Menu/></button><div className="adminTitle"><small>Indralok Palace</small><h1>{tab}</h1></div></div>
 <a className="adminMobileBrand" href="/" aria-label="Indralok Palace home"><AdminLogo/></a>
 <a href="/" className="btn maroon" aria-label="View website"><span>View Website</span><ExternalLink size={16}/></a></header><div className="previewNotice"><CheckCircle2 size={19}/><span>{error||'Enquiries refresh every 10 seconds.'}</span><button className="plain" onClick={logout}>Sign out</button></div>{tab==='Overview'&&<><h2>Welcome to your dashboard</h2><p>Manage event enquiries and review venue content.</p><div className="adminStats">{cardData.map(([name,count,Icon])=><div key={name}><Icon/><span>{name}</span><strong>{count}</strong></div>)}</div><div className="adminPanel"><div className="panelTitle"><h3>Recent enquiries</h3><button onClick={()=>setTab('Enquiries')}>View all <ArrowUpRight size={16}/></button></div>{rows.length?rows.slice(0,5).map(r=><div className="recent" key={r.id}><div><strong>{r.name}{r.legacy?' (local preview)':''}</strong><p>{r.event} · {r.date}</p></div><span className="status">{r.status}</span></div>):<div className="empty"><CalendarDays size={42}/><h3>No enquiries yet</h3><p>Submit an enquiry on the website to see it here.</p><a className="btn maroon" href="/">Go to website</a></div>}</div></>}{tab==='Enquiries'&&<div className="adminPanel"><div className="panelTitle"><h3>Event enquiries</h3><span>{shown.length} results</span></div><div className="filters"><label><Search size={17}/><input placeholder="Search enquiries" value={query} onChange={e=>setQuery(e.target.value)}/></label><select value={filter} onChange={e=>setFilter(e.target.value)}>{['All','New','Contacted','Confirmed','Closed'].map(s=><option key={s}>{s}</option>)}</select></div>{shown.length?<div className="tableScroll"><table><thead><tr>{['Name','Event','Date','Guests','Status','Action'].map(s=><th key={s}>{s}</th>)}</tr></thead><tbody>{shown.map(r=><tr key={r.id}><td><strong>{r.name}{r.legacy?' (local preview)':''}</strong><br/><small>{r.phone}</small></td><td>{r.event}</td><td>{r.date}</td><td>{r.guests}</td><td><select value={r.status} onChange={e=>update(r.id,e.target.value)}>{['New','Contacted','Confirmed','Closed'].map(s=><option key={s}>{s}</option>)}</select></td><td><button className="plain" onClick={()=>setDetails(r)}>Details</button></td></tr>)}</tbody></table></div>:<div className="empty"><CalendarDays size={42}/><h3>No matching enquiries</h3><p>Enquiries from the website will show here.</p></div>}</div>}{tab==='Gallery'&&<GalleryManager/>}</main>{details&&<div className="modalBackdrop" onClick={()=>setDetails(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="closeModal iconBtn" onClick={()=>setDetails(null)}><X/></button><h2>{details.name}</h2><p>{details.phone}</p><hr/><p><strong>Event:</strong> {details.event}</p><p><strong>Date:</strong> {details.date}</p><p><strong>Guests:</strong> {details.guests}</p><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}><strong>Message:</strong> {details.message||'—'}</p><button className="btn maroon" onClick={()=>remove(details.id)}><Trash2 size={17}/> Delete enquiry</button></div></div>}</div>}
