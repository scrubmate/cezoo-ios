let gameTimer = null;
let waterWaveTick = 0;
const CEZOO_MAX_GAME_ATTEMPTS = 3;

const CEZOO_ATTEMPT_RESET_TIME =
  5 * 60 * 60 * 1000; // 5 hours

function getCezooGameAttempts(){

  const now = Date.now();

  const lastReset = Number(
    localStorage.getItem("cezooGameLastReset") || 0
  );

  /*
    First time opening the game,
    or 5 hours completed
  */
  if(
    !lastReset ||
    now - lastReset >= CEZOO_ATTEMPT_RESET_TIME
  ){

    localStorage.setItem(
      "cezooGameAttempts",
      "0"
    );

    localStorage.setItem(
      "cezooGameLastReset",
      String(now)
    );

    return 0;
  }

  return Number(
    localStorage.getItem("cezooGameAttempts") || 0
  );
}
function getCezooAttemptsLeft(){

  const left = Math.max(
    0,
    CEZOO_MAX_GAME_ATTEMPTS - getCezooGameAttempts()
  );

  console.log(
    "Cezoo attempts left:",
    left
  );

  return left;
}

function useCezooGameAttempt(){

  const used = getCezooGameAttempts();

  console.log(
    "Cezoo attempts used before:",
    used
  );

  if(used >= CEZOO_MAX_GAME_ATTEMPTS){

    console.log(
      "No Cezoo attempts remaining"
    );

    return false;
  }

  localStorage.setItem(
    "cezooGameAttempts",
    String(used + 1)
  );

  console.log(
    "Cezoo attempt used. Attempts left:",
    CEZOO_MAX_GAME_ATTEMPTS - (used + 1)
  );

  updateCezooAttemptUI();

  return true;
}
function updateCezooAttemptUI(){

  const attemptsLeft = getCezooAttemptsLeft();

  let attemptText =
    document.getElementById("cezooAttemptText");

  if(!attemptText){

    attemptText = document.createElement("div");
    attemptText.id = "cezooAttemptText";

    attemptText.style.cssText = `
      width:100%;
      margin-top:10px;
      text-align:center;
      font-size:12px;
      font-weight:700;
      color:#666;
    `;

    const playButton =
      document.querySelector(".playNowBtn");

    if(playButton){
      playButton.insertAdjacentElement(
        "afterend",
        attemptText
      );
    }
  }

  attemptText.innerText =
    `Attempts left: ${attemptsLeft}`;

  // NEVER HIDE PLAY BUTTON
  const playButton =
    document.querySelector(".playNowBtn");

  if(playButton){
    playButton.style.display = "";
  }
}
function resetGameStart(){
  clearTimeout(gameTimer);

  const splash = document.getElementById("splashScreen");
  const main = document.getElementById("mainScreen");

  splash.style.display = "block";
  main.style.display = "none";

  /* restart animations */
  splash.style.animation = "none";
  main.style.animation = "none";

  void splash.offsetWidth;

  splash.style.animation = "";
  main.style.animation = "";
}

function openGamePopup(){

  removeCezooIceBlast();

  gameIntroRunId++;
  gameIntroStarting = false;

  clearGameIntroTimers();

  clearTimeout(gameTimer);
  gameTimer = null;

 
  updateCezooAttemptUI();
  document.getElementById("gamePopup").classList.add("show");
  document.body.style.overflow = "hidden";

  document.querySelector(".floatBarWrap")?.style.setProperty("display","none");

  stopGameVideo(); // first no video

  clearInterval(timerInterval);
  running = false;

  const coupon = document.getElementById("couponResultScreen");
  coupon.style.display = "none";
  coupon.classList.remove("playArc");

  document.getElementById("gameIntroScreen").style.display = "none";
  hideIntroSteps();

  resetGameStart();

  gameTimer = setTimeout(() => {
    document.getElementById("splashScreen").style.display = "none";
    document.getElementById("mainScreen").style.display = "block";

    playGameVideo(); // play only after main screen opens
  }, 3000);
}
function closeGamePopup(){

  removeCezooIceBlast();
  
    gameIntroRunId++;
  gameIntroStarting = false;

  clearTimeout(gameTimer);
  gameTimer = null;

  clearGameIntroTimers();
 stopGameVideo(true);
stopMic();
  document.getElementById("gamePopup").classList.remove("show");
  document.body.style.overflow = "";

  const coupon = document.getElementById("couponResultScreen");
  coupon.style.display = "none";
  coupon.classList.remove("playArc");

  document.querySelector(".floatBarWrap")?.style.removeProperty("display");

  clearTimeout(gameTimer);
  clearTimeout(introTimer1);
  clearTimeout(introTimer2);
  clearTimeout(introTimer3);
  clearInterval(timerInterval);

  running = false;

  resetCezooGameEnergyUI();

  document.getElementById("gameIntroScreen").style.display = "none";
  hideIntroSteps();

  resetGameStart();

  updateCartFloat();
}

/* Swipe both sides close */
let gameSwipeStartX = 0;
let gameSwipeStartY = 0;
let gameSwipeEdge = "";

const gamePopup = document.getElementById("gamePopup");

gamePopup.addEventListener("touchstart", function(e){
  const touch = e.touches[0];

  gameSwipeStartX = touch.clientX;
  gameSwipeStartY = touch.clientY;

  const w = window.innerWidth;

  if(gameSwipeStartX <= 28){
    gameSwipeEdge = "left";
  }else if(gameSwipeStartX >= w - 28){
    gameSwipeEdge = "right";
  }else{
    gameSwipeEdge = "";
  }
});

gamePopup.addEventListener("touchend", function(e){
  if(!gameSwipeEdge) return;

  const touch = e.changedTouches[0];

  const diffX = touch.clientX - gameSwipeStartX;
  const diffY = Math.abs(touch.clientY - gameSwipeStartY);

  gameSwipeEdge = "";

  if(diffY > 60) return;

  if(diffX > 90 || diffX < -90){
    closeGamePopup();
  }
});


let introTimer1 = null;
let introTimer2 = null;
let introTimer3 = null;
let introCountTimer = null;

