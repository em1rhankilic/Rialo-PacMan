/**
 * ANA OYUN DOSYASI
 * MVP mimarisini birleştirir ve oyunu başlatır
 */
class PacmanGame {
    constructor() {
        this.model = null;
        this.view = null;
        this.presenter = null;
        this.isInitialized = false;
        
        this.init();
    }

    init() {
        try {
            // DOM yüklendiğinde başlat
            if (document.readyState === 'loading') {
                document.addEventListener('DOMContentLoaded', () => this.startGame());
            } else {
                this.startGame();
            }
        } catch (error) {
            console.error('Oyun başlatılırken hata:', error);
            this.showError('Oyun başlatılamadı: ' + error.message);
        }
    }

    startGame() {
        try {
            // Model oluştur
            this.model = new GameModel();
            
            // View oluştur
            this.view = new GameView('gameCanvas');
            
            // Presenter oluştur (Model ve View'ı bağlar)
            this.presenter = new GamePresenter(this.model, this.view);
            
            this.isInitialized = true;
            
            // Başlangıç ekranını göster
            this.showStartScreen();
            
            console.log('Pac-Man MVP oyunu başarıyla başlatıldı!');
            
        } catch (error) {
            console.error('Oyun başlatılırken hata:', error);
            this.showError('Oyun başlatılamadı: ' + error.message);
        }
    }

    showStartScreen() {
        // Başlangıç ekranı
        const startScreen = document.createElement('div');
        startScreen.id = 'startScreen';
        startScreen.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 40px;
            border-radius: 20px;
            text-align: center;
            border: 2px solid #2121ff;
            z-index: 1000;
        `;
        
        startScreen.innerHTML = `
            <h1 style="color: #ffff00; font-size: 48px; margin: 0 0 20px 0;">PAC-MAN</h1>
            <div style="margin: 20px 0;">
                <h3>Kontroller:</h3>
                <p>🔼 Yukarı: Ok yukarı, W</p>
                <p>🔽 Aşağı: Ok aşağı, S</p>
                <p>◀️ Sol: Ok sol, A</p>
                <p>▶️ Sağ: Ok sağ, D</p>
                <p>⏸️ Duraklat: Boşluk, P</p>
                <p>🔄 Yeniden başlat: R</p>
            </div>
            <button id="startButton" style="
                background: #ffff00;
                color: #000;
                border: none;
                padding: 15px 30px;
                font-size: 18px;
                border-radius: 10px;
                cursor: pointer;
                font-weight: bold;
            ">OYUNA BAŞLA</button>
        `;
        
        document.body.appendChild(startScreen);
        
        // Başlat butonuna tıklama
        document.getElementById('startButton').addEventListener('click', () => {
            startScreen.remove();
            this.presenter.model.gameState = 'playing';
        });
    }

    showError(message) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: #ff0000;
            color: white;
            padding: 20px;
            border-radius: 10px;
            text-align: center;
            z-index: 10000;
            font-family: Arial, sans-serif;
        `;
        errorDiv.textContent = message;
        document.body.appendChild(errorDiv);
        
        setTimeout(() => {
            errorDiv.remove();
        }, 5000);
    }

    // Oyunu yeniden başlat
    restart() {
        if (this.isInitialized) {
            this.presenter.restartGame();
        }
    }

    // Oyunu durdur
    pause() {
        if (this.isInitialized) {
            this.presenter.togglePause();
        }
    }

    // Oyunu devam ettir
    resume() {
        if (this.isInitialized) {
            this.presenter.togglePause();
        }
    }

    // Oyun durumunu al
    getGameState() {
        return this.isInitialized ? this.model.gameState : 'not_initialized';
    }

    // Skoru al
    getScore() {
        return this.isInitialized ? this.model.score : 0;
    }

    // Kalan canı al
    getLives() {
        return this.isInitialized ? this.model.lives : 0;
    }

    // Seviyeyi al
    getLevel() {
        return this.isInitialized ? this.model.level : 1;
    }
}

// Global oyun instance'ı
let game;

// Sayfa yüklendiğinde oyunu başlat
window.addEventListener('load', () => {
    game = new PacmanGame();
});

// Hata yakalama
window.addEventListener('error', (event) => {
    console.error('Oyun hatası:', event.error);
    if (game) {
        game.showError('Beklenmeyen hata: ' + event.error.message);
    }
});

// Oyunu test etmek için global fonksiyonlar
window.gameControls = {
    restart: () => game?.restart(),
    pause: () => game?.pause(),
    resume: () => game?.resume(),
    getState: () => game?.getGameState(),
    getScore: () => game?.getScore(),
    getLives: () => game?.getLives(),
    getLevel: () => game?.getLevel()
};

// Konsol bilgileri
console.log(`
🎮 PAC-MAN MVP OYUNU BAŞLATILDI!

📁 Dosya Yapısı:
├── index.html (Ana HTML)
├── js/model.js (Veri katmanı)
├── js/view.js (Görsel katman)
├── js/presenter.js (Mantık katmanı)
└── js/game.js (Ana oyun)

🎯 MVP Mimarisi:
• Model: Oyun verilerini tutar
• View: Ekranda çizer
• Presenter: Mantık ve karar verir

🎮 Kontroller:
• Hareket: Ok tuşları veya WASD
• Duraklat: Boşluk veya P
• Yeniden başlat: R

🔧 Test için: gameControls.restart(), gameControls.pause() vb.
`);
