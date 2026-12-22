'use strict';
$('header').prepend(brand());
const demos=[
 ['日本网申','新卒採用 ｜ 基本情報','ja', {school:'見本大学',dept:'工学研究科',major:'材料工学',research:'薄膜の成長条件と物性の関係を研究しています。'},`
<label>姓<input autocomplete="family-name"></label><label>名<input autocomplete="given-name"></label>
<label>セイ<input></label><label>メイ<input></label>
<label class="wide">メールアドレス（必須）<input type="email"></label>
<fieldset class="wide"><legend>携帯電話番号</legend><div class="segments"><input type="tel" maxlength="3">–<input type="tel" maxlength="4">–<input type="tel" maxlength="4"></div></fieldset>
<fieldset><legend>郵便番号</legend><div class="segments"><input maxlength="3">–<input maxlength="4"></div></fieldset>
<label>都道府県<select><option value="">選択してください</option><option value="13">東京都</option><option value="23">愛知県</option></select></label>
<label>大学名<input></label><label>研究科<input></label>
<label>卒業予定年<select><option value="">選択</option><option>2027年</option><option>2028年</option></select></label>
<label>卒業予定月<select><option value="">選択</option><option>3月</option><option>9月</option></select></label>
<label class="wide">研究概要（200字以内）<textarea maxlength="200"></textarea></label>
<label class="wide">志望動機<textarea></textarea></label>`],
 ['中文报名','高校交流会报名','zh',{phone:'138-0000-0000',region:'上海市',city:'上海市'},`
<label>姓名 *<input></label><label>手机号<input maxlength="11"></label>
<label class="wide">电子邮箱<input type="email"></label><label>所在学校<input></label><label>院系<input></label>
<label>所学专业<input></label><label>学历<select><option value="">请选择</option><option value="1">本科</option><option value="2">硕士</option></select></label>
<label>预计毕业时间<input type="month"></label><label>实验室<input></label>
<label class="wide">报名渠道<input value="学校推荐"></label>
<label class="wide">自我介绍<textarea maxlength="120"></textarea></label>
<label class="wide">想向嘉宾提问的内容<textarea></textarea></label>
<label>紧急联系人电话<input type="tel"></label><label>验证码<input></label>`],
 ['英文申请','Internship application','en',{school:'Example University',major:'Materials Science',phone:'+1 202 555 0100',intro:'I build tools to analyze experimental data.'},`
<label>First name<input autocomplete="given-name"></label><label>Last name<input autocomplete="family-name"></label>
<label class="wide">Email address<input type="email"></label><label>Phone number<input type="tel"></label>
<label>University<input></label><label>Field of study<input></label><label>Graduation year<input type="number"></label>
<label class="wide">Portfolio URL<input type="url"></label>
<label class="wide">About me<textarea></textarea></label>
<label class="wide">Why do you want to join us?<textarea></textarea></label>
<label class="wide">Reference contact<input type="email"></label>`]
];
let scene=0;
const memories=demos.map(()=>[]);
const exampleSites=['apply.example','event.example','jobs.example'];
const target=$('#target');target.onsubmit=e=>e.preventDefault();
function render(i){
 scene=i;
 const [,title,lang,,html]=demos[i];
 $('#formName').textContent=title;target.lang=lang;target.innerHTML=html;
 [...$('.tabs').children].forEach((b,j)=>{b.classList.toggle('current',i===j);b.setAttribute('aria-pressed',String(i===j))});
 refresh();
}
function refresh(){
 const snap=FormLeafPage.scan(target);
 snap.site=exampleSites[scene];
 const controls=[...target.querySelectorAll('input,textarea,select')];
 const old=controls.map(c=>c.value);
 const profile={...sample,...demos[scene][3],rules:memories[scene],custom:[{id:'extra-example',label:'个人特长 | 特技 | Special skills',kind:'text',value:'Piano'}]};
 showPlan($('#panel'),snap,profile,async(t,c,rules)=>{
  const result=await FormLeafPage.apply(t,c);
  const applied=rules.filter(r=>result.applied.includes(r.index)).map(r=>r.rule);
  memories[scene]=mergeRules(memories[scene],applied);
  result.saved=applied.length;
  controls.forEach((el,i)=>{if(old[i]!==el.value)el.dataset.filled='yes'});
  return result;
 },refresh);
}
demos.forEach(([name],i)=>{const b=make('button','',name);b.onclick=()=>render(i);$('.tabs').append(b)});
$('#reset').onclick=()=>render(scene);
render(0);
