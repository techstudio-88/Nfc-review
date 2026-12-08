const db=require('./_db');
module.exports=async(req,res)=>{try{const b=req.body||{},shop=String(b.shop||'').replace(/[^a-z0-9-]/g,'');if(!shop)return res.status(400).end();await db('',{table:'events',method:'POST',body:JSON.stringify({shop,kind:String(b.kind||'').slice(0,40),msg:String(b.msg||'').slice(0,500)})});res.status(204).end()}catch(e){res.status(500).end()}};
