(() => {
  const root = document.querySelector("#team-card-games");
  if (!root) return;
  const get = selector => root.querySelector(selector);
  const setup = get("[data-game-setup]");
  const play = get("[data-game-play]");
  const result = get("[data-game-result]");
  const front = get("[data-game-front]");
  const back = get("[data-game-back]");
  const cardView = get("[data-game-card]");
  const reveal = get("[data-game-reveal]");
  const judge = get("[data-game-judge]");
  const roundsInput = setup.elements.rounds;
  const format = new Intl.NumberFormat("fa-IR", { useGrouping: false });
  const decks = [...root.querySelectorAll("template[data-deck-id]")].map(template => ({
    id: template.dataset.deckId,
    name: template.dataset.name,
    color: template.dataset.color,
    criterion: template.dataset.criterion,
    front: template.content.querySelector("[data-deck-front]"),
    cards: [...template.content.querySelectorAll("li")].map(item => ({prompt: item.textContent, example: item.dataset.example, kind: item.dataset.kind, criterion: item.dataset.criterion})),
  }));
  let players = [];
  let cards = [];
  let turn = 0;
  let seconds;
  let rounds = 0;
  let phase = "setup";
  let timer = null;
  let deadline = 0;

  const early = get("[data-early]");
  const retry = get("[data-retry]");
  const restart = get("[data-game-restart]");
  const status = get("[data-save-status]");
  let matchId;
  get("[data-history-open]").addEventListener("click", event => {
    event.preventDefault();
    const history = get("#history");
    history.hidden = !history.hidden;
    history.open = true;
  });
  async function saveResult() {
    restart.disabled = retry.hidden = true;
    status.textContent = "در حال ثبت امتیاز…";
    const payload = new URLSearchParams({action:"game-score",csrf:setup.dataset.token,match:matchId,
      opponent:setup.elements.player2.value,shared:String(shared)});
    players.forEach(player=>payload.append("points",String(player.score)));
    cards.forEach((card,i)=>{if(i%2===0) payload.append("category",card.deck.id)});
    try {
      if (location.protocol === "file:") {
        status.textContent = "پیش‌نمایش آفلاین · نتیجه برای تیم ثبت نمی‌شه.";
      } else {
        const response = await fetch("/blackhorse?view=card-games",{method:"POST",body:payload,redirect:"error",signal:AbortSignal.timeout(15000)});
        if (response.status !== 204) throw Error();
        status.textContent = "امتیازها توی تاریخچه ثبت شد.";
      }
      restart.disabled = false;
    } catch {
      retry.hidden = false;
      status.textContent = "ثبت نشد. دوباره تلاش کن یا بازی جدید رو بدون ثبت این نتیجه شروع کن.";
      restart.disabled = false;
    }
  }
  retry.addEventListener("click",saveResult);
  early.addEventListener("click",()=>{
    if (phase === "answer") startJudging();
  });

  function selectedDecks() {
    const selected = new Set(new FormData(setup).getAll("deck"));
    return decks.filter(deck => selected.has(deck.id));
  }

  const rail = get(".game-decks");
  function syncRail() {
    const offset = Math.abs(rail.scrollLeft);
    get('[data-browse="-1"]').disabled = offset < 2;
    get('[data-browse="1"]').disabled = offset + rail.clientWidth >= rail.scrollWidth - 2;
  }
  rail.addEventListener("scroll", syncRail, {passive:true});
  new ResizeObserver(syncRail).observe(rail);
  for (const arrow of setup.querySelectorAll("[data-browse]")) {
    arrow.addEventListener("click", () => {
      const step = rail.children[0].getBoundingClientRect().width + 12;
      rail.scrollBy({left:-2*step*Number(arrow.dataset.browse), behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});
    });
  }
  function updateCapacity() {
    get("[data-deck-count]").textContent = format.format(selectedDecks().length) + " از " + format.format(decks.length) + " دسته انتخاب شده";
    const count = selectedDecks().reduce((sum, deck) => sum + deck.cards.length, 0);
    const max = selectedDecks().reduce((sum, deck) => sum + Math.floor(deck.cards.length / 2), 0);
    roundsInput.max = String(max);
    if (max && Number(roundsInput.value) > max) roundsInput.value = String(max);
    get("[data-game-capacity]").textContent = max
      ? format.format(count) + " کارت · حداکثر " + format.format(max) + " نوبت برای هر نفر"
      : "حداقل یه دسته رو انتخاب کن.";
    setup.querySelector("button[type=submit]").disabled = !max;
  }

  function shuffle(items) {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function deal(selected, count) {
    const pools = selected.map(deck => ({ deck, prompts: shuffle(deck.cards) }));
    const hand = [];
    while (hand.length < count * 2) {
      const available = pools.filter(pool => pool.prompts.length >= 2);
      if (!available.length) break;
      for (const pool of shuffle(available)) {
        hand.push({ deck: pool.deck, ...pool.prompts.pop() });
        hand.push({ deck: pool.deck, ...pool.prompts.pop() });
        if (hand.length === count * 2) break;
      }
    }
    return hand;
  }

  function updateScores() {
    for (const [index, player] of players.entries()) {
      const score = get('[data-score-player="' + index + '"]');

      score.querySelector("[data-player-name]").textContent = player.name;
      score.querySelector("[data-player-score]").textContent = format.format(player.score + shared);
    }
  }

  function clearTimer() {
    clearInterval(timer);
    timer = null;
  }

  const board = get("[data-pictures]");
  const grid = get("[data-tiles]");
  const action = get("[data-picture-action]");
  const note = get("[data-picture-note]");
  const clock = get("[data-picture-clock]");
  const library = Array.from({length:280}, (_,i)=>i);
  const imageUrl = id => "/romava-frames/card-" + id + ".jpg";
  let pool, rivals, red, lost, loaded;
  const countInput = get("[data-clue-size]");
  let tiles, targets, dark, found, misses, clues, left, shared, pictureCount;
  const speaker = () => players[turn % 2].name;


  function showRoles(task, otherTask, swap = false) {
    const current = swap ? 1 - turn % 2 : turn % 2;
    for (const i of [0, 1]) {
      get('[data-score-player="' + i + '"]').dataset.active = String(Boolean(task) && current === i);
    }
    get("[data-now]").textContent = task ? players[current].name + "، " + task : "";
    get("[data-other]").textContent = otherTask ? players[1-current].name + " " + otherTask : "";
  }

  function paintTiles() {
    grid.replaceChildren();
    const secret = phase === "clue" || phase === "review";
    for (const [position,id] of tiles.entries()) {
      const button = document.createElement("button");
      button.type = "button";
      button.style.backgroundImage = "url(" + imageUrl(id) + ")";
      const state = red.has(id) ? "red" : found.has(id) ? "picked" : misses.has(id) ? "miss" :
        secret && rivals.includes(id) ? "rival" : secret && targets.includes(id) ? "target" : secret && dark.includes(id) ? "dark" : "";
      if (state) button.className = state;
      button.disabled = phase !== "guess" || !!state;
      button.setAttribute("aria-label", "قاب " + format.format(position+1) + (state ? "، " + ({rival:"رقیب",red:"کارت رقیب",picked:"درست",miss:"اشتباه",target:"هدف",dark:"خطر"})[state] : ""));
      button.addEventListener("click", () => {
        if (phase !== "guess" || !button.isConnected) return;
        if (Date.now() >= deadline) return finishClue("زمان تموم شد.");
        if (!targets.includes(id)) {
          if (dark.includes(id)) {
            lost = true;
            return finishClue("قاب سیاه! این دست رو باختین.");
          }
          if (rivals.includes(id)) {
            red.add(id);
            return finishClue("یه قاب به رقیب دادین.");
          }
          misses.add(id);
          return finishClue("قاب خنثی بود.");
        }
        found.add(id);
        left--;
        if (!left || found.size === targets.length) return finishClue("درست بود!");
        showGuess();
      });
      grid.append(button);
    }
  }

  function startClock() {
    clearTimer();
    deadline = Date.now() + seconds * 1000;
    tick();
    timer = setInterval(tick, 100);
  }

  function pictureStart() {
    if (pool.length < 20) pool = shuffle(library);
    tiles = pool.splice(0,20);
    loaded = Promise.all(tiles.map(id => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = resolve;
      img.onerror = reject;
      img.src = imageUrl(id);
    }))).then(()=>true,()=>false);
    const key = shuffle(tiles);
    targets = key.slice(0,8);
    rivals = key.slice(8,15);
    dark = key.slice(15,16);
    red = new Set();
    lost = false;
    found = new Set();
    misses = new Set();
    clues = 7;
    get(".game-stack").hidden = true;
    board.hidden = false;
    passPhone("toClue", "۸ قاب آبی رو قبل از تکمیل ۷ قاب قرمز پیدا کنین. رقیب بعد هر نوبت یه قاب می‌گیره. سیاه یعنی باخت.");
  }

  function passPhone(step, message) {
    clearTimer();
    phase = step;
    showRoles("گوشی رو بگیر", "", step === "toGuess");
    grid.hidden = countInput.hidden = true;
    grid.replaceChildren();
    clock.textContent = "";
    note.textContent = message + (step === "toClue" ? " فقط سرنخ‌دهنده نقشه رو ببینه." : "");
    if (step === "toClue") {
      action.disabled = true;
      loaded.then(ok => {
        action.disabled = !ok;
        if (!ok) note.textContent = "کارت‌ها لود نشدن. صفحه رو دوباره باز کن.";
      });
    }
    action.textContent = step === "toClue" ? "دیدن نقشهٔ محرمانه" : "شروع حدس";
  }

  function showGuess() {
    note.textContent = (left === 1 ? "یه حدس اضافه داری. می‌تونی همین‌جا تموم کنی." : format.format(left-1) + " حدس و یکی اضافه داری. هر انتخاب قطعیه.");
    action.textContent = "پایان حدس";
    paintTiles();
  }

  function finishClue(message) {
    clearTimer();
    if (!lost && found.size < targets.length && red.size < rivals.length) {
      red.add(rivals.find(id=>!red.has(id)));
    }
    clues = rivals.length - red.size;
    if (!lost && clues && found.size < targets.length) {
      return passPhone("toClue", message + " " + format.format(clues) + " قاب تا برد رقیب مونده.");
    }
    phase = "summary";
    showRoles("", "");
    countInput.hidden = grid.hidden = true;
    grid.replaceChildren();
    clock.textContent = "";
    if (found.size === targets.length) shared++;
    note.textContent = message + " " + format.format(found.size) + " از ۸ هدف پیدا شد." +
      (found.size === targets.length ? " هر دو یه امتیاز گرفتین!" : lost ? "" : " رقیب زودتر تموم کرد.");
    action.textContent = "دیدن نقشه و جواب‌ها";
  }

  action.addEventListener("click", () => {
    if (phase === "toClue") {
      phase = "clue";
      showRoles("سرنخ بده", "حدس می‌زنه");
      countInput.replaceChildren();
      for (let i = 1; i <= targets.length - found.size; i++) {
        countInput.add(new Option(format.format(i) + " تصویر", String(i)));
      }
      grid.hidden = countInput.hidden = false;
      note.textContent = "برای ★های آبی یه کلمه بگو. قرمز مال رقیبه، سیاه یعنی باخت. باقی‌مونده‌ٔ شما " + format.format(8-found.size) + " و رقیب " + format.format(clues);
      action.textContent = "سرنخ رو گفتم";
      paintTiles();
      startClock();
    } else if (phase === "clue") {
      if (Date.now() >= deadline) return finishClue("زمان تموم شد.");
      left = Number(countInput.value) + 1;
      passPhone("toGuess", "سرنخ برای " + format.format(left-1) + " تصویره.");
    } else if (phase === "toGuess") {
      phase = "guess";
      showRoles("حدس بزن", "سرنخ داده", true);
      grid.hidden = false;
      showGuess();
      startClock();
    } else if (phase === "guess") finishClue("حدس تموم شد.");
    else if (phase === "summary") {
      phase = "review";
      grid.hidden = false;
      paintTiles();
      note.textContent += " بعد از بازی بگین کدوم تصویر گولتون زد و چه کلمه‌ای دقیق‌تر بود؟";
      action.textContent = turn + 1 === cards.length ? "نتیجه" : "نوبت بعد";
    } else if (phase === "review") {
      turn++;
      nextCard();
    }
  });

  function nextCard() {
    clearTimer();
    board.hidden = true;
    get(".game-stack").hidden = false;
    if (turn >= rounds * 2) {
      phase = "result";
      play.hidden = true;
      result.hidden = false;
      const [first, second] = players;
      const winner = first.score === second.score ? null : first.score > second.score ? first : second;
      get("[data-game-winner]").textContent = pictureCount === cards.length ? "با هم " + format.format(shared) + " از " + format.format(pictureCount) + " قاب رو بردین!" : winner ? winner.name + " برنده شد!" : "مساوی شد!";
      get("[data-game-final-score]").textContent = players.map(player => player.name + " · " + format.format(player.score + shared) + " از " + format.format(rounds + pictureCount / 2)).join(" | ");
      saveResult();
      return;
    }
    phase = "ready";
    updateScores();
    const current = cards[turn];
    const round = Math.floor(turn / 2);
    const track = get(".game-round-track");
    track.replaceChildren();
    for (let i = 0; i < rounds; i++) {
      const segment = document.createElement("span");
      if (i < round) segment.className = "past";
      if (i === round) segment.className = "current";
      track.append(segment);
    }
    if (current.deck.id === "picture") showRoles("سرنخ بده", "حدس می‌زنه");
    else showRoles("جواب بده", "داوره");
    get("[data-game-turn]").textContent = "دور " + format.format(round + 1) + " از " + format.format(rounds);
    cardView.style.setProperty("--deck", current.deck.color);
    front.replaceChildren(...[...current.deck.front.children].map(child => child.cloneNode(true)));
    front.hidden = false;
    back.hidden = true;
    judge.hidden = true;
    reveal.hidden = false;
    reveal.focus({ preventScroll: true });
    root.scrollIntoView({ block: "start" });
  }

  function tick() {
    const remaining = Math.max(0, deadline - Date.now());
    if (phase === "clue" || phase === "guess") {
      clock.textContent = format.format(Math.max(0, Math.ceil(remaining / 1000))) + " ثانیه";
      if (remaining <= 0) {
        finishClue("زمان تموم شد.");
      }
      return;
    }
    get("[data-game-time]").textContent = format.format(Math.ceil(remaining / 1000));
    get("[data-game-progress]").style.width = Math.min(100, remaining / (seconds * 1000) * 100) + "%";
    if (remaining > 0) return;
    clearTimer();
    startJudging();
  }

  function startJudging() {
    clearTimer();
    early.hidden = true;
    phase = "judge";
    showRoles("داوری کن", "", true);
    get("[data-game-verdict]").textContent = "جواب " + speaker() + " قبول بود؟";
    const sample = get("[data-game-example]");
    sample.hidden = !cards[turn].example;
    sample.querySelector("div").textContent = cards[turn].example || "";
    judge.hidden = false;
    judge.querySelector("button").focus();
  }

  setup.addEventListener("input", () => {
    setup.elements.player1.setCustomValidity("");
    setup.elements.player2.setCustomValidity("");
  });
  setup.addEventListener("change", updateCapacity);
  setup.addEventListener("submit", event => {
    event.preventDefault();
    if (!setup.reportValidity()) return;
    const first = setup.elements.player1.value.trim();
    const second = setup.elements.player2.selectedOptions[0].textContent;
    if (!first || !second || first === second) {
      const field = !first ? setup.elements.player1 : setup.elements.player2;
      field.setCustomValidity("برای هر بازیکن یه اسم متفاوت بنویس.");
      field.reportValidity();
      return;
    }
    seconds = setup.elements.seconds.valueAsNumber;
    if (!setup.elements.seconds.reportValidity()) return;
    rounds = Number(roundsInput.value);
    if (!Number.isInteger(rounds) || rounds < 1) return;
    cards = deal(selectedDecks(), rounds);
    if (cards.length !== rounds * 2) return;
    matchId = crypto.randomUUID();
    players = [{ name: first, score: 0 }, { name: second, score: 0 }];
    pictureCount = cards.filter(card => card.deck.id === "picture").length;
    shared = 0;
    pool = shuffle(library);
    turn = 0;
    setup.hidden = true;
    result.hidden = true;
    play.hidden = false;
    nextCard();
  });

  reveal.addEventListener("click", () => {
    if (phase !== "ready") return;
    phase = "answer";
    const current = cards[turn];
    if (current.deck.id === "picture") {
      reveal.hidden = true;
      return pictureStart();
    }
    get("[data-criterion]").textContent = current.criterion || current.deck.criterion;
    get("[data-game-kind]").textContent = current.deck.name + (current.kind ? " · " + current.kind + " رو نگه دار" : "");
    get("[data-game-prompt]").textContent = current.prompt;
    front.hidden = true;
    back.hidden = false;
    early.hidden = false;
    reveal.hidden = true;
    deadline = Date.now() + seconds * 1000;
    tick();
    timer = setInterval(tick, 100);
  });

  for (const button of judge.querySelectorAll("[data-point]")) {
    button.addEventListener("click", () => {
      if (phase !== "judge") return;
      players[turn % 2].score += Number(button.dataset.point);
      turn++;
      nextCard();
    });
  }

  get("[data-game-restart]").addEventListener("click", () => {
    clearTimer();
    if (location.protocol !== "file:") return location.reload();
    phase = "setup";
    result.hidden = true;
    setup.hidden = false;
    updateCapacity();
    setup.elements.player1.focus();
  });

  updateCapacity();
})();
