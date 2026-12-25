// Source code for Pac-Man

// Pacman Point const
const NORMAL_PILL_POINT = 10;
const POWER_PILL_POINT = 50;
const CHERRY_POINT = 100;

// Direction arrow const
const ARROW_OFF_SET = 0.2;
const ARROW_SCALEING = 1.95;

// Pac-Man speed const
const PACMAN_NORMAL_SPEED = 0.080;
const PACMAN_POWER_SPEED = 0.090; // When pacman eats power palets and ghosts are scared

class PacMan {
  constructor(startRow, startCol) {
    this.row = startRow;
    this.col = startCol;
    this.targetRow = startRow;
    this.targetCol = startCol;

    this.pacmanX = 0;
    this.pacmanY = 0;
    this.startX = 0;
    this.startY = 0;
    this.targetX = 0;
    this.targetY = 0;

    this.progress = 0; // O at start 1 when reached the target
    this.pacmanSpeed = PACMAN_NORMAL_SPEED; // How much progress increases per frame
    this.isMoving = false;

    this.inTunnel = false; // True if try to move from left to right or right to left at row 9. Teleportation
    this.tunnelEntrance = null; // For ghosts targeting when pacman enters tunnel

    this.currentDirection = "left"; // Default direction
    this.nextDirection = "left"; // Player queue direction
    this.arrowDirection = "arrowLeft";

    this.curentPacmanFrame = 1;

    this.lives = 3;
    this.score = 0;

    this.isDying = false;
    this.deathFrame = 1; // Default frame (first frame)
  }

  // Initial position
  initialPosition(cellSize) {
    this.pacmanX = this.col * cellSize + cellSize/2;
    this.pacmanY = this.row * cellSize + cellSize/2;
    this.startX = this.pacmanX;
    this.startY = this.pacmanY;
    this.targetX = this.pacmanX;
    this.targetY = this.pacmanY;
  }

  // Trigger death sequence when called
  startDeathAnimation() {
    this.isDying = true;
    this.deathFrame = 1;
  }

  // Draw death sprite during death state
  drawDeath(cellSize) {
    push();
    let pacmanDeathImg = pacmanAssets.death;

    // Image variables
    let dx = this.pacmanX;
    let dy = this.pacmanY;
    let size = cellSize;

    // Sprite frame start position, width, and height
    let sWidth = Math.floor(pacmanDeathImg.width / pacmanAssets.numsFrameDeathNError);
    let sHeight = pacmanDeathImg.height;
    let sy = 0;
    let sx = Math.floor((this.deathFrame - 1) * sWidth);

    imageMode(CENTER);
    image(pacmanDeathImg, dx, dy, size, size, sx, sy, sWidth, sHeight);
    pop();
  }

  // Death animation frames
  animateDeath() {
    if (this.deathFrame < pacmanAssets.numsFrameDeathNError) {
      this.deathFrame++;
    }
    // When animation completes
    else {
      this.isDying = false;
      this.lives--;
      return true;
    }
    return false;
  }

  // Reset pacman to spawn when reload the grid
  resetToSpawn(cellSize) {
    this.row = PACMAN_DEFAULT_ROW;
    this.col = PACMAN_DEFAULT_COL;
    this.targetRow = PACMAN_DEFAULT_ROW;
    this.targetCol = PACMAN_DEFAULT_COL;
    this.isMoving = false;
    this.inTunnel = false; 
    this.tunnelEntrance = null; 
    this.currentDirection = "left";
    this.nextDirection = "left";
    this.arrowDirection = "arrowLeft";
    this.isDying = false;
    this.deathFrame = 1;

    this.initialPosition(cellSize);
  }

