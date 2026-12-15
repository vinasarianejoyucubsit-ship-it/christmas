
const bgMusic = document.getElementById("bgMusic");
const openGift = document.getElementById("openGift");
const opening = document.getElementById("opening");
const countdown = document.getElementById("countdown");

function soundWrong() {
  try {
    const audio = new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = "sawtooth";
    oscillator.frequency.value = 160;
    gain.gain.value = 0.15;
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime + 0.35);
  } catch (e) {}

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const voice = new SpeechSynthesisUtterance("Wrong!");
    voice.rate = 0.85;
    voice.pitch = 1;
    speechSynthesis.speak(voice);
  }
}

function celebrate(title, message) {
  document.getElementById("santaTitle").textContent = title;
  document.getElementById("santaMessage").textContent = message;
  document.getElementById("santaPopup").classList.add("show");

  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("div");
    piece.className = "confetti-piece";
    piece.style.left = Math.random() * 100 + "vw";
    piece.style.background = ["#e5c477", "#ffffff", "#3975bc", "#d84b4b"][i % 4];
    piece.style.animationDelay = Math.random() * 1.5 + "s";
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4500);
  }
}

function closeSanta() {
  document.getElementById("santaPopup").classList.remove("show");
}

document.getElementById("closeSanta").onclick = closeSanta;
document.getElementById("santaOkay").onclick = closeSanta;

openGift.onclick = async function() {
  bgMusic.volume = 0.45;
  bgMusic.play().catch(() => {
    console.log("Music playback needs another tap on this browser.");
  });

  openGift.disabled = true;
  document.getElementById("gift").textContent = "🎁✨";

  for (let i = 3; i >= 1; i--) {
    countdown.textContent = i;
    await new Promise(resolve => setTimeout(resolve, 900));
  }

  countdown.textContent = "MERRY CHRISTMAS!";
  opening.classList.add("opening-hide");
  setTimeout(() => opening.style.display = "none", 1100);
};

// Snow effect
for (let i = 0; i < 35; i++) {
  const snow = document.createElement("span");
  snow.className = "snowflake";
  snow.textContent = "❄";
  snow.style.left = Math.random() * 100 + "%";
  snow.style.fontSize = (10 + Math.random() * 15) + "px";
  snow.style.animationDuration = (5 + Math.random() * 8) + "s";
  snow.style.animationDelay = Math.random() * 5 + "s";
  document.getElementById("snow").appendChild(snow);
}

// Bingo
const bingoButtons = document.querySelectorAll("#bingoBoard button");
bingoButtons.forEach((button, index) => {
  if (index === 4) button.classList.add("done");
  button.onclick = function() {
    if (index === 4) return;
    button.classList.toggle("done");
    const total = document.querySelectorAll("#bingoBoard button.done").length;
    document.getElementById("bingoScore").textContent = "Completed: " + total + " / 9";
  };
});

document.getElementById("bingoCheck").onclick = function() {
  const done = [...bingoButtons].filter(button => button.classList.contains("done"));
  const lines = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
  ];
  const hasLine = lines.some(line => line.every(index => bingoButtons[index].classList.contains("done")));

  if (hasLine) {
    celebrate("BINGO! YOU DID IT!", "Santa is proud of you! Ho ho ho!");
  } else {
    soundWrong();
    document.getElementById("bingoScore").textContent += " — Complete a full row, column, or diagonal!";
  }
};

// Christmas Quiz
const questions = [
  {q:"What do people usually put on top of a Christmas tree?", a:["A star","A shoe","A hat"], c:0},
  {q:"Which reindeer has a red nose?", a:["Dasher","Rudolph","Comet"], c:1},
  {q:"What do we usually exchange during Christmas?", a:["Gifts","Homework","Shoes"], c:0},
  {q:"What color is Santa's traditional suit?", a:["Blue","Green","Red"], c:2},
  {q:"What do we say to greet people during Christmas?", a:["Happy Birthday","Merry Christmas","Good luck"], c:1}
];

