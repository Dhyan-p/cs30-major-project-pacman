// Collision Management System

// When pacman eats ghost
const GHOST_EATEN_SCORE = 200;

class CollisionManager {
    constructor() {
        this.hitBoxScale = 0.8; // 80% tile size for accurate hitBoxes
    }

    // Main function to check and handle all collisions every frame
    handleCollisions(pacman, ghosts, maze) {
        // If pacman is in dying state
        if (pacman.isDying) {
            return;
        }

        let cellSize = maze.gridConfig.cellSize;

        // Check pacman and pill collisions
        pacman.checkPillCollision(maze);

        // Check pacman and ghosts collisions
        for (let ghost of ghosts) {
           if (this.checkCircleCollision(pacman, ghost, cellSize)) {
            // When ghost is frightened (scared mode) then pacman eats it
            if (ghost.isScared && !ghost.isDead) {
                ghost.isDead = true;
                ghost.resetToSpawn(cellSize);
                pacman.score += GHOST_EATEN_SCORE;
            }

            // When ghost is not frightened (not in scared mode) then pacman dies
            else if (!ghost.isScared && !ghost.isDead) {
                pacman.startDeathAnimation(); // Start death animation and freeze the game
            }
           }
        }
    }

    // Helper function for circle collisions
    checkCircleCollision(pacman, ghost, cellSize) {
        let hitDiameter = cellSize * this.hitBoxScale;
        return collideCircleCircle(pacman.pacmanX, pacman.pacmanY, hitDiameter, ghost.ghostX, ghost.ghostY, hitDiameter);
    }
}