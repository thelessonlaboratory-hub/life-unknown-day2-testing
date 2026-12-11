/* ========================================
   LIFE UNKNOWN — DAY 2
   SCREEN NAVIGATION
   ======================================== */

document.addEventListener("DOMContentLoaded", function () {

  
  // ==========================================
  // DAY 2 — LOAD RESEARCHER PROFILES
  // ==========================================

  function loadDay1Profile(version) {
    const key = version === "a1"
      ? "alien-a1-v1"
      : "alien-a0-v1";

    try {
      const saved = JSON.parse(localStorage.getItem(key));

      if (!saved || !saved.nodes?.root) {
        return null;
      }

      return {
        version: version,
        name: String(saved.researcherName || "").trim()
      };

    } catch {
      return null;
    }
  }

  const a0Profile = loadDay1Profile("a0");
  const a1Profile = loadDay1Profile("a1");
   // ==========================================
// DAY 2 — INDEPENDENT RESEARCHER PROFILE
// ==========================================

const DAY2_INDEPENDENT_PROFILE_KEY =
  "alien-day2-independent-profile-v1";

function loadIndependentProfile() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(DAY2_INDEPENDENT_PROFILE_KEY)
    );

    if (
      saved?.version === "new" &&
      typeof saved.name === "string" &&
      saved.name.trim()
    ) {
      return saved;
    }

  } catch (error) {
    console.warn(
      "Could not load independent researcher profile.",
      error
    );
  }

  return null;
}

function saveIndependentProfile(researcherName) {
  localStorage.setItem(
    DAY2_INDEPENDENT_PROFILE_KEY,
    JSON.stringify({
      version: "new",
      name: researcherName
    })
  );
}

const independentProfile = loadIndependentProfile();

  // ==========================================
  // DAY 2 — PERSISTENT RESEARCH RECORD
  // ==========================================

  const DAY2_RECORD_PREFIX = "alien-day2-record-v1";

  let day2ResearchRecord = null;

  function getDay2RecordKey(version, researcherName) {
    return `${DAY2_RECORD_PREFIX}:${version}:${encodeURIComponent(researcherName)}`;
  }

function createDay2ResearchRecord(version, researcherName) {
  return {
    version: 1,
    researcher: {
      name: researcherName,
      day1Version: version
    },
    currentScreen: null,
    records: {
        "01": {
          stage: "initial",
          answers: {},
          initialAnswers: null,
          revisedAnswers: null,
          initialScore: null,
          finalScore: null,
          submitted: false
        },
        "02": { submitted: false },
        "03": { submitted: false },
        "04": { submitted: false }
      }
    };
  }

  function loadDay2ResearchRecord(version, researcherName) {
    const key = getDay2RecordKey(version, researcherName);

    try {
      const saved = JSON.parse(localStorage.getItem(key));

      if (
        saved?.version === 1 &&
        saved.researcher?.name === researcherName &&
        saved.researcher?.day1Version === version &&
        saved.records?.["01"]
      ) {
        return saved;
      }
    } catch (error) {
      console.warn("Could not load Day 2 research record.", error);
    }

    return createDay2ResearchRecord(version, researcherName);
  }

  function saveDay2ResearchRecord() {
    if (!day2ResearchRecord) return;

    try {
      const key = getDay2RecordKey(
        day2ResearchRecord.researcher.day1Version,
        day2ResearchRecord.researcher.name
      );

      localStorage.setItem(
        key,
        JSON.stringify(day2ResearchRecord)
      );
    } catch (error) {
      console.warn("Could not save Day 2 research record.", error);
    }
  }
   // ==========================================
// DAY 2 — PERSISTENT SCREEN LOCATION
// ==========================================

function saveDay2Location(screenId) {
  if (!day2ResearchRecord) return;

  day2ResearchRecord.currentScreen = screenId;

  saveDay2ResearchRecord();

  console.log("Day 2 location saved:", screenId);
}
// ==========================================
// DAY 2 — IDENTIFY ASTEROID REVIEW BANKS
// ==========================================

function getDay2ReviewBanks() {
  if (!day2ResearchRecord) return null;

  const records = day2ResearchRecord.records;
  const fileIds = ["01", "02", "03", "04"];

  // Wait until all four Earth files are submitted.
  const allSubmitted = fileIds.every(
    id => records[id]?.submitted === true
  );

  if (!allSubmitted) return null;

  // Select only banks associated with files
  // where the student did not demonstrate proficiency.
  const reviewBanks = fileIds.filter(
    id => records[id]?.proficient !== true
  );

  return {
    needsReview: reviewBanks.length > 0,
    banks: reviewBanks
  };
}

 // ==========================================
 // DAY 2 — RANDOMIZE ASTEROID POSITIONS & ART
 // ==========================================

 const asteroidPositions = [
   1, 2, 3, 4, 5, 6, 7, 8
 ];

 const asteroidImages = [
   "asteroid-1.png",
   "asteroid-2.png",
   "asteroid-3.png",
   "asteroid-4.png",
   "asteroid-5.png",
   "asteroid-6.png"
 ];

 // Shuffle a copy without changing the original array.
 function shuffleAsteroidOptions(items) {
   const shuffled = [...items];

   for (let i = shuffled.length - 1; i > 0; i--) {
     const j = Math.floor(Math.random() * (i + 1));
     [shuffled[i], shuffled[j]] =
       [shuffled[j], shuffled[i]];
   }

   return shuffled;
 }

 function randomizeAsteroidTargets() {
   const targets = document.querySelectorAll(
     "#asteroidDefenseScreen .asteroid-answer"
   );

   if (targets.length !== 4) return;

   // Choose two positions from each row.
   // This keeps the asteroids distributed across the window.
   const topRow = shuffleAsteroidOptions([1, 2, 3, 4])
     .slice(0, 2);

   const bottomRow = shuffleAsteroidOptions([5, 6, 7, 8])
     .slice(0, 2);

   const selectedPositions = shuffleAsteroidOptions([
     ...topRow,
     ...bottomRow
   ]);

   // Choose four different asteroid illustrations.
   const selectedImages = shuffleAsteroidOptions(
     asteroidImages
   ).slice(0, 4);

   targets.forEach((target, index) => {
     // Remove any previous position.
     for (const position of asteroidPositions) {
       target.classList.remove(
         `asteroid-position-${position}`
       );
     }

     // Assign the new position.
     target.classList.add(
       `asteroid-position-${selectedPositions[index]}`
     );

     // Assign the new asteroid illustration.
     const image = target.querySelector(
       ".asteroid-answer-image"
     );

     if (image) {
       image.src = `assets/${selectedImages[index]}`;
     }
   });
 }

  // ==========================================
  // DAY 2 — LOAD ASTEROID QUESTION BANK
  // ==========================================

  let asteroidQuestionBank = [];
  let currentAsteroidQuestion = null;

  async function loadAsteroidQuestionBank() {
    try {
      const response = await fetch("asteroid-questions.json");

      if (!response.ok) {
        throw new Error("Question bank could not be loaded.");
      }

      const data = await response.json();

      if (!Array.isArray(data.questions)) {
        throw new Error("Invalid asteroid question bank.");
      }

      asteroidQuestionBank = data.questions;

      console.log(
        "Asteroid questions loaded:",
        asteroidQuestionBank.length
      );

    } catch (error) {
      console.error("Asteroid question loading failed:", error);

      const questionDisplay =
        document.getElementById("asteroidQuestionText");

      if (questionDisplay) {
        questionDisplay.textContent =
          "Unable to load scientific targeting data.";
      }
    }
  }
// ==========================================
// DAY 2 — LOAD EMERGENCY REPAIR TASK BANK
// ==========================================

let repairTaskBank = [];

async function loadRepairTaskBank() {

  try {

    const response = await fetch("repair-tasks.json");

    if (!response.ok) {
      throw new Error("Repair task bank could not be loaded.");
    }

    const data = await response.json();

    if (
      data.version !== 1 ||
      !Array.isArray(data.tasks)
    ) {
      throw new Error("Invalid repair task bank.");
    }

    repairTaskBank = data.tasks;

    console.log(
      "Repair tasks loaded:",
      repairTaskBank.length
    );

    console.log(
      "Available repair task IDs:",
      repairTaskBank.map(task => task.id)
    );

  } catch (error) {

    console.error(
      "Repair task loading failed:",
      error
    );

  }
}
function createAsteroidAssignment(failedRecords) {
  const assignment = [];

  failedRecords.forEach((recordId) => {
    const availableQuestions = asteroidQuestionBank.filter(
      question =>
        question.record === recordId &&
        question.difficulty === "standard"
    );

    if (availableQuestions.length < 5) {
      throw new Error(
        `Not enough standard questions for Record ${recordId}`
      );
    }

    const shuffledBank = shuffleAsteroidOptions(
      availableQuestions
    );

    assignment.push(...shuffledBank.slice(0, 5));
  });

  // Mix questions from all failed records together.
  return shuffleAsteroidOptions(assignment);
}

function getOrCreateAsteroidAssignment() {
  if (!day2ResearchRecord) return [];

  const review = getDay2ReviewBanks();

  if (!review || !review.needsReview) return [];

  // Reuse an existing assignment after a refresh.
  if (Array.isArray(day2ResearchRecord.asteroidAssignment)) {
    return day2ResearchRecord.asteroidAssignment;
  }

  // Create five questions for each failed Earth Record.
  const assignment = createAsteroidAssignment(review.banks);

  // Save the assignment in the researcher's record.
  day2ResearchRecord.asteroidAssignment = assignment;
  saveDay2ResearchRecord();

  return assignment;
}
// ==========================================
// DAY 2 — EMERGENCY TARGETING ASSIST
// ==========================================

function initializeAsteroidAssist() {
  const review = getDay2ReviewBanks();

  if (!day2ResearchRecord || !review) return;

  // Allocate one charge per failed Earth Record.
  if (!Number.isInteger(day2ResearchRecord.asteroidAssistCharges)) {
    day2ResearchRecord.asteroidAssistCharges =
      review.banks.length;

    saveDay2ResearchRecord();
  }

  updateAsteroidAssistDisplay();
}

function updateAsteroidAssistDisplay() {
  const charges =
    day2ResearchRecord.asteroidAssistCharges;

  const status = document.getElementById(
    "asteroidAssistStatus"
  );

  status.textContent = charges === 1
    ? "1 CHARGE AVAILABLE"
    : `${charges} CHARGES AVAILABLE`;
}
   function scatterAsteroidFragments(target) {
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  const image = target.querySelector(
    ".asteroid-answer-image"
  );

  if (!cockpit || !image) return;

  const cockpitRect = cockpit.getBoundingClientRect();
  const imageRect = image.getBoundingClientRect();

  // Divide the asteroid into irregular rock fragments.
  const fragmentShapes = [
    "polygon(0% 0%, 38% 0%, 30% 35%, 0% 45%)",
    "polygon(38% 0%, 70% 0%, 65% 30%, 30% 35%)",
    "polygon(70% 0%, 100% 0%, 100% 40%, 65% 30%)",
    "polygon(0% 45%, 30% 35%, 42% 65%, 0% 75%)",
    "polygon(30% 35%, 65% 30%, 72% 65%, 42% 65%)",
    "polygon(65% 30%, 100% 40%, 100% 75%, 72% 65%)",
    "polygon(0% 75%, 42% 65%, 35% 100%, 0% 100%)",
    "polygon(42% 65%, 72% 65%, 75% 100%, 35% 100%)",
    "polygon(72% 65%, 100% 75%, 100% 100%, 75% 100%)"
  ];

  fragmentShapes.forEach((shape, index) => {
    const fragment = document.createElement("div");

    fragment.className =
      "asteroid-disintegration-fragment";

    fragment.style.backgroundImage =
      `url("${image.src}")`;

    fragment.style.width = `${imageRect.width}px`;
    fragment.style.height = `${imageRect.height}px`;

    fragment.style.left =
      `${imageRect.left - cockpitRect.left}px`;

    fragment.style.top =
      `${imageRect.top - cockpitRect.top}px`;

    fragment.style.clipPath = shape;

// Gently crumble the asteroid inward.
const column = index % 3;
const row = Math.floor(index / 3);

const x = (1 - column) * imageRect.width * 0.06;

const y = (1 - row) * imageRect.height * 0.06
  + imageRect.height * 0.03;

const rotation = Math.random() * 8 - 4;

    fragment.style.setProperty(
      "--fragment-x", `${x}px`
    );

    fragment.style.setProperty(
      "--fragment-y", `${y}px`
    );

    fragment.style.setProperty(
      "--fragment-rotation", `${rotation}deg`
    );

    cockpit.appendChild(fragment);

    // Remove the fragment after the animation.
    setTimeout(() => {
      fragment.remove();
    }, 800);
  });
}
   function eliminateFalseAsteroidTarget() {
  if (!day2ResearchRecord || !currentAsteroidQuestion) return;
  if (asteroidShotInProgress) return;

  const charges = day2ResearchRecord.asteroidAssistCharges;

  if (charges <= 0) return;

  // Initialize the saved targeting assistance history.
  if (!day2ResearchRecord.asteroidAssistUsed) {
    day2ResearchRecord.asteroidAssistUsed = {};
  }

  const questionId = currentAsteroidQuestion.id;

  // Allow only one charge per question.
  if (Object.hasOwn(
    day2ResearchRecord.asteroidAssistUsed,
    questionId
  )) return;

  // Identify the three incorrect answers.
  const incorrectIndices = [0, 1, 2, 3].filter(
    index => index !== currentAsteroidQuestion.correctAnswer
  );

  // Randomly select one incorrect answer.
  const eliminatedIndex =
    shuffleAsteroidOptions(incorrectIndices)[0];

  // Save the eliminated answer and spend one charge.
  day2ResearchRecord.asteroidAssistUsed[questionId] =
    eliminatedIndex;

  day2ResearchRecord.asteroidAssistCharges -= 1;

  saveDay2ResearchRecord();
// Identify the false target.
const target = asteroidAnswerButtons[eliminatedIndex];

// Lock targeting controls during the elimination sequence.
asteroidShotInProgress = true;

asteroidAnswerButtons.forEach(button => {
  button.disabled = true;
});

document.getElementById(
  "asteroidTargetingAssist"
).disabled = true;

updateAsteroidAssistDisplay();

// Begin computer-assisted targeting.
asteroidInstructions.textContent =
  "ANALYZING FALSE TARGETS...";

// Fire the existing laser.
setTimeout(() => {
  fireAsteroidLaser(target);
}, 400);

// Activate digital disintegration.
setTimeout(() => {
  target.classList.add("false-target-disintegrating");
}, 750);

// Break the asteroid into fragments.
setTimeout(() => {
  scatterAsteroidFragments(target);
  target.style.visibility = "hidden";
}, 950);

// Remove the false target after disintegration.
setTimeout(() => {
  target.style.visibility = "hidden";
  target.classList.remove("false-target-disintegrating");

  asteroidInstructions.textContent =
    "FALSE TARGET ELIMINATED";
}, 1550);

// Restore normal targeting controls.
setTimeout(() => {
  asteroidAnswerButtons.forEach((button, index) => {
    button.disabled = index === eliminatedIndex;
  });

  asteroidInstructions.textContent =
    "SELECT TARGET — CLICK OR PRESS A–D";

  asteroidShotInProgress = false;
}, 2350);
}
function evaluateAsteroidMission() {
  const assignment = day2ResearchRecord.asteroidAssignment;
  const answers = day2ResearchRecord.asteroidAnswers || [];

  const results = {};

  // Identify the assigned review categories.
  const assignedRecords = [
    ...new Set(assignment.map(question => question.record))
  ];

  // Evaluate proficiency separately for each category.
  assignedRecords.forEach(recordId => {

    const recordAnswers = answers.filter(
      answer => answer.record === recordId
    );

    const correctCount = recordAnswers.filter(
      answer => answer.correct === true
    ).length;

    results[recordId] = {
      correct: correctCount,
      total: 5,
      proficient: correctCount >= 4
    };

  });

  // Determine whether additional support is needed.
  const allProficient = assignedRecords.every(
    recordId => results[recordId].proficient
  );

  // Save mission results and student pathway.
  day2ResearchRecord.asteroidResults = results;
  day2ResearchRecord.studentPathway =
    allProficient ? "B" : "C";

  saveDay2ResearchRecord();

  console.log("Asteroid mission results:", results);
  console.log(
    "Student pathway:",
    day2ResearchRecord.studentPathway
  );
}
   // Restore unresolved asteroid damage after resuming.
function restorePendingAsteroidRepair() {
  const pending = day2ResearchRecord?.pendingAsteroidRepair;

  if (!pending) return false;

  const question =
    day2ResearchRecord.asteroidAssignment[pending.questionIndex];

  if (!question) {
    console.warn("Pending asteroid repair question not found.");
    return false;
  }

  // Restore the question responsible for the damage.
  displayAsteroidQuestion(question);
  randomizeAsteroidTargets();

  // Prevent additional targeting until repair is complete.
  asteroidShotInProgress = true;

  asteroidAnswerButtons.forEach((button, index) => {
    button.disabled = true;

    if (index === pending.selectedAnswer) {
      button.style.visibility = "hidden";
    }
  });

  document.getElementById(
    "asteroidTargetingAssist"
  ).disabled = true;

  // Restore windshield damage.
  const crack = document.getElementById("windshieldCrack");

  crack.hidden = false;
  crack.classList.remove("appearing");

  // Hide the normal targeting console.
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  cockpit.querySelector(
    ".asteroid-console-heading"
  ).hidden = true;

  document.getElementById(
    "asteroidQuestionText"
  ).hidden = true;

  asteroidInstructions.hidden = true;

  // Restore scientific feedback.
  document.getElementById(
    "asteroidImpactExplanation"
  ).textContent = question.explanation;

  const correctIndex = question.correctAnswer;
  const correctLetter = ["A", "B", "C", "D"][correctIndex];
  const correctText = question.answers[correctIndex];

  document.getElementById(
    "asteroidImpactCorrect"
  ).textContent =
    `CORRECT ANSWER: ${correctLetter} — ${correctText}`;

  // Restore the emergency feedback and repair button.
  document.getElementById(
    "asteroidImpactWarning"
  ).hidden = false;
   
  // Automatically restore the saved repair stage.
  if (pending.stage === "in-progress") {

    openEmergencyRepairPanel();

    console.log("Unfinished emergency repair resumed.");

  } else if (pending.stage === "completed") {

    openEmergencyRepairPanel();

    console.log("Completed emergency repair resumed.");
  }
   
  console.log("Pending asteroid repair restored:", pending);

  return true;
}
   // Display a clean cockpit after mission completion.
function displayCompletedAsteroidMission() {

  // Permanently lock targeting for this completed mission.
  asteroidShotInProgress = true;
  currentAsteroidQuestion = null;

  // Remove all remaining asteroid targets.
  asteroidAnswerButtons.forEach(button => {
    button.disabled = true;
    button.style.visibility = "hidden";
  });

  // Disable Emergency Targeting.
  document.getElementById(
    "asteroidTargetingAssist"
  ).disabled = true;

  // Ensure the cockpit is fully repaired.
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  cockpit.classList.remove("shaking");

  const crack = document.getElementById("windshieldCrack");
  crack.hidden = true;
  crack.classList.remove("appearing");

  // Remove any remaining emergency feedback.
  document.getElementById(
    "asteroidImpactWarning"
  ).hidden = true;

  // Replace the targeting console with a completion message.
  cockpit.querySelector(
    ".asteroid-console-heading"
  ).hidden = true;

  const questionDisplay = document.getElementById(
    "asteroidQuestionText"
  );

  questionDisplay.hidden = false;
  questionDisplay.textContent =
    "All asteroid threats neutralized. Ship systems operational.";

  asteroidInstructions.hidden = false;
  asteroidInstructions.textContent = "MISSION COMPLETE";

  // Display completed mission progress.
  document.getElementById(
    "asteroidMissionProgress"
  ).textContent = "ALL QUESTIONS COMPLETE";

  document.getElementById(
    "asteroidProgressFill"
  ).style.width = "100%";

  console.log("Completed asteroid mission interface displayed.");
}
function advanceAsteroidQuestion() {
     // Resolve outstanding ship damage before advancing.
  if (restorePendingAsteroidRepair()) return;
  const assignment = day2ResearchRecord.asteroidAssignment;
  const answers = day2ResearchRecord.asteroidAnswers || [];

  // Find the next unanswered question.
  const nextIndex = assignment.findIndex(
    (question, index) =>
      !answers.some(answer => answer.questionIndex === index)
  );

if (nextIndex === -1) {

  displayCompletedAsteroidMission();

  // Evaluate the mission only if results have not been saved.
  if (
    !day2ResearchRecord.asteroidResults ||
    !["B", "C"].includes(day2ResearchRecord.studentPathway)
  ) {
    evaluateAsteroidMission();
  } else {
    console.log(
      "Completed asteroid mission restored.",
      day2ResearchRecord.studentPathway
    );
  }

  return;
}

  // Restore all four asteroid targets.
  asteroidAnswerButtons.forEach(button => {
    button.style.visibility = "visible";
  });

  // Prepare the next question.
  displayAsteroidQuestion(assignment[nextIndex]);
  randomizeAsteroidTargets();

  asteroidInstructions.textContent =
    "SELECT TARGET — CLICK OR PRESS A–D";

  asteroidShotInProgress = false;
}

  function displayAsteroidQuestion(question) {
     
  // Update mission progress.
  const totalQuestions =
    day2ResearchRecord.asteroidAssignment.length;

  const completedQuestions =
    (day2ResearchRecord.asteroidAnswers || []).length;

  const questionNumber =
    day2ResearchRecord.asteroidAssignment.indexOf(question) + 1;

  document.getElementById(
    "asteroidMissionProgress"
  ).textContent =
    `QUESTION ${questionNumber} / ${totalQuestions}`;

  document.getElementById(
    "asteroidProgressFill"
  ).style.width =
    `${(completedQuestions / totalQuestions) * 100}%`;

    currentAsteroidQuestion = question;
// Restore targeting assistance for this question.
const assistHistory =
  day2ResearchRecord.asteroidAssistUsed || {};

const assistAlreadyUsed =
  Object.hasOwn(assistHistory, question.id);

asteroidAnswerButtons.forEach((button, index) => {
  const eliminated =
    assistAlreadyUsed &&
    assistHistory[question.id] === index;

  button.style.visibility =
    eliminated ? "hidden" : "visible";

  button.disabled = eliminated;
});

document.getElementById(
  "asteroidTargetingAssist"
).disabled =
  day2ResearchRecord.asteroidAssistCharges <= 0 ||
  assistAlreadyUsed;
    const questionDisplay =
      document.getElementById("asteroidQuestionText");

    if (questionDisplay) {
      questionDisplay.textContent = question.question;
    }

    const answerButtons = document.querySelectorAll(
      "#asteroidDefenseScreen .asteroid-answer"
    );

    answerButtons.forEach((button, index) => {
      const answerText = button.querySelector(
        ".asteroid-answer-text"
      );

      if (answerText) {
        answerText.textContent = question.answers[index];
      }
    });
  }

loadAsteroidQuestionBank();

const repairTaskBankReady = loadRepairTaskBank();

 // ==========================================
 // DAY 2 — ASTEROID TARGET SELECTION
 // ==========================================

 const asteroidAnswerButtons = document.querySelectorAll(
   "#asteroidDefenseScreen .asteroid-answer"
 );

 const asteroidInstructions = document.querySelector(
   "#asteroidDefenseScreen .asteroid-console-instructions"
 );

 // ==========================================
 // DAY 2 — ASTEROID EXPLOSION
 // ==========================================

 let asteroidShotInProgress = false;
 let asteroidExplosionTimer = null;
   // ==========================================
// DAY 2 — ASTEROID KEYBOARD TARGETING
// ==========================================

document.addEventListener("keydown", event => {

  // Only allow keyboard targeting during Asteroid Defense.
  const defenseScreen = document.getElementById(
    "asteroidDefenseScreen"
  );

  if (!defenseScreen || defenseScreen.hidden) return;

  // Prevent targeting during animations or repairs.
  if (asteroidShotInProgress) return;
  if (!currentAsteroidQuestion) return;

  // Ignore held keys and keyboard shortcuts.
  if (event.repeat) return;
  if (event.ctrlKey || event.altKey || event.metaKey) return;

  // Do not interfere with text entry.
  if (
    event.target.matches("input, textarea, select") ||
    event.target.isContentEditable
  ) return;

  // Match the keyboard letter to an answer.
  const answerIndex = ["a", "b", "c", "d"].indexOf(
    event.key.toLowerCase()
  );

  if (answerIndex === -1) return;

  const target = asteroidAnswerButtons[answerIndex];

  // Prevent selection of eliminated or disabled targets.
  if (!target || target.disabled) return;
  if (target.style.visibility === "hidden") return;

  event.preventDefault();

  // Activate the existing answer selection system.
  target.click();
});
   document.getElementById(
  "asteroidTargetingAssist"
).addEventListener("click", eliminateFalseAsteroidTarget);

 function explodeAsteroid(target) {
   const cockpit = document.querySelector(
     "#asteroidDefenseScreen .asteroid-cockpit"
   );

   const explosion = document.getElementById(
     "asteroidExplosion"
   );

   if (!cockpit || !explosion) return;

   const cockpitRect = cockpit.getBoundingClientRect();
   const targetRect = target.getBoundingClientRect();

   // Find the center of the asteroid.
   const centerX =
     targetRect.left - cockpitRect.left +
     targetRect.width / 2;

   const centerY =
     targetRect.top - cockpitRect.top +
     targetRect.height / 2;

   // Position the explosion at the impact point.
   explosion.style.left = `${centerX}px`;
   explosion.style.top = `${centerY}px`;
   
 // Restart the GIF by loading a fresh image URL.
 explosion.hidden = true;
 explosion.removeAttribute("src");


explosion.onload = () => {
  // Show the explosion while the asteroid is still visible.
  explosion.hidden = false;

  // Allow the explosion to develop before hiding the asteroid.
  setTimeout(() => {
    target.style.visibility = "hidden";
  }, 180);
};

 explosion.src =
   `assets/asteroid-explosion.gif?shot=${Date.now()}`;


   // Remove the explosion after the impact sequence.
   clearTimeout(asteroidExplosionTimer);
 
asteroidExplosionTimer = setTimeout(() => {
  explosion.hidden = true;
  advanceAsteroidQuestion();
}, 1200);

 }


function approachAsteroid(target) {
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  const collisionAsteroid = document.getElementById(
    "collisionAsteroid"
  );

  if (!cockpit || !collisionAsteroid) return;

  const cockpitRect = cockpit.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  // Match the image of the asteroid the student selected.
  const targetImage = target.querySelector(".asteroid-answer-image");

  if (targetImage) {
    collisionAsteroid.src = targetImage.src;
  }

  // Position the collision asteroid at the selected target.
  const centerX =
    targetRect.left - cockpitRect.left + targetRect.width / 2;

  const centerY =
    targetRect.top - cockpitRect.top + targetRect.height / 2;

  collisionAsteroid.style.left = `${centerX}px`;
  collisionAsteroid.style.top = `${centerY}px`;
  collisionAsteroid.style.transform = "translate(-50%, -50%)";


// Aim toward a point near the center of the windshield.
const destinationX = cockpitRect.width * 0.5;
const destinationY = cockpitRect.height * 0.45;

collisionAsteroid.style.setProperty(
  "--flight-x",
  `${destinationX - centerX}px`
);

collisionAsteroid.style.setProperty(
  "--flight-y",
  `${destinationY - centerY}px`
);

// Hide the original answer asteroid.
target.style.visibility = "hidden";

// Show and animate the separate collision asteroid.
collisionAsteroid.hidden = false;
collisionAsteroid.classList.remove("flying");
void collisionAsteroid.offsetWidth;
collisionAsteroid.classList.add("flying");


// Reveal windshield damage when the asteroid reaches the ship.
setTimeout(() => {
  const crack = document.getElementById("windshieldCrack");

  // Remove the incoming asteroid at the moment of impact.
  collisionAsteroid.hidden = true;
  collisionAsteroid.classList.remove("flying");

  if (!crack) return;

  // Restart the crack's appearance animation.
  crack.hidden = false;

// Shake the entire cockpit at the moment of impact.
cockpit.classList.remove("shaking");
void cockpit.offsetWidth;
cockpit.classList.add("shaking");


// Switch the center console to emergency feedback.
const impactWarning = document.getElementById("asteroidImpactWarning");
const targetingInstructions = document.querySelector(
  "#asteroidDefenseScreen .asteroid-console-instructions"
);


if (impactWarning && targetingInstructions) {
  // Hide the normal targeting console content.
  const consoleHeading = cockpit.querySelector(
    ".asteroid-console-heading"
  );

  const questionText = document.getElementById(
    "asteroidQuestionText"
  );

  if (consoleHeading) consoleHeading.hidden = true;
  if (questionText) questionText.hidden = true;

  targetingInstructions.hidden = true;
  
// Display the scientific explanation for this question.
document.getElementById(
  "asteroidImpactExplanation"
).textContent = currentAsteroidQuestion.explanation;

// Identify the correct answer.
const correctIndex = currentAsteroidQuestion.correctAnswer;
const correctLetter = ["A", "B", "C", "D"][correctIndex];
const correctText = currentAsteroidQuestion.answers[correctIndex];

document.getElementById(
  "asteroidImpactCorrect"
).textContent = `CORRECT ANSWER: ${correctLetter} — ${correctText}`;

// Display emergency feedback.
impactWarning.hidden = false;
}

  crack.classList.remove("appearing");
  void crack.offsetWidth;
  crack.classList.add("appearing");
}, 850);


}

// ==========================================
// DAY 2 — ASTEROID DAMAGE REPAIR
// ==========================================

