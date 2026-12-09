
// js/data/homeRegistry.js
// TEACHER-OWNED: builds the overworld home list from student packs + locked plots.
const HOME_ICON_COLORS = {
  purple: "#9b59b6",
  blue: "#3498db",
  orange: "#e67e22",
  gray: "#7f8c8d",
  green: "#27ae60",
  red: "#e74c3c",
  yellow: "#f1c40f"
};

// Plot placeholders until students are approved and registered.
const plotHomes = [
  {
    id: "locked_home",
    name: "Locked Home",
    author: "Future Student",
    description: "Placeholder home for a future student submission.",
    iconColor: "gray",
    position: { x: 768, y: 256 },
    width: 32,
    height: 32,
    locked: true
  },
  {
    id: "plot_home_a",
    name: "Home Plot A",
    author: "Future Student",
    description: "Reserved home plot.",
    iconColor: "blue",
    position: { x: 320, y: 640 },
    width: 32,
    height: 32,
    locked: true
  },
  {
    id: "plot_home_b",
    name: "Home Plot B",
    author: "Future Student",
    description: "Reserved home plot.",
    iconColor: "orange",
    position: { x: 768, y: 640 },
    width: 32,
    height: 32,
    locked: true
  },
  {
    id: "plot_home_c",
    name: "Home Plot C",
    author: "Future Student",
    description: "Reserved home plot.",
    iconColor: "green",
    position: { x: 544, y: 448 },
    width: 32,
    height: 32,
    locked: true
  }
];

// Every pack that ships a level gets its own key, so the six hand-written rewards
// below do not have to stretch across a full class roster.
function ensurePackRewards() {
  for (let i = 0; i < studentManifests.length; i++) {
    const m = studentManifests[i].manifest;
    if (!m.rewardId || rewardRegistry[m.rewardId]) {
      continue;
    }
    rewardRegistry[m.rewardId] = {
      type: "key",
      color: HOME_ICON_COLORS[m.iconColor] || "#ffffff",
      label: m.name + " Key"
    };
  }
}

function buildHomeRegistryFromManifests() {
  const registry = [];

  for (let i = 0; i < studentManifests.length; i++) {
    const m = studentManifests[i].manifest;
    if (!m.position) {
      continue;
    }
    registry.push({
      id: m.id,
      name: m.name,
      author: m.author,
      description: m.description,
      iconColor: m.iconColor,
      position: m.position,
      width: m.width || 32,
      height: m.height || 32,
      homeScene: "home_" + m.id,
      locked: !!m.locked,
      platformerLevelId: m.platformerLevelId,
      rewardId: m.rewardId
    });
  }

  for (let j = 0; j < plotHomes.length; j++) {
    const plot = plotHomes[j];
    const already = registry.some(function (h) { return h.id === plot.id; });
    if (!already) {
      registry.push({
        ...plot,
        homeScene: null,
        locked: true
      });
    }
  }

  return registry;
}

let homeRegistry = [];

function refreshHomeRegistry() {
  ensurePackRewards();
  homeRegistry = buildHomeRegistryFromManifests();
}

refreshHomeRegistry();

function validateHomeRegistry(registry) {
  const seenIds = {};
  for (let i = 0; i < registry.length; i++) {
    const home = registry[i];
    const label = "Home registry entry " + i;
    if (!home.id) {
      console.warn(label + ": missing id");
      continue;
    }
    if (seenIds[home.id]) {
      console.warn(label + ": duplicate id '" + home.id + "'");
    }
    seenIds[home.id] = true;
    if (!home.name) console.warn(label + " (" + home.id + "): missing name");
    if (!home.locked && !home.homeScene) {
      console.warn(label + " (" + home.id + "): missing homeScene");
    }
    if (!home.position) console.warn(label + " (" + home.id + "): missing position");
    if (!home.width || !home.height || home.width <= 0 || home.height <= 0) {
      console.warn(label + " (" + home.id + "): invalid dimensions");
    }
  }
}

function drawHomeIcons(ctx, registry, camera) {
  const camX = camera ? camera.x : 0;
  const camY = camera ? camera.y : 0;

  for (let i = 0; i < registry.length; i++) {
    const home = registry[i];
    if (!home.position) {
      continue;
    }
    const color = HOME_ICON_COLORS[home.iconColor] || "#ffffff";
    ctx.fillStyle = color;
    ctx.fillRect(
      home.position.x - camX,
      home.position.y - camY,
      home.width,
      home.height
    );
    if (home.locked) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(
        home.position.x - camX,
        home.position.y - camY,
        home.width,
        home.height
      );
    }
    if (typeof isHomeVisited === "function" && isHomeVisited(home.id)) {
      ctx.fillStyle = "#ffffff";
      ctx.font = "12px monospace";
      ctx.fillText("*", home.position.x - camX + 4, home.position.y - camY + 14);
    }
  }
}

function buildHomeInteractables(registry) {
  const interactables = [];

  for (let i = 0; i < registry.length; i++) {
    const home = registry[i];
    if (!home.position) {
      continue;
    }
    interactables.push({
      type: INTERACTABLE_TYPES.HOME_ENTRANCE,
      id: home.id,
      name: home.name,
      homeScene: home.homeScene,
      locked: !!home.locked,
      x: home.position.x,
      y: home.position.y,
      width: home.width,
      height: home.height
    });
  }

  interactables.push({
    type: INTERACTABLE_TYPES.SIGN,
    id: "hub_sign",
    name: "Class Hub Sign",
    dialogueKey: "hubSign",
    x: overworldMap.signPosition.x,
    y: overworldMap.signPosition.y,
    width: overworldMap.signPosition.width,
    height: overworldMap.signPosition.height
  });

  if (typeof overworldDoors !== "undefined") {
    for (let d = 0; d < overworldDoors.length; d++) {
      const door = overworldDoors[d];
      interactables.push({
        type: INTERACTABLE_TYPES.COLORED_DOOR,
        id: door.id,
        name: door.name,
        requires: door.requires,
        dialogueKeyLocked: door.dialogueKeyLocked || "doorLocked",
        x: door.x,
        y: door.y,
        width: door.width,
        height: door.height
      });
    }
  }

  return interactables;
}