let gameIntroStarting = false;
let gameIntroRunId = 0;
function clearGameIntroTimers(){

  clearTimeout(introTimer1);
  clearTimeout(introTimer2);
  clearTimeout(introTimer3);
  clearTimeout(introCountTimer);

  introTimer1 = null;
  introTimer2 = null;
  introTimer3 = null;
  introCountTimer = null;
}
function hideIntroSteps(){
  document.querySelectorAll(".introStep")
    .forEach(step => step.classList.remove("active"));
}
async function startGameIntro(){
stopGameVideo();
  /* Prevent double taps */
  if(gameIntroStarting || running){
    return;
  }

  gameIntroStarting = true;

  const currentRunId = ++gameIntroRunId;

  /*
    Important:
    Stop the old 3-second popup timer.
    Otherwise it can reopen Play Now during countdown.
  */
  clearTimeout(gameTimer);
  gameTimer = null;

  clearGameIntroTimers();
  stopGameVideo();

  const mainScreen =
    document.getElementById("mainScreen");

  const introScreen =
    document.getElementById("gameIntroScreen");

  /*
    Change screen immediately so the tap
    does not feel delayed.
  */
  mainScreen.style.display = "none";
  introScreen.style.display = "block";

  hideIntroSteps();

  document
    .getElementById("clockStep")
    ?.classList.add("active");

  try{

    if(!micStream){

      micStream =
        await navigator.mediaDevices.getUserMedia({
          audio:{
  echoCancellation:true,
  noiseSuppression:true,
  autoGainControl:false,
  channelCount:1
}
        });

      /*
        User may have closed/restarted while
        microphone permission was opening.
      */
      if(currentRunId !== gameIntroRunId){

        micStream
          .getTracks()
          .forEach(track => track.stop());

        micStream = null;
        gameIntroStarting = false;

        return;
      }

      audioContext = new AudioContext();

      analyser =
        audioContext.createAnalyser();

      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = .88;
      const mic =
        audioContext.createMediaStreamSource(
          micStream
        );

      mic.connect(analyser);

      dataArray =
        new Uint8Array(
          analyser.frequencyBinCount
        );
    }

    if(
      audioContext &&
      audioContext.state === "suspended"
    ){
      await audioContext.resume();
    }

  }catch(error){

    console.error(
      "Microphone permission error:",
      error
    );

    gameIntroStarting = false;

    hideIntroSteps();

    introScreen.style.display = "none";
    mainScreen.style.display = "block";

    updateCezooAttemptUI();

    return;
  }

  if(currentRunId !== gameIntroRunId){
    gameIntroStarting = false;
    return;
  }

  introTimer1 = setTimeout(() => {

    if(currentRunId !== gameIntroRunId){
      return;
    }

    hideIntroSteps();

    document
      .getElementById("timeStep")
      ?.classList.add("active");

  }, 1800);


  introTimer2 = setTimeout(() => {

    if(currentRunId !== gameIntroRunId){
      return;
    }

    hideIntroSteps();

    document
      .getElementById("countStep")
      ?.classList.add("active");

    const countEl =
      document.getElementById("countNumber");

    let count = 3;

    function showCount(){

      if(currentRunId !== gameIntroRunId){
        return;
      }

      countEl.className = "countNumber";

      if(count === 3){

        countEl.classList.add("leftAnim");
        countEl.innerText = "3";

      }else if(count === 2){

        countEl.classList.add("rightAnim");
        countEl.innerText = "2";

      }else if(count === 1){

        countEl.classList.add("zoomAnim");
        countEl.innerText = "1";

      }else{

        countEl.classList.add("goAnim");
        countEl.innerText = "GO!";
      }

      count--;

      if(count >= -1){

        introCountTimer =
          setTimeout(showCount, 700);

        return;
      }

      introCountTimer = setTimeout(() => {

        if(currentRunId !== gameIntroRunId){
          return;
        }

        hideIntroSteps();

        document
          .getElementById("welcomeStep")
          ?.classList.add("active");

        const couponEligible = useCezooGameAttempt();



window.cezooCouponEligible = couponEligible;

        resetGame();

        running = true;
        gameIntroStarting = false;

        detectVoice();
        startTimer();

      }, 500);
    }

    showCount();

  }, 3600);
}

let audioContext, analyser, dataArray, micStream;
let currentScore = 0;
let targetScore = 0;
let maxScore = 0;
let timeLeft = 15;
let displayScore = 0;
let running = false;
let timerInterval;
let difficulty = "easy"; // easy / medium / hard

const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const waterLayer = document.getElementById("waterLayer");
const skyOverlay = document.querySelector(".skyOverlay");

/* =====================================================
   CEZOO SHOUT GAME — LOW / MEDIUM / HIGH / MAX DESIGN
===================================================== */

function ensureCezooVoiceAura(){

  if(!skyOverlay){
    return null;
  }

  let aura =
    skyOverlay.querySelector(
      ".cezooVoiceAura"
    );

  if(!aura){

    aura =
      document.createElement("div");

    aura.className =
      "cezooVoiceAura";

    aura.setAttribute(
      "aria-hidden",
      "true"
    );

    skyOverlay.appendChild(aura);
  }

  return aura;
}


function ensureCezooShoutPrompt(){

  const popup =
    document.getElementById("gamePopup");

  if(!popup){
    return null;
  }

  let prompt =
    popup.querySelector(
      ".cezooShoutPrompt"
    );

  if(!prompt){

    prompt =
      document.createElement("div");

    prompt.className =
      "cezooShoutPrompt";

    prompt.innerText =
      "SHOUT LOUDER";

    prompt.setAttribute(
      "aria-hidden",
      "true"
    );

    popup.appendChild(prompt);
  }

  return prompt;
}


function updateCezooShoutPrompt(
  isHolding,
  strength
){

  const popup =
    document.getElementById("gamePopup");

  const prompt =
    ensureCezooShoutPrompt();

  if(!popup || !prompt){
    return;
  }

  const safeStrength =
    Math.max(
      0,
      Math.min(
        100,
        Number(strength) || 0
      )
    );

  popup.classList.toggle(
    "shoutHolding",
    Boolean(isHolding)
  );

  prompt.classList.toggle(
    "show",
    Boolean(isHolding)
  );

  prompt.classList.toggle(
    "medium",
    Boolean(isHolding) &&
    safeStrength >= 35 &&
    safeStrength < 68
  );

  prompt.classList.toggle(
    "high",
    Boolean(isHolding) &&
    safeStrength >= 68 &&
    safeStrength < 90
  );

  prompt.classList.toggle(
    "max",
    Boolean(isHolding) &&
    safeStrength >= 90
  );

  if(!isHolding){
    prompt.innerText = "SHOUT LOUDER";
  }else if(safeStrength >= 90){
    prompt.innerText = "MAX POWER";
  }else if(safeStrength >= 68){
    prompt.innerText = "KEEP GOING";
  }else if(safeStrength >= 35){
    prompt.innerText = "LOUDER";
  }else{
    prompt.innerText = "SHOUT LOUDER";
  }
}


