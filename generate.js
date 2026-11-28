// Secure AI proxy. The API key lives ONLY in the ANTHROPIC_API_KEY environment variable.
const P=['TikTok','Facebook','Instagram','YouTube','YouTube Shorts','Threads','X (Twitter)','Snapchat','Pinterest'];
const res=(s,o)=>({statusCode:s,headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
const cl=(v,n=1500)=>String(v==null?'':v).slice(0,n);
const SYS=`You are the AI engine of AADILI SOCIAL STUDIO, a social media upload assistant.
Rules: Explanations, settings explanations, guides and checklists-notes are in EASY URDU (Urdu script, simple words; keep app names like Upload, Caption, Hashtags in English). Publishing content (titles, captions, descriptions, hashtags, keywords, thumbnail text, hooks, CTA, alt text) is in ENGLISH unless contentLanguage says otherwise. Be strictly specific to the selected platform; never mix platforms. Do NOT invent trending hashtags, live analytics or statistics; you have no live data, so say recommendations are general guidance. Best upload times are suggestions, not guarantees. Output ONLY valid JSON, no markdown fences.`;
exports.handler=async e=>{
 if(e.httpMethod!=='POST')return res(405,{error:'Use POST'});
 const key=process.env.ANTHROPIC_API_KEY;
 if(!key)return res(503,{error:'not_configured',message:'ANTHROPIC_API_KEY is not set on the server.'});
 let b;try{b=JSON.parse(e.body||'{}')}catch{return res(400,{error:'Invalid JSON'})}
 if(!P.includes(b.platform))return res(400,{error:'Unknown platform'});
 const d=b.details||{};const ctx=`Platform: ${b.platform}\nContent type: ${cl(b.type,80)}\nDetails: ${JSON.stringify(Object.fromEntries(Object.entries(d).map(([k,v])=>[cl(k,40),cl(v,1500)])))}\nContent language: ${cl(b.contentLanguage||'English',40)}\nTime zone: ${cl(b.tz||'Asia/Karachi',60)}`;
 let task;
 if(b.mode==='package')task=`${ctx}\nReturn JSON: {"title":str,"caption":str,"description":str,"hashtags":[str with #],"keywords":[str],"thumbnail_text":str,"hook":str,"cta":str,"alt_text":str ("" if not supported),"best_time":{"day":str,"time":str,"alt_time":str,"reason_ur":str,"note_ur":"state it is a suggestion, no live analytics"},"settings":[{"name":str,"value":str,"explain_ur":str}] (8-12 platform-specific items: format, aspect ratio, resolution, cover, privacy, comments, audience etc.),"guide_ur":[str] (8-12 Urdu steps specific to ${b.platform} and the content type),"checklist":[str] (8-10 short English items),"research_note_ur":"say this is general guidance, not live research"}`;
 else if(b.mode==='field')task=`${ctx}\nCurrent package: ${cl(JSON.stringify(b.current||{}),4000)}\nRegenerate ONLY the field "${cl(b.field,30)}" with a fresh alternative. Return JSON {"value":str} (hashtags/keywords as one space/comma separated string).`;
 else if(b.mode==='tool')task=`${ctx}\nTool: ${cl(b.tool,60)}. Return JSON {"items":[str]} with 5-8 distinct ready-to-use results. For "Upload Guide" items are Urdu step-by-step instructions; for "Content Ideas Generator" items are short video ideas in English with a one-line Urdu note.`;
 else return res(400,{error:'Unknown mode'});
 try{
  const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01'},body:JSON.stringify({model:process.env.AI_MODEL||'claude-sonnet-4-6',max_tokens:3500,system:SYS,messages:[{role:'user',content:task}]})});
  const j=await r.json();if(!r.ok)return res(502,{error:'ai_error',message:(j.error&&j.error.message)||'AI request failed'});
  const t=(j.content||[]).map(c=>c.text||'').join('').replace(/```json|```/g,'').trim();
  return res(200,JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1)));
 }catch(x){return res(502,{error:'ai_error',message:'Could not get a valid AI response. Please retry.'})}
};