// js/data/dialogueData.js
// TEACHER-OWNED: shared dialogue used by the overworld (signs, doors, engine fallbacks).
// Students write their own lines in the `dialogue` block of their pack.js, not in this file.
const dialogueData = {
  hubSign: {
    speaker: "Sign",
    lines: [
      "Welcome to the Class Multiverse Hub.",
      "Visit student homes to explore their worlds.",
      "More districts will open in future versions."
    ]
  },

  portalNotReady: {
    speaker: "Portal",
    lines: [
      "This portal has no platformer level assigned yet.",
      "Add a `level` block to your pack.js."
    ]
  },

  lockedHome: {
    speaker: "Notice",
    lines: [
      "This home is locked for now.",
      "A student submission will unlock it in a future version."
    ]
  },

  doorLocked: {
    speaker: "Door",
    lines: ["This door is locked.", "Complete a student platformer to earn the right key."]
  },

  doorLockedYellow: {
    speaker: "Yellow Door",
    lines: ["You need the Yellow Key.", "Beat the Sample Studio platformer to earn it."]
  },

  doorUnlocked: {
    speaker: "Door",
    lines: ["You have the key!", "This passage is open for future district expansion."]
  }
};

// Pack dialogue wins over the shared table, so student keys can never collide across the class.
function getDialogueEntry(dialogueKey, pack) {
  if (!dialogueKey) {
    return null;
  }
  if (pack && pack.dialogue && pack.dialogue[dialogueKey]) {
    return pack.dialogue[dialogueKey];
  }
  return dialogueData[dialogueKey] || null;
}


// js/entities/player.js
// TEACHER-OWNED: player movement (top-down on the hub/home, side-view in platformers).
class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.speed = 2.5;
    this.facing = "down";
    this.state = "idle";
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
    this.jumpCount = 0;
  }

  updatePlatformer(level) {
    const moveSpeed = 4;
    const jumpForce = -11;
    const gravity = 0.55;
    const maxFall = 14;
    const solids = level.solids || [];
    const hazards = level.hazards || [];

    this.vx = 0;
    if (isMoveLeft()) {
      this.vx = -moveSpeed;
      this.facing = "left";
    } else if (isMoveRight()) {
      this.vx = moveSpeed;
      this.facing = "right";
    }

    this.onGround = isOnGround(this, solids);
    const canDoubleJump = typeof hasReward === "function" && hasReward("double_jump");

    if (input.isPressed("Space") || input.isPressed("ArrowUp") || input.isPressed("KeyW")) {
      if (this.onGround) {
        this.vy = jumpForce;
        this.jumpCount = 1;
      } else if (canDoubleJump && this.jumpCount < 2) {
        this.vy = jumpForce;
        this.jumpCount = 2;
      }
    }

    applyGravity(this, gravity, maxFall);
    moveWithCollision(this, this.vx, 0, solids);
    moveWithCollision(this, 0, this.vy, solids);
    this.onGround = isOnGround(this, solids);
    if (this.onGround && this.vy > 0) {
      this.vy = 0;
    }

    for (let i = 0; i < hazards.length; i++) {
      if (isColliding(this, hazards[i])) {
        // Tell the scene to reset the WHOLE attempt, including collected keys.
        return true;
      }
    }

    this.state = this.vx !== 0 || this.vy !== 0 ? "walk" : "idle";
    // Falling out of a level is a failure, not an endless fall.
    return this.y > (level.height || 640) || this.x + this.width < 0 || this.x > (level.width || 960);
  }

  updateTopDown(collisionObjects, movementBlocked) {
    if (movementBlocked) {
      this.state = "idle";
      return;
    }

    let dx = 0;
    let dy = 0;

    // Vertical input wins so the player cannot move diagonally in Version 1.
    if (isMoveUp()) {
      dy = -this.speed;
      this.facing = "up";
    } else if (isMoveDown()) {
      dy = this.speed;
      this.facing = "down";
    } else if (isMoveLeft()) {
      dx = -this.speed;
      this.facing = "left";
    } else if (isMoveRight()) {
      dx = this.speed;
      this.facing = "right";
    }

    if (dx !== 0 || dy !== 0) {
      this.state = "walk";
      moveWithCollision(this, dx, dy, collisionObjects);
    } else {
      this.state = "idle";
    }
  }

  draw(ctx, camera) {
    const camX = camera ? camera.x : 0;
    const camY = camera ? camera.y : 0;
    const screenX = this.x - camX;
    const screenY = this.y - camY;

    ctx.fillStyle = "#3a7bd5";
    ctx.fillRect(screenX, screenY, this.width, this.height);

    ctx.fillStyle = "#cce5ff";
    const indicatorSize = 8;
    let indicatorX = screenX + (this.width - indicatorSize) / 2;
    let indicatorY = screenY + (this.height - indicatorSize) / 2;

    if (this.facing === "up") {
      indicatorY = screenY;
    } else if (this.facing === "down") {
      indicatorY = screenY + this.height - indicatorSize;
    } else if (this.facing === "left") {
      indicatorX = screenX;
    } else if (this.facing === "right") {
      indicatorX = screenX + this.width - indicatorSize;
    }

    ctx.fillRect(indicatorX, indicatorY, indicatorSize, indicatorSize);
  }
}


