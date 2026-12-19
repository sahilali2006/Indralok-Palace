'use client';
import {useEffect,useState,useRef} from 'react';
import {Phone,Mail,MapPin,Sun,Moon,X,Facebook,Instagram,ChevronRight,ChevronLeft,ChevronDown,Crown,UsersRound,Utensils,CarFront,ShieldCheck,CalendarDays,Star,Heart,Gift,Cake,BriefcaseBusiness,Layers,Image as ImageIcon,Home,Info,ArrowUp,CheckCircle2,Flower2,MoreHorizontal,Clock,MessageCircle,Play,Pause,Film} from 'lucide-react';
import {useGallery,photoUrl,videoUrl} from './useGallery';
import {venuePhotos,venue,facilities,eventTypes} from './data';
const heroPhotos=[
 {image:'palace-burgundy.png',title:'Indralok Palace illuminated at dusk',intro:'Welcome to',heading:'INDRALOK PALACE',label:'AND BANQUET HALL',description:'A premium venue for weddings, events & celebrations'},
 {...venuePhotos.stage,intro:'Your special moment',heading:'WEDDING STAGE',label:'FLORAL DÉCOR',description:'Fresh blooms and warm lights frame the red velvet sofa.'},
 {...venuePhotos.seating,intro:'For your guests',heading:'GUEST SEATING',label:'UNDER THE CANOPY',description:'Relax on teal sofas beneath softly lit chandeliers.'}
];
const aboutPhotos=[venuePhotos.exterior,venuePhotos.stage,venuePhotos.seating];
function AboutPhotos({t}){
 const [index,setIndex]=useState(0);
 const frame=useRef(null);
 useEffect(()=>{
   let timer;
   const observer=new IntersectionObserver(([entry])=>{
     clearInterval(timer);
     if(entry.isIntersecting){
       setIndex(0);
       timer=setInterval(()=>setIndex(i=>(i+1)%aboutPhotos.length),2500);
     }
   });
   observer.observe(frame.current);
   return()=>{observer.disconnect();clearInterval(timer)};
 },[]);
 return <div className="aboutPhoto" ref={frame}>
   {aboutPhotos.map(({image,title},i)=>(
     <img key={image} loading="lazy" src={'/images/'+image} alt={t(title)} aria-hidden={index!==i}/>
   ))}
   <span className="photoCaption"><Flower2 size={17}/> {t("Indralok Palace • Hansrajpur, Ghazipur")}</span></div>;
}
function Hero({t,book}){
 const [index,setIndex]=useState(0);
 const [paused,setPaused]=useState(false);
 useEffect(()=>{
   if(paused)return;
   const timer=setInterval(()=>setIndex(i=>(i+1)%heroPhotos.length),3500);
   return()=>clearInterval(timer);
 },[paused]);
 const slide=heroPhotos[index];
 return <>
 <div className="banners">
   {heroPhotos.map(({image,title},i)=><img key={image} src={'/images/'+image} alt={t(title)}
     aria-hidden={index!==i} fetchPriority={i===0?'high':'auto'}/>)}
   <div className="heroShade"/>
   <div className="photoControls">
     {heroPhotos.map(({image,title},i)=><button key={image} aria-label={t(title)} aria-pressed={index===i} onClick={()=>setIndex(i)}><span/></button>)}
     <button aria-label={t(paused?'Play slideshow':'Pause slideshow')} onClick={()=>setPaused(!paused)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>
   </div>
 </div>
 <div className="wide heroContent"><div className="heroCopy"><div className="flourish"><span/><Flower2 size={31}/><span/></div><div className="heroStory" key={slide.image}><p className="welcome">{t(slide.intro)}</p><h1>{t(slide.heading)}</h1><div className="banquetLabel"><span>✦</span> {t(slide.label)} <span>✦</span></div><p className="heroSub">{t(slide.description)}</p></div><div className="heroButtons"><button className="btn gold" onClick={()=>book()}>{t("Book Now")} <CalendarDays size={17}/></button><a className="btn outline" href="#facilities">{t("Explore Facilities")}</a></div>
   <div className="heroContact">
     <a href={venue.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={16}/>{t('Hansrajpur, Ghazipur')}</a>
     <a href={'tel:'+venue.phone.replaceAll(' ','')}><Phone size={15}/>{venue.phone}</a>
   </div>
 </div></div>
 </>
}
const links=[['Home','home',Home],['About Us','about',Info],['Facilities','facilities',Layers],['Events','events',CalendarDays],['Gallery','gallery',ImageIcon],['Contact Us','contact',Phone]];
function CelebrationStrip({t}){
 const items=['Wedding Ceremony','Reception Party','Engagement Function','Birthday Celebration','Family Get-Together','Stage & Décor','Catering Support'];
 return <div className="celebrationStrip">
   <div className="celebrationTrack">
     {[0,1].map(copy=><div className="celebrationGroup" key={copy} aria-hidden={copy===1}>
       {items.map(item=><span key={item}>{t(item)}</span>)}
       <span>{t('Book Your Event')} · {venue.phone}</span>
     </div>)}
   </div>
 </div>
}
const featureList=[[Crown,'Grand Banquet Hall','Spacious & elegant'],[UsersRound,'Multiple Event Spaces','For all occasions'],[Utensils,'Catering Support','Delicious & customized'],[CarFront,'Ample Parking','Convenient & secure'],[ShieldCheck,'Safe & Comfortable','Well-managed premises']];
const eventIcons=[Heart,UsersRound,Cake,Gift,BriefcaseBusiness,CalendarDays,MoreHorizontal];

function Logo({footer=false,hi}){return <a className={'logo '+(footer?'footerLogo':'')} href="#home" aria-label={hi?"इन्द्रलोक पैलेस होम":"Indralok Palace home"}><img src="/images/maroon-gold.png" width="2172" height="724" alt={hi?"इन्द्रलोक पैलेस एंड बैंक्वेट हॉल":"Indralok Palace and Banquet Hall"}/></a>}
function Social({footer=false,hi=false,selected,onSelect}){
 const enquiry=hi
   ? 'नमस्ते इन्द्रलोक पैलेस टीम! 🙏\n\nमैं आपके यहाँ एक समारोह आयोजित करना चाहता/चाहती हूँ।\n\nकार्यक्रम का प्रकार: ___\nतारीख: ___\nअनुमानित मेहमान: ___\n\nक्या इस तारीख पर हॉल उपलब्ध है? कृपया पैकेज की कीमत, सजावट और खानपान की जानकारी भी साझा करें।\n\nधन्यवाद!'
   : 'Hello Indralok Palace team! 🙏\n\nI’m interested in hosting an event at your venue.\n\nEvent type: ___\nPreferred date: ___\nExpected guests: ___\n\nIs the hall available on this date? Could you also share your package prices and options for décor and catering?\n\nThank you!';
 const selection=name=>{
   const id=(footer?"footer-":"top-")+name;
   return {"data-selected":selected===id,onClick:()=>onSelect(id)};
 };
 return <div className="socials"><a {...selection("Instagram")} aria-label="Instagram" href={venue.instagram} target="_blank" rel="noreferrer"><Instagram size={19}/></a><a {...selection("Facebook")} aria-label="Facebook" href={venue.facebook} target="_blank" rel="noreferrer"><Facebook size={19}/></a>
 {footer&&<>
   <a {...selection("WhatsApp")} aria-label="WhatsApp" href={'https://wa.me/'+venue.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(enquiry)} target="_blank" rel="noopener noreferrer">
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
       <path d="M7 20.4 2 22l1.5-5.2a9.8 9.8 0 1 1 3.5 3.6Z"/>
       <path fill="currentColor" stroke="none" d="M8 6.7c-.6 0-1.7 1.3-1.7 2.7 0 2.6 4.2 7.5 8.4 8 1.6.2 3.3-1.1 3.1-2.7l-3.1-1.5-1.4 1.6a9 9 0 0 1-4-3.8l1.3-1.5-1.3-2.8Z"/>
     </svg>
   </a>
   <a {...selection("Call")} aria-label={hi?'कॉल करें':'Call Indralok Palace'} href={'tel:'+venue.phone.replaceAll(' ','')}><Phone size={18}/></a>
 </>}
 </div>}
function Heading({children,kicker,desc}){return <div className="sectionHeading">{kicker&&<span className="kicker">{kicker}</span>}<h2><i/>{children}<i/></h2>{desc&&<p>{desc}</p>}</div>}
import Booking from './Booking';
import hindi from './hindi.json';
export default function Page(){
 const [selectedSocial,setSelectedSocial]=useState(null);
 const [hi,setHi]=useState(false),[dark,setDark]=useState(false);
 const t=text=>hi&&Object.hasOwn(hindi,text)?hindi[text]:text;
 function choose(key,value){
   if(key==='language')setHi(value==='hi');
   else setDark(value==='dark');
   try{localStorage.setItem('palace-'+key,value)}catch{}
 }
 useEffect(()=>{
   try{
     setHi(localStorage.getItem('palace-language')==='hi');
     setDark(localStorage.getItem('palace-theme')==='dark');
   }catch{}
   return()=>{document.documentElement.lang='en';delete document.documentElement.dataset.theme};
 },[]);
 useEffect(()=>{
   document.documentElement.lang=hi?'hi':'en';
   document.documentElement.dataset.theme=dark?'dark':'light';
 },[hi,dark]);
 const [active,setActive]=useState('home'),[booking,setBooking]=useState(false),[event,setEvent]=useState(''),[lightbox,setLightbox]=useState(-1),[detail,setDetail]=useState(null),[scrolled,setScrolled]=useState(false),[video,setVideo]=useState(null);
 const {gallery,videos}=useGallery();
 useEffect(()=>{
   if(lightbox>=gallery.length)setLightbox(-1);
   if(video){
     const current=videos.find(item=>item.id===video.id);
     if(current!==video)setVideo(current||null);
   }
 },[gallery.length,lightbox,videos,video]);
 const videoIndex=video?videos.findIndex(item=>item.video===video.video):-1;
 function stepVideo(direction){
   setVideo(videos[(videoIndex+direction+videos.length)%videos.length]);
 }
 const galleryRef=useRef(null),videoTrack=useRef(null);
 function nextVideos(){
   const track=videoTrack.current;
   const next=track.scrollLeft+track.clientWidth;
   track.scrollTo({left:next>=track.scrollWidth-2?0:next,behavior:'smooth'});
 }
 useEffect(()=>{const sections=links.map(([,id])=>document.getElementById(id));
   const scroll=()=>{
     setScrolled(window.scrollY>350);
     const bottom=window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-2;
     const current=sections.filter(el=>el.getBoundingClientRect().top<=window.innerHeight*.32).pop();
     setActive(bottom?'contact':current?.id||'home');
   };
   scroll();
   window.addEventListener('scroll',scroll,{passive:true});
   return()=>window.removeEventListener('scroll',scroll);
 },[]);
 useEffect(()=>{document.body.style.overflow=booking||lightbox>=0||detail||video?'hidden':'';const fn=e=>{if(booking)return;
 if(video&&e.target.tagName!=='VIDEO'&&['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();
   stepVideo(e.key==='ArrowRight'?1:-1);
 }
 if(e.key==='Escape'){setBooking(false);setLightbox(-1);setDetail(null);setVideo(null)}if(gallery[lightbox]&&e.key==='ArrowRight')setLightbox(x=>(x+1)%gallery.length);if(gallery[lightbox]&&e.key==='ArrowLeft')setLightbox(x=>(x+gallery.length-1)%gallery.length)};window.addEventListener('keydown',fn);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',fn)}},[booking,lightbox,detail,video,gallery.length,videos.length,videoIndex]);
 useEffect(()=>{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('revealed');io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(e=>io.observe(e));return()=>io.disconnect()},[]);
 const book=(type='')=>{setEvent(type);setDetail(null);setBooking(true)};

 return <>
 <div className="topbar"><div className="wide topInner"><div><a href={'tel:'+venue.phone.replaceAll(' ','')}><Phone size={15}/>{venue.phone}</a><span className="barSep"/><a href={'mailto:'+venue.email}><Mail size={15}/>{venue.email}</a></div><a className="topAddress venueLocation" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={16}/><span className="fullLocation">{t(venue.address)}</span><span className="shortLocation">{hi?"हंसराजपुर":"Hansrajpur"}</span></a><div className="topSocial"><span>{t("Follow us")}</span> <Social selected={selectedSocial} onSelect={setSelectedSocial}/></div></div></div>
 <header className="siteHeader"><div className="wide nav"><Logo hi={hi} /><nav className="desktopNav" aria-label={t("Main navigation")}>{links.map(([label,id])=><a key={id} className={active===id?'active':''} href={'#'+id}>{t(label)}</a>)}</nav><div className="navActions"><button className="pref language" lang={hi?'en':'hi'} onClick={()=>choose('language',hi?'en':'hi')}>{hi?'English':'हिन्दी'}</button>
 <button className="pref theme" aria-label={dark?t('Light mode'):t('Dark mode')} onClick={()=>choose('theme',dark?'light':'dark')}>{dark?<Sun/>:<Moon/>}</button>
 <button className="btn maroon navBook" onClick={()=>book()}>{t("Book Your Event")}</button></div></div></header>
 <main>
 <section id="home">
   <div className="hero"><Hero t={t} book={book}/></div>
   <CelebrationStrip t={t}/>
 </section>
 <div className="features"><div className="wide featureGrid">{featureList.map(([Icon,title,desc])=><div className="feature" key={title}><Icon strokeWidth={1.8}/><strong>{t(title)}</strong><span>{t(desc)}</span></div>)}</div></div>
 <section id="about" className="section about wide reveal"><AboutPhotos t={t}/><div className="aboutCopy"><span className="kicker">{t("About Us")}</span><h2>{t("Indralok Palace &")} <br className="desktopBreak"/>{t("Banquet Hall")}</h2><p>{t("Welcome to a premium event destination in Ghazipur, Uttar Pradesh. From memorable wedding ceremonies to elegant receptions and intimate family gatherings, our venue is designed to bring your special moments to life.")}</p><p>{t("Explore our venue, real wedding décor, illuminated entrances and guest arrangements through the photographs and films from Indralok Palace.")}</p><div className="stats"><div><UsersRound/><strong>{t("Flexible")}<small>{t("Guest arrangements")}</small></strong></div><div><CalendarDays/><strong>{t("All types")}<small>{t("Of events")}</small></strong></div><div><Star/><strong>{t("Premium")}<small>{t("Ambience")}</small></strong></div></div><button className="btn maroon" onClick={()=>setDetail({title:'About Indralok Palace',description:'Located in Hansrajpur, Nasirpur 233310, Ghazipur, Indralok Palace is a welcoming venue for weddings, receptions, family celebrations and corporate gatherings. Enquire about date availability, venue capacity, décor and catering options before planning your event.',image:venuePhotos.exterior.image})}>{t("Know More")}</button></div></section>
 <section id="facilities" className="section facilitiesSection"><div className="wide"><Heading kicker={t("Spaces made for celebration")} desc={t("Elegant settings and thoughtful amenities for every occasion.")}>{t("Our Facilities")}</Heading><div className="facilityGrid">{facilities.map((f,i)=><button key={f.title} className="facilityCard reveal" style={{'--delay':i*65+'ms'}} onClick={()=>setDetail(f)}><div className="cardPhoto"><img loading="lazy" src={'/images/'+f.image} alt={t(f.title)}/></div><div className="cardText"><div><h3>{t(f.title)}</h3><p>{t(f.sub)}</p></div><ChevronRight size={19}/></div></button>)}</div></div></section>
 <section id="events" className="section eventsSection wide"><Heading desc={t("From grand milestones to intimate gatherings.")}>{t("Events We Host")}</Heading><div className="eventsGrid">{eventTypes.map((name,i)=>{const Icon=eventIcons[i];return <button className="eventCard reveal" key={name} style={{'--delay':i*45+'ms'}} onClick={()=>book(name)}><Icon size={34} strokeWidth={1.7}/><span>{t(name)}</span></button>})}</div></section>
 <section id="gallery" className="section gallerySection"><div className="wide"><Heading kicker={t("A glimpse of grandeur")} desc={t("Explore real moments, décor and celebrations from Indralok Palace.")}>{t("Our Gallery")}</Heading>{gallery.length>0&&<div className={gallery.length>4?"galleryWrap hasUploads":"galleryWrap"}><div className="galleryTrack" ref={galleryRef}>{gallery.map((g,i)=><button className="galleryCard" key={g.image} onClick={()=>setLightbox(i)}><img loading="lazy" src={photoUrl(g)} alt={t(g.title)}/><span>{t(g.title)}</span><ImageIcon size={21}/></button>)}</div><button className="galleryNext" aria-label={t("Scroll gallery")} onClick={()=>{const el=galleryRef.current;if(el.scrollLeft+el.clientWidth>=el.scrollWidth-5)el.scrollTo({left:0,behavior:'smooth'});else el.scrollBy({left:el.clientWidth*.75,behavior:'smooth'})}}><ChevronRight/></button></div>}{videos.length>0&&<div className="videoHeading"><h3>{t("Experience the celebrations")}</h3><p>{t("Watch real wedding moments and venue walkthroughs.")}</p></div>}<div className="videoShelf">
 <div className="videoTrack" ref={videoTrack}>
 {Array.from({length:Math.ceil(videos.length/4)},(_,page)=>
   <div className="videoGrid" key={page}>
   {videos.slice(page*4,page*4+4).map(v=><button className="videoCard" key={v.video} onClick={()=>setVideo(v)}><div className="videoThumb"><img src={photoUrl(v)} alt={t(v.title)} loading="lazy"/><span className="playBadge"><Play fill="currentColor" size={20}/></span>{v.duration&&<span className="duration">{v.duration}</span>}</div><div className="videoCaption"><Film size={17}/><span>{t(v.title)}</span></div></button>)}
   </div>)}
 </div>
 {videos.length>4&&<button className="galleryNext" aria-label={hi?'अगले वीडियो':'More videos'} onClick={nextVideos}><ChevronRight/></button>}
 </div></div></section>
 <section className="wide ctaWrap"><div className="cta"><Flower2 size={59} strokeWidth={1}/><div><h2>{t("Plan Your Next Celebration at Indralok Palace")}</h2><p>{t("Choose your date and make your event memorable.")}</p></div><button className="btn gold" onClick={()=>book()}>{t("Enquire Now")} <CalendarDays size={18}/></button></div></section>
 </main>
 <footer id="contact"><div className="wide footerGrid"><div className="footerIdentity"><Logo hi={hi}  footer/><p>{t("A royal setting for your most memorable celebrations.")}</p><Social selected={selectedSocial} onSelect={setSelectedSocial} footer hi={hi}/></div><div><h3>{t("Quick Links")}</h3>{links.map(([label,id])=><a key={id} href={'#'+id}><ChevronRight size={14}/>{t(label)}</a>)}</div><div><h3>{t("Our Facilities")}</h3>{facilities.map(f=><button key={f.title} onClick={()=>setDetail(f)}><ChevronRight size={14}/>{t(f.title)}</button>)}<span><ChevronRight size={14}/> {t("Parking")}</span><span><ChevronRight size={14}/> {t("Event Support")}</span></div><div className="footerContact"><h3>{t("Contact Us")}</h3><p><Phone/>{venue.phone}</p><p><Mail/>{venue.email}</p><p><a className="venueLocation" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin/>{t(venue.address)}</a></p></div></div><div className="wide footerBottom"><span>© {new Date().getFullYear()} {hi?'इन्द्रलोक पैलेस एंड बैंक्वेट हॉल':'Indralok Palace & Banquet Hall'}.</span><span>{t("Celebrating together in Ghazipur")}</span><a href="/admin/">{t("Admin panel")}</a></div></footer>
 <nav className="mobileNav" aria-label={t("Mobile quick navigation")}>{links.map(([label,id,Icon])=><a className={active===id?'active':''} key={id} href={'#'+id}><Icon size={24} strokeWidth={active===id?2.6:1.8}/><span>{hi&&id==="about"?"परिचय":hi&&id==="contact"?"संपर्क":t(label)}</span></a>)}</nav>
 {scrolled&&<button className="scrollTop" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} aria-label={t("Scroll to top")}><ArrowUp/></button>}
 {booking&&<Booking initialEvent={event} icons={eventIcons} hi={hi} t={t} close={()=>setBooking(false)}/>}
 {detail&&<div className="modalBackdrop" onClick={()=>setDetail(null)}><div className="modal detailModal" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="closeModal iconBtn" onClick={()=>setDetail(null)} aria-label={t("Close details")}><X/></button><img src={'/images/'+detail.image} alt={t(detail.title)}/><div><h2>{t(detail.title)}</h2><p>{t(detail.description)}</p><button className="btn maroon" onClick={()=>book()}>{t("Enquire About This Venue")}</button></div></div></div>}
 {video&&<div className="lightbox videoLightbox" onClick={()=>setVideo(null)} role="dialog" aria-modal="true" aria-label={t(video.title)}><button className="lightClose" onClick={()=>setVideo(null)} aria-label={t("Close video")}><X/></button><figure onClick={e=>e.stopPropagation()}><video key={video.video} controls autoPlay playsInline preload="metadata" poster={photoUrl(video)} src={videoUrl(video)}/><figcaption>
   <button className="lightPrev" aria-label={hi?'पिछला वीडियो':'Previous video'} onClick={()=>stepVideo(-1)}><ChevronLeft/></button>
   <span aria-live="polite">{t(video.title)} · {videoIndex+1} / {videos.length}</span>
   <button className="lightNext" aria-label={hi?'अगला वीडियो':'Next video'} onClick={()=>stepVideo(1)}><ChevronRight/></button>
 </figcaption></figure></div>}
 {gallery[lightbox]&&<div className="lightbox" onClick={()=>setLightbox(-1)} role="dialog" aria-modal="true" aria-label={t("Gallery image")}><button className="lightClose" onClick={()=>setLightbox(-1)} aria-label={t("Close gallery")}><X/></button><button className="lightPrev" onClick={e=>{e.stopPropagation();setLightbox((lightbox+gallery.length-1)%gallery.length)}} aria-label={t("Previous image")}><ChevronLeft/></button><figure onClick={e=>e.stopPropagation()}><img src={photoUrl(gallery[lightbox])} alt={t(gallery[lightbox].title)}/><figcaption>{t(gallery[lightbox].title)} · {lightbox+1} / {gallery.length}</figcaption></figure><button className="lightNext" onClick={e=>{e.stopPropagation();setLightbox((lightbox+1)%gallery.length)}} aria-label={t("Next image")}><ChevronRight/></button></div>}
 </>;
}
