const db=require('./_db');
module.exports=async(req,res)=>{try{
 const n=parseInt(req.body?.stars,10),id=String(req.body?.id||'').replace(/[^a-z0-9-]/g,'');
 if(!(n>=1&&n<=5)||!id)return res.status(400).json({error:'Bad request'});
 const [s]=await db('?id=eq.'+id);if(!s)return res.status(404).json({error:'Not found'});
 const d=s.data,open=['seedha point se','"yaar" jaisi casual tone se','apni visit se','product ya service se'][Math.random()*4|0];
 const prompt=`Write a Google review draft in Hinglish (Roman script) for "${d.name}" (${d.type||d.theme}). Offerings: ${d.products||'general'}. Rating ${n}/5, tone must honestly match it. 1-3 short casual sentences, like a normal person typing on phone. Start ${open}. No emojis, hashtags, quotes, invented names, prices or claims. Return only the review.`;
 const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':process.env.GEMINI_API_KEY},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:1.1,thinkingConfig:{thinkingBudget:0}}})});
 const review=(await r.json()).candidates?.[0]?.content?.parts?.[0]?.text?.trim();
 review?res.json({review}):res.status(502).json({error:'No review'})
}catch(e){res.status(500).json({error:'Failed'})}};
