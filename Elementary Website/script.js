const words = ["great stories.", "strong grammar.", "creative writing.", "confident speaking."];
const typingTarget = document.getElementById("typing-text");

if (typingTarget) {
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  function typeLoop() {
    const currentWord = words[wordIndex];

    if (!deleting) {
      typingTarget.textContent = currentWord.slice(0, charIndex + 1);
      charIndex += 1;

      if (charIndex === currentWord.length) {
        deleting = true;
        setTimeout(typeLoop, 1200);
        return;
      }
    } else {
      typingTarget.textContent = currentWord.slice(0, charIndex - 1);
      charIndex -= 1;

      if (charIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
      }
    }

    setTimeout(typeLoop, deleting ? 45 : 90);
  }

  typeLoop();
}

function setupNavDropdowns() {
  const dropdowns = Array.from(document.querySelectorAll(".nav-dropdown"));

  if (!dropdowns.length) {
    return;
  }

  function closeOthers(activeDropdown) {
    dropdowns.forEach((dropdown) => {
      if (dropdown !== activeDropdown) {
        dropdown.removeAttribute("open");
      }
    });
  }

  dropdowns.forEach((dropdown) => {
    const summary = dropdown.querySelector("summary");

    if (!summary) {
      return;
    }

    summary.addEventListener("click", (event) => {
      event.preventDefault();
      const isOpen = dropdown.hasAttribute("open");

      closeOthers(dropdown);

      if (isOpen) {
        dropdown.removeAttribute("open");
      } else {
        dropdown.setAttribute("open", "");
      }
    });

    dropdown.querySelectorAll(".nav-dropdown__menu a").forEach((link) => {
      link.addEventListener("click", () => {
        dropdown.removeAttribute("open");
      });
    });
  });

  document.addEventListener("click", (event) => {
    const clickedInsideDropdown = dropdowns.some((dropdown) => dropdown.contains(event.target));

    if (!clickedInsideDropdown) {
      dropdowns.forEach((dropdown) => dropdown.removeAttribute("open"));
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      dropdowns.forEach((dropdown) => dropdown.removeAttribute("open"));
    }
  });
}

function pulseScore(scoreElement) {
  const scoreboard = scoreElement?.closest(".game-scoreboard");

  if (!scoreboard) {
    return;
  }

  scoreboard.classList.remove("score-pop");
  void scoreboard.offsetWidth;
  scoreboard.classList.add("score-pop");
}

function setFeedbackState(element, message, type) {
  if (!element) {
    return;
  }

  element.textContent = message;
  element.classList.remove("is-good", "is-bad");

  if (type === "good") {
    element.classList.add("is-good");
  } else if (type === "bad") {
    element.classList.add("is-bad");
  }
}