// js/entities/interactable.js
// TEACHER-OWNED: objects the player can press E on (homes, NPCs, portals, etc.).
const INTERACTABLE_TYPES = {
  HOME_ENTRANCE: "homeEntrance",
  SIGN: "sign",
  NPC: "npc",
  PORTAL: "portal",
  EXIT: "exit",
  SAVE_POINT: "savePoint",
  SUBMIT_POINT: "submitPoint",
  COLORED_DOOR: "coloredDoor"
};

function getInteractionBox(player) {
  return {
    x: player.x - 4,
    y: player.y - 4,
    width: player.width + 8,
    height: player.height + 8
  };
}

function findClosestInteractable(player, interactables) {
  const box = getInteractionBox(player);
  let closest = null;
  let closestDistance = Infinity;

  for (let i = 0; i < interactables.length; i++) {
    const item = interactables[i];
    if (isColliding(box, item)) {
      const centerX = item.x + item.width / 2;
      const centerY = item.y + item.height / 2;
      const playerCenterX = player.x + player.width / 2;
      const playerCenterY = player.y + player.height / 2;
      const distance =
        Math.abs(centerX - playerCenterX) + Math.abs(centerY - playerCenterY);

      if (distance < closestDistance) {
        closestDistance = distance;
        closest = item;
      }
    }
  }

  return closest;
}


// js/engine/sceneManager.js
// TEACHER-OWNED: only one scene is active at a time (title, overworld, home, platformer).
// A scene that throws is quarantined instead of freezing the game for everyone else.
const sceneErrorInfo = {
  sceneName: "",
  message: ""
};

function describeSceneError(err) {
  if (!err) {
    return "Unknown error";
  }
  return err.message ? err.message : String(err);
}

const sceneErrorScene = {
  name: "__sceneError",

  create() {},

  update() {
    if (input.isPressed("Enter") || input.isPressed("Escape")) {
      sceneManager.changeSceneImmediate(sceneManager.fallbackSceneName());
    }
  },

  draw(ctx) {
    ctx.fillStyle = "#0d0d1a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#e74c3c";
    ctx.font = "24px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("This world is under construction", canvas.width / 2, 200);

    ctx.fillStyle = "#ffffff";
    ctx.font = "15px monospace";
    ctx.fillText(sceneErrorInfo.sceneName, canvas.width / 2, 250);
    ctx.fillText(sceneErrorInfo.message.slice(0, 70), canvas.width / 2, 290);
    ctx.fillText("Press F3 for the pack report, F12 for the console.", canvas.width / 2, 350);
    ctx.fillText("Press Enter to go back.", canvas.width / 2, 390);
  },

  exit() {}
};

const sceneManager = {
  scenes: {},
  currentScene: null,
  brokenScenes: {},

  register(scene) {
    this.scenes[scene.name] = scene;
  },

  changeScene(sceneName) {
    if (transition.active) {
      return;
    }
    startTransition(sceneName);
  },

  fallbackSceneName() {
    if (!this.brokenScenes.overworld && this.scenes.overworld) {
      return "overworld";
    }
    return "title";
  },

  quarantine(sceneName, err) {
    const message = describeSceneError(err);
    console.error("Scene '" + sceneName + "' was disabled after an error:", err);
    this.brokenScenes[sceneName] = message;
    this.showSceneError(sceneName, message);
  },

  showSceneError(sceneName, message) {
    sceneErrorInfo.sceneName = sceneName;
    sceneErrorInfo.message = message;
    this.currentScene = sceneErrorScene;
    gameState.currentScene = sceneErrorScene.name;
  },

  changeSceneImmediate(sceneName) {
    const nextScene = this.scenes[sceneName];
    if (!nextScene) {
      console.warn("Scene not found:", sceneName);
      return;
    }

    if (this.brokenScenes[sceneName]) {
      this.showSceneError(sceneName, this.brokenScenes[sceneName]);
      return;
    }

    if (this.currentScene && this.currentScene.exit) {
      try {
        this.currentScene.exit();
      } catch (err) {
        console.warn("Scene '" + this.currentScene.name + "' failed to exit cleanly:", err);
      }
    }

    this.currentScene = nextScene;
    gameState.currentScene = sceneName;

    if (nextScene.create) {
      try {
        nextScene.create();
      } catch (err) {
        this.quarantine(sceneName, err);
      }
    }
  },

  update(deltaTime) {
    if (!this.currentScene || !this.currentScene.update) {
      return;
    }
    try {
      this.currentScene.update(deltaTime);
    } catch (err) {
      this.handleActiveSceneError(err);
    }
  },

  draw(ctx) {
    if (!this.currentScene || !this.currentScene.draw) {
      return;
    }
    try {
      this.currentScene.draw(ctx);
    } catch (err) {
      this.handleActiveSceneError(err);
    }
  },

  handleActiveSceneError(err) {
    if (this.currentScene === sceneErrorScene) {
      console.error("Error screen failed:", err);
      return;
    }
    this.quarantine(this.currentScene.name, err);
  }
};


