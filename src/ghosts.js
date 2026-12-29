// Source code for Ghosts

// Ghosts frames
const GHOST_FRAMES = 2; // Ghost frame const

// Initial scattering const
const LARGEST_DISTANCE = Infinity; // Largest possible distance
const SCATTER_DURATION = 7000; // Head start of 7.0 seconds

// House const
const HOUSE_EXIT_ROW = 7;
const HOUSE_EXIT_COL = 9;
const HOUSE_ENTERANCE_ROW = 8;
const HOUSE_ENTERANCE_COL = 9;

// Ghosts speed const
const GHOST_NORMAL_SPEED = 0.075;
const GHOST_FRIGHTENED_SPEED = 0.050;
const GHOST_TUNNEL_SPEED = 0.040;

// Coordinates of all 4 maze corners
const MAZE_CORNERS = [
  {row: 1, col: 1}, // Top-left
  {row: 1, col: 17}, // Top-right
  {row: 19, col: 17}, // Bottom-right
  {row: 19, col: 1}, // Bottom-left
];

// Current availables cornors
let availableCorners = structuredClone(MAZE_CORNERS);

// Parent class
class Ghost {
  constructor(ghostType) {
    this.ghostType = ghostType; // Ghost name

    // Get default spawn location based on type
    let spawn = GHOST_SPAWNS[this.ghostType];
    this.startRow = spawn.row;
    this.startCol = spawn.col;

    this.row = this.startRow;
    this.col = this.startCol;
    this.targetRow = this.startRow; // Ultimate target
    this.targetCol = this.startCol;
    this.pathTargetRow = this.startRow; // Next tile to step into
    this.pathTargetCol = this.startCol;

    this.ghostX = 0;
    this.ghostY = 0;
    this.startX = 0;
    this.startY = 0;
    this.targetX = 0;
    this.targetY = 0;

    this.progress = 0;
    this.ghostSpeed = GHOST_NORMAL_SPEED;
    this.isMoving = false;
    this.currentDirection = "up";
    this.currentFrame = 1;

    this.isChasing = true; // Normal phase
    this.isScared = false; // When pacman eats power pills
    this.isDead = false; // When eaten by Pacman
    this.hasReachedCorner = false;
    this.hasEscapedHouse = false;
  }

  // Reset to spawn location
  resetToSpawn(cellSize) {
    let spawn = GHOST_SPAWNS[this.ghostType];
    this.row = spawn.row;
    this.col = spawn.col;
    this.targetRow = spawn.row;
    this.targetCol = spawn.col;
    this.pathTargetRow = spawn.row;
    this.pathTargetCol = spawn.col;

    this.progress = 0;
    this.ghostSpeed = GHOST_NORMAL_SPEED;
    this.isMoving = false;
    this.currentDirection = "up";

    this.isChasing = true; // Normal phase
    this.isScared = false; // When pacman eats power pills
    this.isDead = false; // When eaten by Pacman
    this.hasReachedCorner = false;
    this.hasEscapedHouse = false;

    // Reset available corners
    availableCorners = structuredClone(MAZE_CORNERS);

    this.initialPosition(cellSize);
  }

  // Assign random corner
  assignRandomCorner() {
    if (availableCorners.length > 0) {
      let randomIndex = floor(random(availableCorners.length));

      // Remove once assigned
      let choosenCorner = availableCorners[randomIndex];
      
      // Assign the corner as target
      this.targetRow = choosenCorner.row;
      this.targetCol = choosenCorner.col;
      
      availableCorners.splice(randomIndex, 1);
    }
  }