function updateCezooGameEnergyUI(score){

  const popup =
    document.getElementById("gamePopup");

  if(!popup){
    return;
  }

  const safeScore =
    Math.max(
      0,
      Math.min(
        100,
        Number(score) || 0
      )
    );

  popup.style.setProperty(
    "--game-energy",
    String(safeScore)
  );

  popup.style.setProperty(
    "--game-glow",
    String(
      (
        .08 +
        safeScore * .0042
      ).toFixed(3)
    )
  );

  popup.style.setProperty(
    "--game-scale",
    String(
      (
        .88 +
        safeScore * .0026
      ).toFixed(3)
    )
  );

  popup.classList.remove(
    "gameEnergyLow",
    "gameEnergyMedium",
    "gameEnergyHigh",
    "gameEnergyMax"
  );

  if(safeScore >= 90){

    popup.classList.add(
      "gameEnergyMax"
    );

  }else if(safeScore >= 68){

    popup.classList.add(
      "gameEnergyHigh"
    );

  }else if(safeScore >= 35){

    popup.classList.add(
      "gameEnergyMedium"
    );

  }else{

    popup.classList.add(
      "gameEnergyLow"
    );

  }

  ensureCezooVoiceAura();
}


function resetCezooGameEnergyUI(){

  const popup =
    document.getElementById("gamePopup");

  if(!popup){
    return;
  }

  popup.style.setProperty(
    "--game-energy",
    "0"
  );

  popup.style.setProperty(
    "--game-glow",
    ".08"
  );

  popup.style.setProperty(
    "--game-scale",
    ".88"
  );

  popup.classList.remove(
    "gameEnergyMedium",
    "gameEnergyHigh",
    "gameEnergyMax",
    "shoutHolding"
  );

  popup.classList.add(
    "gameEnergyLow"
  );

  ensureCezooVoiceAura();
  updateCezooShoutPrompt(false, 0);
}


async function startGame(){
    try{
        if(!micStream){
          micStream = await navigator.mediaDevices.getUserMedia({
  audio:{
    echoCancellation:false,
    noiseSuppression:false,
    autoGainControl:false
  }
});
            audioContext = new AudioContext();
            analyser = audioContext.createAnalyser();
            analyser.fftSize = 512;
            analyser.smoothingTimeConstant = .92;

            const mic = audioContext.createMediaStreamSource(micStream);
            mic.connect(analyser);

            dataArray = new Uint8Array(analyser.frequencyBinCount);
        }

        
        resetGame();
        running = true;
        detectVoice();
        startTimer();

    }catch(err){
        alert("Please allow microphone permission.");
    }
}
function resetGame(){
  removeCezooIceBlast();
  currentScore = 0;
  targetScore = 0;
  maxScore = 0;
  displayScore = 0;
  loudFrames = 0;
  timeLeft = 15;
smoothMicVolume = 0;
previousMicVolume = 0;
micSpikeFrames = 0;

if(voiceAnimationFrame){
  cancelAnimationFrame(voiceAnimationFrame);
  voiceAnimationFrame = null;
}
  scoreEl.innerText = "0";
  scoreEl.classList.remove("finalZoom");
  timerEl.innerText = "15s";

  waterWaveTick = 0;

  waterLayer.style.transition =
    "transform .18s linear";

  waterLayer.style.transform =
    "translate3d(0,0,0) rotate(0deg)";

  skyOverlay.style.transform = "none";

  resetCezooGameEnergyUI();

  clearInterval(timerInterval);
}

function removeCezooIceBlast(){

  document.querySelectorAll(
    ".cezooIceBlastLayer, " +
    ".cezooIceCrackLayer, " +
    ".cezooIceBlastFlash"
  ).forEach(element => element.remove());

  const popup =
    document.getElementById("gamePopup");

  const iceArea =
    popup?.querySelector(".iceArea");

  const ice =
    document.getElementById("ice");

  popup?.classList.remove(
    "cezooEndingHideUI",
    "cezooIceCracking",
    "cezooIceBlastRunning",
    "cezooIcePieceReady"
  );

  if(iceArea){

    iceArea
      .getAnimations()
      .forEach(animation => {
        animation.cancel();
      });

    iceArea.style.opacity = "";
    iceArea.style.visibility = "";
    iceArea.style.transform = "";
    iceArea.style.filter = "";
    iceArea.style.overflow = "";
  }

  if(ice){

    ice
      .getAnimations()
      .forEach(animation => {
        animation.cancel();
      });

    ice.style.opacity = "";
    ice.style.visibility = "";
  }
}


function waitCezooBlast(milliseconds){

  return new Promise(resolve => {
    setTimeout(resolve,milliseconds);
  });
}


function preloadCezooIceImage(){

  return new Promise(resolve => {

    const image = new Image();

    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);

    image.src = "ice.png";
  });
}


/*
  Exactly 15 irregular pieces.

  Every piece is the complete ice.png clipped into
  one polygon. The cracked image and blast therefore
  use the same pieces.
*/
const CEZOO_ICE_SHARD_POLYGONS = [

  "polygon(50% 50%,35% 31%,39% 8%,55% 0%,61% 27%)",
  "polygon(50% 50%,61% 27%,79% 9%,100% 5%,78% 40%)",
  "polygon(50% 50%,78% 40%,100% 28%,100% 62%,72% 57%)",
  "polygon(50% 50%,72% 57%,100% 62%,91% 100%,61% 74%)",
  "polygon(50% 50%,61% 74%,52% 100%,26% 100%,39% 69%)",
  "polygon(50% 50%,39% 69%,26% 100%,0% 78%,29% 56%)",
  "polygon(50% 50%,29% 56%,0% 78%,0% 27%,35% 31%)",

  "polygon(50% 50%,35% 31%,61% 27%,58% 43%)",
  "polygon(50% 50%,58% 43%,78% 40%,72% 57%)",
  "polygon(50% 50%,72% 57%,61% 74%,55% 61%)",
  "polygon(50% 50%,55% 61%,39% 69%,42% 56%)",
  "polygon(50% 50%,42% 56%,29% 56%,35% 31%)",

  "polygon(50% 50%,35% 31%,58% 43%)",
  "polygon(50% 50%,58% 43%,72% 57%,55% 61%)",
  "polygon(50% 50%,55% 61%,42% 56%,35% 31%)"
];