// js/scenes/studentGameScene.js
// TEACHER-OWNED: shared game scene for platformer, adventure, arena and sports levels.
// Each call creates independent attempt state. All modes share objective/reward rules.
// Students customize pack.js; they do not need to copy or change these engine functions.
function createStudentGameScene(mode) {
return {
  name: mode,
  level: null,
  player: null,
  pendingLevelId: null,
  pendingRewardId: null,
  returnScene: "overworld",
  completed: false,
  progress: null,
  combat: null,
  challenge: null,
  basketball: null,
  soccer: null,
  football: null,
  ranch: null,
  shooter: null,
  pursuit: null,

  create() {
    const levelId = this.pendingLevelId;
    this.level = getStudentLevel(levelId);
    if (!this.level || (this.level.mode || "platformer") !== mode) {
      console.warn("Missing level or wrong game mode:", levelId);
      sceneManager.changeSceneImmediate("overworld");
      return;
    }
    this.progress = createLevelProgress();
    this.shooter = this.level.shooter ? createShooter(this.level) : null;
    this.pursuit = this.level.pursuit ? createPursuit(this.level) : null;
    this.combat = this.level.combat ? createArenaCombat(this.level) : null;
    this.challenge = mode === "sports" ? createSkillChallenge(this.level) : null;
    this.basketball = mode === "basketball" ? createBasketball(this.level) : null;
    this.soccer = mode === "soccer" ? createSoccer(this.level) : null;
    this.football = mode === "football" ? createFootball(this.level) : null;
    this.ranch = mode === "ranch" ? createRanch(this.level) : null;
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    if(this.shooter || (this.combat && mode === "platformer")) this.player.facing="right";
    this.player.vx = 0;
    this.player.vy = 0;
    this.player.onGround = false;
    this.player.jumpCount = 0;
    this.completed = false;
    gameState.currentScene = mode;
    if (typeof logEvent === "function") {
      logEvent("started_" + mode, levelId, { mode: mode });
    }
  },

  update(deltaTime) {
    if (isTransitionBlockingInput()) return;
    if (input.isPressed("Escape")) {
      sceneManager.changeScene(this.returnScene || "overworld");
      return;
    }
    if (input.isPressed("KeyR")) {
      this.restartAttempt();
      return;
    }
    // Reading a clue/NPC pauses this attempt, including enemies and countdowns.
    // E/Enter closes the message; that press never triggers a second interaction.
    if(this.progress.dialogue){
      if(input.isPressed("KeyE") || input.isPressed("Enter"))this.progress.dialogue=null;
      return;
    }
    if(this.ranch){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      if(this.ranch.won&&input.isPressed("Enter")){this.completeLevel();return;}
      updateRanch(this.level,this.ranch,seconds,{
        up:input.isDown("ArrowUp")||input.isDown("KeyW"),down:input.isDown("ArrowDown")||input.isDown("KeyS"),
        left:input.isDown("ArrowLeft")||input.isDown("KeyA"),right:input.isDown("ArrowRight")||input.isDown("KeyD"),
        start:input.isPressed("Enter"),catch:input.isPressed("Space")
      });
      return;
    }
    if(this.football){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      // Confirm an existing win before updating; starting a play never also confirms its result.
      if(this.football.won&&input.isPressed("Enter")){this.completeLevel();return;}
      updateFootball(this.level,this.football,seconds,{
        up:input.isDown("ArrowUp")||input.isDown("KeyW"),down:input.isDown("ArrowDown")||input.isDown("KeyS"),
        left:input.isDown("ArrowLeft")||input.isDown("KeyA"),right:input.isDown("ArrowRight")||input.isDown("KeyD"),
        sprint:input.isDown("Space"),start:input.isPressed("Enter")
      });
      return;
    }
    if(this.soccer){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      updateSoccer(this.level,this.soccer,seconds,{
        up:input.isDown("ArrowUp")||input.isDown("KeyW"),down:input.isDown("ArrowDown")||input.isDown("KeyS"),
        left:input.isDown("ArrowLeft")||input.isDown("KeyA"),right:input.isDown("ArrowRight")||input.isDown("KeyD"),
        aimUp:input.isDown("KeyI"),aimDown:input.isDown("KeyK"),weaker:input.isDown("KeyJ"),stronger:input.isDown("KeyL"),kick:input.isPressed("Space")
      });
      if(this.soccer.won&&input.isPressed("Enter"))this.completeLevel();
      return;
    }
    if(this.basketball){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      updateBasketball(this.level,this.basketball,seconds,{
        up:input.isDown("ArrowUp")||input.isDown("KeyW"),down:input.isDown("ArrowDown")||input.isDown("KeyS"),
        left:input.isDown("ArrowLeft")||input.isDown("KeyA"),right:input.isDown("ArrowRight")||input.isDown("KeyD"),
        call:input.isPressed("KeyE"),pass1:input.isPressed("Digit1"),pass2:input.isPressed("Digit2"),
        shoot:input.isPressed("Space")||input.pointerPressed,roster:input.isPressed("Tab")
      });
      if(this.basketball.won&&input.isPressed("Enter"))this.completeLevel();
      return;
    }
    if (this.challenge) {
      const seconds = Number.isFinite(deltaTime) ? Math.max(0,Math.min(deltaTime/1000,0.05)) : 1/60;
      updateSkillChallenge(this.level,this.challenge,seconds,{
        up:input.isPressed("ArrowUp") || input.isPressed("KeyW"),
        down:input.isPressed("ArrowDown") || input.isPressed("KeyS"),
        left:input.isPressed("ArrowLeft") || input.isPressed("KeyA"),
        right:input.isPressed("ArrowRight") || input.isPressed("KeyD"),
        shoot:input.isPressed("Space")
      });
      // Show the final score until Enter confirms the win. Esc never awards a result.
      if (this.challenge.won && input.isPressed("Enter")) this.completeLevel();
      return;
    }
    // A defeated player can only restart or leave. No movement or reward can slip through.
    if ((this.combat && this.combat.defeated) || (this.shooter && this.shooter.defeated) || (this.pursuit && this.pursuit.defeated)) return;
    // Closed doors participate in the same collision system as platforms.
    // Make a temporary level view; never mutate the student's saved design.
    const movementLevel = Object.assign({}, this.level, {
      solids: (this.level.solids || []).concat(getClosedLevelDoors(this.level, this.progress))
    });
    const hiding = this.pursuit && pursuitHidden(this.level,this.player,input.isDown("KeyH"));
    if (!hiding && this.updateMovement(movementLevel)) {
      this.restartAttempt();
      return;
    }
    if (this.combat) {
      // Combat timers use seconds; cap long frame gaps so returning to a tab is safe.
      const seconds = Number.isFinite(deltaTime) ? Math.max(0, Math.min(deltaTime / 1000, 0.05)) : 1 / 60;
      updateArenaCombat(this.level, this.combat, this.player, movementLevel.solids, seconds,
        input.isPressed("KeyJ") || (mode !== "platformer" && input.isPressed("Space")));
      if (this.combat.defeated) return;
    }
    if(this.shooter){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      updateShooter(this.level,this.shooter,this.player,movementLevel.solids,seconds,{
        fire:input.isDown("KeyF"),aimUp:input.isDown("KeyI"),aimLeft:input.isDown("KeyJ"),
        aimDown:input.isDown("KeyK"),aimRight:input.isDown("KeyL")
      });
      if(this.shooter.defeated)return;
    }
    if(this.pursuit){
      const seconds=Number.isFinite(deltaTime)?Math.max(0,Math.min(deltaTime/1000,0.05)):1/60;
      updatePursuit(this.level,this.pursuit,this.player,movementLevel.solids,seconds,{hide:input.isDown("KeyH"),stun:input.isPressed("KeyQ")});
      if(this.pursuit.defeated)return;
    }
    collectLevelItems(this.level, this.progress, this.player);
    if(this.level.interactions && input.isPressed("KeyE")){
      const target = nearestQuestInteraction(this.level,this.progress,this.player);
      if(target){activateQuestInteraction(this.level,this.progress,target);return;}
    }
    const goal = this.level.goal;
    if (
      !this.completed && (!this.combat || this.combat.cleared) && (!this.shooter || this.shooter.cleared) &&
      areLevelRequirementsMet(this.level, this.progress, goal.requires) &&
      isColliding(this.player, goal)
    ) {
      this.completeLevel();
    }
  },

  // Shared by every mode: one completion record, one reward, then the owning home.
  completeLevel() {
    if (this.completed) return;
    this.completed = true;
    const firstClear = !isLevelCompleted(this.level.id);
    markLevelCompleted(this.level.id);
    const rewardId = this.pendingRewardId || this.level.rewardId;
    if (rewardId) {
      unlockReward(rewardId);
    }
    if (firstClear) {
      awardLevelCoins();
    }
    if (typeof logEvent === "function") {
      logEvent("completed_level", this.level.id, { rewardId: rewardId, coins: firstClear ? LEVEL_COMPLETE_COINS : 0 });
    }
    saveGameProgress();
    sceneManager.changeScene(this.returnScene || "overworld");
  },

  // Only movement differs. A top-down player walks in four directions without gravity.
  updateMovement(level) {
    if (mode === "platformer") return this.player.updatePlatformer(level);
    this.player.updateTopDown(level.solids, false);
    // The first template is one screen. Bounds remain solid even without border tiles.
    this.player.x = Math.max(0, Math.min(level.width - this.player.width, this.player.x));
    this.player.y = Math.max(0, Math.min(level.height - this.player.height, this.player.y));
    return (level.hazards || []).some(hazard => isColliding(this.player, hazard));
  },

  // R, hazards and falling all restart temporary progress. Saved rewards stay saved.
  restartAttempt() {
    this.progress = createLevelProgress();
    this.shooter = this.level.shooter ? createShooter(this.level) : null;
    this.pursuit = this.level.pursuit ? createPursuit(this.level) : null;
    this.combat = this.level.combat ? createArenaCombat(this.level) : null;
    this.challenge = mode === "sports" ? createSkillChallenge(this.level) : null;
    this.basketball = mode === "basketball" ? createBasketball(this.level) : null;
    this.soccer = mode === "soccer" ? createSoccer(this.level) : null;
    this.football = mode === "football" ? createFootball(this.level) : null;
    this.ranch = mode === "ranch" ? createRanch(this.level) : null;
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    if(this.shooter || (this.combat && mode === "platformer")) this.player.facing="right";
    this.completed = false;
  },

  draw(ctx) {
    if(this.ranch){drawRanch(ctx,this.level,this.ranch);return;}
    if(this.football){drawFootball(ctx,this.level,this.football);return;}
    if(this.soccer){drawSoccer(ctx,this.level,this.soccer);return;}
    if(this.basketball){drawBasketball(ctx,this.level,this.basketball);return;}
    if (this.challenge) {
      drawSkillChallenge(ctx,this.level,this.challenge);
      drawDebugOverlay(ctx,{sceneName:this.name,playerX:this.level.spawn.x,playerY:this.level.spawn.y,cameraX:0,cameraY:0,collisionCount:0,homeCount:homeRegistry.length});
      return;
    }
    ctx.fillStyle = "#1a1a2e";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const solids = this.level.solids || [];
    ctx.fillStyle = "#5d4e37";
    for (let i = 0; i < solids.length; i++) {
      const s = solids[i];
      ctx.fillRect(s.x, s.y, s.width, s.height);
    }

    const hazards = this.level.hazards || [];
    ctx.fillStyle = "#c0392b";
    for (let h = 0; h < hazards.length; h++) {
      const hz = hazards[h];
      ctx.fillRect(hz.x, hz.y, hz.width, hz.height);
    }

    // Items disappear after pickup; open doors are outlines instead of solid walls.
    ctx.save();
    ctx.font = "13px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    for (const item of this.level.collectibles || []) {
      if (!this.progress.collected.has(item.id) && (!item.revealBy || this.progress.interacted.has(item.revealBy))) {
        ctx.fillStyle = "#5eead4";
        ctx.fillRect(item.x, item.y, item.width, item.height);
        ctx.fillStyle = "white";
        ctx.fillText(item.label || item.id, item.x, item.y - 3);
      }
    }
    for (const door of this.level.doors || []) {
      const open = areLevelRequirementsMet(this.level, this.progress, door.requires);
      ctx.fillStyle = "#a78bfa";
      ctx.strokeStyle = "#a78bfa";
      if (open) ctx.strokeRect(door.x, door.y, door.width, door.height);
      else ctx.fillRect(door.x, door.y, door.width, door.height);
      ctx.fillStyle = "white";
      ctx.fillText((door.label || door.id) + (open ? " (open)" : " (locked)"), door.x, door.y - 3);
    }
    ctx.restore();
    const goalOpen = (!this.combat || this.combat.cleared) && (!this.shooter || this.shooter.cleared) && areLevelRequirementsMet(this.level, this.progress, this.level.goal.requires);
    ctx.fillStyle = goalOpen ? "#f39c12" : "#64748b";
    ctx.fillRect(
      this.level.goal.x,
      this.level.goal.y,
      this.level.goal.width,
      this.level.goal.height
    );

    // The light marker shows which direction the character faces.
    this.player.draw(ctx);

    drawLevelObjectives(ctx, this.level, this.progress);
    if (this.combat) drawArenaCombat(ctx, this.level, this.combat, this.player);
    if(this.shooter)drawShooter(ctx,this.level,this.shooter,this.player);
    if(this.pursuit)drawPursuit(ctx,this.level,this.pursuit,this.player);
    drawInteractionPrompt(ctx, ((this.combat && this.combat.defeated) || (this.shooter && this.shooter.defeated) || (this.pursuit && this.pursuit.defeated) ? "Defeated" : goalOpen ? "Reach the exit" : this.shooter ? "Clear targets and tasks" : this.combat ? "Clear enemies and tasks" : "Complete tasks") + " | R: restart | Esc: home");

    if(this.level.interactions)drawQuestInteractions(ctx,this.level,this.progress,this.player);
    drawDebugOverlay(ctx, {
      sceneName: this.name,
      playerX: this.player.x,
      playerY: this.player.y,
      cameraX: 0,
      cameraY: 0,
      collisionCount: solids.length,
      homeCount: homeRegistry.length
    });
  },

  exit() {
    this.pendingLevelId = null;
    this.pendingRewardId = null;
    this.progress = null;
    this.combat = null;
    this.challenge = null;
    this.basketball = null;
    this.soccer = null;
    this.football = null;
    this.ranch = null;
    this.shooter = null;
    this.pursuit = null;
  }
};

}