const asteroidRepairButton = document.getElementById(
  "asteroidRepairButton"
);

const emergencyRepairOverlay = document.getElementById(
  "emergencyRepairOverlay"
);

const emergencyRepairPanel = document.getElementById(
  "emergencyRepairPanel"
);
// Keep keyboard navigation inside the repair panel.
emergencyRepairPanel.addEventListener(
  "keydown",
  event => {

    if (event.key !== "Tab") return;

    const focusable = Array.from(
      emergencyRepairPanel.querySelectorAll(
        'button, input, select, textarea, a[href], [tabindex]'
      )
    ).filter(element =>
      !element.disabled &&
      element.tabIndex >= 0 &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility === "visible"
    );

    // Keep focus inside an empty or inactive workspace.
    if (focusable.length === 0) {

      event.preventDefault();
      emergencyRepairPanel.focus();

      return;
    }

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    const active = document.activeElement;

    if (!focusable.includes(active)) {

      event.preventDefault();

      if (event.shiftKey) {
        last.focus();
      } else {
        first.focus();
      }

    } else if (event.shiftKey && active === first) {

      event.preventDefault();
      last.focus();

    } else if (!event.shiftKey && active === last) {

      event.preventDefault();
      first.focus();
    }
  }
);

   // ==========================================
// DAY 2 — FIX THE WIRING
// ==========================================

// Generate matching terminals from repair task data.
function renderWiringTask(task) {

  const workspace = document.getElementById(
    "repairTaskWorkspace"
  );

  workspace.replaceChildren();

  // Create the wiring board.
  const board = document.createElement("div");

  board.className = "repair-wiring-board";

  // Create the two terminal columns.
  const leftColumn = document.createElement("div");

  leftColumn.className =
    "repair-wiring-column repair-wiring-left";

  const rightColumn = document.createElement("div");

  rightColumn.className =
    "repair-wiring-column repair-wiring-right";

  // Create column headings.
  const leftHeading = document.createElement("h4");

  leftHeading.className = "repair-wiring-heading";
  leftHeading.textContent = "INPUT TERMINALS";

  const rightHeading = document.createElement("h4");

  rightHeading.className = "repair-wiring-heading";
  rightHeading.textContent = "OUTPUT TERMINALS";

  leftColumn.appendChild(leftHeading);
  rightColumn.appendChild(rightHeading);

    // Retrieve the persistent repair record.
  const pending =
    day2ResearchRecord.pendingAsteroidRepair;

  const pairIds = task.data.pairs.map(
    pair => pair.id
  );

  // Verify that a saved terminal arrangement is valid.
  function validWiringOrder(order) {

    return (
      Array.isArray(order) &&
      order.length === pairIds.length &&
      new Set(order).size === pairIds.length &&
      order.every(id => pairIds.includes(id))
    );

  }

  // Initialize the task state only when necessary.
  if (
    pending.taskId !== task.id ||
    !pending.taskState ||
    !validWiringOrder(pending.taskState.leftOrder) ||
    !validWiringOrder(pending.taskState.rightOrder)
  ) {

    const shuffledPairs = shuffleAsteroidOptions(
      task.data.pairs
    );

    // Prevent an entirely aligned set of answers.
    if (
      shuffledPairs.length > 1 &&
      shuffledPairs.every(
        (pair, index) => pair.id === pairIds[index]
      )
    ) {

      shuffledPairs.push(shuffledPairs.shift());

    }

    pending.taskId = task.id;

    pending.taskState = {

      leftOrder: [...pairIds],

      rightOrder: shuffledPairs.map(
        pair => pair.id
      ),

      connections: []

    };

    saveDay2ResearchRecord();

    console.log(
      "New wiring task state initialized:",
      pending.taskState
    );

  } else {

    console.log(
      "Saved wiring task state retrieved:",
      pending.taskState
    );

  }

  const wiringState = pending.taskState;

  // Reconstruct the saved terminal arrangement.
  const leftPairs = wiringState.leftOrder.map(
    id => task.data.pairs.find(
      pair => pair.id === id
    )
  );

  const rightPairs = wiringState.rightOrder.map(
    id => task.data.pairs.find(
      pair => pair.id === id
    )
  );
   
  // Generate a reusable terminal button.
  function createTerminal(pair, side) {

    const button = document.createElement("button");

    button.type = "button";

    button.className =
      `repair-wiring-terminal repair-wiring-terminal-${side}`;

    button.dataset.pairId = pair.id;
    button.dataset.side = side;

    const label = document.createElement("span");

    label.className = "repair-wiring-terminal-label";

    label.textContent =
      side === "left" ? pair.left : pair.right;

    const port = document.createElement("span");

    port.className = "repair-wiring-port";

    port.setAttribute("aria-hidden", "true");

    button.appendChild(label);
    button.appendChild(port);

    return button;
  }

  // Populate the input terminals.
  leftPairs.forEach(pair => {

    leftColumn.appendChild(
      createTerminal(pair, "left")
    );

  });

  // Populate the output terminals.
  rightPairs.forEach(pair => {

    rightColumn.appendChild(
      createTerminal(pair, "right")
    );

  });

  // Assemble the wiring board.
  board.appendChild(leftColumn);
  board.appendChild(rightColumn);

  workspace.appendChild(board);
  // Track the current wiring task state.
  let selectedTerminal = null;

  const matchedPairs = new Set();
     // Assign wire colors in order of successful connection.
  const wireColors = [
    "#38bdf8", // Blue
    "#facc15", // Yellow
    "#f87171", // Red
    "#c084fc"  // Purple
  ];

  const connectionColors = new Map();
  // Save all successfully established connections.
  function saveWiringConnections() {

    // Ensure this board still belongs to the active repair.
    if (
      day2ResearchRecord?.pendingAsteroidRepair !== pending
    ) return;

    wiringState.connections = Array.from(
      matchedPairs,
      pairId => ({
        pairId: pairId,
        color: connectionColors.get(pairId)
      })
    );

    saveDay2ResearchRecord();

    console.log(
      "Wiring connections saved:",
      wiringState.connections
    );

  }
  let wiringAttemptInProgress = false;

  function getActiveWireColor() {

    return wireColors[
      matchedPairs.size % wireColors.length
    ];

  }
  // Create the SVG layer for visible wires.
  const svgNamespace =
    "http://www.w3.org/2000/svg";

  const wireLayer = document.createElementNS(
    svgNamespace,
    "svg"
  );

  wireLayer.setAttribute(
    "class",
    "repair-wiring-connections"
  );

  wireLayer.setAttribute(
    "aria-hidden",
    "true"
  );

  board.appendChild(wireLayer);

  // Draw all successfully established connections.
  function redrawWiringConnections() {

    wireLayer.replaceChildren();

    const layerRect =
      wireLayer.getBoundingClientRect();

    if (
      layerRect.width === 0 ||
      layerRect.height === 0
    ) {
      return;
    }

    wireLayer.setAttribute(
      "viewBox",
      `0 0 ${layerRect.width} ${layerRect.height}`
    );

    matchedPairs.forEach(pairId => {

      const leftTerminal = terminals.find(
        terminal =>
          terminal.dataset.side === "left" &&
          terminal.dataset.pairId === pairId
      );

      const rightTerminal = terminals.find(
        terminal =>
          terminal.dataset.side === "right" &&
          terminal.dataset.pairId === pairId
      );

      if (!leftTerminal || !rightTerminal) {
        return;
      }

      const leftPort = leftTerminal.querySelector(
        ".repair-wiring-port"
      );

      const rightPort = rightTerminal.querySelector(
        ".repair-wiring-port"
      );

      const leftRect =
        leftPort.getBoundingClientRect();

      const rightRect =
        rightPort.getBoundingClientRect();

      // Calculate the center of each connection port.
      const x1 =
        leftRect.left +
        leftRect.width / 2 -
        layerRect.left;

      const y1 =
        leftRect.top +
        leftRect.height / 2 -
        layerRect.top;

      const x2 =
        rightRect.left +
        rightRect.width / 2 -
        layerRect.left;

      const y2 =
        rightRect.top +
        rightRect.height / 2 -
        layerRect.top;

      const midpoint = (x1 + x2) / 2;

      const wire = document.createElementNS(
        svgNamespace,
        "path"
      );

      wire.setAttribute(
        "d",
        `M ${x1} ${y1}
         C ${midpoint} ${y1},
           ${midpoint} ${y2},
           ${x2} ${y2}`
      );

      wire.setAttribute(
        "class",
        "repair-wiring-wire"
      );

      wire.style.setProperty(
        "--wire-color",
        connectionColors.get(pairId)
      );

      wireLayer.appendChild(wire);

    });

  }

  // Redraw connections if the board changes size.
  const wiringResizeObserver =
    new ResizeObserver(() => {

      redrawWiringConnections();

    });

  wiringResizeObserver.observe(board);

  // Stop observing a board when it is replaced.
  const wiringRemovalObserver =
    new MutationObserver(() => {

      if (!board.isConnected) {

        wiringResizeObserver.disconnect();

        wiringRemovalObserver.disconnect();

      }

    });

  wiringRemovalObserver.observe(workspace, {
    childList: true
  });
  const terminals = Array.from(
    board.querySelectorAll(
      ".repair-wiring-terminal"
    )
  );

  const feedback = document.getElementById(
    "repairTaskFeedback"
  );

  // Display feedback without affecting assessment scoring.
  function showWiringFeedback(message, correct) {

    feedback.classList.remove(
      "correct",
      "incorrect"
    );

    feedback.classList.add(
      correct ? "correct" : "incorrect"
    );

    feedback.textContent = message;

  }

  // Clear the currently selected terminal.
  function clearWiringSelection() {

    terminals.forEach(terminal => {

      terminal.classList.remove("selected");
             if (!terminal.classList.contains("matched")) {

        terminal.style.removeProperty(
          "--wire-color"
        );

      }

      terminal.setAttribute(
        "aria-pressed",
        "false"
      );

    });

    selectedTerminal = null;

  }

  // Select an available terminal.
  function selectWiringTerminal(terminal) {

    clearWiringSelection();

    selectedTerminal = terminal;

    terminal.classList.add("selected");
         terminal.style.setProperty(
      "--wire-color",
      getActiveWireColor()
    );

    terminal.setAttribute(
      "aria-pressed",
      "true"
    );

    feedback.textContent = "";

    feedback.classList.remove(
      "correct",
      "incorrect"
    );

  }
  // Update the shared repair progress display.
  function updateWiringProgress() {

    const completed = matchedPairs.size;

    const required = task.data.pairs.length;

    document.getElementById(
      "repairProgressCount"
    ).textContent =
      `${completed} / ${required}`;

    const indicators = Array.from(
      document.querySelectorAll(
        "#repairProgressIndicators .repair-progress-indicator"
      )
    );

    indicators.forEach((indicator, index) => {

      indicator.classList.toggle(
        "restored",
        index < completed
      );

    });

    console.log(
      "Wiring repair progress:",
      `${completed} / ${required}`
    );

  }
     // Reconstruct all previously saved connections.
  function restoreWiringConnections() {

    let savedConnections = Array.isArray(
      wiringState.connections
    )
      ? wiringState.connections
      : [];

    // Support repairs completed before persistence
    // was introduced.
    if (pending.stage === "completed") {

      savedConnections = [...savedConnections];

      const savedIds = new Set(
        savedConnections.map(
          connection => connection?.pairId
        )
      );

      pairIds.forEach(pairId => {

        if (!savedIds.has(pairId)) {

          savedConnections.push({

            pairId: pairId,

            color: wireColors[
              savedConnections.length % wireColors.length
            ]

          });

        }

      });

    }

    savedConnections.forEach(connection => {

      if (
        !connection ||
        !pairIds.includes(connection.pairId) ||
        matchedPairs.has(connection.pairId)
      ) return;

      const pairId = connection.pairId;

      const color = wireColors.includes(
        connection.color
      )
        ? connection.color
        : getActiveWireColor();

      matchedPairs.add(pairId);

      connectionColors.set(pairId, color);

      terminals.forEach(terminal => {

        if (terminal.dataset.pairId !== pairId) {
          return;
        }

        terminal.classList.add("matched");

        terminal.style.setProperty(
          "--wire-color",
          color
        );

        terminal.disabled = true;

        terminal.setAttribute(
          "aria-pressed",
          "false"
        );

      });

    });

    // Synchronize the saved state and progress display.
    saveWiringConnections();

    updateWiringProgress();

    redrawWiringConnections();

    console.log(
      "Saved wiring connections restored:",
      matchedPairs.size,
      "/",
      task.data.pairs.length
    );

    // Restore the ship if every connection is complete.
    if (
      matchedPairs.size === task.data.pairs.length
    ) {

      markEmergencyRepairRestored();

    }

  }
     // Validate a proposed connection.
  function attemptWiringConnection(first, second) {

    if (
      wiringAttemptInProgress ||
      first.disabled ||
      second.disabled ||
      first.dataset.side === second.dataset.side
    ) {
      return;
    }

    const color = getActiveWireColor();

    const correct =
      first.dataset.pairId ===
      second.dataset.pairId;

    clearWiringSelection();

    // Highlight both terminals using the active wire color.
    [first, second].forEach(terminal => {

      terminal.style.setProperty(
        "--wire-color",
        color
      );

      terminal.classList.add("selected");

    });

    if (correct) {

      const pairId = first.dataset.pairId;

      connectionColors.set(pairId, color);

      matchedPairs.add(pairId);

             // Persist the successful connection immediately.
      saveWiringConnections();

      [first, second].forEach(terminal => {

        terminal.classList.remove("selected");

        terminal.classList.add("matched");

        terminal.disabled = true;

        terminal.setAttribute(
          "aria-pressed",
          "false"
        );

      });

      redrawWiringConnections();

      showWiringFeedback(
        "Connection restored.",
        true
      );
      // Update progress after a successful connection.
      updateWiringProgress();
      console.log(
        "Correct wiring connection:",
        pairId,
        color,
        `${matchedPairs.size} / ${task.data.pairs.length}`
      );

             // Restore the ship when every connection is complete.
      if (
        matchedPairs.size === task.data.pairs.length
      ) {

        markEmergencyRepairRestored();

        document.getElementById(
          "resumeAsteroidDefense"
        ).focus({
          preventScroll: true
        });

        console.log(
          "Wiring repair completed:",
          task.id
        );

        return;

      }
       
      // Preserve keyboard navigation.
      const nextTerminal = terminals.find(
        terminal => !terminal.disabled
      );

      if (nextTerminal) {

        nextTerminal.focus({
          preventScroll: true
        });

      } else {

        emergencyRepairPanel.focus({
          preventScroll: true
        });

      }

    } else {

      wiringAttemptInProgress = true;

      // Identify the two attempted connection ports.
      const leftTerminal =
        first.dataset.side === "left"
          ? first
          : second;

      const rightTerminal =
        first.dataset.side === "right"
          ? first
          : second;

      const layerRect =
        wireLayer.getBoundingClientRect();

      const leftRect = leftTerminal
        .querySelector(".repair-wiring-port")
        .getBoundingClientRect();

      const rightRect = rightTerminal
        .querySelector(".repair-wiring-port")
        .getBoundingClientRect();

      const x1 =
        leftRect.left +
        leftRect.width / 2 -
        layerRect.left;

      const y1 =
        leftRect.top +
        leftRect.height / 2 -
        layerRect.top;

      const x2 =
        rightRect.left +
        rightRect.width / 2 -
        layerRect.left;

      const y2 =
        rightRect.top +
        rightRect.height / 2 -
        layerRect.top;

      const midpoint = (x1 + x2) / 2;

      wireLayer.setAttribute(
        "viewBox",
        `0 0 ${layerRect.width} ${layerRect.height}`
      );

      // Draw a temporary wire for the incorrect connection.
      const temporaryWire =
        document.createElementNS(
          svgNamespace,
          "path"
        );

      temporaryWire.setAttribute(
        "d",
        `M ${x1} ${y1}
         C ${midpoint} ${y1},
           ${midpoint} ${y2},
           ${x2} ${y2}`
      );

      temporaryWire.setAttribute(
        "class",
        "repair-wiring-wire temporary"
      );

      temporaryWire.style.setProperty(
        "--wire-color",
        color
      );

      wireLayer.appendChild(temporaryWire);

      showWiringFeedback(
        "Connection unsuccessful. Try again.",
        false
      );

      console.log(
        "Incorrect wiring connection:",
        first.dataset.pairId,
        second.dataset.pairId
      );

      // Remove the unsuccessful connection.
      setTimeout(() => {

        temporaryWire.remove();

        clearWiringSelection();

        wiringAttemptInProgress = false;

      }, 650);

    }

  }
  // ==========================================
  // DRAG-TO-CONNECT INTERACTION
  // ==========================================

  let wiringDrag = null;

  let suppressWiringClick = false;

  // Create a separate SVG layer for the moving wire.
  const dragWireLayer = document.createElementNS(
    svgNamespace,
    "svg"
  );

  dragWireLayer.setAttribute(
    "class",
    "repair-wiring-connections repair-wiring-drag-layer"
  );

  dragWireLayer.setAttribute(
    "aria-hidden",
    "true"
  );

  board.appendChild(dragWireLayer);

  // Draw the wire between the starting port
  // and the student's current pointer position.
  function drawWiringDrag(clientX, clientY) {

    if (!wiringDrag) return;

    dragWireLayer.replaceChildren();

    const layerRect =
      dragWireLayer.getBoundingClientRect();

    const portRect = wiringDrag.terminal
      .querySelector(".repair-wiring-port")
      .getBoundingClientRect();

    const x1 =
      portRect.left +
      portRect.width / 2 -
      layerRect.left;

    const y1 =
      portRect.top +
      portRect.height / 2 -
      layerRect.top;

    const x2 = clientX - layerRect.left;

    const y2 = clientY - layerRect.top;

    const midpoint = (x1 + x2) / 2;

    dragWireLayer.setAttribute(
      "viewBox",
      `0 0 ${layerRect.width} ${layerRect.height}`
    );

    const wire = document.createElementNS(
      svgNamespace,
      "path"
    );

    wire.setAttribute(
      "d",
      `M ${x1} ${y1}
       C ${midpoint} ${y1},
         ${midpoint} ${y2},
         ${x2} ${y2}`
    );

    wire.setAttribute(
      "class",
      "repair-wiring-wire"
    );

    wire.style.setProperty(
      "--wire-color",
      getActiveWireColor()
    );

    dragWireLayer.appendChild(wire);

  }

  // Remove the moving wire and target highlights.
  function clearWiringDragPreview() {

    dragWireLayer.replaceChildren();

    terminals.forEach(terminal => {

      terminal.classList.remove("drag-target");

      if (
        !terminal.classList.contains("matched") &&
        !terminal.classList.contains("selected")
      ) {

        terminal.style.removeProperty(
          "--wire-color"
        );

      }

    });

    board.classList.remove("dragging");

  }

  // Identify an available terminal under the pointer.
  function getWiringDropTarget(clientX, clientY) {

    const element = document.elementFromPoint(
      clientX,
      clientY
    );

    const terminal = element?.closest(
      ".repair-wiring-terminal"
    );

    if (
      !terminal ||
      !board.contains(terminal) ||
      terminal.disabled ||
      !wiringDrag ||
      terminal.dataset.side ===
        wiringDrag.terminal.dataset.side
    ) {

      return null;

    }

    return terminal;

  }

  // Prevent a completed drag from also triggering a click.
  board.addEventListener("click", event => {

    if (
      suppressWiringClick &&
      event.detail !== 0
    ) {

      event.preventDefault();

      event.stopImmediatePropagation();

      suppressWiringClick = false;

    }

  }, true);

  // Register pointer interactions for each terminal.
  terminals.forEach(terminal => {

    terminal.addEventListener(
      "pointerdown",
      event => {

        if (
          terminal.disabled ||
          wiringAttemptInProgress ||
          wiringDrag ||
          !event.isPrimary ||
          event.button !== 0
        ) return;

        suppressWiringClick = false;

        wiringDrag = {

          terminal: terminal,

          pointerId: event.pointerId,

          startX: event.clientX,

          startY: event.clientY,

          active: false

        };

        terminal.setPointerCapture(
          event.pointerId
        );

      }
    );

    terminal.addEventListener(
      "pointermove",
      event => {

        if (
          !wiringDrag ||
          wiringDrag.pointerId !== event.pointerId
        ) return;

        const distance = Math.hypot(

          event.clientX - wiringDrag.startX,

          event.clientY - wiringDrag.startY

        );

        // Distinguish dragging from ordinary clicking.
        if (!wiringDrag.active) {

          if (distance < 8) return;

          wiringDrag.active = true;

          selectWiringTerminal(
            wiringDrag.terminal
          );

          board.classList.add("dragging");

        }

        drawWiringDrag(
          event.clientX,
          event.clientY
        );

        // Remove the previous drop-target highlight.
        terminals.forEach(button => {

          button.classList.remove("drag-target");

          if (
            !button.classList.contains("matched") &&
            !button.classList.contains("selected")
          ) {

            button.style.removeProperty(
              "--wire-color"
            );

          }

        });

        const target = getWiringDropTarget(
          event.clientX,
          event.clientY
        );

        // Highlight either correct or incorrect targets.
        if (target) {

          target.classList.add("drag-target");

          target.style.setProperty(
            "--wire-color",
            getActiveWireColor()
          );

        }

      }
    );

    terminal.addEventListener(
      "pointerup",
      event => {

        if (
          !wiringDrag ||
          wiringDrag.pointerId !== event.pointerId
        ) return;

        const source = wiringDrag.terminal;

        const wasDragging = wiringDrag.active;

        const target = wasDragging
          ? getWiringDropTarget(
              event.clientX,
              event.clientY
            )
          : null;

        wiringDrag = null;

        clearWiringDragPreview();

        // Allow ordinary clicks to work normally.
        if (!wasDragging) return;

        suppressWiringClick = true;

        if (target) {

          attemptWiringConnection(
            source,
            target
          );

        } else {

          clearWiringSelection();

        }

      }
    );

    // Cancel an interrupted drag safely.
    function cancelWiringDrag(event) {

      if (
        !wiringDrag ||
        wiringDrag.pointerId !== event.pointerId
      ) return;

      const wasDragging = wiringDrag.active;

      wiringDrag = null;

      clearWiringDragPreview();

      if (wasDragging) {

        suppressWiringClick = true;

        clearWiringSelection();

      }

    }

    terminal.addEventListener(
      "pointercancel",
      cancelWiringDrag
    );

    terminal.addEventListener(
      "lostpointercapture",
      cancelWiringDrag
    );

  });
  // Enable click and keyboard-based connections.
  terminals.forEach(terminal => {

    terminal.setAttribute(
      "aria-pressed",
      "false"
    );

    terminal.addEventListener("click", () => {

      if (
        terminal.disabled ||
        wiringAttemptInProgress
      ) return;

      // Clicking the selected terminal cancels selection.
      if (selectedTerminal === terminal) {

        clearWiringSelection();

        return;

      }

      // Select the first terminal or change selection.
      if (
        !selectedTerminal ||
        selectedTerminal.dataset.side ===
          terminal.dataset.side
      ) {

        selectWiringTerminal(terminal);

        return;

      }

      // Attempt to connect opposite terminals.
      attemptWiringConnection(
        selectedTerminal,
        terminal
      );

    });

  });
     // Restore saved connections after the board is assembled.
  restoreWiringConnections();
  console.log(
    "Wiring terminals rendered:",
    {
      task: task.id,
      inputTerminals: leftPairs.length,
      outputTerminals: rightPairs.length,
      inputOrder: leftPairs.map(pair => pair.id),
      outputOrder: rightPairs.map(pair => pair.id)
    }
  );

}
// ==========================================
// DAY 2 — PULL THE LEVER
// ==========================================

function renderLeverTask(task) {

  const workspace = document.getElementById(
    "repairTaskWorkspace"
  );

  // Create the complete lever assembly.
  const assembly = document.createElement("div");

  assembly.className = "repair-lever-assembly";

  // Display the scientific question.
  const question = document.createElement("div");

  question.className = "repair-lever-question";

  question.textContent = task.data.question;

  assembly.appendChild(question);

  // Create the shared light bulb assembly.
  const bulbAssembly = document.createElement("div");

  bulbAssembly.className =
    "repair-lever-bulb-assembly";

  bulbAssembly.setAttribute("aria-hidden", "true");

  const bulb = document.createElement("div");

  bulb.className = "repair-lever-bulb";

  const filament = document.createElement("span");

  filament.className = "repair-lever-filament";

  bulb.appendChild(filament);

  const bulbBase = document.createElement("div");

  bulbBase.className = "repair-lever-bulb-base";

  const bulbMount = document.createElement("div");

  bulbMount.className = "repair-lever-bulb-mount";

  bulbAssembly.append(
    bulb,
    bulbBase,
    bulbMount
  );

  assembly.appendChild(bulbAssembly);

  // Create the metallic control panel.
  const consolePanel = document.createElement("div");

  consolePanel.className = "repair-lever-console";

  // Retrieve the persistent repair record.
  const pending =
    day2ResearchRecord.pendingAsteroidRepair;

  const optionIds = task.data.options.map(
    option => option.id
  );

  // Verify that a saved answer arrangement is valid.
  function validLeverOrder(order) {

    return (
      Array.isArray(order) &&
      order.length === optionIds.length &&
      new Set(order).size === optionIds.length &&
      order.every(id => optionIds.includes(id))
    );

  }

  // Initialize the answer arrangement only when necessary.
  if (
    pending.taskId !== task.id ||
    !pending.taskState ||
    !validLeverOrder(pending.taskState.optionOrder)
  ) {

    const shuffledOptions = shuffleAsteroidOptions(
      task.data.options
    );

    pending.taskId = task.id;

    pending.taskState = {

      optionOrder: shuffledOptions.map(
        option => option.id
      )

    };

    saveDay2ResearchRecord();

    console.log(
      "New lever task state initialized:",
      pending.taskState
    );

  } else {

    console.log(
      "Saved lever task state retrieved:",
      pending.taskState
    );

  }

  // Reconstruct the saved answer arrangement.
  const options = pending.taskState.optionOrder.map(
    id => task.data.options.find(
      option => option.id === id
    )
  );

  consolePanel.style.setProperty(
    "--lever-count",
    options.length
  );

  // Generate a reusable mechanical lever.
  options.forEach((option, index) => {

    const lever = document.createElement("button");

    lever.type = "button";

    lever.className = "repair-lever-option";

    lever.dataset.optionId = option.id;

    lever.setAttribute("aria-pressed", "false");

    // Mechanical mounting plate.
    const plate = document.createElement("span");

    plate.className = "repair-lever-plate";

    plate.setAttribute("aria-hidden", "true");

    // Four mounting screws.
    for (let i = 0; i < 4; i++) {

      const screw = document.createElement("span");

      screw.className =
        `repair-lever-screw screw-${i + 1}`;

      plate.appendChild(screw);

    }

    // Recessed lever track.
    const track = document.createElement("span");

    track.className = "repair-lever-track";

    plate.appendChild(track);

    // Movable mechanical components.
    const mechanism = document.createElement("span");

    mechanism.className = "repair-lever-mechanism";

    const shaft = document.createElement("span");

    shaft.className = "repair-lever-shaft";

    const handle = document.createElement("span");

    handle.className = "repair-lever-handle";

    mechanism.append(shaft, handle);

    plate.appendChild(mechanism);

    // Lever identification label.
    const identifier = document.createElement("span");

    identifier.className = "repair-lever-identifier";

    identifier.textContent =
      `LEVER ${String.fromCharCode(65 + index)}`;

    // Scientific answer label.
    const answer = document.createElement("span");

    answer.className = "repair-lever-answer";

    answer.textContent = option.text;

    lever.append(
      plate,
      identifier,
      answer
    );

    consolePanel.appendChild(lever);

  });

  assembly.appendChild(consolePanel);

  workspace.appendChild(assembly);
  // ==========================================
  // LEVER GAMEPLAY — INTERACTION AND VALIDATION
  // ==========================================

  const levers = Array.from(
    consolePanel.querySelectorAll(
      ".repair-lever-option"
    )
  );

  const feedback = document.getElementById(
    "repairTaskFeedback"
  );

  let leverAttemptInProgress = false;
  let leverRepairComplete = false;
  let leverDrag = null;
  let suppressLeverClick = false;

  // Confirm that this repair is still active.
  function isCurrentLeverRepair() {

    return (
      assembly.isConnected &&
      !emergencyRepairOverlay.hidden &&
      day2ResearchRecord?.pendingAsteroidRepair === pending
    );

  }

  // Update the shared repair progress display.
  function updateLeverProgress(completed) {

    document.getElementById(
      "repairProgressCount"
    ).textContent = completed ? "1 / 1" : "0 / 1";

    document.querySelectorAll(
      "#repairProgressIndicators .repair-progress-indicator"
    ).forEach(indicator => {

      indicator.classList.toggle(
        "restored",
        completed
      );

    });

  }

  // Lock the correct lever in its activated position.
  function displaySuccessfulLever(lever) {

    leverRepairComplete = true;
    leverAttemptInProgress = false;

    lever.classList.add("pulled", "correct");

    lever.setAttribute("aria-pressed", "true");

    bulb.classList.remove("incorrect");
    bulb.classList.add("correct");

    levers.forEach(button => {

      button.disabled = true;

    });

    updateLeverProgress(true);

  }

  // Activate a selected electrical circuit.
  function activateLever(lever) {

    if (
      !isCurrentLeverRepair() ||
      leverAttemptInProgress ||
      leverRepairComplete ||
      leverDrag ||
      lever.disabled
    ) return;

    leverAttemptInProgress = true;

    // Move the selected handle downward.
    lever.classList.add("pulled");

    lever.setAttribute("aria-pressed", "true");

    // Validate the selected scientific answer.
    const correct =
      lever.dataset.optionId === task.data.correctOption;

    feedback.classList.remove(
      "correct",
      "incorrect"
    );

    if (correct) {

      // Illuminate the bulb and restore the system.
      displaySuccessfulLever(lever);

      markEmergencyRepairRestored();

      document.getElementById(
        "resumeAsteroidDefense"
      ).focus({
        preventScroll: true
      });

      console.log("Lever repair completed:", task.id);

      return;

    }

    // Temporarily activate the incorrect circuit.
    lever.classList.add("incorrect");

    bulb.classList.remove("correct");
    bulb.classList.add("incorrect");

    feedback.classList.add("incorrect");

    feedback.textContent =
      "Incorrect circuit. Try again.";

    console.log(
      "Incorrect lever activated:",
      lever.dataset.optionId
    );

    // Spring back after the temporary red illumination.
    setTimeout(() => {

      if (!isCurrentLeverRepair()) return;

      lever.classList.remove(
        "pulled",
        "incorrect"
      );

      lever.setAttribute(
        "aria-pressed",
        "false"
      );

      bulb.classList.remove("incorrect");

      leverAttemptInProgress = false;

    }, 800);

  }

  // ==========================================
  // LEVER GAMEPLAY — CLICK AND KEYBOARD
  // ==========================================

  levers.forEach(lever => {

    lever.addEventListener("click", event => {

      // Prevent a completed drag from also
      // registering as a separate click.
      if (
        suppressLeverClick &&
        event.detail !== 0
      ) {

        suppressLeverClick = false;

        event.preventDefault();

        return;

      }

      activateLever(lever);

    });

  });

  // ==========================================
  // LEVER GAMEPLAY — PHYSICAL DRAGGING
  // ==========================================

  levers.forEach(lever => {

    lever.addEventListener("pointerdown", event => {

      if (
        lever.disabled ||
        leverAttemptInProgress ||
        leverRepairComplete ||
        leverDrag ||
        !event.isPrimary ||
        event.button !== 0
      ) return;

      suppressLeverClick = false;

      // Allow ordinary clicking on answer labels.
      // Physical dragging begins on the mounting plate.
      if (
        !event.target.closest(".repair-lever-plate")
      ) return;

      const travel = parseFloat(
        getComputedStyle(lever).getPropertyValue(
          "--lever-travel"
        )
      ) || 80;

      leverDrag = {
        lever: lever,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        travel: travel,
        distance: 0,
        active: false
      };

      lever.setPointerCapture(event.pointerId);

    });

    lever.addEventListener("pointermove", event => {

      if (
        !leverDrag ||
        leverDrag.lever !== lever ||
        leverDrag.pointerId !== event.pointerId
      ) return;

      const movementX =
        event.clientX - leverDrag.startX;

      const movementY =
        event.clientY - leverDrag.startY;

      // Distinguish a deliberate drag from a click.
      if (!leverDrag.active) {

        if (
          Math.hypot(movementX, movementY) < 8
        ) return;

        leverDrag.active = true;

        lever.classList.add("dragging");

      }

      // Restrict the handle to its mechanical track.
      const distance = Math.max(
        0,
        Math.min(
          movementY,
          leverDrag.travel
        )
      );

      leverDrag.distance = distance;

      lever.style.setProperty(
        "--lever-offset",
        `${distance}px`
      );

    });

    lever.addEventListener("pointerup", event => {

      if (
        !leverDrag ||
        leverDrag.lever !== lever ||
        leverDrag.pointerId !== event.pointerId
      ) return;

      const wasDragging = leverDrag.active;

      // Require at least 60% of the available travel.
      const distance = Math.max(
        0,
        Math.min(
          event.clientY - leverDrag.startY,
          leverDrag.travel
        )
      );

      const fullyActivated =
        distance >= leverDrag.travel * 0.6;

      leverDrag = null;

      lever.classList.remove("dragging");

      lever.style.removeProperty("--lever-offset");

      // A normal click is handled separately.
      if (!wasDragging) return;

      suppressLeverClick = true;

      if (fullyActivated) {

        activateLever(lever);

      }

      // Otherwise, the handle returns to its
      // original position without submitting an answer.

    });

    // Safely cancel interrupted drag interactions.
    function cancelLeverDrag(event) {

      if (
        !leverDrag ||
        leverDrag.lever !== lever ||
        leverDrag.pointerId !== event.pointerId
      ) return;

      if (leverDrag.active) {

        suppressLeverClick = true;

      }

      leverDrag = null;

      lever.classList.remove("dragging");

      lever.style.removeProperty("--lever-offset");

    }

    lever.addEventListener(
      "pointercancel",
      cancelLeverDrag
    );

    lever.addEventListener(
      "lostpointercapture",
      cancelLeverDrag
    );

  });

  // Preserve the completed visual state if the
  // student reopens an already completed repair.
  if (pending.stage === "completed") {

    const correctLever = levers.find(
      lever =>
        lever.dataset.optionId === task.data.correctOption
    );

    if (correctLever) {

      displaySuccessfulLever(correctLever);

    }

  }
  console.log("Lever task rendered:", {
    task: task.id,
    options: options.map(option => option.id)
  });

}   
   // ==========================================
