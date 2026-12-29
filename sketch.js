// Pac-Man
// Dhyan Patel
// Date
//
// Extra for Experts:
// - describe what you did to take this project "above and beyond"

// Default row and col of pacman
const PACMAN_DEFAULT_ROW = 15;
const PACMAN_DEFAULT_COL = 9;

// Default row and col of all ghosts
const GHOST_SPAWNS = {
  blinky : {row: 8, col: 9},
  pinky: {row: 9, col: 9},
  inky: {row: 9, col: 8},
  clyde: {row: 9, col: 10},
}

// Offset for drawing ghosts house gate
const HOUSE_GATE_OFF_SET = 1;

// Tunnel row and boundary thresholds and both points
const LEFT_TUNNEL_BOUND = 2; // Col 0, 1, 2 fall inside tunnel bound for ghosts
const RIGHT_TUNNEL_BOUND = 16; // Col 16, 17, 18 fall inside tunnel bound for ghosts
const TUNNEL_ROW = 9;
const LEFT_TUNNEL_POINT = -1;
const RIGHT_TUNNEL_POINT = 19;

// Maze and Collision setup
let maze;
let collisionManager;

// Characters
let pacman;
let blinky;
let pinky;

let gameState = "START_MENU";
let gameStartTime;

// Character Assets Objects
// For all the assets keep this in mind: when you see numsFrame it is the base number of images in a sprite sheet and when you see something added to numsFrame that refers to the specific image for example; numsFrameDeathNError in pacmanAssets refer to death and error image frames not the other images and the numsFrame in pacmanAssets refer to all other image that has not been specified.
// Pickups Assets
let pickups = {
  cherry: null,
  pacpill: null,
  powerpill: null,
};

// Eye Assets
let eyeAssets = {
  down: null,
  left: null,
  right: null,
  up: null,
  numsFrame: 2,
};

// Scared Assets
let scaredAssets = {
  blue: null,
  white: null,
  numsFrame: 2,
};

// Pac-Man Assets
let pacmanAssets = {
  arrowDown: null,
  arrowLeft: null,
  arrowRight: null,
  arrowUp: null,
  death: null,
  down: null,
  error: null,
  left: null,
  right: null,
  up: null,
  numsFrameDeathNError: 12,
  numsFrame: 4,
};

// Ghosts
// Blinky Assets
let blinkyAssets = {
  downAngry: null,
  downAnnoyed: null,
  down: null,
  leftAngry: null,
  leftAnnoyed: null,
  left: null,
  rightAngry: null,
  rightAnnoyed: null,
  right: null,
  upAngry: null,
  upAnnoyed: null,
  up: null,
  numsFrame: 2,
};

// Clyde Assets
let clydeAssets = {
  down: null,
  left: null,
  right: null,
  up: null,
  numsFrame: 2,
};

// Inky Assets
let inkyAssets = {
  down: null,
  left: null,
  right: null,
  up: null,
  numsFrame: 2,
};

// Pinky Assets
let pinkyAssets = {
  down: null,
  left: null,
  right: null,
  up: null,
  numsFrame: 2,
};