// js/scenes/platformerScene.js
// TEACHER-OWNED: keep the original scene name for existing student packs.
// The shared scene uses gravity and jumping when its mode is "platformer".
const platformerScene = createStudentGameScene("platformer");


// js/scenes/topdownScene.js
// TEACHER-OWNED: the same objectives, doors, rewards and restart rules,
// with four-direction walking instead of platformer gravity and jumping.
const topdownScene = createStudentGameScene("topdown");


// js/scenes/arenaScene.js
// TEACHER-OWNED: walking plus combat, with the same return/reward rules as other modes.
const arenaScene = createStudentGameScene("arena");


// js/scenes/sportsScene.js
// TEACHER-OWNED: shooting challenge with the shared completion, save and home-return rules.
const sportsScene = createStudentGameScene("sports");


// js/scenes/basketballScene.js
// TEACHER-OWNED: bird's-eye team basketball, separate from the free-throw activity.
const basketballScene=createStudentGameScene("basketball");


// js/scenes/soccerScene.js
// The shared scene handles retry, home routing and once-only saved rewards.
const soccerScene = createStudentGameScene("soccer");


// js/scenes/footballScene.js
// The shared scene handles retries, saved rewards, and returning to this student's home.
const footballScene = createStudentGameScene("football");


// js/scenes/ranchScene.js
// Use the shared scene for home routing, retry, saved rewards and clean re-entry.
const ranchScene = createStudentGameScene("ranch");