function setupMovableCharacters() {
  const characters = Array.from(document.querySelectorAll(".game-character"));

  characters.forEach((character) => {
    const container = character.closest(".game-stage");

    if (!container) {
      return;
    }

    character.tabIndex = 0;
    character.setAttribute("role", "button");
    character.setAttribute("aria-label", "Movable mascot");

    let startX = 0;
    let startY = 0;
    let originX = 0;
    let originY = 0;
    let offsetX = 0;
    let offsetY = 0;
    let dragging = false;
    let activePointerId = null;

    function clamp(value, min, max) {
      return Math.min(max, Math.max(min, value));
    }

    function limits() {
      const maxX = Math.max(8, container.clientWidth - character.offsetWidth - 8);
      const maxY = Math.max(8, container.clientHeight - character.offsetHeight - 8);

      return { minX: 8, minY: 8, maxX, maxY };
    }

    function applyPosition() {
      const { minX, minY, maxX, maxY } = limits();
      offsetX = clamp(offsetX, minX, maxX);
      offsetY = clamp(offsetY, minY, maxY);
      character.style.right = "auto";
      character.style.left = `${offsetX}px`;
      character.style.top = `${offsetY}px`;
    }

    function readInitialPosition() {
      if (getComputedStyle(character).position !== "absolute") {
        return;
      }

      const containerRect = container.getBoundingClientRect();
      const characterRect = character.getBoundingClientRect();
      offsetX = characterRect.left - containerRect.left;
      offsetY = characterRect.top - containerRect.top;
      applyPosition();
    }

    function onPointerDown(event) {
      if (getComputedStyle(character).position !== "absolute") {
        return;
      }

      dragging = true;
      activePointerId = event.pointerId;
      startX = event.clientX;
      startY = event.clientY;
      originX = offsetX;
      originY = offsetY;
      character.classList.add("is-dragging");
      character.setPointerCapture(activePointerId);
      event.preventDefault();
    }

    function onPointerMove(event) {
      if (!dragging || event.pointerId !== activePointerId) {
        return;
      }

      offsetX = originX + (event.clientX - startX);
      offsetY = originY + (event.clientY - startY);
      applyPosition();
    }

    function stopDragging(event) {
      if (event.pointerId !== activePointerId) {
        return;
      }

      dragging = false;
      character.classList.remove("is-dragging");
      character.releasePointerCapture(activePointerId);
      activePointerId = null;
    }

    character.addEventListener("pointerdown", onPointerDown);
    character.addEventListener("pointermove", onPointerMove);
    character.addEventListener("pointerup", stopDragging);
    character.addEventListener("pointercancel", stopDragging);

    character.addEventListener("keydown", (event) => {
      if (getComputedStyle(character).position !== "absolute") {
        return;
      }

      const step = event.shiftKey ? 26 : 14;
      const keys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

      if (!keys.includes(event.key)) {
        return;
      }

      event.preventDefault();

      if (event.key === "ArrowUp") {
        offsetY -= step;
      } else if (event.key === "ArrowDown") {
        offsetY += step;
      } else if (event.key === "ArrowLeft") {
        offsetX -= step;
      } else if (event.key === "ArrowRight") {
        offsetX += step;
      }

      applyPosition();
    });

    window.addEventListener("resize", () => {
      if (getComputedStyle(character).position === "absolute") {
        applyPosition();
      }
    });

    readInitialPosition();
  });
}

const wordMatchData = [
  { word: "brave", choices: ["scared", "happy", "not afraid"], answer: "not afraid" },
  { word: "tiny", choices: ["very small", "very loud", "very fast"], answer: "very small" },
  { word: "forest", choices: ["a place with many trees", "a small toy", "a school bag"], answer: "a place with many trees" },
  { word: "shout", choices: ["to speak loudly", "to sleep", "to read quietly"], answer: "to speak loudly" }
];

const spellingData = [
  { clue: "A place where we borrow books.", answer: "library" },
  { clue: "You use this to write on paper.", answer: "pencil" },
  { clue: "A story you read in a book.", answer: "chapter" },
  { clue: "The opposite of night.", answer: "day" }
];

const jumbleData = [
  { scrambled: "OBKO", answer: "book" },
  { scrambled: "WROD", answer: "word" },
  { scrambled: "RITEW", answer: "write" },
  { scrambled: "DERA", answer: "read" },
  { scrambled: "EPLSL", answer: "spell" }
];