function getCezooPolygonCenter(polygonText){

  const points = [
    ...polygonText.matchAll(
      /([\d.]+)%\s+([\d.]+)%/g
    )
  ];

  if(!points.length){
    return {
      x:50,
      y:50
    };
  }

  let x = 0;
  let y = 0;

  points.forEach(point => {

    x += Number(point[1]);
    y += Number(point[2]);
  });

  return {
    x:x / points.length,
    y:y / points.length
  };
}


function createCezooIceShards(
  popup,
  iceRect,
  popupRect
){

  const layer =
    document.createElement("div");

  layer.className =
    "cezooIceBlastLayer";

  layer.setAttribute(
    "aria-hidden",
    "true"
  );

  const imageLeft =
    iceRect.left -
    popupRect.left;

  const imageTop =
    iceRect.top -
    popupRect.top;

  const fragment =
    document.createDocumentFragment();

  CEZOO_ICE_SHARD_POLYGONS.forEach(
    (polygon,index) => {

      const shard =
        document.createElement("div");

      shard.className =
        "cezooIceBlastPiece";

      shard.style.left =
        imageLeft + "px";

      shard.style.top =
        imageTop + "px";

      shard.style.width =
        iceRect.width + "px";

      shard.style.height =
        iceRect.height + "px";

      shard.style.backgroundSize =
        iceRect.width +
        "px " +
        iceRect.height +
        "px";

      shard.style.backgroundPosition =
        "0 0";

      shard.style.clipPath =
        polygon;

      shard.style.webkitClipPath =
        polygon;

      const center =
        getCezooPolygonCenter(
          polygon
        );

      let directionX =
        center.x - 50;

      let directionY =
        center.y - 50;

      const length =
        Math.hypot(
          directionX,
          directionY
        ) || 1;

      directionX /= length;
      directionY /= length;

      const crackPower =
        3.2 +
        Math.random() * 2.8;

      const crackX =
        directionX *
        crackPower;

      const crackY =
        directionY *
        crackPower;

      const crackRotation =
        (
          Math.random() -
          .5
        ) *
        1.2;

      const blastPower =
        250 +
        Math.random() * 190;

      const blastX =
        directionX *
        blastPower +
        (
          Math.random() -
          .5
        ) *
        48;

      const blastY =
        directionY *
        blastPower +
        (
          Math.random() -
          .5
        ) *
        48;

      shard.style.setProperty(
        "--cezoo-crack-x",
        crackX + "px"
      );

      shard.style.setProperty(
        "--cezoo-crack-y",
        crackY + "px"
      );

      shard.style.setProperty(
        "--cezoo-crack-r",
        crackRotation + "deg"
      );

      shard.style.setProperty(
        "--cezoo-blast-start-x",
        crackX * 5 + "px"
      );

      shard.style.setProperty(
        "--cezoo-blast-start-y",
        crackY * 5 + "px"
      );

      shard.style.setProperty(
        "--cezoo-blast-start-r",
        (
          crackRotation * 4 +
          (
            Math.random() -
            .5
          ) *
          5
        ) +
        "deg"
      );

      shard.style.setProperty(
        "--cezoo-blast-x",
        blastX + "px"
      );

      shard.style.setProperty(
        "--cezoo-blast-y",
        blastY + "px"
      );

      shard.style.setProperty(
        "--cezoo-blast-r",
        (
          (
            Math.random() -
            .5
          ) *
          210
        ) +
        "deg"
      );

      shard.style.animationDelay =
        (
          index % 4
        ) *
        6 +
        "ms";

      fragment.appendChild(
        shard
      );
    }
  );

  layer.appendChild(fragment);
  popup.appendChild(layer);

  return layer;
}


function createCezooBlastFlash(
  popup,
  iceRect,
  popupRect
){

  const flash =
    document.createElement("div");

  flash.className =
    "cezooIceBlastFlash";

  flash.style.left =
    (
      iceRect.left -
      popupRect.left +
      iceRect.width / 2
    ) +
    "px";

  flash.style.top =
    (
      iceRect.top -
      popupRect.top +
      iceRect.height / 2
    ) +
    "px";

  popup.appendChild(flash);

  return flash;
}