// Preload Images
async function preLoadImages() {
  pickups.cherry = await loadImage("assets/pickups/cherry.png");
  pickups.pacpill = await loadImage("assets/pickups/pacpill.png");
  pickups.powerpill = await loadImage("assets/pickups/powerpill.png");

  eyeAssets.down = await loadImage("assets/character/ghosts/eyes_down.png");
  eyeAssets.left = await loadImage("assets/character/ghosts/eyes_left.png");
  eyeAssets.right = await loadImage("assets/character/ghosts/eyes_right.png");
  eyeAssets.up = await loadImage("assets/character/ghosts/eyes_up.png");

  scaredAssets.blue = await loadImage("assets/character/ghosts/scared_blue.png");
  scaredAssets.white = await loadImage("assets/character/ghosts/scared_white.png");

  // Character
  pacmanAssets.arrowDown = await loadImage("assets/character/pac-man/arrow_down.png");
  pacmanAssets.arrowLeft = await loadImage("assets/character/pac-man/arrow_left.png");
  pacmanAssets.arrowRight = await loadImage("assets/character/pac-man/arrow_right.png");
  pacmanAssets.arrowUp = await loadImage("assets/character/pac-man/arrow_up.png");
  pacmanAssets.death = await loadImage("assets/character/pac-man/pacman_death.png");
  pacmanAssets.down = await loadImage("assets/character/pac-man/pacman_down.png");
  pacmanAssets.error = await loadImage("assets/character/pac-man/pacman_error.png");
  pacmanAssets.left = await loadImage("assets/character/pac-man/pacman_left.png");
  pacmanAssets.right = await loadImage("assets/character/pac-man/pacman_right.png");
  pacmanAssets.up = await loadImage("assets/character/pac-man/pacman_up.png");

  // Ghosts
  // Blinky
  blinkyAssets.downAngry = await loadImage("assets/character/ghosts/blinky/blinky_down_angry.png");
  blinkyAssets.downAnnoyed = await loadImage("assets/character/ghosts/blinky/blinky_down_annoyed.png");
  blinkyAssets.down = await loadImage("assets/character/ghosts/blinky/blinky_down.png");
  blinkyAssets.leftAngry = await loadImage("assets/character/ghosts/blinky/blinky_left_angry.png");
  blinkyAssets.leftAnnoyed = await loadImage("assets/character/ghosts/blinky/blinky_left_annoyed.png");
  blinkyAssets.left = await loadImage("assets/character/ghosts/blinky/blinky_left.png");
  blinkyAssets.rightAngry = await loadImage("assets/character/ghosts/blinky/blinky_right_angry.png");
  blinkyAssets.rightAnnoyed = await loadImage("assets/character/ghosts/blinky/blinky_right_annoyed.png");
  blinkyAssets.right = await loadImage("assets/character/ghosts/blinky/blinky_right.png");
  blinkyAssets.upAngry = await loadImage("assets/character/ghosts/blinky/blinky_up_angry.png");
  blinkyAssets.upAnnoyed = await loadImage("assets/character/ghosts/blinky/blinky_up_annoyed.png");
  blinkyAssets.up = await loadImage("assets/character/ghosts/blinky/blinky_up.png");

  // Clyde
  clydeAssets.down = await loadImage("assets/character/ghosts/clyde/clyde_down.png");
  clydeAssets.left = await loadImage("assets/character/ghosts/clyde/clyde_left.png");
  clydeAssets.right = await loadImage("assets/character/ghosts/clyde/clyde_right.png");
  clydeAssets.up = await loadImage("assets/character/ghosts/clyde/clyde_up.png");

  // Inky
  inkyAssets.down = await loadImage("assets/character/ghosts/inky/inky_down.png");
  inkyAssets.left = await loadImage("assets/character/ghosts/inky/inky_left.png");
  inkyAssets.right = await loadImage("assets/character/ghosts/inky/inky_right.png");
  inkyAssets.up = await loadImage("assets/character/ghosts/inky/inky_up.png");

  // Pinky
  pinkyAssets.down = await loadImage("assets/character/ghosts/pinky/pinky_down.png");
  pinkyAssets.left = await loadImage("assets/character/ghosts/pinky/pinky_left.png");
  pinkyAssets.right = await loadImage("assets/character/ghosts/pinky/pinky_right.png");
  pinkyAssets.up = await loadImage("assets/character/ghosts/pinky/pinky_up.png");
}

// Start Game
function StartGame() {
  document.getElementById('start-overlay').classList.add('open');
  gameState = "PLAYING";
  gameStartTime = millis(); // Record exact time PLAY button is clicked
}

// Triggered when game over text finishes
function showHomeScreen() {
  document.getElementById('start-overlay').classList.remove('open');
  gameState = "START_MENU";
}

async function setup() {
  await preLoadImages();
  
  // Canvas and maze setup
  maze = new MazeGrid();
  let dimensions = maze.calculateDimensions();
  let canvas = createCanvas(dimensions.width, dimensions.height);
  canvas.parent('canvas-container');
  
  // Initialize pacman at spawn
  pacman = new PacMan(PACMAN_DEFAULT_ROW, PACMAN_DEFAULT_COL);
  pacman.initialPosition(maze.gridConfig.cellSize);

  // Initialize ghosts
  blinky = new Blinky();
  blinky.initialPosition(maze.gridConfig.cellSize);
  pinky = new Pinky();
  pinky.initialPosition(maze.gridConfig.cellSize);

  // Initialize Collision Manager
  collisionManager = new CollisionManager();
  // Pacman frame interval
  window.setInterval(changePacmanFrame, 100);
  window.setInterval(changeGhostFrame, 150);
  window.setInterval(changePacmanDeathFrame, 120);

  document.getElementById('play-btn').addEventListener('click', StartGame);
}

// Animate pacman frame
function changePacmanFrame() {
  pacman.animateFrame();
}

// Animate pacman death frame
function changePacmanDeathFrame() {
  if (pacman.isDying) {
    let animationFinished = pacman.animateDeath();

    if (animationFinished) {
      if (pacman.lives > 0) {
        // Reset Pac-Man and all ghosts back to spawn
        pacman.resetToSpawn(maze.gridConfig.cellSize);
        blinky.resetToSpawn(maze.gridConfig.cellSize);
        pinky.resetToSpawn(maze.gridConfig.cellSize);
      }
      else {
        // When no lives are left
        gameState = "GAME_OVER_TEXT";

        // Wait 2s and then close curtains
        setTimeout(handleGameOver, 2000);
      }
    }
  }
}

// Animate ghost frame
function changeGhostFrame() {
  blinky.animateFrame();
  pinky.animateFrame();
}