function setupWordMatchPage() {
  const wordTarget = document.getElementById("word-match-word");
  const choicesTarget = document.getElementById("word-match-choices");
  const wordFeedback = document.getElementById("word-match-feedback");
  const wordNext = document.getElementById("word-match-next");
  const wordScore = document.getElementById("word-match-score");

  if (!wordTarget || !choicesTarget || !wordFeedback || !wordNext || !wordScore) {
    return;
  }

  let wordIndex = 0;
  let score = 0;

  function renderWordMatch() {
    const current = wordMatchData[wordIndex];
    wordTarget.textContent = current.word;
    setFeedbackState(wordFeedback, "", "");
    choicesTarget.innerHTML = "";

    current.choices.forEach((choice) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "choice-btn";
      button.textContent = choice;

      button.addEventListener("click", () => {
        const allButtons = choicesTarget.querySelectorAll(".choice-btn");
        allButtons.forEach((item) => {
          item.disabled = true;
          if (item.textContent === current.answer) {
            item.classList.add("correct");
          }
        });

        if (choice === current.answer) {
          score += 1;
          wordScore.textContent = String(score);
          pulseScore(wordScore);
          button.classList.add("correct");
          setFeedbackState(wordFeedback, "Great job. That is correct.", "good");
        } else {
          button.classList.add("wrong");
          setFeedbackState(wordFeedback, "Nice try. The correct answer is highlighted.", "bad");
        }
      });

      choicesTarget.appendChild(button);
    });
  }

  wordNext.addEventListener("click", () => {
    wordIndex = (wordIndex + 1) % wordMatchData.length;
    renderWordMatch();
  });

  renderWordMatch();
}

function setupSpellingPage() {
  const spellingClue = document.getElementById("spelling-clue");
  const spellingInput = document.getElementById("spelling-input");
  const spellingHear = document.getElementById("spelling-hear");
  const spellingCheck = document.getElementById("spelling-check");
  const spellingNext = document.getElementById("spelling-next");
  const spellingFeedback = document.getElementById("spelling-feedback");
  const spellingScore = document.getElementById("spelling-score");

  if (!spellingClue || !spellingInput || !spellingHear || !spellingCheck || !spellingNext || !spellingFeedback || !spellingScore) {
    return;
  }

  let spellingIndex = 0;
  let score = 0;
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  function speakCurrentWord() {
    if (!canSpeak) {
      setFeedbackState(spellingFeedback, "Text-to-speech is not available in this browser.", "bad");
      return;
    }

    const current = spellingData[spellingIndex];
    const utterance = new SpeechSynthesisUtterance(current.answer);
    utterance.lang = "en-US";
    utterance.rate = 0.85;
    utterance.pitch = 1;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setFeedbackState(spellingFeedback, "Listen and type the word you heard.", "good");
  }

  function renderSpelling() {
    const current = spellingData[spellingIndex];
    spellingClue.textContent = current.clue;
    spellingInput.value = "";
    setFeedbackState(spellingFeedback, "", "");
  }

  spellingCheck.addEventListener("click", () => {
    const current = spellingData[spellingIndex];
    const answer = spellingInput.value.trim().toLowerCase();

    if (answer === current.answer) {
      score += 1;
      spellingScore.textContent = String(score);
      pulseScore(spellingScore);
      setFeedbackState(spellingFeedback, "Correct. Well done.", "good");
    } else {
      setFeedbackState(spellingFeedback, `Try again. The word starts with "${current.answer.charAt(0).toUpperCase()}".`, "bad");
    }
  });

  spellingHear.addEventListener("click", () => {
    speakCurrentWord();
  });

  spellingInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      spellingCheck.click();
    }
  });

  spellingNext.addEventListener("click", () => {
    spellingIndex = (spellingIndex + 1) % spellingData.length;
    renderSpelling();
  });

  renderSpelling();
}

