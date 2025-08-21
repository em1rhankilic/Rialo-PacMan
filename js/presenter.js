/**
 * PRESENTER - Mantık Katmanı
 * Model ile View arasında köprü görevi görür
 * Oyun kurallarını uygular ve karar verir
 */
class GamePresenter {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.keys = {};
        this.lastTime = 0;
        this.animationId = null;
        
        this.setupEventListeners();
        this.startGameLoop();
    }

    setupEventListeners() {
        // Klavye olayları
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
            this.handleKeyPress(e.key);
        });

        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });

        // Canvas tıklama olayları (mobil için)
        this.view.canvas.addEventListener('click', (e) => {
            this.handleCanvasClick(e);
        });
    }

    handleKeyPress(key) {
        switch (key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.model.pacman.nextDirection = 'up';
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.model.pacman.nextDirection = 'down';
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.model.pacman.nextDirection = 'left';
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.model.pacman.nextDirection = 'right';
                break;
            case ' ':
                this.togglePause();
                break;
            case 'p':
            case 'P':
                this.togglePause();
                break;
            case 'r':
            case 'R':
                if (this.model.gameState === 'gameOver') {
                    this.restartGame();
                }
                break;
        }
    }

    handleCanvasClick(e) {
        const rect = this.view.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Basit dokunma kontrolleri
        const centerX = this.view.canvas.width / 2;
        const centerY = this.view.canvas.height / 2;
        
        if (y < centerY - 50) {
            this.model.pacman.nextDirection = 'up';
        } else if (y > centerY + 50) {
            this.model.pacman.nextDirection = 'down';
        } else if (x < centerX - 50) {
            this.model.pacman.nextDirection = 'left';
        } else if (x > centerX + 50) {
            this.model.pacman.nextDirection = 'right';
        }
    }

    togglePause() {
        if (this.model.gameState === 'playing') {
            this.model.gameState = 'paused';
        } else if (this.model.gameState === 'paused') {
            this.model.gameState = 'playing';
        }
    }

    restartGame() {
        this.model.reset();
        this.model.gameState = 'playing';
    }

    startGameLoop() {
        const gameLoop = (currentTime) => {
            if (this.lastTime === 0) {
                this.lastTime = currentTime;
            }
            
            const deltaTime = currentTime - this.lastTime;
            this.lastTime = currentTime;

            if (this.model.gameState === 'playing') {
                this.update(deltaTime);
            }

            this.view.render(this.model);
            this.animationId = requestAnimationFrame(gameLoop);
        };

        this.animationId = requestAnimationFrame(gameLoop);
    }

    update(deltaTime) {
        this.updatePacman(deltaTime);
        this.updateGhosts(deltaTime);
        this.updateTimers();
        this.checkCollisions();
        this.checkLevelComplete();
    }

    updatePacman(deltaTime) {
        const pacman = this.model.pacman;
        
        // Yön değişikliği kontrolü
        if (this.canChangeDirection(pacman.nextDirection)) {
            pacman.direction = pacman.nextDirection;
        }

        // Hareket hesaplama
        let newX = pacman.x;
        let newY = pacman.y;
        
        switch (pacman.direction) {
            case 'up':
                newY -= pacman.speed;
                break;
            case 'down':
                newY += pacman.speed;
                break;
            case 'left':
                newX -= pacman.speed;
                break;
            case 'right':
                newX += pacman.speed;
                break;
        }

        // Pozisyon güncelleme
        if (this.model.updatePacmanPosition(newX, newY)) {
            // Hareket başarılı
        } else {
            // Duvar engeli - yön değiştir
            this.tryAlternativeDirection();
        }
    }

    canChangeDirection(newDirection) {
        const pacman = this.model.pacman;
        let testX = pacman.x;
        let testY = pacman.y;
        
        switch (newDirection) {
            case 'up':
                testY -= pacman.speed;
                break;
            case 'down':
                testY += pacman.speed;
                break;
            case 'left':
                testX -= pacman.speed;
                break;
            case 'right':
                testX += pacman.speed;
                break;
        }
        
        return !this.model.isWall(testX, testY);
    }

    tryAlternativeDirection() {
        const pacman = this.model.pacman;
        const directions = ['up', 'down', 'left', 'right'];
        
        for (let direction of directions) {
            if (direction !== pacman.direction && this.canChangeDirection(direction)) {
                pacman.direction = direction;
                break;
            }
        }
    }

    updateGhosts(deltaTime) {
        this.model.ghosts.forEach((ghost, index) => {
            this.updateGhostAI(ghost, index, deltaTime);
        });
    }

    updateGhostAI(ghost, ghostIndex, deltaTime) {
        // Basit AI - Pac-Man'i takip et veya kaç
        const pacman = this.model.pacman;
        let targetX = pacman.x;
        let targetY = pacman.y;
        
        if (ghost.mode === 'scatter') {
            // Her hayalet kendi köşesine git
            const corners = [
                { x: 50, y: 50 },   // Blinky - sol üst
                { x: 750, y: 50 },  // Pinky - sağ üst
                { x: 50, y: 550 },  // Inky - sol alt
                { x: 750, y: 550 }  // Clyde - sağ alt
            ];
            const corner = corners[ghostIndex];
            targetX = corner.x;
            targetY = corner.y;
        }
        
        // Güç modunda hayaletler kaçar
        if (this.model.powerModeTimer > 0) {
            targetX = ghost.x + (ghost.x - pacman.x);
            targetY = ghost.y + (ghost.y - pacman.y);
        }

        // Hedefe doğru hareket
        const dx = targetX - ghost.x;
        const dy = targetY - ghost.y;
        
        let newX = ghost.x;
        let newY = ghost.y;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            newX += dx > 0 ? ghost.speed : -ghost.speed;
        } else {
            newY += dy > 0 ? ghost.speed : -ghost.speed;
        }

        // Duvar kontrolü
        if (!this.model.updateGhostPosition(ghostIndex, newX, newY)) {
            // Alternatif yön dene
            const directions = [
                { x: ghost.x + ghost.speed, y: ghost.y },
                { x: ghost.x - ghost.speed, y: ghost.y },
                { x: ghost.x, y: ghost.y + ghost.speed },
                { x: ghost.x, y: ghost.y - ghost.speed }
            ];
            
            for (let dir of directions) {
                if (this.model.updateGhostPosition(ghostIndex, dir.x, dir.y)) {
                    break;
                }
            }
        }
    }

    updateTimers() {
        this.model.updateTimers();
    }

    checkCollisions() {
        const pacman = this.model.pacman;
        
        // Yem yeme kontrolü
        if (this.model.checkPelletCollision(pacman.x, pacman.y)) {
            // Yem yendi efekti
            this.view.drawPelletEatenEffect(pacman.x, pacman.y);
        }
        
        // Güç yemi yeme kontrolü
        if (this.model.checkPowerPelletCollision(pacman.x, pacman.y)) {
            // Güç modu aktif
        }
        
        // Hayalet çarpışma kontrolü
        if (this.model.checkGhostCollision(pacman.x, pacman.y)) {
            if (this.model.powerModeTimer > 0) {
                // Güç modunda hayalet yendi
                this.handleGhostEaten();
            } else {
                // Can kaybetti
                this.model.loseLife();
            }
        }
    }

    handleGhostEaten() {
        // Hayalet yendi - ekstra puan
        this.model.score += 200;
        
        // Hayaleti başlangıç pozisyonuna gönder
        const ghostIndex = this.model.ghosts.findIndex(ghost => 
            Math.abs(ghost.x - this.model.pacman.x) < 25 && 
            Math.abs(ghost.y - this.model.pacman.y) < 25
        );
        
        if (ghostIndex !== -1) {
            this.model.ghosts[ghostIndex].x = 350 + ghostIndex * 50;
            this.model.ghosts[ghostIndex].y = 250;
        }
    }

    checkLevelComplete() {
        if (this.model.checkLevelComplete()) {
            // Seviye tamamlandı
            setTimeout(() => {
                this.model.gameState = 'playing';
                this.model.resetPositions();
                this.model.pellets = this.model.generatePellets();
                this.model.powerPellets = this.model.generatePowerPellets();
            }, 2000);
        }
    }

    // Oyunu durdur
    stop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    // Oyunu devam ettir
    resume() {
        if (!this.animationId) {
            this.startGameLoop();
        }
    }
}
