const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({viewport:{width:1280,height:930}});p.on('pageerror',e=>console.error(e));p.on('console',m=>{if(m.type()==='error')console.error(m.text())});
 await p.goto(pathToFileURL(path.join(__dirname,'FormLeaf-Demo.html')).href);
 await p.screenshot({path:'demo-check.png',fullPage:true});
 for(let i=0;i<3;i++){
  await p.locator('nav button').nth(i).click();
  console.log(await p.locator('.summary').innerText());
  console.log(await p.locator('.row').evaluateAll(rs=>rs.map(r=>[r.querySelector('label').innerText,r.querySelector('.output').innerText,r.querySelector('input').checked])));
  await p.locator('.primary').click({timeout:2000});
  await p.locator('#panel .primary').waitFor({state:'detached'});
  const vals=await p.locator('#target input,#target textarea,#target select').evaluateAll(els=>els.map(e=>e.value));
  console.log(vals,await p.locator('.summary strong').innerText());
  const expected=[
  ['林','澄','リン','チョウ','lin@example.com','090','0000','0000','100','0000','13','見本大学','工学研究科','2028年','3月','',''],
  ['林 澄','13800000000','lin@example.com','示例大学','材料学院','材料科学','','2028-03','薄膜研究室','学校推荐','','','',''],
  ['Cheng','Lin','lin@example.com','+1 202 555 0100','Example University','Materials Science','2028','https://example.com/','','','']];
  assert.deepEqual(vals,expected[i]);
 }
 const checks=await p.evaluate(async()=>{
  const form=document.querySelector('#target');
  form.innerHTML='<label>邮箱<input type=email></label><label>姓名<input></label><label>电话<input type=tel pattern="[0-9]{4}"></label><label>大学名<input></label><label>专业<input></label><label>公司名<input></label><label>手机<input readonly></label><label hidden>姓名<input></label><input type=password><label>邮箱<input value="already"></label><input type=file><label>姓名<input type=hidden></label><label>密码<input></label><label>验证码<input></label><fieldset><legend>緊急連絡先</legend><label>電話番号<input></label></fieldset><fieldset><legend>郵便番号</legend><input maxlength=3 value="200"><input maxlength=4></fieldset>';
  const snap=FormLeafPage.scan(form),els=form.querySelectorAll('input');
  const changes=snap.items.filter(d=>identify(d)?.key).map(d=>({index:d.index,value:sample[identify(d).key]}));
  els[0].value='before@example.com';els[1].disabled=true;
  els[3].parentElement.firstChild.nodeValue='志望動機';
  els[4].replaceWith(els[4].cloneNode());
  let submitted=0;form.onsubmit=()=>{submitted++;return false};
  const result=await FormLeafPage.apply(snap.session,changes);
  return [changes.length,{written:result.written,skipped:result.skipped},els[0].value,els[1].value,els[2].value,els[5].value,submitted];
 });
 assert.deepEqual(checks,[6,{written:1,skipped:5},'before@example.com','','','示例科技',0]);
 console.log('Sensitive labels, partial groups, hidden, populated, invalid, disabled, relabeled, replaced controls and no submit OK');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
