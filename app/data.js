export const venuePhotos={
  exterior:{title:'Indralok Palace exterior',image:'golden-facade.png'},
  stage:{title:'Celebration stage',image:'ruby-stage.png'},
  seating:{title:'Guest seating & chandeliers',image:'teal-seating.png'}
};
export const venue={
 mapsUrl:'https://www.google.com/maps/place/Indralok+palace+and+bankuet+hall/@25.6781997,83.4706976,662m/data=!3m1!1e3!4m15!1m8!3m7!1s0x3991fa58cde9599d:0x2e42a427ac6b1c5!2sNasirpur,+Uttar+Pradesh!3b1!8m2!3d25.6780757!4d83.4683562!16s%2Fg%2F12hkq9shq!3m5!1s0x3991fb00417ca317:0x4cc7f6245df04344!8m2!3d25.6774422!4d83.4727716!16s%2Fg%2F11x314mll5?entry=ttu&g_ep=EgoyMDI2MTIxNS4wIKXMDSoASAFQAw%3D%3D',
 name:'Indralok Palace & Banquet Hall',address:'Hansrajpur, Nasirpur 233310, Ghazipur',phone:'+91 9616175109',email:'info@indralokpalace.com',facebook:'https://www.facebook.com/people/Indralok-Palace-Banquet-Hall/61573006667695/',instagram:'https://www.instagram.com/indralok_palace/'};
export const facilities=[
{title:'The Venue',sub:'Welcoming event spaces',image:venuePhotos.exterior.image,description:'Discover the authentic Indralok Palace venue in Ghazipur. Enquire about arrangements, available dates and guest capacity.'},
{title:'Floral Entrance',sub:'A memorable welcome',image:'entrance.webp',description:'Illuminated floral arches and a beautifully arranged welcome pathway from an actual celebration at Indralok Palace.'},
{title:'Stage & Décor',sub:'A setting for your special day',image:venuePhotos.stage.image,description:'An actual floral stage, statement lighting and royal seating at Indralok Palace. Discuss your preferred theme and décor when booking.'},
{title:'Guest Seating',sub:'Celebration arrangements',image:venuePhotos.seating.image,description:'See an actual event seating arrangement with red drapery, chandeliers and a welcoming atmosphere. Seating configurations can be discussed with the venue.'}
];
export const gallery=[
venuePhotos.exterior,
venuePhotos.stage,
{title:'Floral welcome pathway',image:'entrance.webp'},
venuePhotos.seating,
];
export const videos=[
{title:'A wedding entrance',image:'wedding-entry.webp',video:'wedding-entry',duration:'0:46',category:'Wedding'},
{title:'Wedding celebration',image:'wedding-stage.webp',video:'wedding-stage',duration:'0:43',category:'Wedding'},
{title:'Indralok Palace entrance',image:'venue-sign.webp',video:'venue-sign',duration:'0:10',category:'Venue'},
{title:'A look around the venue',image:venuePhotos.seating.image,video:'venue-tour',duration:'0:20',category:'Venue'},
{title:'Evening celebrations',image:venuePhotos.exterior.image,video:'venue-evening',duration:'0:23',category:'Venue'}
];
export const eventTypes=['Wedding Ceremony','Reception Party','Birthday Celebration','Engagement Function','Corporate Event','Family Get-Together','Other Occasion'];
export const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