async function createCezooIceBlast(){

  removeCezooIceBlast();

  const popup =
    document.getElementById("gamePopup");

  const ice =
    document.getElementById("ice");

  const iceArea =
    ice?.closest(".iceArea");

  if(!popup || !ice || !iceArea){

    console.error(
      "[CEZOO BLAST] Missing popup, ice, or ice area"
    );

    return false;
  }

  if(!(await preloadCezooIceImage())){

    console.error(
      "[CEZOO BLAST] ice.png was not found"
    );

    return false;
  }

  popup.classList.add(
    "cezooEndingHideUI"
  );

  updateCezooShoutPrompt(
    false,
    0
  );

  /*
    Keep the effect in the same game screen.
    The container remains where it already is.
  */
  iceArea.style.overflow =
    "visible";

  await waitCezooBlast(180);

  /*
    Uniform zoom only.
    No scaleX/scaleY change, so it does not cut or distort.
  */
  const zoomAnimation =
    iceArea.animate(
      [
        {
          transform:
            "translateX(-50%) scale(1)"
        },
        {
          transform:
            "translateX(-50%) scale(1.12)"
        }
      ],
      {
        duration:500,
        easing:
          "cubic-bezier(.22,1,.36,1)",
        fill:"forwards"
      }
    );

  await zoomAnimation.finished;

  await waitCezooBlast(100);

  const popupRect =
    popup.getBoundingClientRect();

  const iceRect =
    ice.getBoundingClientRect();

  /*
    Build the same 15 pieces at the exact zoomed image position.
  */
  const layer =
    createCezooIceShards(
      popup,
      iceRect,
      popupRect
    );

  await new Promise(resolve => {
    requestAnimationFrame(() => {
      requestAnimationFrame(resolve);
    });
  });

  /*
    Replace original ice with the identical 24-piece copy.
  */
  ice.style.opacity = "0";

  popup.classList.add(
    "cezooIcePieceReady",
    "cezooIceCracking"
  );

  const pieces = [
    ...layer.children
  ];

  /*
    STEP 3: Break the actual image into 15 visible pieces.
  */
  const crackAnimations =
    pieces.map(piece => {

      const crackX =
        piece.style.getPropertyValue(
          "--cezoo-crack-x"
        );

      const crackY =
        piece.style.getPropertyValue(
          "--cezoo-crack-y"
        );

      const crackR =
        piece.style.getPropertyValue(
          "--cezoo-crack-r"
        );

      return piece.animate(
        [
          {
            transform:
              "translate3d(0,0,0) " +
              "rotateZ(0deg)",
            opacity:1
          },
          {
            transform:
              `translate3d(${crackX},${crackY},0) ` +
              `rotateZ(${crackR})`,
            opacity:1
          }
        ],
        {
          duration:500,
          delay:
            Number.parseFloat(
              piece.style.animationDelay
            ) || 0,
          easing:
            "cubic-bezier(.22,1,.36,1)",
          fill:"forwards"
        }
      ).finished.catch(() => {});
    });

  await Promise.all(
    crackAnimations
  );

  /*
    STEP 4: Hold the broken image clearly before the blast.
  */
  await waitCezooBlast(700);

  popup.classList.remove(
    "cezooIceCracking"
  );

  popup.classList.add(
    "cezooIceBlastRunning"
  );

  const flash =
    createCezooBlastFlash(
      popup,
      iceRect,
      popupRect
    );

  /*
    STEP 5: Blast the exact same 15 front-facing pieces outward.
    No rotateX/rotateY and no backward reset.
  */
  const blastAnimations =
    pieces.map(piece => {

      const crackX =
        piece.style.getPropertyValue(
          "--cezoo-crack-x"
        );

      const crackY =
        piece.style.getPropertyValue(
          "--cezoo-crack-y"
        );

      const crackR =
        piece.style.getPropertyValue(
          "--cezoo-crack-r"
        );

      const startX =
        piece.style.getPropertyValue(
          "--cezoo-blast-start-x"
        );

      const startY =
        piece.style.getPropertyValue(
          "--cezoo-blast-start-y"
        );

      const startR =
        piece.style.getPropertyValue(
          "--cezoo-blast-start-r"
        );

      const blastX =
        piece.style.getPropertyValue(
          "--cezoo-blast-x"
        );

      const blastY =
        piece.style.getPropertyValue(
          "--cezoo-blast-y"
        );

      const blastR =
        piece.style.getPropertyValue(
          "--cezoo-blast-r"
        );

      return piece.animate(
        [
          {
            transform:
              `translate3d(${crackX},${crackY},0) ` +
              `rotateZ(${crackR}) scale(1)`,
            opacity:1
          },
          {
            transform:
              `translate3d(${startX},${startY},0) ` +
              `rotateZ(${startR}) scale(.94)`,
            opacity:1,
            offset:.16
          },
          {
            transform:
              `translate3d(${blastX},${blastY},0) ` +
              `rotateZ(${blastR}) scale(.18)`,
            opacity:0
          }
        ],
        {
          duration:
            1180 +
            Math.random() * 140,
          delay:
            Math.random() * 35,
          easing:
            "cubic-bezier(.12,.7,.18,1)",
          fill:"forwards"
        }
      ).finished.catch(() => {});
    });

  await Promise.all(
    blastAnimations
  );

  flash.remove();

  await waitCezooBlast(80);

  return true;
}


window.testCezooBlast =
async function(){

  const success =
    await createCezooIceBlast();

  console.log(
    "[CEZOO TEST] Blast result:",
    success
  );

  return success;
};


function startTimer(){

  clearInterval(timerInterval);

  timerInterval = setInterval(async () => {

    timeLeft--;

    timerEl.innerText =
      Math.max(0, timeLeft) + "s";

    if(timeLeft <= 0){

      running = false;

      clearInterval(timerInterval);
      timerInterval = null;

      const finalScore = Math.max(
        0,
        Number(maxScore) || 0
      );

      maxScore = finalScore;
      scoreEl.innerText = finalScore;

      updateCezooShoutPrompt(false, 0);

      /*
        Removed old water-layer movement from bottom to top.
        The water remains exactly where the final score left it.
      */
      waterLayer.style.transition = "none";

      try{
        await createCezooIceBlast();
      }catch(error){
        console.error("[CEZOO BLAST] Error:", error);
      }

      removeCezooIceBlast();

      /* Open the old result screen after the blast. */
      showCouponResult();
    }

  }, 1000);
}
function getDifficultyLimit(){

  if(currentScore < 35){
    difficulty = "easy";
    return 55;
  }

  if(currentScore < 55){
    difficulty = "medium";
    return 68;
  }

  if(currentScore < 70){
    difficulty = "hard";
    return 82;
  }

  difficulty = "superHard";
  return 100;
}


let loudFrames = 0;
let voiceAnimationFrame = null;
let smoothMicVolume = 0;
let previousMicVolume = 0;
let micSpikeFrames = 0;

