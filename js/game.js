/**
 * 主遊戲引擎
 * 統合所有遊戲系統並運行遊戲循環
 */

class Game {
    constructor() {
        // Canvas 設置
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        
        // 遊戲狀態
        this.state = 'menu'; // menu, playing, paused, gameover, victory, rest
        this.score = 0;
        this.level = 1;
        this.kills = 0;
        this.difficulty = 1;
        this.gameMode = 'normal'; // normal, endless
        
        // 最高分系統
        this.highScore = parseInt(localStorage.getItem('highScore') || '0');
        
        // 慢動作系統
        this.slowMotion = false;
        this.slowMotionTime = 0;
        this.slowMotionDuration = 0.5;
        this.slowMotionFactor = 0.3;
        
        // 連殺系統
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboTimeout = 2; // 2秒內未擊殺則重置
        this.comboMultiplier = 1.0;
        this.maxComboThisGame = 0;
        
        // 遊戲時間
        this.gameTime = 0;
        this.gameStartTime = 0;
        
        // 統計數據
        this.stats = {
            totalKills: parseInt(localStorage.getItem('totalKills') || '0'),
            totalGames: parseInt(localStorage.getItem('totalGames') || '0'),
            totalTime: parseInt(localStorage.getItem('totalTime') || '0'),
            maxLevel: parseInt(localStorage.getItem('maxLevel') || '0'),
            maxCombo: parseInt(localStorage.getItem('maxCombo') || '0'),
            flawlessBoss: parseInt(localStorage.getItem('flawlessBoss') || '0'),
            uniqueBosses: this.loadUniqueBosses(),
            fastClear: parseInt(localStorage.getItem('fastClear') || '0')
        };
        
        // 螢幕效果
        this.gameContainer = document.getElementById('game-container');
        
        // 遊戲系統
        this.particleSystem = new ParticleSystem();
        this.bulletManager = new BulletManager();
        this.enemyManager = new EnemyManager();
        this.audioManager = new AudioManager();
        this.uiManager = new UIManager();
        this.fullscreenManager = new FullscreenManager(document.getElementById('game-container'));
        this.damageNumberManager = new DamageNumberManager();
        this.powerUpManager = new PowerUpManager();
        this.achievementManager = new AchievementManager();
        
        // 玩家
        this.player = null;
        
        // 輸入處理
        this.keys = {};
        this.mouseButtons = { left: false, right: false };
        this.mouseX = 0;
        this.mouseY = 0;
        
        // 遊戲循環
        this.lastTime = 0;
        this.animationId = null;
        
        // 設置事件監聽
        this.setupEventListeners();
        this.setupUICallbacks();
        
        // 初始化星空
        this.particleSystem.createStarfield(this.canvas, 150);
        
        // 開始渲染循環（即使在選單也渲染星空）
        this.startGameLoop();
    }
    
    loadUniqueBosses() {
        const saved = localStorage.getItem('uniqueBosses');
        if (saved) {
            return new Set(JSON.parse(saved));
        }
        return new Set();
    }
    
    saveUniqueBosses() {
        localStorage.setItem('uniqueBosses', JSON.stringify([...this.stats.uniqueBosses]));
    }

    setupEventListeners() {
        // 鍵盤事件
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // 特殊按鍵處理
            if (e.code === 'Escape') {
                e.preventDefault();
                this.togglePause();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // 滑鼠事件
        this.canvas.addEventListener('mousedown', (e) => {
            if (this.state !== 'playing') return;
            
            if (e.button === 0) { // 左鍵
                this.mouseButtons.left = true;
                e.preventDefault();
            } else if (e.button === 2) { // 右鍵
                this.mouseButtons.right = true;
                e.preventDefault();
            }
        });
        
        this.canvas.addEventListener('mouseup', (e) => {
            if (e.button === 0) {
                this.mouseButtons.left = false;
            } else if (e.button === 2) {
                this.mouseButtons.right = false;
            }
        });
        
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });
        
        // 禁用右鍵選單
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
        
