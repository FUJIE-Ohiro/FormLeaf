'use strict';
const $=s=>document.querySelector(s);
function make(tag,cls,txt){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(txt!=null)el.textContent=txt;
 return el;
}
function showPlan(host,snapshot,profile,onFill,onRefresh){
 const rows=[], list=make('div','list'), top=make('div','summary'), bottom=make('div','controls');
 const custom=profile.custom||[], values={...profile}, choices=custom.map(({label,value,id:key})=>{
  values[key]=value;
  return [key,label.split('|')[0].trim()];
 });
 const groups=[...sections,['组合字段',derived]];
 if(choices.length)groups.push(['我的资料',choices]);
 const title=make('strong'),status=make('div','status'),refresh=make('button','soft','重新识别'),fill=make('button','primary');
 refresh.onclick=onRefresh;
 top.append(title,status);bottom.append(refresh,fill);
 host.replaceChildren(top,list,bottom);
 function update(){
  const n=rows.filter(r=>r.check.checked).length;
  title.textContent='已选 '+n+' / '+rows.length+' 个空栏';
  status.textContent='只勾选要写入的内容。灰色栏可手动指定资料。';
  fill.disabled=!n;
  fill.textContent=n?'填入 '+n+' 项':'尚未选择';
 }
 for(const d of snapshot.items){
  const match=identify(d);
  if(!match)continue;
  matchAnswer(d,profile,match);
  const mapping=mappingFor(snapshot,d);
  const remembered=mapping&&profile.rules?.find(rule=>sameRule(rule,mapping));
  if(remembered){match.key=remembered.key;match.reason='网站规则'}
  const row=make('div','row'), check=make('input'),body=make('div','body'),line=make('div','line');
  check.type='checkbox';
  const name=d.label||d.hint||d.name||d.id||('空栏 '+(d.index+1));
  const label=make('label','fieldLabel',name),pick=make('select'),output=make('div','output');
  check.id='pick-'+d.index;label.htmlFor=check.id;pick.setAttribute('aria-label','指定资料 · '+name);
  pick.add(new Option('手动选择…',''));
  for(const [section,group] of groups){
   const grp=make('optgroup');grp.label=section;
   for(const [key,text] of group)grp.append(new Option(text,key));
   pick.append(grp);
  }
  pick.value=match.key;
  const detail=make('small','fieldInfo');
  const note=make('label','remember'),remember=make('input');
  remember.type='checkbox';remember.setAttribute('aria-label','记住此网站的对应关系');
  note.append(remember,document.createTextNode('记住此网站的对应关系'));
  const badge=make('small','remembered','网站规则 · 请确认');
  const r={index:d.index,check,remember,mapping,pick};
  rows.push(r);
  function paint(auto){
   const key=pick.value;
   const v=key?propose(d,key,values):{error:match.reason};
   r.value=v.value;
   output.textContent=v.error||v.display;
   output.classList.toggle('dim',!!v.error);
   const text=d.type==='textarea'||key.startsWith('extra')||['intro','research'].includes(key);
   const cap=limits(d).max;
   detail.textContent=d.combo?'搜索选择 · 仅尝试唯一同名选项，请勾选':text&&v.value?
    (v.display.length+' 字'+(cap?' / 上限 '+cap+' 字':'')+' · 请核对正文'):
    d.part?'分栏请整组勾选':match.reason==='需核对单位'?'请确认这里填写学校还是公司':'';
   detail.hidden=!detail.textContent;
   check.disabled=!!v.error;
   check.checked=!v.error&&(!auto||(!d.combo&&!remembered&&!key.startsWith('extra')&&!['intro','research','company','job','degree','address','cityStreet'].includes(key)&&!['网页属性','需核对单位','已匹配资料'].includes(match.reason)&&d.type!=='textarea'));
   remember.checked=false;remember.disabled=!check.checked;
   note.hidden=auto||!mapping||!!v.error||remembered?.key===key;
   badge.hidden=!remembered||remembered.key!==key;
   row.classList.toggle('chosen',check.checked);
   update();
  }
  pick.onchange=()=>paint(false);
  check.onchange=()=>{row.classList.toggle('chosen',check.checked);remember.disabled=!check.checked;if(!check.checked)remember.checked=false;update()};
  line.append(label,pick);body.append(line,output,detail,badge,note);row.append(check,body);list.append(row);
  paint(true);
 }
 if(!rows.length)list.append(make('p','empty','未找到可填写的空栏。已填内容、只读项和受保护的字段会跳过。'));
 update();
 fill.onclick=async()=>{
  const changes=rows.filter(r=>r.check.checked&&r.value).map(({index,value})=>({index,value}));
  fill.disabled=true;refresh.disabled=true;list.inert=true;
  fill.textContent='正在核对…';status.textContent='请保持弹窗打开，等待网页保留填写结果。';
  try{
   const rules=rows.filter(r=>r.check.checked&&r.mapping&&r.remember.checked)
     .map(r=>({index:r.index,rule:{...r.mapping,key:r.pick.value}}));
   const result=await onFill(snapshot.session,changes,rules);
   title.textContent='已写入 '+result.written+' 项'+(result.skipped?' · 跳过 '+result.skipped+' 项':'');
   status.textContent=result.skipped?'以下项目未能确认，请在网页上核对。':'请核对页面中的实际内容，确认后自行提交。';
   if(result.saved)status.textContent+=' 已记住 '+result.saved+' 条规则。';
   if(result.warning)status.textContent+=result.warning;
   list.replaceChildren();list.inert=false;fill.remove();
   for(const failure of result.failures||[]){
    const d=snapshot.items[failure.index];
    list.append(make('div','fillIssue',(d.label||d.hint||d.name||'空栏')+' · '+failure.reason));
   }
  }catch{
   title.textContent='页面已变化';status.textContent='请重新识别并核对页面。';fill.remove();
  }finally{refresh.disabled=false}
 };
}
function brand(){
 const mark=make('div','logo');
 mark.append(make('span','leaf'),make('strong','','轻填'),make('span','word','FormLeaf'));
 return mark;
}