// DAY 2 — FIX THE GEARS
// ==========================================

function renderGearTask(task) {

  const workspace = document.getElementById(
    "repairTaskWorkspace"
  );

  const sequence = task.data.sequence;
  const gearCount = sequence.length;

     const pending =
    day2ResearchRecord.pendingAsteroidRepair;

  const validGearItemIds = new Set(
    sequence.map(item => item.id)
  );

  const savedGearState = pending.taskState;

  const assembly = document.createElement("div");
  assembly.className = "repair-gear-assembly";
     assembly.dataset.gearCount = gearCount;

  // Create the mechanical housing.
  const housing = document.createElement("div");
  housing.className = "repair-gear-housing";

  const heading = document.createElement("div");
  heading.className = "repair-gear-heading";
  heading.textContent = "MECHANICAL DRIVE ASSEMBLY";

  housing.appendChild(heading);

  const machine = document.createElement("div");
  machine.className = "repair-gear-machine";

  // ==========================================
  // GENERATE INTERLOCKING SVG GEARS
  // ==========================================

  const svgNamespace =
    "http://www.w3.org/2000/svg";

  const gearTrain = document.createElementNS(
    svgNamespace,
    "svg"
  );

  gearTrain.setAttribute(
    "class",
    "repair-gear-train"
  );

  gearTrain.setAttribute(
    "aria-hidden",
    "true"
  );

  // Alternate between large and small gears.
  const radii = Array.from(
    { length: gearCount },
    (_, index) => index % 2 === 0 ? 48 : 36
  );

  const centers = [];

  let centerX = radii[0] + 12;

  radii.forEach((radius, index) => {

    if (index > 0) {

      centerX += radii[index - 1] + radius;

    }

    centers.push(centerX);

  });

  const trainWidth =
    centers[gearCount - 1] +
    radii[gearCount - 1] + 12;

  gearTrain.setAttribute(
    "viewBox",
    `0 0 ${trainWidth} 132`
  );

  // Metallic gear finish.
  gearTrain.innerHTML = `
    <defs>
      <linearGradient
        id="repairGearMetal"
        x1="0%" y1="0%"
        x2="100%" y2="100%">
        <stop offset="0%" stop-color="#c1ccd4"/>
        <stop offset="35%" stop-color="#778996"/>
        <stop offset="70%" stop-color="#455563"/>
        <stop offset="100%" stop-color="#253440"/>
      </linearGradient>

      <radialGradient id="repairGearHub">
        <stop offset="0%" stop-color="#526775"/>
        <stop offset="100%" stop-color="#182733"/>
      </radialGradient>
    </defs>
  `;

  function createGear(radius, x, index) {

    const position = document.createElementNS(
      svgNamespace,
      "g"
    );

    position.setAttribute(
      "transform",
      `translate(${x} 66)`
    );

    const rotor = document.createElementNS(
      svgNamespace,
      "g"
    );

    rotor.setAttribute(
      "class",
      "repair-gear-rotor"
    );

    rotor.dataset.gearIndex = index;

    // Use proportional tooth counts.
    const teeth = radius === 48 ? 16 : 12;

    // Maintain consistent tooth dimensions
    // across both gear sizes.
    const toothPitch = Math.PI * 2 / teeth;
    const rootRadius = radius - 4;
    const tipRadius = radius + 2.5;

    // Alternate tooth and gap alignment.
    const phase = index % 2 === 0
      ? 0
      : toothPitch / 2;

    const points = [];

    // Generate tapered teeth with clearance
    // for the neighboring gears.
    const toothProfile = [
      { offset: -0.36, radius: rootRadius },
      { offset: -0.14, radius: tipRadius },
      { offset:  0.14, radius: tipRadius },
      { offset:  0.36, radius: rootRadius }
    ];

    for (let i = 0; i < teeth; i++) {

      const toothCenter =
        i * toothPitch + phase;

      toothProfile.forEach(point => {

        const angle =
          toothCenter + point.offset * toothPitch;

        points.push(
          `${Math.cos(angle) * point.radius},` +
          `${Math.sin(angle) * point.radius}`
        );

      });

    }

    const body = document.createElementNS(
      svgNamespace,
      "polygon"
    );

    body.setAttribute("points", points.join(" "));
    body.setAttribute("fill", "url(#repairGearMetal)");
    body.setAttribute("stroke", "#a6b5c0");
    body.setAttribute("stroke-width", "1.3");

    rotor.appendChild(body);

    function addCircle(cx, cy, r, fill, stroke) {

      const circle = document.createElementNS(
        svgNamespace,
        "circle"
      );

      circle.setAttribute("cx", cx);
      circle.setAttribute("cy", cy);
      circle.setAttribute("r", r);
      circle.setAttribute("fill", fill);
      circle.setAttribute("stroke", stroke);
      circle.setAttribute("stroke-width", "1.5");

      rotor.appendChild(circle);

    }

    // Machined inner ring.
    addCircle(
      0, 0,
      radius * 0.77,
      "none",
      "#344652"
    );

    // Recessed holes in the gear face.
    for (let i = 0; i < 6; i++) {

      const angle = i * Math.PI / 3;

      addCircle(
        Math.cos(angle) * radius * 0.55,
        Math.sin(angle) * radius * 0.55,
        radius * 0.12,
        "#14232e",
        "#8a9ca8"
      );

    }

    // Central mechanical hub.
    addCircle(
      0, 0,
      radius * 0.34,
      "url(#repairGearHub)",
      "#a0b0bc"
    );

    addCircle(
      0, 0,
      radius * 0.13,
      "#101c26",
      "#718593"
    );

    position.appendChild(rotor);

    return position;

  }

  radii.forEach((radius, index) => {

    gearTrain.appendChild(
      createGear(
        radius,
        centers[index],
        index
      )
    );

  });

  // ==========================================
  // GEAR MOUNTING POSITIONS
  // ==========================================

  const drive = document.createElement("div");
  drive.className = "repair-gear-drive";

  const driveBoard = document.createElement("div");
  driveBoard.className = "repair-gear-drive-board";

  driveBoard.style.aspectRatio =
    `${trainWidth} / 132`;

     // Maintain consistent gear sizes across
  // different assembly lengths.
  driveBoard.style.maxWidth =
    `${Math.min(480, trainWidth * 1.15)}px`;

  driveBoard.appendChild(gearTrain);

  centers.forEach((x, index) => {

    const slot = document.createElement("button");

    slot.type = "button";
    slot.className = "repair-gear-slot";
    slot.dataset.slotIndex = index;

    slot.style.left =
      `${x / trainWidth * 100}%`;

    slot.setAttribute(
      "aria-label",
      `Gear ${index + 1}, empty mounting position`
    );

    slot.disabled = true;

    slot.textContent = index + 1;

    driveBoard.appendChild(slot);

  });

  drive.appendChild(driveBoard);

  const direction = document.createElement("div");

  direction.className = "repair-gear-direction";

  direction.textContent =
    "FIRST  ───────────────→  LAST";

  drive.appendChild(direction);

  machine.appendChild(drive);

  // ==========================================
  // VERTICAL CONVEYOR BELT
  // ==========================================

  const conveyorAssembly =
    document.createElement("div");

  conveyorAssembly.className =
    "repair-gear-conveyor-assembly";

  const conveyorStatus =
    document.createElement("div");

  conveyorStatus.className =
    "repair-gear-conveyor-status";

  conveyorStatus.textContent = "STANDBY";

  const conveyor = document.createElement("div");

  conveyor.className = "repair-gear-conveyor";

  const belt = document.createElement("div");
  belt.className = "repair-gear-belt";

  const cargo = document.createElement("div");

  cargo.className =
    "repair-gear-cargo repair-gear-cargo-primary";

  cargo.textContent = "CARGO";

  const secondCargo = document.createElement("div");

  secondCargo.className =
    "repair-gear-cargo repair-gear-cargo-secondary";

  secondCargo.textContent = "CARGO";

  const receivingChute = document.createElement("div");

  receivingChute.className =
    "repair-gear-receiving-chute";

  receivingChute.setAttribute("aria-hidden", "true");

  conveyor.append(
    belt,
    cargo,
    secondCargo,
    receivingChute
  );

  const conveyorLabel =
    document.createElement("div");

  conveyorLabel.className =
    "repair-gear-conveyor-label";

  conveyorLabel.textContent = "CARGO LIFT";

  conveyorAssembly.append(
    conveyorStatus,
    conveyor,
    conveyorLabel
  );

  machine.appendChild(conveyorAssembly);

  housing.appendChild(machine);

  assembly.appendChild(housing);

  // ==========================================
  // AVAILABLE GEAR PLATES
  // ==========================================

  const inventory = document.createElement("div");

  inventory.className = "repair-gear-inventory";

  const inventoryHeading =
    document.createElement("div");

  inventoryHeading.className =
    "repair-gear-inventory-heading";

  inventoryHeading.textContent =
    "AVAILABLE GEAR PLATES";

  inventory.appendChild(inventoryHeading);

  const plateTray = document.createElement("div");

  plateTray.className = "repair-gear-plate-tray";

  plateTray.style.setProperty(
    "--gear-count",
    gearCount
  );

  // ==========================================
  // RESTORE OR RANDOMIZE GEAR INVENTORY
  // ==========================================

  const savedInventoryOrder =
    savedGearState?.inventoryOrder;

  const validInventoryOrder = (
    Array.isArray(savedInventoryOrder) &&
    savedInventoryOrder.length === gearCount &&
    new Set(savedInventoryOrder).size === gearCount &&
    savedInventoryOrder.every(
      itemId => validGearItemIds.has(itemId)
    )
  );

  let shuffledItems;

  if (validInventoryOrder) {

    // Restore the original randomized order.
    shuffledItems = savedInventoryOrder.map(
      itemId => sequence.find(
        item => item.id === itemId
      )
    );

  } else {

    // Randomize only when no valid order exists.
    shuffledItems = shuffleAsteroidOptions(sequence);

    // Prevent the inventory from revealing
    // the correct sequence by chance.
    if (
      shuffledItems.length > 1 &&
      shuffledItems.every(
        (item, index) => item.id === sequence[index].id
      )
    ) {

      shuffledItems.push(shuffledItems.shift());

    }

  }

  shuffledItems.forEach(item => {

    const plate = document.createElement("button");

    plate.type = "button";
    plate.className = "repair-gear-plate";
    plate.dataset.itemId = item.id;
    plate.textContent = item.text;

    // Interaction will be enabled in Round 2.
    plate.disabled = true;

    plateTray.appendChild(plate);

  });

  inventory.appendChild(plateTray);

  assembly.appendChild(inventory);

  // ==========================================
  // DRIVE ACTIVATION CONTROL
  // ==========================================

  const engageButton =
    document.createElement("button");

  engageButton.type = "button";
  engageButton.className = "repair-gear-engage";

  engageButton.textContent = "ENGAGE DRIVE SYSTEM";

  engageButton.disabled = true;

  assembly.appendChild(engageButton);

  workspace.appendChild(assembly);

     // ==========================================
  // FIX THE GEARS — INTERACTIVE ASSEMBLY
  // ==========================================

  const slots = Array.from(
    driveBoard.querySelectorAll(".repair-gear-slot")
  );

  const plates = Array.from(
    plateTray.querySelectorAll(".repair-gear-plate")
  );

  // ==========================================
  // RESTORE SAVED GEAR ASSEMBLY
  // ==========================================

  const savedInstalledPlates =
    savedGearState?.installedPlates;

  const validInstalledPlates = (
    Array.isArray(savedInstalledPlates) &&
    savedInstalledPlates.length === gearCount &&
    savedInstalledPlates.every(
      itemId =>
        itemId === null ||
        validGearItemIds.has(itemId)
    ) &&
    new Set(
      savedInstalledPlates.filter(
        itemId => itemId !== null
      )
    ).size === savedInstalledPlates.filter(
      itemId => itemId !== null
    ).length
  );

  // A null value represents an empty gear.
  const installedPlates = validInstalledPlates
    ? [...savedInstalledPlates]
    : Array(gearCount).fill(null);

  // Save the current inventory and assembly.
  function saveGearTaskState() {

    if (
      day2ResearchRecord?.pendingAsteroidRepair !== pending
    ) return;

    pending.taskState = {

      inventoryOrder: shuffledItems.map(
        item => item.id
      ),

      installedPlates: [...installedPlates]

    };

    saveDay2ResearchRecord();

  }

  let selectedItemId = null;
  let gearDrag = null;
  let suppressGearClick = false;

  let gearActivationInProgress = false;
  let gearRepairComplete = false;

  // Retrieve the scientific item associated with a plate.
  function getGearItem(itemId) {

    return sequence.find(
      item => item.id === itemId
    );

  }

  // ==========================================
  // ASSEMBLY CONTROLS
  // ==========================================

  const controls = document.createElement("div");
  controls.className = "repair-gear-controls";

  assembly.insertBefore(controls, engageButton);

  const returnButton = document.createElement("button");

  returnButton.type = "button";
  returnButton.className = "repair-gear-return";
  returnButton.textContent = "RETURN SELECTED PLATE";

  controls.append(returnButton, engageButton);

  // ==========================================
  // UPDATE THE VISIBLE ASSEMBLY
  // ==========================================

  function updateGearAssembly() {

    const controlsLocked =
      gearActivationInProgress ||
      gearRepairComplete;

    slots.forEach((slot, index) => {

      const itemId = installedPlates[index];
      const item = getGearItem(itemId);

slot.disabled = controlsLocked;

      slot.classList.toggle(
        "installed",
        Boolean(item)
      );

      slot.classList.toggle(
        "selected",
        Boolean(item) && itemId === selectedItemId
      );

      slot.classList.toggle(
        "available-target",
        selectedItemId !== null &&
        itemId !== selectedItemId
      );

      slot.textContent = item
        ? item.text
        : index + 1;

      slot.setAttribute(
        "aria-label",
        item
          ? `Gear ${index + 1}: ${item.text}`
          : `Gear ${index + 1}, empty mounting position`
      );

      slot.setAttribute(
        "aria-pressed",
        String(
          Boolean(item) &&
          itemId === selectedItemId
        )
      );

    });

    plates.forEach(plate => {

      const itemId = plate.dataset.itemId;

      const installed =
        installedPlates.includes(itemId);

      plate.disabled =
        installed || controlsLocked;

      plate.classList.toggle(
        "installed-in-gear",
        installed
      );

      plate.classList.toggle(
        "selected",
        !installed && itemId === selectedItemId
      );

      plate.setAttribute(
        "aria-pressed",
        String(
          !installed && itemId === selectedItemId
        )
      );

    });

    // Allow removal only when an installed plate
    // is currently selected.
    returnButton.disabled =
      controlsLocked ||
      selectedItemId === null ||
      !installedPlates.includes(selectedItemId);

    // Enable activation only when every gear is filled.
    engageButton.disabled =
      controlsLocked ||
      installedPlates.some(itemId => itemId === null);

  }

  // ==========================================
  // SELECT AND DESELECT PLATES
  // ==========================================

  function selectGearItem(itemId) {

    if (
      gearActivationInProgress ||
      gearRepairComplete
    ) return;

    selectedItemId =
      selectedItemId === itemId
        ? null
        : itemId;

    updateGearAssembly();

  }

  // ==========================================
  // INSTALL, MOVE OR SWAP A PLATE
  // ==========================================
  // Clear the mechanical failure warning
  // when the student revises the assembly.
  function clearGearFailure() {

    assembly.classList.remove("gear-jammed");

    conveyorStatus.textContent = "STANDBY";

    const repairFeedback = document.getElementById(
      "repairTaskFeedback"
    );

    repairFeedback.textContent = "";

    repairFeedback.classList.remove("incorrect");

  }
   
  function installGearItem(itemId, targetIndex) {

    if (
      gearActivationInProgress ||
      gearRepairComplete
    ) return;

    if (!getGearItem(itemId)) return;

    if (
      !Number.isInteger(targetIndex) ||
      targetIndex < 0 ||
      targetIndex >= gearCount
    ) return;

    const sourceIndex =
      installedPlates.indexOf(itemId);

    // Dropping a plate onto its own gear
    // does not change the assembly.
    if (sourceIndex === targetIndex) {

      selectedItemId = null;
      updateGearAssembly();
      return;

    }

    const displacedItem =
      installedPlates[targetIndex];

    // Swap installed plates when necessary.
    if (sourceIndex !== -1) {

      installedPlates[sourceIndex] =
        displacedItem;

    }

    // If the source was the inventory,
    // any displaced item returns to inventory.
    installedPlates[targetIndex] = itemId;

    saveGearTaskState();

    clearGearFailure();

    selectedItemId = null;

    updateGearAssembly();

    slots[targetIndex].focus({
      preventScroll: true
    });

  }

  // ==========================================
  // RETURN A PLATE TO INVENTORY
  // ==========================================

  function returnGearItem(itemId) {

    if (
      gearActivationInProgress ||
      gearRepairComplete
    ) return;

    const sourceIndex =
      installedPlates.indexOf(itemId);

    if (sourceIndex === -1) return;

    installedPlates[sourceIndex] = null;

    saveGearTaskState();

    clearGearFailure();

    selectedItemId = null;

    updateGearAssembly();

    const returnedPlate = plates.find(
      plate => plate.dataset.itemId === itemId
    );

    if (returnedPlate) {

      returnedPlate.focus({
        preventScroll: true
      });

    }

  }

  returnButton.addEventListener("click", () => {

    if (selectedItemId !== null) {

      returnGearItem(selectedItemId);

    }

  });

  // ==========================================
  // CLICK AND KEYBOARD INTERACTION
  // ==========================================

  plates.forEach(plate => {

    plate.addEventListener("click", event => {

      if (
        suppressGearClick &&
        event.detail !== 0
      ) {

        suppressGearClick = false;
        return;

      }

      if (plate.disabled) return;

      selectGearItem(plate.dataset.itemId);

    });

  });

  slots.forEach((slot, index) => {

    slot.addEventListener("click", event => {

      if (
        suppressGearClick &&
        event.detail !== 0
      ) {

        suppressGearClick = false;
        return;

      }

      const itemId = installedPlates[index];

      if (selectedItemId !== null) {

        if (selectedItemId === itemId) {

          selectGearItem(itemId);

        } else {

          installGearItem(
            selectedItemId,
            index
          );

        }

      } else if (itemId !== null) {

        selectGearItem(itemId);

      }

    });

  });

  // ==========================================
  // DRAG-AND-DROP INTERACTION
  // ==========================================

  function clearGearDropHighlights() {

    slots.forEach(slot => {

      slot.classList.remove("drop-target");

    });

    inventory.classList.remove("drop-target");

  }

  function getGearDropTarget(x, y) {

    const element =
      document.elementFromPoint(x, y);

    if (!element) return null;

    const slot = element.closest(
      ".repair-gear-slot"
    );

    if (slot && slots.includes(slot)) {

      return {
        type: "slot",
        element: slot,
        index: Number(slot.dataset.slotIndex)
      };

    }

    if (inventory.contains(element)) {

      return {
        type: "inventory",
        element: inventory
      };

    }

    return null;

  }

  function clearGearDrag() {

    if (!gearDrag) return;

    if (gearDrag.ghost) {

      gearDrag.ghost.remove();

    }

    gearDrag.source.classList.remove("dragging");

    clearGearDropHighlights();

    gearDrag = null;

  }

  function enableGearDragging(element, getItemId) {

    element.addEventListener(
      "pointerdown",
      event => {

        if (
          gearDrag ||
          element.disabled ||
          !event.isPrimary ||
          event.button !== 0
        ) return;

        suppressGearClick = false;

        const itemId = getItemId();

        if (!itemId) return;

        gearDrag = {
          itemId: itemId,
          source: element,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          active: false,
          ghost: null
        };

        element.setPointerCapture(
          event.pointerId
        );

      }
    );

    element.addEventListener(
      "pointermove",
      event => {

        if (
          !gearDrag ||
          gearDrag.source !== element ||
          gearDrag.pointerId !== event.pointerId
        ) return;

        const distance = Math.hypot(
          event.clientX - gearDrag.startX,
          event.clientY - gearDrag.startY
        );

        // Distinguish dragging from ordinary clicking.
        if (!gearDrag.active) {

          if (distance < 8) return;

          gearDrag.active = true;

          selectedItemId = gearDrag.itemId;

          updateGearAssembly();

          element.classList.add("dragging");

          const ghost = document.createElement("div");

          ghost.className =
            "repair-gear-drag-ghost";

          ghost.textContent =
            getGearItem(gearDrag.itemId).text;

          document.body.appendChild(ghost);

          gearDrag.ghost = ghost;

        }

        gearDrag.ghost.style.left =
          `${event.clientX}px`;

        gearDrag.ghost.style.top =
          `${event.clientY}px`;

        clearGearDropHighlights();

        const target = getGearDropTarget(
          event.clientX,
          event.clientY
        );

        if (target) {

          target.element.classList.add(
            "drop-target"
          );

        }

      }
    );

    element.addEventListener(
      "pointerup",
      event => {

        if (
          !gearDrag ||
          gearDrag.source !== element ||
          gearDrag.pointerId !== event.pointerId
        ) return;

        const wasDragging = gearDrag.active;
        const itemId = gearDrag.itemId;

        const target = wasDragging
          ? getGearDropTarget(
              event.clientX,
              event.clientY
            )
          : null;

        clearGearDrag();

        // An ordinary click is handled separately.
        if (!wasDragging) return;

        suppressGearClick = true;

        if (target?.type === "slot") {

          installGearItem(
            itemId,
            target.index
          );

        } else if (
          target?.type === "inventory"
        ) {

          returnGearItem(itemId);

          selectedItemId = null;
          updateGearAssembly();

        } else {

          // An invalid drop leaves the original
          // assembly unchanged.
          selectedItemId = null;
          updateGearAssembly();

        }

      }
    );

    function cancelGearDrag(event) {

      if (
        !gearDrag ||
        gearDrag.source !== element ||
        gearDrag.pointerId !== event.pointerId
      ) return;

      if (gearDrag.active) {

        suppressGearClick = true;

      }

      clearGearDrag();

      selectedItemId = null;

      updateGearAssembly();

    }

    element.addEventListener(
      "pointercancel",
      cancelGearDrag
    );

    element.addEventListener(
      "lostpointercapture",
      cancelGearDrag
    );

  }

  plates.forEach(plate => {

    enableGearDragging(
      plate,
      () => plate.dataset.itemId
    );

  });

  slots.forEach((slot, index) => {

    enableGearDragging(
      slot,
      () => installedPlates[index]
    );

  });

  // Allow students to cancel a selection.
  assembly.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    if (gearDrag?.active) {

      suppressGearClick = true;

    }

    clearGearDrag();

    selectedItemId = null;

    updateGearAssembly();

  });
  // ==========================================
  // FIX THE GEARS — DRIVE SYSTEM ACTIVATION
  // ==========================================

  const feedback = document.getElementById(
    "repairTaskFeedback"
  );

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );
  // ==========================================
  // NATIVE SVG GEAR ROTATION
  // ==========================================

  const gearRotors = Array.from(
    gearTrain.querySelectorAll(".repair-gear-rotor")
  );

  // Rotate each gear around its own central hub.
  function setGearRotation(angle) {

    gearRotors.forEach((rotor, index) => {

      const rotation = index % 2 === 0
        ? angle
        : -angle * (16 / 12);

      rotor.style.setProperty(
        "transform-box",
        "fill-box",
        "important"
      );

      rotor.style.setProperty(
        "transform-origin",
        "center",
        "important"
      );

      rotor.style.setProperty(
        "transform",
        `rotate(${rotation}deg)`,
        "important"
      );

    });

  }

  // Animate the gears attempting to overcome
  // mechanical resistance.
  function animateGearStruggle(duration) {

    if (reducedMotion.matches) return;

    const startTime = performance.now();

    const rotationPoints = [
      0, 18, 8, 30, 16, 45
    ];

    function animateFrame(now) {

      if (!isCurrentGearRepair()) return;

      if (!assembly.classList.contains(
        "gear-struggling"
      )) return;

      const progress = Math.min(
        (now - startTime) / duration,
        1
      );

      const position =
        progress * (rotationPoints.length - 1);

      const index = Math.min(
        Math.floor(position),
        rotationPoints.length - 2
      );

      const fraction = position - index;

      const angle =
        rotationPoints[index] +
        (
          rotationPoints[index + 1] -
          rotationPoints[index]
        ) * fraction;

      setGearRotation(angle);

      if (progress < 1) {

        requestAnimationFrame(animateFrame);

      }

    }

    requestAnimationFrame(animateFrame);

  }
     // ==========================================
  // CONTINUOUS MECHANICAL DRIVE ROTATION
  // ==========================================

  let gearDriveAnimationFrame = null;

  function startGearDriveRotation() {

    // Prevent duplicate animation loops.
    if (gearDriveAnimationFrame !== null) return;

    if (reducedMotion.matches) return;

    const startTime = performance.now();

    function rotateDrive(now) {

      // Stop when the student leaves the repair.
      if (
        !isCurrentGearRepair() ||
        !assembly.classList.contains("gear-running")
      ) {

        gearDriveAnimationFrame = null;

        return;

      }

      // Respect changes to accessibility settings.
      if (reducedMotion.matches) {

        setGearRotation(0);

        gearDriveAnimationFrame = null;

        return;

      }

      const elapsed = now - startTime;

      // Large gears complete one revolution
      // every four seconds.
      const angle = (elapsed / 4000) * 360;

      setGearRotation(angle);

      gearDriveAnimationFrame =
        requestAnimationFrame(rotateDrive);

    }

    gearDriveAnimationFrame =
      requestAnimationFrame(rotateDrive);

  }
  // Ensure delayed animations cannot affect
  // a different emergency repair.
  function isCurrentGearRepair() {

    return (
      assembly.isConnected &&
      !emergencyRepairOverlay.hidden &&
      day2ResearchRecord?.pendingAsteroidRepair === pending
    );

  }

  // Update the shared repair progress display.
  function updateGearProgress(completed) {

    document.getElementById(
      "repairProgressCount"
    ).textContent = completed ? "1 / 1" : "0 / 1";

    document.querySelectorAll(
      "#repairProgressIndicators .repair-progress-indicator"
    ).forEach(indicator => {

      indicator.classList.toggle(
        "restored",
        completed
      );

    });

  }

  // Display the fully restored machinery.
  function displaySuccessfulGearRepair() {

    gearActivationInProgress = false;
    gearRepairComplete = true;

    selectedItemId = null;

    assembly.classList.remove(
      "gear-testing",
      "gear-jammed"
    );

    assembly.classList.add(
      "gear-running",
      "gear-restored"
    );

    startGearDriveRotation();

    conveyorStatus.textContent = "OPERATIONAL";

    engageButton.textContent =
      "DRIVE SYSTEM ENGAGED";

    updateGearAssembly();

    updateGearProgress(true);

  }

  // ==========================================
  // TEST THE COMPLETE SCIENTIFIC SEQUENCE
  // ==========================================

  function activateGearDrive() {

    if (!isCurrentGearRepair()) return;

    if (
      gearActivationInProgress ||
      gearRepairComplete ||
      gearDrag ||
      installedPlates.some(itemId => itemId === null)
    ) return;

    clearGearFailure();

    gearActivationInProgress = true;

    selectedItemId = null;

    updateGearAssembly();

    feedback.textContent = "";

    feedback.classList.remove(
      "correct",
      "incorrect"
    );

    engageButton.textContent =
      "TESTING DRIVE SYSTEM...";

    conveyorStatus.textContent = "TESTING";

    assembly.classList.add("gear-testing");

    // Validate the entire assembly simultaneously.
    const correctSequence = sequence.every(
      (item, index) =>
        installedPlates[index] === item.id
    );

        // ==========================================
    // INCORRECT ASSEMBLY
    // ==========================================

    if (!correctSequence) {

      const motionReduced = reducedMotion.matches;

      console.log(
        "Gear animation reduced-motion setting:",
        motionReduced
      );

      // Stage 1: Attempt to start the machinery.

      assembly.classList.add("gear-struggling");

      conveyorStatus.textContent = "STARTING";

      feedback.textContent =
        "Attempting to engage mechanical drive...";

      animateGearStruggle(1500);

      // Stage 2: Mechanical resistance and impact.

      setTimeout(() => {

        if (!isCurrentGearRepair()) return;

        assembly.classList.remove("gear-struggling");

        assembly.classList.add("gear-seized");

        if (!motionReduced) {

          setGearRotation(45);

          emergencyRepairPanel.classList.add(
            "gear-impact-shake"
          );

        }

        conveyorStatus.textContent = "STALLING";

        feedback.textContent =
          "Mechanical resistance detected...";

      }, motionReduced ? 400 : 1500);

      // Stage 3: Display the mechanical failure.

      setTimeout(() => {

        if (!isCurrentGearRepair()) return;

        emergencyRepairPanel.classList.remove(
          "gear-impact-shake"
        );

        assembly.classList.remove("gear-seized");

        assembly.classList.add("gear-jammed");

        conveyorStatus.textContent = "JAMMED";

        feedback.classList.add("incorrect");

        feedback.textContent =
          "Drive system jammed. Reconsider the sequence and try again.";

      }, motionReduced ? 800 : 2300);

      // Stage 4: Automatically reset the machinery.

      setTimeout(() => {

        if (!isCurrentGearRepair()) return;

        assembly.classList.remove(
          "gear-testing",
          "gear-struggling",
          "gear-seized",
          "gear-jammed"
        );

        emergencyRepairPanel.classList.remove(
          "gear-impact-shake"
        );

        setGearRotation(0);

        conveyorStatus.textContent = "STANDBY";

        gearActivationInProgress = false;

        engageButton.textContent =
          "ENGAGE DRIVE SYSTEM";

        updateGearAssembly();

        engageButton.focus({
          preventScroll: true
        });

      }, motionReduced ? 2500 : 4000);

      return;

    }
    // ==========================================
    // CORRECT ASSEMBLY
    // ==========================================

    assembly.classList.remove("gear-testing");

    assembly.classList.add("gear-running");

    startGearDriveRotation();

    conveyorStatus.textContent = "RUNNING";

    engageButton.textContent =
      "DRIVE SYSTEM ENGAGED";

    feedback.textContent =
      "Sequence verified. Mechanical transport system restarting...";

    console.log("Correct gear sequence:", task.id);

    // Allow the cargo to reach the top
    // before completing the emergency repair.
    setTimeout(() => {

      if (!isCurrentGearRepair()) return;

      displaySuccessfulGearRepair();

      markEmergencyRepairRestored();

      document.getElementById(
        "resumeAsteroidDefense"
      ).focus({
        preventScroll: true
      });

      console.log("Gear repair completed:", task.id);

    }, reducedMotion.matches ? 250 : 3000);

  }

  engageButton.addEventListener(
    "click",
    activateGearDrive
  );

  // Restore the completed appearance if this
  // emergency repair has already been resolved.
  if (pending.stage === "completed") {

    sequence.forEach((item, index) => {

      installedPlates[index] = item.id;

    });

    displaySuccessfulGearRepair();

  }

  // Save the initial or restored assembly.
  saveGearTaskState();

  // Initialize all interactive controls.
  updateGearAssembly();

  console.log("Gear task rendered:", {
    task: task.id,
    gearCount: gearCount
  });

}
   
