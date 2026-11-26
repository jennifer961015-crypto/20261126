let bgImage; // 儲存背景圖片 bg/3.png
let bgOffsetX = 0; // 記錄背景水平捲動偏移量（負值代表背景往左移動）
let characterSprite; // 儲存角色一的精靈圖
let walkSprite; // 儲存角色一的走路精靈圖
let magicSprite; // 儲存角色一的施法精靈圖
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖
let char2StopSprite; // 儲存角色二的待機精靈圖
let char2ActionSprite; // 儲存角色二的動作精靈圖
let characterX; // 儲存角色一目前的水平中心位置
let isWalking = false; // 記錄角色是否已切換為走路動畫
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）
let isCasting = false; // 記錄角色是否正在播放施法動畫
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數
let magicDirection = 1; // 記錄施法時鎖定的方向
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效

// 數學測驗與特效狀態變數
let wasChar2Near = false; // 記錄上一幀角色一是否接近角色二
let currentQuestion = null; // 儲存目前題目與四個選項資料
let optionButtons = []; // 儲存四個選項按鈕的座標與尺寸
let feedbackType = null; // 記錄作答結果（'correct' 或 'wrong'）
let feedbackEndFrame = 0; // 記錄特效結束的畫面計數（持續 3 秒 = 180 幀）
let fireworks = []; // 儲存煙火粒子陣列
let lightningBolts = []; // 儲存閃電折線陣列

// 角色一精靈圖參數
const frameCountInSprite = 10; // 設定精靈圖包含的影格數
const frameWidth = 139.5; // 設定每個影格的寬度（1395 除以 10）
const frameHeight = 196; // 設定每個影格的高度
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度
const walkFrameHeight = 198; // 設定走路動畫每格的高度
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度
const magicFrameHeight = 146; // 設定施法動畫每格的高度
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度
const effectFrameHeight = 19; // 設定魔法特效每格的高度
const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格

// 角色二精靈圖參數
const char2StopFrameCount = 8; // 設定角色二待機精靈圖影格數
const char2StopFrameWidth = 427 / char2StopFrameCount; // 計算角色二待機每格寬度（427 / 8）
const char2StopFrameHeight = 87; // 設定角色二待機每格高度
const char2ActionFrameCount = 8; // 設定角色二動作精靈圖影格數
const char2ActionFrameWidth = 664 / char2ActionFrameCount; // 計算角色二動作每格寬度（664 / 8）
const char2ActionFrameHeight = 87; // 設定角色二動作每格高度

function preload() { // 在畫布建立前載入圖片資源
  bgImage = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖
  char2StopSprite = loadImage("2/stop/stop.png"); // 載入角色二的八格待機精靈圖
  char2ActionSprite = loadImage("2/action/action.png"); // 載入角色二的八格動作精靈圖
} // 結束圖片載入函式

function setup() { // 初始化畫布與繪圖模式
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布
  imageMode(CENTER); // 讓座標代表影格的中心點
  characterX = (width * 2) / 3; // 將角色初始位置設在畫布寬度的三分之二處
  frameRate(60); // 將動畫更新速率設定為每秒六十格
  generateMathQuestion(); // 預先產生第一題數學加法選擇題
} // 結束初始化函式

function generateMathQuestion() { // 產生一題隨機加法選擇題與四個不重複選項
  const a = floor(random(1, 50));
  const b = floor(random(1, 50));
  const answer = a + b;
  const choices = [answer];

  while (choices.length < 4) {
    const offset = floor(random(-10, 11));
    const candidate = answer + offset;
    if (candidate > 0 && !choices.includes(candidate)) {
      choices.push(candidate);
    }
  }

  // 洗牌打亂四個選項順序
  for (let i = choices.length - 1; i > 0; i--) {
    const j = floor(random(i + 1));
    const temp = choices[i];
    choices[i] = choices[j];
    choices[j] = temp;
  }

  currentQuestion = {
    text: `${a} + ${b} = ?`,
    answer: answer,
    options: choices
  };
}

function spawnFireworkBurst() { // 在畫布上半部產生一組彩色煙火粒子
  const cx = random(width * 0.15, width * 0.85);
  const cy = random(height * 0.12, height * 0.55);
  const baseHue = random(360);
  const particleCount = 45;

  for (let i = 0; i < particleCount; i++) {
    const angle = random(TWO_PI);
    const speed = random(2, 8);
    fireworks.push({
      x: cx,
      y: cy,
      vx: cos(angle) * speed,
      vy: sin(angle) * speed,
      alpha: 255,
      hue: (baseHue + random(-25, 25) + 360) % 360,
      size: random(4, 8)
    });
  }
}

