"use strict";
const modes=Object.freeze({
 plan:"Propose a simple implementation plan, trade-offs, acceptance criteria and deterministic tests.",
 review:"Review the proposed code or design for maintainability, correctness and test coverage.",
 compare:"Independently propose a solution, trade-offs and tests. Do not assume another model is correct."
});
function buildPrompt(mode,task){
 if(!Object.hasOwn(modes,mode)||typeof task!=="string"||!task.trim()||task.length>10000)throw Error("Choose a workflow and enter 1–10000 characters.");
 return modes[mode]+"\nKeep the answer concise and human-reviewable; do not request secrets, hidden reasoning, or executable automation against third-party systems.\n\nSelected non-sensitive task:\n"+task;
}
function buildReport(task,answers,decision){
 if(typeof task!=="string"||task.length>10000||typeof decision!=="string"||decision.length>8000)throw Error("Review text exceeds limits.");
 const names=["ChatGPT","DeepSeek","Claude","Gemini"];
 if(!Array.isArray(answers)||answers.length!==4||answers.some(v=>typeof v!=="string"||v.length>16000))throw Error("Review text exceeds limits.");
 return "ThinkDock browser desk — manual review\n\nTask:\n"+task+"\n\n"+names.map((name,i)=>name+":\n"+(answers[i]||"Not provided")).join("\n\n")+"\n\nHuman decision:\n"+decision+"\n\nUnverified model responses; review and test independently.\n";
}
if(typeof document!=="undefined"){
 const get=id=>document.getElementById(id),mode=get("mode"),task=get("task"),prompt=get("prompt"),status=get("status"),decision=get("decision");
 const answers=["answer-chatgpt","answer-deepseek","answer-claude","answer-gemini"].map(get);
 const say=text=>status.textContent=text;
 get("prepare").addEventListener("click",()=>{try{prompt.value=buildPrompt(mode.value,task.value);say("Prompt prepared locally. Review it before copying.")}catch(e){say(e.message)}});
 task.addEventListener("input",()=>{prompt.value="";say("Task changed; prepare again.")});
 mode.addEventListener("change",()=>{prompt.value="";say("Workflow changed; prepare again.")});
 get("copy").addEventListener("click",async()=>{
  if(!prompt.value){say("Prepare the prompt first.");return}
  try{await navigator.clipboard.writeText(prompt.value);say("Copied. Paste into the provider tab yourself.")}
  catch{prompt.focus();prompt.select();say("Prompt selected. Use your normal Copy shortcut.")}
 });
 get("download").addEventListener("click",()=>{
  try{const blob=new Blob([buildReport(task.value,answers.map(x=>x.value),decision.value)],{type:"text/plain;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="thinkdock-review.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);say("Review downloaded locally. Check for private data before sharing.")}
  catch(e){say(e.message)}
 });
 get("clear").addEventListener("click",()=>{for(const el of [task,prompt,decision,...answers])el.value="";say("Cleared. Nothing was saved by this page.")});
}