function setupJumblePage() {
  const jumbleWord = document.getElementById("jumble-word");
  const jumbleInput = document.getElementById("jumble-input");
  const jumbleCheck = document.getElementById("jumble-check");
  const jumbleNext = document.getElementById("jumble-next");
  const jumbleFeedback = document.getElementById("jumble-feedback");
  const jumbleScore = document.getElementById("jumble-score");

  if (!jumbleWord || !jumbleInput || !jumbleCheck || !jumbleNext || !jumbleFeedback || !jumbleScore) {
    return;
  }

  let jumbleIndex = 0;
  let score = 0;

  function renderJumble() {
    const current = jumbleData[jumbleIndex];
    jumbleWord.textContent = current.scrambled;
    jumbleInput.value = "";
    setFeedbackState(jumbleFeedback, "", "");
  }

  jumbleCheck.addEventListener("click", () => {
    const current = jumbleData[jumbleIndex];
    const answer = jumbleInput.value.trim().toLowerCase();

    if (answer === current.answer) {
      score += 1;
      jumbleScore.textContent = String(score);
      pulseScore(jumbleScore);
      setFeedbackState(jumbleFeedback, "Excellent. You fixed the jumbled word.", "good");
    } else {
      setFeedbackState(jumbleFeedback, "Almost. Look at the letters and try again.", "bad");
    }
  });

  jumbleInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      jumbleCheck.click();
    }
  });

  jumbleNext.addEventListener("click", () => {
    jumbleIndex = (jumbleIndex + 1) % jumbleData.length;
    renderJumble();
  });

  renderJumble();
}

