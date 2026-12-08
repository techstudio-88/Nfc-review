const db=require('./_db');
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 try{
  if(req.method==='GET'){
   const id=String(req.query.id||'').replace(/[^a-z0-9-]/g,'');
   const [s]=await db('?id=eq.'+id);
   if(s?.data?.expiry&&Date.parse(s.data.expiry)+864e5<Date.now())return res.status(403).json({error:'Expired'});
   return s?res.json(s.data):res.status(404).json({error:'Not found'});
  }
  const b=req.body||{};
  if(!process.env.ADMIN_PASSWORD||b.password!==process.env.ADMIN_PASSWORD)return res.status(401).json({error:'Wrong password'});
  if(b.action==='stats'){
   const since=new Date(Date.now()-30*864e5).toISOString();
   return res.json(await db('?select=kind,msg,at&shop=eq.'+String(b.id).replace(/[^a-z0-9-]/g,'')+'&at=gte.'+since+'&order=at.desc&limit=1000',{table:'events'}));
  }
  if(b.action==='list')return res.json(await db('?select=id,data&order=id'));
  const id=String(b.shop?.id||'').toLowerCase(),name=String(b.shop?.name||'').trim(),address=String(b.shop?.address||'').trim();
  if(!/^[a-z0-9-]{2,60}$/.test(id))return res.status(400).json({error:'Page link name must use 2–60 letters, numbers or hyphens.'});
  if(!name||name===address||(/,/.test(name)&&/\d/.test(name)))return res.status(400).json({error:'Enter the real business name, not its address.'});
  if(b.isNew){
   if((await db('?id=eq.'+id)).length)return res.status(409).json({error:'This page link is already used. Choose another name.'});
   const all=await db('?select=id,data&order=id');
   const norm=v=>String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,'').trim();
   const phone=v=>String(v||'').replace(/\D/g,'').replace(/^91(?=\d{10}$)/,'');
   const dup=all.find(x=>x.id!==id&&(
    (norm(x.data?.name)&&norm(x.data?.name)===norm(name))||
    (phone(x.data?.phone)&&phone(x.data?.phone)===phone(b.shop?.phone))||
    (phone(x.data?.whatsapp)&&phone(x.data?.whatsapp)===phone(b.shop?.whatsapp))
   ));
   if(dup)return res.status(409).json({error:'A similar shop may already exist: "'+(dup.data?.name||dup.id)+'" (/'+dup.id+'). Check Saved Shops before creating a duplicate.'});
  }
  await db('',{method:'POST',headers:{Prefer:'resolution=merge-duplicates'},body:JSON.stringify({id,data:b.shop})});
  return res.json({ok:true});
 }catch(e){return res.status(e.status||500).json({error:e.message||'Something went wrong'});}
};