const form = document.getElementById("discovery-form");
if (form) {
  const fields = [...form.querySelectorAll("textarea")];
  const next = form.querySelector("button");
  const submitText = next.textContent;
  const previous = document.createElement("button");
  previous.type = "button";
  previous.dataset.back = "";
  previous.textContent = "سؤال قبلی";
  next.after(previous);
  const section = form.querySelector("small");
  const title = section.textContent;
  const examples = {
    goal: "مثلاً هر هفته پنج نفر از طریق پیج برای مشاوره وقت بگیرن.",
    revenue: "مثلاً ماهی ۳۰ میلیون تومان فروش از طریق پیج.",
    identity: "مثلاً قبلاً از عکس گرفتن فرار می‌کرد، حالا خودش پیشنهاد عکس دسته‌جمعی می‌ده.",
    proof: "مثلاً سابقهٔ کار، گواهینامه یا نتیجهٔ قابل‌اندازه‌گیری",
    steps: "مثلاً ارسال پیام، رزرو وقت، جلسهٔ مشاوره",
    action: "مثلاً کلمهٔ «مشاوره» رو دایرکت کنه."
  };
  let index = 0;
  function show(i) {
    index = i;
    fields.forEach((field, j) => {
      field.parentElement.hidden = j !== i;
      field.placeholder = examples[field.name] || "جوابت رو اینجا بنویس…";
    });
    section.textContent = title + " · سؤال " + (i+1).toLocaleString("fa-IR") + " از " + fields.length.toLocaleString("fa-IR");
    next.textContent = i === fields.length - 1 ? submitText : "سؤال بعدی";
    previous.hidden = i === 0;
    const link = form.querySelector("a");
    if (link) link.hidden = i > 0;
  }
  previous.onclick = () => show(index - 1);
  form.noValidate = true;
  form.onsubmit = event => {
    const field = fields[index];
    field.setCustomValidity(field.value.trim() ? "" : "اول جوابت رو بنویس.");
    field.oninput = () => field.setCustomValidity("");
    if (!field.reportValidity()) event.preventDefault();
    else if (index < fields.length - 1) {
      event.preventDefault();
      show(index + 1);
    }
  };
  show(0);
}
