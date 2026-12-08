const db=require('./_db');
module.exports=async(req,res)=>{try{
 const n=parseInt(req.body?.stars,10),id=String(req.body?.id||'').replace(/[^a-z0-9-]/g,'');
 const details=String(req.body?.details||'').trim().slice(0,500);
 if(!(n>=1&&n<=5)||!id)return res.status(400).json({error:'Bad request'});
 const [s]=await db('?id=eq.'+id);if(!s)return res.status(404).json({error:'Not found'});
 const d=s.data;
 const prompt='Write a short, natural Google review draft in the customer language (Hinglish/Roman Hindi if notes are Hinglish; otherwise simple English) for "'+d.name+'" ('+(d.type||d.theme||'business')+'). Rating selected by customer: '+n+'/5. Customer notes: '+(details||'No specific details supplied.')+'. Rules: 1–3 short sentences. Match the selected rating honestly. Use only details the customer supplied; if none, keep it general and do not invent products, staff, prices, events, service claims, or visit details. Do not pressure the customer to leave a positive review. Return only the draft text.';
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:.65,thinkingConfig:{thinkingBudget:0}}})});
 const body=await r.json();const review=body.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
 review?res.json({review:review.slice(0,700)}):res.status(502).json({error:'Review generation unavailable'});
}catch(e){res.status(500).json({error:'Failed to generate review'})}};