// Secure Gemini proxy. The API key lives ONLY in the GEMINI_API_KEY environment variable (never in the browser).
const P=['TikTok','Facebook','Instagram','YouTube','YouTube Shorts','Threads','X (Twitter)','Snapchat','Pinterest'];
const res=(s,o)=>({statusCode:s,headers:{'Content-Type':'application/json'},body:JSON.stringify(o)});
const cl=(v,n=1500)=>String(v==null?'':v).slice(0,n);
const SYS=`You are the AI engine of AADILI SOCIAL STUDIO, a social media upload assistant.
Rules: Explanations, settings explanations, guides and checklists-notes are in EASY URDU (Urdu script, simple words; keep app names like Upload, Caption, Hashtags in English). Publishing content (titles, captions, descriptions, hashtags, keywords, thumbnail text, hooks, CTA, alt text) is in ENGLISH unless contentLanguage says otherwise. Be strictly specific to the selected platform; never mix platforms. Do NOT invent trending hashtags, live analytics or statistics; you have no live data, so say recommendations are general guidance. Best upload times are suggestions, not guarantees. Output ONLY valid JSON, no markdown fences. Keep every field concise.`;
exports.handler=async e=>{
 if(e.httpMethod==='GET')return res(200,{status:'ok',provider:'gemini',keyConfigured:!!process.env.GEMINI_API_KEY});
 if(e.httpMethod!=='POST')return res(405,{error:'Use POST'});
 const key=process.env.GEMINI_API_KEY;
 if(!key)return res(503,{error:'not_configured',message:'GEMINI_API_KEY is not set on the server.'});
 let b;try{b=JSON.parse(e.body||'{}')}catch{return res(400,{error:'Invalid JSON'})}
 if(!P.includes(b.platform))return res(400,{error:'Unknown platform'});
 const d=b.details||{};const ctx=`Platform: ${b.platform}\nContent type: ${cl(b.type,80)}\nDetails: ${JSON.stringify(Object.fromEntries(Object.entries(d).map(([k,v])=>[cl(k,40),cl(v,1500)])))}\nContent language: ${cl(b.contentLanguage||'English',40)}\nTime zone: ${cl(b.tz||'Asia/Karachi',60)}`;
 let task;
 if(b.mode==='package')task=`${ctx}\nReturn JSON: {"title":str,"caption":str,"description":str,"hashtags":[str with #],"keywords":[str],"thumbnail_text":str,"hook":str,"cta":str,"alt_text":str ("" if not supported),"best_time":{"day":str,"time":str,"alt_time":str,"reason_ur":str,"note_ur":"state it is a suggestion, no live analytics"},"settings":[{"name":str,"value":str,"explain_ur":str}] (8-12 platform-specific items: format, aspect ratio, resolution, cover, privacy, comments, audience etc.),"guide_ur":[str] (8-12 Urdu steps specific to ${b.platform} and the content type),"checklist":[str] (8-10 short English items),"research_note_ur":"say this is general guidance, not live research"}`;
 else if(b.mode==='field')task=`${ctx}\nCurrent package: ${cl(JSON.stringify(b.current||{}),4000)}\nRegenerate ONLY the field "${cl(b.field,30)}" with a fresh alternative. Return JSON {"value":str} (hashtags/keywords as one space/comma separated string).`;
 else if(b.mode==='tool')task=`${ctx}\nTool: ${cl(b.tool,60)}. Return JSON {"items":[str]} with 5-8 distinct ready-to-use results. For "Upload Guide" items are Urdu step-by-step instructions; for "Content Ideas Generator" items are short video ideas in English with a one-line Urdu note.`;
 else return res(400,{error:'Unknown mode'});
 const models=(process.env.GEMINI_MODEL?[process.env.GEMINI_MODEL]:[]).concat(['gemini-3.5-flash-lite','gemini-3.1-flash-lite']);
 const body=JSON.stringify({systemInstruction:{parts:[{text:SYS}]},contents:[{role:'user',parts:[{text:task}]}],generationConfig:{responseMimeType:'application/json',temperature:.8,maxOutputTokens:4096}});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));
 for(const model of models){
  for(let attempt=0;attempt<2;attempt++){
   let r,j;
   try{r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,{method:'POST',headers:{'content-type':'application/json','x-goog-api-key':key},body});j=await r.json()}
   catch{return res(502,{error:'network',message:'Could not reach Gemini. Please retry.'})}
   if(r.ok){
    const text=((j.candidates&&j.candidates[0]&&j.candidates[0].content&&j.candidates[0].content.parts)||[]).map(p=>p.text||'').join('').replace(/```json|```/g,'').trim();
    if(!text)return res(502,{error:'empty',message:'Gemini returned no text (the request may have been blocked). Rephrase your description and retry.'});
    try{return res(200,JSON.parse(text.slice(text.indexOf('{'),text.lastIndexOf('}')+1)))}
    catch{return res(502,{error:'bad_json',message:'Gemini returned an unreadable answer. Please retry.'})}
   }
   const st=r.status,msg=(j.error&&j.error.message)||'';
   if(st===404)break; // model not available: try the next one
   if(st===503&&attempt===0){await sleep(1200);continue}
   if(st===429)return res(429,{error:'quota',message:'The free Gemini quota is used up right now. If it is the per-minute limit, wait about a minute and tap Retry. If it is the daily limit, try again tomorrow. Billing is not enabled, so nothing is charged.'});
   if(st===403||(st===400&&/api key/i.test(msg)))return res(502,{error:'key',message:'Gemini rejected the API key or project. Check GEMINI_API_KEY in Netlify and that the key is from Google AI Studio.'});
   return res(502,{error:'ai_error',message:msg||'Gemini request failed. Please retry.'});
  }
 }
 return res(502,{error:'model',message:'No Gemini free-tier model was available. Set the GEMINI_MODEL variable in Netlify to a model listed in Google AI Studio.'});
};
