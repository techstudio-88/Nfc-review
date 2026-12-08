const db=require('./_db');
const MASK=['id','displayName','formattedAddress','nationalPhoneNumber','primaryTypeDisplayName','regularOpeningHours','websiteUri','googleMapsUri'];
async function insta(site){try{if(!site)return'';if(/instagram\.com/.test(site))return site.replace(/^http:/,'https:');
 const u=new URL(site);if(!/[a-z]\.[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal)$/.test(u.hostname))return'';
 const h=await(await fetch(u,{redirect:'follow',signal:AbortSignal.timeout(4000)})).text();
 const m=h.match(/instagram\.com\/(?!p\/|reel|explore)([A-Za-z0-9_.]{2,30})/);return m?'https://instagram.com/'+m[1]:''}catch{return''}}
async function lookup({url,placeId,query}){let q=query||'',at;const key=process.env.GOOGLE_PLACES_KEY;
 if(url&&!placeId){let u=new URL(url);const ok=h=>/(^|\.)(google\.com|google\.co\.in|goo\.gl|g\.page)$/.test(h);
  for(let i=0;i<4&&ok(u.hostname);i++){const n=(await fetch(u,{redirect:'manual'})).headers.get('location');if(!n)break;u=new URL(n,u)}
  if(!ok(u.hostname))throw Error('Not a Google Maps link');
  placeId=u.searchParams.get('placeid')||u.searchParams.get('query_place_id');
  q=decodeURIComponent((u.pathname.match(/\/place\/([^/]+)/)||[])[1]||u.searchParams.get('q')||'').replace(/\+/g,' ');
  at=u.href.match(/!3d(-?[\d.]+)!4d(-?[\d.]+)/)}
 if(!key){if(!q)throw Error('Add GOOGLE_PLACES_KEY for auto-fill');return{name:q,maps:url}}
 let p;const H={'Content-Type':'application/json','X-Goog-Api-Key':key};
 if(placeId)p=await(await fetch('https://places.googleapis.com/v1/places/'+encodeURIComponent(placeId),{headers:{...H,'X-Goog-FieldMask':MASK.join()}})).json();
 else if(q)p=(await(await fetch('https://places.googleapis.com/v1/places:searchText',{method:'POST',headers:{...H,'X-Goog-FieldMask':MASK.map(m=>'places.'+m).join()},body:JSON.stringify({textQuery:q,...(at&&{locationBias:{circle:{center:{latitude:+at[1],longitude:+at[2]},radius:500}}})})})).json()).places?.[0];
 if(!p?.id)throw Error('Shop not found. Fill details by hand.');
 const ph=p.nationalPhoneNumber||'',d=ph.replace(/\D/g,'').slice(-10);
 return{name:p.displayName?.text,address:p.formattedAddress,phone:ph,whatsapp:/^[6-9]/.test(d)&&d.length===10?'91'+d:'',type:p.primaryTypeDisplayName?.text,hours:p.regularOpeningHours?.weekdayDescriptions?.join(', '),placeId:p.id,maps:url||p.googleMapsUri,instagram:await insta(p.websiteUri),website:/^https:/.test(p.websiteUri)&&!/instagram\.com/.test(p.websiteUri)?p.websiteUri:''}}
module.exports=async(req,res)=>{res.setHeader('Cache-Control','no-store');try{
 if(req.method==='GET'){const id=String(req.query.id||'').replace(/[^a-z0-9-]/g,'');const [s]=await db('?id=eq.'+id);if(s?.data.expiry&&Date.parse(s.data.expiry)+864e5<Date.now())return res.status(403).json({error:'Expired'});return s?res.json(s.data):res.status(404).json({error:'Not found'})}
 const b=req.body||{};if(!process.env.ADMIN_PASSWORD||b.password!==process.env.ADMIN_PASSWORD)return res.status(401).json({error:'Wrong password'});
 if(b.action==='lookup')return res.json(await lookup(b));
 if(b.action==='stats'){const since=new Date(Date.now()-30*864e5).toISOString();return res.json(await db('?select=kind,msg,at&shop=eq.'+String(b.id).replace(/[^a-z0-9-]/g,'')+'&at=gte.'+since+'&order=at.desc&limit=1000',{table:'events'}))}
 if(b.action==='list')return res.json(await db('?select=id,data&order=id'));
 const id=String(b.shop?.id||'');if(!/^[a-z0-9-]{2,60}$/.test(id))return res.status(400).json({error:'Link name: a-z, 0-9 and - only'});
 if(b.isNew&&(await db('?id=eq.'+id)).length)return res.status(409).json({error:'This link name is already used. Change it.'});
 await db('',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id,data:b.shop})});res.json({ok:true})
}catch(e){res.status(500).json({error:e.message})}};