// js/scenes/homeSceneTemplate.js
// TEACHER-OWNED: turns a student pack (js/students/<id>/pack.js) into a playable home.
// Students should not edit this file — copy the sample pack instead.
function clampSpawnTile(value, fallback, max) {
  if (typeof value !== "number" || !isFinite(value)) {
    return fallback;
  }
  return Math.min(Math.max(1, Math.round(value)), max);
}

function buildRoomFromConfig(homeConfig) {
  const config = homeConfig || {};
  const tileSize = config.tileSize > 0 ? config.tileSize : 32;
  const width = Math.max(5, config.width > 0 ? config.width : 20);
  const height = Math.max(5, config.height > 0 ? config.height : 12);
  const ground = [];
  const collision = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const isBorder = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      ground.push(isBorder ? 6 : 2);
      collision.push(isBorder ? 6 : 0);
    }
  }

  const spawnTile = config.spawnTile || {};
  const spawnX = clampSpawnTile(spawnTile.x, Math.floor(width / 2), width - 2);
  const spawnY = clampSpawnTile(spawnTile.y, Math.floor(height / 2), height - 2);

  return {
    tileSize: tileSize,
    width: width,
    height: height,
    pixelWidth: width * tileSize,
    pixelHeight: height * tileSize,
    layers: { ground: ground, collision: collision },
    spawn: {
      x: spawnX * tileSize + 2,
      y: spawnY * tileSize + 2
    }
  };
}