function detectVoice(){

  if(!running){
    updateCezooShoutPrompt(false, 0);
    voiceAnimationFrame = null;
    return;
  }

  if(!analyser || !dataArray){
    voiceAnimationFrame = null;
    return;
  }

  analyser.getByteFrequencyData(dataArray);


  let total = 0;
  let strongBins = 0;
  let veryStrongBins = 0;
  let extremeBins = 0;


  for(let i = 0; i < dataArray.length; i++){

    const value = dataArray[i];

    total += value;


    if(value > 115){
      strongBins++;
    }


    if(value > 165){
      veryStrongBins++;
    }


    if(value > 205){
      extremeBins++;
    }

  }


  const rawVolume =
  total / dataArray.length;

/* Smooth sudden microphone changes */
smoothMicVolume =
  smoothMicVolume === 0
    ? rawVolume
    : (smoothMicVolume * 0.82) + (rawVolume * 0.18);

/* Detect impossible sudden spikes */
const suddenJump =
  rawVolume - previousMicVolume;

previousMicVolume = rawVolume;

if(suddenJump > 30){

  micSpikeFrames++;

}else{

  micSpikeFrames =
    Math.max(0, micSpikeFrames - 1);

}

/*
  Ignore a single-frame microphone glitch.
  Accept it only if loud input continues.
*/
const volume =
  micSpikeFrames === 1
    ? smoothMicVolume
    : rawVolume;


  /*
    SHOUT LEVEL CHECKS
  */

const isRealShout =
  volume > 58 &&
  strongBins > 26 &&
  veryStrongBins > 9;

/*
  Above 40 is intentionally difficult.
  This level normally needs several people shouting,
  or one exceptionally loud person very close to the microphone.
*/
const isVeryStrongShout =
  volume > 82 &&
  strongBins > 42 &&
  veryStrongBins > 22 &&
  extremeBins > 5;

const isExtremeShout =
  volume > 98 &&
  strongBins > 54 &&
  veryStrongBins > 32 &&
  extremeBins > 14;


  /*
    USER MUST HOLD THE SHOUT
  */

  if(isRealShout){

    loudFrames =
      Math.min(
        loudFrames + 1,
        30
      );

  }else{

    loudFrames =
      Math.max(
        loudFrames - 3,
        0
      );

  }


  updateCezooShoutPrompt(
    isRealShout &&
    loudFrames >= 6,
    Math.max(
      displayScore,
      Math.round(volume)
    )
  );


  /*
    BACKGROUND NOISE
  */

  if(
    volume < 30 ||
    strongBins < 7
  ){

    targetScore =
      Math.max(
        0,
        targetScore - 5
      );

  }


  /*
    NORMAL PERSON / NORMAL SHOUT

    A single normal shout can reach up to 40.
    It cannot easily cross the winning score.
  */

  else if(
    !isVeryStrongShout ||
    loudFrames < 20
  ){

    targetScore = Math.min(
      40,
      Math.max(
        0,
        Math.floor(
          (volume - 34) * 0.86
        )
      )
    );

  }


  /*
    VERY LOUD GROUP-LIKE SHOUT

    Score range: 50–69.
    Requires very high microphone energy held continuously.
  */

  else if(
    isVeryStrongShout &&
    !isExtremeShout &&
    loudFrames >= 20
  ){

    targetScore = Math.min(
      69,
      Math.floor(
        50 +
        ((volume - 82) * 0.62)
      )
    );

  }


  /*
    EXTREME GROUP SHOUT

    Score range: 70–100.
    Possible, but deliberately very hard.
  */

  else{

    targetScore = Math.min(
      100,
      Math.floor(
        70 +
        ((volume - 98) * 0.70)
      )
    );

  }


  /*
    SCORE MOVEMENT

    Rise slowly.
    Fall faster.
  */

  if(targetScore > currentScore){

    const riseSpeed =
      currentScore >= 40
        ? 0.032
        : 0.055;

    currentScore +=
      (targetScore - currentScore) *
      riseSpeed;

  }else{

    currentScore +=
      (targetScore - currentScore) *
      0.13;

  }


  currentScore = Math.max(
    0,
    Math.min(
      100,
      currentScore
    )
  );


  const showScore =
    Math.round(currentScore);


  /*
    DISPLAY SCORE SMOOTHLY
  */

  if(displayScore < showScore){

    displayScore++;

  }
  else if(displayScore > showScore){

    displayScore--;

  }


  if(
    displayScore !==
    Number(scoreEl.innerText)
  ){

    scoreEl.classList.remove(
      "scoreJump"
    );

    void scoreEl.offsetWidth;

    scoreEl.classList.add(
      "scoreJump"
    );

  }


  scoreEl.innerText =
    displayScore;


  updateCezooGameEnergyUI(
    displayScore
  );


  if(displayScore > maxScore){

    maxScore =
      displayScore;

  }


  /*
    WATER MOVEMENT
  */

  let moveUp;


  if(showScore >= 100){

    moveUp =
      window.innerHeight;

  }else{

    moveUp =
      showScore * 4.2;

  }


  waterWaveTick += 0.12;


  const waveX =
    Math.sin(waterWaveTick) * 8;


  const waveRotate =
    Math.sin(waterWaveTick) * 0.8;


  waterLayer.style.transform = `
    translate3d(
      ${waveX}px,
      -${moveUp}px,
      0
    )
    rotate(${waveRotate}deg)
  `;


  voiceAnimationFrame =
  requestAnimationFrame(
    detectVoice
  );

}
function generateCouponCode(){
  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";

  let code = "";

  for(let i = 0; i < 4; i++){
    code += letters[Math.floor(Math.random() * letters.length)];
  }

  for(let i = 0; i < 2; i++){
    code += numbers[Math.floor(Math.random() * numbers.length)];
  }

  return code;
}
function getDiscountByScore(score){
  if(score < 50){
    return { won:false };
  }

  if(score < 60){
    return { won:true, percent:"10%", amount:"150" };
  }

  if(score < 70){
    return { won:true, percent:"12%", amount:"180" };
  }

  if(score < 80){
    return { won:true, percent:"15%", amount:"200" };
  }

  return { won:true, percent:"20%", amount:"250" };
}
function showCouponResult(){

  const coupon =
    document.getElementById("couponResultScreen");

  document.getElementById("gameIntroScreen")
    .style.display = "none";

  hideIntroSteps();

  const result =
    getDiscountByScore(maxScore);

  const attemptsLeft =
    getCezooAttemptsLeft();

  coupon.style.display = "flex";
  coupon.classList.add("playArc");

  document.getElementById(
    "couponScoreNumber"
  ).innerText = maxScore;

  const topText =
    coupon.querySelector(".topi");

  const offerBox =
    coupon.querySelector(".offered");

  const uptoBox =
    coupon.querySelector(".upto");

  const bottomText =
    coupon.querySelector(".bottom");

  const actionBtn =
    coupon.querySelector(".redeemBtn");

const couponEligible =
  window.cezooCouponEligible !== false;
  /* =========================
     USER WON
  ========================= */

 if(result.won && couponEligible){
    topText.innerText = "YOU WON EXTRA";

    offerBox.innerHTML = `
      <span>${result.percent}</span>
      <span>OFF</span>
    `;

    uptoBox.style.display = "block";

    uptoBox.innerHTML = `
      UP TO ₹<span>${result.amount}</span>
    `;

    bottomText.innerHTML = `
      Applicable on Ordering Select Items<br>
      above ₹150
    `;


    localStorage.setItem(
      "cezooGameCoupon",
      JSON.stringify({
        code: "CREAMKULFI",
        score: maxScore,
        percent: Number(
          result.percent.replace("%","")
        ),
        maxDiscount: Number(result.amount)
      })
    );


    /* Winning button */

    actionBtn.style.display = "block";
    actionBtn.innerText = "REDEEM NOW";

    actionBtn.onclick = function(){
      openCezooRewardSheet();
    };

  }


  /* =========================
     USER LOST
  ========================= */

  else{

    topText.innerText = "OOPS!";

    offerBox.innerHTML = `
      <span style="
        font-size:30px;
        line-height:1.1;
      ">
        BETTER LUCK
      </span>

      <br>

      <span style="
        font-size:30px;
        line-height:1.1;
      ">
        NEXT TIME
      </span>
    `;

    uptoBox.style.display = "block";
    uptoBox.innerHTML = "&nbsp;";


    /* ATTEMPTS STILL AVAILABLE */

    if(attemptsLeft > 0){

      bottomText.innerHTML = `
        Attempts left: ${attemptsLeft}
      `;

      actionBtn.style.display = "block";
      actionBtn.innerText = "TRY AGAIN";

      actionBtn.onclick = function(){

        coupon.style.display = "none";
        coupon.classList.remove("playArc");

        document.getElementById(
          "gameIntroScreen"
        ).style.display = "none";

        hideIntroSteps();

        const mainScreen =
          document.getElementById("mainScreen");

        mainScreen.style.display = "block";

        updateCezooAttemptUI();
        playGameVideo();
      };

    }


    /* NO ATTEMPTS LEFT */

   /* COUPON ATTEMPTS FINISHED — PLAY FOR FUN */

else{

  bottomText.innerHTML = "";

  actionBtn.style.display = "block";
  actionBtn.innerText = "TRY AGAIN";

  actionBtn.onclick = function(){

    coupon.style.display = "none";
    coupon.classList.remove("playArc");

    document
      .getElementById("gameIntroScreen")
      .style.display = "none";

    hideIntroSteps();

    document
      .getElementById("mainScreen")
      .style.display = "block";

    playGameVideo();
  };

}
  }

}



