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
  ['research','研究概要','研究内容|研究方向|研究概要|研究テーマ|研究課題|research summary|research topic','研究薄膜生长条件对材料性质的影响。'],
  ['intro','自我介绍','自我介绍|自己紹介|自己pr|自我评价|about me|personal statement','我喜欢把实验记录整理成可复用的分析工具。']
 ]]
];
const fields = sections.flatMap(s=>s[1]);
const titles = Object.fromEntries(fields.map(([k,title])=>[k,title]));
const sample = Object.fromEntries(fields.map(([k,,,v])=>[k,v]));
const ac = {'given-name':'given','family-name':'family',name:'full',email:'email',tel:'phone','postal-code':'zip','address-level1':'region','address-level2':'city','address-line1':'line1','address-line2':'line2',organization:'company','organization-title':'job'};
const norm = s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s＊*:：·・()（）【】[\]<>_./／\-、，,]/gu,'');
const aliases = new Map(fields.flatMap(([key,,names])=>names.split('|').map(s=>[norm(s),key])));
function clean(s){
 return String(s||'').normalize('NFKC').trim()
 .replace(/(?:\(|【|\[)?(?:必須|必填项?|必填|任意|选填|required|optional)(?:\)|】|\])?/gi,'')
 .replace(/^[\d.、\s*]+/,'').trim();
}
function labelKey(s) {
 const str=clean(s).replace(/[(（](?:半角英数字|半角数字|半角|ハイフンなし|ハイフン不要|不含横线|digits only|\d+\s*字以[内下])\)/gi,'');
 return aliases.get(norm(str));
}
const blocked=/password|passcode|secret|pin\b|cvv|cvc|credit.?card|card.?number|bank|otp|one.time|verification|captcha|passport|social.?security|national.?id|tax.?id|ssn\b|验证码|确认码|密码|证件|护照|身份[証证]|银行|卡号|口座|暗証|カード番号|マイナンバー|認証|パスワード|緊急|帰省|保護者|家族|紧急|备用|推荐人|监护人|emergency|referee|reference contact|guardian|secondary|billing|shipping/i;
function identify(d){
 if(d.partial||blocked.test([d.label,d.name,d.id,d.hint,d.auto,d.context,d.guard].join(' ')))return null;
 const label=clean(d.label), native=ac[d.auto];
 let key=labelKey(label);
 if(d.part && ['phone','zip'].includes(d.groupKey)) key=d.groupKey;
 if(!key && !label) key=labelKey(d.hint)||native||labelKey(d.name)||labelKey(d.id)||({email:'email',tel:'phone'}[d.type]);
 if(!key)return {key:'',reason:'未匹配'};
 if(/^[\x00-\x7F]+$/.test(label||d.lang||'') && ((label&&/[a-z]/i.test(label))||(!label&&/^en/i.test(d.lang)))){
  key=({given:'romanGiven',family:'romanFamily',full:'roman'})[key]||key;
 }
 if(native && native!==key && !({roman:'full',romanFamily:'family',romanGiven:'given',sei:'family',mei:'given',kana:'full',hira:'full'}[key]===native)) return {key:'',reason:'标注冲突'};
 return {key,reason:d.part?'分栏':label?'题目匹配':'网页属性'};
}
function propose(d,key,p){
 let v=String(p[key]||'').trim();
 const date=String(p.grad||'').match(/^(\d{4})-(0[1-9]|1[0-2])$/);
 if(key==='gradY'&&date)v=date[1];
 if(key==='gradM'&&date)v=date[2];
 if(!v)return {error:'资料未设置'};
 if(d.part){
  if(d.groupKey!==key)return {error:'请手动填写分栏'};
  const digits=v.normalize('NFKC').replace(/[-\s()]/g,'');
  const sizes=d.sizes;
  if(!/^\d+$/.test(digits)||digits.length!==sizes.reduce((a,b)=>a+b,0))return {error:'分段长度不符'};
  const start=sizes.slice(0,d.part-1).reduce((a,b)=>a+b,0);
  v=digits.slice(start,start+sizes[d.part-1]);
 }else if(['zip','phone'].includes(key)&&(/ハイフン(なし|不要)|半角数字|不含横线|digits only/i.test(d.label+' '+d.hint)||d.type==='number'||(d.max>0&&v.length>d.max))){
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
 if(d.max>0&&v.length>d.max)return {error:'超过字数限制'};
 if(d.type!=='textarea'&&/[\r\n]/.test(v))return {error:'需要多行文本框'};
 return {value:v,display:v};
}
