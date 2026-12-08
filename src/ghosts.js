// Source code for Ghosts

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

  // Display image depending on their row and col and the ghost type
  displayGhost() {
    push();
    // Determine the image
    let ghostImg = null;
    if (this.ghostType === "blinky") {
      ghostImg = blinkyAssets[this.currentDirection];
    }
    else if (this.ghostType === "pinky") {
      ghostImg = pinkyAssets[this.currentDirection];
    }
    pop();
  }
}

// Child class of Ghost: Blinky
class Blinky extends Ghost {
  constructor(blinkyRow, blinkyCol) {
    this.row = blinkyRow;
    this.col = blinkyCol;
    super(this.row, this.col, "blinky");
  }
}