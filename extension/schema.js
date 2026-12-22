'use strict';
// Only explicit aliases are matched. Never infer readings, translations or dates.
const sections = [
 ['姓名', [
  ['family','姓','姓|苗字|姓氏|family name|last name|surname','林'],
  ['given','名','名|名字（名）|given name|first name|forename','澄'],
  ['full','中文或日文全名','姓名|氏名|お名前|名前|氏名漢字|姓名中文|中文姓名|真实姓名|漢字氏名|氏名全角|氏名全角漢字','林 澄'],
  ['romanFamily','英文姓','姓ローマ字|英文姓|姓英文|family name roman','Lin'],
  ['romanGiven','英文名（不含姓）','名ローマ字|名英文|given name roman','Cheng'],
  ['roman','英文全名','英文姓名|英文全名|英文名|氏名ローマ字|ローマ字氏名|氏名英字|english name|full name|your name|name','Cheng Lin'],
  ['sei','姓 · 片假名','セイ|姓カナ|姓フリガナ|フリガナ姓|カナ姓|姓全角カナ','リン'],
  ['mei','名 · 片假名','メイ|名カナ|名フリガナ|フリガナ名|カナ名|名全角カナ','チョウ'],
  ['kana','全名 · 片假名','フリガナ|氏名カナ|カナ氏名|氏名フリガナ|お名前カナ|カタカナ|氏名全角カナ|フリガナ全角カタカナ','リン チョウ'],
  ['hira','全名 · 平假名','ふりがな|氏名ふりがな|氏名かな|おなまえ|氏名ひらがな','りん ちょう']
 ]],
 ['联系方式', [
  ['email','常用邮箱','邮箱|电子邮箱|电子邮件|邮箱地址|常用邮箱|联系邮箱|电子邮件地址|メール|メールアドレス|連絡先メールアドレス|メールアドレス確認用|メールアドレス再入力|email|email address|confirm email|your email|your email address','lin@example.com'],
  ['phone','联系电话','电话|电话号|联系电话|手机|手机号|手机号码|移动电话|电话号码|電話番号|携帯電話|携帯電話番号|携帯番号|連絡先電話番号|tel|mobile|mobile number|mobile phone|phone|phone number|telephone|telephone number','090-0000-0000'],
  ['zip','邮编','邮编|邮政编码|郵便番号|現住所郵便番号|zip|zip code|postal code|postcode','100-0000'],
  ['region','省份 / 都道府县','省份|省|都道府県|現住所都道府県|state|province|state province','東京都'],
  ['city','城市 / 市区町村','城市|市|市区町村|現住所市区町村|市区郡|city|town city','千代田区'],
  ['line1','街道及门牌号','街道地址|番地|町名番地|町名番地等|address line 1|street address','見本町1-2-3'],
  ['line2','楼名及房间号','建物名|建物名部屋番号|マンション名部屋番号|address line 2|apartment','サンプル 101'],
  ['address','完整地址','详细地址|联系地址|现住址|通讯地址|地址|住址|住所|現住所|ご住所|address|full address|mailing address','東京都千代田区見本町1-2-3 サンプル 101']
 ]],
 ['教育背景与工作', [
  ['school','学校','学校|学校名|院校|院校名称|毕业院校|就读院校|所在学校|学校名称|大学|大学名|大学院名|school|school name|university|university name|school university|institution|college university','示例大学'],
  ['dept','院系 / 研究科','院系|学院|院系名称|研究科|研究科名|学部|学部名|学部研究科|所属研究科|department|faculty','材料学院'],
  ['major','专业 / 专攻','专业|专业名称|所学专业|専攻|専攻名|学科|学科名|学科専攻|major|field of study','材料科学'],
  ['lab','实验室','实验室|研究室|研究室名|所属研究室|ゼミ研究室|lab|laboratory','薄膜研究室'],
  ['degree','学历 / 学位','学历|最高学历|学位|学位名称|最終学歴|学位区分|degree|highest degree','硕士'],
  ['grad','毕业年月','毕业年月|毕业时间|预计毕业时间|卒業年月|卒業予定年月|卒業修了予定年月|修了予定年月|graduation date|expected graduation date','2028-03'],
  ['gradY','毕业年','毕业年份|毕业年|卒業年|卒業予定年|graduation year|year of graduation',''],
  ['gradM','毕业月','毕业月份|卒業月|卒業予定月|graduation month',''],
  ['company','当前公司','公司|公司名|公司名称|勤務先|勤務先名|会社名|貴社名|company|company name|current employer','示例科技'],
  ['job','当前职务','职务|当前职位|役職|職種名|job title|current job title','Research assistant'],
  ['web','个人主页','个人网站|个人主页|ポートフォリオ|portfolio|portfolio url|personal website|website','https://example.com/'],
  ['linkedin','LinkedIn','linkedin|linkedin profile|linkedin url|linkedin profile url','https://www.linkedin.com/in/example']
 ]],
 ['常用段落 · 每次手动勾选', [
  ['research','研究概要','研究内容|研究方向|研究概要|研究課題|research summary|research topic','研究薄膜生长条件对材料性质的影响。'],
  ['intro','自我介绍','自我介绍|自己紹介|自我评价|about me|personal statement','我喜欢把实验记录整理成可复用的分析工具。']
 ]]
];
const fields = sections.flatMap(s=>s[1]);
const titles = Object.fromEntries(fields.map(([k,title])=>[k,title]));
const sample = Object.fromEntries(fields.map(([k,,,v])=>[k,v]));
const derived=[['hiraFamily','姓 · 平假名'],['hiraGiven','名 · 平假名'],['cityStreet','市区町村、街道及楼名'],['academic','院系及专业'],['affiliation','学校、院系及专业']];
Object.assign(titles,Object.fromEntries(derived));
const ac = {'given-name':'given','family-name':'family',name:'full',email:'email',tel:'phone','postal-code':'zip','address-level1':'region','address-level2':'city','address-line1':'line1','address-line2':'line2',organization:'company','organization-title':'job'};
const norm = s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s＊*:：·・()（）【】[\]<>_./／\-、，,]/gu,'');
const aliases = new Map(fields.flatMap(([key,,names])=>names.split('|').map(s=>[norm(s),key])));
function clean(s){
 return String(s||'').normalize('NFKC').trim()
 .replace(/(?:\(|【|\[)?(?:必須|必填项?|必填|任意|选填|required|optional)(?:\)|】|\])?/gi,'')
 .replace(/^[\d.、\s*]+/,'').trim();
}
const more={
 zip:'zip postal code|zip or postal code|郵便番号ハイフンなし',
 phone:'お電話番号|連絡先tel|連絡先電話|携帯tel|联系电话号码',
 city:'市区郡町村|市町村|location city',
 line1:'その他住所1|町名以下|丁目番地',line2:'その他住所2|ビル名|apartment suite etc',
 address:'連絡先住所|現住所全角',hiraFamily:'せい',hiraGiven:'めい',
 academic:'学部学科専攻|学部学科|学部学科名',affiliation:'学校名学部学科等|学校名学部学科|大学名学部学科',
 major:'discipline',school:'在籍学校名|学校院校名称',job:'职称或职务',
 email:'邮箱确认|确认邮箱|email confirmation|メールアドレス確認|確認用メールアドレス|Eメールアドレス|电子邮箱地址',
 gradY:'end date year',gradM:'end date month'
};
for(const [key,str] of Object.entries(more))for(const label of str.split('|'))aliases.set(norm(label),key);
function plain(s){
 return clean(s).replace(/^[\s*]*(?:(?:第|Q\.?)?\s*\d+\s*(?:[.、:)]|题)\s*)?/i,'')
  .replace(/^(?:请您?|麻烦您)?(?:填写|输入|提供|选择)?(?:您的|你的|本人)/,'')
  .replace(/^(?:请输入|请填写|请提供|please enter\s+)/i,'')
  .replace(/\((?:兼作唯一用户名|登录账号|登录名|用于登录|半角英数字|半角数字|半角|全角|ハイフン(?:なし|不要)|不含横线|digits only|必須)\)/gi,'')
  .replace(/(?:[:：]\s*|例\s*[)）:：]?\s*)\d{3}[-\s]?\d{4}\s*$/,'').trim();
}
function limits(d){
 const text=(d.label||'').normalize('NFKC');
 const caps=[d.max,...Array.from(text.matchAll(/(\d+)\s*(?:文字|字|characters?)(?:以内|以下|まで|以内で|以内に|以内です)?/gi),m=>{
  const rest=text.slice(m.index+m[0].length);
  return /^\s*(?:以上|起|を超え)/.test(rest)?0:Number(m[1]);
 })].filter(n=>n>0);
 const min=Number(text.match(/(\d+)\s*[-~〜–至]\s*\d+\s*(?:文字|字|characters?)/i)?.[1]||text.match(/(\d+)\s*(?:文字|字)\s*(?:以上|起)/)?.[1]||0);
 return {max:caps.length?Math.min(...caps):0,min};
}
function essayTopic(label){
 const t=norm(plain(label)
  .replace(/\d+\s*[-~〜–至]\s*(?=\d+)/g,'')
  .replace(/(?:全角|半角)?\s*\d+\s*(?:文字|字|characters?)\s*(?:以内|以下|まで|以上)?/gi,'')
  .replace(/\(\s*\)|【\s*】|\[\s*\]/g,'').trim()
  .replace(/(?:を|について)?(?:ご)?(?:記入|入力|教えて|お書き|お答え|述べて|書いて)(?:して)?ください[。.]?$/,'')
  .replace(/について(?:教えてください)?[。.]?$/,'').replace(/^(?:あなたの|あなたが)/,'').replace(/[。?？]/g,''));
 if(/^(?:自己pr|お問い合わせ内容自己pr|自己アピール|セールスポイント|強み|个人优势|自我推销|personalstrengths?)$/.test(t))return 'pr';
 if(/^(?:ガクチカ|学生時代に(?:最も|一番|特に)?(?:力を入れたこと|注力したこと|頑張ったこと)|学生時代に力を入れた経験)$/.test(t))return 'gaku';
 if(/^(?:研究テーマ名?|研究題目|修士論文のテーマ|研究题目|researchtitle)$/.test(t))return 'theme';
 if(/^(?:研究内容|研究概要|研究方向|研究課題|researchsummary)$/.test(t))return 'research';
 if(/^(?:自己紹介|自我介绍|aboutme)$/.test(t))return 'intro';
 return t;
}
function matchAnswer(d,profile,match){
 if(!d.label||d.part||match.reason==='标注冲突')return;
 const topic=essayTopic(d.label);
 if(!topic)return;
 const long=['pr','gaku','theme','intro','research'].includes(topic);
 if(match.key&&!long)return;
 const {max,min}=limits(d);
 const options=[];
 for(const {label,id,value} of profile.custom||[]){
  const names=label.split('|').filter(s=>essayTopic(s)===topic);
  if(!names.length)continue;
  const caps=names.map(label=>limits({label}).max).filter(Boolean);
  options.push({id,n:value.length,cap:caps.length?Math.min(...caps):0});
 }
 if(!options.length)return;
 if(['research','intro'].includes(topic)&&profile[topic])options.push({id:topic,n:profile[topic].length,cap:0});
 const fit=options.filter(o=>(!max||o.n<=max)&&o.n>=min);
 if(!fit.length){match.key='';match.reason='没有符合字数限制的版本';return}
 // Prefer the requested variant, then a fitting draft closest to the limit.
 const score=o=>max?(o.cap===max?3:(!o.cap||o.cap<=max)?2:1):(!o.cap?2:1);
 fit.sort((a,b)=>score(b)-score(a)||(max?b.n-a.n:a.n-b.n));
 if(fit.length>1&&score(fit[0])===score(fit[1])&&(!max||fit[0].n===fit[1].n)){
  match.key='';match.reason='多个候选，请选择版本';return;
 }
 match.key=fit[0].id;match.reason='已匹配资料';
}
function labelKey(s) {
 const key=aliases.get(norm(plain(s)));
 if(key)return key;
 const topic=essayTopic(s);
 if(['intro','research'].includes(topic))return topic;
}
const blocked=/password|passcode|secret|pin\b|cvv|cvc|credit.?card|card.?number|bank|otp|one.time|verification|captcha|passport|social.?security|national.?id|tax.?id|ssn\b|验证码|确认码|密码|证件|护照|身份[証证]|银行|卡号|口座|暗証|カード番号|マイナンバー|認証|パスワード|緊急|帰省|保護者|家族|紧急|备用|推荐人|监护人|emergency|referee|reference contact|guardian|secondary|billing|shipping|税号|发票|ホテル|入住联系人|cc-(?:name|number|exp|csc)|クレジット/i;
function identify(d){
 if(d.partial||d.login||blocked.test([d.label,d.name,d.id,d.hint,d.auto,d.context,d.guard].join(' ')))return null;
 const label=plain(d.label),native=Object.hasOwn(ac,d.auto)?ac[d.auto]:null;
 let key=labelKey(label);
 if(/^enddate(year|month)$/i.test(norm(label))&&!d.education)return {key:'',reason:'请核对日期用途'};
 const hint=labelKey(d.hint),name=labelKey(d.name)||labelKey(d.id);
 const zipEvidence=hint==='zip'||name==='zip'||/^〒|^郵便番号/.test(plain(d.hint));
 if(zipEvidence&&(!key||key==='address'))key='zip';
 if(!key&&/^(?:確認のためもう一度|再入力|確認用)/.test(label)&&(d.type==='email'||/mail/i.test(d.name)||d.emailConfirm))key='email';
 if(!key&&/^(?:单位名称|所在单位|工作单位)$/.test(norm(label)))return {key:'school',reason:'需核对单位'};
 if(!key&&!label&&/^street$/i.test(d.name)&&/丁目|番地/.test(d.hint))key='cityStreet';
 if(!key&&!label&&/^pref(?:ecture)?\d*$/i.test(d.name))key='region';
 if(!key&&!label&&/^(?:kakunin|confirm)[_-]?mail$/i.test(d.name))key='email';
 if(d.part && ['phone','zip'].includes(d.groupKey)) key=d.groupKey;
 if(!key&&!label)key=hint||native||name||({email:'email',tel:'phone'}[d.type]);
 if(!key&&label&&name&&['zip','phone','email'].includes(name)&&label.length<8&&!/確認|联系|电话|メール/.test(label))return {key:'',reason:'请核对题目'};
 if(!key)return {key:'',reason:'未匹配'};
 if(/^[\x00-\x7F]+$/.test(label||d.lang||'') && ((label&&/[a-z]/i.test(label))||(!label&&/^en/i.test(d.lang)))){
  key=({given:'romanGiven',family:'romanFamily',full:'roman'})[key]||key;
 }
 if(native && native!==key && !({roman:'full',romanFamily:'family',romanGiven:'given',sei:'family',mei:'given',kana:'full',hira:'full'}[key]===native)) return {key:'',reason:'标注冲突'};
 const clearHint=hint===key&&['family','given','sei','mei','email','zip'].includes(key);
 return {key,reason:d.part?'分栏':label||clearHint?'题目匹配':'网页属性'};
}
function propose(d,key,p){
 let v=String(p[key]||'').trim();
 if(key==='hiraFamily'||key==='hiraGiven'){
  const parts=(p.hira||'').trim().split(/\s+/);
  if(parts.length===2)v=parts[key==='hiraFamily'?0:1];
 }
 if(key==='cityStreet'&&p.city&&p.line1)v=p.city+p.line1+(p.line2?' '+p.line2:'');
 if(key==='academic'||key==='affiliation'){
  const parts=key==='academic'?[p.dept,p.major]:[p.school,p.dept,p.major];
  if(parts.every(Boolean))v=parts.join(' ');
 }
 const date=String(p.grad||'').match(/^(\d{4})-(0[1-9]|1[0-2])$/);
 if(key==='gradY'&&date)v=date[1];
 if(key==='gradM'&&date)v=date[2];
 if(!v)return {error:'资料未设置'};
 if(d.part){
  if(d.groupKey!==key)return {error:'请手动填写分栏'};
  const digits=v.normalize('NFKC').replace(/[-\s()]/g,'');
  let sizes=d.sizes;
  if(d.flex){
   const parts=v.normalize('NFKC').trim().split(/[-\s()]+/).map(x=>x.length);
   const layout=parts.length===3?parts:digits.length===11?[3,4,4]:[];
   if(!['3-4-4','2-4-4','3-3-4','4-2-4'].includes(layout.join('-'))||layout.some((n,i)=>sizes[i]>0&&n>sizes[i]))return {error:'请核对电话分段'};
   sizes=layout;
  }
  if(!/^\d+$/.test(digits)||digits.length!==sizes.reduce((a,b)=>a+b,0))return {error:'分段长度不符'};
  const start=sizes.slice(0,d.part-1).reduce((a,b)=>a+b,0);
  v=digits.slice(start,start+sizes[d.part-1]);
 }else if(['zip','phone'].includes(key)&&(/ハイフン(なし|不要)|半角数字|不含横线|digits only/i.test(d.label+' '+d.hint)||d.type==='number'||/\\d|\[0-9\]/.test(d.pattern||'')&&!/[-ー]/.test((d.pattern||'').replaceAll('[0-9]',''))||/^\d{3,}$|[:：]\d{7}$/.test(d.hint||'')||(d.max>0&&v.length>d.max))){
  v=v.normalize('NFKC').replace(/[-\s()]/g,'');
 }
 if(d.type==='month'&&(!date||key!=='grad'))return {error:'需要年月'};
 const kind=p.custom?.find(item=>item.id===key)?.kind;
 if(d.type==='number'&&!validValue('number',v))return {error:'需要数字'};
 if(d.type==='email'&&key!=='email'&&kind!=='email'||d.type==='url'&&!['web','linkedin'].includes(key)&&kind!=='url')return {error:'格式不符'};
 if(d.type==='select'){
  const canonical=x=>{
   let t=x.normalize('NFKC').trim().toLowerCase();
   if(key==='gradY')t=t.replace(/年$/,'');
   if(key==='gradM')t=t.replace(/月$/,'').replace(/^0/,'');
   return t;
  };
  const opts=d.options.filter(o=>canonical(o.text)===canonical(v));
  if(opts.length!==1)return {error:'选项不唯一或不存在'};
  return {value:opts[0].value,display:opts[0].text};
 }
 const {max,min}=limits(d);
 if(max&&v.length>max||v.length<min)return {error:'不符合字数限制（当前 '+v.length+' 字）'};
 if(d.type!=='textarea'&&/[\r\n]/.test(v))return {error:'需要多行文本框'};
 return {value:v,display:v};
}
