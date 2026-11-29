const toggle=document.getElementById('grid-toggle');
toggle.addEventListener('click',()=>{const on=toggle.getAttribute('aria-pressed')!=='true';toggle.setAttribute('aria-pressed',String(on));toggle.innerHTML='<span class="toggle-dot"></span>شبکهٔ ساخت '+(on?'روشن':'خاموش')+' <span>↗</span>';document.querySelector('.drawing').classList.toggle('grid-off',!on)});
let timer;function toast(message){const t=document.getElementById('toast');t.textContent=message;t.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('show'),2400)}
document.querySelectorAll('[data-color]').forEach(button=>button.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(button.dataset.color);toast('رنگ '+button.dataset.color+' کپی شد')}catch{toast('کد رنگ: '+button.dataset.color)}}));
document.getElementById('print-book').addEventListener('click',()=>window.print());
const directions={
 focus:{label:'01 / FOCUS & APERTURE',title:'فضا را برای دیدن باز کن.',description:'یک حلقهٔ باز، یک نقطهٔ تمرکز. گشودگیِ جهت‌دار، نور و حرکت رو به جلو را یادآوری می‌کند؛ نقطه، توجه را روی یک هدف نگه می‌دارد. فرم، به نشانهٔ مستقیم دوربین وابسته نیست.',tradeoff:'مزیت: ساده، یکپارچه و قابل استفاده در اندازهٔ کوچک. ملاحظه: این مسیر باید در مقایسه با نشانه‌های مشابه و در کاربرد واقعی ارزیابی شود.',alt:'نشانهٔ تمرکز و گشودگی'},
 iteration:{label:'02 / ITERATION & PROGRESS',title:'هر دور، یک قدم بهتر.',description:'چهار قطعه با شعاع و ضخامت یکسان، یک چرخهٔ باز می‌سازند. کشف، خلق، سنجش و بهبود؛ ریتم تکرار، بخشی از شخصیت نشانه می‌شود.',tradeoff:'مزیت: پیوند مستقیم با روش کار روماوا. ملاحظه: در اندازهٔ کوچک جزئیات بیشتری دارد و می‌تواند به یک نماد عمومی چرخه نزدیک شود.',alt:'نشانهٔ تکرار و بهبود'},
 overlap:{label:'03 / REFINED OVERLAP',title:'از همان ایده، ادامه بده.',description:'دو دایرهٔ ورژن قبلی با نسبت شعاع ۱٫۶۱۸ حفظ شده‌اند. هم‌پوشانیِ نور و میدان حضور، داستان آشنای برند را ادامه می‌دهد.',tradeoff:'مزیت: پیوستگی با هویت موجود. ملاحظه: روش کشف و آزمایش را کمتر بیان می‌کند؛ نسخهٔ تک‌رنگ، تقاطع رنگی ندارد.',alt:'نشانهٔ هم‌پوشانی ورژن قبلی'}
};
let selectedDirection='focus',selectedMode='color';
function renderDirection(){
 const data=directions[selectedDirection],path='/team-brandbook/assets/romava-'+selectedDirection+'-'+selectedMode+'.svg';
 const symbol=document.getElementById('lab-symbol');symbol.src=path;symbol.alt=data.alt;
 document.getElementById('direction-label').textContent=data.label;
 document.getElementById('direction-title').textContent=data.title;
 document.getElementById('direction-description').textContent=data.description;
 document.getElementById('direction-tradeoff').textContent=data.tradeoff;
 document.getElementById('direction-download').href=path;
 document.querySelector('.lab-stage').dataset.mode=selectedMode;
 document.querySelectorAll('[data-context-symbol]').forEach(img=>{img.src='/team-brandbook/assets/romava-'+selectedDirection+'-color.svg';img.alt=data.alt});
 document.querySelectorAll('[data-direction]').forEach(b=>{const active=b.dataset.direction===selectedDirection;b.setAttribute('aria-pressed',String(active));b.classList.toggle('active',active)});
 document.querySelectorAll('[data-mode]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.mode===selectedMode))});
}
document.querySelectorAll('[data-direction]').forEach(button=>button.addEventListener('click',()=>{selectedDirection=button.dataset.direction;renderDirection()}));
document.querySelectorAll('button[data-mode]').forEach(button=>button.addEventListener('click',()=>{selectedMode=button.dataset.mode;renderDirection()}));
