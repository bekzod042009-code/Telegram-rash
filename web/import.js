/* ----- Tayyor testni fayldan yuklash: PDF → AI → JSON → shu forma ----- */
/* Server oʻzgarmaydi: fayl formani toʻldiradi, oʻqituvchi tekshirib "Yuklash"ni bosadi. */

/* AI'ga beriladigan koʻrsatma. Tanlangan fan qolipiga moslab tuziladi. */
function buildPrompt(id){
  var t=id&&CFG.tpl[id],lines=[
    "Biriktirilgan fayldagi (PDF yoki rasm) testni JSON koʻrinishiga oʻtkaz.",
    "Natijani test.json fayli qilib ber. Fayl yarata olmasang, javobingda faqat bitta JSON kod bloki boʻlsin, boshqa hech narsa yozma.",
    "",
    "Qoidalar:",
    "- Savol va variant matnlarini aslidagidek koʻchir: qisqartirma, tarjima qilma, savol toʻqima, birorta savolni tashlab ketma.",
    "- Toʻgʻri javobni faqat fayldagi javoblar kalitidan ol. Kalit boʻlmasa yoki aniq boʻlmasa, \"javob\": null yoki boʻsh roʻyxat qoldir. Savolni oʻzing yechma.",
    "- Formulalarni oddiy matnda yoz (masalan: x², √3, π, 1/2). LaTeX ($, \\frac) ishlatma.",
    "- Savolda rasm, chizma, grafik, xarita yoki rasmli jadval boʻlsa, \"rasm\": true qoʻy.",
    "- Kod ishga tushira olsang (masalan, Python), rasmlarni ham faylga qoʻsh: PDF sahifasini rasmga aylantir, shu savolga tegishli rasmni toʻliq kesib ol (bir nechta boʻlsa, bitta rasmga jamla), eni 1200 pikseldan oshmaydigan JPEG qil va shu savolga \"rasm_data\": \"data:image/jpeg;base64,...\" deb yoz. Faylni kod bilan yarat va har bir kesilgan rasmni koʻrib tekshir.",
    "- Kod ishga tushira olmasang, \"rasm_data\" yozma. base64 matnini hech qachon oʻzing toʻqima.",
    "- Bir nechta savolga umumiy matn boʻlsa, uni oʻsha savollarning har birining \"matn\"iga qoʻsh.",
    "- \"variantlar\" ichida A), B) harflarini yozma.",
    "- \"javoblar\"da har bir yozilishni alohida element qil. Qavs, izoh yoki \"yoki\" soʻzini qoʻshma.",
    "",
    "Format namunasi:",
    "{",
    "  \"fan\": \""+(id||"")+"\",",
    "  \"nom\": \"Test nomi\",",
    "  \"savollar\": [",
    "    {\"n\": 1, \"matn\": \"Savol matni\", \"variantlar\": [\"birinchi\", \"ikkinchi\", \"uchinchi\", \"toʻrtinchi\"], \"javob\": \"B\", \"rasm\": false},",
    t?"    {\"n\": 36, \"matn\": \"Umumiy shart. a) ... b) ...\", \"javoblar\": [[\"12\"], [\"0,5\", \"1/2\"]], \"rasm\": false}"
     :"    {\"n\": 2, \"matn\": \"Yozma javobli savol\", \"javoblar\": [[\"Alisher Navoiy\", \"Navoiy\"]], \"rasm\": false}",
    "  ]",
    "}",
    ""];
  if(!t){
    lines.push("Test tuzilishi:",
      "- Variantli savol: \"variantlar\" (2–6 ta) va \"javob\" (A–F harfi).",
      "- Yozma javobli savol: \"variantlar\" yoʻq, \"javoblar\": [[qabul qilinadigan barcha yozilishlar]].",
      "- Savolning a, b bandlari boʻlsa, har bandni alohida savol qil.",
      "- Koʻpi bilan 100 ta savol.");
    return lines.join("\n");
  }
  lines.push("\"fan\" qiymatini namunadagidek qoldir. Har bir \"n\" faqat bir marta kelsin: a) va b) bandlari bitta savol ichida boʻladi.");
  lines.push("Test tuzilishi ("+t.name+", jami "+t.slots.length+" ta savol). \"n\" — savolning shu tuzilishdagi raqami:");
  var i=0,j,s;
  while(i<t.slots.length){
    s=t.slots[i];j=i;
    while(j+1<t.slots.length&&t.slots[j+1].type===s.type&&(s.type!=="m"||t.slots[j+1].sec===s.sec))j++;
    var r=(i===j?s.n:s.n+"–"+t.slots[j].n)+"-savol";
    if(s.type==="y1")lines.push("- "+r+": yopiq, 4 ta variant (A–D): \"variantlar\" va \"javob\".");
    else if(s.type==="y2")lines.push("- "+r+": moslashtirish, 6 ta variant (A–F). Variantlar umumiy boʻlsa, har bir savolda takrorla.");
    else if(s.type==="o")lines.push("- "+r+": ochiq savol, variantsiz. \"javoblar\" ichida har bir band (a, b, ...) uchun alohida roʻyxat, unda shu bandning barcha qabul qilinadigan yozilishlari. Javob nomaʼlum boʻlsa: [[], []].");
    else lines.push("- "+r+": "+(s.sec||"yozma ish")+" (oʻqituvchi baholaydi): faqat \"matn\".");
    i=j+1;
  }
  return lines.join("\n");
}
function copyPrompt(){
  var t=buildPrompt($("tpl").value),b=$("pcopy"),
    done=function(){b.textContent="Nusxalandi ✓";setTimeout(function(){b.textContent="1. AI uchun koʻrsatmani nusxalash"},2000)},
    /* Nusxalash ishlamasa, matn koʻrsatiladi: qoʻlda nusxalash mumkin. */
    manual=function(){var a=$("ptext");a.value=t;a.classList.remove("hide");a.focus();a.select();try{if(document.execCommand("copy"))done()}catch(e){}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done,manual);else manual();
}