function spawnLightningBolt() { // 產生一道從上方劈下的閃電折線
  let x = random(width * 0.15, width * 0.85);
  let y = 0;
  const segments = [{ x, y }];
  const targetY = random(height * 0.55, height * 0.88);

  while (y < targetY) {
    x += random(-35, 35);
    y += random(25, 55);
    segments.push({ x, y });
  }

  lightningBolts.push({
    segments: segments,
    alpha: 255
  });
}

function draw() { // 每個畫面更新一次背景與角色
  background("#87CEEB"); // 預設底色避免圖片載入前空白

  // 計算單張背景圖片依畫布高度等比例縮放後的寬度（確保至少與畫布同寬以完整覆蓋畫面）
  const bgAspect = bgImage && bgImage.height > 0 ? bgImage.width / bgImage.height : 1;
  const singleBgWidth = max(width, height * bgAspect);
  const singleBgHeight = height;

  // 計算三張背景串接後的可捲動範圍
  const minBgOffset = width - singleBgWidth * 2;
  const maxBgOffset = singleBgWidth;
  const anchorX = (width * 2) / 3; // 角色在捲動模式下的基準水平位置

  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切回站立動畫
  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算適合不同裝置的移動速度

  // 維持角色高度為畫布高度的 1/3，寬度依原圖寬高比等比例縮放
  const characterScale = (height / 3) / frameHeight;
  const characterWidth = frameWidth * characterScale; // 計算角色基本顯示寬度
  const characterHeight = height / 3;

  if (movingRight) { // 按住右方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = 1; // 設定角色朝向右方
    if (characterX < anchorX) {
      characterX = min(anchorX, characterX + movementStep);
    } else if (bgOffsetX > minBgOffset) {
      bgOffsetX = max(minBgOffset, bgOffsetX - movementStep);
    } else {
      characterX += movementStep;
    }
  } else if (movingLeft) { // 按住左方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = -1; // 設定角色朝向左方
    if (characterX > anchorX) {
      characterX = max(anchorX, characterX - movementStep);
    } else if (bgOffsetX < maxBgOffset) {
      bgOffsetX = min(maxBgOffset, bgOffsetX + movementStep);
    } else {
      characterX -= movementStep;
    }
  }

  // 限制角色中心避免超出畫布左右邊界
  characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2);

  // 繪製三張左右串接的背景圖片（左、中、右）
  if (bgImage) {
    push();
    imageMode(CORNER); // 背景使用左上角座標對齊無縫串接
    for (let i = -1; i <= 1; i++) {
      const drawX = bgOffsetX + i * singleBgWidth;
      image(bgImage, drawX, 0, singleBgWidth, singleBgHeight);
    }
    pop();
  }

  // ================= 繪製角色二（顯示在最左邊背景圖的中間） =================
  const char2X = bgOffsetX - singleBgWidth * 0.5; // 最左邊背景圖（i = -1）的正中央水平座標
  const distToChar2 = abs(characterX - char2X); // 計算角色一與角色二的水平距離
  const triggerDistance = characterWidth * 1.5; // 設定角色一接近角色二的感應距離
  const isChar2Near = distToChar2 <= triggerDistance; // 判斷角色一是否接近角色二

  // 剛進入接近範圍時重新出題
  if (isChar2Near && !wasChar2Near) {
    generateMathQuestion();
  }
  wasChar2Near = isChar2Near;

  // 依距離選擇角色二的精靈圖與影格參數
  const char2ActiveSprite = isChar2Near ? char2ActionSprite : char2StopSprite;
  const char2ActiveFrameCount = isChar2Near ? char2ActionFrameCount : char2StopFrameCount;
  const char2ActiveFrameWidth = isChar2Near ? char2ActionFrameWidth : char2StopFrameWidth;
  const char2ActiveFrameHeight = isChar2Near ? char2ActionFrameHeight : char2StopFrameHeight;

  const char2FrameIndex = floor(frameCount / framesPerStep) % char2ActiveFrameCount; // 循環計算目前影格
  const char2SourceX = char2FrameIndex * char2ActiveFrameWidth; // 計算目前影格裁切起點
  const char2Scale = (height / 3) / char2StopFrameHeight; // 維持角色二高度比例
  const char2DrawWidth = char2ActiveFrameWidth * char2Scale;
  const char2DrawHeight = char2ActiveFrameHeight * char2Scale;
  const char2Y = height - char2DrawHeight / 2; // 將角色二底部對齊畫布底部
  const char2Facing = characterX < char2X ? -1 : 1; // 角色一在角色二左邊時轉向

  if (char2ActiveSprite) {
    push();
    translate(char2X, char2Y);
    scale(char2Facing, 1);
    image(
      char2ActiveSprite,
      0,
      0,
      char2DrawWidth,
      char2DrawHeight,
      char2SourceX,
      0,
      char2ActiveFrameWidth,
      char2ActiveFrameHeight
    );
    pop();
  }
  // =====================================================================

  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) {
    isCasting = false;
    activeEffects.push({ x: characterX + magicDirection * characterWidth / 2, y: height - characterHeight * 0.58, direction: magicDirection });
  }

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite;
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite;
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth;
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight;
  const elapsedMagicFrames = frameCount - magicStartFrame;
  const frameIndex = isCasting ? floor(elapsedMagicFrames / framesPerStep) : floor(frameCount / framesPerStep) % activeFrameCount;
  const sourceX = frameIndex * activeFrameWidth;
  const activeWidth = activeFrameWidth * characterScale;
  const activeHeight = activeFrameHeight * characterScale;
  const characterY = height - activeHeight / 2;

  push();
  translate(characterX, characterY);
  scale(isCasting ? magicDirection : facingDirection, 1);
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight);
  pop();

  const effectScale = characterScale;
  const effectWidth = effectFrameWidth * effectScale;
  const effectHeight = effectFrameHeight * effectScale;
  const effectSpeed = max(6, width * 0.008);
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) {
    const effect = activeEffects[effectIndex];
    effect.x += effect.direction * effectSpeed;
    if (effect.x > width || effect.x < 0) {
      activeEffects.splice(effectIndex, 1);
      continue;
    }
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount;
    push();
    translate(effect.x, effect.y);
    scale(effect.direction, 1);
    image(magicEffectSprite, 0, 0, effectWidth, effectHeight, effectFrameIndex * effectFrameWidth, 0, effectFrameWidth, effectFrameHeight);
    pop();
  }

  // ================= 繪製答對煙火與答錯閃電特效（持續 3 秒） =================
  updateAndDrawFeedbackEffects();

  // ================= 接近角色二時繪製上方數學選擇題方框 =================
  optionButtons = [];
  if (isChar2Near && currentQuestion) {
    drawQuizBox();
  }
} // 結束繪圖函式