        // 窗口大小變化
        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });
        
        // 失去焦點時暫停
        window.addEventListener('blur', () => {
            if (this.state === 'playing') {
                this.pause();
            }
        });
    }

    setupUICallbacks() {
        this.uiManager.onStartGame = () => this.startGame();
        this.uiManager.onResumeGame = () => this.resume();
        this.uiManager.onRestartGame = () => this.restartGame();
        this.uiManager.onQuitGame = () => this.quitToMenu();
        this.uiManager.onPlayAgain = () => this.restartGame();
        this.uiManager.onBackToMenu = () => this.quitToMenu();
        this.uiManager.onEnterEndless = () => this.enterEndlessMode();
        this.uiManager.onSoundChange = (enabled) => {
            this.audioManager.setEnabled(enabled);
            if (!enabled) {
                this.audioManager.stopBGM();
            } else if (this.state === 'playing') {
                // 根據當前狀態恢復BGM
                if (this.enemyManager.isBossPhase()) {
                    this.audioManager.changeBGM('boss');
                } else {
                    this.audioManager.changeBGM('game');
                }
            }
        };
    }

    resizeCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        // 重新創建星空以適應新尺寸
        if (this.particleSystem) {
            this.particleSystem.createStarfield(this.canvas, 150);
        }
    }

    startGame() {
        // 初始化音頻（需要用戶交互）
        this.audioManager.init();
        const soundEnabled = this.uiManager.getSoundEnabled();
        this.audioManager.setEnabled(soundEnabled);
        
        // 啟動BGM
        if (soundEnabled) {
            this.audioManager.startBGM('game');
            this.audioManager.currentBGM = 'game';
        }
        
        // 獲取難度設置
        this.difficulty = this.uiManager.getDifficulty();
        
        // 重置遊戲狀態
        this.score = 0;
        this.level = 1;
        this.kills = 0;
        
        // 重置連殺系統
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboMultiplier = 1.0;
        this.maxComboThisGame = 0;
        
        // 遊戲時間
        this.gameTime = 0;
        this.gameStartTime = Date.now();
        
        // 統計計數
        this.stats.totalGames++;
        localStorage.setItem('totalGames', this.stats.totalGames.toString());
        
        // 創建玩家
        this.player = new Player(this.canvas.width / 2, this.canvas.height - 100);
        
        // 重置遊戲系統
        this.bulletManager.clear();
        this.enemyManager.clear();
        this.particleSystem.clear();
        this.powerUpManager.clear();
        this.uiManager.hideCombo();
        
        // 開始第一波
        this.enemyManager.startWave(this.level, this.difficulty);
        
        // 更新UI
        this.uiManager.hideAllScreens();
        this.uiManager.showHUD();
        this.updateUI();
        
        // 設置狀態
        this.state = 'playing';
    }

    restartGame() {
        this.startGame();
    }

    pause() {
        if (this.state === 'playing') {
            this.state = 'paused';
            this.uiManager.updatePauseStats(
                this.score,
                this.level,
                this.kills,
                this.maxComboThisGame,
                this.gameTime,
                this.player ? this.player.weaponLevel : 1
            );
            this.uiManager.showScreen('pause');
        }
    }

    resume() {
        if (this.state === 'paused') {
            this.state = 'playing';
            this.uiManager.hideAllScreens();
        }
    }

    togglePause() {
        if (this.state === 'playing') {
            this.pause();
        } else if (this.state === 'paused') {
            this.resume();
        }
    }

    quitToMenu() {
        this.state = 'menu';
        this.uiManager.showScreen('start');
        this.uiManager.hideHUD();
        this.uiManager.hideBossHealthBar();
        
        // 清理遊戲
        if (this.player) {
            this.player = null;
        }
        this.bulletManager.clear();
        this.enemyManager.clear();
        this.particleSystem.clear();
        this.damageNumberManager.clear();
        this.powerUpManager.clear();
        
        // 停止BGM（選單不播放音樂）
        this.audioManager.stopBGM();
    }

    gameOver() {
        this.state = 'gameover';
        
        // 更新統計
        this.stats.totalKills += this.kills;
        this.stats.totalTime += Math.floor(this.gameTime);
        if (this.level > this.stats.maxLevel) {
            this.stats.maxLevel = this.level;
        }
        
        // 保存統計
        localStorage.setItem('totalKills', this.stats.totalKills.toString());
        localStorage.setItem('totalTime', this.stats.totalTime.toString());
        localStorage.setItem('maxLevel', this.stats.maxLevel.toString());
        
        // 檢查成就
        this.stats.highScore = this.highScore;
        const newAchievements = this.achievementManager.check(this.stats);
        
        this.uiManager.hideHUD();
        this.uiManager.showGameOver(this.score, this.level, this.kills, this.highScore);
        this.audioManager.playGameOver();
    }
    
    triggerSlowMotion() {
        this.slowMotion = true;
        this.slowMotionTime = this.slowMotionDuration;
    }
    
    updateComboMultiplier() {
        if (this.comboCount >= 15) {
            this.comboMultiplier = 5.0;
        } else if (this.comboCount >= 10) {
            this.comboMultiplier = 3.0;
        } else if (this.comboCount >= 5) {
            this.comboMultiplier = 2.0;
        } else if (this.comboCount >= 3) {
            this.comboMultiplier = 1.5;
        } else {
            this.comboMultiplier = 1.0;
        }
        
        // 武器自動升級
        const killThresholds = [0, 25, 50, 100];
        for (let i = killThresholds.length - 1; i >= 0; i--) {
            if (this.kills >= killThresholds[i] && this.player.weaponLevel < i + 1) {
                this.player.weaponLevel = i + 1;
                this.uiManager.updateWeaponLevel(this.player.weaponLevel);
                break;
            }
        }
    }
    
    resetCombo() {
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboMultiplier = 1.0;
        this.uiManager.hideCombo();
    }
    
    triggerKillFeedback() {
        // 擊殺回饋（已禁用閃光和震動）
        return;
    }
    
    triggerScreenShake(intensity = 'light') {
        // 震動效果已禁用
        return;
    }
    
    triggerScreenFlash() {
        // 閃光效果已禁用
        return;
    }
    
    handlePowerUpCollection() {
        const playerBounds = this.player.getBounds();
        const powerups = this.powerUpManager.getPowerUps();
        
        for (let powerup of powerups) {
            if (powerup.isDead()) continue;
            
            const powerupBounds = powerup.getBounds();
            
            // 檢測碰撞
            if (CollisionDetector.checkAABB(playerBounds, powerupBounds)) {
                this.collectPowerUp(powerup);
                powerup.markDead();
            }
        }
    }
    
    collectPowerUp(powerup) {
        const type = powerup.getType();
        
        switch (type) {
            case 'health':
                if (this.player.lives < this.player.maxLives) {
                    this.player.lives++;
                    this.updateUI();
                }
                break;
                
            case 'power':
                // 武器升級
                if (this.player.upgradeWeapon()) {
                    this.updateUI();
                }
                break;
                
            case 'shield':
                this.player.activateShield();
                break;
                
            case 'score':
                // 雙倍分數15秒
                // TODO: 實現計時器
                this.score += 500;
                this.updateUI();
                break;
                
            case 'bomb':
                // 清除所有敵人和子彈
                for (let enemy of this.enemyManager.getEnemies()) {
                    if (!enemy.isDead()) {
                        enemy.hit(999);
                        this.score += enemy.getScore();
                        this.particleSystem.createExplosion(enemy.x, enemy.y, 20);
                    }
                }
                this.bulletManager.getEnemyBullets().forEach(b => b.markDead());
                this.updateUI();
                break;
                
            case 'invincible':
                this.player.invincible = true;
                this.player.invincibleTime = 5;
                break;
        }
        
        // 播放拾取音效
        this.audioManager.playHit();
    }

    spawnBoss() {
        // 顯示Boss警告
        this.uiManager.showBossWarning(this.level);
        
        // 記錄遇到的Boss類型
        const bossType = ((this.level - 1) % 6) + 1;
        this.stats.uniqueBosses.add(bossType);
        this.saveUniqueBosses();
        
        // 螢幕震動
        this.triggerScreenShake('heavy');
        
        // 3秒後生成Boss
        setTimeout(() => {
            if (this.state === 'playing') {
                this.enemyManager.spawnBoss(this.canvas, this.level);
                
                // 顯示Boss血量條
                const boss = this.enemyManager.getBoss();
                this.uiManager.showBossHealthBar(this.level, boss.maxHealth);
            }
        }, 3000);
    }

    nextLevel() {
        // 隱藏Boss血量條
        this.uiManager.hideBossHealthBar();
        
        this.level++;
        
        // 檢查是否通關（第10關）
        if (this.level > 10 && this.gameMode === 'normal') {
            this.showVictory();
            return;
        }
        
        // 檢查是否是大關（每5關）
        if (this.level % 5 === 1 && this.level > 1) {
            this.showRestScreen();
            return;
        }
        
        this.continueToNextWave();
    }
    
    continueToNextWave() {
        this.enemyManager.startWave(this.level, this.difficulty);
        this.audioManager.playLevelComplete();
        this.updateUI();
        
        // 顯示關卡通知
        this.uiManager.showLevelNotification(this.level);
        
        // 恢復玩家一些生命值（獎勵）
        if (this.player.lives < this.player.maxLives && this.level % 3 === 0) {
            this.player.lives++;
            this.updateUI();
        }
        
        // 不在這裡切換BGM，由enemy manager處理
    }
    
    showVictory() {
        this.state = 'victory';
        
        // 更新統計
        this.stats.totalKills += this.kills;
        this.stats.totalTime += Math.floor(this.gameTime);
        if (this.level > this.stats.maxLevel) {
            this.stats.maxLevel = this.level;
        }
        
        localStorage.setItem('totalKills', this.stats.totalKills.toString());
        localStorage.setItem('totalTime', this.stats.totalTime.toString());
        localStorage.setItem('maxLevel', this.stats.maxLevel.toString());
        
        // 檢查成就
        this.stats.highScore = this.highScore;
        this.achievementManager.check(this.stats);
        
        this.uiManager.hideHUD();
        this.uiManager.showVictory(this.score, this.kills, this.gameTime);
        this.audioManager.stopBGM();
    }
    
    showRestScreen() {
        this.state = 'rest';
        const stage = Math.floor((this.level - 1) / 5) + 1;
        this.uiManager.showRestScreen(stage, this.level);
        
        // 5秒後繼續
        setTimeout(() => {
            if (this.state === 'rest') {
                this.state = 'playing';
                this.uiManager.hideAllScreens();
                this.continueToNextWave();
            }
        }, 5000);
    }
    
    enterEndlessMode() {
        this.gameMode = 'endless';
        this.state = 'playing';
        this.uiManager.hideAllScreens();
        this.uiManager.showHUD();
        this.continueToNextWave();
        this.audioManager.changeBGM('game');
    }

    updateUI() {
        this.uiManager.updateScore(this.score);
        this.uiManager.updateLevel(this.level);
        this.uiManager.updateLives(this.player ? this.player.lives : 0);
    }

    update(deltaTime) {
        if (this.state !== 'playing') {
            // 只更新星空背景
            this.particleSystem.updateStarfield(deltaTime, this.canvas);
            return;
        }
        
        // 更新遊戲時間
        this.gameTime = (Date.now() - this.gameStartTime) / 1000;
        
        // 慢動作效果
        if (this.slowMotion) {
            this.slowMotionTime -= deltaTime;
            if (this.slowMotionTime <= 0) {
                this.slowMotion = false;
            }
            deltaTime *= this.slowMotionFactor;
        }
        
        // 更新玩家
        if (this.player) {
            this.player.handleInput(this.keys, this.mouseButtons);
            this.player.update(deltaTime, this.canvas);
            
            // 玩家射擊
            if (this.player.shoot(this.bulletManager)) {
                this.audioManager.playShoot();
            }
            
            // 創建推進器粒子
            this.player.createThrusterParticles(this.particleSystem);
        }
        
        // 更新敵人
        this.enemyManager.update(
            deltaTime,
            this.canvas,
            this.player.x,
            this.player.y,
            this.bulletManager,
            this.powerUpManager,
            this.audioManager
        );
        
        // 更新子彈（傳入敵人列表用於追蹤，但限制數量）
        const allEnemies = this.enemyManager.getEnemies();
        const boss = this.enemyManager.getBoss();
        
        // 只傳入最近的20個敵人用於追蹤（性能優化）
        const trackingTargets = allEnemies.slice(0, 20);
        if (boss && !boss.isDead()) {
            trackingTargets.push(boss);
        }
        
        this.bulletManager.update(deltaTime, this.canvas, trackingTargets);
        
        // 更新粒子
        this.particleSystem.update(deltaTime);
        this.particleSystem.updateStarfield(deltaTime, this.canvas);
        
        // 更新傷害數字
        this.damageNumberManager.update(deltaTime);
        
        // 更新道具
        this.powerUpManager.update(deltaTime, this.canvas);
        
        // 碰撞檢測
        const collisionResult = CollisionDetector.handleAllCollisions(
            this.player,
            this.bulletManager,
            this.enemyManager,
            this.particleSystem,
            this.audioManager,
            this.damageNumberManager
        );
        
        // 更新分數和連殺
        if (collisionResult.kills > 0) {
            // 更新連殺
            this.comboCount += collisionResult.kills;
            this.comboTimer = this.comboTimeout;
            this.updateComboMultiplier();
            this.uiManager.updateCombo(this.comboCount, this.comboMultiplier);
            
            // 應用連殺倍數
            const bonusScore = Math.floor(collisionResult.score * this.comboMultiplier);
            this.score += bonusScore;
            this.kills += collisionResult.kills;
            
            // 擊殺回饋效果
            this.triggerKillFeedback();
            
            this.updateUI();
            
            // 更新最高分
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('highScore', this.highScore.toString());
            }
        } else if (collisionResult.score > 0) {
            // Boss擊殺分數（不計入連殺）
            this.score += collisionResult.score;
            this.updateUI();
            
            if (this.score > this.highScore) {
                this.highScore = this.score;
                localStorage.setItem('highScore', this.highScore.toString());
            }
        }
        
        // 道具拾取檢測
        this.handlePowerUpCollection();
        
        // 更新連殺計時器
        if (this.comboCount > 0) {
            this.comboTimer -= deltaTime;
            if (this.comboTimer <= 0) {
                this.resetCombo();
            }
            
            // 更新最高連殺記錄
            if (this.comboCount > this.maxComboThisGame) {
                this.maxComboThisGame = this.comboCount;
                if (this.comboCount > this.stats.maxCombo) {
                    this.stats.maxCombo = this.comboCount;
                    localStorage.setItem('maxCombo', this.stats.maxCombo.toString());
                }
            }
        }
        
        // 更新HUD
        this.uiManager.updateEnergy(this.player.energy, this.player.maxEnergy);
        this.uiManager.updateWeaponLevel(this.player.weaponLevel);
        
        // Boss被擊敗時觸發慢動作
        if (collisionResult.bossKilled) {
            this.triggerSlowMotion();
            this.triggerScreenShake('heavy');
        }
        
        // 檢查玩家是否死亡
        if (collisionResult.playerHit) {
            this.updateUI();
            
            if (!this.player.isAlive()) {
                this.gameOver();
            }
        }
        
        // 檢查是否完成當前波（小怪清完，生成Boss）
        if (this.enemyManager.isWaveComplete()) {
            this.spawnBoss();
        }
        
        // 檢查Boss是否被擊敗
        if (this.enemyManager.isBossDefeated()) {
            // Boss擊敗後切回遊戲BGM
            this.audioManager.changeBGM('game');
            this.nextLevel();
        }
        
        // 更新Boss血量條
        if (this.enemyManager.isBossPhase()) {
            const boss = this.enemyManager.getBoss();
            if (boss && !boss.isDead()) {
                this.uiManager.updateBossHealth(boss.health, boss.maxHealth);
            }
        }
    }

    draw() {
        // 清空畫布
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 繪製星空背景（所有狀態都繪製）
        this.particleSystem.drawStarfield(this.ctx);
        
        if (this.state === 'playing' || this.state === 'paused') {
            // 繪製遊戲元素
            this.particleSystem.draw(this.ctx);
            this.enemyManager.draw(this.ctx);
            this.bulletManager.draw(this.ctx);
            
            if (this.player) {
                this.player.draw(this.ctx);
            }
            
            // 繪製傷害數字
            this.damageNumberManager.draw(this.ctx);
            
            // 繪製道具
            this.powerUpManager.draw(this.ctx);
        }
        
        // 繪製暫停提示
        if (this.state === 'paused') {
            this.ctx.save();
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.restore();
        }
    }

    gameLoop(currentTime) {
        // 計算 delta time（秒）
        const deltaTime = this.lastTime ? (currentTime - this.lastTime) / 1000 : 0;
        this.lastTime = currentTime;
        
        // 限制最大 delta time（防止遊戲在標籤頁切換後跳躍）
        const cappedDeltaTime = Math.min(deltaTime, 0.1);
        
        // 更新和繪製
        this.update(cappedDeltaTime);
        this.draw();
        
        // 繼續循環
        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    startGameLoop() {
        if (!this.animationId) {
            this.lastTime = 0;
            this.gameLoop(0);
        }
    }

    stopGameLoop() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }
}

// 當頁面載入完成時啟動遊戲
window.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
});