function setupEnglishQuestPage() {
  const levelEl = document.getElementById("quest-level");
  const scoreEl = document.getElementById("quest-score");
  const bestEl = document.getElementById("quest-best");
  const starsEl = document.getElementById("quest-stars");
  const streakEl = document.getElementById("quest-streak");
  const livesEl = document.getElementById("quest-lives");
  const timerEl = document.getElementById("quest-timer");
  const missionEl = document.getElementById("quest-mission");
  const progressBar = document.getElementById("quest-progress-bar");
  const mapEl = document.getElementById("quest-map");
  const typeEl = document.getElementById("quest-type");
  const questionEl = document.getElementById("quest-question");
  const optionsEl = document.getElementById("quest-options");
  const inputWrap = document.getElementById("quest-input-wrap");
  const inputEl = document.getElementById("quest-input");
  const hearBtn = document.getElementById("quest-hear");
  const checkBtn = document.getElementById("quest-check");
  const nextBtn = document.getElementById("quest-next");
  const restartBtn = document.getElementById("quest-restart");
  const feedbackEl = document.getElementById("quest-feedback");

  if (
    !levelEl || !scoreEl || !bestEl || !starsEl || !streakEl || !livesEl || !timerEl || !missionEl || !progressBar || !mapEl || !typeEl || !questionEl || !optionsEl
    || !inputWrap || !inputEl || !hearBtn || !checkBtn || !nextBtn || !restartBtn || !feedbackEl
  ) {
    return;
  }

  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const saveKey = "english-quest-progress-v1";
  const stageData = {
    1: [
      { mode: "choice", type: "Word Meaning", prompt: 'Choose the word that means "very small".', choices: ["huge", "tiny", "loud"], answer: "tiny" },
      { mode: "choice", type: "Vocabulary", prompt: 'Which word means "not afraid"?', choices: ["brave", "angry", "sleepy"], answer: "brave" },
      { mode: "type", type: "Spelling", prompt: "Type the word for a place where we borrow books.", answer: "library", speak: "library" },
      { mode: "choice", type: "Vocabulary", prompt: 'Choose a synonym for "happy".', choices: ["glad", "sad", "cold"], answer: "glad" },
      { mode: "choice", type: "Word Families", prompt: "Which word belongs to the -at family?", choices: ["hat", "hen", "hop"], answer: "hat" },
      { mode: "type", type: "Spelling", prompt: "Type the opposite of night.", answer: "day", speak: "day" }
    ],
    2: [
      { mode: "choice", type: "Grammar", prompt: "Pick the correct sentence.", choices: ["She are happy.", "She is happy.", "She am happy."], answer: "She is happy." },
      { mode: "choice", type: "Pronouns", prompt: 'Which word can replace "Maria"?', choices: ["he", "she", "it"], answer: "she" },
      { mode: "type", type: "Verb", prompt: "Type the action word in this sentence: The cat jumps.", answer: "jumps" },
      { mode: "choice", type: "Punctuation", prompt: "Which punctuation ends a question?", choices: [".", "?", ","], answer: "?" },
      { mode: "choice", type: "Nouns", prompt: "Which word is a naming word?", choices: ["run", "school", "quickly"], answer: "school" },
      { mode: "type", type: "Grammar", prompt: 'Type the missing word: "They ___ kind."', answer: "are" }
    ],
    3: [
      { mode: "choice", type: "Reading Skill", prompt: "What is the main idea of a story?", choices: ["A small detail", "What the story is mostly about", "The story title only"], answer: "What the story is mostly about" },
      { mode: "choice", type: "Comprehension", prompt: "If a story says it was raining, what weather is it?", choices: ["sunny", "rainy", "windy"], answer: "rainy" },
      { mode: "choice", type: "Sequencing", prompt: "What comes first in a story?", choices: ["Ending", "Beginning", "Middle"], answer: "Beginning" },
      { mode: "type", type: "Comprehension", prompt: 'Type one WH-question word: "who, what, where, when, why, or how"', answer: "what", alternatives: ["who", "where", "when", "why", "how"] },
      { mode: "choice", type: "Details", prompt: "Details in a story help us understand the...", choices: ["title only", "important parts", "page number"], answer: "important parts" },
      { mode: "type", type: "Sentence", prompt: 'Type the correct first word for a sentence: "__ like to read."', answer: "i" }
    ],
    4: [
      { mode: "choice", type: "Boss Mix", prompt: "Choose the correct sentence.", choices: ["He play outside.", "He plays outside.", "He playing outside."], answer: "He plays outside." },
      { mode: "type", type: "Boss Spelling", prompt: 'Type the word for "letters arranged into meaning".', answer: "word", speak: "word" },
      { mode: "choice", type: "Boss Reading", prompt: "Main idea means...", choices: ["small fact", "what the text is mostly about", "author name"], answer: "what the text is mostly about" },
      { mode: "choice", type: "Boss Grammar", prompt: 'Pick correct pronoun for "Ben and Carlo".', choices: ["he", "they", "she"], answer: "they" },
      { mode: "type", type: "Boss Verb", prompt: 'Type the action word: "Birds fly high."', answer: "fly" },
      { mode: "choice", type: "Final Challenge", prompt: 'Choose a synonym for "fast".', choices: ["quick", "slow", "late"], answer: "quick" }
    ]
  };
  const stageCount = 4;
  let profile = {
    bestXP: 0,
    stars: 0,
    unlockedStage: 1,
    stageBest: { 1: 0, 2: 0, 3: 0, 4: 0 }
  };

  try {
    const saved = window.localStorage.getItem(saveKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === "object") {
        profile = {
          bestXP: Number(parsed.bestXP) || 0,
          stars: Number(parsed.stars) || 0,
          unlockedStage: Math.min(stageCount, Math.max(1, Number(parsed.unlockedStage) || 1)),
          stageBest: {
            1: Number(parsed.stageBest?.[1]) || 0,
            2: Number(parsed.stageBest?.[2]) || 0,
            3: Number(parsed.stageBest?.[3]) || 0,
            4: Number(parsed.stageBest?.[4]) || 0
          }
        };
      }
    }
  } catch (_error) {
    // Ignore broken local storage payload and continue with defaults.
  }

  let stage = 1;
  let questions = stageData[1];
  let index = 0;
  let score = 0;
  let streak = 0;
  let lives = 3;
  let timer = 25;
  let timerId = null;
  let selected = "";
  let checked = false;
  let gameOver = false;

  function normalize(value) {
    return value.trim().toLowerCase();
  }

  function saveProfile() {
    try {
      window.localStorage.setItem(saveKey, JSON.stringify(profile));
    } catch (_error) {
      // Ignore storage failure.
    }
  }

  function stopTimer() {
    if (timerId) {
      window.clearInterval(timerId);
      timerId = null;
    }
  }

  function startTimer() {
    stopTimer();
    timer = 25;
    timerEl.textContent = String(timer);
    timerId = window.setInterval(() => {
      timer -= 1;
      timerEl.textContent = String(Math.max(0, timer));
      if (timer <= 0) {
        stopTimer();
        if (!checked && !gameOver) {
          checked = true;
          lives = Math.max(0, lives - 1);
          streak = 0;
          setFeedbackState(feedbackEl, "Time is up. You lost 1 life.", "bad");
          if (lives <= 0) {
            gameOver = true;
            nextBtn.disabled = true;
            checkBtn.disabled = true;
            hearBtn.disabled = true;
            setFeedbackState(feedbackEl, "Game over. Click Restart to try this stage again.", "bad");
          }
          updateHud();
        }
      }
    }, 1000);
  }

  function updateMap() {
    mapEl.querySelectorAll(".quest-map__node").forEach((node) => {
      const nodeStage = Number(node.getAttribute("data-stage"));
      node.classList.toggle("active", nodeStage === stage);
      node.classList.toggle("locked", nodeStage > profile.unlockedStage);
      node.classList.toggle("done", (profile.stageBest[nodeStage] || 0) >= 40);
      node.disabled = nodeStage > profile.unlockedStage;
    });
  }

  function updateHud() {
    levelEl.textContent = String(stage);
    scoreEl.textContent = String(score);
    bestEl.textContent = String(profile.bestXP);
    starsEl.textContent = String(profile.stars);
    streakEl.textContent = String(streak);
    livesEl.textContent = String(lives);
    missionEl.textContent = `${index + 1}/${questions.length}`;

    const progress = ((index + (checked ? 1 : 0)) / questions.length) * 100;
    progressBar.style.width = `${Math.min(100, Math.max(0, progress))}%`;
    updateMap();
  }

  function renderChoices(question) {
    optionsEl.innerHTML = "";
    selected = "";

    if (question.mode !== "choice") {
      return;
    }

    question.choices.forEach((choice) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quest-option";
      btn.textContent = choice;

      btn.addEventListener("click", () => {
        if (checked || gameOver) {
          return;
        }

        selected = choice;
        optionsEl.querySelectorAll(".quest-option").forEach((item) => item.classList.remove("selected"));
        btn.classList.add("selected");
      });

      optionsEl.appendChild(btn);
    });
  }

  function renderQuestion() {
    const question = questions[index];
    checked = false;
    setFeedbackState(feedbackEl, "", "");
    typeEl.textContent = question.type;
    questionEl.textContent = question.prompt;
    inputEl.value = "";
    nextBtn.disabled = false;

    if (question.mode === "type") {
      inputWrap.classList.remove("hidden");
    } else {
      inputWrap.classList.add("hidden");
    }

    renderChoices(question);
    updateHud();
    startTimer();
  }

  function currentAnswer() {
    const question = questions[index];
    if (question.mode === "choice") {
      return selected;
    }
    return inputEl.value;
  }

  function isCorrect(question, answerValue) {
    const answer = normalize(answerValue);
    if (normalize(question.answer) === answer) {
      return true;
    }

    if (Array.isArray(question.alternatives)) {
      return question.alternatives.some((item) => normalize(item) === answer);
    }

    return false;
  }

  function checkCurrentQuestion() {
    if (checked || gameOver) {
      return;
    }

    const question = questions[index];
    const answer = currentAnswer();

    if (!answer.trim()) {
      setFeedbackState(feedbackEl, "Select or type an answer first.", "bad");
      return;
    }

    checked = true;
    stopTimer();

    if (isCorrect(question, answer)) {
      score += 10;
      streak += 1;
      pulseScore(scoreEl);
      setFeedbackState(feedbackEl, "Correct. +10 XP", "good");
    } else {
      streak = 0;
      lives -= 1;
      setFeedbackState(feedbackEl, `Not correct. Correct answer: ${question.answer}`, "bad");
    }

    if (question.mode === "choice") {
      optionsEl.querySelectorAll(".quest-option").forEach((item) => {
        if (item.textContent === question.answer) {
          item.classList.add("correct");
        } else if (item.textContent === selected) {
          item.classList.add("wrong");
        }
      });
    }

    if (lives <= 0) {
      gameOver = true;
      lives = 0;
      setFeedbackState(feedbackEl, "Game over. Click Restart to try again.", "bad");
      nextBtn.disabled = true;
      checkBtn.disabled = true;
      hearBtn.disabled = true;
    }

    updateHud();
  }

  function finalizeStage() {
    const passed = score >= 40;

    profile.bestXP = Math.max(profile.bestXP, score);
    profile.stageBest[stage] = Math.max(profile.stageBest[stage], score);

    if (passed) {
      const starsEarned = lives >= 3 ? 3 : lives === 2 ? 2 : 1;
      profile.stars += starsEarned;
      if (stage < stageCount) {
        profile.unlockedStage = Math.max(profile.unlockedStage, stage + 1);
      }
      setFeedbackState(
        feedbackEl,
        `Stage complete. Score ${score}. You earned ${starsEarned} star${starsEarned > 1 ? "s" : ""}.`,
        "good"
      );
    } else {
      setFeedbackState(feedbackEl, `Stage finished with ${score} XP. Reach at least 40 XP to unlock the next stage.`, "bad");
    }

    saveProfile();
    checkBtn.disabled = true;
    hearBtn.disabled = true;
    nextBtn.disabled = true;
    updateHud();
  }

  function goNext() {
    if (gameOver) {
      return;
    }

    if (!checked) {
      setFeedbackState(feedbackEl, "Check your answer before moving to the next mission.", "bad");
      return;
    }

    if (index >= questions.length - 1) {
      stopTimer();
      finalizeStage();
      return;
    }

    index += 1;
    renderQuestion();
  }

  function speakPrompt() {
    if (!canSpeak) {
      setFeedbackState(feedbackEl, "Text-to-speech is not available in this browser.", "bad");
      return;
    }

    const question = questions[index];
    const toSpeak = question.speak || question.prompt;
    const utterance = new SpeechSynthesisUtterance(toSpeak);
    utterance.lang = "en-US";
    utterance.rate = 0.88;
    utterance.pitch = 1;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  }

  function restartQuest() {
    stopTimer();
    index = 0;
    score = 0;
    streak = 0;
    lives = 3;
    selected = "";
    checked = false;
    gameOver = false;
    nextBtn.disabled = false;
    checkBtn.disabled = false;
    hearBtn.disabled = false;
    questions = stageData[stage];
    renderQuestion();
  }

  function setStage(nextStage) {
    if (nextStage > profile.unlockedStage) {
      return;
    }
    stage = nextStage;
    questions = stageData[stage];
    restartQuest();
  }

  mapEl.querySelectorAll(".quest-map__node").forEach((node) => {
    node.addEventListener("click", () => {
      const targetStage = Number(node.getAttribute("data-stage"));
      setStage(targetStage);
    });
  });

  checkBtn.addEventListener("click", checkCurrentQuestion);
  nextBtn.addEventListener("click", goNext);
  hearBtn.addEventListener("click", speakPrompt);
  restartBtn.addEventListener("click", restartQuest);

  inputEl.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      checkCurrentQuestion();
    }
  });

  window.addEventListener("beforeunload", () => {
    stopTimer();
  });

  stage = profile.unlockedStage;
  questions = stageData[stage];
  renderQuestion();
}

setupWordMatchPage();
setupSpellingPage();
setupJumblePage();
setupNavDropdowns();
setupMovableCharacters();
setupEnglishQuestPage();
