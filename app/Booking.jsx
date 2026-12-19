import {useEffect,useRef,useState} from 'react';
import {CalendarDays,ChevronDown,CheckCircle2,MapPin,X,UsersRound,CarFront,Utensils,Flower2} from 'lucide-react';
import {eventTypes,venue,venuePhotos} from './data';

const guidance={
 'Wedding Ceremony':['Tell us about your ceremony time, mandap, floral entrance and stage décor.','फेरों का समय, मंडप, फूलों से सजावट और मंच की पसंद बताएँ।'],
 'Reception Party':['Plan the couple’s entrance, stage backdrop, dinner and guest seating.','जोड़े के स्वागत, मंच की सजावट, भोजन और बैठक की पसंद बताएँ।'],
 'Birthday Celebration':['Share your party theme, cake table setup and plans for children’s activities.','पार्टी की थीम, केक टेबल और बच्चों की गतिविधियों की जानकारी दें।'],
 'Engagement Function':['Share the ring ceremony time, stage décor and family photography plans.','अंगूठी की रस्म का समय, मंच की सजावट और पारिवारिक फ़ोटो की योजना बताएँ।'],
 'Corporate Event':['Tell us the agenda, seating layout and any presentation equipment you need.','कार्यक्रम की रूपरेखा, बैठक और प्रेज़ेंटेशन के लिए ज़रूरी उपकरण बताएँ।'],
 'Family Get-Together':['Tell us about meal preferences, group seating and access needs for older guests.','भोजन की पसंद, साथ बैठने और बुज़ुर्गों की सुविधा की ज़रूरतें बताएँ।'],
 'Other Occasion':['Describe your occasion, schedule and any special arrangements.','अपने आयोजन, समय और खास इंतज़ामों की जानकारी दें।']
};

