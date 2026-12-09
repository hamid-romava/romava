(() => {
  const title = document.querySelector('#title');
  const progress = document.querySelector('progress');
  const count = document.querySelector('#progress');
  const notice = document.querySelector('#notice');
  const form = document.querySelector('form');
  const questions = document.querySelector('#questions');
  const retry = document.querySelector('#retry');
  const submit = document.querySelector('#next');
  const back = document.querySelector('#back');
  let step = 0;
  const token = location.pathname.split('/').filter(Boolean).pop();
  const url = '/api/questionnaires/' + encodeURIComponent(token);
  const number = new Intl.NumberFormat('fa-IR');
  let survey;
  let fields = [];
  let requestId;
  let pending;
  let busy = false;

  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function answer(field) {
    if (field.type === 'text') return field.inputs[0].value.trim();
    return field.inputs.filter(input => input.checked).map(input => input.value);
  }

  function showStep(index, focus = true) {
    step = index;
    fields.forEach((field, position) => { field.row.hidden = position !== index; });
    const label = 'سؤال ' + number.format(index + 1) + ' از ' + number.format(fields.length);
    progress.value = index + 1;
    count.textContent = label;
    back.hidden = index === 0;
    submit.textContent = index === fields.length - 1 ? 'ثبت پاسخ‌ها' : 'ادامه';
    if (focus) fields[index].row.querySelector('legend').focus();
  }

  back.onclick = () => {
    if (!pending && !busy && step > 0) showStep(step - 1);
  };

  function withDeadline(options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    return fetch(url, {...options, signal:controller.signal}).finally(() => clearTimeout(timer));
  }

  function draw(data) {
    questions.replaceChildren();
    survey = data;
    title.textContent = data.group;
    fields = data.questions.map((q, index) => {
      const row = element('fieldset');
      const legend = element('legend');
      legend.textContent = q.label;
      legend.tabIndex = -1;
      row.append(legend);
      const inputs = [];
      if (q.type === 'text') {
        const input = element('textarea');
        input.maxLength = 2000;
        input.required = true;
        input.setAttribute('aria-label', q.label);
        const example = q.placeholder?.trim().replace(/^مثلا[ً]?\s*(?:[:：،]\s*|\s+|$)/u, '');
        input.placeholder = example ? 'مثلاً:\n«' + example + '»' : 'جوابت رو اینجا بنویس…';
        if (example) input.classList.add('with-example');
        inputs.push(input);
        row.append(input);
      } else {
        const hint = element('p', q.type === 'single' ? 'یک گزینه رو انتخاب کن.' : 'می‌تونی چند گزینه رو انتخاب کنی.');
        hint.className = 'hint';
        row.append(hint);
        for (const option of q.options) {
          const label = element('label');
          const input = element('input');
          input.type = q.type === 'single' ? 'radio' : 'checkbox';
          input.required = q.type === 'single';
          input.name = 'question-' + index;
          input.value = option;
          inputs.push(input);
          label.append(input, element('span', option));
          row.append(label);
        }
      }
      const error = element('p', 'این سؤال هنوز جواب نداره.');
      error.className = 'error';
      error.id = 'error-' + index;
      error.hidden = true;
      inputs.forEach(input => input.setAttribute('aria-describedby', error.id));
      row.append(error);
      questions.append(row);
      row.oninput = () => { error.hidden = true; };
      return {type:q.type, row, inputs, error};
    });
    progress.max = fields.length;
    progress.hidden = form.hidden = false;
    submit.disabled = false;
    back.disabled = false;
    showStep(0, false);
  }

  function clearForm() {
    fields = [];
    survey = pending = requestId = undefined;
    questions.replaceChildren();
    form.hidden = progress.hidden = retry.hidden = true;
    count.textContent = '';
  }

  function end(message) {
    clearForm();
    title.textContent = message;
    notice.textContent = '';
    title.focus();
  }

  async function load(changed = false) {
    retry.hidden = true;
    notice.textContent = 'در حال دریافت سؤال‌ها…';
    try {
      const response = await withDeadline({cache:'no-store'});
      if (response.status === 404) return end('این لینک فعال نیست.');
      if (!response.ok) throw Error();
      const data = await response.json();
      draw(data);
      notice.textContent = changed ? 'پرسشنامه تغییر کرده. سؤال‌های تازه رو مرور کن و دوباره جواب بده.' : '';
      if (changed) title.focus();
    } catch {
      notice.textContent = 'سؤال‌ها دریافت نشدن. اتصال اینترنت رو بررسی کن و دوباره تلاش کن.';
      retry.hidden = false;
      retry.onclick = () => load(changed);
    }
  }

  form.noValidate = true;
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy || !survey) return;
    if (!pending) {
      const current = fields[step];
      if (!answer(current).length) {
        current.error.hidden = false;
        current.inputs[0].focus();
        return;
      }
      if (step < fields.length - 1) {
        showStep(step + 1);
        return;
      }
      requestId ??= crypto.randomUUID();
      pending = JSON.stringify({revision:survey.revision, requestId, answers:fields.map(answer)});
    }
    busy = true;
    fields.forEach(field => { field.row.disabled = true; });
    back.disabled = submit.disabled = true;
    submit.textContent = 'در حال ثبت…';
    notice.textContent = '';
    try {
      const response = await withDeadline({method:'POST', headers:{'Content-Type':'application/json'}, body:pending});
      if (response.status === 404) return end('این لینک فعال نیست.');
      if (response.status === 409) {
        // The API has no stable question IDs. Never attach old positions to a new revision.
        clearForm();
        return await load(true);
      }
      if (response.status === 422) {
        pending = undefined;
        fields.forEach(field => { field.row.disabled = false; });
        notice.textContent = 'پاسخ‌ها پذیرفته نشدن. یک بار مرورشون کن و دوباره ثبت کن.';
        back.disabled = false;
        showStep(0);
        return;
      }
      if (![200,201].includes(response.status) || (await response.json()).saved !== true) throw Error();
      title.closest('main').classList.add('survey-complete');
      const heart = element('span', '♥︎');
      heart.className = 'thanks-heart';
      heart.setAttribute('aria-hidden', 'true');
      end('ممنون از وقتی که گذاشتی');
      title.prepend(heart);
      notice.textContent = 'پاسخت ثبت شد.';
    } catch {
      notice.textContent = 'تأیید ثبت نرسید. جواب‌هات همین‌جا هستن؛ دوباره تلاش کن.';
      submit.textContent = 'تلاش دوباره برای ثبت';
      notice.scrollIntoView({block:'nearest'});
    } finally {
      submit.disabled = busy = false;
    }
  };
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  load();
})();
