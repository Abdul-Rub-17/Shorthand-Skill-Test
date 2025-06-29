let userPassage = ""; // Stores the user's passage
let countdownTimer;
let timerStarted = false;

// Function to start the typing test
function startTypingTest() {
    userPassage = document.getElementById("userPassage").value.trim();

    if (userPassage === "") {
        alert("Please enter a passage!");
        return;
    }

    // Hide Step 1 and show Step 2
    document.getElementById("step1").style.display = "none";
    document.getElementById("step2").style.display = "block";

    // Focus on the input field for typing
    const inpField = document.querySelector(".input-field");
    inpField.focus();

    inpField.addEventListener("input", function startTimerOnFirstInput() {
        if (!timerStarted) {
          timerStarted = true; // Prevent multiple timer starts
          startCountdownTimer();
          // Remove this listener after the timer has started
          inpField.removeEventListener("input", startTimerOnFirstInput);
        }
    });
}

function startCountdownTimer() {
    const timerElement = document.getElementById("timer");
    const durationValue = document.getElementById("timerOption").value;
    const durationMinutes = parseInt(durationValue);
    let timeRemaining = durationMinutes * 60; // Convert minutes to seconds
  
    // Update the timer display immediately
    updateCountdown();
  
    countdownTimer = setInterval(() => {
      timeRemaining--;
      updateCountdown();
  
      if (timeRemaining <= 0) {
        clearInterval(countdownTimer);
        alert("Time is up!");
        checkTyping(); // Auto-submit when time runs out
      }
    }, 1000);
  
    function updateCountdown() {
      let minutes = Math.floor(timeRemaining / 60);
      let seconds = timeRemaining % 60;
      timerElement.innerText = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    }
  }
  
  document.addEventListener("DOMContentLoaded", function () {
    const textarea = document.querySelector(".input-field");
    const ta = document.querySelector(".ipf") // Select the typing field

    textarea.addEventListener("keydown", function (event) {
        if (event.key === "Tab") {
            event.preventDefault(); // Prevent default tab behavior
            const start = this.selectionStart;
            const end = this.selectionEnd;

            // Insert a tab character at the cursor position
            this.value = this.value.substring(0, start) + "\t" + this.value.substring(end);

            // Move the cursor after the inserted tab
            this.selectionStart = this.selectionEnd = start + 1;
        }
    });
    
    ta.addEventListener("keydown", function (event) {
        if (event.key === "Tab") {
            event.preventDefault(); // Prevent default tab behavior
            const start = this.selectionStart;
            const end = this.selectionEnd;

            // Insert a tab character at the cursor position
            this.value = this.value.substring(0, start) + "\t" + this.value.substring(end);

            // Move the cursor after the inserted tab
            this.selectionStart = this.selectionEnd = start + 1;
        }
    });

    
});




function checkTyping() {

    if (countdownTimer) clearInterval(countdownTimer);
    const typedText = document.querySelector(".input-field").value.trim();
    const originalWords = userPassage.split(/\s+/); // Split original passage into words
    const typedWords = typedText.split(/\s+/); // Split typed passage into words

    if (!originalWords.length || !typedWords.length) {
        console.error("Both original and typed passages must contain words.");
        return;
    }

    let dp = Array(originalWords.length + 1)
        .fill(null)
        .map(() => Array(typedWords.length + 1).fill(0));

    for (let i = 0; i <= originalWords.length; i++) {
        for (let j = 0; j <= typedWords.length; j++) {
            if (i === 0) {
                dp[i][j] = j;
            } else if (j === 0) {
                dp[i][j] = i;
            } else if (originalWords[i - 1] === typedWords[j - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            } else {
                dp[i][j] =
                    1 +
                    Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]); // Delete, Insert, Replace
            }
        }
    }

    // Backtracking to find the differences
    let i = originalWords.length,
        j = typedWords.length;
    let resultHTML = "";

    while (i > 0 || j > 0) {
        if (i > 0 && j > 0 && originalWords[i - 1] === typedWords[j - 1]) {
            //  Correct word
            resultHTML = `<span class="correct-word">${typedWords[j - 1]}</span> ` + resultHTML;
            i--;
            j--;
        } else if (i > 0 && (j === 0 || dp[i][j] === dp[i - 1][j] + 1)) {
            //  **Missing word**
            resultHTML = `<span class="missing-word" style="color: orange; font-weight: bold;">${originalWords[i - 1]} </span> ` + resultHTML;
            i--;
        } else if (j > 0 && (i === 0 || dp[i][j] === dp[i][j - 1] + 1)) {
            //  **Extra word (not in original)**
            resultHTML = `<span class="incorrect-word" style="color: red; font-weight: bold;">${typedWords[j - 1]}</span> ` + resultHTML;
            j--;
        } else {
            //  **Incorrect word (Replaced)**
            resultHTML = `<span class="incorrect-word">${typedWords[j - 1]}</span> ` + resultHTML;
            i--;
            j--;
        }
    }

    // Store the result in localStorage for result page
    localStorage.setItem("examinerText", userPassage);
    localStorage.setItem("userTypedText", typedText);
    localStorage.setItem("highlightedText", resultHTML);

    // Redirect to results page
    window.location.href = "results.html";
}
