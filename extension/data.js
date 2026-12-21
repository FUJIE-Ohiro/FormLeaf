'use strict';
// Profiles are local. Learned mappings point to stable field identifiers, never answers.
const languages={zh:'中文资料',ja:'日文资料',en:'英文资料'};
const kinds={text:'短文本',paragraph:'多行文本',email:'邮箱',url:'网址',number:'数字'};
const controls=['text','textarea','number','select','email','url','tel','month'];
const limit=2*1024*1024;
const own=(o,k)=>Object.hasOwn(o,k);
function ensure(condition,message='文件格式不正确'){
 if(!condition)throw new Error(message);
}
function shape(o,keys){
 ensure(o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k)));
}
function stringField(s,max){
 ensure(typeof s==='string'&&s.length<=max,'字段类型错误或过长');
 return s;
}
function validValue(kind,value){
 if(kind==='paragraph')return true;
 if(/[\r\n]/.test(value))return false;
 if(kind==='email')return /^[^\s@]+@[^\s@]+$/.test(value);
 if(kind==='number')return /^-?\d+(\.\d+)?$/.test(value);
 if(kind==='url'){
  try{return ['https:','http:'].includes(new URL(value).protocol)}catch{return false}
 }
 return true;
}
function validateProfile(input){
 const keys=fields.map(([k])=>k).filter(k=>!['gradY','gradM'].includes(k));
 shape(input,[...keys,'custom','rules']);
 const profile={};
 for(const key of keys){
  if(!own(input,key))continue;
  const value=stringField(input[key],30000).trim();
  if(!value)continue;
  ensure(key!=='grad'||/^\d{4}-(0[1-9]|1[0-2])$/.test(value),'毕业年月格式错误');
  if(key==='email')ensure(validValue('email',value),'邮箱格式错误');
  profile[key]=value;
 }
 const ids=new Set(),names=new Set();
 if(own(input,'custom')){
  ensure(Array.isArray(input.custom)&&input.custom.length<=100,'自定义字段限 100 个');
  profile.custom=input.custom.map(item=>{
   shape(item,['id','label','value','kind']);
   const {id,label,kind,value}=item;
   ensure(/^extra-[a-z0-9-]{1,60}$/.test(stringField(id,66))&&!ids.has(id),'自定义字段编号重复或无效');
   ids.add(id);
   ensure(own(kinds,stringField(kind,16)),'未知字段类型');
   ensure(stringField(value,30000).trim()&&validValue(kind,value),'请检查自定义答案及所选类型');
   for(const s of stringField(label,500).split('|')){
    const n=norm(clean(s));
    ensure(n&&!names.has(n)&&!blocked.test(s),'题目重复、为空或可能涉及敏感信息');
    names.add(n);
   }
   return {id,label,kind,value};
  });
 }
 if(own(input,'rules')){
  ensure(Array.isArray(input.rules)&&input.rules.length<=500,'每套资料限 500 条网站规则');
  const seen=new Set();
  profile.rules=input.rules.map(rule=>{
   shape(rule,['site','label','type','key']);
   const {site,label,type,key}=rule;
   ensure(/^[a-z0-9.-]+(:[0-9]+)?$/i.test(stringField(site,264))&&new URL('https://'+site).host===site,'网站名称无效');
   ensure(stringField(label,220).trim()&&norm(clean(label))&&!blocked.test(label),'网站题目无效');
   ensure(controls.includes(type)&&(own(titles,stringField(key,66))||ids.has(key)),'网站规则指向未知字段');
   const sig=JSON.stringify([site,type,norm(clean(label))]);
   ensure(!seen.has(sig),'重复的网站规则');
   seen.add(sig);
   return {site,label,type,key};
  });
 }
 return profile;
}
function migrateProfile(profile={}){
 // Version 0.1 stored custom answers as label/value pairs.
 return {...profile,custom:(profile.custom||[]).map((item,i)=>({
   id:'extra-legacy-'+i,kind:'paragraph',...item
 }))};
}
function backup(profiles){
 const data={};
 for(const lang of Object.keys(languages)){
  if(own(profiles,lang))data[lang]=validateProfile(migrateProfile(profiles[lang]));
 }
 ensure(Object.keys(data).length,'请先保存一套资料');
 const text=JSON.stringify({format:'FormLeaf',version:1,profiles:data},null,2);
 ensure(new Blob([text]).size<=limit,'备份超过 2 MB，请减少长文本');
 return text;
}
function parseBackup(text){
 ensure(new Blob([text]).size<=limit,'只接受不超过 2 MB 的备份');
 let data;
 try{data=JSON.parse(text)}catch{throw Error('无法解析 JSON')}
 shape(data,['format','version','profiles']);
 ensure(data.format==='FormLeaf'&&data.version===1,'请选择 FormLeaf v0.2 导出的备份');
 shape(data.profiles,Object.keys(languages));
 ensure(Object.keys(data.profiles).length,'没有可导入的资料');
 return Object.fromEntries(Object.entries(data.profiles).map(([k,v])=>[k,validateProfile(v)]));
}
function sameRule(a,b){
 return a.site===b.site&&a.type===b.type&&norm(clean(a.label))===norm(clean(b.label));
}
function mappingFor(snapshot,d){
 if(!snapshot.site||!d.label||!norm(clean(d.label))||d.part||d.partial)return null;
 const item={site:snapshot.site,label:d.label,type:d.type};
 const similar=snapshot.items.filter(x=>x.type===d.type&&norm(clean(x.label))===norm(clean(d.label)));
 return similar.length===1?item:null;
}
function mergeRules(old,added){
 return [...old.filter(rule=>!added.some(next=>sameRule(rule,next))),...added];
}