function drawQuizBox() { // 在畫布上方繪製透明度 90 的黃色數學題目方框與四個選項按鈕
  const boxW = width / 3; // 方框寬度為整個畫布寬的 1/3
  const boxH = height / 2; // 方框高度（若需調整高度比例可修改此分母）
  const boxX = width / 2 - boxW / 2; // 方框中間對準畫布中間
  const boxY = 12; // 方框上方靠近畫布上方

  push();
  rectMode(CORNER);
  fill(255, 255, 0, 90); // 透明度為 90 的黃色方框
  stroke(200, 170, 0, 180);
  strokeWeight(2);
  rect(boxX, boxY, boxW, boxH, 16);

  // 顯示題目標題與算式
  noStroke();
  fill(30);
  textAlign(CENTER, CENTER);
  const titleSize = constrain(boxW * 0.065, 16, 28);
  textSize(titleSize);
  text("請選出正確答案：", boxX + boxW / 2, boxY + boxH * 0.14);

  const questionSize = constrain(boxW * 0.12, 24, 48);
  textSize(questionSize);
  textStyle(BOLD);
  text(currentQuestion.text, boxX + boxW / 2, boxY + boxH * 0.32);
  textStyle(NORMAL);

  // 繪製四個選項按鈕（2x2 排列）
  const cols = 2;
  const rows = 2;
  const padX = boxW * 0.08;
  const gapX = boxW * 0.06;
  const gapY = boxH * 0.06;
  const gridTop = boxY + boxH * 0.46;
  const gridBottom = boxY + boxH * 0.92;
  const btnW = (boxW - padX * 2 - gapX) / cols;
  const btnH = (gridBottom - gridTop - gapY) / rows;
  const labels = ["A", "B", "C", "D"];

  for (let i = 0; i < 4; i++) {
    const col = i % cols;
    const row = floor(i / cols);
    const bx = boxX + padX + col * (btnW + gapX);
    const by = gridTop + row * (btnH + gapY);
    const isHover = mouseX >= bx && mouseX <= bx + btnW && mouseY >= by && mouseY <= by + btnH;

    // 儲存按鈕位置供 mousePressed 偵測點擊
    optionButtons.push({
      x: bx,
      y: by,
      w: btnW,
      h: btnH,
      value: currentQuestion.options[i]
    });

    // 按鈕外框與背景
    stroke(80);
    strokeWeight(1.5);
    fill(isHover ? color(255, 255, 255, 235) : color(255, 255, 255, 195));
    rect(bx, by, btnW, btnH, 10);

    // 按鈕文字
    noStroke();
    fill(20);
    textSize(constrain(btnH * 0.42, 16, 28));
    text(`${labels[i]}. ${currentQuestion.options[i]}`, bx + btnW / 2, by + btnH / 2);
  }
  pop();
}

