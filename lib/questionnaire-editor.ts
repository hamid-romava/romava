import type { Question } from "./questionnaires";

const esc = (s: string) => s.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const fa = (n: number) => n.toLocaleString("fa-IR");

function card(q: Question, i: number) {
  const type = q.type ?? (q.options.length ? "multiple" : "text");
  return `<fieldset data-question><legend>سؤال <span data-number>${fa(i+1)}</span></legend>
    <input type="hidden" name="questionKey" value="${i}">
    <label>متن سؤال<input name="label-${i}" value="${esc(q.label)}" maxlength="400" required></label>
    <label>نوع پاسخ<select name="type-${i}" data-type>${[["text","متن آزاد"],["single","انتخاب یک گزینه"],["multiple","انتخاب چند گزینه"]].map(([value,label])=>`<option value="${value}" ${value===type?"selected":""}>${label}</option>`).join("")}</select></label>
    <div data-example ${type==="text"?"":"hidden"}><label>پاسخ نمونه (اختیاری)<input name="placeholder-${i}" value="${esc(q.placeholder ?? "")}" maxlength="400" ${type==="text"?"":"disabled"}></label></div>
    <fieldset data-choices ${type==="text"?"hidden disabled":""}><legend>گزینه‌ها</legend><div data-options>${(q.options.length?q.options:["",""]).map((o,j)=>`<div data-option><input aria-label="گزینهٔ ${fa(j+1)}" required maxlength="120" name="option-${i}" value="${esc(o)}"><button type="button" data-remove-option>حذف گزینه</button></div>`).join("")}</div><button type="button" data-add-option>افزودن گزینه</button></fieldset>
    <button type="button" data-up>↑ بالاتر</button> <button type="button" data-down>↓ پایین‌تر</button>
    <button type="button" data-remove>حذف سؤال</button></fieldset>`;
}

export function questionBuilder(questions: Question[]) {
  const blank: Question = {label:"",options:[]};
  return `<style>
  [data-question-editor]{display:grid;gap:12px}[data-question]{border:1px solid #dedad3;border-radius:16px;padding:14px;min-width:0;margin:0 0 12px}
  [data-question] legend{padding:0 6px;font-weight:700}[data-question] label{display:block}[data-question] select{width:100%;font:inherit;padding:9px}
  [data-choices]{border:0;margin:12px 0;padding:0}[data-option]{display:flex;align-items:center;gap:8px}[data-option] input{min-width:0;flex:1}
  [data-question-editor] button{padding:7px 12px;background:#f2eee8;color:#352f29;border:0;border-radius:9px;white-space:nowrap}
  .survey-responses{max-width:100%;overflow:auto}.survey-responses table{border-collapse:collapse;font:inherit;width:100%}.survey-responses :is(th,td){min-width:10rem;max-width:20rem;padding:10px;border-bottom:1px solid #dedad3;text-align:start;vertical-align:top;overflow-wrap:anywhere}.survey-responses th{background:#f6f3ef}
  </style><div data-question-editor><div data-cards>${(questions.length?questions:[blank]).map(card).join("")}</div><template>${card(blank,0)}</template><button type="button" data-add>افزودن سؤال</button></div><script src="/questionnaire-editor.js" defer></script>`;
}

type Row = { created: Date; answers: {label:string;value:string|string[]}[] };
export function answerTable(rows: Row[], questions: Question[]) {
  if (!rows.length) return "<p>هنوز پاسخی ثبت نشده.</p>";
  const columns = new Map<string,string>();
  function keys(labels:string[]) {
    const seen=new Map<string,number>();
    return labels.map(label=>{
      const n=(seen.get(label) ?? 0)+1;
      seen.set(label,n);
      const key=JSON.stringify([label,n]);
      columns.set(key,n===1?label:label+" ("+fa(n)+")");
      return key;
    });
  }
  keys(questions.map(q=>q.label));
  const values=rows.map(row=>{
    const names=keys(row.answers.map(a=>a.label));
    return new Map(row.answers.map((a,i)=>[names[i],Array.isArray(a.value)?a.value.join("، "):a.value]));
  });
  return `<div class="survey-responses" tabindex="0" role="region" aria-label="جدول پاسخ‌ها"><table><thead><tr><th scope="col">زمان ثبت</th>${[...columns.values()].map(q=>`<th scope="col">${esc(q)}</th>`).join("")}</tr></thead><tbody>${rows.map((r,i)=>`<tr><th scope="row">${esc(r.created.toLocaleString("fa-IR",{timeZone:"Asia/Tehran"}))}</th>${[...columns.keys()].map(k=>`<td>${esc(values[i].get(k) ?? "—")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