/* ==========================================
   REFUEL THE SHIP — VISUAL CONSTRUCTION
   ========================================== */

function renderRefuelTask(task) {

  const workspace = document.getElementById(
    "repairTaskWorkspace"
  );

  const categories = task.data.categories;
  const items = task.data.items;

  const station = document.createElement("div");
  station.className = "repair-refuel-station";
  station.dataset.reservoirCount = categories.length;

  station.style.setProperty(
    "--reservoir-count",
    categories.length
  );

  // Main industrial housing.
  const housing = document.createElement("div");
  housing.className = "repair-refuel-housing";

  const heading = document.createElement("div");
  heading.className = "repair-refuel-heading";
  heading.textContent = "EMERGENCY REFUELING STATION";

  housing.appendChild(heading);

  // Overall fuel system status.
  const status = document.createElement("div");
  status.className = "repair-refuel-status";
  status.textContent = "STANDBY — FUEL REQUIRED";

  housing.appendChild(status);
  // Reserve a stable location for refueling feedback.
  const refuelFeedbackSlot =
    document.createElement("div");

  refuelFeedbackSlot.className =
    "repair-refuel-feedback-slot";

  const sharedRefuelFeedback =
    document.getElementById("repairTaskFeedback");

  refuelFeedbackSlot.appendChild(
    sharedRefuelFeedback
  );

  housing.appendChild(refuelFeedbackSlot);
  // Shared upper fuel distribution manifold.
  const manifold = document.createElement("div");
  manifold.className = "repair-refuel-manifold";
  manifold.setAttribute("aria-hidden", "true");

  const manifoldFlow = document.createElement("div");
  manifoldFlow.className = "repair-refuel-manifold-flow";

  manifold.appendChild(manifoldFlow);
  housing.appendChild(manifold);

  // Reservoir array.
  const reservoirGrid = document.createElement("div");
  reservoirGrid.className = "repair-refuel-reservoir-grid";

  categories.forEach(category => {

    const reservoir = document.createElement("div");
    reservoir.className = "repair-refuel-reservoir";
    reservoir.dataset.categoryId = category.id;

    // Upper pipe connection.
    const pipe = document.createElement("div");
    pipe.className = "repair-refuel-pipe";

    const pipeFlow = document.createElement("div");
    pipeFlow.className = "repair-refuel-pipe-flow";

    pipe.appendChild(pipeFlow);

    // Metal reservoir body.
    const tank = document.createElement("div");
    tank.className = "repair-refuel-tank";

    // Analog pressure gauge.
    const gauge = document.createElement("div");
    gauge.className = "repair-refuel-gauge";
    gauge.setAttribute("aria-hidden", "true");

    gauge.innerHTML = `
      <svg viewBox="0 0 60 60">
        <circle cx="30" cy="30" r="28"
          fill="#344652" stroke="#aab9c3"
          stroke-width="2"/>
        <circle cx="30" cy="30" r="23"
          fill="#dbe3e8" stroke="#182b37"
          stroke-width="2"/>

        <path d="M46 17 A21 21 0 0 1 50 35"
          fill="none" stroke="#45a36d"
          stroke-width="4"/>

        <path d="M49 38 A21 21 0 0 1 43 47"
          fill="none" stroke="#dc4545"
          stroke-width="4"/>

        <g stroke="#344652" stroke-width="1.5">
          <path d="M30 9 V15"/>
          <path d="M12 19 L17 22"/>
          <path d="M9 30 H15"/>
          <path d="M12 41 L17 38"/>
          <path d="M19 12 L22 17"/>
          <path d="M41 12 L38 17"/>
          <path d="M45 22 L50 19"/>
          <path d="M45 30 H51"/>
          <path d="M43 38 L48 41"/>
        </g>

        <g class="repair-refuel-gauge-needle"
          transform="rotate(-115 30 30)">
          <path d="M30 34 V12"
            stroke="#b42335"
            stroke-width="2.5"
            stroke-linecap="round"/>
        </g>

        <circle cx="30" cy="30" r="3.5"
          fill="#344652"/>

        <text x="30" y="44"
          text-anchor="middle"
          font-size="6"
          font-weight="bold"
          fill="#344652">PRESSURE</text>
      </svg>
    `;

    // Physical warning indicator.
    const indicator = document.createElement("span");
    indicator.className = "repair-refuel-indicator";
    indicator.setAttribute("aria-hidden", "true");

    // Transparent fuel-level window.
    const window = document.createElement("div");
    window.className = "repair-refuel-window";
    window.setAttribute("aria-hidden", "true");

    const liquid = document.createElement("div");
    liquid.className = "repair-refuel-liquid";

    const surface = document.createElement("div");
    surface.className = "repair-refuel-liquid-surface";

    liquid.appendChild(surface);

    // Reserve bubble elements for later animations.
    for (let i = 0; i < 5; i++) {

      const bubble = document.createElement("span");
      bubble.className = "repair-refuel-bubble";

      bubble.style.setProperty(
        "--bubble-index",
        i
      );

      liquid.appendChild(bubble);
    }

    const markings = document.createElement("div");
    markings.className = "repair-refuel-markings";

    for (let i = 0; i < 5; i++) {

      const mark = document.createElement("span");
      markings.appendChild(mark);
    }

    window.append(liquid, markings);

    // Scientific category label.
    const label = document.createElement("div");
    label.className = "repair-refuel-tank-label";
    label.textContent = category.label;

    tank.append(gauge, indicator, window, label);

    // Lower intake coupling.
    const intake = document.createElement("div");
    intake.className = "repair-refuel-intake";
    intake.setAttribute("aria-hidden", "true");

    // Flexible docking area.
    const dock = document.createElement("div");
    dock.className = "repair-refuel-dock";
    dock.dataset.categoryId = category.id;

    const dockHeading = document.createElement("div");
    dockHeading.className = "repair-refuel-dock-heading";
    dockHeading.textContent = "CANISTER DOCK";

    const dockContents = document.createElement("div");
    dockContents.className = "repair-refuel-dock-contents";

    const placeholder = document.createElement("div");
    placeholder.className = "repair-refuel-dock-placeholder";
    placeholder.textContent = "AWAITING FUEL";

    dockContents.appendChild(placeholder);
    dock.append(dockHeading, dockContents);

    reservoir.append(pipe, tank, intake, dock);
    reservoirGrid.appendChild(reservoir);

  });

  housing.appendChild(reservoirGrid);
  station.appendChild(housing);

  // Available fuel canisters.
  const inventory = document.createElement("div");
  inventory.className = "repair-refuel-inventory";

  const inventoryHeading = document.createElement("div");
  inventoryHeading.className = "repair-refuel-heading";
  inventoryHeading.textContent = "AVAILABLE FUEL CANISTERS";

  const tray = document.createElement("div");
  tray.className = "repair-refuel-tray";


  // Restore the saved refueling inventory order.
  const savedRefuelState =
    day2ResearchRecord.pendingAsteroidRepair?.taskState;

  const savedRefuelOrder =
    savedRefuelState?.inventoryOrder;

  const validRefuelOrder =
    Array.isArray(savedRefuelOrder) &&
    savedRefuelOrder.length === items.length &&
    new Set(savedRefuelOrder).size === items.length &&
    savedRefuelOrder.every(id =>
      items.some(item => item.id === id)
    );

  const shuffledItems = validRefuelOrder
    ? savedRefuelOrder.map(id =>
        items.find(item => item.id === id)
      )
    : shuffleAsteroidOptions(items);


  shuffledItems.forEach(item => {

    const canister = document.createElement("button");
    canister.type = "button";
    canister.className = "repair-refuel-canister";
    canister.dataset.itemId = item.id;
    canister.disabled = true;

    const label = document.createElement("span");
    label.className = "repair-refuel-canister-label";
    label.textContent = item.text;

    const fuelWindow = document.createElement("span");
    fuelWindow.className = "repair-refuel-canister-window";
    fuelWindow.setAttribute("aria-hidden", "true");

    const fuel = document.createElement("span");
    fuel.className = "repair-refuel-canister-fuel";

    fuelWindow.appendChild(fuel);
    canister.append(label, fuelWindow);

    tray.appendChild(canister);

  });

  inventory.append(inventoryHeading, tray);
  station.appendChild(inventory);

  // Pump activation control.
  const activateButton = document.createElement("button");
  activateButton.type = "button";
  activateButton.className = "repair-refuel-activate";
  activateButton.textContent = "ACTIVATE FUEL PUMPS";
  activateButton.disabled = true;

  const controls = document.createElement("div");
  controls.className = "repair-refuel-controls";

  const resumeButton = document.getElementById(
    "resumeAsteroidDefense"
  );

  // Keep the original Resume button in its shared location.
  // Create a synchronized control for the refueling station.
  const refuelResumeButton = document.createElement("button");

  refuelResumeButton.type = "button";
  refuelResumeButton.className = resumeButton.className;
  refuelResumeButton.textContent = resumeButton.textContent;
  refuelResumeButton.disabled = resumeButton.disabled;

  refuelResumeButton.addEventListener("click", () => {
    resumeButton.click();
  });

  const resumeObserver = new MutationObserver(() => {
    refuelResumeButton.disabled = resumeButton.disabled;
  });

  resumeObserver.observe(resumeButton, {
    attributes: true,
    attributeFilter: ["disabled"]
  });

  const cleanupObserver = new MutationObserver(() => {
    if (!station.isConnected) {
      resumeObserver.disconnect();
      cleanupObserver.disconnect();
    }
  });

  cleanupObserver.observe(workspace, {
    childList: true
  });

  controls.append(activateButton, refuelResumeButton);

  station.appendChild(controls);
  workspace.appendChild(station);
  // ==========================================
  // REFUEL — INTERACTIVE CLASSIFICATION
  // ==========================================

  const canisters = Array.from(
    tray.querySelectorAll(".repair-refuel-canister")
  );

  const docks = Array.from(
    station.querySelectorAll(".repair-refuel-dock")
  );


  // Restore saved canister assignments.
  const savedRefuelAssignments =
    savedRefuelState?.assignments;

  const assignments = new Map(
    items.map(item => {

      const savedCategory =
        savedRefuelAssignments?.[item.id];

      const validCategory = categories.some(
        category => category.id === savedCategory
      );

      return [
        item.id,
        validCategory ? savedCategory : null
      ];

    })
  );

  let selectedCanisterId = null;
  let refuelDrag = null;
  let suppressRefuelClick = false;

  let refuelActivationInProgress = false;
  let refuelRepairComplete = false;

  // Preserve previously earned diagnostic assistance.
  let refuelFailedAttempts =
    Number.isSafeInteger(savedRefuelState?.failedAttempts) &&
    savedRefuelState.failedAttempts >= 0
      ? savedRefuelState.failedAttempts
      : 0;

  let refuelFailureFeedbackActive =
    savedRefuelState?.failureFeedbackActive === true;

  const refuelFaultCategories = new Set();

  const pendingRefuelRepair =
    day2ResearchRecord.pendingAsteroidRepair;

  const refuelFeedback =
    document.getElementById("repairTaskFeedback");

  const refuelReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)");

  // ==========================================
  // REFUEL — PERSISTENT TASK STATE
  // ==========================================

  function saveRefuelTaskState() {

    if (!isCurrentRefuelRepair()) return;

    pendingRefuelRepair.taskState = {

      inventoryOrder: shuffledItems.map(
        item => item.id
      ),

      assignments: Object.fromEntries(
        assignments
      ),

      failedAttempts: refuelFailedAttempts,

      failureFeedbackActive:
        refuelFailureFeedbackActive

    };

    saveDay2ResearchRecord();

  }

  // Restore the physical placement of saved canisters.
  function restoreRefuelAssignments() {

    canisters.forEach(canister => {

      const itemId = canister.dataset.itemId;

      const categoryId =
        assignments.get(itemId);

      if (categoryId === null) {

        tray.appendChild(canister);

        return;

      }

      const dock = docks.find(
        dock => dock.dataset.categoryId === categoryId
      );

      if (!dock) return;

      dock.querySelector(
        ".repair-refuel-dock-contents"
      ).appendChild(canister);

    });

  }


  // Check that this repair is still active.
  function isCurrentRefuelRepair() {
    return station.isConnected &&
      !emergencyRepairOverlay.hidden &&
      day2ResearchRecord?.pendingAsteroidRepair ===
        pendingRefuelRepair;
  }

  function refuelInteractionLocked() {
    return refuelActivationInProgress ||
      refuelRepairComplete;
  }

  // Update all selection and docking indicators.
  function updateRefuelAssembly() {

    const locked = refuelInteractionLocked();

    canisters.forEach(canister => {

      const itemId = canister.dataset.itemId;
      const categoryId = assignments.get(itemId);

      const selected =
        selectedCanisterId === itemId;

      canister.disabled = locked;

      canister.classList.toggle(
        "selected",
        selected
      );

      canister.classList.toggle(
        "docked",
        categoryId !== null
      );

      canister.setAttribute(
        "aria-pressed",
        String(selected)
      );

      const item = items.find(
        item => item.id === itemId
      );

      const category = categories.find(
        category => category.id === categoryId
      );

      canister.setAttribute(
        "aria-label",
        category
          ? `${item.text}, docked at ${category.label}`
          : `${item.text}, available fuel canister`
      );

    });

    docks.forEach(dock => {

      const categoryId = dock.dataset.categoryId;

      const count = Array.from(
        assignments.values()
      ).filter(id => id === categoryId).length;

      const placeholder = dock.querySelector(
        ".repair-refuel-dock-placeholder"
      );

      placeholder.hidden = count > 0;

      dock.classList.toggle(
        "available-target",
        !locked && selectedCanisterId !== null
      );

      const category = categories.find(
        category => category.id === categoryId
      );

      dock.setAttribute(
        "aria-label",
        `${category.label} canister dock, ${count} canisters`
      );

      dock.tabIndex = locked ? -1 : 0;

    });

    const availableCount = Array.from(
      assignments.values()
    ).filter(id => id === null).length;

    emptyInventoryMessage.hidden =
      availableCount !== 0;

    inventory.classList.toggle(
      "available-target",
      !locked &&
      selectedCanisterId !== null &&
      assignments.get(selectedCanisterId) !== null
    );

    inventory.tabIndex = locked ? -1 : 0;

    const allDocked = availableCount === 0;

    activateButton.disabled =
      locked || !allDocked;

    if (!locked) {
      status.textContent = allDocked
        ? "READY — ACTIVATE FUEL PUMPS"
        : "STANDBY — FUEL REQUIRED";
    }

  }

  // Move a canister into a reservoir dock
  // or return it to the available inventory.
  function moveRefuelCanister(
    itemId,
    categoryId
  ) {

    if (!isCurrentRefuelRepair()) return;
    if (refuelInteractionLocked()) return;
    if (!assignments.has(itemId)) return;

    const canister = canisters.find(
      button => button.dataset.itemId === itemId
    );

    if (!canister) return;

    let destination = tray;

    if (categoryId !== null) {

      const dock = docks.find(
        dock => dock.dataset.categoryId === categoryId
      );

      if (!dock) return;

      destination = dock.querySelector(
        ".repair-refuel-dock-contents"
      );

    }

    const previousCategoryId = assignments.get(itemId);

    assignments.set(itemId, categoryId);

    destination.appendChild(canister);

    if (previousCategoryId !== categoryId) {
      clearRefuelFaultFeedback();
    }

    // Restore the original inventory ordering
    // whenever a canister is returned.
    if (categoryId === null) {

      canisters.forEach(button => {

        if (
          assignments.get(button.dataset.itemId) === null
        ) {
          tray.appendChild(button);
        }

      });

    }

    selectedCanisterId = null;

    updateRefuelAssembly();

    saveRefuelTaskState();

    canister.focus({ preventScroll: true });

  }

  // Empty inventory message also serves as
  // a visible return destination.
  const emptyInventoryMessage =
    document.createElement("div");

  emptyInventoryMessage.className =
    "repair-refuel-empty-inventory";

  emptyInventoryMessage.textContent =
    "ALL CANISTERS DOCKED";

  emptyInventoryMessage.hidden = true;

  inventory.appendChild(emptyInventoryMessage);

  inventory.setAttribute(
    "aria-label",
    "Available fuel inventory. Select to return a docked canister."
  );

  // ==========================================
  // REFUEL — SELECT AND PLACE
  // ==========================================

  canisters.forEach(canister => {

    canister.addEventListener("click", event => {

      event.stopPropagation();

      if (suppressRefuelClick) return;
      if (refuelInteractionLocked()) return;

      const itemId = canister.dataset.itemId;

      selectedCanisterId =
        selectedCanisterId === itemId
          ? null
          : itemId;

      updateRefuelAssembly();

    });

  });

  docks.forEach(dock => {

    dock.addEventListener("click", () => {

      if (selectedCanisterId === null) return;

      moveRefuelCanister(
        selectedCanisterId,
        dock.dataset.categoryId
      );

    });

    dock.addEventListener("keydown", event => {

      if (event.target !== dock) return;

      if (
        event.key !== "Enter" &&
        event.key !== " "
      ) return;

      event.preventDefault();

      if (selectedCanisterId === null) return;

      moveRefuelCanister(
        selectedCanisterId,
        dock.dataset.categoryId
      );

    });

  });

  function returnSelectedCanister() {

    if (selectedCanisterId === null) return;

    moveRefuelCanister(
      selectedCanisterId,
      null
    );

  }

  inventory.addEventListener(
    "click",
    returnSelectedCanister
  );

  inventory.addEventListener("keydown", event => {

    if (event.target !== inventory) return;

    if (
      event.key !== "Enter" &&
      event.key !== " "
    ) return;

    event.preventDefault();

    returnSelectedCanister();

  });

  // Escape cancels the current selection.
  station.addEventListener("keydown", event => {

    if (event.key !== "Escape") return;

    selectedCanisterId = null;

    updateRefuelAssembly();

  });

  // ==========================================
  // REFUEL — POINTER DRAG AND DROP
  // ==========================================

  function clearRefuelDropHighlights() {

    docks.forEach(dock => {
      dock.classList.remove("drop-target");
    });

    inventory.classList.remove("drop-target");

  }

  function getRefuelDropTarget(x, y) {

    const element = document.elementFromPoint(x, y);

    if (!element) return null;

    const target = element.closest(
      ".repair-refuel-dock, .repair-refuel-inventory"
    );

    return target && station.contains(target)
      ? target
      : null;

  }

  canisters.forEach(canister => {

    canister.addEventListener(
      "pointerdown",
      event => {

        if (refuelInteractionLocked()) return;
        if (refuelDrag) return;
        if (event.button !== 0) return;
        if (!event.isPrimary) return;

        refuelDrag = {
          itemId: canister.dataset.itemId,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          dragging: false,
          ghost: null
        };

        canister.setPointerCapture(
          event.pointerId
        );

      }
    );

    canister.addEventListener(
      "pointermove",
      event => {

        if (!refuelDrag) return;

        if (
          event.pointerId !== refuelDrag.pointerId
        ) return;

        const distance = Math.hypot(
          event.clientX - refuelDrag.startX,
          event.clientY - refuelDrag.startY
        );

        if (!refuelDrag.dragging && distance < 8) {
          return;
        }

        if (!refuelDrag.dragging) {

          refuelDrag.dragging = true;

          selectedCanisterId = refuelDrag.itemId;

          const rect =
            canister.getBoundingClientRect();

          const ghost = canister.cloneNode(true);

          ghost.classList.add(
            "repair-refuel-drag-ghost"
          );

          ghost.setAttribute(
            "aria-hidden",
            "true"
          );

          ghost.tabIndex = -1;

          ghost.style.width = `${rect.width}px`;
          ghost.style.height = `${rect.height}px`;

          document.body.appendChild(ghost);

          refuelDrag.ghost = ghost;

          canister.classList.add("dragging");

          updateRefuelAssembly();

        }

        refuelDrag.ghost.style.left =
          `${event.clientX}px`;

        refuelDrag.ghost.style.top =
          `${event.clientY}px`;

        clearRefuelDropHighlights();

        const target = getRefuelDropTarget(
          event.clientX,
          event.clientY
        );

        if (target) {
          target.classList.add("drop-target");
        }

      }
    );

    function finishRefuelDrag(event, cancelled) {

      if (!refuelDrag) return;

      if (
        event.pointerId !== refuelDrag.pointerId
      ) return;

      const drag = refuelDrag;

      refuelDrag = null;

      if (drag.ghost) {
        drag.ghost.remove();
      }

      canister.classList.remove("dragging");

      clearRefuelDropHighlights();

      if (
        canister.hasPointerCapture(event.pointerId)
      ) {
        canister.releasePointerCapture(
          event.pointerId
        );
      }

      if (!drag.dragging) return;

      suppressRefuelClick = true;

      setTimeout(() => {
        suppressRefuelClick = false;
      }, 0);

      if (!cancelled) {

        const target = getRefuelDropTarget(
          event.clientX,
          event.clientY
        );

        if (target) {

          const categoryId =
            target === inventory
              ? null
              : target.dataset.categoryId;

          moveRefuelCanister(
            drag.itemId,
            categoryId
          );

          return;

        }

      }

      // An invalid or cancelled drop leaves
      // the canister in its original location.
      selectedCanisterId = null;

      updateRefuelAssembly();

    }

    canister.addEventListener(
      "pointerup",
      event => finishRefuelDrag(event, false)
    );

    canister.addEventListener(
      "pointercancel",
      event => finishRefuelDrag(event, true)
    );

    canister.addEventListener(
      "lostpointercapture",
      event => finishRefuelDrag(event, true)
    );

  });

  // ==========================================
  // REFUEL — ACTIVATION AND VALIDATION
  // ==========================================

  function clearRefuelFaultFeedback() {

    refuelFailureFeedbackActive = false;

    refuelFaultCategories.clear();

    station.classList.remove(
      "refuel-failed",
      "refuel-diagnostic"
    );

    station.querySelectorAll(
      ".repair-refuel-reservoir"
    ).forEach(reservoir => {

      reservoir.classList.remove(
        "refuel-fault",
        "refuel-verified"
      );

    });

    refuelFeedback.textContent = "";

    refuelFeedback.classList.remove(
      "correct",
      "incorrect"
    );

  }

  // Check each reservoir independently.
  function evaluateRefuelClassification() {

    const faultyCategories = new Set();

    categories.forEach(category => {

      const expectedItems = items.filter(
        item => item.category === category.id
      );

      const assignedItems = items.filter(
        item => assignments.get(item.id) === category.id
      );

      const containsIncorrectItems =
        assignedItems.some(
          item => item.category !== category.id
        );

      const missingExpectedItems =
        expectedItems.some(
          item => assignments.get(item.id) !== category.id
        );

      if (
        containsIncorrectItems ||
        missingExpectedItems
      ) {
        faultyCategories.add(category.id);
      }

    });

    return {
      correct: faultyCategories.size === 0,
      faultyCategories
    };

  }

  // Display whole-system or reservoir-specific
  // failure feedback.
  function displayRefuelFailure(result) {

    if (!isCurrentRefuelRepair()) return;

    refuelActivationInProgress = false;

    station.classList.remove("refuel-testing");
    station.classList.add("refuel-failed");

    refuelFeedback.classList.remove("correct");
    refuelFeedback.classList.add("incorrect");

    if (refuelFailedAttempts < 3) {

      // First two failures reveal no individual
      // reservoir information.
      refuelFeedback.textContent =
        "Fuel system malfunction. Recheck your classification and try again.";

    } else {

      // Third and subsequent failures identify
      // incorrectly configured reservoirs.
      station.classList.add("refuel-diagnostic");

      result.faultyCategories.forEach(categoryId => {
        refuelFaultCategories.add(categoryId);
      });

      station.querySelectorAll(
        ".repair-refuel-reservoir"
      ).forEach(reservoir => {

        const faulty = refuelFaultCategories.has(
          reservoir.dataset.categoryId
        );

        reservoir.classList.toggle(
          "refuel-fault",
          faulty
        );

        reservoir.classList.toggle(
          "refuel-verified",
          !faulty
        );

      });

      const faultyLabels = categories
        .filter(category =>
          refuelFaultCategories.has(category.id)
        )
        .map(category => category.label);

      refuelFeedback.textContent =
        "Malfunctioning reservoirs: " +
        faultyLabels.join(", ") +
        ". Recheck their fuel assignments.";

    }

    activateButton.textContent =
      "ACTIVATE FUEL PUMPS";

    updateRefuelAssembly();

    status.textContent =
      "SYSTEM MALFUNCTION — RETRY";

    activateButton.focus({
      preventScroll: true
    });

  }

  // Complete a successfully validated repair.
  function displaySuccessfulRefuelRepair() {

    if (!isCurrentRefuelRepair()) return;

    refuelActivationInProgress = false;
    refuelRepairComplete = true;

    selectedCanisterId = null;

    station.classList.remove(
      "refuel-testing",
      "refuel-failed",
      "refuel-diagnostic"
    );

    station.classList.add("refuel-restored");

    status.textContent =
      "FUEL SYSTEM OPERATIONAL";

    activateButton.textContent =
      "FUEL PUMPS OPERATIONAL";

    updateRefuelAssembly();

    document.getElementById(
      "repairProgressCount"
    ).textContent = "1 / 1";

    document.querySelectorAll(
      "#repairProgressIndicators .repair-progress-indicator"
    ).forEach(indicator => {

      indicator.classList.add("restored");

    });

    markEmergencyRepairRestored();

    // Synchronize and focus the visible Resume control.
    refuelResumeButton.disabled =
      resumeButton.disabled;

    refuelResumeButton.focus({
      preventScroll: true
    });

  }

  // ==========================================
  // REFUEL — UNSUCCESSFUL ACTIVATION SEQUENCE
  // ==========================================

  function runRefuelFailureSequence(result) {

    if (!isCurrentRefuelRepair()) return;

    const reducedMotion =
      refuelReducedMotion.matches;

    const phaseDuration =
      reducedMotion ? 250 : 1000;

    const revealDiagnostics =
      refuelFailedAttempts >= 3;

    const reservoirs = Array.from(
      station.querySelectorAll(
        ".repair-refuel-reservoir"
      )
    );

    // During the first two attempts, every
    // reservoir exhibits identical instability.
    reservoirs.forEach(reservoir => {

      const affected =
        !revealDiagnostics ||
        result.faultyCategories.has(
          reservoir.dataset.categoryId
        );

      reservoir.classList.toggle(
        "refuel-unstable",
        affected
      );

      reservoir.classList.toggle(
        "refuel-stable",
        !affected
      );

    });

    // Phase 2 — Pressure instability.
    station.classList.remove("refuel-priming");
    station.classList.add("refuel-instability");

    status.textContent =
      "WARNING — PRESSURE INSTABILITY";

    refuelFeedback.textContent =
      "Abnormal pressure detected. Monitoring fuel distribution.";

    // Phase 3 — Emergency shutdown.
    setTimeout(() => {

      if (!isCurrentRefuelRepair()) return;

      station.classList.remove(
        "refuel-instability"
      );

      station.classList.add(
        "refuel-shutdown"
      );

      status.textContent =
        "EMERGENCY PUMP SHUTDOWN";

      refuelFeedback.textContent =
        "Pressure relief valves activated.";

      // Phase 4 — Automatic fuel recovery.
      setTimeout(() => {

        if (!isCurrentRefuelRepair()) return;

        station.classList.remove(
          "refuel-shutdown"
        );

        station.classList.add(
          "refuel-recovery"
        );

        status.textContent =
          "RECOVERING FUEL";

        refuelFeedback.textContent =
          "Returning fuel to canisters and restoring standby pressure.";

        // Finish recovery and unlock the repair.
        setTimeout(() => {

          if (!isCurrentRefuelRepair()) return;

          station.classList.remove(
            "refuel-recovery"
          );

          reservoirs.forEach(reservoir => {

            reservoir.classList.remove(
              "refuel-unstable",
              "refuel-stable"
            );

          });

          displayRefuelFailure(result);

        }, phaseDuration);

      }, phaseDuration);

    }, phaseDuration);

  }


  // ==========================================
  // REFUEL — SUCCESSFUL ACTIVATION SEQUENCE
  // ==========================================

  function runRefuelSuccessSequence() {

    if (!isCurrentRefuelRepair()) return;

    const reducedMotion =
      refuelReducedMotion.matches;

    // Phase 2 — Complete the fuel transfer.
    station.classList.remove("refuel-priming");

    station.classList.add("refuel-filling");

    status.textContent =
      "FUEL TRANSFER IN PROGRESS";

    refuelFeedback.textContent =
      "Fuel distribution verified. Filling reservoirs.";

    // Phase 3 — Stabilize operating pressure.
    setTimeout(() => {

      if (!isCurrentRefuelRepair()) return;

      station.classList.remove(
        "refuel-filling"
      );

      station.classList.add(
        "refuel-stabilizing"
      );

      status.textContent =
        "STABILIZING FUEL PRESSURE";

      refuelFeedback.textContent =
        "Reservoirs filled. Establishing fuel circulation.";

      // Phase 4 — Restore normal operation.
      setTimeout(() => {

        if (!isCurrentRefuelRepair()) return;

        station.classList.remove(
          "refuel-stabilizing"
        );

        displaySuccessfulRefuelRepair();

      }, reducedMotion ? 250 : 1000);

    }, reducedMotion ? 250 : 2000);

  }


  // Activate the fuel pumps.
  function activateRefuelPumps() {

    if (!isCurrentRefuelRepair()) return;
    if (refuelInteractionLocked()) return;
    if (refuelDrag) return;

    const allDocked = Array.from(
      assignments.values()
    ).every(categoryId => categoryId !== null);

    if (!allDocked) return;

    clearRefuelFaultFeedback();

    selectedCanisterId = null;

    refuelActivationInProgress = true;

    updateRefuelAssembly();

    station.classList.add(
      "refuel-testing",
      "refuel-priming"
    );

    status.textContent =
      "TESTING FUEL SYSTEM...";

    activateButton.textContent =
      "ACTIVATING FUEL PUMPS...";


    const result = evaluateRefuelClassification();

    if (!result.correct) {

      refuelFailedAttempts++;

      refuelFailureFeedbackActive = true;

    } else {

      refuelFailureFeedbackActive = false;

      // Save successful validation immediately.
      // The visual sequence will finish normally.
      pendingRefuelRepair.stage = "completed";

    }

    saveRefuelTaskState();


    // Phase 1 — Prime the fuel pumps.
    setTimeout(() => {

      if (!isCurrentRefuelRepair()) return;

      if (result.correct) {

        runRefuelSuccessSequence();

      } else {

        runRefuelFailureSequence(result);

      }

    }, refuelReducedMotion.matches ? 250 : 1000);

  }

  activateButton.addEventListener(
    "click",
    activateRefuelPumps
  );


  // ==========================================
  // REFUEL — RESTORE SAVED GAMEPLAY
  // ==========================================

  if (pendingRefuelRepair.stage === "completed") {

    // Reconstruct the correct classification.
    // Also supports repairs completed before
    // refueling persistence was introduced.
    items.forEach(item => {

      assignments.set(
        item.id,
        item.category
      );

    });

    refuelFailureFeedbackActive = false;

  }

  // Restore the physical canister positions.
  restoreRefuelAssignments();

  // Initialize the interactive station.
  updateRefuelAssembly();

  if (pendingRefuelRepair.stage === "completed") {

    // Restore the fully operational station
    // without replaying the activation sequence.
    displaySuccessfulRefuelRepair();

  } else if (refuelFailureFeedbackActive) {

    const restoredResult =
      evaluateRefuelClassification();

    if (!restoredResult.correct) {

      // Restore previously earned feedback
      // without counting another failed attempt.
      displayRefuelFailure(restoredResult);

    } else {

      clearRefuelFaultFeedback();

    }

  }

  // Save the initialized or restored task state.
  saveRefuelTaskState();

  console.log("Refuel task rendered:", {
    task: task.id,
    reservoirs: categories.length,
    canisters: items.length
  });

}

