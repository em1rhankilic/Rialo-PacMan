/**
 * MODEL - Veri Katmanı
 * Oyunla ilgili tüm veriler burada saklanır
 * Görüntü veya mantık işlemleri yapmaz
 */
class GameModel {
    constructor() {
        this.reset();
    }

    reset() {
        // Pac-Man bilgileri
        this.pacman = {
            x: 400, // Canvas ortası
            y: 300,
            direction: 'right',
            nextDirection: 'right',
            baseSpeed: 1.5, // Temel hız düşürüldü
            speed: 1.5,
            radius: 15
        };

        // Hayalet bilgileri - köşelerde başlasınlar
        this.ghosts = [
            { name: 'Blinky', x: 100, y: 100, mode: 'chase', color: '#ff0000', baseSpeed: 1.2, speed: 1.2, radius: 12 },
            { name: 'Pinky', x: 700, y: 100, mode: 'scatter', color: '#ffb8ff', baseSpeed: 1.0, speed: 1.0, radius: 12 },
            { name: 'Inky', x: 100, y: 500, mode: 'scatter', color: '#00ffff', baseSpeed: 0.9, speed: 0.9, radius: 12 },
            { name: 'Clyde', x: 700, y: 500, mode: 'scatter', color: '#ffb852', baseSpeed: 0.8, speed: 0.8, radius: 12 }
        ];

        // Oyun durumu
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.gameState = 'playing'; // 'playing', 'paused', 'gameOver', 'levelComplete'

        // Önce labirent yapısını oluştur
        this.walls = this.generateWalls();

        // Sonra yemleri oluştur (duvarlar gerekli)
        this.pellets = this.generatePellets();
        this.powerPellets = this.generatePowerPellets();

        // Zamanlayıcılar
        this.ghostModeTimer = 0;
        this.powerModeTimer = 0;
        
        // Hızları güncelle
        this.updateSpeeds();
    }

    generatePellets() {
        const pellets = [];
        const gridSize = 20;
        const startX = 50;
        const startY = 50;
        
        for (let x = 0; x < 35; x++) {
            for (let y = 0; y < 25; y++) {
                // Duvarların olduğu yerlerde yem olmasın
                if (!this.isWall(startX + x * gridSize, startY + y * gridSize)) {
                    pellets.push({
                        x: startX + x * gridSize,
                        y: startY + y * gridSize,
                        eaten: false,
                        points: 10
                    });
                }
            }
        }
        return pellets;
    }

    generatePowerPellets() {
        return [
            { x: 100, y: 100, eaten: false, points: 50 },
            { x: 700, y: 100, eaten: false, points: 50 },
            { x: 100, y: 500, eaten: false, points: 50 },
            { x: 700, y: 500, eaten: false, points: 50 }
        ];
    }

    generateWalls() {
        // Basit duvar sistemi - gerçek oyunda daha karmaşık olur
        return [
            // Üst ve alt sınırlar
            { x: 0, y: 0, width: 800, height: 20 },
            { x: 0, y: 580, width: 800, height: 20 },
            // Sol ve sağ sınırlar
            { x: 0, y: 0, width: 20, height: 600 },
            { x: 780, y: 0, width: 20, height: 600 },
            // Orta engeller
            { x: 200, y: 150, width: 100, height: 20 },
            { x: 500, y: 150, width: 100, height: 20 },
            { x: 200, y: 430, width: 100, height: 20 },
            { x: 500, y: 430, width: 100, height: 20 }
        ];
    }

    isWall(x, y) {
        return this.walls.some(wall => 
            x >= wall.x && x <= wall.x + wall.width &&
            y >= wall.y && y <= wall.y + wall.height
        );
    }

    // Pac-Man pozisyonunu güncelle
    updatePacmanPosition(newX, newY) {
        // Duvar kontrolü
        if (!this.isWall(newX, newY)) {
            this.pacman.x = newX;
            this.pacman.y = newY;
            return true;
        }
        return false;
    }