  // Check key input
  keyPressed() {
    // When in transit, in other word while in tunnel disable all keys
    if (this.inTunnel) {
      return;
    }

    let checkKey = key.toLowerCase();

    if (checkKey === "a" || key === LEFT_ARROW) {
      this.nextDirection = "left";
      this.arrowDirection = "arrowLeft";
    }
    else if (checkKey === "d" || key === RIGHT_ARROW) {
      this.nextDirection = "right";
      this.arrowDirection = "arrowRight";
    }
    else if (checkKey === "w" || key === UP_ARROW) {
      this.nextDirection = "up";
      this.arrowDirection = "arrowUp";
    }
    else if (checkKey === "s" || key === DOWN_ARROW) {
      this.nextDirection = "down";
      this.arrowDirection = "arrowDown";
    }

    // Mid-tile U-turn
    if (this.isMoving && this.isOpposite(this.currentDirection, this.nextDirection)) {
      // Change direction and target tile
      this.currentDirection = this.nextDirection;
      let tempRow = this.row;
      let tempCol = this.col;
      this.row = this.targetRow;
      this.col = this.targetCol;
      this.targetRow = tempRow;
      this.targetCol = tempCol;
      
      // X, Y and progress change
      let cellSize = maze.gridConfig.cellSize;
      this.startX = this.pacmanX;
      this.startY = this.pacmanY;
      this.targetX = this.targetCol * cellSize + cellSize/2;
      this.targetY = this.targetRow * cellSize + cellSize/2;
      this.progress = 0;
    }
  }

  // Check opposite direction
  isOpposite(dir1, dir2) {
    return dir1 === "left" && dir2 === "right" || dir1 === "right" && dir2 === "left" || dir1 === "up" && dir2 === "down" || dir1 === "down" && dir2 === "up";
  }

  // Move pacman using lerp
  movePacman(maze) {
    let cellSize = maze.gridConfig.cellSize;

    // If not moving or reached the target till claculate the next tile if can move to.
    if (!this.isMoving) {
      let choosenDirection = this.currentDirection;
      let nextOffSet = this.getOffSet(this.nextDirection);
      let nextTestRow = this.row + nextOffSet.row;
      let nextTestCol = this.col + nextOffSet.col;

      // Check if can move to nextTest Row and Col
      if (this.canMoveTo(nextTestRow, nextTestCol, maze)) {
        choosenDirection = this.nextDirection;
      }

      let currentOffSet = this.getOffSet(choosenDirection);
      let targetRow = this.row + currentOffSet.row;
      let targetCol = this.col + currentOffSet.col;

      // Check if can move to target Row and Col
      if (this.canMoveTo(targetRow, targetCol, maze)) {
        this.currentDirection = choosenDirection;
        this.targetRow = targetRow;
        this.targetCol = targetCol;

        // When entered in tunnel from right
        if (targetRow === TUNNEL_ROW && targetCol === RIGHT_TUNNEL_POINT) {
          this.inTunnel = true;
          this.tunnelEntrance = {row: 9, col: 18};
        }
        // When entered in tunnel from left
        else if (targetRow === TUNNEL_ROW && targetCol === LEFT_TUNNEL_POINT) {
          this.inTunnel = true;
          this.tunnelEntrance = {row: 9, col: 0};
        }

        // X and Y positions
        this.startX = this.col * cellSize + cellSize/2;
        this.startY = this.row * cellSize + cellSize/2;
        this.targetX = this.targetCol * cellSize + cellSize/2;
        this.targetY = this. targetRow * cellSize + cellSize/2;

        // Progress
        this.progress = 0;
        this.isMoving = true;
      }
    }

    // When isMoving, make pacman move with lerp
    if (this.isMoving) {
      this.progress += this.pacmanSpeed;

      // When pacman reached the target tile the progress would be 1 or higher
      if (this.progress >= 1.0) {
        this.row = this.targetRow;
        this.col = this.targetCol;

        // When completely off screen teleport to other side
        if (this.row === TUNNEL_ROW && this.col === RIGHT_TUNNEL_POINT) {
          this.col = LEFT_TUNNEL_POINT;
          this.targetCol = LEFT_TUNNEL_POINT + 1; // Set it to Col 0
          this.startX = LEFT_TUNNEL_POINT * cellSize + cellSize/2;
          this.startY = TUNNEL_ROW * cellSize + cellSize/2;
          this.targetX = cellSize/2;
          this.targetY = TUNNEL_ROW * cellSize + cellSize/2;
          this.progress = 0;
          return;
        }
        else if (this.row === TUNNEL_ROW && this.col === LEFT_TUNNEL_POINT) {
          this.col = RIGHT_TUNNEL_POINT;
          this.targetCol = RIGHT_TUNNEL_POINT - 1; // Set it to col 18
          this.startX = RIGHT_TUNNEL_POINT * cellSize + cellSize/2;
          this.startY = TUNNEL_ROW * cellSize + cellSize/2;
          this.targetX = this.targetCol * cellSize + cellSize/2;
          this.targetY = TUNNEL_ROW * cellSize + cellSize/2;
          this.progress = 0;
          return;
        }

        // Return to board
        this.pacmanX = this.targetX;
        this.pacmanY = this.targetY;
        this.progress = 0;
        this.isMoving = false;

        // Enable all key when inside a grid
        if (this.inTunnel && (this.col === 0 || this.col === maze.gridConfig.totalCols - 1)) {
          this.inTunnel = false;
          this.tunnelEntrance = null;
        }
      }
      else {
        this.pacmanX = lerp(this.startX, this.targetX, this.progress);
        this.pacmanY = lerp(this.startY, this.targetY, this.progress);
      }
    }
  }

