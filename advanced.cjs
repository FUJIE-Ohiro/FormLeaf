const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(__dirname,'FormLeaf-Demo.html')).href);
  const plan=await page.evaluate(()=>{
   const form=document.querySelector('#target');
   form.innerHTML='<table><tr><td>3、您的姓名 *</td><td><input></td></tr></table>'+
    '<label>ZIP / Postal code<input maxlength="7"></label><label>せい<input></label><label>めい<input></label>'+
    '<label>学校名・学部・学科<input></label><label>7、您的单位名称 *<input></label>'+
    '<label>自己PR（全角200字以内）<textarea></textarea></label>'+
    '<label>自己ＰＲ（400文字）<textarea></textarea></label>'+
    '<label>自己紹介<textarea></textarea></label>'+
    '<label>学生時代に最も力を入れたことを教えてください。（200〜400字）<textarea></textarea></label>'+
    '<label>自己PR（100字以内）<textarea></textarea></label>'+
    '<label>自己PR（400文字）<textarea maxlength=200></textarea></label>'+
    '<label>End date year<input></label><label>お名前<input autocomplete="email"></label>'+
    '<label>郵便番号<input name="address"></label><label>School<input role="combobox"></label>';
   const profile={...sample,custom:[
    {id:'extra-short',kind:'paragraph',label:'自己PR 200字',value:'甲'.repeat(160)},
    {id:'extra-long',kind:'paragraph',label:'自己PR 400字',value:'乙'.repeat(320)},
    {id:'extra-gaku',kind:'paragraph',label:'ガクチカ',value:'丙'.repeat(250)}
   ]};
   const snapshot=FormLeafPage.scan(form);
   showPlan(document.querySelector('#panel'),snapshot,profile,()=>{},()=>{});
   const rows=[...document.querySelectorAll('#panel .row')];
   const topics=rows.map(r=>r.querySelector('select').value);
   const checked=rows.map((r,i)=>r.querySelector('input').checked?i:-1).filter(i=>i>=0);
   const outputs=rows.map(r=>r.querySelector('.output').textContent);
   return {topics,checked,short:outputs[6].length,tooLong:outputs[10],zip:outputs[1],
    hira:outputs.slice(2,4),min:limits({label:'200〜400文字'}).min,
    noPR:identify({label:'自己PR'}).key,
    duplicate:propose({type:'select',options:[{text:'修士',value:'1'},{text:'修士',value:'2'}]},'degree',{degree:'修士'}).error};
  });
  assert.deepEqual(plan.topics,['full','zip','hiraFamily','hiraGiven','affiliation','school','extra-short','extra-long','intro','extra-gaku','','extra-short','','','zip','school']);
  assert.deepEqual(plan.checked,[0,1,2,3,4,14]);
  assert.deepEqual(plan.hira,['りん','ちょう']);
  assert.equal(plan.zip,'1000000');
  assert.equal(plan.min,200);
  assert.equal(plan.short,160);
  assert.equal(plan.noPR,'');
  assert.match(plan.tooLong,/字数/);
  assert.match(plan.duplicate,/不唯一/);
  console.log('Multilingual fields, kana, ES topics, variants, lengths, opt-in, ambiguity OK');
  const parts=await page.evaluate(async()=>{
   const form=document.querySelector('#target');
   form.innerHTML='<table><tr><td>郵便番号</td><td><input type=number><input type=number></td></tr>'+
    '<tr><td>お電話番号</td><td><input type=tel><input type=tel><input type=tel></td></tr></table>'+
    '<fieldset><legend>郵便番号</legend><input value="111"><input></fieldset>';
   const scan=()=>FormLeafPage.scan(form);
   const prepare=s=>s.items.filter(d=>identify(d)?.key).map(d=>({index:d.index,value:propose(d,identify(d).key,{...sample,phone:'03-1234-5678'}).value}));
   const a=scan();
   const incomplete=await FormLeafPage.apply(a.session,prepare(a).slice(0,1));
   const b=scan();
   const result=await FormLeafPage.apply(b.session,prepare(b));
   return [incomplete.written,result.written,...Array.from(form.querySelectorAll('input'),e=>e.value)];
  });
  assert.deepEqual(parts,[0,5,'100','0000','03','1234','5678','111','']);
  console.log('Grouped numeric postal code, landline, incomplete and populated groups OK');
  const dynamic=await page.evaluate(async()=>{
   const form=document.querySelector('#target');
   let clicks=0,submits=0;
   form.onsubmit=e=>{e.preventDefault();submits++};
   form.innerHTML=['School','Degree','School','Degree','School'].map((label,i)=>
    '<div data-combobox><label>'+label+'<input role="combobox" aria-controls="list'+i+'" aria-expanded="false"></label>'+
    '<span data-selected-label>'+(i===4?'Existing':'')+'</span><div role="listbox" id="list'+i+'" hidden></div></div>').join('')+
    '<label>邮箱<input type=email></label><label>姓名<input></label><label>手机<input type=tel></label>';
   const boxes=Array.from(form.querySelectorAll('[data-combobox]'));
   boxes.forEach((root,i)=>{
    const el=root.querySelector('input'),list=root.querySelector('[role=listbox]');
    el.oninput=()=>{
     if(!el.value)return;
     setTimeout(()=>{
      list.hidden=false;el.setAttribute('aria-expanded','true');
      const option=document.createElement('div');option.setAttribute('role','option');
      option.textContent=i===3?'Different':el.value;
      option.onclick=()=>{
       clicks++;
       root.querySelector('span').textContent=option.textContent;
       el.value='';el.setAttribute('aria-expanded','false');list.hidden=true;
      };
      list.append(option);
      if(i===2)list.append(option.cloneNode(true));
     },60);
    };
   });
   form.querySelector('[type=email]').oninput=e=>setTimeout(()=>e.target.value='',150);
   form.querySelector('[type=tel]').oninput=e=>setTimeout(()=>e.target.setAttribute('aria-invalid','true'),180);
   const snap=FormLeafPage.scan(form);
   const changes=snap.items.map(d=>({index:d.index,value:sample[identify(d).key]}));
   const result=await FormLeafPage.apply(snap.session,changes);
   return {applied:result.applied,skipped:result.skipped,failed:result.failures.length,clicks,submits,
    selected:boxes.map(el=>el.querySelector('span').textContent),queries:boxes.map(el=>el.querySelector('input').value)};
  });
  assert.deepEqual(dynamic,{applied:[0,1,5],skipped:4,failed:4,clicks:2,submits:0,
   selected:['示例大学','硕士','','','Existing'],queries:['','','','','']});
  assert.deepEqual(errors,[]);
  console.log('Delayed search, confirmed choices, duplicates, misses, existing selection, reset and validation OK');
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
