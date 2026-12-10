// Source code for Ghosts

// Ghost frame const
const GHOST_FRAMES = 2;

// Parent class
class Ghost {
  constructor(startRow, startCol, ghostType) {
    this.row = startRow;
    this.col = startCol;
    this.targetRow = startRow;
    this.targetCol = startCol;
    this.ghostX = 0;
    this.ghostY = 0;
    this.startX = 0;
    this.startY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.progress = 0;
    this.ghostSpeed = 0.08;
    this.isMoving = false;
    this.currentDirection = "up";
    this.ghostType = ghostType; // Ghost name
    this.currentFrame = 1;
    this.isScared = false; // When pacman eats power pills
    this.isDead = false; // When eaten by Pacman
  }

  // Set initial pixel X and Y coordinates based on starting grid tile
  initialPosition(cellSize) {
    this.ghostX = this.col * cellSize + cellSize / 2;
    this.ghostY = this.row * cellSize + cellSize / 2;
    this.startX = this.ghostX;
    this.startY = this.ghostY;
    this.targetX = this.ghostX;
    this. targetY = this.ghostY;
  }

  // Display image depending on their row and col and the ghost type
  drawGhost(cellSize) {
    push();

    // Determine assets object based on ghost type
    let assetsObject = null;
    if (this.ghostType === "blinky") {
      assetsObject = blinkyAssets;
    }
    else if (this.ghostType === "pinky") {
      assetsObject = pinkyAssets;
    }

    // Display image
    if (assetsObject !== null) {
      let ghostImg = assetsObject[this.currentDirection];
      if (ghostImg !== null && ghostImg !== undefined) {
        // Image variables
        let dx = this.ghostX;
        let dy = this.ghostY;
        let size = cellSize;

        // Sprite frame start position, width, and height
        let sWidth = ghostImg.width / assetsObject.numsFrame;
        let sHeight = ghostImg.height;
        let sy = 0; // Top left cornor of the frame
        let sx = (this.currentFrame - 1) * sWidth;;

        imageMode(CENTER);
        image(ghostImg, dx, dy, size, size, sx, sy, sWidth, sHeight);
      }
    }
    pop();
  }

  // Animate frmae
  animateFrame() {
    if (this.currentFrame < GHOST_FRAMES) {
      this.currentFrame ++;
    }
    else {
      this.currentFrame = 1; // 1st frame or frame 0 or reset frame;
    }
  }
}

// Child class of Ghost: Blinky
class Blinky extends Ghost {
  constructor() {
    super(BLINKY_DEFAULT_ROW, BLINKY_DEFAULT_COL, "blinky");
  }
}

// Child class of Ghost: Pinky
class Pinky extends Ghost {
  constructor() {
    super(PINKY_DEFAULT_ROW, PINKY_DEFAULT_COL, "pinky");
  }
}