function gameVideo(){
  return (
    document.getElementById("gameTutorialVideo") ||
    document.querySelector(".videoBox video")
  );
}


function shouldGameVideoPlay(){

  const gamePopup =
    document.getElementById("gamePopup");

  const mainScreen =
    document.getElementById("mainScreen");

  const introScreen =
    document.getElementById("gameIntroScreen");

  const couponScreen =
    document.getElementById("couponResultScreen");

  return (
    gamePopup?.classList.contains("show") &&
    mainScreen?.style.display !== "none" &&
    introScreen?.style.display !== "block" &&
    couponScreen?.style.display !== "flex" &&
    !running &&
    !gameIntroStarting
  );
}


function playGameVideo(){

  const video = gameVideo();

  if(!video || !shouldGameVideoPlay()){
    return;
  }

  video.muted = true;
  video.loop = true;
  video.playsInline = true;

  if(video.ended){
    video.currentTime = 0;
  }

  const playPromise = video.play();

  if(playPromise?.catch){

    playPromise.catch(() => {

      /*
        iPhone/WebView may temporarily reject play.
        Retry once after the screen settles.
      */
      setTimeout(() => {

        if(shouldGameVideoPlay()){

          video.muted = true;
          video.play().catch(() => {});

        }

      }, 250);

    });

  }
}


function stopGameVideo(resetTime = false){

  const video = gameVideo();

  if(!video){
    return;
  }

  video.pause();

  if(resetTime){
    try{
      video.currentTime = 0;
    }catch(error){}
  }
}


function resumeGameTutorialVideo(){

  requestAnimationFrame(() => {

    requestAnimationFrame(() => {

      playGameVideo();

    });

  });

}


document.addEventListener("visibilitychange", function(){

  if(document.visibilityState === "visible"){
    resumeGameTutorialVideo();
  }

});


window.addEventListener("pageshow", function(){
  resumeGameTutorialVideo();
});


window.addEventListener("focus", function(){
  resumeGameTutorialVideo();
});


document.addEventListener("touchend", function(){

  setTimeout(() => {
    resumeGameTutorialVideo();
  }, 150);

}, { passive:true });


const tutorialVideo = gameVideo();

if(tutorialVideo){

  tutorialVideo.addEventListener("ended", function(){

    if(shouldGameVideoPlay()){
      this.currentTime = 0;
      this.play().catch(() => {});
    }

  });


  tutorialVideo.addEventListener("pause", function(){

    if(shouldGameVideoPlay()){

      setTimeout(() => {
        playGameVideo();
      }, 200);

    }

  });


  tutorialVideo.addEventListener("stalled", function(){

    if(shouldGameVideoPlay()){
      this.load();

      setTimeout(() => {
        playGameVideo();
      }, 250);
    }

  });

}





function stopMic(){

  running = false;

  if(voiceAnimationFrame){
    cancelAnimationFrame(voiceAnimationFrame);
    voiceAnimationFrame = null;
  }

  if(micStream){
    micStream.getTracks().forEach(track => track.stop());
    micStream = null;
  }

  if(audioContext){
    audioContext.close().catch(()=>{});
    audioContext = null;
  }

  analyser = null;
  dataArray = null;
}


let rewardProductsLoaded = false;

function openCezooRewardSheet(){

  const overlay =
    document.getElementById("cezooRewardOverlay");

  if(!overlay) return;

  overlay.classList.add("open");

  loadRewardIceCreamProducts();
}