  // Calculate grid offSet
  getOffSet(dir) {
    if (dir === "left") {
      return {col: -1, row: 0};
    }
    if (dir === "right") {
      return {col: 1, row: 0};
    }
    if (dir === "up") {
      return {col: 0, row: -1};
    }
    if (dir === "down") {
      return {col: 0, row: 1};
    }
  }

  // Boundary and wall collision
  canMoveTo(checkRow, checkCol, maze) {
    // Standard Vertical Check
    if (checkRow < 0 || checkRow >= maze.gridConfig.totalRows) {
      return false;
    }
    
    // Special check when on Row 9
    if (checkRow === 9) {
      // When entered from left or right
      if (checkCol === LEFT_TUNNEL_POINT || checkCol === RIGHT_TUNNEL_POINT) {
        return true;
      }
    }

    // Horizontal Check
    if (checkCol < LEFT_TUNNEL_POINT || checkCol > RIGHT_TUNNEL_POINT) {
      return false;
    }

    // Block pacman from entering ghosts house
    let houseRowOffSet = 1;
    if (checkRow === HOUSE_EXIT_ROW + houseRowOffSet && checkCol === HOUSE_EXIT_COL) {
      return false;
    }

    return maze.currentMatrix[checkRow][checkCol] !== IDENTIFIERS.WALL;
  }

  // Draw Pac-Man
  drawPacman(cellSize) {
    push();
    let pacmanImg = pacmanAssets[this.currentDirection];

    // Image variables
    let dx = this.pacmanX;
    let dy = this.pacmanY;
    let size = cellSize;

    // Sprite frame start position, width, and height
    let sWidth = pacmanImg.width / pacmanAssets.numsFrame;
    let sHeight = pacmanImg.height;
    let sy = 0;
    let sx = (this.curentPacmanFrame - 1) * sWidth;

    imageMode(CENTER);
    image(pacmanImg, dx, dy, size, size, sx, sy, sWidth, sHeight);
    pop();
  }

  // Sprite animation
  animateFrame() {
    if (this.curentPacmanFrame >= pacmanAssets.numsFrame) {
      this.curentPacmanFrame = 1;
    }
    else {
      this.curentPacmanFrame++;
    }
  }

  // Draw direction arrow
  drawDirectionArrow(cellSize) {
    push();
    // Pick the direction image
    let directionArrowImg = pacmanAssets[this.arrowDirection];

    // Get grid offsets for the nextDirection
    let distance = cellSize * ARROW_OFF_SET; // get the arrow image center to pacman so the arrow stays near pacman
    let offSet = this.getOffSet(this.nextDirection);
    let dx = this.pacmanX + offSet.col * distance;
    let dy = this.pacmanY + offSet.row * distance;

    // Scaling arrow size
    let dWidth = cellSize * ARROW_SCALEING;
    let dHeight = cellSize * ARROW_SCALEING;

    imageMode(CENTER);
    image(directionArrowImg, dx, dy, dWidth, dHeight);
    pop();
  }

  // Check pill collision
  checkPillCollision(maze) {
    // Check if the current pacman row and col contain a pill and what type of pill
    for (let pill of maze.pills) {
      if (!pill.isEaten && pill.row === this.row && pill.col === this.col) {
        pill.isEaten = true;
        maze.currentMatrix[this.row][this.col] = IDENTIFIERS.EMPTY;
        maze.pills.splice(maze.pills.indexOf(pill), 1);

        // Increase point based on type
        if (pill.type === "pacpill") {
          this.score += NORMAL_PILL_POINT;
        }
        else if (pill.type === "powerpill") {
          this.score += POWER_PILL_POINT;
        }
        else if (pill.type === "cherry") {
          this.score += CHERRY_POINT;
        }
      }
    }
  }
}