// Open the shared emergency repair panel.
async function openEmergencyRepairPanel() {

  // A repair must be associated with saved ship damage.
  if (!day2ResearchRecord?.pendingAsteroidRepair) {
    console.warn("No pending asteroid repair found.");
    return;
  }
  // Retrieve the pending repair.
  const pending =
    day2ResearchRecord.pendingAsteroidRepair;

  // Wait until the repair task bank has loaded.
  await repairTaskBankReady;

  // Confirm that the same repair is still pending.
  if (
    day2ResearchRecord?.pendingAsteroidRepair !== pending
  ) {
    return;
  }

  // Identify the question responsible for the damage.
  const assignedQuestion =
    day2ResearchRecord.asteroidAssignment?.[
      pending.questionIndex
    ];

  // Retrieve current mappings, including for older
  // saved asteroid assignments.
  const bankQuestion = asteroidQuestionBank.find(
    question => question.id === assignedQuestion?.id
  );

  const mappedRepairIds =
    bankQuestion?.repairTaskIds ||
    assignedQuestion?.repairTaskIds ||
    [];

  // Preserve an existing repair across refreshes.
  let selectedTaskId = pending.taskId;

  // Select a new repair only when none has been assigned.
  if (!selectedTaskId) {

    const eligibleTasks = repairTaskBank.filter(
      task => mappedRepairIds.includes(task.id)
    );

    const completedRepairIds = new Set(
      Array.isArray(day2ResearchRecord.completedRepairTaskIds)
        ? day2ResearchRecord.completedRepairTaskIds
        : []
    );

    // Prioritize repairs not previously completed.
    const unusedTasks = eligibleTasks.filter(
      task => !completedRepairIds.has(task.id)
    );

    // Permit repetition only when all eligible
    // repairs have already been completed.
    const selectionPool = unusedTasks.length > 0
      ? unusedTasks
      : eligibleTasks;

    if (selectionPool.length > 0) {

      selectedTaskId =
        shuffleAsteroidOptions(selectionPool)[0].id;

    }

  }

  const task = repairTaskBank.find(
    task => task.id === selectedTaskId
  );

  if (!task) {

    console.error(
      "Unable to retrieve an eligible repair task.",
      {
        questionId: assignedQuestion?.id,
        mappedRepairIds: mappedRepairIds,
        selectedTaskId: selectedTaskId
      }
    );

    alert(
      "Unable to load repair instructions. Please refresh and try again."
    );

    return;
  }
  // Save the selected repair task.
  pending.taskId = task.id;

  saveDay2ResearchRecord();
   
  // Populate the damaged system heading.
  document.getElementById(
    "emergencyRepairTitle"
  ).textContent = task.system;

  // Populate the appropriate repair task title.
  const taskTitles = {
    wiring: "FIX THE WIRING",
    lever: "PULL THE LEVER",
    gears: "FIX THE GEARS",
    refuel: "REFUEL THE SHIP"
  };

  document.getElementById(
    "repairTaskTitle"
  ).textContent = taskTitles[task.type];

  // Populate the student instructions.
  document.getElementById(
    "repairTaskInstructions"
  ).textContent = task.instructions;

  // Return shared feedback to its original location
  // before removing any previous repair workspace.
  const sharedRepairFeedback =
    document.getElementById("repairTaskFeedback");

  const sharedRepairProgress =
    emergencyRepairPanel.querySelector(
      ".repair-progress"
    );

  sharedRepairProgress.before(
    sharedRepairFeedback
  );

  // Clear any previous workspace content.
  document.getElementById(
    "repairTaskWorkspace"
  ).replaceChildren();
   
  // Determine the number of required repair actions.
  const requiredActions =
    task.type === "wiring"
      ? task.data.pairs.length
      : 1;

  // Initialize the repair progress count.
  document.getElementById(
    "repairProgressCount"
  ).textContent =
    `0 / ${requiredActions}`;

  // Generate the repair progress indicators.
  const progressIndicators = document.getElementById(
    "repairProgressIndicators"
  );

  progressIndicators.replaceChildren();

  for (
    let i = 0;
    i < requiredActions;
    i++
  ) {

    const indicator = document.createElement("span");

    indicator.className = "repair-progress-indicator";

    indicator.setAttribute("aria-hidden", "true");

    progressIndicators.appendChild(indicator);

  }

  console.log(
    "Repair task loaded:",
    task.id,
    task.type,
    task.concept
  );
   
  // Initialize the damaged system appearance.
  emergencyRepairPanel.classList.remove("restored");

  document.getElementById(
    "repairSystemStatusText"
  ).textContent = "SYSTEM OFFLINE";

  document.getElementById(
    "resumeAsteroidDefense"
  ).disabled = true;
  // Clear feedback from any previous repair.
  const feedback = document.getElementById(
    "repairTaskFeedback"
  );

  feedback.textContent = "";
  feedback.classList.remove("correct", "incorrect");
  // Display the repair overlay.
  emergencyRepairOverlay.hidden = false;
   
  // Render the repair after the progress indicators
  // are initialized and the overlay is visible.

     if (task.type === "wiring") {

    renderWiringTask(task);

  } else if (task.type === "lever") {

    renderLeverTask(task);

  } else if (task.type === "gears") {

    renderGearTask(task);

  } else if (task.type === "refuel") {

    renderRefuelTask(task);

  }
  // Prevent interaction with the underlying cockpit.
  document.getElementById(
    "asteroidDefenseScreen"
  ).inert = true;

  // Move keyboard focus into the repair panel.
  emergencyRepairPanel.focus({
    preventScroll: true
  });
  // Preserve completed repairs when reopening the panel.
  if (pending.stage === "completed") {

    if (
      !emergencyRepairPanel.classList.contains("restored")
    ) {

      markEmergencyRepairRestored();

    }

  } else {

    // Save that the student has entered the repair panel.
    pending.stage = "in-progress";

    saveDay2ResearchRecord();

    console.log("Repair stage saved:", pending.stage);
  }
  console.log(
    "Emergency repair panel opened:",
    day2ResearchRecord.pendingAsteroidRepair
  );
}

// Open the panel instead of automatically repairing the ship.
asteroidRepairButton.addEventListener("click", () => {
  openEmergencyRepairPanel();
});
// Restore the ship without advancing the assessment.
function markEmergencyRepairRestored() {

  if (!day2ResearchRecord?.pendingAsteroidRepair) {
    return;
  }

  if (emergencyRepairOverlay.hidden) {
    return;
  }

  // Repair the physical ship damage.
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  const crack = document.getElementById(
    "windshieldCrack"
  );

  crack.hidden = true;
  crack.classList.remove("appearing");
  cockpit.classList.remove("shaking");

  // Activate the restored panel appearance.
  emergencyRepairPanel.classList.add("restored");

  document.getElementById(
    "repairSystemStatusText"
  ).textContent = "SYSTEM OPERATIONAL";

  // Display successful repair feedback.
  const feedback = document.getElementById(
    "repairTaskFeedback"
  );

  feedback.classList.remove("incorrect");
  feedback.classList.add("correct");

  feedback.textContent =
    "Repair successful. All affected systems restored.";

  // Allow the student to resume when ready.
  document.getElementById(
    "resumeAsteroidDefense"
  ).disabled = false;
  // Save successful repair completion.
  const completedRepair =
    day2ResearchRecord.pendingAsteroidRepair;

  completedRepair.stage = "completed";

  // Initialize the persistent repair history.
  if (!Array.isArray(
    day2ResearchRecord.completedRepairTaskIds
  )) {

    day2ResearchRecord.completedRepairTaskIds = [];

  }

  // Record each completed repair only once.
  if (
    completedRepair.taskId &&
    !day2ResearchRecord.completedRepairTaskIds.includes(
      completedRepair.taskId
    )
  ) {

    day2ResearchRecord.completedRepairTaskIds.push(
      completedRepair.taskId
    );

  }

  saveDay2ResearchRecord();

  console.log("Repair stage saved: completed");
  console.log("Emergency repair successfully completed.");
}
// Complete the repair and return to asteroid defense.
// Reserved for integration with successful repair tasks.
function completeAsteroidRepair() {

  // Clear the saved repair requirement.
  if (day2ResearchRecord) {
    delete day2ResearchRecord.pendingAsteroidRepair;
    saveDay2ResearchRecord();
  }

  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  const crack = document.getElementById("windshieldCrack");

  // Repair the windshield and clear damage effects.
  crack.hidden = true;
  crack.classList.remove("appearing");
  cockpit.classList.remove("shaking");

  // Dismiss the emergency feedback.
  document.getElementById(
    "asteroidImpactWarning"
  ).hidden = true;

  // Close the emergency repair overlay.
  emergencyRepairOverlay.hidden = true;

     // Restore interaction with the cockpit.
  document.getElementById(
    "asteroidDefenseScreen"
  ).inert = false;
   
  // Restore the scientific targeting console.
  cockpit.querySelector(
    ".asteroid-console-heading"
  ).hidden = false;

  document.getElementById(
    "asteroidQuestionText"
  ).hidden = false;

  asteroidInstructions.hidden = false;

  // Continue to the next assigned question.
  advanceAsteroidQuestion();
     // Return keyboard focus to an available asteroid target.
  const nextTarget = Array.from(
    asteroidAnswerButtons
  ).find(button =>
    !button.disabled &&
    button.style.visibility !== "hidden"
  );

  if (nextTarget) {
    nextTarget.focus({
      preventScroll: true
    });
  }
}
// Resume asteroid defense only after successful repair.
const resumeAsteroidDefenseButton =
  document.getElementById("resumeAsteroidDefense");

resumeAsteroidDefenseButton.addEventListener(
  "click",
  () => {

    if (!day2ResearchRecord?.pendingAsteroidRepair) {
      return;
    }

    if (emergencyRepairOverlay.hidden) {
      return;
    }

    if (!emergencyRepairPanel.classList.contains(
      "restored"
    )) {
      return;
    }

    if (resumeAsteroidDefenseButton.disabled) {
      return;
    }

    console.log("Resuming asteroid defense.");

    completeAsteroidRepair();
  }
);
function fireAsteroidLaser(target) {
  const cockpit = document.querySelector(
    "#asteroidDefenseScreen .asteroid-cockpit"
  );

  const laser = document.getElementById("asteroidLaser");

  if (!cockpit || !laser) return;

  const cockpitRect = cockpit.getBoundingClientRect();
  const targetRect = target.getBoundingClientRect();

  // Laser origin: lower center of cockpit window.
  const startX = cockpitRect.width * 0.5;
  const startY = cockpitRect.height * 0.60;

  // Destination: center of selected asteroid.
  const endX =
    targetRect.left - cockpitRect.left +
    targetRect.width / 2;

  const endY =
    targetRect.top - cockpitRect.top +
    targetRect.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;

  const distance = Math.hypot(dx, dy);
  const angle = Math.atan2(dy, dx) * 180 / Math.PI;

  // Position and aim the laser.
  laser.style.left = `${startX}px`;
  laser.style.top = `${startY}px`;
  laser.style.width = `${distance}px`;
  laser.style.transform = `rotate(${angle}deg)`;

  // Restart the animation for every shot.
  laser.classList.remove("firing");
  void laser.offsetWidth;
  laser.classList.add("firing");
}

  asteroidAnswerButtons.forEach((button, index) => {
    button.addEventListener("click", () => {

      // Prevent multiple answers to the same question.
      if (asteroidShotInProgress) return;
      if (!currentAsteroidQuestion) return;

      asteroidShotInProgress = true;
// Lock emergency targeting during combat and repairs.
document.getElementById(
  "asteroidTargetingAssist"
).disabled = true;
      const isCorrect =
        index === currentAsteroidQuestion.correctAnswer;

      // Initialize the researcher's asteroid answer history.
      if (!Array.isArray(day2ResearchRecord.asteroidAnswers)) {
        day2ResearchRecord.asteroidAnswers = [];
      }

      // Record each question only once.
      const questionIndex =
        day2ResearchRecord.asteroidAssignment.indexOf(
          currentAsteroidQuestion
        );

      if (questionIndex < 0) return;

      const alreadyAnswered =
        day2ResearchRecord.asteroidAnswers.some(
          answer => answer.questionIndex === questionIndex
        );

      if (!alreadyAnswered) {
        day2ResearchRecord.asteroidAnswers.push({
          questionIndex: questionIndex,
          record: currentAsteroidQuestion.record,
          selectedAnswer: index,
          correct: isCorrect
        });

        // Record the required repair after an incorrect answer.
        if (!isCorrect) {
          day2ResearchRecord.pendingAsteroidRepair = {
            questionIndex: questionIndex,
            selectedAnswer: index
          };
        }

        saveDay2ResearchRecord();
      }

      console.log(
        "Asteroid answer history:",
        day2ResearchRecord.asteroidAnswers
      );

      const selectedLetter = ["A", "B", "C", "D"][index];

      asteroidInstructions.textContent =
        `TARGET ${selectedLetter} LOCKED`;

      if (isCorrect) {

        // Correct answer: fire laser and destroy asteroid.
        fireAsteroidLaser(button);

        setTimeout(() => {
          explodeAsteroid(button);
        }, 350);

        console.log("Correct asteroid answer!");

      } else {

        // Incorrect answer: asteroid strikes the ship.
        approachAsteroid(button);

        console.log(
          "Incorrect asteroid answer:",
          currentAsteroidQuestion.explanation
        );

        // Remain locked until ship repairs are implemented.
      }

    });
  });

// ==========================================
// DAY 2 — OPEN ASTEROID DEFENSE WORKSPACE
// ==========================================

const asteroidContinueButton =
  document.getElementById("quibAsteroidContinue");

const asteroidDefenseScreen =
  document.getElementById("asteroidDefenseScreen");

if (asteroidContinueButton && asteroidDefenseScreen) {
  asteroidContinueButton.addEventListener("click", () => {

    document.getElementById("quibAsteroidScreen").hidden = true;

    asteroidDefenseScreen.hidden = false;
saveDay2Location("asteroidDefenseScreen");
// Retrieve the researcher's personalized question assignment.
const assignment = getOrCreateAsteroidAssignment();

console.log("Asteroid Defense assignment:", assignment);
initializeAsteroidAssist();

if (assignment.length > 0) {
  advanceAsteroidQuestion();
}

window.scrollTo(0, 0);

  });
}

// ==========================================
// DAY 2 — ARCHIVE REVIEW ROUTING CHECK
// ==========================================

const submitArchiveButton = document.getElementById("submitArchive");

if (submitArchiveButton) {
  submitArchiveButton.addEventListener("click", () => {
    const review = getDay2ReviewBanks();

    if (!review) {
      console.warn("Earth archive assessment is incomplete.");
      return;
    }

    
const earthArchive = document.getElementById("earthArchive");
const quibSuccessScreen = document.getElementById("quibSuccessScreen");
const quibAsteroidScreen = document.getElementById("quibAsteroidScreen");

earthArchive.hidden = true;

if (review.needsReview) {
  document.getElementById("quibAsteroidResearcherName").textContent =
  document.getElementById("day2ResearcherName").textContent;
document.getElementById("quibAsteroidResearcherName2").textContent =
  document.getElementById("day2ResearcherName").textContent;
  quibAsteroidScreen.hidden = false;
   saveDay2Location("quibAsteroidScreen");
} else {
  document.getElementById("quibSuccessResearcherName").textContent =
  document.getElementById("day2ResearcherName").textContent;
  quibSuccessScreen.hidden = false;
   saveDay2Location("quibSuccessScreen");
}

window.scrollTo(0, 0);

  });
}
  const a0Option = document.getElementById("day2A0Option");
  const a1Option = document.getElementById("day2A1Option");

  const a0Name = document.getElementById("day2A0Name");
  const a1Name = document.getElementById("day2A1Name");

  // Display only available saved research records.
  a0Option.hidden = !a0Profile;
  a1Option.hidden = !a1Profile;

  if (a0Profile) {
    a0Name.textContent = a0Profile.name || "A0 Researcher";
  }

  if (a1Profile) {
    a1Name.textContent = a1Profile.name || "A1 Researcher";
  }
// Display the saved independent Day 2 researcher.
const independentOption = document.getElementById(
  "day2IndependentOption"
);

const independentName = document.getElementById(
  "day2IndependentName"
);

independentOption.hidden = !independentProfile;

if (independentProfile) {
  independentName.textContent = independentProfile.name;
}
  // Reveal the name field for a new researcher.
  const researcherOptions = document.querySelectorAll(
    'input[name="day2Researcher"]'
  );

  const newResearcherFields = document.getElementById(
    "day2NewResearcherFields"
  );

researcherOptions.forEach(function (option) {
  option.addEventListener("change", function () {
    newResearcherFields.hidden = option.value !== "new";
  });
});

  // ==========================================
  // DAY 2 — INTRODUCTION NAVIGATION
  // ==========================================

  // ==========================================
  // DAY 2 — RESEARCHER IDENTIFICATION
  // ==========================================

  const day2Identification = document.getElementById(
    "day2Identification"
  );

  const enterLaboratory = document.getElementById(
    "day2EnterLaboratory"
  );

  const identificationSkip = document.getElementById(
    "day2IdentificationSkip"
  );

  const identificationFeedback = document.getElementById(
    "day2IdentificationFeedback"
  );

  const newResearcherName = document.getElementById(
    "day2NewResearcherName"
  );

  function identifyResearcher(skipIntroduction) {

    const selected = document.querySelector(
      'input[name="day2Researcher"]:checked'
    );

    if (!selected) {
      identificationFeedback.textContent =
        "Please select a research record before continuing.";
      return;
    }

const isIndependentResume = selected.value === "independent-saved";

const version = isIndependentResume ? "new" : selected.value;

let researcherName = "";

    if (version === "a0" || version === "a1") {

      const profile = version === "a0"
        ? a0Profile
        : a1Profile;

      if (!profile) {
        identificationFeedback.textContent =
          "This saved research record is unavailable.";
        return;
      }

researcherName = profile.name;
} else if (isIndependentResume) {
  if (!independentProfile) {
    identificationFeedback.textContent =
      "This saved research record is unavailable.";
    return;
  }

  researcherName = independentProfile.name;
} else {
  researcherName = newResearcherName.value.trim();
}

    if (!researcherName) {
      identificationFeedback.textContent =
        "Please enter a researcher name before continuing.";

      if (version === "new") {
        newResearcherName.focus();
      }

      return;
    }
// Confirm before replacing an existing independent researcher.
if (version === "new" && !isIndependentResume && independentProfile) {
  const confirmed = window.confirm(
    `A saved investigation already exists for ${independentProfile.name}.\n\n` +
    `Starting a new independent investigation will replace that saved investigation and its progress.\n\n` +
    `Do you want to continue?`
  );

  if (!confirmed) {
    return;
  }
}
    // Save the selected research identity for Day 2.
    localStorage.setItem(
      "alien-day2-selected-investigation",
      version
    );

    localStorage.setItem(
      "alien-day2-researcher-name",
      researcherName
    );
// Create a fresh investigation or resume a saved one.
if (version === "new" && !isIndependentResume) {

  const newRecord = createDay2ResearchRecord(
    version,
    researcherName
  );

  const newRecordKey = getDay2RecordKey(
    version,
    researcherName
  );

  // Save the new investigation before removing the old one.
  try {
    localStorage.setItem(
      newRecordKey,
      JSON.stringify(newRecord)
    );

    saveIndependentProfile(researcherName);

  } catch (error) {
    identificationFeedback.textContent =
      "Unable to save the new investigation. Please try again.";

    console.error(error);
    return;
  }

  // Remove the previous independent investigation
  // if it belongs to a different researcher name.
  if (
    independentProfile &&
    independentProfile.name !== researcherName
  ) {
    localStorage.removeItem(
      getDay2RecordKey("new", independentProfile.name)
    );
  }

  day2ResearchRecord = newRecord;

} else {

  // Resume an existing investigation.
  day2ResearchRecord = loadDay2ResearchRecord(
    version,
    researcherName
  );

}

initializeRecord03Identities();
renderRecord03FeedingTable();
restoreRecord03Progress();
restoreRecord04Progress();
saveDay2ResearchRecord();
    restoreRecord01Answers();
    restoreRecord02Arrows();
restoreRecord02Sequences();

    // Recalculate archive progress after restoring saved records.
    const completedArchiveRecords = document.querySelectorAll(
      ".archive-file.submitted"
    ).length;

    document.getElementById(
      "archiveProgressCount"
    ).textContent = `${completedArchiveRecords} / 4`;

    document.getElementById(
      "archiveProgressFill"
    ).style.width = `${completedArchiveRecords * 25}%`;

    // Restore the archive submission button.
    const archiveSubmitButton = document.getElementById(
      "submitArchive"
    );

    const allRecordsComplete = completedArchiveRecords === 4;

    archiveSubmitButton.disabled = !allRecordsComplete;

    archiveSubmitButton.textContent = allRecordsComplete
      ? "SUBMIT TO ARCHIVIST QUIB FOR REVIEW →"
      : "COMPLETE ALL FOUR RECORDS TO CONTINUE";

    // Personalize the crew welcome.
    document.getElementById(
      "day2ResearcherName"
    ).textContent = researcherName;

    identificationFeedback.textContent = "";
    day2Identification.hidden = true;
// Resume the researcher's last saved location.
const savedScreen = day2ResearchRecord.currentScreen;

const savedRecordCards = {
  record01Screen: record01Card,
  record02Screen: record02Card,
  record03Screen: record03Card,
  record04Screen: record04Card
};

// Resume an Earth Record using its existing navigation.
if (savedRecordCards[savedScreen]) {

  savedRecordCards[savedScreen].click();

  console.log("Day 2 location restored:", savedScreen);

  return;
}
// Resume Archivist Quib's assessment transmissions.
if (
  savedScreen === "quibSuccessScreen" ||
  savedScreen === "quibAsteroidScreen"
) {

  submitArchiveButton.click();

  console.log("Day 2 location restored:", savedScreen);

  return;
}

// Resume the Asteroid Defense mission.
if (savedScreen === "asteroidDefenseScreen") {

  asteroidContinueButton.click();

  console.log("Day 2 location restored:", savedScreen);

  return;
}
// Resume an introduction screen or the archive.
const resumableScreens = [
  "day2Welcome",
  "quibIntroduction",
  "earthArchive"
];

if (resumableScreens.includes(savedScreen)) {

  day2Welcome.hidden = savedScreen !== "day2Welcome";
  quibIntroduction.hidden = savedScreen !== "quibIntroduction";
  earthArchive.hidden = savedScreen !== "earthArchive";

  console.log("Day 2 location restored:", savedScreen);

  window.scrollTo(0, 0);

  return;
}
if (skipIntroduction) {
  day2Welcome.hidden = true;
  quibIntroduction.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

} else {
  day2Welcome.hidden = false;
  quibIntroduction.hidden = true;
  earthArchive.hidden = true;

  saveDay2Location("day2Welcome");
}

    window.scrollTo(0, 0);
  }

  enterLaboratory.addEventListener("click", function () {
    identifyResearcher(false);
  });

  identificationSkip.addEventListener("click", function () {
    identifyResearcher(true);
  });

  const day2Welcome =
    document.getElementById("day2Welcome");

  const quibIntroduction =
    document.getElementById("quibIntroduction");

  const earthArchive =
    document.getElementById("earthArchive");

  const day2WelcomeContinue =
    document.getElementById("day2WelcomeContinue");

  const day2WelcomeSkip =
    document.getElementById("day2WelcomeSkip");

  const beginEarthAssessment =
    document.getElementById("beginEarthAssessment");