  // Update target when reached the corner and the time is pass SCATTER_DURATION
  updateTarget() {
    // Go to house exit row and col
    if (!this.hasEscapedHouse) {
      this.targetRow = HOUSE_EXIT_ROW;
      this.targetCol = HOUSE_EXIT_COL;
      
      if (this.row === HOUSE_EXIT_ROW && this.col === HOUSE_EXIT_COL) {
        this.hasEscapedHouse = true;
        this.assignRandomCorner(); // Pick a random corner after exiting the house
      }
      return true; // Still escaping
    }
    return false; // House escaped, now move to ghost specific targiting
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

  // Move ghost tile-by-tile towards target row and col
  moveGhost(maze) {
    let cellSize = maze.gridConfig.cellSize;

    // Pick next tile if not moving
    if (!this.isMoving) {
      // While in tunneling
      if (this.row === TUNNEL_ROW && (this.col <= LEFT_TUNNEL_BOUND || this.col >= RIGHT_TUNNEL_BOUND)) {
        // Set speed to tunnel speed
        this.ghostSpeed = GHOST_TUNNEL_SPEED;

        // Keep moving in the current horizontal direction without distance calculation
        if (this.currentDirection === "left") {
          this.pathTargetRow = this.row;
          this.pathTargetCol = this.col - 1;
        }
        else if (this.currentDirection === "right") {
          this.pathTargetRow = this.row;
          this.pathTargetCol = this.col + 1;
        }
      }
      // When not in tunneling
      else {
        // Set speed to normal
        this.ghostSpeed = GHOST_NORMAL_SPEED;
        
        // Calculate distance for all possible moves
        let TempUpDistance = this.getDirectionDistance(this.row - 1, this.col, "down", maze);
        let TempDownDistance = this.getDirectionDistance(this.row + 1, this.col, "up", maze);
        let TempLeftDistance = this.getDirectionDistance(this.row, this.col - 1, "right", maze);
        let TempRightDistance = this.getDirectionDistance(this.row, this.col + 1, "left", maze);
  
        let shortestDistance = LARGEST_DISTANCE; // Large starting distance
        let bestDirection = null;
  
        // Compare each distance to find the shortest
        if (TempUpDistance < shortestDistance) {
          shortestDistance = TempUpDistance;
          bestDirection = "up";
        }
        if (TempDownDistance < shortestDistance) {
          shortestDistance = TempDownDistance;
          bestDirection = "down";
        }
        if (TempLeftDistance < shortestDistance) {
          shortestDistance = TempLeftDistance;
          bestDirection = "left";
        }
        if (TempRightDistance < shortestDistance) {
          shortestDistance = TempRightDistance;
          bestDirection = "right";
        }
  
        // Set current direction based on bestDirection
        this.currentDirection = bestDirection;
  
        if (bestDirection === "up") {
          this.pathTargetRow = this.row - 1;
          this.pathTargetCol = this.col;
        }
        if (bestDirection === "down") {
          this.pathTargetRow = this.row + 1;
          this.pathTargetCol = this.col;
        }
        if (bestDirection === "left") {
          this.pathTargetRow = this.row;
          this.pathTargetCol = this.col - 1;
        }
        if (bestDirection === "right") {
          this.pathTargetRow = this.row;
          this.pathTargetCol = this.col + 1;
        }
      }

      // Common x and y calcualtions
      this.startX = this.ghostX;
      this.startY = this.ghostY;
      this.targetX = this.pathTargetCol * cellSize + cellSize/2;
      this.targetY = this.pathTargetRow * cellSize + cellSize/2;
      this.progress = 0;
      this.isMoving = true;
    }

    // Smooth lerp moment and teleportation for ghost
    if (this.isMoving) {
      this.progress += this.ghostSpeed;

      if (this.progress >= 1.0) {
        this.progress = 1.0;
        this.ghostX = this.targetX;
        this.ghostY = this.targetY;
        this.row = this.pathTargetRow;
        this.col = this.pathTargetCol;

        // Teleport
        if (this.row === TUNNEL_ROW) {
          if (this.col <= LEFT_TUNNEL_POINT) {
            this.col = RIGHT_TUNNEL_POINT;
            this.ghostX = this.col * cellSize + cellSize/2;
          }
          else if (this.col >= RIGHT_TUNNEL_POINT) {
            this.col = LEFT_TUNNEL_POINT;
            this.ghostX = this.col * cellSize + cellSize/2;
          }
        }

        this.isMoving = false;
      }
      else {
        this.ghostX = lerp(this.startX, this.targetX, this.progress);
        this.ghostY = lerp(this.startY, this.targetY, this.progress);
      }
    }
  }

  // Helper function to check if a direction is valid and calculate distance to target
  getDirectionDistance(nextRow, nextCol, oppositeDirection, maze) {
    // Check if neighbour tile is not a wall and is not a 180 degree turn
    if (maze.currentMatrix[nextRow][nextCol] !== IDENTIFIERS.WALL && this.currentDirection !== oppositeDirection) {
      // Don't let ghost enter house once they exit
      if (nextRow === HOUSE_ENTERANCE_ROW && nextCol === HOUSE_ENTERANCE_COL && oppositeDirection === "up" && this.hasEscapedHouse) {
        return Infinity;
      }
      return dist(nextCol, nextRow, this.targetCol, this.targetRow);
    }
    
    // Return large distance if move is invalid
    return LARGEST_DISTANCE;
  }
}

// Child class of Ghost: Blinky
class Blinky extends Ghost {
  constructor() {
    super("blinky");
  }

  // Blinky specific targating
  updateBlinkyTarget(pacman) {
    // Exit house first if still inside
    if (super.updateTarget()) {
      return;
    }

    // Check if blinky reached the assigned corner
    if (!this.hasReachedCorner && this.row === this.targetRow && this.col === this.targetCol) {
      this.hasReachedCorner = true;
    }

    // Switch to targeting pacman once reached the target and scatter time is ended
    if (this.hasReachedCorner && (millis() - gameStartTime) >= SCATTER_DURATION) {
      this.targetRow = pacman.row;
      this.targetCol = pacman.col;
    }
  }
}

// Child class of Ghost: Pinky
class Pinky extends Ghost {
  constructor() {
    super("pinky");
  }

  // Pinky specific targating
  updatePinkyTarget(pacman) {
    // Exit house first if still inside
    if (super.updateTarget()) {
      return;
    }

    // Ambush target about 4 tiles ahead
    let ambushDistance = 4;
    let ambushRow = pacman.row;
    let ambushCol = pacman.col;

    if (pacman.currentDirection === "up") {
      ambushRow -= ambushDistance;
    }
    else if (pacman.currentDirection === "down") {
      ambushRow += ambushDistance;
    }
    else if (pacman.currentDirection === "left") {
      ambushCol -= ambushDistance
    }
    else if (pacman.currentDirection === "right") {
      ambushCol += ambushDistance;
    }

    // Check if pinky has reached the corner
    if (!this.hasReachedCorner && this.row === this.targetRow && this.col === this.targetCol) {
      this.hasReachedCorner = true;
    }

    // Set pinky's target tile
    if (this.hasReachedCorner) {
      this.targetRow = ambushRow;
      this.targetCol = ambushCol;
    }
  }
}