function updateAndDrawFeedbackEffects() { // 更新並繪製三秒煙火或閃電特效
  const isEffectActive = feedbackType !== null && frameCount < feedbackEndFrame;

  // 若 3 秒特效剛結束，答對時自動切換下一題
  if (feedbackType !== null && frameCount >= feedbackEndFrame) {
    if (feedbackType === "correct") {
      generateMathQuestion();
    }
    feedbackType = null;
  }

  // 答對：持續 3 秒放煙火
  if (isEffectActive && feedbackType === "correct") {
    if (frameCount % 18 === 0) {
      spawnFireworkBurst();
    }
  }

  // 更新與繪製所有煙火粒子
  if (fireworks.length > 0) {
    push();
    colorMode(HSB, 360, 100, 100, 255);
    noStroke();
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const p = fireworks[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12; // 輕微重力下墜
      p.vx *= 0.98;
      p.alpha -= 4.5;
      if (p.alpha <= 0) {
        fireworks.splice(i, 1);
        continue;
      }
      fill(p.hue, 90, 100, p.alpha);
      circle(p.x, p.y, p.size);
    }
    pop();
  }

  // 答錯：持續 3 秒產生閃電
  if (isEffectActive && feedbackType === "wrong") {
    if (frameCount % 12 === 0) {
      spawnLightningBolt();
    }
    // 閃電伴隨短暫螢幕微閃
    if (frameCount % 12 < 3) {
      push();
      noStroke();
      fill(220, 235, 255, 70);
      rect(0, 0, width, height);
      pop();
    }
  }

  // 更新與繪製閃電折線
  if (lightningBolts.length > 0) {
    push();
    noFill();
    for (let i = lightningBolts.length - 1; i >= 0; i--) {
      const bolt = lightningBolts[i];
      bolt.alpha -= 18;
      if (bolt.alpha <= 0) {
        lightningBolts.splice(i, 1);
        continue;
      }
      // 外層藍白電光
      stroke(140, 200, 255, bolt.alpha * 0.7);
      strokeWeight(8);
      beginShape();
      for (const pt of bolt.segments) {
        vertex(pt.x, pt.y);
      }
      endShape();

      // 內層高亮白光核心
      stroke(255, 255, 255, bolt.alpha);
      strokeWeight(3);
      beginShape();
      for (const pt of bolt.segments) {
        vertex(pt.x, pt.y);
      }
      endShape();
    }
    pop();
  }
}

function mousePressed() { // 偵測學習者點擊四個選項按鈕
  if (optionButtons.length === 0 || !currentQuestion) return;

  for (const btn of optionButtons) {
    if (mouseX >= btn.x && mouseX <= btn.x + btn.w && mouseY >= btn.y && mouseY <= btn.y + btn.h) {
      if (btn.value === currentQuestion.answer) {
        feedbackType = "correct";
        feedbackEndFrame = frameCount + 180; // 60fps * 3 秒 = 180 幀
        fireworks = [];
        spawnFireworkBurst();
      } else {
        feedbackType = "wrong";
        feedbackEndFrame = frameCount + 180; // 60fps * 3 秒 = 180 幀
        lightningBolts = [];
        spawnLightningBolt();
      }
      break;
    }
  }
}

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向
  if (keyCode === RIGHT_ARROW) {
    isWalking = true;
    facingDirection = 1;
    return false;
  }
  if (keyCode === LEFT_ARROW) {
    isWalking = true;
    facingDirection = -1;
    return false;
  }
  if (keyCode === 32) {
    if (!spaceIsDown && !isCasting) {
      isCasting = true;
      magicStartFrame = frameCount;
      magicDirection = facingDirection;
    }
    spaceIsDown = true;
    return false;
  }
}

function keyReleased() { // 鍵盤按鍵放開時更新按鍵狀態
  if (keyCode === 32) {
    spaceIsDown = false;
  }
}

function windowResized() { // 視窗尺寸改變時重新調整畫布
  resizeCanvas(windowWidth, windowHeight);
  characterX = constrain(characterX, 1, width - 1);
}