// Scene 1 → Scene 2: Meet Archivist Quib.
day2WelcomeContinue.addEventListener("click", () => {
  day2Welcome.hidden = true;
  quibIntroduction.hidden = false;

  saveDay2Location("quibIntroduction");

  window.scrollTo(0, 0);
});

// Skip both introduction scenes.
day2WelcomeSkip.addEventListener("click", () => {
  day2Welcome.hidden = true;
  quibIntroduction.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);
});

// Scene 2 → Earth Research Archive.
beginEarthAssessment.addEventListener("click", () => {
  quibIntroduction.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);
});


  // Open Earth Record 01
  const record01Card = document.querySelector(
    '.archive-file[data-record="1"]'
  );

  const record01Screen = document.getElementById(
    "record01Screen"
  );

  if (record01Card && record01Screen) {
    record01Card.addEventListener("click", () => {
      document.getElementById("earthArchive").hidden = true;
      record01Screen.hidden = false;
       saveDay2Location("record01Screen");
      window.scrollTo(0, 0);
    });
  }


  // ==========================================
  // RECORD 02 — OPEN ENERGY TRANSFER FILE
  // ==========================================

  const record02Card = document.querySelector(
    '.archive-file[data-record="2"]'
  );

  const record02Screen = document.getElementById(
    "record02Screen"
  );

  
if (record02Card && record02Screen) {
  record02Card.addEventListener("click", () => {
    earthArchive.hidden = true;
    record02Screen.hidden = false;
saveDay2Location("record02Screen");
    const saved = day2ResearchRecord?.records["02"];
    const activity1Submitted =
      saved?.stage === "activity2" ||
      saved?.stage === "complete";
// Resume an unfinished Activity 1.
if (saved?.stage === "activity1") {
  hamburgerContinue.click();
  return;
}
    if (activity1Submitted) {
      // Skip the introduction and completed Activity 1.
      document.querySelector(
        "#record02Screen .hamburger-workspace"
      ).hidden = true;

      document.querySelector(
        "#record02Screen .record02-quib-transmission"
      ).hidden = true;

      document.getElementById(
        "record02Activity1"
      ).hidden = true;

      document.getElementById(
        "record02Activity2"
      ).hidden = false;

      document.getElementById(
        "record02Progress"
      ).textContent =
        "ACTIVITY 02 · RECONSTRUCT FOOD CHAINS";
    }

    window.scrollTo(0, 0);
  });
}
// ==========================================
// RECORD 02 — RETURN TO EARTH RESEARCH ARCHIVE
// ==========================================

const record02Return = document.getElementById(
  "record02Return"
);

record02Return.addEventListener("click", () => {

  record02Screen.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);

});
/* FILE 02 — Navigate from Hamburger Incident to Activity 1 */

const hamburgerContinue = document.getElementById("hamburgerContinue");
const record02Activity1 = document.getElementById("record02Activity1");
const hamburgerWorkspace = document.querySelector(
  "#record02Screen .hamburger-workspace"
);
const record02QuibTransmission = document.querySelector(
  "#record02Screen .record02-quib-transmission"
);


hamburgerContinue.addEventListener("click", () => {
  hamburgerWorkspace.hidden = true;
  record02QuibTransmission.hidden = true;
  record02Activity1.hidden = false;
// Remember that the researcher has begun Activity 1.
if (day2ResearchRecord) {
  day2ResearchRecord.records["02"].stage = "activity1";
  saveDay2ResearchRecord();
}
  // Switch the file header to the current activity.
  document.getElementById("record02Progress").textContent =
    "ACTIVITY 01 · REPAIR THE RECORDS";

  // Move the page directly to the new activity.
  requestAnimationFrame(() => {
    record02Activity1.scrollIntoView({
      behavior: "instant",
      block: "start"
    });
  });
});


/* FILE 02 — Activity 1 arrow selection */

const record02ArrowGroups = document.querySelectorAll(
  "#record02Activity1 .record02-arrow-choice"
);

const record02ArrowProgress = document.getElementById(
  "record02ArrowProgress"
);

const record02SubmitArrows = document.getElementById(
  "record02SubmitArrows"
);

function restoreRecord02Arrows() {
  if (!day2ResearchRecord) return;

  const saved = day2ResearchRecord.records["02"];
  if (!saved) return;

  const answers = saved.arrowAnswers || {};
  const arrowsSubmitted = Boolean(
    saved.stage === "activity2" || saved.stage === "complete"

  );

  record02ArrowGroups.forEach((group) => {
    const key = `${group.dataset.chain}-${group.dataset.arrow}`;
    const savedDirection = answers[key];

    group.querySelectorAll("button").forEach((button) => {
      const selected = button.dataset.direction === savedDirection;

      button.classList.toggle("selected", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.disabled = arrowsSubmitted;
    });
  });

  const completed = Object.keys(answers).length;

  record02ArrowProgress.textContent =
    `${completed} / 6 RELATIONSHIPS ANALYZED`;

  record02SubmitArrows.disabled =
    arrowsSubmitted || completed !== 6;

  if (arrowsSubmitted) {
    record02SubmitArrows.textContent =
      "INITIAL ANALYSIS RECORDED ✓";
  }
}

record02ArrowGroups.forEach((group) => {
  const buttons = group.querySelectorAll("button");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {

      // Clear the previous choice for this relationship.
      buttons.forEach((otherButton) => {
        otherButton.classList.remove("selected");
        otherButton.setAttribute("aria-pressed", "false");
      });

      // Select the student's chosen direction.
      button.classList.add("selected");
      button.setAttribute("aria-pressed", "true");
// Persist the student's unfinished arrow selection.
if (day2ResearchRecord) {
  const record = day2ResearchRecord.records["02"];

  if (!record.arrowAnswers) {
    record.arrowAnswers = {};
  }

  const key = `${group.dataset.chain}-${group.dataset.arrow}`;

  record.arrowAnswers[key] = button.dataset.direction;

  saveDay2ResearchRecord();
}
      // Count completed relationships.
      const completed = document.querySelectorAll(
        "#record02Activity1 .record02-arrow-choice button.selected"
      ).length;

      record02ArrowProgress.textContent =
        `${completed} / 6 RELATIONSHIPS ANALYZED`;

      // Enable submission only after all six choices.
      record02SubmitArrows.disabled = completed !== 6;
    });
  });
});

/* ========================================
   FILE 02 — ACTIVITY 2: SWAP ORGANISMS
   ======================================== */

const record02Sequences = document.querySelectorAll(
  "#record02Activity2 .record02-sequence"
);
// Persist the current arrangements of both food chains.
function saveRecord02Sequences() {
  if (!day2ResearchRecord) return;

  const record = day2ResearchRecord.records["02"];

  if (record.submitted) return;

  const currentSequences = {};

  record02Sequences.forEach((sequence) => {
    const ecosystem = sequence.dataset.ecosystem;

    currentSequences[ecosystem] = Array.from(
      sequence.querySelectorAll(".record02-sequence-organism")
    ).map(card => card.dataset.organism);
  });

  record.sequenceAnswers = currentSequences;

  saveDay2ResearchRecord();
}
function restoreRecord02Sequences() {
  if (!day2ResearchRecord) return;

  const saved = day2ResearchRecord.records["02"];
  if (!saved) return;

  const completed = saved.stage === "complete";

  record02Sequences.forEach((sequence) => {
    const ecosystem = sequence.dataset.ecosystem;
    const savedOrder = saved.sequenceAnswers?.[ecosystem];

    if (!savedOrder) return;

    const cards = Array.from(
      sequence.querySelectorAll(".record02-sequence-organism")
    );

    // Remember each organism's original illustration and label.
    const organismContent = {};

    cards.forEach((card) => {
      organismContent[card.dataset.organism] = card.innerHTML;
    });

    // Restore the student's submitted arrangement.
    cards.forEach((card, index) => {
      const organism = savedOrder[index];

      card.dataset.organism = organism;
      card.innerHTML = organismContent[organism];
      card.classList.remove("selected");
      card.disabled = completed;
    });
  });

  if (completed) {

    // Mark File 02 complete only for researchers
    // whose saved record confirms submission.
    record02Card.classList.add("submitted");
    record02Card.setAttribute("data-status", "complete");

    record02Card.querySelector(
      ".archive-file-icon"
    ).textContent = "✓";

    record02Card.querySelector(
      ".archive-file-status"
    ).textContent = "✓ RECORD SUBMITTED";

    record02ResetAll.disabled = true;
    record02SubmitSequences.disabled = true;
    record02SubmitSequences.textContent =
      "INITIAL FOOD CHAIN ANALYSIS RECORDED ✓";

    document.getElementById(
      "record02SequenceProgress"
    ).textContent = "2 / 2 FOOD CHAINS SUBMITTED";
  }
}

record02Sequences.forEach((sequence) => {

  let selectedCard = null;

  sequence.addEventListener("click", (event) => {

    // Prevent changes to completed food-chain submissions.
    if (day2ResearchRecord?.records["02"]?.submitted) {
      return;
    }

    const clickedCard = event.target.closest(
      ".record02-sequence-organism"
    );

    if (!clickedCard || !sequence.contains(clickedCard)) {
      return;
    }

    // First click: select an organism.
    if (selectedCard === null) {
      selectedCard = clickedCard;
      selectedCard.classList.add("selected");
      return;
    }

    // Clicking the same organism cancels selection.
    if (selectedCard === clickedCard) {
      selectedCard.classList.remove("selected");
      selectedCard = null;
      return;
    }

    // Second click: exchange organism identities and images.
    const firstOrganism = selectedCard.dataset.organism;
    const firstContent = selectedCard.innerHTML;

    selectedCard.dataset.organism = clickedCard.dataset.organism;
    selectedCard.innerHTML = clickedCard.innerHTML;

    clickedCard.dataset.organism = firstOrganism;
    clickedCard.innerHTML = firstContent;

    // Clear selection.
    selectedCard.classList.remove("selected");
    selectedCard = null;
saveRecord02Sequences();
  });

});

/* ========================================
   FILE 02 — ACTIVITY 2: RESET FOOD CHAINS
   ======================================== */

const record02OriginalSequences = {
  desert: ["hawk", "grass", "snake", "mouse"],
  marine: ["tuna", "phytoplankton", "shark", "zooplankton"]
};


const record02ResetAll = document.getElementById(
  "record02ResetAll"
);

record02ResetAll.addEventListener("click", () => {
  // Do not allow changes after File 02 is submitted.
  if (day2ResearchRecord?.records["02"]?.submitted) {
    return;
  }

  // Reset both ecosystems to their original scrambled order.
  record02Sequences.forEach((sequence) => {
    const ecosystem = sequence.dataset.ecosystem;
    const originalOrder = record02OriginalSequences[ecosystem];

    const cards = Array.from(
      sequence.querySelectorAll(".record02-sequence-organism")
    );

    const organismContent = {};

    cards.forEach((card) => {
      organismContent[card.dataset.organism] = card.innerHTML;
    });

    cards.forEach((card, index) => {
      const organism = originalOrder[index];

      card.dataset.organism = organism;
      card.innerHTML = organismContent[organism];
      card.classList.remove("selected");
    });
  });

  saveRecord02Sequences();
});

/* ========================================
   FILE 02 — ACTIVITY 2: SUBMIT FOOD CHAINS
   ======================================== */

const record02SubmitSequences = document.getElementById(
  "record02SubmitSequences"
);

let record02InitialSequenceScore = null;

record02SubmitSequences.addEventListener("click", () => {

  const correctSequences = {
    desert: ["grass", "mouse", "snake", "hawk"],
    marine: ["phytoplankton", "zooplankton", "tuna", "shark"]
  };

  const studentSequences = {};
  let score = 0;

  document.querySelectorAll(
    "#record02Activity2 .record02-sequence"
  ).forEach((sequence) => {

    const ecosystem = sequence.dataset.ecosystem;

    const studentOrder = Array.from(
      sequence.querySelectorAll(".record02-sequence-organism")
    ).map(card => card.dataset.organism);

    studentSequences[ecosystem] = studentOrder;

    // Award one point for each completely correct chain.
    if (
      JSON.stringify(studentOrder) ===
      JSON.stringify(correctSequences[ecosystem])
    ) {
      score++;
    }

  });

  // Preserve the first submitted score.
  if (record02InitialSequenceScore === null) {
    record02InitialSequenceScore = score;
  }

  console.log("File 02 initial sequence analysis:", {
    answers: studentSequences,
    score: record02InitialSequenceScore,
    total: 2
  });

  // Lock both food chains.
  document.querySelectorAll(
    "#record02Activity2 .record02-sequence-organism"
  ).forEach(card => {
    card.disabled = true;
    card.classList.remove("selected");
  });

record02ResetAll.disabled = true;

  // Update the submission button.
  record02SubmitSequences.disabled = true;
  record02SubmitSequences.textContent =
    "INITIAL FOOD CHAIN ANALYSIS RECORDED ✓";

  // Update progress.
  document.getElementById(
    "record02SequenceProgress"
  ).textContent = "2 / 2 FOOD CHAINS SUBMITTED";
 
  // Save the completed File 02 investigation.
  if (day2ResearchRecord) {
    const record = day2ResearchRecord.records["02"];

    record.sequenceAnswers = structuredClone(studentSequences);
    record.sequenceScore = record02InitialSequenceScore;
    // Combine both activities for a four-point assessment.
    record.totalScore =
      record.arrowScore + record.sequenceScore;

    // Proficiency requires at least three correct chains.
    record.proficient = record.totalScore >= 3;
    record.stage = "complete";
    record.submitted = true;

    saveDay2ResearchRecord();
  }

  // Mark File 02 complete in the archive.
  const record02Card = document.querySelector(
    '.archive-file[data-record="2"]'
  );

  record02Card.classList.add("submitted");
  record02Card.setAttribute("data-status", "complete");

  record02Card.querySelector(
    ".archive-file-icon"
  ).textContent = "✓";

  record02Card.querySelector(
    ".archive-file-status"
  ).textContent = "✓ RECORD SUBMITTED";

  // Update archive progress.
  const completedRecords = document.querySelectorAll(
    ".archive-file.submitted"
  ).length;

  document.getElementById(
    "archiveProgressCount"
  ).textContent = `${completedRecords} / 4`;

  document.getElementById(
    "archiveProgressFill"
  ).style.width = `${completedRecords * 25}%`;

    // Enable archive submission when all four records are complete.
    const submitArchive = document.getElementById(
      "submitArchive"
    );

    if (completedRecords === 4) {
      submitArchive.disabled = false;
      submitArchive.textContent =
        "SUBMIT TO ARCHIVIST QUIB FOR REVIEW →";
    }
   // Return to the Earth Research Archive.
document.getElementById("record02Screen").hidden = true;
document.getElementById("earthArchive").hidden = false;

saveDay2Location("earthArchive");

window.scrollTo(0, 0);

});

/* FILE 02 — Activity 1 initial submission */

let record02InitialArrowScore = null;

record02SubmitArrows.addEventListener("click", () => {

  // Correct energy directions for the six relationships.
  const correctDirections = {
    "1-1": "right",
    "1-2": "right",
    "1-3": "right",
    "2-1": "left",
    "2-2": "left",
    "2-3": "left"
  };

  const studentAnswers = {};
  let score = 0;

  record02ArrowGroups.forEach((group) => {
    const key = `${group.dataset.chain}-${group.dataset.arrow}`;
    const selected = group.querySelector("button.selected");

    if (!selected) return;

    studentAnswers[key] = selected.dataset.direction;

        // Individual arrow answers are recorded here.
    // Complete food chains will be scored below.
  });
  // Award one point for each entirely correct food chain.
  for (const chain of ["1", "2"]) {
    const chainCorrect = [1, 2, 3].every(arrow =>
      studentAnswers[`${chain}-${arrow}`] ===
      correctDirections[`${chain}-${arrow}`]
    );

    if (chainCorrect) {
      score++;
    }
  }

  // Preserve the student's first submitted score.
  if (record02InitialArrowScore === null) {
    record02InitialArrowScore = score;
  }

  // Lock the arrows after submission.
  record02ArrowGroups.forEach((group) => {
    group.querySelectorAll("button").forEach((button) => {
      button.disabled = true;
    });
  });

  record02SubmitArrows.disabled = true;
  record02SubmitArrows.textContent = "INITIAL ANALYSIS RECORDED ✓";

  record02ArrowProgress.textContent =
    "6 / 6 RELATIONSHIPS ANALYZED";

    console.log("File 02 initial arrow analysis:", {
    answers: studentAnswers,
    score: record02InitialArrowScore,
    total: 6
  });

  // Save the student's original arrow-direction analysis.
  if (day2ResearchRecord) {
    const record = day2ResearchRecord.records["02"];

    record.arrowAnswers = structuredClone(studentAnswers);
    record.arrowScore = record02InitialArrowScore;
    record.stage = "activity2";
    record.submitted = false;

    saveDay2ResearchRecord();
  }

  // Advance to Activity 2: Reconstruct Food Chains.
  const record02Activity2 = document.getElementById(
    "record02Activity2"
  );

  record02Activity1.hidden = true;
  record02Activity2.hidden = false;

  document.getElementById("record02Progress").textContent =
    "ACTIVITY 02 · RECONSTRUCT FOOD CHAINS";

  window.scrollTo(0, 0);

});


  // ==========================================
  // RECORD 02 — HAMBURGER ARROW INTERACTION
  // ==========================================

  const hamburgerArrow = document.getElementById("hamburgerArrow");
  const hamburgerArrowSymbol = document.getElementById("hamburgerArrowSymbol");
  const hamburgerImage = document.getElementById("hamburgerImage");
  const hamburgerExplanation = document.getElementById("hamburgerExplanation");
  const hamburgerStatus = document.getElementById("hamburgerStatus");

  let hamburgerReversed = false;

  hamburgerArrow.addEventListener("click", () => {
    hamburgerReversed = !hamburgerReversed;

    hamburgerArrow.classList.toggle("reversed", hamburgerReversed);
    hamburgerExplanation.classList.toggle("reversed", hamburgerReversed);

    hamburgerArrowSymbol.textContent = hamburgerReversed ? "→" : "←";
    hamburgerArrow.setAttribute("aria-pressed", String(hamburgerReversed));

    hamburgerImage.src = hamburgerReversed
      ? "assets/hamburger-monster.png"
      : "assets/hamburger-person.png";

    hamburgerImage.alt = hamburgerReversed
      ? "A monstrous hamburger that eats people."
      : "A person who has eaten a hamburger.";

    hamburgerExplanation.textContent = hamburgerReversed
      ? "Energy transfers from the person to the hamburger!"
      : "Energy transfers from the hamburger to the person.";

    hamburgerStatus.textContent = hamburgerReversed
      ? "DIRECTION REVERSED"
      : "DIRECTION VERIFIED";

    hamburgerStatus.style.color = hamburgerReversed
      ? "#c43d3d"
      : "#168452";
  });


  // ==========================================
  // RECORD 03 — OPEN FOOD WEB RECONSTRUCTION
  // ==========================================

  const record03Card = document.querySelector(
    '.archive-file[data-record="3"]'
  );

  const record03Screen = document.getElementById(
    "record03Screen"
  );

  if (record03Card && record03Screen) {
    record03Card.addEventListener("click", () => {
      earthArchive.hidden = true;
      record03Screen.hidden = false;
       saveDay2Location("record03Screen");
      window.scrollTo(0, 0);
    });
  }
// ==========================================
// RECORD 03 — RETURN TO EARTH RESEARCH ARCHIVE
// ==========================================

const record03Return = document.getElementById(
  "record03Return"
);

