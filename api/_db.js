const U=process.env.SUPABASE_URL,K=process.env.SUPABASE_SERVICE_KEY;
module.exports=async(path,opt={})=>{const r=await fetch(U+'/rest/v1/'+(opt.table||'shops')+path,{...opt,headers:{apikey:K,Authorization:'Bearer '+K,'Content-Type':'application/json',...opt.headers}});if(!r.ok)throw Error('Database error '+r.status);const t=await r.text();return t?JSON.parse(t):null};
