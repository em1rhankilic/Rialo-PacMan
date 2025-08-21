/**
 * VIEW - Görsel Katman
 * Modeldeki verileri alır ve ekranda çizer
 * Karar vermez, sadece görsel sunum yapar
 */
class GameView {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.setupCanvas();
        this.loadImages();
    }

    setupCanvas() {
        // Canvas'ı responsive yap
        this.canvas.style.width = '100%';
        this.canvas.style.maxWidth = '800px';
        this.canvas.style.height = 'auto';
    }

    loadImages() {
        // Hayalet görselini yükle
        this.ghostImage = new Image();
        this.ghostImage.src = 'ghost.png';
        this.ghostImage.onload = () => {
            console.log('Hayalet görseli yüklendi');
        };
        this.ghostImage.onerror = () => {
            console.error('Hayalet görseli yüklenemedi');
        };
    }

    // Ana çizim fonksiyonu
    render(model) {
        this.clearCanvas();
        this.drawWalls(model.walls);
        this.drawPellets(model.pellets);
        this.drawPowerPellets(model.powerPellets);
        this.drawPacman(model.pacman, model.powerModeTimer > 0);
        this.drawGhosts(model.ghosts, model.powerModeTimer > 0);
        this.drawUI(model);
        
        // Oyun durumuna göre özel mesajlar
        if (model.gameState === 'gameOver') {
            this.drawGameOver();
        } else if (model.gameState === 'levelComplete') {
            this.drawLevelComplete();
        } else if (model.gameState === 'paused') {
            this.drawPaused();
        }
    }

    clearCanvas() {
        // Şeffaf arkaplan (arkaplan görseli görünsün)
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Hafif karanlık overlay ekle
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Duvarları çiz
    drawWalls(walls) {
        this.ctx.fillStyle = '#2121ff';
        walls.forEach(wall => {
            this.ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        });
    }

    // Normal yemleri çiz
    drawPellets(pellets) {
        this.ctx.fillStyle = '#ffff00';
        pellets.forEach(pellet => {
            if (!pellet.eaten) {
                this.ctx.beginPath();
                this.ctx.arc(pellet.x, pellet.y, 3, 0, 2 * Math.PI);
                this.ctx.fill();
            }
        });
    }

    // Güç yemlerini çiz
    drawPowerPellets(powerPellets) {
        this.ctx.fillStyle = '#ffff00';
        powerPellets.forEach(pellet => {
            if (!pellet.eaten) {
                this.ctx.beginPath();
                this.ctx.arc(pellet.x, pellet.y, 8, 0, 2 * Math.PI);
                this.ctx.fill();
                
                // Yanıp sönen efekt
                const time = Date.now() * 0.005;
                const alpha = 0.5 + 0.5 * Math.sin(time);
                this.ctx.globalAlpha = alpha;
                this.ctx.beginPath();
                this.ctx.arc(pellet.x, pellet.y, 12, 0, 2 * Math.PI);
                this.ctx.strokeStyle = '#ffff00';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
                this.ctx.globalAlpha = 1;
            }
        });
    }

    // Pac-Man'ı çiz
    drawPacman(pacman, isPowerMode) {
        this.ctx.save();
        this.ctx.translate(pacman.x, pacman.y);
        
        // Yön açısını hesapla
        let rotation = 0;
        switch (pacman.direction) {
            case 'up': rotation = -Math.PI / 2; break;
            case 'down': rotation = Math.PI / 2; break;
            case 'left': rotation = Math.PI; break;
            case 'right': rotation = 0; break;
        }
        this.ctx.rotate(rotation);

        // Pac-Man'ın ağzını çiz
        this.ctx.fillStyle = isPowerMode ? '#ffffff' : '#ffff00';
        this.ctx.beginPath();
        this.ctx.arc(0, 0, pacman.radius, 0.2, 1.8 * Math.PI);
        this.ctx.lineTo(0, 0);
        this.ctx.fill();

        // Göz
        this.ctx.fillStyle = '#000000';
        this.ctx.beginPath();
        this.ctx.arc(5, -8, 3, 0, 2 * Math.PI);
        this.ctx.fill();

        this.ctx.restore();
    }

    // Hayaletleri çiz
    drawGhosts(ghosts, isPowerMode) {
        ghosts.forEach(ghost => {
            this.ctx.save();
            this.ctx.translate(ghost.x, ghost.y);

            // PNG görseli kullan
            if (this.ghostImage && this.ghostImage.complete) {
                // Güç modunda hayaletler mavi ve yanıp söner
                if (isPowerMode) {
                    const time = Date.now() * 0.01;
                    const alpha = 0.5 + 0.5 * Math.sin(time);
                    this.ctx.globalAlpha = alpha;
                    this.ctx.filter = 'hue-rotate(240deg) brightness(1.5)'; // Mavi ton
                } else {
                    this.ctx.globalAlpha = 1;
                    this.ctx.filter = 'none';
                }

                // Hayalet görselini çiz
                const size = ghost.radius * 2;
                this.ctx.drawImage(
                    this.ghostImage,
                    -size/2, -size/2,
                    size, size
                );

                this.ctx.globalAlpha = 1;
                this.ctx.filter = 'none';
            } else {
                // Fallback: Eski çizim yöntemi (görsel yüklenene kadar)
                if (isPowerMode) {
                    const time = Date.now() * 0.01;
                    const alpha = 0.5 + 0.5 * Math.sin(time);
                    this.ctx.globalAlpha = alpha;
                    this.ctx.fillStyle = '#0000ff';
                } else {
                    this.ctx.fillStyle = ghost.color;
                }

                // Hayalet gövdesi
                this.ctx.beginPath();
                this.ctx.arc(0, 0, ghost.radius, Math.PI, 0);
                this.ctx.lineTo(-ghost.radius, 0);
                this.ctx.lineTo(-ghost.radius, ghost.radius);
                this.ctx.lineTo(ghost.radius, ghost.radius);
                this.ctx.lineTo(ghost.radius, 0);
                this.ctx.closePath();
                this.ctx.fill();

                // Gözler
                this.ctx.fillStyle = '#ffffff';
                this.ctx.beginPath();
                this.ctx.arc(-5, -5, 4, 0, 2 * Math.PI);
                this.ctx.arc(5, -5, 4, 0, 2 * Math.PI);
                this.ctx.fill();

                // Göz bebekleri
                this.ctx.fillStyle = '#000000';
                this.ctx.beginPath();
                this.ctx.arc(-5, -5, 2, 0, 2 * Math.PI);
                this.ctx.arc(5, -5, 2, 0, 2 * Math.PI);
                this.ctx.fill();
            }

            this.ctx.restore();
        });
    }

    // Kullanıcı arayüzünü çiz
    drawUI(model) {
        // Skor
        document.getElementById('score').textContent = `Skor: ${model.score}`;
        document.getElementById('lives').textContent = `Can: ${model.lives}`;
        document.getElementById('level').textContent = `Seviye: ${model.level}`;

        // Can göstergesi (küçük Pac-Man'lar)
        this.drawLivesIndicator(model.lives);
    }

    // Can göstergesini çiz
    drawLivesIndicator(lives) {
        this.ctx.fillStyle = '#ffff00';
        for (let i = 0; i < lives; i++) {
            this.ctx.beginPath();
            this.ctx.arc(50 + i * 30, 550, 10, 0.2, 1.8 * Math.PI);
            this.ctx.lineTo(50 + i * 30, 550);
            this.ctx.fill();
        }
    }

    // Oyun bitti mesajı
    drawGameOver() {
        this.ctx.fillStyle = '#ff0000';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('OYUN BİTTİ!', this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '24px Arial';
        this.ctx.fillText('Tekrar başlamak için R tuşuna basın', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }

    // Seviye tamamlandı mesajı
    drawLevelComplete() {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('SEVİYE TAMAMLANDI!', this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Devam etmek için herhangi bir tuşa basın', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }

    // Duraklatıldı mesajı
    drawPaused() {
        this.ctx.fillStyle = '#ffff00';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('OYUN DURAKLATILDI', this.canvas.width / 2, this.canvas.height / 2);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Devam etmek için P tuşuna basın', this.canvas.width / 2, this.canvas.height / 2 + 50);
    }

    // Animasyon efekti (yem yendiğinde)
    drawPelletEatenEffect(x, y) {
        this.ctx.save();
        this.ctx.globalAlpha = 0.8;
        this.ctx.fillStyle = '#ffff00';
        
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * 2 * Math.PI;
            const radius = 20;
            const particleX = x + Math.cos(angle) * radius;
            const particleY = y + Math.sin(angle) * radius;
            
            this.ctx.beginPath();
            this.ctx.arc(particleX, particleY, 2, 0, 2 * Math.PI);
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }
}
