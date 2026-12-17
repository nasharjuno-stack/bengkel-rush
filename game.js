/* Bengkel Rush — 60-second garage mini game. Original code, no external assets. */
(function () {
  "use strict";

  var PARTS = [
    { id: "plug",   label: "Spark Plug",      icon: "⚡" },
    { id: "battery",label: "Battery",         icon: "🔋" },
    { id: "chain",  label: "Drive Chain",     icon: "⛓️" },
    { id: "brake",  label: "Brake Pads",      icon: "🛑" },
    { id: "oil",    label: "Engine Oil",      icon: "🛢️" },
    { id: "tire",   label: "Tire",            icon: "🛞" },
    { id: "filter", label: "Air Filter",      icon: "🌬️" },
    { id: "bulb",   label: "Headlight Bulb",  icon: "💡" },
    { id: "wire",   label: "Wiring Harness",  icon: "🔌" },
    { id: "pump",   label: "Fuel Pump",       icon: "⛽" },
    { id: "clutch", label: "Clutch Plate",    icon: "⚙️" },
    { id: "rad",    label: "Radiator",        icon: "❄️" }
  ];

  var FAULTS = [
    { symptom: "Engine cranks but refuses to fire. The plug tip is sooty and wet.", answer: "plug" },
    { symptom: "Dash lights dim and the starter clicks weakly every morning.", answer: "battery" },
    { symptom: "Rear wheel skips under acceleration; the slack is clearly visible.", answer: "chain" },
    { symptom: "Sharp squeal when braking and the stopping distance keeps growing.", answer: "brake" },
    { symptom: "Tappet noise on cold start; the dipstick comes out dark and gritty.", answer: "oil" },
    { symptom: "Vibration at speed and a bulge on the sidewall of the rear wheel.", answer: "tire" },
    { symptom: "Rough idle and black smoke; the intake element is clogged with dust.", answer: "filter" },
    { symptom: "Low beam failed overnight; the glass shows a broken filament.", answer: "bulb" },
    { symptom: "Power cuts out intermittently, insulation cracked near the frame.", answer: "wire" },
    { symptom: "Engine starves at high RPM; fuel delivery feels weak uphill.", answer: "pump" },
    { symptom: "Gears slip under load with a burnt smell after a long ride.", answer: "clutch" },
    { symptom: "Temperature needle climbs in traffic even with the coolant full.", answer: "rad" }
  ];

  var STORE_KEY = "bengkelRushScores_v1";

  var FAMILY = {
    plug: ["plug", "battery", "wire", "pump", "filter"],
    battery: ["battery", "plug", "wire", "bulb"],
    chain: ["chain", "tire", "brake", "clutch"],
    brake: ["brake", "tire", "chain", "clutch"],
    oil: ["oil", "filter", "rad", "plug"],
    tire: ["tire", "brake", "chain", "clutch"],
    filter: ["filter", "oil", "plug", "pump"],
    bulb: ["bulb", "battery", "wire", "plug"],
    wire: ["wire", "battery", "bulb", "plug"],
    pump: ["pump", "filter", "plug", "oil"],
    clutch: ["clutch", "chain", "oil", "tire"],
    rad: ["rad", "oil", "filter", "clutch"]
  };
  var el = {};
  var state = {
    running: false, locked: false, timeLeft: 60, score: 0, combo: 1, bestCombo: 1,
    level: 1, correctCount: 0, attempts: 0, lastFault: -1, answer: "", options: [],
    caseNumber: 0, saved: false,
    rafId: 0, lastTick: 0, feedbackTimer: 0
  };

  function byId(id) { return document.getElementById(id); }
  function text(node, value) { if (node) node.textContent = value; }

  function shuffle(list) {
    var out = list.slice();
    for (var i = out.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function partById(id) {
    for (var i = 0; i < PARTS.length; i++) { if (PARTS[i].id === id) return PARTS[i]; }
    return PARTS[0];
  }

  function showScreen(name) {
    var screens = { start: el.startScreen, game: el.gameScreen, over: el.overScreen };
    Object.keys(screens).forEach(function (key) {
      if (screens[key]) screens[key].classList.toggle("hidden", key !== name);
    });
  }

  function setFeedback(message, kind) {
    text(el.feedback, message);
    if (el.feedback) {
      el.feedback.classList.toggle("good", kind === "good");
      el.feedback.classList.toggle("bad", kind === "bad");
    }
  }

  function updateHud() {
    text(el.timeValue, Math.max(0, state.timeLeft).toFixed(1) + "s");
    text(el.scoreValue, String(state.score));
    text(el.comboValue, "×" + state.combo);
    text(el.levelValue, String(state.level));
    if (el.timeFill) el.timeFill.style.width = Math.max(0, Math.min(100, state.timeLeft / 60 * 100)) + "%";
  }

  function renderOptions() {
    if (!el.options) return;
    el.options.innerHTML = "";
    state.options.forEach(function (part, index) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option";
      btn.setAttribute("data-part", part.id);
      btn.setAttribute("data-index", String(index + 1));
      var key = document.createElement("span");
      key.className = "key";
      key.textContent = String(index + 1);
      var icon = document.createElement("span");
      icon.className = "icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = part.icon;
      var label = document.createElement("span");
      label.textContent = part.label;
      btn.appendChild(key); btn.appendChild(icon); btn.appendChild(label);
      el.options.appendChild(btn);
    });
  }

  function nextCase() {
    state.caseNumber += 1;
    var index = Math.floor(Math.random() * FAULTS.length);
    if (index === state.lastFault) index = (index + 1) % FAULTS.length;
    state.lastFault = index;
    state.answer = FAULTS[index].answer;

    var family = (FAMILY[state.answer] || []).filter(function (id) { return id !== state.answer; });
    var wanted = Math.min(3, Math.max(0, state.level - 1));
    var picks = shuffle(family).slice(0, wanted);
    var rest = PARTS.filter(function (p) {
      return p.id !== state.answer && picks.indexOf(p.id) === -1;
    });
    picks = picks.concat(shuffle(rest.map(function (p) { return p.id; })).slice(0, 3 - picks.length));
    state.options = shuffle(picks.map(partById).concat([partById(state.answer)]));

    text(el.caseTag, "CASE " + String(state.caseNumber).padStart(2, "0"));
    text(el.levelPill, "LEVEL " + state.level);
    text(el.symptomText, FAULTS[index].symptom);
    setFeedback("Choose the part that fixes this symptom.", "");
    state.locked = false;
    renderOptions();
  }

  function startGame() {
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (state.feedbackTimer) clearTimeout(state.feedbackTimer);
    state.running = true; state.locked = false;
    state.timeLeft = 60; state.score = 0; state.combo = 1; state.bestCombo = 1;
    state.level = 1; state.correctCount = 0; state.attempts = 0; state.lastFault = -1;
    state.caseNumber = 0; state.saved = false;
    if (el.saveScoreBtn) el.saveScoreBtn.disabled = false;
    text(el.saveHint, "");
    showScreen("game");
    updateHud();
    nextCase();
    state.lastTick = performance.now();
    state.rafId = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!state.running) return;
    var dt = (now - state.lastTick) / 1000;
    state.lastTick = now;
    if (dt > 0.5) dt = 0.5;
    state.timeLeft -= dt;
    updateHud();
    if (state.timeLeft <= 0) { endGame(); return; }
    state.rafId = requestAnimationFrame(tick);
  }

  function answer(partId, button) {
    if (!state.running || state.locked || !partId) return;
    state.locked = true;
    state.attempts += 1;
    var correct = partId === state.answer;

    if (correct) {
      var multiplier = state.combo;
      var gained = 10 * multiplier;
      state.score += gained;
      if (multiplier > state.bestCombo) state.bestCombo = multiplier;
      state.combo = Math.min(5, multiplier + 1);
      state.correctCount += 1;
      if (state.correctCount % 4 === 0) {
        state.level += 1;
        state.timeLeft = Math.min(60, state.timeLeft + 2);
        setFeedback("Correct! +" + gained + " · Level " + state.level + " · +2s bonus", "good");
      } else {
        setFeedback("Correct! +" + gained + " points · combo ×" + multiplier, "good");
      }
      if (button) button.classList.add("correct");
    } else {
      state.combo = 1;
      state.timeLeft = Math.max(0, state.timeLeft - 3);
      setFeedback("Wrong part! −3 seconds. Watch for: " + partById(state.answer).label, "bad");
      if (button) button.classList.add("wrong");
      if (el.caseCard) {
        el.caseCard.classList.remove("shake");
        void el.caseCard.offsetWidth;
        el.caseCard.classList.add("shake");
      }
    }
    updateHud();
    var children = el.options ? el.options.children : [];
    for (var i = 0; i < children.length; i++) children[i].disabled = true;

    state.feedbackTimer = setTimeout(function () {
      if (!state.running) return;
      if (state.timeLeft <= 0) endGame(); else nextCase();
    }, correct ? 320 : 620);
  }

  function rankFor(score) {
    if (score >= 500) return "MASTER";
    if (score >= 300) return "SENIOR";
    if (score >= 150) return "MECHANIC";
    if (score >= 50) return "APPRENTICE";
    return "TRAINEE";
  }

  function endGame() {
    if (!state.running) return;
    state.running = false; state.locked = true;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    if (state.feedbackTimer) clearTimeout(state.feedbackTimer);
    state.timeLeft = Math.max(0, state.timeLeft);
    updateHud();
    text(el.finalScore, String(state.score));
    text(el.finalLevel, String(state.level));
    text(el.finalCombo, "×" + state.bestCombo);
    text(el.finalAccuracy, (state.attempts ? Math.round(state.correctCount / state.attempts * 100) : 0) + "%");
    text(el.finalBikes, String(state.correctCount));
    text(el.finalRank, rankFor(state.score));
    text(el.saveHint, "");
    if (el.clearBoardBtn) { el.clearBoardBtn.textContent = "Clear"; el.clearBoardBtn.dataset.armed = ""; }
    renderBoard();
    showScreen("over");
  }

  function loadBoard() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      return Array.isArray(data) ? data.filter(function (row) {
        return row && typeof row.name === "string" && typeof row.score === "number" && isFinite(row.score);
      }) : [];
    } catch (err) { return []; }
  }

  function renderBoard() {
    if (!el.leaderboard) return;
    el.leaderboard.innerHTML = "";
    var rows = loadBoard().sort(function (a, b) { return b.score - a.score; }).slice(0, 5);
    if (!rows.length) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No runs saved yet — be the first.";
      el.leaderboard.appendChild(empty);
      return;
    }
    rows.forEach(function (row, i) {
      var li = document.createElement("li");
      var rank = document.createElement("span"); rank.className = "rank"; rank.textContent = "#" + (i + 1);
      var who = document.createElement("span"); who.className = "who"; who.textContent = row.name;
      var pts = document.createElement("span"); pts.className = "pts"; pts.textContent = row.score + " pts";
      var lv = document.createElement("span"); lv.className = "lv"; lv.textContent = "L" + (row.level || 1);
      li.appendChild(rank); li.appendChild(who); li.appendChild(pts); li.appendChild(lv);
      el.leaderboard.appendChild(li);
    });
  }

  function saveScore() {
    if (state.saved) return;
    var name = (el.playerName ? el.playerName.value : "").trim().replace(/[\u0000-\u001f\u007f]/g, "") || "MECHANIC";
    name = name.slice(0, 10);
    var rows = loadBoard();
    rows.push({ name: name, score: state.score, level: state.level, date: new Date().toISOString() });
    rows.sort(function (a, b) { return b.score - a.score; });
    rows = rows.slice(0, 5);
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(rows));
      text(el.saveHint, "Saved: " + name + " · " + state.score + " points.");
    } catch (err) {
      text(el.saveHint, "Storage unavailable in this browser — score not saved.");
    }
    state.saved = true;
    if (el.saveScoreBtn) el.saveScoreBtn.disabled = true;
    renderBoard();
  }

  function clearBoard() {
    var btn = el.clearBoardBtn;
    if (!btn) return;
    if (btn.dataset.armed !== "1") {
      btn.dataset.armed = "1";
      btn.textContent = "Clear? click again";
      text(el.saveHint, "Click Clear once more to erase the local leaderboard.");
      return;
    }
    try { localStorage.removeItem(STORE_KEY); text(el.saveHint, "Local leaderboard cleared."); }
    catch (err) { text(el.saveHint, "Storage unavailable — nothing to clear."); }
    btn.dataset.armed = "";
    btn.textContent = "Clear";
    renderBoard();
  }

  function bind(node, event, handler) {
    if (!node) return;
    if (node.dataset) {
      if (node.dataset.bound === "1") return;
      node.dataset.bound = "1";
    }
    node.addEventListener(event, handler);
  }

  function init() {
    ["startScreen", "gameScreen", "overScreen", "startBtn", "resetBtn", "playAgainBtn",
     "saveScoreBtn", "clearBoardBtn", "playerName", "saveHint", "timeValue", "scoreValue",
     "comboValue", "levelValue", "timeFill", "caseTag", "levelPill", "symptomText",
     "feedback", "options", "caseCard", "finalScore", "finalLevel", "finalCombo", "finalAccuracy", "finalBikes", "finalRank", "leaderboard"].forEach(function (id) { el[id] = byId(id); });

    bind(el.startBtn, "click", startGame);
    bind(el.resetBtn, "click", startGame);
    bind(el.playAgainBtn, "click", startGame);
    bind(el.saveScoreBtn, "click", saveScore);
    bind(el.clearBoardBtn, "click", clearBoard);

    if (el.options) {
      bind(el.options, "click", function (event) {
        var btn = event.target.closest ? event.target.closest(".option") : null;
        if (btn) answer(btn.getAttribute("data-part"), btn);
      });
    }
    bind(document, "keydown", function (event) {
      if (!state.running || state.locked || !el.options) return;
      var index = parseInt(event.key, 10);
      if (index >= 1 && index <= 4) {
        var btn = el.options.querySelector('[data-index="' + index + '"]');
        if (btn) answer(btn.getAttribute("data-part"), btn);
      }
    });

    renderBoard();
    updateHud();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
