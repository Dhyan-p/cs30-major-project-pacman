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
        this.currentDirection = "left";
        this.ghostType = ghostType; // Ghost name
        this.currentFrame = 1;
        this.isScared = false; // When pacman eats power pills
        this.isDead = false; // When eaten by Pacman
    }
}