    // Hayalet pozisyonunu güncelle
    updateGhostPosition(ghostIndex, newX, newY) {
        if (!this.isWall(newX, newY)) {
            this.ghosts[ghostIndex].x = newX;
            this.ghosts[ghostIndex].y = newY;
            return true;
        }
        return false;
    }

    // Yem yeme kontrolü
    checkPelletCollision(x, y) {
        const pelletIndex = this.pellets.findIndex(pellet => 
            !pellet.eaten && 
            Math.abs(pellet.x - x) < 20 && 
            Math.abs(pellet.y - y) < 20
        );
        
        if (pelletIndex !== -1) {
            this.pellets[pelletIndex].eaten = true;
            this.score += this.pellets[pelletIndex].points;
            this.updateSpeeds(); // Hızları güncelle
            return true;
        }
        return false;
    }

    // Güç yemi yeme kontrolü
    checkPowerPelletCollision(x, y) {
        const powerPelletIndex = this.powerPellets.findIndex(pellet => 
            !pellet.eaten && 
            Math.abs(pellet.x - x) < 20 && 
            Math.abs(pellet.y - y) < 20
        );
        
        if (powerPelletIndex !== -1) {
            this.powerPellets[powerPelletIndex].eaten = true;
            this.score += this.powerPellets[powerPelletIndex].points;
            this.powerModeTimer = 300; // 5 saniye (60 FPS)
            this.updateSpeeds(); // Hızları güncelle
            return true;
        }
        return false;
    }

    // Hayalet çarpışma kontrolü
    checkGhostCollision(x, y) {
        return this.ghosts.some(ghost => 
            Math.abs(ghost.x - x) < 25 && 
            Math.abs(ghost.y - y) < 25
        );
    }

    // Can kaybetme
    loseLife() {
        this.lives--;
        if (this.lives <= 0) {
            this.gameState = 'gameOver';
        } else {
            this.resetPositions();
        }
    }

    // Pozisyonları sıfırla
    resetPositions() {
        this.pacman.x = 400;
        this.pacman.y = 300;
        this.pacman.direction = 'right';
        
        // Hayaletleri köşelere yerleştir
        this.ghosts[0].x = 100; // Blinky - sol üst
        this.ghosts[0].y = 100;
        this.ghosts[1].x = 700; // Pinky - sağ üst
        this.ghosts[1].y = 100;
        this.ghosts[2].x = 100; // Inky - sol alt
        this.ghosts[2].y = 500;
        this.ghosts[3].x = 700; // Clyde - sağ alt
        this.ghosts[3].y = 500;
        
        // Hızları da sıfırla
        this.updateSpeeds();
    }

    // Seviye tamamlandı mı kontrol et
    checkLevelComplete() {
        const allPelletsEaten = this.pellets.every(pellet => pellet.eaten) &&
                               this.powerPellets.every(pellet => pellet.eaten);
        
        if (allPelletsEaten) {
            this.level++;
            this.gameState = 'levelComplete';
            return true;
        }
        return false;
    }

    // Hızları güncelle (puan arttıkça)
    updateSpeeds() {
        // Her 500 puan için hız artışı
        const speedMultiplier = 1 + Math.floor(this.score / 500) * 0.1;
        
        // Pac-Man hızını güncelle (maksimum 2.5x)
        const maxPacmanSpeed = this.pacman.baseSpeed * 2.5;
        this.pacman.speed = Math.min(this.pacman.baseSpeed * speedMultiplier, maxPacmanSpeed);
        
        // Hayalet hızlarını güncelle (maksimum 2x)
        this.ghosts.forEach(ghost => {
            const maxGhostSpeed = ghost.baseSpeed * 2.0;
            ghost.speed = Math.min(ghost.baseSpeed * speedMultiplier, maxGhostSpeed);
        });
    }

    // Zamanlayıcıları güncelle
    updateTimers() {
        if (this.powerModeTimer > 0) {
            this.powerModeTimer--;
        }
        
        this.ghostModeTimer++;
        if (this.ghostModeTimer > 1200) { // 20 saniye
            this.ghostModeTimer = 0;
            this.ghosts.forEach(ghost => {
                ghost.mode = ghost.mode === 'chase' ? 'scatter' : 'chase';
            });
        }
    }
}