let qIndex = 0;
let qScore = 0;
let qTimer;
let timeLeft = 15;
let qActive = false;

function showQuestion() {
  const q = questions[qIndex];
  document.getElementById("questionNumber").textContent = "Question " + (qIndex + 1) + " of 5";
  document.getElementById("question").textContent = q.q;
  document.getElementById("quizFeedback").textContent = "";
  document.getElementById("nextQuestion").style.display = "none";

  const area = document.getElementById("answers");
  area.innerHTML = "";

  q.a.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.textContent = answer;
    btn.onclick = () => answerQuestion(index, btn);
    area.appendChild(btn);
  });

  timeLeft = 15;
  document.getElementById("quizTimer").textContent = "⏱ " + timeLeft;
  clearInterval(qTimer);
  qTimer = setInterval(() => {
    timeLeft--;
    document.getElementById("quizTimer").textContent = "⏱ " + timeLeft;
    if (timeLeft <= 0) {
      clearInterval(qTimer);
      finishQuestion(-1);
    }
  }, 1000);
}

function answerQuestion(choice) {
  finishQuestion(choice);
}

function finishQuestion(choice) {
  if (!qActive) return;
  qActive = false;
  clearInterval(qTimer);

  const q = questions[qIndex];
  const buttons = document.querySelectorAll("#answers button");
  buttons.forEach((btn, index) => {
    btn.disabled = true;
    if (index === q.c) btn.classList.add("correct");
  });

  if (choice === q.c) {
    qScore++;
    document.getElementById("quizFeedback").textContent = "CORRECT! Great job!";
  } else {
    if (buttons[choice]) buttons[choice].classList.add("wrong");
    document.getElementById("quizFeedback").textContent = "WRONG! The correct answer is " + q.a[q.c] + ".";
    soundWrong();
  }

  document.getElementById("nextQuestion").style.display = "inline-block";
  document.getElementById("nextQuestion").textContent =
    qIndex === 4 ? "SEE MY SCORE" : "NEXT QUESTION";
}

document.getElementById("startQuiz").onclick = function() {
  qIndex = 0;
  qScore = 0;
  qActive = true;
  this.style.display = "none";
  showQuestion();
};

document.getElementById("nextQuestion").onclick = function() {
  qIndex++;
  if (qIndex < questions.length) {
    qActive = true;
    showQuestion();
  } else {
    document.getElementById("question").textContent = "Your score: " + qScore + " / 5";
    document.getElementById("answers").innerHTML = "";
    document.getElementById("quizTimer").textContent = "FINISHED!";
    this.style.display = "none";
    document.getElementById("startQuiz").style.display = "inline-block";

    if (qScore === 5) {
      celebrate("PERFECT SCORE!", "You got all five answers right! Santa says you're amazing!");
    } else if (qScore >= 3) {
      celebrate("WELL DONE!", "You did great! Keep spreading Christmas cheer!");
    } else {
      document.getElementById("quizFeedback").textContent = "Good try! Play again and beat your score!";
    }
  }
};

// Lucky Draw
const challenges = [
  "Sing one line of your favorite Christmas song!",
  "Do your best Santa laugh: HO HO HO!",
  "Give someone a warm Christmas hug!",
  "Show us your funniest dance move!",
  "Say Merry Christmas in your funniest voice!",
  "Name three Christmas foods in five seconds!",
  "Do a 10-second Christmas dance!",
  "Tell the family one thing you're thankful for!",
  "Make your best reindeer impression!",
  "Give someone a sweet compliment!"
];

document.getElementById("drawButton").onclick = function() {
  const card = document.querySelector(".lucky-card");
  const result = document.getElementById("luckyResult");
  const emoji = document.getElementById("luckyEmoji");
  this.disabled = true;
  card.classList.add("spinning");
  emoji.textContent = "🎡";
  result.textContent = "SPINNING...";

  let count = 0;
  const spin = setInterval(() => {
    result.textContent = challenges[Math.floor(Math.random() * challenges.length)];
    count++;
    if (count >= 12) {
      clearInterval(spin);
      card.classList.remove("spinning");
      emoji.textContent = "🎅";
      result.textContent = challenges[Math.floor(Math.random() * challenges.length)];
      this.disabled = false;
      celebrate("YOU GOT A CHALLENGE!", "Santa picked a fun task just for you!");
    }
  }, 160);
};