record03Return.addEventListener("click", () => {

  record03Screen.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);

});
  // ==========================================
  // RECORD 03 — FIXED FOOD WEB ARROWS
  // ==========================================

  const record03Diagram = document.getElementById(
    "record03Diagram"
  );

  const record03Arrows = document.getElementById(
    "record03Arrows"
  );

  // Each connection is FOOD POSITION → CONSUMER POSITION.
  const record03Connections = [
    [8, 7], // Grasses → Insects
    [8, 4], // Grasses → Mouse
    [8, 5], // Grasses → Rabbit
    [8, 6], // Grasses → Deer
    [7, 3], // Insects → Shrew
    [7, 4], // Insects → Mouse
    [3, 1], // Shrew → Snake
    [4, 1], // Mouse → Snake
    [5, 1], // Rabbit → Snake
    [5, 2], // Rabbit → Cougar
    [6, 2]  // Deer → Cougar
  ];

  function drawRecord03Arrows() {
    if (!record03Diagram || !record03Arrows) return;

    const diagramRect = record03Diagram.getBoundingClientRect();

    if (!diagramRect.width || !diagramRect.height) return;

    const width = diagramRect.width;
    const height = diagramRect.height;

    record03Arrows.setAttribute(
      "viewBox",
      `0 0 ${width} ${height}`
    );

    record03Arrows.replaceChildren();

    const namespace = "http://www.w3.org/2000/svg";

    function getSlot(position) {
      const slot = record03Diagram.querySelector(
        `.record03-slot[data-position="${position}"]`
      );

      const rect = slot.getBoundingClientRect();

      return {
        x: rect.left - diagramRect.left + rect.width / 2,
        y: rect.top - diagramRect.top + rect.height / 2,
        halfWidth: rect.width / 2,
        halfHeight: rect.height / 2
      };
    }

    record03Connections.forEach(([food, consumer]) => {
      const start = getSlot(food);
      const end = getSlot(consumer);

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);

      if (!distance) return;

      const ux = dx / distance;
      const uy = dy / distance;

      function edgeDistance(node) {
        return Math.min(
          Math.abs(ux) > 0.0001
            ? node.halfWidth / Math.abs(ux)
            : Infinity,
          Math.abs(uy) > 0.0001
            ? node.halfHeight / Math.abs(uy)
            : Infinity
        );
      }

      const startOffset = edgeDistance(start) + 5;
      const endOffset = edgeDistance(end) + 9;

      const x1 = start.x + ux * startOffset;
      const y1 = start.y + uy * startOffset;

      const x2 = end.x - ux * endOffset;
      const y2 = end.y - uy * endOffset;

      const line = document.createElementNS(namespace, "line");

      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", "#247a96");
      line.setAttribute("stroke-width", "2.5");
      line.setAttribute("stroke-linecap", "round");

      record03Arrows.appendChild(line);

      // Arrowhead points toward the consumer.
      const arrowLength = 12;
      const arrowHalfWidth = 5;

      const baseX = x2 - ux * arrowLength;
      const baseY = y2 - uy * arrowLength;

      const perpendicularX = -uy;
      const perpendicularY = ux;

      const arrowhead = document.createElementNS(
        namespace,
        "polygon"
      );

      arrowhead.setAttribute(
        "points",
        [
          `${x2},${y2}`,
          `${baseX + perpendicularX * arrowHalfWidth},${baseY + perpendicularY * arrowHalfWidth}`,
          `${baseX - perpendicularX * arrowHalfWidth},${baseY - perpendicularY * arrowHalfWidth}`
        ].join(" ")
      );

      arrowhead.setAttribute("fill", "#247a96");

      record03Arrows.appendChild(arrowhead);
    });
  }

  // Draw after File 03 becomes visible.
  if (record03Card && record03Screen) {
    record03Card.addEventListener("click", () => {
      requestAnimationFrame(drawRecord03Arrows);
    });
  }

  // Keep arrows aligned if the diagram changes size.
  if (record03Diagram && "ResizeObserver" in window) {
    const record03Observer = new ResizeObserver(
      drawRecord03Arrows
    );

    record03Observer.observe(record03Diagram);
  }


  // ==========================================
  // RECORD 03 — ORGANISM CARD PLACEMENT
  // ==========================================

  const record03Cards = document.querySelectorAll(
    "#record03Cards .record03-organism-card"
  );

  const record03Slots = document.querySelectorAll(
    "#record03Diagram .record03-slot"
  );

  const record03Progress = document.getElementById(
    "record03Progress"
  );

  const record03Submit = document.getElementById(
    "record03Submit"
  );

  let record03SelectedCard = null;

  // Store the letter placed in each food-web position.
  const record03Placements = {};

  // ==========================================
  // RECORD 03 — RANDOMIZED ORGANISM IDENTITIES
  // ==========================================

  const record03Organisms = [
    "rabbit",
    "snake",
    "insects",
    "deer",
    "grasses",
    "cougar",
    "shrew",
    "mouse"
  ];

  const record03Letters = [
    "A", "B", "C", "D", "E", "F", "G", "H"
  ];

  let record03IdentityMap = {};

  function createRecord03IdentityMap() {
    const shuffled = [...record03Organisms];

    // Fisher-Yates shuffle
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] =
        [shuffled[j], shuffled[i]];
    }

    return Object.fromEntries(
      record03Letters.map((letter, index) => [
        letter,
        shuffled[index]
      ])
    );
  }

  function initializeRecord03Identities() {
    if (!day2ResearchRecord) return;

    const record = day2ResearchRecord.records["03"];

    if (!record.identityMap) {
      record.identityMap = createRecord03IdentityMap();
      saveDay2ResearchRecord();
    }

    record03IdentityMap = record.identityMap;
  }


  // ==========================================
  // RECORD 03 — RESTORED ORGANISM IDENTITIES
  // ==========================================

  let record03IdentitiesRevealed = false;

  function createRecord03OrganismContent(letter) {
    if (!record03IdentitiesRevealed) {
      return document.createTextNode(letter);
    }

    const organism = record03IdentityMap[letter];

    const container = document.createElement("span");
    container.className = "record03-restored-organism";

    const image = document.createElement("img");
    image.src = `assets/earth-${organism}.png`;
    image.alt = "";
    image.className = "record03-restored-image";

    const label = document.createElement("span");
    label.className = "record03-restored-label";
    label.textContent =
      `${letter}: ${organism.toUpperCase()}`;

    container.append(image, label);

    return container;
  }

  function updateRecord03Display() {
    let completed = 0;

    record03Slots.forEach((slot) => {
      const position = slot.dataset.position;
      const letter = record03Placements[position];

      slot.replaceChildren();

if (letter) {
  slot.appendChild(
    createRecord03OrganismContent(letter)
  );
}

      if (letter) {
        completed++;
        slot.classList.add("filled");
      } else {
        slot.classList.remove("filled");
      }
    });

    
record03Cards.forEach((card) => {
  const letter = card.dataset.organism;
  const isPlaced = Object.values(
    record03Placements
  ).includes(letter);

  // Show the letter before restoration.
  // Show its actual identity after restoration.
  card.replaceChildren(
    createRecord03OrganismContent(letter)
  );

  card.classList.toggle("placed", isPlaced);
  card.disabled = isPlaced;
});


    record03Progress.textContent =
      `${completed} / 8 ORGANISMS PLACED`;

    record03Submit.disabled = completed !== 8;
  }

  // Select a card from the organism bank.
  record03Cards.forEach((card) => {
    card.addEventListener("click", () => {
      if (card.disabled) return;

      record03Cards.forEach((other) => {
        other.classList.remove("selected");
      });

      if (record03SelectedCard === card.dataset.organism) {
        record03SelectedCard = null;
      } else {
        record03SelectedCard = card.dataset.organism;
        card.classList.add("selected");
      }
    });
  });


  // ==========================================
  // RECORD 03 — RANDOMIZED FEEDING TABLE
  // ==========================================

  function renderRecord03FeedingTable() {
    const tableBody = document.querySelector(
      "#record03FeedingTable tbody"
    );

    if (!tableBody) return;

    // Original ecological relationships:
    // Each organism is followed by its consumers.
    const feedingRelationships = {
      rabbit: ["snake", "cougar"],
      snake: [],
      insects: ["shrew", "mouse"],
      deer: ["cougar"],
      grasses: ["rabbit", "insects", "deer", "mouse"],
      cougar: [],
      shrew: ["snake"],
      mouse: ["snake"]
    };

    // Reverse the randomized map so we can find
    // the correct letter for any organism.
    const organismToLetter = Object.fromEntries(
      Object.entries(record03IdentityMap).map(
        ([letter, organism]) => [organism, letter]
      )
    );

    tableBody.replaceChildren();

    record03Letters.forEach((letter) => {
      const organism = record03IdentityMap[letter];
      const consumers = feedingRelationships[organism];

      if (!consumers) return;

      const row = document.createElement("tr");
      const organismCell = document.createElement("td");
      const consumersCell = document.createElement("td");

      organismCell.textContent = letter;

      consumersCell.textContent = consumers.length
        ? consumers
            .map((consumer) => organismToLetter[consumer])
            .sort()
            .join(", ")
        : "Decomposers (not pictured)";

      row.append(organismCell, consumersCell);
      tableBody.appendChild(row);
    });
  }
 
  // ==========================================
  // RECORD 03 — MOVE AND SWAP ORGANISMS
  // ==========================================

  let record03SelectedPosition = null;
  function saveRecord03Draft() {
    if (!day2ResearchRecord) return;

    const record = day2ResearchRecord.records["03"];

    if (record03Stage === "initial") {

      record.draftPlacements =
        structuredClone(record03Placements);

    } else if (record03Stage === "revised") {

      record.revisedDraftPlacements =
        structuredClone(record03Placements);

    } else {
      return;
    }

    record.hintUsed = record03HintUsed;

    saveDay2ResearchRecord();
  }

  function clearRecord03Selection() {
    record03SelectedCard = null;
    record03SelectedPosition = null;

    record03Cards.forEach((card) => {
      card.classList.remove("selected");
    });

    record03Slots.forEach((slot) => {
      slot.classList.remove("selected");
    });
  }

  record03Slots.forEach((slot) => {
    slot.addEventListener("click", () => {
// Allow changes only during active reconstruction.
    if (
      record03Stage !== "initial" &&
      record03Stage !== "revised"
    ) return;
      const position = slot.dataset.position;
      const currentLetter = record03Placements[position];

      // The optional starting organism stays locked.
      if (record03HintUsed && position === "8") {
        return;
      }

      // CASE 1: A card was selected from the bank.
      if (record03SelectedCard) {
        record03Placements[position] = record03SelectedCard;

        clearRecord03Selection();
        updateRecord03Display();
        saveRecord03Draft();
        return;
      }

      // CASE 2: A card was selected from another slot.
      if (record03SelectedPosition !== null) {
        const sourcePosition = record03SelectedPosition;

        // Clicking the same slot cancels selection.
        if (sourcePosition === position) {
          clearRecord03Selection();
          return;
        }

        const movingLetter = record03Placements[sourcePosition];

        // Swap with the destination's occupant,
        // or move into an empty destination.
        if (currentLetter) {
          record03Placements[sourcePosition] = currentLetter;
        } else {
          delete record03Placements[sourcePosition];
        }

        record03Placements[position] = movingLetter;

        clearRecord03Selection();
        updateRecord03Display();
        saveRecord03Draft();
        return;
      }

      // CASE 3: Select an occupied slot for moving.
      if (currentLetter) {
        record03SelectedPosition = position;
        slot.classList.add("selected");
      }
    });
  });

  // ==========================================
  // RECORD 03 — OPTIONAL STARTING HINT
  // ==========================================

  const record03Hint = document.getElementById(
    "record03Hint"
  );

  const record03HintMessage = document.getElementById(
    "record03HintMessage"
  );

  let record03HintUsed = false;

  record03Hint.addEventListener("click", () => {
    if (record03HintUsed) return;

    
    // Find whichever letter represents grasses
    // in this researcher's randomized assignment.
    const startingLetter = Object.keys(
      record03IdentityMap
    ).find(
      (letter) => record03IdentityMap[letter] === "grasses"
    );

    // Grasses always belong in position 8.
    const startingPosition = "8";

    if (!startingLetter) {
      console.error(
        "Record 03: Grasses not found in identity map."
      );
      return;
    }

    // If the starting letter is already placed elsewhere, remove it.
    Object.keys(record03Placements).forEach((position) => {
      if (record03Placements[position] === startingLetter) {
        delete record03Placements[position];
      }
    });

    // If position 8 contains another letter, it returns
    // automatically to the card bank.
    record03Placements[startingPosition] = startingLetter;

    record03SelectedCard = null;
record03SelectedPosition = null;

    record03Cards.forEach((card) => {
      card.classList.remove("selected");
    });

    record03HintUsed = true;

    record03Hint.disabled = true;
    record03Hint.textContent = "✓ STARTING POINT PROVIDED";

    record03HintMessage.hidden = false;

    // Keep the starting card in place.
    updateRecord03Display();
         saveRecord03Draft();
  });

  updateRecord03Display();

  // ==========================================
  // RECORD 03 — INITIAL SUBMISSION
  // ==========================================

  let record03Stage = "initial";
  let record03InitialScore = null;

  // Restore File 03 progress for a returning researcher.
  function restoreRecord03Progress() {
    if (!day2ResearchRecord) return;

    const saved = day2ResearchRecord.records["03"];
    if (!saved) return;

    // Clear any placements from the previous researcher.
    Object.keys(record03Placements).forEach((position) => {
      delete record03Placements[position];
    });

    // Restore submitted work or the unfinished draft.
    const savedPlacements =
      saved.initialPlacements || saved.draftPlacements;

    if (savedPlacements) {
      Object.assign(
        record03Placements,
        structuredClone(savedPlacements)
      );
    }

    record03InitialScore = saved.initialScore ?? null;
    record03HintUsed = Boolean(saved.hintUsed);

    // Restore the hint button.
    record03Hint.disabled = record03HintUsed;
    record03Hint.textContent = record03HintUsed
      ? "✓ STARTING POINT PROVIDED"
      : "NEED A STARTING POINT?";

    record03HintMessage.hidden = !record03HintUsed;

    // Restore the submission stage.
    


record03Stage = saved.stage === "complete"
  ? "complete"
  : saved.stage === "revised" ||
    saved.stage === "initial-submitted"
    ? "revised"
    : saved.stage === "restoring"
      ? "restoring"
      : "initial";
// Restore unfinished revised placements when available.
if (
  record03Stage === "revised" &&
  saved.revisedDraftPlacements
) {
  Object.keys(record03Placements).forEach((position) => {
    delete record03Placements[position];
  });

  Object.assign(
    record03Placements,
    structuredClone(saved.revisedDraftPlacements)
  );
}
// Restore final placements when available.
if (record03Stage === "complete" && saved.finalPlacements) {
  Object.keys(record03Placements).forEach((position) => {
    delete record03Placements[position];
  });

  Object.assign(
    record03Placements,
    structuredClone(saved.finalPlacements)
  );
}

record03IdentitiesRevealed =
  record03Stage === "revised" ||
  record03Stage === "complete";

document.getElementById(
  "record03QuibTransmission"
).hidden = record03Stage !== "restoring";

    clearRecord03Selection();
    updateRecord03Display();

if (record03Stage === "complete") {
  record03Submit.disabled = true;
  record03Submit.textContent =
    "REVISED RECONSTRUCTION SUBMITTED ✓";
  record03Submit.classList.add("submitted");

  record03Card.classList.add("submitted");
  record03Card.setAttribute("data-status", "complete");
  record03Card.querySelector(".archive-file-icon").textContent = "✓";
  record03Card.querySelector(".archive-file-status").textContent =
    "✓ RECORD SUBMITTED";

  const completedRecords = document.querySelectorAll(
    ".archive-file.submitted"
  ).length;

  document.getElementById("archiveProgressCount").textContent =
    `${completedRecords} / 4`;

  document.getElementById("archiveProgressFill").style.width =
    `${completedRecords * 25}%`;

} else if (record03Stage === "restoring") {
  record03Submit.disabled = true;
  record03Submit.textContent =
    "INITIAL RECONSTRUCTION RECORDED ✓";
  record03Submit.classList.remove("submitted");

} else if (record03Stage === "revised") {
  record03Submit.disabled = false;
  record03Submit.textContent =
    "SUBMIT REVISED RECONSTRUCTION";
  record03Submit.classList.remove("submitted");
} else {
  record03Submit.textContent =
    "SUBMIT INITIAL RECONSTRUCTION";
  record03Submit.classList.remove("submitted");
}
  }


  const record03CorrectPositions = {
    "1": "snake",
    "2": "cougar",
    "3": "shrew",
    "4": "mouse",
    "5": "rabbit",
    "6": "deer",
    "7": "insects",
    "8": "grasses"
  };

  function scoreRecord03(placements) {
    let score = 0;

    Object.entries(record03CorrectPositions).forEach(
      ([position, correctOrganism]) => {
        const letter = placements[position];

        if (
          letter &&
          record03IdentityMap[letter] === correctOrganism
        ) {
          score++;
        }
      }
    );

    return score;
  }

  
record03Submit.addEventListener("click", () => {

  // FINAL SUBMISSION — save the revised reconstruction.
  if (record03Stage === "revised") {
    const finalPlacements =
      structuredClone(record03Placements);

    const finalScore =
      scoreRecord03(finalPlacements);

    if (day2ResearchRecord) {
      const record = day2ResearchRecord.records["03"];

      record.finalPlacements = finalPlacements;
      record.finalScore = finalScore;
record.proficient = finalScore === 8;
record.hintUsed = record03HintUsed;
      record.stage = "complete";
      record.submitted = true;

      saveDay2ResearchRecord();
    }

    record03Stage = "complete";

    // Lock the completed submission button.
    record03Submit.disabled = true;
    record03Submit.textContent =
      "REVISED RECONSTRUCTION SUBMITTED ✓";
    record03Submit.classList.add("submitted");

    // Mark File 03 complete in the Earth Research Archive.
    record03Card.classList.add("submitted");
    record03Card.setAttribute("data-status", "complete");

    record03Card.querySelector(
      ".archive-file-icon"
    ).textContent = "✓";

    record03Card.querySelector(
      ".archive-file-status"
    ).textContent = "✓ RECORD SUBMITTED";

    // Update the archive completion counter.
    const completedRecords = document.querySelectorAll(
      ".archive-file.submitted"
    ).length;

    document.getElementById(
      "archiveProgressCount"
    ).textContent = `${completedRecords} / 4`;

    document.getElementById(
      "archiveProgressFill"
    ).style.width = `${completedRecords * 25}%`;
    // Enable archive submission when all four records are complete.
    const submitArchive = document.getElementById(
      "submitArchive"
    );

    if (completedRecords === 4) {
      submitArchive.disabled = false;
      submitArchive.textContent =
        "SUBMIT TO ARCHIVIST QUIB FOR REVIEW →";
    }
// Return to the Earth Research Archive.
record03Screen.hidden = true;
earthArchive.hidden = false;

saveDay2Location("earthArchive");

window.scrollTo(0, 0);

    console.log("File 03 final submission saved:", {
      initialScore: record03InitialScore,
      finalScore: finalScore,
      total: 8,
      hintUsed: record03HintUsed
    });

    return;
  }

  if (record03Stage !== "initial") return;


    // Save the student's original reconstruction.
    const initialPlacements =
      structuredClone(record03Placements);

    record03InitialScore =
      scoreRecord03(initialPlacements);

    // Save results without revealing correctness.
    if (day2ResearchRecord) {
      const record = day2ResearchRecord.records["03"];

      record.initialPlacements = initialPlacements;
      record.initialScore = record03InitialScore;
      record.hintUsed = record03HintUsed;
      record.stage = "restoring";

      saveDay2ResearchRecord();
    }

record03Stage = "restoring";

// Keep organism identities hidden until the
// researcher initiates the restoration.
record03IdentitiesRevealed = false;

clearRecord03Selection();
updateRecord03Display();

// Prevent another submission during restoration.
record03Submit.disabled = true;
record03Submit.textContent =
  "INITIAL RECONSTRUCTION RECORDED ✓";

// Display Archivist Quib's transmission.
document.getElementById(
  "record03QuibTransmission"
).hidden = false;

// Bring Quib's message into view.
document.getElementById(
  "record03QuibTransmission"
).scrollIntoView({
  behavior: "smooth",
  block: "start"
});

    console.log("File 03 initial submission saved.");
  });

  // ==========================================
  // FILE 03 — RESTORE ORGANISM IDENTITIES
  // ==========================================

  const record03RestoreButton = document.getElementById(
    "record03RestoreButton"
  );

  const record03GlitchVideo = document.getElementById(
    "record03GlitchVideo"
  );

  record03RestoreButton.addEventListener("click", () => {

    if (record03Stage !== "restoring") return;

    // Prevent the restoration from starting twice.
    record03RestoreButton.disabled = true;
    record03RestoreButton.textContent =
      "RESTORATION IN PROGRESS...";

    // Bring the food-web diagram into view.
    record03Diagram.scrollIntoView({
      behavior: "instant",
      block: "center"
    });

    let restorationFinished = false;

    function finishRecord03Restoration() {
      if (restorationFinished) return;
      restorationFinished = true;

      // Restore organism names and illustrations
      // while the video still covers the diagram.
      record03IdentitiesRevealed = true;
      clearRecord03Selection();
      updateRecord03Display();

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {

          record03GlitchVideo.pause();
          record03GlitchVideo.hidden = true;

          record03Stage = "revised";

          // Save the new stage without changing
          // the original reconstruction score.
          if (day2ResearchRecord) {
            day2ResearchRecord.records["03"].stage =
              "revised";
            saveDay2ResearchRecord();
          }

          // Allow students to revise their food web.
          record03Submit.disabled = false;
          record03Submit.textContent =
            "SUBMIT REVISED RECONSTRUCTION";
          record03Submit.classList.remove("submitted");

          // Hide Quib's restoration transmission.
          document.getElementById(
            "record03QuibTransmission"
          ).hidden = true;

        });
      });
    }

    // Play the restoration animation.
    record03GlitchVideo.hidden = false;
    record03GlitchVideo.currentTime = 0;

    record03GlitchVideo.addEventListener(
      "ended",
      finishRecord03Restoration,
      { once: true }
    );

    record03GlitchVideo.addEventListener(
      "error",
      finishRecord03Restoration,
      { once: true }
    );

    const playback = record03GlitchVideo.play();

    if (playback && typeof playback.catch === "function") {
      playback.catch(finishRecord03Restoration);
    }

  });

  // ==========================================
  // RECORD 01 — RESPONSIVE FOOD WEB ARROWS
  // ==========================================

  const organismMap = document.querySelector(".organism-map");
  const foodWebSVG = document.querySelector(".food-web-arrows");

  // Each pair represents FOOD → CONSUMER.
  const feedingRelationships = [
    ["A", "C"],
    ["A", "F"],
    ["B", "C"],
    ["B", "D"],
    ["C", "E"],
    ["C", "G"],
    ["D", "F"],
    ["E", "G"],
    ["F", "G"]
  ];

  const SVG_NS = "http://www.w3.org/2000/svg";

  function drawFoodWeb() {
    if (!organismMap || !foodWebSVG) return;

    const mapRect = organismMap.getBoundingClientRect();
    const width = mapRect.width;
    const height = mapRect.height;

    if (width === 0 || height === 0) return;

    foodWebSVG.setAttribute("viewBox", `0 0 ${width} ${height}`);
    foodWebSVG.replaceChildren();

    function getOrganism(id) {
      const button = organismMap.querySelector(
        `[data-organism="${id}"]`
      );

      const rect = button.getBoundingClientRect();

      return {
        x: rect.left - mapRect.left + rect.width / 2,
        y: rect.top - mapRect.top + rect.height / 2,
        halfWidth: rect.width / 2,
        halfHeight: rect.height / 2
      };
    }

    feedingRelationships.forEach(([food, consumer]) => {
      const start = getOrganism(food);
      const end = getOrganism(consumer);

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);

      if (distance === 0) return;

      const ux = dx / distance;
      const uy = dy / distance;

      // Find where the line meets each rectangular card.
      function edgeDistance(node) {
        const xDistance = Math.abs(ux) > 0.0001
          ? node.halfWidth / Math.abs(ux)
          : Infinity;

        const yDistance = Math.abs(uy) > 0.0001
          ? node.halfHeight / Math.abs(uy)
          : Infinity;

        return Math.min(xDistance, yDistance);
      }

      const startOffset = edgeDistance(start) + 4;
      const endOffset = edgeDistance(end) + 7;

      const x1 = start.x + ux * startOffset;
      const y1 = start.y + uy * startOffset;

      const x2 = end.x - ux * endOffset;
      const y2 = end.y - uy * endOffset;

      // Draw the feeding connection.
      const line = document.createElementNS(SVG_NS, "line");

      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", "#247A96");
      line.setAttribute("stroke-width", "2.5");

      foodWebSVG.appendChild(line);

      // Draw a triangle pointing toward the consumer.
      const arrowLength = 13;
      const arrowHalfWidth = 6;

      const baseX = x2 - ux * arrowLength;
      const baseY = y2 - uy * arrowLength;

      const perpendicularX = -uy;
      const perpendicularY = ux;

      const points = [
        `${x2},${y2}`,
        `${baseX + perpendicularX * arrowHalfWidth},
         ${baseY + perpendicularY * arrowHalfWidth}`,
        `${baseX - perpendicularX * arrowHalfWidth},
         ${baseY - perpendicularY * arrowHalfWidth}`
      ].join(" ");

      const arrowhead = document.createElementNS(
        SVG_NS,
        "polygon"
      );

      arrowhead.setAttribute("points", points);
      arrowhead.setAttribute("fill", "#247A96");

      foodWebSVG.appendChild(arrowhead);
    });
  }

  // Draw after Record 01 becomes visible.
  record01Card.addEventListener("click", () => {
    requestAnimationFrame(drawFoodWeb);
  });

  // Redraw if the diagram changes size.
  if (organismMap && "ResizeObserver" in window) {
    const observer = new ResizeObserver(drawFoodWeb);
    observer.observe(organismMap);
  }

  window.addEventListener("resize", drawFoodWeb);


  // ==========================================
  // RECORD 01 — ORGANISM CLASSIFICATION
  // All seven organisms
  // ==========================================

  const organismButtons =
    document.querySelectorAll(".organism-node");

  const classificationQuestions =
    document.getElementById("classificationQuestions");

  const selectedOrganismTitle =
    document.getElementById("selectedOrganismTitle");

  const record01PanelMessage =
    document.getElementById("record01PanelMessage");

  const saveClassification =
    document.getElementById("saveClassification");

  const classificationSavedMessage =
    document.getElementById("classificationSavedMessage");

  const heterotrophOptions =
    document.getElementById("heterotrophOptions");

  const feedingClassification =
    document.getElementById("feedingClassification");

  const roleInputs = document.querySelectorAll(
    'input[name="ecologicalRole"]'
  );

  const trophicInputs = document.querySelectorAll(
    'input[name="trophicLevel"]'
  );

  const record01Progress =
    document.getElementById("record01Progress");

  const record01Submit =
    document.getElementById("record01Submit");

  const record01Return =
    document.getElementById("record01Return");

record01Return.addEventListener("click", () => {
  record01Screen.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);
});

  // ==========================================
  // RECORD 01 — INTERNAL ANSWER KEY
  // ==========================================

  const record01AnswerKey = {
    A: {
      identity: "Oak tree",
      role: "autotroph",
      feeding: null,
      levels: ["producer"]
    },
    B: {
      identity: "Wild grasses",
      role: "autotroph",
      feeding: null,
      levels: ["producer"]
    },
    C: {
      identity: "Mouse",
      role: "heterotroph",
      feeding: "herbivore",
      levels: ["primary"]
    },
    D: {
      identity: "Grasshopper",
      role: "heterotroph",
      feeding: "herbivore",
      levels: ["primary"]
    },
    E: {
      identity: "Snake",
      role: "heterotroph",
      feeding: "carnivore",
      levels: ["secondary"]
    },
    F: {
      identity: "Songbird",
      role: "heterotroph",
      feeding: "omnivore",
      levels: ["primary", "secondary"]
    },
    G: {
      identity: "Hawk",
      role: "heterotroph",
      feeding: "carnivore",
      levels: ["secondary", "tertiary"]
    }
  };


  // Score all seven organisms.
  // Maximum: 19 points.
  function scoreRecord01(answers) {
    let earned = 0;
    let possible = 0;

    for (const [id, correct] of Object.entries(record01AnswerKey)) {
      const response = answers[id];

      // Nutritional classification: 1 point
      possible++;
      if (response?.role === correct.role) {
        earned++;
      }

      // Feeding classification: 1 point for heterotrophs
      if (correct.feeding !== null) {
        possible++;
        if (
          response?.role === "heterotroph" &&
          response?.feeding === correct.feeding
        ) {
          earned++;
        }
      }

      // Complete trophic-level classification: 1 point
      possible++;
      const selected = response?.levels || [];

      if (
        selected.length === correct.levels.length &&
        correct.levels.every(level => selected.includes(level))
      ) {
        earned++;
      }
    }

    return {
      earned,
      possible,
      percentage: (earned / possible) * 100,
      passes: earned >= 16
    };
  }


  // Store each organism's answers separately.
  const organismAnswers = {};

  // Track which organism is currently selected.
  let activeOrganismId = null;

  // Show or hide the heterotroph dropdown.
  function updateHeterotrophOptions() {

    const selectedRole = document.querySelector(
      'input[name="ecologicalRole"]:checked'
    );

    const isHeterotroph =
      selectedRole?.value === "heterotroph";

    heterotrophOptions.hidden = !isHeterotroph;

    if (!isHeterotroph) {
      feedingClassification.value = "";
    }
  }

  roleInputs.forEach(input => {
    input.addEventListener(
      "change",
      updateHeterotrophOptions
    );
  });

  // Open the classification panel for any organism.
  organismButtons.forEach(button => {

    button.addEventListener("click", () => {

      activeOrganismId = button.dataset.organism;
organismButtons.forEach(node => {
  node.classList.toggle("selected", node === button);
});
      
      selectedOrganismTitle.textContent =
        record01Stage === "revised"
          ? `Organism ${activeOrganismId}: ${record01AnswerKey[activeOrganismId].identity}`
          : `Organism ${activeOrganismId}`;

      record01PanelMessage.hidden = true;
      classificationQuestions.hidden = false;
      classificationSavedMessage.textContent = "";

      const savedAnswers =
        organismAnswers[activeOrganismId];

      // Restore saved nutritional classification.
      roleInputs.forEach(input => {
        input.checked =
          savedAnswers?.role === input.value;
      });

      // Restore saved feeding classification.
      feedingClassification.value =
        savedAnswers?.feeding || "";

      // Restore saved trophic levels.
      trophicInputs.forEach(input => {
        input.checked =
          savedAnswers?.levels.includes(input.value) || false;
      });

      updateHeterotrophOptions();
    });
  });

  // Save the classification for the selected organism.
  saveClassification.addEventListener("click", () => {

    if (!activeOrganismId) return;

    const selectedRole = document.querySelector(
      'input[name="ecologicalRole"]:checked'
    );

    const selectedLevels = Array.from(
      document.querySelectorAll(
        'input[name="trophicLevel"]:checked'
      )
    ).map(input => input.value);

    if (!selectedRole || selectedLevels.length === 0) {
      classificationSavedMessage.textContent =
        "Please answer both questions before saving.";
      return;
    }

    if (
      selectedRole.value === "heterotroph" &&
      !feedingClassification.value
    ) {
      classificationSavedMessage.textContent =
        "Please classify this heterotroph before saving.";
      return;
    }

    organismAnswers[activeOrganismId] = {
      role: selectedRole.value,
      feeding: selectedRole.value === "heterotroph"
        ? feedingClassification.value
        : null,
      levels: selectedLevels
    };

    // Persist this organism's classification.
    if (day2ResearchRecord) {
      day2ResearchRecord.records["01"].answers =
        structuredClone(organismAnswers);

      saveDay2ResearchRecord();
    }


    // Mark this organism as classified.
    const activeButton = document.querySelector(
      `.organism-node[data-organism="${activeOrganismId}"]`
    );

    activeButton.classList.add("classified");

    classificationSavedMessage.textContent =
      "Classification saved. You may revise your answers.";

    // Count completed classifications.
    const completedCount =
      Object.keys(organismAnswers).length;

    record01Progress.textContent =
      `${completedCount} / 7 organisms classified`;

    // Enable submission only when all seven are classified.
    if (completedCount === 7) {
      record01Submit.disabled = false;
    }
  });


  // ==========================================
  // RECORD 01 — INITIAL SUBMISSION & REVEAL
  // ==========================================

  let initialRecord01Answers = null;
  let revisedRecord01Answers = null;
  let record01FinalScore = null;
  let record01Stage = "initial";

  // Restore saved classifications when a researcher enters Day 2.
  function restoreRecord01Answers() {
    if (!day2ResearchRecord) return;

    const savedRecord = day2ResearchRecord.records["01"];
    if (!savedRecord) return;

    // Restore previously saved organism classifications.
    Object.keys(organismAnswers).forEach(id => {
      delete organismAnswers[id];
    });

    Object.assign(
      organismAnswers,
      structuredClone(savedRecord.answers || {})
    );

    // Restore green backgrounds on classified organisms.
    organismButtons.forEach(button => {
      const id = button.dataset.organism;

      button.classList.toggle(
        "classified",
        Boolean(organismAnswers[id])
      );
    });

    // Restore the progress counter.
    const completedCount = Object.keys(organismAnswers).length;

    record01Progress.textContent =
      `${completedCount} / 7 organisms classified`;

    // Restore the submission button state.
    record01Submit.disabled = completedCount !== 7;

    // Restore the saved assessment stage.
    record01Stage = savedRecord.stage || "initial";

    initialRecord01Answers = savedRecord.initialAnswers
      ? structuredClone(savedRecord.initialAnswers)
      : null;

    revisedRecord01Answers = savedRecord.revisedAnswers
      ? structuredClone(savedRecord.revisedAnswers)
      : null;

    record01FinalScore = savedRecord.finalScore ?? null;

    if (record01Stage === "complete" ||
        record01Stage === "revised") {
      restoreOrganismIdentities();
    }

    if (record01Stage === "complete") {
      record01Submit.disabled = true;
      record01Submit.textContent = "RECORD 01 COMPLETE";
      record01Return.hidden = false;

      roleInputs.forEach(input => input.disabled = true);
      trophicInputs.forEach(input => input.disabled = true);
      feedingClassification.disabled = true;
      saveClassification.disabled = true;

      document.getElementById("record01Signal").textContent =
        "RECORD 01 — ANALYSIS COMPLETE";

      record01Progress.textContent =
        "Your initial and revised analyses have been recorded.";

      classificationQuestions.hidden = true;
      record01PanelMessage.hidden = false;
      record01PanelMessage.textContent =
        "Record 01 is complete. You may revisit the restored food web and review your classifications, but your submitted answers can no longer be changed.";

      record01Card.classList.add("submitted");
      record01Card.dataset.status = "complete";
      record01Card.querySelector(".archive-file-icon").textContent = "✓";
      record01Card.querySelector(".archive-file-status").textContent =
        "✓ RECORD SUBMITTED";

    } else if (record01Stage === "revised") {
      record01Submit.textContent = "SUBMIT REVISED ANALYSIS";

    } else if (record01Stage === "restoring") {
      record01Submit.disabled = true;
      document.getElementById("record01QuibTransmission").hidden = false;

      document.getElementById("record01Signal").textContent =
        "RESTORING ORGANISM IDENTITIES...";
    }

  }

  const earthGlitchVideo =
    document.getElementById("earthGlitchVideo");

  const earthImages = {
    A: "earth-oak.png",
    B: "earth-grasses.png",
    C: "earth-mouse.png",
    D: "earth-grasshopper.png",
    E: "earth-snake.png",
    F: "earth-songbird.png",
    G: "earth-hawk.png"
  };

  // Replace the lettered nodes with restored organism cards.
  function restoreOrganismIdentities() {
    organismButtons.forEach(button => {
      const id = button.dataset.organism;
      const identity = record01AnswerKey[id].identity;

      const picture = document.createElement("img");
      picture.src = `assets/${earthImages[id]}`;
      picture.alt = identity;
      picture.className = "earth-organism-image";

      const label = document.createElement("span");
      label.className = "earth-organism-label";
      label.textContent = `${id}: ${identity}`;

      button.replaceChildren(picture, label);
      button.classList.remove("restoring", "recovering-image");
      button.classList.add("identity-restored");
    });

    // Recalculate arrows for the larger illustrated cards.
    requestAnimationFrame(drawFoodWeb);
  }

  
  record01Submit.addEventListener("click", () => {

    // Save the revised analysis after organism identities are restored.
    if (record01Stage === "revised") {
      revisedRecord01Answers = structuredClone(organismAnswers);
      record01FinalScore = scoreRecord01(revisedRecord01Answers);

      console.log("Revised analysis:", record01FinalScore);


      // Preserve both submissions in the researcher's record.
      if (day2ResearchRecord) {
        const record = day2ResearchRecord.records["01"];

        record.initialAnswers = structuredClone(
          initialRecord01Answers
        );
        record.initialScore = scoreRecord01(
          initialRecord01Answers
        );

        record.revisedAnswers = structuredClone(
          revisedRecord01Answers
        );
        record.finalScore = record01FinalScore;

        record.answers = structuredClone(
          revisedRecord01Answers
        );

        record.stage = "complete";
        record.submitted = true;

        saveDay2ResearchRecord();
      }


      record01Stage = "complete";
      record01Submit.disabled = true;
      record01Submit.textContent = "RECORD 01 COMPLETE";
record01Return.hidden = false;

      // Lock all classification inputs after final submission.
      roleInputs.forEach(input => {
        input.disabled = true;
      });

      trophicInputs.forEach(input => {
        input.disabled = true;
      });

      feedingClassification.disabled = true;
      saveClassification.disabled = true;


      document.getElementById("record01Signal").textContent =
        "RECORD 01 — ANALYSIS COMPLETE";

      record01Progress.textContent =
        "Your initial and revised analyses have been recorded.";

      classificationQuestions.hidden = true;
      record01PanelMessage.hidden = false;
      record01PanelMessage.textContent =
  "Record 01 is complete. You may revisit the restored food web and review your classifications, but your submitted answers can no longer be changed.";

      
      // Mark Record 01 as submitted in the archive.
      record01Card.classList.add("submitted");
      record01Card.setAttribute("data-status", "complete");

      // Replace the gold diamond with a green check.
      const record01Icon =
        record01Card.querySelector(".archive-file-icon");

      record01Icon.textContent = "✓";

      // Update the submission status.
      const record01Status =
        record01Card.querySelector(".archive-file-status");

      record01Status.textContent = "✓ RECORD SUBMITTED";
      
      // Count all completed Earth Research Archive files.
      const completedRecords = document.querySelectorAll(
        ".archive-file.submitted"
      ).length;

      document.getElementById(
        "archiveProgressCount"
      ).textContent = `${completedRecords} / 4`;

      document.getElementById(
        "archiveProgressFill"
      ).style.width = `${completedRecords * 25}%`;
    // Enable archive submission when all four records are complete.
    const submitArchive = document.getElementById(
      "submitArchive"
    );

    if (completedRecords === 4) {
      submitArchive.disabled = false;
      submitArchive.textContent =
        "SUBMIT TO ARCHIVIST QUIB FOR REVIEW →";
    }
// Return to the Earth Research Archive.
record01Screen.hidden = true;
earthArchive.hidden = false;

saveDay2Location("earthArchive");

window.scrollTo(0, 0);

      return;
    }

    if (record01Stage !== "initial") return;


    initialRecord01Answers =
      structuredClone(organismAnswers);

    const initialScore =
      scoreRecord01(initialRecord01Answers);

    console.log("Initial analysis:", initialScore);


    // Save the original analysis before restoration begins.
    if (day2ResearchRecord) {
      const record = day2ResearchRecord.records["01"];

      record.initialAnswers = structuredClone(
        initialRecord01Answers
      );
      record.initialScore = initialScore;
record.proficient = initialScore.passes;
      record.answers = structuredClone(
        initialRecord01Answers
      );
      record.stage = "restoring";
      record.submitted = false;

      saveDay2ResearchRecord();
    }


    record01Stage = "restoring";
    record01Submit.disabled = true;

    document.getElementById("record01Signal").textContent =
      "RESTORING ORGANISM IDENTITIES...";

    // Show Quib's restoration transmission above the workspace.
    classificationQuestions.hidden = true;
    record01PanelMessage.hidden = false;
    record01PanelMessage.textContent =
      "Initial classifications recorded. Awaiting organism restoration.";

    document.getElementById(
      "record01QuibTransmission"
    ).hidden = false;

document.getElementById(
  "record01QuibTransmission"
).scrollIntoView({
  behavior: "smooth",
  block: "start"
});

  });