/* ----- faylni oʻqish ----- */
function readImport(text){
  var a=text.indexOf("{"),b=text.lastIndexOf("}"),s=text.slice(a,b+1),d;
  if(a<0||b<a)throw new Error("Kod topilmadi. AI bergan JSON kodini toʻliq joylang.");
  try{d=JSON.parse(s)}catch(e){
    try{d=JSON.parse(s.replace(/,\s*([}\]])/g,"$1"))}
    catch(e2){throw new Error("Kod oʻqilmadi: toʻliq nusxalanmagan yoki AI javobi uzilib qolgan. AI'dan JSON'ni qayta, toʻliq berishni soʻrang.")}
  }
  if(d&&Array.isArray(d.savollar))d.savollar=d.savollar.filter(function(q){return q&&typeof q==="object"});
  if(!d||!Array.isArray(d.savollar)||!d.savollar.length)throw new Error("Faylda savollar topilmadi.");
  return d;
}
function str(v,max){return typeof v==="string"||typeof v==="number"?String(v).trim().slice(0,max):""}
/* "Devoni vazir (yoki Xoja buzurg)" → ikkita alohida javob; qavs ichidagi izoh olib tashlanadi.
   Aks holda oʻquvchi butun qatorni yozishi kerak boʻlib qoladi. */
