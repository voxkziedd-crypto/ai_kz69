const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "my-ai-studio-v1";
const DEFAULT_SYSTEM = "Bạn là trợ lý sáng tác tiếng Việt. Viết tự nhiên, giàu cảm xúc, giữ tính nhất quán của nhân vật và cốt truyện. Hỏi lại khi thiếu thông tin quan trọng.";
let state = loadState();
let activeId = state.activeId || null;
let busy = false;

function loadState(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {chats:[],settings:{model:"glm-5.3-uncensored",system:DEFAULT_SYSTEM,temperature:0.9,max_tokens:2048}}; }
  catch { return {chats:[],settings:{model:"glm-5.3-uncensored",system:DEFAULT_SYSTEM,temperature:0.9,max_tokens:2048}}; }
}
function persist(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function currentChat(){ return state.chats.find(c=>c.id===activeId); }
function newChat(){
  const chat={id:crypto.randomUUID(),title:"Cuộc trò chuyện mới",messages:[],createdAt:Date.now()};
  state.chats.unshift(chat); activeId=chat.id; state.activeId=activeId; persist(); render();
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function render(){
  $("chatList").innerHTML=state.chats.map(c=>`<button class="chat-item ${c.id===activeId?"active":""}" data-id="${c.id}">${escapeHtml(c.title)}</button>`).join("");
  $("chatList").querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeId=b.dataset.id;state.activeId=activeId;persist();render();$("sidebar").classList.remove("open");}));
  const chat=currentChat();
  $("welcome").style.display=chat&&chat.messages.length?"none":"block";
  $("messages").innerHTML=chat?chat.messages.map(m=>messageHtml(m)).join(""):"";
  $("modelLabel").textContent=state.settings.model||"Chưa chọn model";
  $("messages").querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>navigator.clipboard?.writeText(b.dataset.copy)));
  $("conversation").scrollTop=$("conversation").scrollHeight;
}
function messageHtml(m){
  return `<article class="message ${m.role}"><div class="avatar">${m.role==="user"?"Bạn":"✦"}</div><div class="message-body"><div class="message-role">${m.role==="user"?"Bạn":"AI"}</div><div class="message-text">${escapeHtml(m.content).replace(/\n/g,"<br>")}</div></div></article>`;
}
function openSettings(){
  const s=state.settings;
  $("modelInput").value=s.model||"";$("systemInput").value=s.system||DEFAULT_SYSTEM;
  $("temperatureInput").value=s.temperature??0.9;$("tokensInput").value=s.max_tokens??2048;
  $("settingsDialog").showModal();
}
function saveSettings(e){
  e.preventDefault();
  state.settings={model:$("modelInput").value.trim(),system:$("systemInput").value.trim()||DEFAULT_SYSTEM,temperature:Math.min(2,Math.max(0,Number($("temperatureInput").value)||0.9)),max_tokens:Math.min(8192,Math.max(64,Number($("tokensInput").value)||2048))};
  persist();$("settingsDialog").close();render();
}
async function sendMessage(){
  const text=$("prompt").value.trim();
  if(!text||busy)return;
  if(!state.settings.model){openSettings();alert("Hãy nhập Model ID hoặc Preset ID trước.");return;}
  if(!currentChat())newChat();
  const chat=currentChat();
  chat.messages.push({role:"user",content:text});
  if(chat.messages.length===1)chat.title=text.slice(0,42)+(text.length>42?"…":"");
  $("prompt").value="";autoResize();busy=true;$("send").disabled=true;
  chat.messages.push({role:"assistant",content:"Đang suy nghĩ…",pending:true});render();
  try{
    const messages=[{role:"system",content:state.settings.system},...chat.messages.filter(m=>!m.pending).map(({role,content})=>({role,content}))];
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:state.settings.model,messages,temperature:state.settings.temperature,max_tokens:state.settings.max_tokens})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok)throw new Error(data.error?.message||data.error||`API error ${response.status}`);
    const answer=data.choices?.[0]?.message?.content;
    if(typeof answer!=="string")throw new Error("API không trả về nội dung hợp lệ.");
    chat.messages.pop();chat.messages.push({role:"assistant",content:answer});
  }catch(err){
    chat.messages.pop();chat.messages.push({role:"assistant",content:`Lỗi: ${err.message}\n\nKiểm tra API key trên Vercel, model/preset ID và số dư tài khoản.`});
  }finally{busy=false;$("send").disabled=false;persist();render();}
}
function autoResize(){const t=$("prompt");t.style.height="auto";t.style.height=Math.min(t.scrollHeight,180)+"px";}
$("newChat").addEventListener("click",newChat);
$("settingsOpen").addEventListener("click",openSettings);$("settingsTop").addEventListener("click",openSettings);
$("saveSettings").addEventListener("click",saveSettings);
$("send").addEventListener("click",sendMessage);
$("prompt").addEventListener("input",autoResize);
$("prompt").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}});
$("menuToggle").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
document.querySelectorAll(".suggestion").forEach(b=>b.addEventListener("click",()=>{$("prompt").value=b.textContent;autoResize();$("prompt").focus();}));
if(!state.chats.length)newChat();else{activeId=state.activeId||state.chats[0].id;render();}