document.getElementById("record01RestoreButton")
  .addEventListener("click", () => {

    if (record01Stage !== "restoring") return;

document.querySelector(
  "#record01Screen .organism-map"
).scrollIntoView({
  behavior: "instant",
  block: "center"
});


    // Display the video over the lettered food web.

    earthGlitchVideo.hidden = false;
    earthGlitchVideo.currentTime = 0;

    let restorationFinished = false;

    function finishRestoration() {
      if (restorationFinished) return;
      restorationFinished = true;

      // The video still hides the diagram during the swap.
      restoreOrganismIdentities();

      // Reveal the completed food web on the next frame.
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          earthGlitchVideo.pause();
          earthGlitchVideo.hidden = true;
document.getElementById(
  "record01QuibTransmission"
).hidden = true;

          document.getElementById("record01Signal").textContent =
            "IDENTITIES RESTORED";

          record01Progress.textContent =
            "Identity recovery complete. Review your classifications.";

          record01Submit.textContent =
            "SUBMIT REVISED ANALYSIS";

          record01Submit.disabled = false;
          record01Stage = "revised";

if (day2ResearchRecord) {
  day2ResearchRecord.records["01"].stage = "revised";
  saveDay2ResearchRecord();
}

          // Return the classification panel to its normal state.
          classificationQuestions.hidden = true;
          record01PanelMessage.hidden = false;
          record01PanelMessage.textContent =
            "The organism identities have been restored. Select an organism to review or revise your classification.";

        });
      });
    }

    // The normal transition ends when the video finishes.
    earthGlitchVideo.addEventListener(
      "ended",
      finishRestoration,
      { once: true }
    );

    // Recover gracefully if the video cannot load or play.
    earthGlitchVideo.addEventListener(
      "error",
      finishRestoration,
      { once: true }
    );

    const playback = earthGlitchVideo.play();

    if (playback && typeof playback.catch === "function") {
      playback.catch(finishRestoration);
    }
  });

  // ==========================================
  // FILE 04 — RESTORED FOOD WEB ARROWS
  // ==========================================

  const record04Diagram = document.getElementById(
    "record04FoodWeb"
  );

  const record04Arrows = document.getElementById(
    "record04Arrows"
  );

  const record04Connections = [
    [8, 7], // Grasses → Insects
    [8, 4], // Grasses → Mouse
    [8, 5], // Grasses → Rabbit
    [8, 6], // Grasses → Deer
    [7, 3], // Insects → Shrew
    [7, 4], // Insects → Mouse
    [3, 1], // Shrew → Snake
    [4, 1], // Mouse → Snake
    [5, 1], // Rabbit → Snake
    [5, 2], // Rabbit → Cougar
    [6, 2]  // Deer → Cougar
  ];

  function drawRecord04Arrows() {
    if (!record04Diagram || !record04Arrows) return;

    const diagramRect = record04Diagram.getBoundingClientRect();

    if (!diagramRect.width || !diagramRect.height) return;

    record04Arrows.setAttribute(
      "viewBox",
      `0 0 ${diagramRect.width} ${diagramRect.height}`
    );

    record04Arrows.replaceChildren();

    const namespace = "http://www.w3.org/2000/svg";

    function getOrganism(position) {
      const organism = record04Diagram.querySelector(
        `.record04-organism[data-position="${position}"]`
      );

      const rect = organism.getBoundingClientRect();

      return {
        x: rect.left - diagramRect.left + rect.width / 2,
        y: rect.top - diagramRect.top + rect.height / 2,
        halfWidth: rect.width / 2,
        halfHeight: rect.height / 2
      };
    }

    record04Connections.forEach(([food, consumer]) => {

      // Identify the organisms connected by this arrow.
      const foodName = record04Diagram.querySelector(
        `.record04-organism[data-position="${food}"] span`
      )?.textContent.trim();

      const consumerName = record04Diagram.querySelector(
        `.record04-organism[data-position="${consumer}"] span`
      )?.textContent.trim();

      // Highlight only consecutive organisms in the
      // student's selected food chain.
      const selectedConnection = record04SelectedChain.some(
        (name, index) =>
          name === foodName &&
          record04SelectedChain[index + 1] === consumerName
      );

      const arrowColor = selectedConnection
        ? "#238765"
        : "#247a96";

      const start = getOrganism(food);
      const end = getOrganism(consumer);

      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const distance = Math.hypot(dx, dy);

      if (!distance) return;

      const ux = dx / distance;
      const uy = dy / distance;

      function edgeDistance(node) {
        return Math.min(
          Math.abs(ux) > 0.0001
            ? node.halfWidth / Math.abs(ux)
            : Infinity,
          Math.abs(uy) > 0.0001
            ? node.halfHeight / Math.abs(uy)
            : Infinity
        );
      }

      const startOffset = edgeDistance(start) + 5;
      const endOffset = edgeDistance(end) + 9;

      const x1 = start.x + ux * startOffset;
      const y1 = start.y + uy * startOffset;

      const x2 = end.x - ux * endOffset;
      const y2 = end.y - uy * endOffset;

      const line = document.createElementNS(namespace, "line");

      line.setAttribute("x1", x1);
      line.setAttribute("y1", y1);
      line.setAttribute("x2", x2);
      line.setAttribute("y2", y2);
      line.setAttribute("stroke", arrowColor);
      line.setAttribute("stroke-width", selectedConnection ? "4" : "2.5");
      line.setAttribute("stroke-linecap", "round");

      record04Arrows.appendChild(line);

      // Arrowhead points toward the consumer.
      const arrowLength = 12;
      const arrowHalfWidth = 5;

      const baseX = x2 - ux * arrowLength;
      const baseY = y2 - uy * arrowLength;

      const perpendicularX = -uy;
      const perpendicularY = ux;

      const arrowhead = document.createElementNS(
        namespace,
        "polygon"
      );

      arrowhead.setAttribute(
        "points",
        [
          `${x2},${y2}`,
          `${baseX + perpendicularX * arrowHalfWidth},${baseY + perpendicularY * arrowHalfWidth}`,
          `${baseX - perpendicularX * arrowHalfWidth},${baseY - perpendicularY * arrowHalfWidth}`
        ].join(" ")
      );

      arrowhead.setAttribute("fill", arrowColor);

      record04Arrows.appendChild(arrowhead);
    });
  }

  // ==========================================
  // FILE 04 — FOOD CHAIN SELECTION
  // ==========================================

  const record04ChainDisplay = document.getElementById(
    "record04ChainDisplay"
  );

  const record04ClearChain = document.getElementById(
    "record04ClearChain"
  );

  let record04SelectedChain = [];
  function saveRecord04ChainDraft() {
    if (!day2ResearchRecord) return;

    const record = day2ResearchRecord.records["04"];

    if (record.submitted || record.activity1Complete) return;

    record.draftChain = [...record04SelectedChain];

    saveDay2ResearchRecord();
  }
  function renderRecord04Chain() {
    if (!record04ChainDisplay) return;

    record04ChainDisplay.replaceChildren();

    // Refresh arrow colors to match the selected food chain.
    drawRecord04Arrows();

    // Highlight organisms included in the current food chain.
    record04Diagram.querySelectorAll(
      ".record04-organism"
    ).forEach((card) => {
      const name = card.querySelector("span")?.textContent.trim();

      card.classList.toggle(
        "chain-selected",
        record04SelectedChain.includes(name)
      );
    });

    if (record04SelectedChain.length === 0) {
      const placeholder = document.createElement("span");
      placeholder.className = "record04-chain-placeholder";
      placeholder.textContent = "Select a producer to begin.";
      record04ChainDisplay.appendChild(placeholder);
      return;
    }

    record04SelectedChain.forEach((name, index) => {
      if (index > 0) {
        const arrow = document.createElement("span");
        arrow.textContent = "→";
        arrow.setAttribute("aria-label", "energy flows to");
        record04ChainDisplay.appendChild(arrow);
      }

      
      // Find the corresponding illustrated organism card.
      const sourceCard = Array.from(
        record04Diagram.querySelectorAll(".record04-organism")
      ).find((card) =>
        card.querySelector("span")?.textContent.trim() === name
      );

      // Create a miniature illustrated copy.
      const organism = document.createElement("div");
      organism.className = "record04-chain-mini-card";

      if (sourceCard) {
        const illustration = sourceCard.querySelector("img");

        if (illustration) {
          const image = illustration.cloneNode(true);
          organism.appendChild(image);
        }
      }

      const label = document.createElement("span");
      label.textContent = name;
      organism.appendChild(label);

      record04ChainDisplay.appendChild(organism);

    });
  }

  if (record04Diagram) {
    record04Diagram.querySelectorAll(
      ".record04-organism"
    ).forEach(button => {
      button.addEventListener("click", () => {
        const name = button.querySelector("span")?.textContent.trim();

        if (!name) return;

        record04SelectedChain.push(name);
        renderRecord04Chain();
                 saveRecord04ChainDraft();
      });
    });
  }

  if (record04ClearChain) {
    record04ClearChain.addEventListener("click", () => {
      record04SelectedChain = [];
      renderRecord04Chain();
      saveRecord04ChainDraft();
    });
  }


  // ==========================================
  // FILE 04 — FOOD CHAIN ASSESSMENT
  // ==========================================

  const record04SubmitChain = document.getElementById(
    "record04SubmitChain"
  );

  const record04ChainFeedback = document.getElementById(
    "record04ChainFeedback"
  );

const record04Continue = document.getElementById(
  "record04Continue"
);

  // Store submitted chains for later assessment.
  let record04SubmittedChains = [];
function isRecord04ChainCorrect(chain) {
  if (!Array.isArray(chain) || chain.length < 3) {
    return false;
  }

  // Translate organism names into food-web positions.
  const positions = chain.map(name => {
    const card = Array.from(
      record04Diagram.querySelectorAll(".record04-organism")
    ).find(card =>
      card.querySelector("span")?.textContent.trim() === name
    );

    return card ? Number(card.dataset.position) : null;
  });

  // Every organism must be recognized.
  if (positions.some(position => position === null)) {
    return false;
  }

  // A valid food chain begins with grasses.
  if (positions[0] !== 8) {
    return false;
  }

  // Organisms cannot repeat within a chain.
  if (new Set(positions).size !== positions.length) {
    return false;
  }

  // Check each food-to-consumer relationship.
  return positions.slice(0, -1).every((food, index) =>
    record04Connections.some(([source, consumer]) =>
      source === food &&
      consumer === positions[index + 1]
    )
  );
}
  if (record04SubmitChain) {
    record04SubmitChain.addEventListener("click", () => {
      if (!record04ChainFeedback) return;

      const chain = [...record04SelectedChain];

      // Check only that a response has been provided.
      // Do not evaluate scientific correctness here.
      if (chain.length < 3) {
        record04ChainFeedback.textContent =
          "Select at least three organisms before submitting.";
        return;
      }

      // Require two distinct submissions without
      // revealing whether either chain is correct.
      const alreadySubmitted = record04SubmittedChains.some(
        previous => JSON.stringify(previous) === JSON.stringify(chain)
      );

      if (alreadySubmitted) {
        record04ChainFeedback.textContent =
          "You have already submitted this sequence. Construct a different food chain.";
        return;
      }

      
      // Record the response exactly as submitted.
      record04SubmittedChains.push(chain);

      // Save the response to this researcher's record.
      if (day2ResearchRecord) {
        const record = day2ResearchRecord.records["04"];

        record.chains = structuredClone(
          record04SubmittedChains
        );
                 record.draftChain = [];
// Score each submitted food chain.
// Award one point for each scientifically valid chain.
record.chainScore = record04SubmittedChains.filter(
  chain => isRecord04ChainCorrect(chain)
).length;

        record.activity1Complete =
          record04SubmittedChains.length === 2;

        // File 04 is not complete until all activities
        // have been submitted.
        record.submitted = false;

        saveDay2ResearchRecord();
      }

      // Clear the selection for the next task.
      record04SelectedChain = [];
      renderRecord04Chain();


      if (record04SubmittedChains.length === 1) {
        record04ChainFeedback.textContent =
          "Food chain 1 recorded. Construct a second, different food chain.";
      } else {
        record04ChainFeedback.textContent =
          "Both food chains recorded. Continue to the next activity.";

document.getElementById("record04ChainBuilder")
  .classList.add("chains-complete");

        record04SubmitChain.disabled = true;
        record04SubmitChain.textContent =
          "Both Chains Submitted";
record04Continue.hidden = false;
                 // Lock organism selection after both submissions.
        record04Diagram.querySelectorAll(
          ".record04-organism"
        ).forEach(button => {
          button.disabled = true;
        });

        record04ClearChain.disabled = true;
      }
    });
  }

  // ==========================================
  // FILE 04 — RESTORE SAVED FOOD CHAINS
  // ==========================================

  function restoreRecord04Progress() {
    if (!day2ResearchRecord) return;

    const saved = day2ResearchRecord.records["04"];

    record04SubmittedChains = Array.isArray(saved?.chains)
      ? structuredClone(saved.chains).slice(0, 2)
      : [];

    // Restore the unfinished food chain selection.
    record04SelectedChain =
      record04SubmittedChains.length < 2 &&
      Array.isArray(saved?.draftChain)
        ? [...saved.draftChain]
        : [];

    renderRecord04Chain();

    const count = record04SubmittedChains.length;
record04Continue.hidden = count < 2;

    // Show the simplified completion screen
    // whenever both food chains have been submitted.
    document.getElementById("record04ChainBuilder")
      .classList.toggle("chains-complete", count >= 2);

    record04SubmitChain.disabled = count >= 2;

    record04SubmitChain.textContent = count >= 2
      ? "Both Chains Submitted"
      : "Submit Food Chain";

    // Lock organism selection after both submissions.
    record04Diagram.querySelectorAll(
      ".record04-organism"
    ).forEach(button => {
      button.disabled = count >= 2;
    });

    record04ClearChain.disabled = count >= 2;

    if (count === 0) {
      record04ChainFeedback.textContent = "";
    } else if (count === 1) {
      record04ChainFeedback.textContent =
        "Food chain 1 recorded. Construct a second, different food chain.";
    } else {
      record04ChainFeedback.textContent =
        "Both food chains recorded. Continue to the next activity.";
    }
  
    // Restore File 04's completed archive status.
    const file04Card = document.querySelector(
      '.archive-file[data-record="4"]'
    );

    const completed = saved?.submitted === true;

    file04Card.classList.toggle("submitted", completed);
    file04Card.dataset.status = completed
      ? "complete"
      : "pending";

    file04Card.querySelector(
      ".archive-file-icon"
    ).textContent = completed ? "✓" : "◇";

    file04Card.querySelector(
      ".archive-file-status"
    ).textContent = completed
      ? "✓ RECORD SUBMITTED"
      : "◦ VERIFICATION PENDING";

    // Restore submitted predictions or unfinished draft.
    const predictionsComplete =
      saved?.activity2Complete === true;

    const savedPredictions = predictionsComplete
      ? (saved?.predictions || [])
      : (saved?.draftPredictions || []);

    document.querySelectorAll(
      "#record04Activity2 .record04-prediction-row"
    ).forEach((row) => {
      const report = row.closest(
        ".record04-disturbance-report"
      ).dataset.report;

      const organism = row.dataset.organism;

      const previous = savedPredictions.find(
        response =>
          response.report === report &&
          response.organism === organism
      );

      const prediction = row.querySelector(
        ".record04-prediction"
      );

      const likelihood = row.querySelector(
        ".record04-likelihood"
      );

      prediction.value = previous?.prediction || "";
      likelihood.value = previous?.likelihood || "";

      prediction.disabled = predictionsComplete;
      likelihood.disabled = predictionsComplete;
    });

    const predictionSubmit = document.getElementById(
      "record04SubmitPredictions"
    );

    predictionSubmit.disabled = predictionsComplete;
    predictionSubmit.textContent = predictionsComplete
      ? "PREDICTIONS SUBMITTED ✓"
      : "SUBMIT POPULATION PREDICTIONS";
  }


// FILE 04 — Begin Population Analysis
const record04QuibIntroduction = document.getElementById(
  "record04QuibIntroduction"
);

const record04Activity1 = document.getElementById(
  "record04Activity1"
);

const record04Activity2 = document.getElementById(
  "record04Activity2"
);

if (record04Continue && record04Activity2) {
  record04Continue.addEventListener("click", () => {

    // Only advance after both food chains are submitted.
    if (record04SubmittedChains.length !== 2) return;

    // Create a noninteractive reference copy of the food web.
    const referencePanel = document.getElementById(
      "record04ReferenceWeb"
    );

    const originalWeb = document.getElementById(
      "record04FoodWeb"
    );

    if (referencePanel && originalWeb) {
      // Make sure the original arrows are up to date.
      drawRecord04Arrows();

      const referenceCopy = originalWeb.cloneNode(true);

      // Avoid duplicate IDs in the document.
      referenceCopy.removeAttribute("id");

      const copiedArrows = referenceCopy.querySelector(
        "#record04Arrows"
      );

      if (copiedArrows) {
        copiedArrows.removeAttribute("id");
      }

      // Keep the diagram visible but not interactive.
      referenceCopy.querySelectorAll("button").forEach(
        (button) => {
          button.disabled = true;
          button.tabIndex = -1;
        }
      );

      referencePanel.replaceChildren(referenceCopy);
    }

    // Hide Activity 1 and reveal Activity 2.
    record04Activity1.hidden = true;
    record04Activity2.hidden = false;
    if (day2ResearchRecord) {
      day2ResearchRecord.records["04"].stage = "activity2";
      saveDay2ResearchRecord();
    }
    window.scrollTo(0, 0);
  });
}


const record04BeginAssessment = document.getElementById(
  "record04BeginAssessment"
);
console.log("File 04 button check:", {
  introduction: !!record04QuibIntroduction,
  activity: !!record04Activity1,
  button: !!record04BeginAssessment
});
if (record04QuibIntroduction && record04Activity1 && record04BeginAssessment) {

  // Show Quib's introduction before Activity 1.
  record04Activity1.hidden = true;

  record04BeginAssessment.addEventListener("click", () => {

    // Hide Quib's message and reveal the investigation.
    record04QuibIntroduction.hidden = true;
    record04Activity1.hidden = false;
    if (day2ResearchRecord) {
      day2ResearchRecord.records["04"].stage = "activity1";
      saveDay2ResearchRecord();
    }
    // Draw the food-web arrows after the diagram becomes visible.
    requestAnimationFrame(drawRecord04Arrows);

    window.scrollTo(0, 0);
  });
}

  // Draw arrows when File 04 is opened.
  const record04Card = document.querySelector(
    '.archive-file[data-record="4"]'
  );

  const record04Screen = document.getElementById(
    "record04Screen"
  );
// ==========================================
// RECORD 04 — RETURN TO EARTH RESEARCH ARCHIVE
// ==========================================

const record04Return = document.getElementById(
  "record04Return"
);

record04Return.addEventListener("click", () => {

  record04Screen.hidden = true;
  earthArchive.hidden = false;

  saveDay2Location("earthArchive");

  window.scrollTo(0, 0);

});
  if (record04Card && record04Screen) {
    record04Card.addEventListener("click", () => {
      earthArchive.hidden = true;
      record04Screen.hidden = false;
       saveDay2Location("record04Screen");
      const saved = day2ResearchRecord?.records["04"];

      if (
        saved?.stage === "activity2" ||
        saved?.submitted === true
      ) {

        record04QuibIntroduction.hidden = true;
        record04Activity1.hidden = false;
        record04Activity2.hidden = true;

        record04Continue.click();

      } else if (
        saved?.stage === "activity1" ||
        saved?.chains?.length > 0
      ) {

        record04QuibIntroduction.hidden = true;
        record04Activity1.hidden = false;
        record04Activity2.hidden = true;

      } else {

        record04QuibIntroduction.hidden = false;
        record04Activity1.hidden = true;
        record04Activity2.hidden = true;

      }
      requestAnimationFrame(drawRecord04Arrows);
      window.scrollTo(0, 0);
    });
  }

  // Redraw arrows if the diagram changes size.
  if (record04Diagram && "ResizeObserver" in window) {
    const record04Observer = new ResizeObserver(
      drawRecord04Arrows
    );

    record04Observer.observe(record04Diagram);
  }

  // ==========================================
  // FILE 04 — ACTIVITY 2: SCORING
  // ==========================================

  function scoreRecord04Predictions(responses) {

    const answerKey = {
      snake: {
        mouse: {
          directions: ["increase"],
        },
        shrew: {
          directions: ["increase"],
        },
        grasses: {
          directions: ["stable", "uncertain"],
        }
      },

      deer: {
        cougar: {
          directions: ["stable", "decrease", "uncertain"],
        },
        rabbit: {
          directions: ["decrease"],
        },
        grasses: {
          directions: ["increase"],
        }
      }
    };

    let score = 0;

    responses.forEach((response) => {
      const accepted =
        answerKey[response.report]?.[response.organism];

      if (!accepted) return;

      const directionCorrect =
        accepted.directions.includes(response.prediction);

      
if (directionCorrect) {
  score++;
}

    });

    return score;
  }

  // ==========================================
  // FILE 04 — ACTIVITY 2: SUBMISSION VALIDATION
  // ==========================================

  const record04SubmitPredictions = document.getElementById(
    "record04SubmitPredictions"
  );

  const record04PredictionFeedback = document.getElementById(
    "record04PredictionFeedback"
  );
  // FILE 04 — SAVE UNFINISHED POPULATION PREDICTIONS

  function saveRecord04PredictionDraft() {
    if (!day2ResearchRecord) return;

    const record = day2ResearchRecord.records["04"];

    if (record.submitted || record.activity2Complete) return;

    const responses = [];

    document.querySelectorAll(
      "#record04Activity2 .record04-prediction-row"
    ).forEach((row) => {

      const report = row.closest(
        ".record04-disturbance-report"
      ).dataset.report;

      const organism = row.dataset.organism;

      const prediction = row.querySelector(
        ".record04-prediction"
      ).value;

      const likelihood = row.querySelector(
        ".record04-likelihood"
      ).value;

      responses.push({
        report,
        organism,
        prediction,
        likelihood
      });
    });

    record.draftPredictions = responses;

    saveDay2ResearchRecord();
  }

  document.querySelectorAll(
    "#record04Activity2 .record04-prediction-row select"
  ).forEach((select) => {
    select.addEventListener(
      "change",
      saveRecord04PredictionDraft
    );
  });
  if (record04SubmitPredictions) {
    record04SubmitPredictions.addEventListener("click", () => {

      const predictionRows = document.querySelectorAll(
        "#record04Activity2 .record04-prediction-row"
      );

      let completed = 0;

      predictionRows.forEach((row) => {
        const prediction = row.querySelector(
          ".record04-prediction"
        );

        const likelihood = row.querySelector(
          ".record04-likelihood"
        );

        if (prediction?.value && likelihood?.value) {
          completed++;
        }
      });

      if (completed !== 6) {
        record04PredictionFeedback.textContent =
          `You have completed ${completed} of 6 predictions. ` +
          "Please complete both selections for every organism.";
        return;
      }

      record04PredictionFeedback.textContent =
        "All six population predictions are complete and ready for submission.";

      // Collect the six completed predictions.
      const responses = [];

      predictionRows.forEach((row) => {
        const report = row.closest(
          ".record04-disturbance-report"
        ).dataset.report;

        const organism = row.dataset.organism;

        const prediction = row.querySelector(
          ".record04-prediction"
        ).value;

        const likelihood = row.querySelector(
          ".record04-likelihood"
        ).value;

        responses.push({
          report,
          organism,
          prediction,
          likelihood
        });
      });

      // Calculate the assessment score.
      const score = scoreRecord04Predictions(responses);


      // Save the student's original answers and score.
      if (!day2ResearchRecord) {
        record04PredictionFeedback.textContent =
          "Research record unavailable. Please try again.";
        return;
      }

      const record = day2ResearchRecord.records["04"];

      record.predictions = structuredClone(responses);
      record.predictionScore = score;
// Combine food-chain and population-prediction scores.
record.totalScore =
  record.chainScore + record.predictionScore;

// Proficiency requires at least 7 of 8 points.
record.proficient = record.totalScore >= 7;
      record.activity2Complete = true;
      record.submitted = true;

      saveDay2ResearchRecord();

      // Lock the submitted answers.
      predictionRows.forEach((row) => {
        row.querySelectorAll("select").forEach((select) => {
          select.disabled = true;
        });
      });

      record04SubmitPredictions.disabled = true;
      record04SubmitPredictions.textContent =
        "PREDICTIONS SUBMITTED ✓";

      // Update File 04 on the archive home page.
      const file04Card = document.querySelector(
        '.archive-file[data-record="4"]'
      );

      file04Card.classList.add("submitted");
      file04Card.dataset.status = "complete";

      file04Card.querySelector(
        ".archive-file-icon"
      ).textContent = "✓";

      file04Card.querySelector(
        ".archive-file-status"
      ).textContent = "✓ RECORD SUBMITTED";

      // Update overall archive progress.
      const completedRecords = document.querySelectorAll(
        ".archive-file.submitted"
      ).length;

      document.getElementById(
        "archiveProgressCount"
      ).textContent = `${completedRecords} / 4`;

      document.getElementById(
        "archiveProgressFill"
      ).style.width = `${completedRecords * 25}%`;

      // Enable the next stage when all four files are complete.
      const submitArchive = document.getElementById(
        "submitArchive"
      );

      if (completedRecords === 4) {
        submitArchive.disabled = false;
        submitArchive.textContent =
          "SUBMIT TO ARCHIVIST QUIB FOR REVIEW →";
      }

// Return to the Earth Research Archive.
document.getElementById("record04Screen").hidden = true;
document.getElementById("earthArchive").hidden = false;

saveDay2Location("earthArchive");

window.scrollTo(0, 0);


    });
  }

});