function spread(a){
  var m=a.match(/^(.*[A-Za-zʻʼ’».].*?)\s+\(([^()]+)\)$/);
  if(!m||/[√π^=<>≤≥]/.test(a)||/[0-9]/.test(m[2]))return [a]; /* formula va shartlar tegilmaydi */
  var alt=m[2].trim(),y=alt.match(/^yoki\s+(.+)$/i);
  if(y)return [m[1],y[1]];
  return /^\S{2,8}$/.test(alt)&&/[A-Z].*[A-Z]/.test(alt)?[m[1],alt]:[m[1]];
}
function accList(v,split){
  var out=[];
  [].concat(v==null?[]:v).forEach(function(a){
    a=str(a,200);var l=spread(a);
    if(l[0]!==a&&split)split.hit=true;
    out=out.concat(l);
  });
  return out.filter(valid).slice(0,20);
}
/* "javoblar": [["12"],["5"]] — bandlar; ["Navoiy"] — bitta band. */
function answerParts(q){
  var j=q.javoblar;
  if(j==null)return [];
  if(!Array.isArray(j))return [[j]];
  return j.some(Array.isArray)?j:j.length?[j]:[];
}
function optList(q){
  var v=q.variantlar;
  if(!v||typeof v!=="object")return [];
  if(!Array.isArray(v))v=Object.keys(v).sort().map(function(k){return v[k]});
  v=v.slice(0,6).map(function(x){return str(x,500)});
  var pre=function(j){return new RegExp("^"+L[j]+"\\s*\\)\\s*","i")};
  if(v.every(function(x,j){return pre(j).test(x)}))v=v.map(function(x,j){return x.replace(pre(j),"")});
  return v;
}
function letter(v,k){
  var s=str(v,3).toUpperCase().replace(/[).]$/,""),j=s.length===1?L.indexOf(s):-1;
  return j>-1&&j<k?s:null;
}
function putChoice(i,q,k){
  var o=optList(q);
  for(var j=0;j<6;j++)S.opt[i][j]=j<k?o[j]||"":"";
  S.ans[i]=letter(q.javob,k);
}
/* Fayl ichidagi rasm (base64). Notoʻgʻri boʻlsa null. */
function imgData(q){
  var v=q.rasm_data||q.rasm;
  return typeof v==="string"&&v.length>100?v:null;
}
function dataBlob(v){
  var m=v.match(/^\s*data:(image\/(?:jpeg|png|webp));base64,/i),raw=(m?v.slice(m[0].length):v).replace(/\s+/g,"");
  if(raw.length>8e6)return null;
  try{var bin=atob(raw)}catch(e){return null}
  var a=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)a[i]=bin.charCodeAt(i);
  return new Blob([a],{type:m?m[1]:"image/jpeg"});
}
function putText(i,q,pics){
  var v=imgData(q);
  S.txt[i]=str(q.matn,8000);S.need[i]=q.rasm===true||!!v;
  if(v&&!printed)pics.push({i:i,data:v});
}
/* Rasmlar avval formaga qoʻyiladi (darhol koʻrinadi), keyin birma-bir yuklanadi. */
function placePics(pics){
  return pics.map(function(p){
    var b=dataBlob(p.data),m=b?{busy:true,url:URL.createObjectURL(b)}:null;
    S.img[p.i]=m;
    return {m:m,blob:b,q:qNum(p.i)};
  });
}
/* Yuklanmagan rasm savolida "rasm qoʻshing" eslatmasi qoladi. */
async function sendPics(jobs){
  var draft=S,bad=[],k,j,i;
  var status=function(t){var el=$("imppics");if(el)el.textContent=t};
  for(k=0;k<jobs.length;k++){
    if(draft!==S)return; /* forma almashtirilgan */
    j=jobs[k];status("Rasmlar yuklanmoqda: "+k+" / "+jobs.length+". Tugaguncha kuting.");
    if(!j.m){bad.push(j.q);continue}
    try{await sendImg(j.m,j.blob,null)}catch(e){bad.push(j.q)}
  }
  if(draft!==S)return;
  status("Fayldan "+(jobs.length-bad.length)+" ta rasm yuklandi, toʻgʻri kesilganini tekshiring."+(bad.length?" Yuklanmadi, oʻzingiz qoʻshing: "+bad.join(", ")+".":""));
  if(!bad.length)return;
  for(i=0;i<S.n;i++)if(!isB(i)&&!rowOk(i)&&mk.indexOf(i)<0)mk.push(i);
  mk.sort(function(a,b){return a-b});render();showMiss();
}

