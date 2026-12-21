'use strict';
$('header').prepend(brand());
$('#edit').onclick=()=>chrome.runtime.openOptionsPage();
async function preview(){
 const host=$('#panel');host.replaceChildren(make('p','empty','正在识别…'));
 try{
  const {profiles={},active='zh'}=await chrome.storage.local.get(['profiles','active']);
  const select=make('select');select.setAttribute('aria-label','资料版本');
  for(const [k,t] of Object.entries(languages))select.add(new Option(t,k));
  select.value=active;
  select.onchange=async()=>{await chrome.storage.local.set({active:select.value});preview()};
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  $('#origin').replaceChildren(make('strong','','当前页面'),select);
  if(!Object.values(profiles[active]||{}).some(value=>Array.isArray(value)?value.length:!!value)){
   host.replaceChildren(make('p','empty','这套资料还没有内容。请先打开“资料设置”，只保存你需要的常用信息。'));return;
  }
  if(!tab.url?.startsWith('https://'))throw Error();
  const target={tabId:tab.id};
  await chrome.scripting.executeScript({target,files:['page.js']});
  const [res]=await chrome.scripting.executeScript({target,func:()=>globalThis.FormLeafPage.scan()});
  if(!res.result)throw Error();
  $('#origin strong').textContent=res.result.site;
  showPlan(host,res.result,migrateProfile(profiles[active]),async(token,changes,rules)=>{
   const [response]=await chrome.scripting.executeScript({target:{tabId:tab.id,documentIds:[res.documentId]},func:(t,c)=>globalThis.FormLeafPage.apply(t,c),args:[token,changes]});
   const result=response.result;
   const additions=rules.filter(r=>result.applied.includes(r.index)).map(r=>r.rule);
   if(additions.length){
    try{
     const {profiles:current}=await chrome.storage.local.get('profiles');
     ensure(JSON.stringify(current[active])===JSON.stringify(profiles[active]));
     const next=migrateProfile(current[active]);
     next.rules=mergeRules(next.rules||[],additions);
     current[active]=validateProfile(next);
     backup(current);
     await chrome.storage.local.set({profiles:current});
     result.saved=additions.length;
    }catch{result.warning=' 规则未保存，请检查资料是否已更新或超出限制。'}
   }
   return result;
  },preview);
 }catch{host.replaceChildren(make('p','empty','当前页无法读取。请在普通 HTTPS 表单页面重新打开轻填。'))}
}
preview();
