// Kept in the extension's isolated world. No form submission, clicks, or network.
globalThis.FormLeafPage=(()=>{
 let records=[], url='', session='';
 const trim=s=>(s||'').replace(/\s+/g,' ').trim().slice(0,220);
 function copyText(node){
  if(!node)return '';
  const x=node.cloneNode(true);
  x.querySelectorAll('input,textarea,select,option,button,script,style,svg,[aria-hidden=true]').forEach(c=>c.remove());
  return trim(x.textContent);
 }
 function labelFor(el){
  const ref=(el.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>copyText(document.getElementById(id))).filter(Boolean).join(' ');
  const direct=ref||el.getAttribute('aria-label')||Array.from(el.labels||[]).map(copyText).filter(Boolean).join(' ');
  if(direct)return trim(direct);
  const header=el.closest('tr')?.querySelector('th')||el.closest('[role=listitem]')?.querySelector('[role=heading]');
  if(header)return copyText(header);
  const prev=el.previousElementSibling;
  if(prev?.matches('label,span,strong,p,dt,div')&&!prev.querySelector('input,textarea,select'))return copyText(prev);
  return '';
 }
 function visible(el){
  if(!el.isConnected||el.matches(':disabled,[readonly],[aria-readonly=true],[aria-disabled=true]')||el.closest('[hidden],[inert],[aria-hidden=true]'))return false;
  const r=el.getBoundingClientRect();
  if(r.width<4||r.height<4||r.right<=0||r.bottom+scrollY<=0)return false;
  for(let n=el;n;n=n.parentElement){
   const s=getComputedStyle(n);
   if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0||s.contentVisibility==='hidden'||s.clipPath==='inset(100%)')return false;
  }
  return true;
 }
 const promptOpt=s=>/^(?:[-—\s]*|(?:please )?(?:select|choose)(?: an? (?:option|item))?\.{0,3}|请选择.*|選択してください|未選択|選択)$/i.test(s.trim());
 function describe(el){
  const type=el.tagName==='SELECT'?'select':el.type;
  if(!['text','tel','url','email','number','month','textarea','select'].includes(type)||el.multiple||!visible(el))return;
  if(type==='select'){
   const cur=el.selectedOptions[0];
   if(cur&&(cur.value!==''||!promptOpt(cur.text)))return;
  }else if(el.value!=='')return;
  const label=labelFor(el),parent=el.closest('fieldset,[role=group],tr');
  const guard=[...el.parentElement.closest('fieldset,section,[role=group]')?.querySelectorAll(':scope > legend,:scope > h2,:scope > h3,:scope > [role=heading]')||[]].map(copyText).join(' ');
  const context=copyText(parent?.querySelector(':scope > legend,:scope > th,:scope > [role=heading]'));
  const d={type,label,context,id:trim(el.id),name:trim(el.name),hint:trim(el.placeholder),max:el.maxLength||-1,
    auto:(el.autocomplete||'').toLowerCase().split(/\s+/).pop(),lang:el.closest('[lang]')?.lang||'',
    guard,pattern:el.getAttribute('pattern')||'',min:el.min||'',upper:el.max||''};
  if(type==='select') d.options=Array.from(el.options).filter(o=>o.value&&!o.disabled&&!o.hidden&&!o.closest('optgroup[disabled]')).map(o=>({value:o.value,text:trim(o.label)}));
  if(['text','tel'].includes(type)){
   const group=el.closest('fieldset,[role=group],tr')||el.parentElement;
   const parts=Array.from(group.querySelectorAll('input')).filter(e=>['text','tel'].includes(e.type)&&visible(e));
   const sizes=parts.map(e=>e.maxLength), heading=context||label||copyText(group.querySelector('label'));
   const groupKey=/^(?:郵便番号|邮编|邮政编码|postal code|zip code)[\s*：:]*$/i.test(heading)?'zip':/^(?:電話番号|携帯電話番号|手机号码|手机号|联系电话|phone number)[\s*：:]*$/i.test(heading)?'phone':'';
   const format=sizes.join('-');
   if(groupKey&&(groupKey==='zip'?format==='3-4':['3-4-4','2-4-4','3-3-4'].includes(format))&&parts.includes(el)){
    d.part=parts.indexOf(el)+1;d.groupKey=groupKey;d.sizes=sizes;d.label=heading+' '+d.part+'/'+sizes.length;
   }
  }
  return d;
 }
 function scan(root=document){
  records=[]; url=location.href;session=crypto.randomUUID();
  for(const el of root.querySelectorAll('input,textarea,select')){
   const d=describe(el);
   if(d)records.push({el,d});
  }
  return {session,site:location.host,items:records.map(({d,el},index)=>{
   const out={...d,index};
   if(d.part){
    const group=el.closest('fieldset,[role=group],tr')||el.parentElement;
    out.partial=Array.from(group.querySelectorAll('input')).some(e=>['text','tel'].includes(e.type)&&visible(e)&&e.value!=='');
   }
   return out;
  })};
 }
 function apply(token,changes){
  const result={written:0,skipped:0,applied:[]};
  for(const {index,value} of changes){
   const rec=records[index];
   if(!rec||session!==token||location.href!==url||!value||JSON.stringify(describe(rec.el))!==JSON.stringify(rec.d)){result.skipped++;continue}
   const {el,d}=rec;
   if(d.type==='select'&&d.options.filter(o=>o.value===value).length!==1){result.skipped++;continue}
   const check=el.cloneNode(true);
   check.removeAttribute('name');check.removeAttribute('form');check.value=value;
   if(check.value!==value||!check.validity.valid||(d.max>0&&value.length>d.max)){result.skipped++;continue}
   const set=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value')?.set;
   if(!set){result.skipped++;continue}
   set.call(el,value);
   el.dispatchEvent(new Event('input',{bubbles:true}));
   el.dispatchEvent(new Event('change',{bubbles:true}));
   if(el.isConnected&&el.value===value){result.written++;result.applied.push(index)}else result.skipped++;
  }
  records=[];
  return result;
 }
 return {scan,apply};
})();
void 0;