// Song Challenge
const songs = [
  {clue:"A famous song about a reindeer with a shiny red nose.", a:["Rudolph the Red-Nosed Reindeer","Jingle Bells","Silent Night"], c:0},
  {clue:"A song that asks if you can hear the sleigh bells ringing.", a:["Feliz Navidad","Jingle Bells","Joy to the World"], c:1},
  {clue:"A Christmas song that wishes everyone a merry Christmas.", a:["Feliz Navidad","Last Christmas","O Holy Night"], c:0},
  {clue:"A song about a quiet and peaceful night.", a:["Jingle Bell Rock","Silent Night","Deck the Halls"], c:1},
  {clue:"A song about rocking around the Christmas tree.", a:["Rockin' Around the Christmas Tree","We Wish You a Merry Christmas","O Christmas Tree"], c:0}
];

let songIndex = 0;
let songScore = 0;
let songActive = false;

function showSong() {
  const s = songs[songIndex];
  document.getElementById("songRound").textContent = "Round " + (songIndex + 1) + " of 5";
  document.getElementById("songClue").textContent = s.clue;
  document.getElementById("songFeedback").textContent = "";
  document.getElementById("songNext").style.display = "none";
  const area = document.getElementById("songAnswers");
  area.innerHTML = "";

  s.a.forEach((answer, index) => {
    const btn = document.createElement("button");
    btn.textContent = answer;
    btn.onclick = () => {
      if (!songActive) return;
      songActive = false;
      const buttons = area.querySelectorAll("button");
      buttons.forEach((b, i) => {
        b.disabled = true;
        if (i === s.c) b.classList.add("correct");
      });

      if (index === s.c) {
        songScore++;
        document.getElementById("songFeedback").textContent = "CORRECT! You're a Christmas music star!";
      } else {
        btn.classList.add("wrong");
        document.getElementById("songFeedback").textContent = "WRONG! The answer is " + s.a[s.c] + ".";
        soundWrong();
      }
      document.getElementById("songNext").style.display = "inline-block";
      document.getElementById("songNext").textContent =
        songIndex === 4 ? "SEE MY SCORE" : "NEXT CLUE";
    };
    area.appendChild(btn);
  });
}

document.getElementById("songStart").onclick = function() {
  songIndex = 0;
  songScore = 0;
  songActive = true;
  this.style.display = "none";
  showSong();
};

document.getElementById("songNext").onclick = function() {
  songIndex++;
  if (songIndex < songs.length) {
    songActive = true;
    showSong();
  } else {
    document.getElementById("songClue").textContent = "Your score: " + songScore + " / 5";
    document.getElementById("songAnswers").innerHTML = "";
    document.getElementById("songNext").style.display = "none";
    document.getElementById("songStart").style.display = "inline-block";
    document.getElementById("songStart").textContent = "PLAY AGAIN";

    if (songScore >= 3) {
      celebrate("CHRISTMAS MUSIC STAR!", "You know your Christmas songs!");
    } else {
      document.getElementById("songFeedback").textContent = "Nice try! Keep singing and try again!";
    }
  }
};

// Wish Wall
document.getElementById("postWish").onclick = function() {
  const name = document.getElementById("wishName").value.trim();
  const message = document.getElementById("wishMessage").value.trim();

  if (!name || !message) {
    alert("Please enter your name and your Christmas wish!");
    return;
  }

  const wish = document.createElement("div");
  wish.className = "wish";
  const heading = document.createElement("strong");
  heading.textContent = "🎄 " + name;
  const text = document.createElement("p");
  text.textContent = message;
  wish.appendChild(heading);
  wish.appendChild(text);
  document.getElementById("wishList").prepend(wish);

  document.getElementById("wishName").value = "";
  document.getElementById("wishMessage").value = "";
};
