window.onload = function () {
  const originalPassage = localStorage.getItem("examinerText") || "";
  const typedText = localStorage.getItem("userTypedText") || "";

  if (!originalPassage || !typedText) {
    console.error("Missing passage data. Make sure you submitted the test.");
    document.getElementById("originalPassage").innerText = "Error: No passage found.";
    document.getElementById("typedPassage").innerText = "Error: No typed passage found.";
    return;
  }

  // Display original passage
  document.getElementById("originalPassage").innerText = originalPassage;

  // Highlight differences
  const highlightedText = highlightIncorrectWords(originalPassage, typedText);
  document.getElementById("typedPassage").innerHTML = highlightIncorrectWords(originalPassage, typedText);

  // Restart Button
  document.getElementById("restartBtn").addEventListener("click", function () {
    localStorage.clear();
    window.location.href = "index.html";
  });
};

// Highlight function
function levenshteinDistance(a, b) {
    const dp = Array(a.length + 1).fill(null).map(() =>
        Array(b.length + 1).fill(0)
    );

    for (let i = 0; i <= a.length; i++) dp[i][0] = i;
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            const cost = a[i - 1] === b[j - 1] ? 0 : 1;
            dp[i][j] = Math.min(
                dp[i - 1][j] + 1,     // Deletion
                dp[i][j - 1] + 1,     // Insertion
                dp[i - 1][j - 1] + cost // Substitution
            );
        }
    }

    return dp[a.length][b.length];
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

    // Handle leftover original words as missing
    while (i < originalWords.length) {
        result += `<span class="incorrect-word" style = "color: red;">(${originalWords[i]})</span> `;
        i++;
    }

    // Optionally: handle leftover typed words (extra)
    while (j < typedWords.length) {
        result += `<span class="incorrect-word">${typedWords[j]}</span> `;
        j++;
    }

    return result.trim();
}