function buildInteractablesFromConfig(homeConfig, manifest) {
  const config = homeConfig || {};
  const tileSize = config.tileSize > 0 ? config.tileSize : 32;
  const source = Array.isArray(config.interactables) ? config.interactables : [];
  const list = [];

  for (let i = 0; i < source.length; i++) {
    const item = source[i];
    if (!item || typeof item.tileX !== "number" || typeof item.tileY !== "number") {
      continue;
    }

    const base = {
      id: item.id || manifest.id + "_item_" + i,
      name: item.name || item.type,
      x: item.tileX * tileSize,
      y: item.tileY * tileSize,
      width: item.width > 0 ? item.width : 32,
      height: item.height > 0 ? item.height : 32
    };

    if (item.type === "npc") {
      list.push({
        type: INTERACTABLE_TYPES.NPC,
        dialogueKey: item.dialogueKey,
        worldId: manifest.id,
        ...base
      });
    } else if (item.type === "portal") {
      list.push({
        type: INTERACTABLE_TYPES.PORTAL,
        levelId: item.levelId || item.platformerLevelId || manifest.levelId || manifest.platformerLevelId,
        rewardId: manifest.rewardId,
        worldId: manifest.id,
        ...base
      });
    } else if (item.type === "exit") {
      list.push({
        type: INTERACTABLE_TYPES.EXIT,
        ...base
      });
    } else if (item.type === "savePoint") {
      list.push({
        type: INTERACTABLE_TYPES.SAVE_POINT,
        worldId: manifest.id,
        ...base
      });
    } else if (item.type === "submitPoint") {
      list.push({
        type: INTERACTABLE_TYPES.SUBMIT_POINT,
        worldId: manifest.id,
        submissionType: item.submissionType || "full",
        ...base
      });
    }
  }

  return list;
}

