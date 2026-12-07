const editor = document.querySelector("[data-question-editor]");
if (editor) {
  const cards = editor.querySelector("[data-cards]");
  let nextKey = cards.children.length;
  const number = n => n.toLocaleString("fa-IR");
  function refresh() {
    editor.querySelector("[data-add]").disabled = cards.children.length >= 30;
    [...cards.children].forEach((card,i) => {
      card.querySelector("[data-number]").textContent = number(i+1);
      card.querySelector("[data-remove]").disabled = cards.children.length === 1;
      card.querySelector("[data-up]").disabled = i === 0;
      card.querySelector("[data-down]").disabled = i === cards.children.length - 1;
      const options = card.querySelector("[data-options]");
      card.querySelector("[data-add-option]").disabled = options.children.length >= 20;
      [...options.children].forEach((row,j)=>{
        row.querySelector("input").setAttribute("aria-label","گزینهٔ "+number(j+1));
        row.querySelector("button").disabled = options.children.length <= 2;
      });
    });
  }
  editor.addEventListener("change", e=>{
    if (!e.target.matches("[data-type]")) return;
    const choices=e.target.closest("[data-question]").querySelector("[data-choices]");
    const example = e.target.closest("[data-question]").querySelector("[data-example]");
    example.hidden = example.querySelector("input").disabled = e.target.value !== "text";
    choices.hidden = choices.disabled = e.target.value === "text";
  });
  editor.addEventListener("click", e=>{
    const button=e.target.closest("button");
    if (!button) return;
    const card=button.closest("[data-question]");
    if (button.hasAttribute("data-add")) {
      const blank=editor.querySelector("template").content.firstElementChild.cloneNode(true);
      blank.querySelector('[name="questionKey"]').value=nextKey;
      blank.querySelectorAll("[name$='-0']").forEach(input=>input.name=input.name.replace(/-0$/,"-"+nextKey));
      nextKey++;
      cards.append(blank);
      blank.querySelector("label input").focus();
    } else if (button.hasAttribute("data-up") || button.hasAttribute("data-down")) {
      const up = button.hasAttribute("data-up");
      const neighbor = up ? card.previousElementSibling : card.nextElementSibling;
      if (!neighbor) return;
      if (up) cards.insertBefore(card, neighbor);
      else cards.insertBefore(neighbor, card);
      refresh();
      (button.disabled ? card.querySelector(up ? "[data-down]" : "[data-up]") : button).focus();
      return;
    } else if (button.hasAttribute("data-remove")) card.remove();
    else if (button.hasAttribute("data-add-option")) {
      const options=card.querySelector("[data-options]");
      const row=options.firstElementChild.cloneNode(true);
      row.querySelector("input").value="";
      options.append(row);
      row.querySelector("input").focus();
    } else if (button.hasAttribute("data-remove-option")) button.closest("[data-option]").remove();
    refresh();
  });
  refresh();
}