export default function Booking({initialEvent,icons,hi,t,close}){
 const dialog=useRef(null),trigger=useRef(null);
 const [event,select]=useState(initialEvent);
 const [open,setOpen]=useState(false);
 const dropdown=useRef(null);
 useEffect(()=>{
   if(!open)return;
   const box=dropdown.current;
   const list=box.querySelector('[role=listbox]');
   const current=list.querySelector('[aria-selected=true]')||list.firstElementChild;
   current.focus({preventScroll:true});
   list.scrollTop=Math.max(0,current.offsetTop-list.clientHeight/2);
   const panel=dialog.current;
   const bottom=list.getBoundingClientRect().bottom-panel.getBoundingClientRect().bottom;
   if(bottom>0)panel.scrollTop+=bottom+10;
   function outside(e){if(!box.contains(e.target))setOpen(false)}
   document.addEventListener('pointerdown',outside);
   document.addEventListener('focusin',outside);
   return()=>{
     document.removeEventListener('pointerdown',outside);
     document.removeEventListener('focusin',outside);
   };
 },[open]);
 function menuKeys(e){
   if(e.key==='Escape'&&open){
     e.preventDefault();setOpen(false);trigger.current.focus();return;
   }
   if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
   e.preventDefault();
   if(!open){setOpen(true);return}
   const options=[...dropdown.current.querySelectorAll('[role=option]')];
   const i=options.indexOf(e.target);
   const next=e.key==='Home'?0:e.key==='End'?options.length-1:i+(e.key==='ArrowDown'?1:-1);
   options[(next+options.length)%options.length].focus();
 }
 const [sent,setSent]=useState('');
 const [sending,setSending]=useState(false);
 const attempt=useRef(null);
 const [error,setError]=useState('');
 const Icon=icons[eventTypes.indexOf(event)]||CalendarDays;
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date());
 useEffect(()=>{
   const el=dialog.current;
   el.showModal();
   return()=>el.close();
 },[]);
 useEffect(()=>{if(sent)dialog.current.scrollTop=0},[sent]);
 async function submit(form){
   const data=Object.fromEntries(new FormData(form));
   const payload=JSON.stringify(data);
   if(attempt.current?.payload!==payload){
     const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
     attempt.current={payload,id};
   }
   const text=[
     hi?'नमस्ते इन्द्रलोक पैलेस टीम! 🙏':'Hello Indralok Palace team! 🙏',
     hi?'मेरी बुकिंग संबंधी पूछताछ का विवरण नीचे है।':'Here are the details of my event enquiry.',
     '',
     ...[['Full name',data.name],['Phone number',data.phone],['Event type',t(data.event)],['Event date',data.date.split('-').reverse().join('/')],['Guests',data.guests],['Additional details',data.message.trim()||'—']].map(([label,value])=>t(label)+': '+value),
     '',
     hi?'कृपया तारीख की उपलब्धता और पैकेज की कीमत बताएँ। धन्यवाद!':'Please confirm availability and share your package prices. Thank you!'
   ].join('\n');
   const url='https://wa.me/'+venue.phone.replace(/\D/g,'')+'?text='+encodeURIComponent(text);
   setSending(true);
   setError('');
   try{
     const res=await fetch('/api/enquiries/',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,id:attempt.current.id})});
     if(!res.ok||!(await res.json()).ok)throw Error();
   }catch{
     setError(hi?'पूछताछ भेजने की पुष्टि नहीं हुई। जानकारी जाँचकर फिर कोशिश करें।':'Could not confirm delivery. Check the details and try again.');
     setSending(false);
     return;
   }
   setSent(url);
   setSending(false);
   if(dialog.current?.open)window.location.assign(url);
 }
 function handleSubmit(e){
   e.preventDefault();
   if(sending)return;
   const form=e.currentTarget;
   const phone=form.elements.phone;
   const digits=phone.value.replace(/\D/g,'');
   phone.setCustomValidity(digits.length>=10&&digits.length<=15?'':'Invalid phone');
   const invalid=[...form.elements].find(field=>field.willValidate&&!field.validity.valid);
   if(!event){
     setError(t('Select an event'));
     setOpen(true);
     trigger.current.focus();
   }else if(invalid){
     setError(invalid.labels[0].textContent+' • '+(hi?'कृपया सही जानकारी भरें':'Please enter a valid value'));
     invalid.focus();
   }else submit(form);
 }
 return <dialog ref={dialog} className="modal bookingDialog" aria-label={t('Book your event')}
   onCancel={e=>{e.preventDefault();if(!sending)close()}} onClick={e=>{if(!sending&&e.target===dialog.current)close()}}>
   <div className="bookingLayout">
     <button disabled={sending} className="closeModal iconBtn" aria-label={t('Close booking')} onClick={close}><X/></button>
     <aside className="venueSummary">
       <img src={'/images/'+venuePhotos.exterior.image} alt={t(venuePhotos.exterior.title)}/>
       <div>
         <h3>{hi?'इन्द्रलोक पैलेस एंड बैंक्वेट हॉल':venue.name}</h3>
         <p><a className="venueLocation" href={venue.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={16}/>{t(venue.address)}</a></p>
         <ul>{[[Flower2,'Stage & Décor'],[UsersRound,'Guest Seating'],[Utensils,'Catering Support'],[CarFront,'Parking']].map(([Symbol,label])=>
           <li key={label}><Symbol size={16}/>{t(label)}</li>)}</ul>
         <p>{hi?'तारीख, अतिथि क्षमता और शुल्क की पुष्टि हॉल से करें।':'Confirm date availability, guest capacity and pricing with the venue.'}</p>
       </div>
     </aside>
     {sent?<div className="success"><CheckCircle2 size={54}/><h2>{hi?'पूछताछ भेज दी गई!':'Enquiry received!'}</h2>
       <p>{hi?'बुकिंग की पुष्टि अभी बाकी है। WhatsApp पर भी भेजने के लिए ड्राफ़्ट में भेजें दबाएँ।':'Booking is not yet confirmed. Tap Send in WhatsApp to share the same details there.'}</p>
       <a className="btn gold" href={sent}>{hi?'WhatsApp खोलें':'Open WhatsApp'}</a> <button className="btn maroon" onClick={close}>{t('Done')}</button></div>:
     <form onSubmit={handleSubmit} noValidate onInput={()=>setError('')}>
       <h2>{t('Book Your Event')}</h2>
       <div className="eventPicker">
         <span id="occasionLabel">{t('Event type')}</span>
         <input type="hidden" name="event" value={event}/>
         <div className="eventDropdown" ref={dropdown} onKeyDown={menuKeys}>
         <button aria-haspopup="listbox" ref={trigger} type="button" className="eventTrigger" aria-expanded={open} aria-controls="occasionChoices"
           aria-labelledby="occasionLabel occasionValue" onClick={()=>setOpen(!open)}>
           <Icon size={20}/><span id="occasionValue">{t(event||'Select an event')}</span><ChevronDown size={18}/>
         </button>
         <div id="occasionChoices" role="listbox" aria-labelledby="occasionLabel" hidden={!open}>
           {eventTypes.map((name,i)=>{
             const Symbol=icons[i];
             return <button type="button" key={name} role="option" tabIndex={-1} aria-selected={event===name} onClick={()=>{
               select(name);setOpen(false);setError('');trigger.current.focus();
             }}><Symbol size={18}/>{t(name)}</button>
           })}
         </div>
         </div>
         {event&&<p aria-live="polite">{guidance[event][hi?1:0]}</p>}
       </div>
       <div className="formGrid">
         <label>{t('Full name')}<input name="name" maxLength={100} pattern=".*\S.*" autoComplete="name" required placeholder={t('Your name')}/></label>
         <label>{t('Phone number')}<input name="phone" autoComplete="tel" type="tel" required pattern="[+]?[0-9 \(\)\-]{10,20}" placeholder="+91"/></label>
       </div>
       <div className="formGrid">
         <label>{t('Event date')}<input name="date" type="date" required min={today}/></label>
         <label>{t('Guests')}<input name="guests" inputMode="numeric" type="number" min="1" max="999999" placeholder={t('e.g. 250')} required/></label>
       </div>
       <label>{t('Additional details')}<textarea name="message" maxLength={700} rows={2} placeholder={t('Tell us about your requirements')}/></label>
       {error&&<p className="bookingError" role="alert">{error}</p>}
       <button disabled={sending} className="btn maroon" type="submit">{sending?(hi?'भेज रहे हैं…':'Sending…'):(hi?'पूछताछ भेजें':'Send Enquiry')}</button>
       <small>{hi?'जानकारी हॉल की टीम को जाएगी। फिर WhatsApp में इन्हीं विवरणों के साथ ड्राफ़्ट खुलेगा।':'Your details go to the venue team, then WhatsApp opens with a draft for you to send.'}</small>
     </form>}
   </div>
 </dialog>
}