// Call key press
function keyPressed() {
  pacman.keyPressed();
}

function draw() {
  background("black");
  
  // Setup Grid
  maze.drawWalls();
  maze.drawPills();

  if (gameState === "START_MENU") {
    pacman.drawPacman(maze.gridConfig.cellSize);
    blinky.drawGhost(maze.gridConfig.cellSize);
    pinky.drawGhost(maze.gridConfig.cellSize);

    // Draw HUD & Gate
    drawHouseGate();
    drawScore();
    drawLives();
  }
  else if (gameState === "PLAYING") {
    // When pacman is dying
    if (pacman.isDying) {
      // Draw pacman death animation and freeze the game
      pacman.drawDeath(maze.gridConfig.cellSize);
    }
    // Normal state
    else {
      // Reload when pills are eaten
      if (maze.isGridEmpty()) {
        maze.reloadGrid([pacman, blinky, pinky]);
      }
    
      // Update and draw pacman
      pacman.movePacman(maze);
      pacman.drawPacman(maze.gridConfig.cellSize);
      pacman.drawDirectionArrow(maze.gridConfig.cellSize);
    
      // Update and Draw blinky
      blinky.updateBlinkyTarget(pacman);
      blinky.moveGhost(maze);
      blinky.drawGhost(maze.gridConfig.cellSize);
    
      // Draw pinky and move when blink reached corner
      pinky.updatePinkyTarget(pacman);
      if (blinky.hasReachedCorner) {
        pinky.moveGhost(maze);
      }
      pinky.drawGhost(maze.gridConfig.cellSize);
    
      // Master collision manager
      collisionManager.handleCollisions(pacman, [blinky, pinky], maze);
  
      // Draw HUD & Gate
      drawHouseGate();
      drawScore();
      drawLives();
    }
  }
  else if (gameState === "GAME_OVER_TEXT") {
    // Draw static game characters without moving them
    pacman.drawPacman(maze.gridConfig.cellSize);
    blinky.drawGhost(maze.gridConfig.cellSize);
    pinky.drawGhost(maze.gridConfig.cellSize);

    // Draw HUD & Gate
    drawHouseGate();
    drawScore();
    drawLives();

    // Draw red GAME OVER text in center of screen
    fill("red");
    textSize(28);
    textAlign(CENTER, CENTER);
    textFont('Press Start 2P');
    text("GAME OVER", width/2, height/2);
  }

}

// Draw house gate where ghost can get out but can't go in
function drawHouseGate() {
  let x1 = maze.gridConfig.cellSize * HOUSE_EXIT_COL;
  let y1 = maze.gridConfig.cellSize * (HOUSE_EXIT_ROW + HOUSE_GATE_OFF_SET);
  let x2 = maze.gridConfig.cellSize * (HOUSE_EXIT_COL + HOUSE_GATE_OFF_SET);
  let y2 = maze.gridConfig.cellSize * (HOUSE_EXIT_ROW + HOUSE_GATE_OFF_SET);
  // Draw line
  stroke("pink");
  line(x1, y1, x2, y2);
}

// Draw score above the grid on top left
function drawScore() {
  push();
  fill("white");
  textSize(30);
  textAlign(LEFT, TOP);
  text(pacman.score, 2, 2);
  pop();
}

// Render lives
function drawLives() {
  push();
  let livesImg = pacmanAssets.left;

  let size = maze.gridConfig.cellSize;
  let dx = size / 2;
  let dy = maze.gridConfig.totalRows * size - size / 2;
  let sWidth = livesImg.width / pacmanAssets.numsFrame;
  let sHeight = livesImg.height;
  let sx = sWidth; // Second frame
  let sy = 0;

  imageMode(CENTER);
  // Draw Sprite for remaining lives
  for (let i = 0; i < pacman.lives; i++) {
    let nextX = dx + i * size;
    image(livesImg, nextX, dy, size, size, sx, sy, sWidth, sHeight);
  }
  pop();
}

// Helper function to return home and reset the game state
function handleGameOver() {
  showHomeScreen();
  resetFullGame(); // Reset pacman, lives, score, and ghost positions
}

function resetFullGame() {
  let cellSize = maze.gridConfig.cellSize;

  // Reset Pac-Man stats back to default
  pacman.lives = 3;
  pacman.score = 0;

  // Reset Pac-Man and Ghost positions back to spawn
  pacman.resetToSpawn(cellSize);
  blinky.resetToSpawn(cellSize);
  pinky.resetToSpawn(cellSize);

  // Reset maze grid matrix and reload all eaten pills
  maze.reloadGrid([pacman, blinky, pinky]);
}

function windowResized() {
  let dimensions = maze.calculateDimensions();
  resizeCanvas(dimensions.width, dimensions.height);
  pacman.initialPosition(maze.gridConfig.cellSize);
}