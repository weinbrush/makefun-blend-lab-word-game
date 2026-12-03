/* Blend Lab — game logic.
   10 rounds, 20 seconds each. Pick the real blend from 4 tubes.
   Correct: 100 points + 5 per second left + streak bonus. Wrong or
   timeout: the lab grows a mutant word. */
const ROUNDS = 10;
const TIME_PER_ROUND = 20;

const $ = (id) => document.getElementById(id);
const screens = { start: $("screen-start"), play: $("screen-play"), result: $("screen-result") };

let deck = [];
let round = 0;
let score = 0;
let correctCount = 0;
let streak = 0;
let bestStreak = 0;
let timer = null;
let secondsLeft = TIME_PER_ROUND;
let accepting = false;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function show(name) {
  for (const key of Object.keys(screens)) screens[key].classList.toggle("hidden", key !== name);
}

function startGame() {
  deck = shuffle(PUZZLES).slice(0, ROUNDS);
  round = 0; score = 0; correctCount = 0; streak = 0; bestStreak = 0;
  show("play");
  nextRound();
}

function nextRound() {
  const p = deck[round];
  $("hud-round").textContent = `Round ${round + 1} / ${ROUNDS}`;
  $("hud-score").textContent = `Score ${score}`;
  $("hud-streak").textContent = `Streak ${streak} 🔥`;
  $("definition").textContent = p.def;
  const fb = $("feedback");
  fb.textContent = "";
  fb.className = "feedback";
  $("btn-next").classList.add("hidden");
  const options = shuffle([p.answer, ...p.fakes]);
  const box = $("options");
  box.innerHTML = "";
  options.forEach((word, i) => {
    const btn = document.createElement("button");
    btn.className = "opt";
    btn.innerHTML = `<span class="key">press ${i + 1}</span>${word}`;
    btn.addEventListener("click", () => choose(btn, word));
    box.appendChild(btn);
  });
  accepting = true;
  secondsLeft = TIME_PER_ROUND;
  $("timer-fill").style.width = "100%";
  clearInterval(timer);
  timer = setInterval(() => {
    secondsLeft -= 1;
    $("timer-fill").style.width = `${Math.max(0, secondsLeft / TIME_PER_ROUND * 100)}%`;
    if (secondsLeft <= 0) timeUp();
  }, 1000);
}

function stopTimer() { clearInterval(timer); timer = null; }

function revealCorrect() {
  const p = deck[round];
  for (const btn of $("options").children) {
    btn.disabled = true;
    if (btn.textContent.includes(p.answer)) btn.classList.add("correct");
  }
}

function choose(btn, word) {
  if (!accepting) return;
  accepting = false;
  stopTimer();
  const p = deck[round];
  const fb = $("feedback");
  if (word === p.answer) {
    const gained = 100 + secondsLeft * 5 + (streak >= 2 ? 25 : 0);
    score += gained;
    correctCount += 1;
    streak += 1;
    bestStreak = Math.max(bestStreak, streak);
    btn.classList.add("correct");
    fb.textContent = `Correct! ${p.parts[0]} + ${p.parts[1]} = ${p.answer}. +${gained} points.`;
    fb.className = "feedback good";
  } else {
    streak = 0;
    btn.classList.add("wrong");
    revealCorrect();
    fb.textContent = `Mutant alert! "${word}" escaped the lab. The real blend is ${p.answer} (${p.parts[0]} + ${p.parts[1]}).`;
    fb.className = "feedback bad";
  }
  for (const b of $("options").children) b.disabled = true;
  $("hud-score").textContent = `Score ${score}`;
  $("hud-streak").textContent = `Streak ${streak} 🔥`;
  $("btn-next").classList.remove("hidden");
  $("btn-next").textContent = round + 1 >= ROUNDS ? "See lab report →" : "Next round →";
}

function timeUp() {
  if (!accepting) return;
  accepting = false;
  stopTimer();
  const p = deck[round];
  streak = 0;
  revealCorrect();
  const fb = $("feedback");
  fb.textContent = `Time's up! The flask went cold. The real blend was ${p.answer} (${p.parts[0]} + ${p.parts[1]}).`;
  fb.className = "feedback bad";
  for (const b of $("options").children) b.disabled = true;
  $("hud-streak").textContent = `Streak 0 🔥`;
  $("btn-next").classList.remove("hidden");
  $("btn-next").textContent = round + 1 >= ROUNDS ? "See lab report →" : "Next round →";
}

function advance() {
  round += 1;
  if (round >= ROUNDS) showResults();
  else nextRound();
}

function rankFor() {
  if (correctCount === 10) return "🏆 Master Blender — the lab bows to you!";
  if (correctCount >= 8) return "🥇 Senior Word Scientist";
  if (correctCount >= 6) return "🥈 Lab Technician, first class";
  if (correctCount >= 4) return "🥉 Junior Blender — keep stirring";
  return "🧫 Lab Intern — the mutants respect your effort";
}

function showResults() {
  show("result");
  $("result-score").textContent = `Score: ${score}`;
  $("result-detail").textContent = `${correctCount} of ${ROUNDS} blends correct · best streak ${bestStreak}`;
  $("result-rank").textContent = rankFor();
}

$("btn-start").addEventListener("click", startGame);
$("btn-again").addEventListener("click", startGame);
$("btn-next").addEventListener("click", advance);
document.addEventListener("keydown", (e) => {
  if (screens.play.classList.contains("hidden")) return;
  if (accepting && ["1", "2", "3", "4"].includes(e.key)) {
    const btn = $("options").children[Number(e.key) - 1];
    if (btn) btn.click();
  } else if (!accepting && e.key === "Enter" && !$("btn-next").classList.contains("hidden")) {
    advance();
  }
});
