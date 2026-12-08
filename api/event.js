const db=require('./_db');
module.exports=async(req,res)=>{try{const {id,kind,msg}=req.body||{};
 if(!/^[a-z0-9-]{2,60}$/.test(id)||!['tap','post','feedback'].includes(kind))return res.status(400).end();
 await db('',{table:'events',method:'POST',body:JSON.stringify({shop:id,kind,msg:String(msg||'').slice(0,500)})});res.status(204).end()
}catch(e){res.status(500).end()}};