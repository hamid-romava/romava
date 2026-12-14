const editor = new URLSearchParams(location.search).get("editor");
document.getElementById(editor === "archetype" ? "edit-archetype" : "edit-visual")?.showPopover();
