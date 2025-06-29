let timerStarted = false;
let timer = null;

document.addEventListener("DOMContentLoaded", function () {
  // Load years
  fetch("get_years.php")
    .then(res => res.json())
    .then(data => {
      const yearDropdown = document.getElementById("yearDropdown");
      data.forEach(year => {
        const opt = document.createElement("option");
        opt.value = year;
        opt.textContent = year;
        yearDropdown.appendChild(opt);
      });
    });

  // Load months
  document.getElementById("yearDropdown").addEventListener("change", function () {
    const year = this.value;
    const monthDropdown = document.getElementById("monthDropdown");
    const exerciseDropdown = document.getElementById("exerciseDropdown");

    monthDropdown.disabled = true;
    exerciseDropdown.disabled = true;
    document.getElementById("loadPassageBtn").disabled = true;

    fetch(`get_months.php?year=${year}`)
      .then(res => res.json())
      .then(data => {
        monthDropdown.innerHTML = '<option value="">-- Select Month --</option>';
        data.forEach(month => {
          const opt = document.createElement("option");
          opt.value = month;
          opt.textContent = month;
          monthDropdown.appendChild(opt);
        });
        monthDropdown.disabled = false;
      });
  });

  // Load exercises
  document.getElementById("monthDropdown").addEventListener("change", function () {
    const year = document.getElementById("yearDropdown").value;
    const month = this.value;
    const exerciseDropdown = document.getElementById("exerciseDropdown");

    fetch(`get_exercises.php?year=${year}&month=${month}`)
      .then(res => res.json())
      .then(data => {
        exerciseDropdown.innerHTML = '<option value="">-- Select Exercise --</option>';
        data.forEach(ex => {
          const opt = document.createElement("option");
          opt.value = ex;
          opt.textContent = "Exercise " + ex;
          exerciseDropdown.appendChild(opt);
        });
        exerciseDropdown.disabled = false;
      });
  });

  // Enable load button
  document.getElementById("exerciseDropdown").addEventListener("change", function () {
    document.getElementById("loadPassageBtn").disabled = !this.value;
  });

  // Load passage
  document.getElementById("loadPassageBtn").addEventListener("click", function () {
    const year = document.getElementById("yearDropdown").value;
    const month = document.getElementById("monthDropdown").value;
    const exercise = document.getElementById("exerciseDropdown").value;

    fetch(`get_passage.php?year=${year}&month=${month}&exercise=${exercise}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          const passage = data.passage;
          localStorage.setItem("examinerText", passage);
          document.getElementById("originalPassage").textContent = passage;
          document.getElementById("step1").style.display = "none";
          document.getElementById("step2").style.display = "block";
        } else {
          alert("Failed to load passage. Please try again.");
        }
      });
  });

  // Voice dropdown setup
  const voiceSelect = document.getElementById("voiceSelect");

  function populateVoicesWithRetry(retries = 15, delay = 300) {
    const voices = speechSynthesis.getVoices();
    if (voices.length) {
      voiceSelect.innerHTML = "";
      voices.forEach(voice => {
        const option = document.createElement("option");
        option.value = voice.name;
        option.textContent = `${voice.name} (${voice.lang})`;
        voiceSelect.appendChild(option);
      });

      const indianVoice = voices.find(v => v.lang === "en-IN");
      if (indianVoice) {
        voiceSelect.value = indianVoice.name;
      }
    } else if (retries > 0) {
      setTimeout(() => populateVoicesWithRetry(retries - 1, delay), delay);
    } else {
      voiceSelect.innerHTML = "<option disabled>No voices found</option>";
    }
  }

  populateVoicesWithRetry();
  document.body.addEventListener("click", () => {
    if (!voiceSelect.options.length) {
      populateVoicesWithRetry();
    }
  }, { once: true });

  speechSynthesis.onvoiceschanged = () => {
    populateVoicesWithRetry();
  };

  document.getElementById("startListeningBtn").addEventListener("click", startListening);
  document.getElementById("submitBtn").addEventListener("click", checkTyping);

  // Start countdown only if time is selected and user starts typing
  document.getElementById("userTypedText").addEventListener("keydown", function () {
    if (!timerStarted) {
      const timeValue = document.getElementById("timeSelect").value;
      if (!timeValue) {
        alert("Please select a time duration before typing.");
        this.blur();
        return;
      }
      const seconds = parseInt(timeValue) * 60;
      startCountdownTimer(seconds);
      timerStarted = true;
    }
  });
});

function startListening() {
  const passage = document.getElementById("originalPassage").textContent;
  const speed = parseInt(document.getElementById("speedOption").value);
  const selectedVoiceName = document.getElementById("voiceSelect").value;
  const timeValue = document.getElementById("timeSelect").value;

  if (!passage.trim()) {
    alert("No passage loaded.");
    return;
  }

  if (!timeValue) {
    alert("Please select a time duration before starting.");
    return;
  }

  const utterance = new SpeechSynthesisUtterance(passage);
  utterance.rate = speed / 100;

  const voices = speechSynthesis.getVoices();
  const selectedVoice = voices.find(voice => voice.name === selectedVoiceName);
  if (selectedVoice) {
    utterance.voice = selectedVoice;
  }

  speechSynthesis.cancel();
  speechSynthesis.speak(utterance);

  document.getElementById("step2").style.display = "none";
  document.getElementById("step3").style.display = "block";
}

function startCountdownTimer(durationInSeconds) {
  const timerElement = document.getElementById("countdownDisplay");
  let remaining = durationInSeconds;

  function updateTimerDisplay() {
    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;
    timerElement.textContent = `Time Remaining: ${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }

  updateTimerDisplay();

  timer = setInterval(() => {
    remaining--;
    updateTimerDisplay();

    if (remaining <= 0) {
      clearInterval(timer);
      alert("Time's up! Submitting your attempt...");
      checkTyping();
    }
  }, 1000);
}

function checkTyping() {
  const original = document.getElementById("originalPassage").textContent.trim();
  const typed = document.getElementById("userTypedText").value.trim();

  if (!typed) {
    alert("Please type the passage before submitting.");
    return;
  }

  localStorage.setItem("examinerText", original);
  localStorage.setItem("userTypedText", typed);

  const highlighted = highlightIncorrectWords(original, typed);
  localStorage.setItem("highlightedText", highlighted);

  window.location.href = "results.html";
}

function highlightIncorrectWords(original, typed) {
  const originalWords = original.trim().split(/\s+/);
  const typedWords = typed.trim().split(/\s+/);
  let result = "";

  let i = 0, j = 0;

  while (i < originalWords.length && j < typedWords.length) {
    const orig = originalWords[i];
    const typedWord = typedWords[j];
    const dist = levenshteinDistance(orig, typedWord);

    if (orig === typedWord) {
      result += `<span class="correct-word">${typedWord}</span> `;
      i++;
      j++;
    } else if (dist <= 2) {
      result += `<span class="incorrect-word">${typedWord}</span> `;
      i++;
      j++;
    } else {
      result += `<span class="incorrect-word" style = "color: red;">(${orig})</span> `;
      i++;
    }
  }

  while (i < originalWords.length) {
    result += `<span class="incorrect-word" style = "color: red;">(${originalWords[i]})</span> `;
    i++;
  }

  while (j < typedWords.length) {
    result += `<span class="incorrect-word">${typedWords[j]}</span> `;
    j++;
  }

  return result.trim();
}

function levenshteinDistance(a, b) {
  const matrix = [];

  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j - 1] + 1
        );
      }
    }
  }

  return matrix[b.length][a.length];
}
