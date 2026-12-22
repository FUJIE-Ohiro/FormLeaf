// Isolated world. Only a uniquely matching option in an associated listbox may be clicked.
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
  const prev=el.previousElementSibling;
  const labels=Array.from(el.labels||[]);
  const local=labels.find(l=>l.contains(el)||l===prev||l.parentElement===el.parentElement);
  const direct=ref||el.getAttribute('aria-label')||copyText(local)||copyText(prev?.matches('label')?prev:null)||(labels.length===1?copyText(labels[0]):'');
  if(direct)return trim(direct);
  const cell=el.closest('td');
  if(cell){
   const inline=trim(Array.from(el.parentNode.childNodes).filter(n=>n.nodeType===3).map(n=>n.textContent).join(' '));
   if(/^(?:市区町村|都道府県|郵便番号|番地|電話番号)$/.test(inline))return inline;
   const left=cell.previousElementSibling;
   if(left?.matches('th,td')&&!left.querySelector('input,select,textarea')&&copyText(left))return copyText(left);
   if(/確認のためもう一度/.test(inline))return inline;
  }
  const header=el.closest('tr')?.querySelector('th')||el.closest('[role=listitem]')?.querySelector('[role=heading]');
  if(header)return copyText(header);
  if(prev?.matches('span,strong,p,dt,div')&&!prev.querySelector('input,textarea,select'))return copyText(prev);
  return '';
 }
 const canon=s=>trim(s).normalize('NFKC').toLowerCase();
 function comboRoot(el){
  const local=el.closest('[class*="-control"],[data-combobox]')||el.parentElement?.parentElement;
  return local?.querySelectorAll('input:not([type=hidden])').length===1?local:el.parentElement;
 }
 function selectedText(el){
  const root=comboRoot(el);
  const selected=root?.querySelector('[class*="single-value"],[class*="singleValue"],[class*="single_value"],[data-selected-label]');
  return selected?trim(selected.textContent):'';
 }
 function splitGroup(el,label,context){
  if(!['text','number','tel'].includes(el.type))return;
  const scope=el.closest('fieldset,[role=group],tr')||el.parentElement;
  const head=(context||label||copyText(scope.querySelector('label'))).normalize('NFKC').replace(/必須|必填|任意|[＊*:\s]/g,'');
  const kind=/^(郵便番号|邮编|邮政编码|postalcode|zipcode)[12]?$/i.test(head)?'zip':
    /^(お?電話番号|携帯電話番号|手机号码|手机号|联系电话|phonenumber)[123]?$/i.test(head)?'phone':'';
  if(!kind)return;
  const parts=[...scope.querySelectorAll('input')].filter(e=>['text','tel','number'].includes(e.type)&&visible(e));
  if(!parts.includes(el)||parts.length!==(kind==='zip'?2:3))return;
  const sizes=parts.map(e=>e.maxLength>0?e.maxLength:/^\d{2,4}$/.test(e.placeholder)?e.placeholder.length:-1);
  if(kind==='zip'){
   if(!sizes.every((x,i)=>x===-1||x===[3,4][i]))return;
   sizes.splice(0,2,3,4);
  }
  const flex=kind==='phone'&&!['3-4-4','2-4-4','3-3-4','4-2-4'].includes(sizes.join('-'));
  return {parts,props:{part:parts.indexOf(el)+1,groupKey:kind,sizes,flex,label:head.replace(/\d$/,'')+' '+(parts.indexOf(el)+1)+'/'+parts.length}};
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
 function describe(el,rec){
  const type=el.tagName==='SELECT'?'select':el.type;
  if(!['text','tel','url','email','number','month','textarea','select'].includes(type)||el.multiple||!visible(el))return;
  if(type==='select'){
   const cur=el.selectedOptions[0];
   if(cur&&(cur.value!==''||!promptOpt(cur.text)))return;
  }else if(el.value!=='')return;
  const label=labelFor(el),parent=el.closest('fieldset,[role=group],tr');
  const guard=[...el.parentElement.closest('fieldset,section,[role=group]')?.querySelectorAll(':scope > legend,:scope > h2,:scope > h3,:scope > [role=heading]')||[]].map(copyText).join(' ');
  const context=copyText(parent?.querySelector(':scope > legend,:scope > th,:scope > [role=heading]'));
  const combo=el.matches('input[role=combobox],input[aria-autocomplete=list],input[aria-haspopup=listbox]')||
   (el.tagName==='INPUT'&&!!el.closest('[role=combobox]'));
  if(combo&&(selectedText(el)||el.closest('[aria-multiselectable=true]')||comboRoot(el)?.querySelector('[class*="multi-value"],[class*="multiValue"]')))return;
  const login=!!el.form?.querySelector('input[type=password]')&&el.form.querySelectorAll('input:not([type=hidden]):not([type=submit])').length<=4;
  const emailConfirm=/確認のためもう一度/.test(label)&&/メールアドレス/.test(el.closest('tr')?.previousElementSibling?.innerText||'');
  const education=/end date (year|month)/i.test(label)&&(
   /education|学歴|教育经历/i.test(guard+' '+context)||
   !!el.closest('[class^="education-"],[class*=" education-"],[data-section="education"]'));
  const d={type,label,context,combo,login,emailConfirm,education,id:trim(el.id),name:trim(el.name),hint:trim(el.placeholder),max:el.maxLength??-1,
    auto:(el.autocomplete||'').toLowerCase().split(/\s+/).pop(),lang:el.closest('[lang]')?.lang||'',
    guard,pattern:el.getAttribute('pattern')||'',min:el.min||'',upper:el.max||''};
  if(type==='select') d.options=Array.from(el.options).filter(o=>o.value&&!o.disabled&&!o.hidden&&!o.closest('optgroup[disabled]')).map(o=>({value:o.value,text:trim(o.label)}));
  const group=splitGroup(el,label,context);
  if(group){
   Object.assign(d,group.props);
   if(rec)rec.parts=group.parts;
  }
  return d;
 }
 function scan(root=document){
  records=[]; url=location.href;session=crypto.randomUUID();
  for(const el of root.querySelectorAll('input,textarea,select')){
   const rec={el};rec.d=describe(el,rec);
   if(rec.d)records.push(rec);
  }
  return {session,site:location.host,items:records.map(({d,parts},index)=>({
   ...d,index,partial:!!parts?.some(e=>e.value!=='')
  }))};
 }
 const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
 function setValue(el,value){
  const setter=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value')?.set;
  if(!setter)return false;
  setter.call(el,value);
  el.dispatchEvent(new Event('input',{bubbles:true}));
  el.dispatchEvent(new Event('change',{bubbles:true}));
  return true;
 }
 function menu(el){
  const owner=el.parentElement.closest('[role=combobox]')||el;
  for(const source of new Set([el,owner])){
   for(const id of (source.getAttribute('aria-controls')||source.getAttribute('aria-owns')||'').split(/\s+/)){
    const box=id&&document.getElementById(id);
    if(box&&box.matches('[role=listbox]')&&visible(box))return box;
   }
  }
  const local=comboRoot(el)?.querySelectorAll('[role=listbox]');
  if(local?.length===1&&visible(local[0]))return local[0];
 }
 async function choose(el,value,current){
  // Text left in a search field alone is not evidence of a selection.
  el.focus({preventScroll:true});
  if(el.value||!current())return;
  let typed=false,clicked=false,edited=false;
  const changed=e=>{if(e.isTrusted)edited=true};
  el.addEventListener('input',changed);
  try{
   const initial=menu(el);
   if(!initial||!Array.from(initial.querySelectorAll('[role=option]')).some(o=>canon(o.textContent)===canon(value))){
    if(el.readOnly||!setValue(el,value))return;
    typed=true;
   }
   for(let i=0;i<12;i++){
    await sleep(100);
    if(!current()||edited||!visible(el)||selectedText(el)||el.value&&el.value!==value)return;
    const box=menu(el);
    if(!box||box.matches('[aria-busy=true],[aria-multiselectable=true]'))continue;
    const exact=()=>Array.from(box.querySelectorAll('[role=option]')).filter(o=>visible(o)&&canon(o.textContent)===canon(value));
    const options=exact();
    if(options.length!==1)continue;
    const option=options[0];
    if(option.closest('a,button,input,label,[aria-disabled=true]')||option.querySelector('a,input,button,select,textarea'))return;
    await sleep(100);
    if(!current()||edited||!visible(el)||selectedText(el)||menu(el)!==box||box.matches('[aria-busy=true],[aria-multiselectable=true]')||
       exact().length!==1||exact()[0]!==option||el.value&&el.value!==value||
       option.closest('a,button,input,label,[aria-disabled=true]')||option.querySelector('a,input,button,select,textarea'))return;
    clicked=true;
    option.click();
    return {box,option};
   }
  }finally{
   el.removeEventListener('input',changed);
   if(typed&&!clicked&&!edited&&current()&&visible(el)&&el.value===value&&!selectedText(el))setValue(el,'');
  }
 }
 function retained(rec,value,choice){
  const {el,d}=rec;
  if(!visible(el)||el.matches(':invalid,[aria-invalid=true]'))return false;
  if(!d.combo)return el.value===value;
  if(!choice)return false;
  if(canon(selectedText(el))===canon(value))return true;
  const {box,option}=choice;
  return box.isConnected&&box.contains(option)&&option.getAttribute('aria-selected')==='true'&&
   canon(option.textContent)===canon(value)&&canon(el.value)===canon(value)&&el.getAttribute('aria-expanded')==='false';
 }
 async function apply(token,changes){
  const current=()=>token===session&&location.href===url;
  const scope=records;
  const results=new Map(),failures=new Map(),values=new Map(changes.map(c=>[c.index,c.value]));
  const byElement=new Map(scope.map((rec,i)=>[rec.el,i]));
  const reject=(i,why)=>failures.set(i,why);
  const allowed=(rec,value)=>{
   if(!rec||!current()||!value||JSON.stringify(describe(rec.el))!==JSON.stringify(rec.d))return false;
   const {el,d}=rec;
   if(d.type==='select'&&d.options.filter(o=>o.value===value).length!==1)return false;
   const check=el.cloneNode(true);
   check.removeAttribute('name');check.removeAttribute('form');check.value=value;
   return check.value===value&&check.validity.valid&&(d.max<0||value.length<=d.max);
  };
  // Never intentionally fill only part of a split number.
  for(const {index} of changes){
   const parts=scope[index]?.parts;
   if(parts&&!parts.every(el=>allowed(scope[byElement.get(el)],values.get(byElement.get(el)))))reject(index,'分栏未选全、已修改或格式不符');
  }
  for(const {index,value} of changes){
   if(failures.has(index))continue;
   const rec=scope[index];
   try{
    if(!allowed(rec,value)){reject(index,'页面已变化或格式不符');continue}
    if(rec.d.combo){
     const choice=await choose(rec.el,value,current);
     if(!choice){reject(index,'未确认选项，请在网页中手动选择');continue}
     results.set(index,choice);
    }else if(setValue(rec.el,value))results.set(index,null);
    else reject(index,'网站不支持写入');
   }catch{reject(index,'请在网页中检查此项')}
  }
  if(results.size)await sleep(500);
  const applied=[];
  for(const [index,choice] of results){
   const rec=scope[index];
   if(current()&&retained(rec,values.get(index),choice))applied.push(index);
   else reject(index,rec.d.combo?'选项未确认，请手动选择':'网页未保留有效值，请检查');
  }
  if(token===session)records=[];
  return {written:applied.length,skipped:changes.length-applied.length,applied,
   failures:Array.from(failures,([index,reason])=>({index,reason}))};
 }
 return {scan,apply};
})();
void 0;
