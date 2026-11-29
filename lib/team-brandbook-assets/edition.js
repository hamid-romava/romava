if (document.body.classList.contains('page-home')) {
 const routes = {'campaign': '/blackhorse?view=brandbook&chapter=strategy', 'words': '/blackhorse?view=brandbook&chapter=strategy', 'frames': '/blackhorse?view=brandbook&chapter=strategy', 'frame-4': '/blackhorse?view=brandbook&chapter=strategy', 'frame-1': '/blackhorse?view=brandbook&chapter=strategy', 'frame-2': '/blackhorse?view=brandbook&chapter=strategy', 'frame-3': '/blackhorse?view=brandbook&chapter=strategy', 'frame-5': '/blackhorse?view=brandbook&chapter=strategy', 'method': '/blackhorse?view=brandbook&chapter=strategy', 'voice': '/blackhorse?view=brandbook&chapter=voice', 'marks': '/blackhorse?view=brandbook&chapter=logo', 'system': '/blackhorse?view=brandbook&chapter=color', 'color-4': '/blackhorse?view=brandbook&chapter=color', 'color-1': '/blackhorse?view=brandbook&chapter=color', 'color-2': '/blackhorse?view=brandbook&chapter=color', 'color-3': '/blackhorse?view=brandbook&chapter=color', 'color-5': '/blackhorse?view=brandbook&chapter=color', 'color-saddle': '/blackhorse?view=brandbook&chapter=color', 'status': '/blackhorse?view=brandbook&chapter=color', 'type': '/blackhorse?view=brandbook&chapter=type', 'imagery': '/blackhorse?view=brandbook&chapter=image', 'applications': '/blackhorse?view=brandbook&chapter=use', 'references': '/blackhorse?view=brandbook&chapter=references'};
 const fragment = location.hash.slice(1);
 if (routes[fragment]) location.replace(routes[fragment] + location.hash);
}

document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
 const hex = button.dataset.copy;
 const status = document.querySelector('#status');
 try { await navigator.clipboard.writeText(hex); status.textContent = 'کپی شد: ' + hex; }
 catch { status.textContent = 'کد رنگ: ' + hex; }
}));
document.querySelectorAll('[data-theme-choice]').forEach(button => {
 button.addEventListener('click', () => {
  const lab = button.closest('.logo-lab');
  lab.dataset.theme = button.dataset.themeChoice;
  lab.querySelectorAll('[data-theme-choice]').forEach(choice => {
   choice.setAttribute('aria-pressed', String(choice === button));
  });
 });
});

if (document.body.classList.contains('page-strategy')) {
 const strategyAnchors = {'#campaign':'#balance','#words':'#balance','#frames':'#method','#frame-5':'#frame-4'};
 const destination = strategyAnchors[location.hash];
 if (destination) location.replace(destination);
}