function closeCezooRewardSheet(event){

    if(
        event &&
        event.target.id !== "cezooRewardOverlay"
    ){
        return;
    }

    document
        .getElementById("cezooRewardOverlay")
        ?.classList.remove("open");
}
async function loadRewardIceCreamProducts(){

  if(rewardProductsLoaded){
    restoreCartButtons(
      document.getElementById("rewardProductsGrid")
    );
    return;
  }

  const grid =
    document.getElementById("rewardProductsGrid");

  if(!grid) return;

  grid.innerHTML = Array(6).fill(`
    <div class="freshProductShimmerCard">
      <div class="freshProductShimmerImg"></div>
      <div class="freshProductShimmerPrice"></div>
      <div class="freshProductShimmerName"></div>
      <div class="freshProductShimmerQty"></div>
    </div>
  `).join("");

  const rewardIds =
    Array.from({length:26}, (_,i) => i + 1);

  const { data, error } =
    await supabaseClient
      .from("icecreams")
      .select("*")
      .in("id", rewardIds)
      .order("id", { ascending:true });

  if(error){
    console.error("Reward products error:", error);

    grid.innerHTML = `
      <div style="
        grid-column:1/-1;
        padding:30px 15px;
        text-align:center;
        font-weight:700;
      ">
        Products not loaded
      </div>
    `;

    return;
  }

  renderRewardIceCreamProducts(data || []);
  rewardProductsLoaded = true;
}
function renderRewardIceCreamProducts(products){

  const grid =
    document.getElementById("rewardProductsGrid");

  if(!grid) return;

  grid.innerHTML = products.map(p => `

    <div
      class="rewardProductItem"
      data-id="${p.id}"
    >

      <div
        class="productCard rewardProductCard"
        data-id="${p.id}"
        data-table="icecreams"
      >

        <div class="productImageWrap">

          <img
            class="productImage"
            src="${p.image1 || ""}"
            loading="lazy"
            alt="${p.name || ""}"
          >

          <button
            type="button"
            class="addBtn rewardAddBtn"
            aria-label="Add ${p.name || "product"}"
          >
            <span>+</span>
          </button>

        </div>

        <div class="productInfo">

          <div class="priceRow">

            <span class="discountPrice">
              ₹${p.discount_price || 0}
            </span>

            <span class="originalPrice">
              ₹${p.original_price || 0}
            </span>

          </div>

          <div class="productName">
            ${p.name || ""}
          </div>

          <div class="productNameTelugu">
            ${p.name_telugu || ""}
          </div>

          <div class="productQty">
            ${p.quantity || ""} ${p.unit || ""}
          </div>

          <div class="rewardSellerHint">
            <span>Seller details</span>

            <i class="fa-solid fa-chevron-down"></i>
          </div>

        </div>

      </div>

      <div class="rewardSellerDetails">

        <div class="rewardSellerDetailsInner">

          <div class="rewardSellerTitle">
            Seller Details
          </div>

          <div class="rewardSellerRow">
            <span>Seller Name</span>
            <strong>${p.seller_name || "Not available"}</strong>
          </div>

          <div class="rewardSellerRow">
            <span>FSSAI Number</span>
            <strong>${p.fssai_number || "Not available"}</strong>
          </div>

          <div class="rewardSellerRow">
            <span>Seller Address</span>
            <strong>${p.seller_address || "Not available"}</strong>
          </div>

          <div class="rewardSellerRow">
            <span>Customer Care</span>
            <strong>${p.customer_care || "Not available"}</strong>
          </div>

        </div>

      </div>

    </div>

  `).join("");


  grid
    .querySelectorAll(".rewardProductItem")
    .forEach(item => {

      const id = Number(item.dataset.id);

      const product = products.find(
        p => Number(p.id) === id
      );

      const card =
        item.querySelector(".rewardProductCard");

      const addBtn =
        item.querySelector(".rewardAddBtn");


      /* ADD BUTTON ONLY */

      addBtn.addEventListener("click", function(event){

        event.preventDefault();
        event.stopPropagation();

        addToCart(
          event,
          addBtn,
          product
        );

      });


      /* CARD CLICK — EXPAND SELLER DETAILS */

      card.addEventListener("click", function(event){

        /*
          Never expand when clicking:
          add button, quantity minus/plus buttons
        */

        if(
          event.target.closest(
            ".addBtn, .qtyMode, .qtyMode button"
          )
        ){
          return;
        }

        const alreadyOpen =
          item.classList.contains("sellerOpen");


        /*
          Close every previously opened item
        */

        grid
          .querySelectorAll(
            ".rewardProductItem.sellerOpen"
          )
          .forEach(openItem => {

            openItem.classList.remove(
              "sellerOpen"
            );

          });


        /*
          Open only when it was previously closed
        */

        if(!alreadyOpen){

          item.classList.add("sellerOpen");

          setTimeout(() => {

            item.scrollIntoView({
              behavior: "smooth",
              block: "nearest"
            });

          }, 220);

        }

      });

    });


  restoreCartButtons(grid);
}
/* ===== Reward sheet: swipe from both edges to close ===== */

let rewardSwipeStartX = 0;
let rewardSwipeStartY = 0;
let rewardSwipeEdge = "";

document.addEventListener("touchstart", function(e){

  const overlay =
    document.getElementById("cezooRewardOverlay");

  if(!overlay?.classList.contains("open")){
    return;
  }

  const touch = e.touches[0];
  const screenWidth = window.innerWidth;

  rewardSwipeStartX = touch.clientX;
  rewardSwipeStartY = touch.clientY;

  if(rewardSwipeStartX <= 35){
    rewardSwipeEdge = "left";
  }
  else if(rewardSwipeStartX >= screenWidth - 35){
    rewardSwipeEdge = "right";
  }
  else{
    rewardSwipeEdge = "";
  }

}, { passive:true });


document.addEventListener("touchend", function(e){

  const overlay =
    document.getElementById("cezooRewardOverlay");

  if(
    !overlay?.classList.contains("open") ||
    !rewardSwipeEdge
  ){
    rewardSwipeEdge = "";
    return;
  }

  const touch = e.changedTouches[0];

  const diffX =
    touch.clientX - rewardSwipeStartX;

  const diffY =
    Math.abs(
      touch.clientY - rewardSwipeStartY
    );

  const usedEdge = rewardSwipeEdge;

  rewardSwipeEdge = "";

  // Ignore vertical scrolling
  if(diffY > 65){
    return;
  }

  const swipedFromLeft =
    usedEdge === "left" &&
    diffX > 85;

  const swipedFromRight =
    usedEdge === "right" &&
    diffX < -85;

  if(swipedFromLeft || swipedFromRight){

    overlay.classList.remove("open");

  }

}, { passive:true });

/* Keep popup controls available to inline HTML onclick handlers. */
if(typeof openGamePopup === "function"){
  window.openGamePopup = openGamePopup;
}

if(typeof closeGamePopup === "function"){
  window.closeGamePopup = closeGamePopup;
}
