for (const card of document.querySelectorAll(".collaboration-role-card")) {
  const toggle = card.querySelector(".collaboration-role-toggle");
  function flip(open) {
    card.toggleAttribute("data-flipped", open);
    toggle.setAttribute("aria-expanded", String(open));
  }

  card.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") flip(true);
  });
  card.addEventListener("pointerleave", event => {
    if (event.pointerType === "mouse") flip(false);
  });
  toggle.addEventListener("click", event => {
    if (event.pointerType !== "mouse") flip(!card.hasAttribute("data-flipped"));
  });
}