/* AI "fan"ga kod oʻrniga nom yozishi mumkin: "Tarix", "tarix", "Ingliz tili". */
function plain(v){return String(v).toLowerCase().replace(/[ʻʼ'‘’`´\s]/g,"")}
function findFan(v){
  var x=plain(v),id;
  if(!x)return "";
  for(id in CFG.tpl)if(plain(id)===x||plain(CFG.tpl[id].name)===x)return id;
  return ["ingliztili","nemistili","fransuztili"].indexOf(x)>-1?"multi":null;
}
/* Faylda "fan" boʻlmasa yoki tanilmasa, roʻyxatda tanlangani olinadi. */
function fanOf(d){
  var id=d.fan===undefined||d.fan===null?null:findFan(str(d.fan,40));
  return id===null?$("tpl").value:id;
}
/* Bitta raqam ikki marta kelsa (a va b alohida yozilgan), ochiq savolda birlashtiriladi. */
function joinBands(a,b){
  var lines=str(a.matn,8000).split("\n");
  str(b.matn,8000).split("\n").forEach(function(l){if(lines.indexOf(l)<0)lines.push(l)});
  return {n:a.n,matn:lines.join("\n"),javoblar:answerParts(a).concat(answerParts(b)),rasm:a.rasm===true||b.rasm===true,rasm_data:imgData(a)||imgData(b)};
}
function byNumber(list,slots,extra){
  var by={};
  list.forEach(function(q){
    var n=parseInt(q.n,10),s=slots[n-1];
    if(!s)extra.push(str(q.n,6)||"?");
    else if(!by[n])by[n]=q;
    else if(s.type==="o"&&!optList(q).length&&!optList(by[n]).length)by[n]=joinBands(by[n],q);
    else extra.push(n);
  });
  return by;
}
/* Qolipga joylansa maʼlumoti yoʻqoladigan savollar: variantli ↔ yozma turi mos emas. */
function misfits(d,id){
  var slots=CFG.tpl[id].slots,by=byNumber(d.savollar,slots,[]),out=[];
  slots.forEach(function(s){
    var q=by[s.n];if(!q)return;
    var o=optList(q).length,w=answerParts(q).some(function(p){return accList(p).length});
    if(s.type==="y1"||s.type==="y2"?o>s.k||!o&&w:o>0)out.push(s.n);
  });
  return out;
}
function applyImport(d){
  var id=fanOf(d),notes=[],extra=[],absent=[],oneBand=[],pics=[],split=[],min=parseInt(d.vaqt,10);
  if(d.fan&&findFan(str(d.fan,40))===null)notes.push("Fayldagi fan tanilmadi: "+str(d.fan,40)+".");
  var wrong=id?misfits(d,id):[];
  if(wrong.length){
    /* Hech bir savol yoʻqolmasligi uchun erkin test. */
    notes.push("Fayl «"+CFG.tpl[id].name+"» qolipiga mos emas ("+wrong.slice(0,10).join(", ")+"-savol turi boshqacha), shuning uchun Erkin test qilib joylandi. Qolip kerak boʻlsa, fanni tanlab, koʻrsatmani qayta nusxalang.");
    if(!(min>=1))min=CFG.tpl[id].min;
    id="";
  }
  fillTpl(id);
  if(id){
    var slots=CFG.tpl[id].slots,by=byNumber(d.savollar,slots,extra);
    ARR.forEach(function(a){S[a]=[]});
    slots.forEach(function(s){
      var q=by[s.n]||{},p=s.type==="o"?answerParts(q):[],count=s.type==="o"?Math.min(6,p.length||s.parts):1;
      if(!by[s.n])absent.push(s.n);
      /* Bandlar ajratilmagan boʻlsa, oʻqituvchiga aytiladi. */
      if(p.length===1&&p[0].length>1)oneBand.push(s.n);
      for(var j=0;j<count;j++){
        var e=entry(s,count>1?L[j].toLowerCase():""),i=S.meta.length;
        ARR.forEach(function(a){S[a].push(e[a])});
        if(!j)putText(i,q,pics);
        if(s.type==="o"){var f={};S.acc[i]=accList(p[j],f);if(f.hit&&split.indexOf(s.n)<0)split.push(s.n)}else if(s.type!=="m")putChoice(i,q,s.k);
      }
    });
  }else{
    var list=d.savollar.slice(0,100),k=0;
    list.forEach(function(q){k=Math.max(k,optList(q).length)});
    k=k?Math.max(2,k):4;
    $("soni").value=list.length;$("var").value=k;sync();
    list.forEach(function(q,i){
      putText(i,q,pics);
      if(!optList(q).length&&q.javoblar!=null){var p=answerParts(q),f={};S.w[i]=true;S.acc[i]=accList(p[0],f);if(f.hit)split.push(i+1);if(p.length>1)notes.push((i+1)+"-savol: faqat a) bandi olindi.")}
      else putChoice(i,q,k);
    });
    if(d.savollar.length>100)notes.push("Faqat birinchi 100 ta savol olindi.");
  }
  if(str(d.nom,120))$("nom").value=str(d.nom,120);
  if(min>=1&&min<=600)$("vaqt").value=min;
  sync();
  var jobs=placePics(pics);
  var noAns=[],noImg=[],other=[],total=0,i,x;
  mk=[];
  for(i=0;i<S.n;i++){
    if(isB(i))continue;total++;
    if(rowOk(i))continue;
    mk.push(i);
    var miss=false;for(x=i;x<i+(isOpen(i)?parts(i):1);x++)if(!ansOk(x))miss=true;
    if(id&&absent.indexOf(qNum(i))>-1)continue; /* alohida qatorda aytiladi */
    if(miss)noAns.push(qNum(i));
    if(!printed&&S.need[i]&&!S.img[i])noImg.push(qNum(i));
    else if(!miss)other.push(qNum(i));
  }
  render();
  var sum=total+" ta savol joylandi"+(id?" ("+CFG.tpl[id].name+")":"")+(jobs.length?"":", toʻliq: "+(total-mk.length))+".";
  var h="<b>"+esc(sum)+"</b>",line=function(t,a){if(a.length)h+="<span>"+esc(t+": "+a.slice(0,15).join(", ")+(a.length>15?" … (jami "+a.length+")":""))+"</span>"};
  notes.forEach(function(n){h+="<span>"+esc(n)+"</span>"});
  line("Javob yetishmaydi",noAns);line("Rasm qoʻshing",noImg);line("Matn yoki variant yetishmaydi",other);
  line("Faylda yoʻq savollar",absent);line("Qolipga sigʻmagan raqamlar",extra);line("Bandlari ajratilmagan, tekshiring",oneBand);line("Qavsli javoblar ajratildi, tekshiring",split);
  if(jobs.length)h+='<span id="imppics"></span>';
  h+="<span>AI xato qilishi mumkin: javoblarni tekshiring, keyin pastdagi Yuklash tugmasini bosing.</span>";
  $("impmsg").className="impmsg";$("impmsg").innerHTML=h;
  if(mk.length)showMiss();
  if(jobs.length)sendPics(jobs);
}
function importText(text){
  var d;
  try{d=readImport(String(text))}catch(e){impError(e.message);return}
  var run=function(ok){if(!ok)return;try{applyImport(d);$("imptext").value=""}catch(e){impError(e.message)}};
  if(!isFilled())return run(true);
  confirmBox("Kiritilgan savollar fayldagilar bilan almashtiriladi. Davom etilsinmi?",run);
}
function impError(t){$("impmsg").className="err";$("impmsg").textContent=t}
function pickImport(){$("impfile").value="";$("impfile").click()}
$("impfile").addEventListener("change",function(){
  var f=this.files[0];if(!f)return;
  if(/\.pdf$/i.test(f.name)){impError("Bu PDF. Uni AI'ga yuboring, bu yerga AI bergan JSON faylni yuklang.");return}
  if(f.size>30*1024*1024){impError("Fayl juda katta (30 MB gacha).");return}
  var r=new FileReader();
  r.onload=function(){importText(r.result)};
  r.onerror=function(){impError("Fayl oʻqilmadi. Kodni nusxalab joylang.")};
  r.readAsText(f);
});