function createHomeScene(pack) {
  const manifest = pack.manifest;
  const sceneName = "home_" + manifest.id;

  return {
    name: sceneName,
    pack: pack,
    room: null,
    player: null,
    collisionObjects: [],
    interactables: [],
    roomOffset: { x: 0, y: 0 },
    currentInteractable: null,
    dialogue: { active: false, key: null, lineIndex: 0 },
    lastSaveMessage: "",
    hasExit: false,

    create() {
      this.room = buildRoomFromConfig(pack.home);
      this.collisionObjects = buildCollisionFromMap(this.room);
      this.player = new Player(this.room.spawn.x, this.room.spawn.y);
      this.interactables = buildInteractablesFromConfig(pack.home, manifest);
      this.hasExit = this.interactables.some(function (item) {
        return item.type === INTERACTABLE_TYPES.EXIT;
      });
      this.roomOffset.x = (canvas.width - this.room.pixelWidth) / 2;
      this.roomOffset.y = (canvas.height - this.room.pixelHeight) / 2;
      this.lastSaveMessage = "";
      gameState.currentScene = sceneName;
    },

    resolveDialogue(dialogueKey) {
      return getDialogueEntry(dialogueKey, pack);
    },

    openDialogue(dialogueKey) {
      this.dialogue.active = true;
      this.dialogue.key = dialogueKey;
      this.dialogue.lineIndex = 0;
    },

    closeDialogue() {
      this.dialogue.active = false;
      this.dialogue.key = null;
      this.dialogue.lineIndex = 0;
    },

    updateDialogue() {
      const data = this.resolveDialogue(this.dialogue.key);
      if (!data) {
        this.closeDialogue();
        return;
      }
      if (input.isPressed("Escape")) {
        this.closeDialogue();
        return;
      }
      if (input.isPressed("Enter") || input.isPressed("KeyE")) {
        this.dialogue.lineIndex += 1;
        if (this.dialogue.lineIndex >= data.lines.length) {
          this.closeDialogue();
        }
      }
    },

    handleInteract(interactable) {
      if (interactable.type === INTERACTABLE_TYPES.EXIT) {
        sceneManager.changeScene(typeof window !== "undefined" && window.FVGD_STANDALONE ? "standaloneMenu" : "overworld");
        return;
      }
      if (interactable.type === INTERACTABLE_TYPES.PORTAL) {
        const level = getStudentLevel(interactable.levelId);
        if (level) {
          // Read the mode from the level, so one home portal supports either template.
          const gameScene = level.mode === "ranch" ? ranchScene : level.mode === "football" ? footballScene : level.mode === "soccer" ? soccerScene : level.mode === "basketball" ? basketballScene : level.mode === "sports" ? sportsScene : level.mode === "arena" ? arenaScene : level.mode === "topdown" ? topdownScene : platformerScene;
          gameScene.pendingRewardId = interactable.rewardId || manifest.rewardId;
          gameScene.pendingLevelId = interactable.levelId;
          gameScene.returnScene = sceneName;
          sceneManager.changeScene(gameScene.name);
        } else if (interactable.dialogueKey) {
          this.openDialogue(interactable.dialogueKey);
        } else {
          this.openDialogue("portalNotReady");
        }
        return;
      }
      if (interactable.type === INTERACTABLE_TYPES.SAVE_POINT) {
        saveGameProgress();
        this.lastSaveMessage = "Game saved!";
        if (typeof logEvent === "function") {
          logEvent("save", interactable.worldId || manifest.id, {});
        }
        return;
      }
      if (interactable.type === INTERACTABLE_TYPES.SUBMIT_POINT) {
        if (typeof window !== "undefined" && window.FVGD_STANDALONE) {
          this.lastSaveMessage = "Local copy: share your project folder with your teacher.";
        } else if (typeof submitWorldForReview === "function") {
          submitWorldForReview(manifest, "full");
          this.lastSaveMessage = "Submitted for teacher review!";
        } else {
          this.lastSaveMessage = "Submit (connect Supabase to sync)";
        }
        return;
      }
      if (interactable.type === INTERACTABLE_TYPES.NPC && interactable.dialogueKey) {
        this.openDialogue(interactable.dialogueKey);
      }
    },

    update() {
      if (isTransitionBlockingInput()) {
        return;
      }
      if (this.dialogue.active) {
        this.updateDialogue();
        return;
      }
      // Safety net for a home that forgot its exit tile.
      if (!this.hasExit && input.isPressed("Escape")) {
        sceneManager.changeScene(typeof window !== "undefined" && window.FVGD_STANDALONE ? "standaloneMenu" : "overworld");
        return;
      }
      this.player.updateTopDown(this.collisionObjects, false);
      this.currentInteractable = findClosestInteractable(this.player, this.interactables);
      if (this.currentInteractable && input.isPressed("KeyE")) {
        this.handleInteract(this.currentInteractable);
      }
      if (this.lastSaveMessage) {
        this._saveMsgTimer = (this._saveMsgTimer || 0) + 1;
        if (this._saveMsgTimer > 120) {
          this.lastSaveMessage = "";
          this._saveMsgTimer = 0;
        }
      }
    },

    draw(ctx) {
      ctx.fillStyle = "#0d0d1a";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const ox = this.roomOffset.x;
      const oy = this.roomOffset.y;
      const layer = this.room.layers.ground;
      const tileSize = this.room.tileSize;

      for (let y = 0; y < this.room.height; y++) {
        for (let x = 0; x < this.room.width; x++) {
          const tileId = layer[y * this.room.width + x];
          const color = getTileColor(tileId);
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(ox + x * tileSize, oy + y * tileSize, tileSize, tileSize);
        }
      }

      for (let i = 0; i < this.interactables.length; i++) {
        const item = this.interactables[i];
        let color = "#cccccc";
        if (item.type === INTERACTABLE_TYPES.NPC) color = "#f1c40f";
        else if (item.type === INTERACTABLE_TYPES.PORTAL) color = "#8e44ad";
        else if (item.type === INTERACTABLE_TYPES.EXIT) color = "#e74c3c";
        else if (item.type === INTERACTABLE_TYPES.SAVE_POINT) color = "#2ecc71";
        else if (item.type === INTERACTABLE_TYPES.SUBMIT_POINT) color = "#1abc9c";
        ctx.fillStyle = color;
        ctx.fillRect(ox + item.x, oy + item.y, item.width, item.height);
      }

      const px = ox + this.player.x;
      const py = oy + this.player.y;
      ctx.fillStyle = "#3a7bd5";
      ctx.fillRect(px, py, this.player.width, this.player.height);

      if (this.currentInteractable && !this.dialogue.active) {
        let prompt = "Press E to interact";
        const t = this.currentInteractable.type;
        if (t === INTERACTABLE_TYPES.EXIT) prompt = typeof window !== "undefined" && window.FVGD_STANDALONE ? "Press E for the game menu" : "Press E to exit to overworld";
        else if (t === INTERACTABLE_TYPES.NPC) prompt = "Press E to talk to " + this.currentInteractable.name;
        else if (t === INTERACTABLE_TYPES.PORTAL) prompt = "Press E to enter your game";
        else if (t === INTERACTABLE_TYPES.SAVE_POINT) prompt = "Press E to save game";
        else if (t === INTERACTABLE_TYPES.SUBMIT_POINT) prompt = "Press E to submit for review";
        drawInteractionPrompt(ctx, prompt);
      } else if (!this.hasExit && !this.dialogue.active) {
        drawInteractionPrompt(ctx, "No exit placed in this home — press Esc to leave");
      }

      if (this.lastSaveMessage) {
        drawInteractionPrompt(ctx, this.lastSaveMessage);
      }

      if (this.dialogue.active) {
        const data = this.resolveDialogue(this.dialogue.key);
        if (data) {
          drawDialogueBox(ctx, data.speaker, data.lines[this.dialogue.lineIndex]);
        }
      }

      drawDebugOverlay(ctx, {
        sceneName: this.name,
        playerX: this.player.x,
        playerY: this.player.y,
        cameraX: 0,
        cameraY: 0,
        collisionCount: this.collisionObjects.length,
        homeCount: homeRegistry.length
      });
    },

    // Dialogue must not stay open when this home is entered again.
    exit() { this.closeDialogue(); }
  };
}

function registerStudentHomeScenes() {
  for (let i = 0; i < studentManifests.length; i++) {
    const pack = studentManifests[i];
    try {
      sceneManager.register(createHomeScene(pack));
    } catch (err) {
      console.error("Could not register home scene for '" + pack.manifest.id + "':", err);
    }
  }
}


// js/engine/gameLoop.js
// TEACHER-OWNED: one animation frame — update the active scene, then draw it.
// The frame is wrapped so a bad pack can never stop the loop from rescheduling.
let lastTime = 0;
let frameErrorCount = 0;
const MAX_FRAME_ERRORS_LOGGED = 10;

function gameLoop(timestamp) {
  try {
    runFrame(timestamp);
  } catch (err) {
    frameErrorCount += 1;
    if (frameErrorCount <= MAX_FRAME_ERRORS_LOGGED) {
      console.error("Frame error (game keeps running):", err);
      if (frameErrorCount === MAX_FRAME_ERRORS_LOGGED) {
        console.error("Further frame errors will not be logged.");
      }
    }
  }

  requestAnimationFrame(gameLoop);
}

function runFrame(timestamp) {
  const deltaTime = timestamp - lastTime;
  lastTime = timestamp;

  updateDebugStats(deltaTime);
  handleDebugInput();

  updateTransition();

  if (!isTransitionBlockingInput()) {
    sceneManager.update(deltaTime);
  }

  draw();
  input.update();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sceneManager.draw(ctx);
  drawTransition(ctx);
  drawPackReport(ctx);
}

