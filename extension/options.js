'use strict';
$('header').prepend(brand());
const lang=$('#language'),message=$('#message'),feedback=$('#feedback');
const editor=$('#editor'),saveButton=$('#save');
let key='zh',dirty=false,original,storedRules=[],incoming=null;
// Chrome may reorder object keys in storage. Array order is meaningful.
function snapshot(profile){
 return JSON.stringify(profile,(_,value)=>{
  if(!value||typeof value!=='object'||Array.isArray(value))return value;
  return Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]]));
 });
}
function status(text,state=''){
 message.dataset.state=state;
 message.textContent=text;
}
function changed(){dirty=true;status('还未保存')}
function showInvalid(input,text){
 status('未保存 · '+text,'error');
 input.setAttribute('aria-invalid','true');
 input.scrollIntoView({block:'center'});
 input.focus({preventScroll:true});
}
function checkFields(){
 const names=new Set();
 for(const input of editor.querySelectorAll('[aria-invalid]'))input.removeAttribute('aria-invalid');
 const bad=editor.querySelector(':invalid');
 if(bad){
  const row=bad.closest('.rule');
  const title=row?'自定义字段 '+([...document.querySelectorAll('.rule')].indexOf(row)+1)+' 的':'';
  const detail=bad.name==='email'?'请检查常用邮箱格式':bad.name==='grad'?'请补全毕业年月':
   title+(bad.tagName==='TEXTAREA'?'候选答案不能为空':'名称不能为空');
  showInvalid(bad,detail);
  return false;
 }
 for(const [index,row] of [...editor.querySelectorAll('.rule')].entries()){
  const label=row.querySelector('input'),answer=row.querySelector('textarea');
  const prefix='自定义字段 '+(index+1)+' · ';
  for(const alias of label.value.split('|')){
   const token=norm(clean(alias));
   const error=!token?'请补全字段名或别名':names.has(token)?'名称或别名重复':blocked.test(alias)?'请移除敏感题目':'';
   if(error){showInvalid(label,prefix+error);return false}
   names.add(token);
  }
  const kind=row.querySelector('select').value;
  if(!answer.value.trim()||!validValue(kind,answer.value.trim())){
   showInvalid(answer,prefix+'请检查'+kinds[kind]+'的内容和格式');
   return false;
  }
 }
 return true;
}
async function openEditor(){
 await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
 const {active='zh'}=await chrome.storage.local.get('active');
 lang.value=key=active;
 await draw();
}
function ruleEditor(list,rule={}){
 const item=make('div','rule');item.dataset.id=rule.id||'extra-'+crypto.randomUUID();
 const l=make('label','','字段名及其他写法'),q=make('input');
 q.placeholder='例　个人特长 | 特技 | Special skills';q.value=rule.label||'';q.required=true;
 const kind=make('select'),type=make('label','','资料类型');
 for(const [k,t] of Object.entries(kinds))kind.add(new Option(t,k));
 kind.value=rule.kind||'text';type.append(kind);
 const v=make('label','','候选答案'),a=make('textarea');
 a.placeholder='填写你希望复用的内容';a.value=rule.value||'';a.rows=2;a.required=true;
 const del=make('button','soft','移除字段');del.type='button';
 del.onclick=()=>{
  storedRules=storedRules.filter(x=>x.key!==item.dataset.id);
  item.remove();renderMappings();changed();
 };
 l.append(q);v.append(a);item.append(l,type,v,del);list.append(item);
 return q;
}
function renderMappings(){
 const list=$('#sites .mappings');
 const names=Object.fromEntries([...document.querySelectorAll('.rule')].map(el=>[el.dataset.id,el.querySelector('input').value.split('|')[0]]));
 list.replaceChildren();
 if(!storedRules.length)list.append(make('p','dim','暂无规则。填写时手动指定资料，再勾选“记住”即可。'));
 for(const rule of storedRules){
  const row=make('div','mapping');
  const del=make('button','soft','移除');del.type='button';
  del.onclick=()=>{storedRules=storedRules.filter(x=>x!==rule);renderMappings();changed()};
  row.append(make('span','',rule.site+' · '+rule.label+' → '+(titles[rule.key]||names[rule.key])),del);
  list.append(row);
 }
}
async function draw(){
 const {profiles={}}=await chrome.storage.local.get('profiles');
 original=snapshot(profiles[key]);
 const data=migrateProfile(profiles[key]);
 storedRules=data.rules||[];
 $('#fields').replaceChildren();
 for(const [title,group] of sections){
  const box=make('section','box'),grid=make('div','grid');box.append(make('h2','',title),grid);
  for(const [k,name,,example] of group){
   if(['gradY','gradM'].includes(k))continue;
   const para=['research','intro'].includes(k);
   const wrap=make('label',para?'wide':'',name);
   const el=make(para?'textarea':'input');el.name=k;el.value=data[k]||'';
   el.placeholder='例　'+example;
   if(k==='grad')el.type='month';
   if(k==='email')el.type='email';
   if(para)el.rows=4;
   wrap.append(el);grid.append(wrap);
  }
  $('#fields').append(box);
 }
 const extra=make('section','box'),list=make('div','rules'),add=make('button','soft','＋ 添加自定义资料');
 extra.id='custom';add.type='button';
 add.onclick=()=>{ruleEditor(list).focus();changed()};
 extra.append(make('h2','','自定义字段'),make('p','','用 | 分隔同一题目的不同写法。题目完整匹配时提示答案，需手动勾选。网站规则优先于内置字段，内置字段优先于别名。'),list,add);
 for(const rule of data.custom)ruleEditor(list,rule);
 const sites=make('section','box');sites.id='sites';
 sites.append(make('h2','','网站规则'),make('p','','仅匹配当前语言下的同一域名、题目和控件类型。移除后请保存。'),make('div','mappings'));
 $('#fields').append(extra,sites);
 renderMappings();dirty=false;status('');
}
$('#fields').oninput=e=>{e.target.removeAttribute('aria-invalid');changed();renderMappings()};
lang.onchange=async()=>{
 if(dirty&&!confirm('切换会丢弃未保存的更改，继续吗？')){lang.value=key;return}
 key=lang.value;await draw();
};
editor.noValidate=true;
editor.onsubmit=async e=>{
 e.preventDefault();
 if(saveButton.disabled||!checkFields())return;
 const data=Object.fromEntries(new FormData(e.target));
 data.custom=Array.from(document.querySelectorAll('.rule')).map(row=>({
  id:row.dataset.id,label:row.querySelector('input').value.trim(),
  kind:row.querySelector('select').value,value:row.querySelector('textarea').value.trim()
 }));
 data.rules=storedRules;
 saveButton.disabled=true;lang.disabled=true;
 $('#fields').inert=true;$('#backup').inert=true;
 status('正在保存…');
 try{
  const {profiles={}}=await chrome.storage.local.get('profiles');
  ensure(snapshot(profiles[key])===original,'资料或规则已变化，请先复制未保存的修改，再重新打开设置页');
  profiles[key]=validateProfile(data);
  backup(profiles);
  await chrome.storage.local.set({profiles,active:key});
  const saved=await chrome.storage.local.get('profiles');
  ensure(snapshot(saved.profiles?.[key])===snapshot(profiles[key]),'未能核对写入结果，请保留当前输入');
  original=snapshot(saved.profiles[key]);dirty=false;
  status('已保存并选用 · '+languages[key]+' · '+new Date().toLocaleTimeString('zh-CN',{hour12:false}),'saved');
 }catch(error){status('未保存 · '+error.message,'error')}
 finally{
  saveButton.disabled=false;lang.disabled=false;
  $('#fields').inert=false;$('#backup').inert=false;
 }
};
function cancelImport(){
 incoming=null;$('#preview').hidden=true;$('#file').value='';$('#versions').replaceChildren();feedback.textContent='';
}
$('#export').onclick=async()=>{
 try{
  ensure(!dirty,'请先保存修改');
  const {profiles={}}=await chrome.storage.local.get('profiles');
  const a=make('a');a.download='FormLeaf-backup-'+new Date().toISOString().slice(0,10)+'.json';
  a.href=URL.createObjectURL(new Blob([backup(profiles)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  feedback.textContent='已请求下载明文备份，请妥善保管。';
 }catch(error){feedback.textContent=error.message}
};
$('#import').onclick=()=>{
 cancelImport();
 if(dirty){feedback.textContent='请先保存修改';return}
 $('#file').click();
};
$('#cancel').onclick=cancelImport;
$('#file').onchange=async()=>{
 const file=$('#file').files[0];cancelImport();
 if(!file)return;
 try{
  ensure(file.size<=limit,'备份不能超过 2 MB');
  const profiles=parseBackup(await file.text());
  const {profiles:prior={}}=await chrome.storage.local.get('profiles');
  incoming={profiles,prior};
  for(const [k,p] of Object.entries(profiles)){
   const row=make('label','version'),input=make('input');input.type='checkbox';input.value=k;
   row.append(input,document.createTextNode(languages[k]+(prior[k]?' · 替换':' · 新增')+' · '+Object.keys(p).filter(x=>own(titles,x)).length+' 项基础资料 · '+(p.custom||[]).length+' 个自定义字段 · '+(p.rules||[]).length+' 条规则'));
   $('#versions').append(row);
  }
  $('#preview').hidden=false;
 }catch(error){feedback.textContent='未导入。'+error.message}
};
$('#restore').onclick=async()=>{
 try{
  ensure(!dirty,'请先保存修改并重新选择备份');
  const selected=[...document.querySelectorAll('#versions input:checked')].map(x=>x.value);
  ensure(incoming&&selected.length,'请勾选要导入的版本');
  const {profiles={}}=await chrome.storage.local.get('profiles');
  for(const k of selected){
   ensure(snapshot(profiles[k])===snapshot(incoming.prior[k]),'原资料有更新，请重新选择备份');
   profiles[k]=incoming.profiles[k];
  }
  backup(profiles);
  await chrome.storage.local.set({profiles,active:selected[0]});
  key=lang.value=selected[0];cancelImport();await draw();feedback.textContent='已导入 '+selected.length+' 套资料，已自动保存';
  status('已导入并保存 · '+languages[key],'saved');
 }catch(error){feedback.textContent='未导入。'+error.message}
};
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}});
saveButton.disabled=true;
openEditor().then(()=>{saveButton.disabled=false}).catch(()=>{
 status(location.protocol==='file:'?'请从 Chrome 中点击轻填图标 → 资料设置，直接打开 HTML 无法保存。':'无法打开本地存储，请从扩展菜单重新打开设置页。','error');
 $('#backup').inert=true;
});
