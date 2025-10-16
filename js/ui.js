/**
 * UI 組件邏輯
 * 處理遊戲界面交互和顯示
 */

class UIManager {
    constructor() {
        this.screens = {
            start: document.getElementById('start-screen'),
            pause: document.getElementById('pause-screen'),
            gameover: document.getElementById('gameover-screen'),
            victory: document.getElementById('victory-screen'),
            rest: document.getElementById('rest-screen')
        };
        
        this.hud = document.getElementById('game-hud');
        
        this.elements = {
            score: document.getElementById('score'),
            level: document.getElementById('level'),
            lives: document.getElementById('lives'),
            finalScore: document.getElementById('final-score'),
            finalLevel: document.getElementById('final-level'),
            killCount: document.getElementById('kill-count'),
            levelNotification: document.getElementById('level-notification'),
            notificationLevel: document.getElementById('notification-level'),
            bossHealthBar: document.getElementById('boss-health-bar'),
            bossHealthFill: document.getElementById('boss-health-fill'),
            bossHealthCurrent: document.getElementById('boss-health-current'),
            bossHealthMax: document.getElementById('boss-health-max'),
            bossLevel: document.getElementById('boss-level'),
            bossWarning: document.getElementById('boss-warning'),
            bossName: document.getElementById('boss-name'),
            comboDisplay: document.getElementById('combo-display'),
            comboCount: document.getElementById('combo-count'),
            comboMultiplier: document.getElementById('combo-multiplier'),
            weaponLevel: document.getElementById('weapon-level'),
            energyBar: document.getElementById('energy-bar'),
            pauseScore: document.getElementById('pause-score'),
            pauseLevel: document.getElementById('pause-level'),
            pauseKills: document.getElementById('pause-kills'),
            pauseCombo: document.getElementById('pause-combo'),
            pauseTime: document.getElementById('pause-time'),
            pauseWeapon: document.getElementById('pause-weapon')
        };
        
        this.buttons = {
            start: document.getElementById('start-button'),
            resume: document.getElementById('resume-button'),
            restart: document.getElementById('restart-button'),
            quit: document.getElementById('quit-button'),
            playAgain: document.getElementById('play-again-button'),
            backMenu: document.getElementById('back-menu-button'),
            endless: document.getElementById('endless-button'),
            victoryMenu: document.getElementById('victory-menu-button')
        };
        
        // 自訂下拉選單
        this.dropdowns = {
            difficulty: new CustomDropdown('difficulty-dropdown', 'normal'),
            sound: new CustomDropdown('sound-dropdown', 'on')
        };
        
        this.setupEventListeners();
        this.updateHighScoreDisplay();
    }

    setupEventListeners() {
        // 開始按鈕
        this.buttons.start.addEventListener('click', () => {
            if (this.onStartGame) {
                this.onStartGame();
            }
        });
        
        // 繼續按鈕
        this.buttons.resume.addEventListener('click', () => {
            if (this.onResumeGame) {
                this.onResumeGame();
            }
        });
        
        // 重新開始按鈕
        this.buttons.restart.addEventListener('click', () => {
            if (this.onRestartGame) {
                this.onRestartGame();
            }
        });
        
        // 退出按鈕
        this.buttons.quit.addEventListener('click', () => {
            if (this.onQuitGame) {
                this.onQuitGame();
            }
        });
        
        // 再玩一次按鈕
        this.buttons.playAgain.addEventListener('click', () => {
            if (this.onPlayAgain) {
                this.onPlayAgain();
            }
        });
        
        // 返回主選單按鈕
        this.buttons.backMenu.addEventListener('click', () => {
            if (this.onBackToMenu) {
                this.onBackToMenu();
            }
        });
        
        // 無盡模式按鈕
        if (this.buttons.endless) {
            this.buttons.endless.addEventListener('click', () => {
                if (this.onEnterEndless) {
                    this.onEnterEndless();
                }
            });
        }
        
        // 通關返回選單按鈕
        if (this.buttons.victoryMenu) {
            this.buttons.victoryMenu.addEventListener('click', () => {
                if (this.onBackToMenu) {
                    this.onBackToMenu();
                }
            });
        }
        
        // 音效設定變更
        this.dropdowns.sound.onChange = (value) => {
            if (this.onSoundChange) {
                this.onSoundChange(value === 'on');
            }
        };
    }

    showScreen(screenName) {
        // 隱藏所有畫面
        for (let name in this.screens) {
            this.screens[name].classList.add('hidden');
        }
        
        // 顯示指定畫面
        if (this.screens[screenName]) {
            this.screens[screenName].classList.remove('hidden');
        }
    }

    hideAllScreens() {
        for (let name in this.screens) {
            this.screens[name].classList.add('hidden');
        }
    }

    showHUD() {
        this.hud.classList.remove('hidden');
    }

    hideHUD() {
        this.hud.classList.add('hidden');
    }

    updateScore(score) {
        this.elements.score.textContent = score;
    }

    updateLevel(level) {
        this.elements.level.textContent = level;
    }

    updateLives(lives) {
        this.elements.lives.textContent = '❤'.repeat(Math.max(0, lives));
    }

    showGameOver(score, level, kills, highScore) {
        this.elements.finalScore.textContent = score;
        this.elements.finalLevel.textContent = level;
        this.elements.killCount.textContent = kills;
        
        // 顯示是否破紀錄
        const scoreElement = this.elements.finalScore.parentElement;
        if (score >= highScore && score > 0) {
            if (!scoreElement.querySelector('.new-record')) {
                const badge = document.createElement('span');
                badge.className = 'new-record';
                badge.textContent = '新紀錄！';
                scoreElement.appendChild(badge);
            }
        } else {
            const badge = scoreElement.querySelector('.new-record');
            if (badge) badge.remove();
        }
        
        this.showScreen('gameover');
    }

    getDifficulty() {
        const value = this.dropdowns.difficulty.getValue();
        switch (value) {
            case 'easy': return 0.7;
            case 'normal': return 1.0;
            case 'hard': return 1.5;
            default: return 1.0;
        }
    }

    getSoundEnabled() {
        return this.dropdowns.sound.getValue() === 'on';
    }

    showLevelNotification(level) {
        // 更新關卡數字
        this.elements.notificationLevel.textContent = level;
        
        // 顯示通知
        this.elements.levelNotification.classList.remove('hidden');
        this.elements.levelNotification.classList.add('show');
        
        // 2秒後隱藏並移除動畫類
        setTimeout(() => {
            this.elements.levelNotification.classList.remove('show');
            setTimeout(() => {
                this.elements.levelNotification.classList.add('hidden');
            }, 300);
        }, 2000);
    }

    showBossHealthBar(level, maxHealth) {
        this.elements.bossLevel.textContent = `關卡 ${level}`;
        this.elements.bossHealthMax.textContent = maxHealth;
        this.elements.bossHealthCurrent.textContent = maxHealth;
        this.elements.bossHealthFill.style.width = '100%';
        this.elements.bossHealthBar.classList.remove('hidden');
    }

    updateBossHealth(currentHealth, maxHealth) {
        const percent = Math.max(0, (currentHealth / maxHealth) * 100);
        this.elements.bossHealthFill.style.width = percent + '%';
        this.elements.bossHealthCurrent.textContent = Math.max(0, Math.ceil(currentHealth));
    }

    hideBossHealthBar() {
        this.elements.bossHealthBar.classList.add('hidden');
    }
    
    updateHighScoreDisplay() {
        const highScore = parseInt(localStorage.getItem('highScore') || '0');
        const display = document.getElementById('high-score-display');
        if (display) {
            display.textContent = highScore;
        }
    }
    
    showBossWarning(level) {
        // Boss名稱根據造型
        const bossNames = [
            'OCTAGON DESTROYER',
            'STELLAR PHANTOM',
            'CRYSTAL GUARDIAN',
            'SHIELD COMMANDER',
            'SPIKE DEVASTATOR',
            'VORTEX MASTER'
        ];
        const bossType = ((level - 1) % 6);
        this.elements.bossName.textContent = bossNames[bossType];
        
        // 顯示警告
        this.elements.bossWarning.classList.remove('hidden');
        this.elements.bossWarning.classList.add('show');
        
        // 3秒後隱藏
        setTimeout(() => {
            this.elements.bossWarning.classList.remove('show');
            setTimeout(() => {
                this.elements.bossWarning.classList.add('hidden');
            }, 500);
        }, 3000);
    }
    
    updateCombo(count, multiplier) {
        if (count < 3) {
            this.hideCombo();
            return;
        }
        
        this.elements.comboCount.textContent = count;
        this.elements.comboMultiplier.textContent = `x${multiplier.toFixed(1)}`;
        
        if (this.elements.comboDisplay.classList.contains('hidden')) {
            this.elements.comboDisplay.classList.remove('hidden');
            this.elements.comboDisplay.classList.add('show');
        } else {
            // 脈動效果
            this.elements.comboDisplay.classList.remove('pulse');
            void this.elements.comboDisplay.offsetWidth; // 強制重排
            this.elements.comboDisplay.classList.add('pulse');
        }
    }
    
    hideCombo() {
        this.elements.comboDisplay.classList.add('hidden');
        this.elements.comboDisplay.classList.remove('show', 'pulse');
    }
    
    updateWeaponLevel(level) {
        if (this.elements.weaponLevel) {
            this.elements.weaponLevel.textContent = `Lv.${level}`;
        }
    }
    
    updateEnergy(current, max) {
        if (this.elements.energyBar) {
            const percent = (current / max) * 100;
            this.elements.energyBar.style.width = percent + '%';
        }
    }
    
    updatePauseStats(score, level, kills, maxCombo, gameTime, weaponLevel) {
        if (this.elements.pauseScore) this.elements.pauseScore.textContent = score;
        if (this.elements.pauseLevel) this.elements.pauseLevel.textContent = level;
        if (this.elements.pauseKills) this.elements.pauseKills.textContent = kills;
        if (this.elements.pauseCombo) this.elements.pauseCombo.textContent = maxCombo;
        if (this.elements.pauseWeapon) this.elements.pauseWeapon.textContent = `Lv.${weaponLevel}`;
        
        if (this.elements.pauseTime) {
            const minutes = Math.floor(gameTime / 60);
            const seconds = Math.floor(gameTime % 60);
            this.elements.pauseTime.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }
    }
    
    showVictory(score, kills, time) {
        document.getElementById('victory-score').textContent = score;
        document.getElementById('victory-kills').textContent = kills;
        
        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);
        document.getElementById('victory-time').textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        this.showScreen('victory');
    }
    
    showRestScreen(stage, nextLevel) {
        document.getElementById('rest-stage').textContent = `第 ${stage} 階段完成`;
        document.getElementById('rest-next').textContent = `準備進入關卡 ${nextLevel}`;
        this.showScreen('rest');
    }

    // 事件處理器（由遊戲設置）
    onStartGame = null;
    onResumeGame = null;
    onRestartGame = null;
    onQuitGame = null;
    onPlayAgain = null;
    onBackToMenu = null;
    onSoundChange = null;
    onEnterEndless = null;
}

/**
 * 自訂下拉選單類別
 */
class CustomDropdown {
    constructor(elementId, defaultValue) {
        this.element = document.getElementById(elementId);
        this.header = this.element.querySelector('.dropdown-header');
        this.selectedSpan = this.element.querySelector('.dropdown-selected');
        this.menu = this.element.querySelector('.dropdown-menu');
        this.items = this.element.querySelectorAll('.dropdown-item');
        this.isOpen = false;
        this.currentValue = defaultValue;
        this.onChange = null;
        
        this.setupListeners();
    }
    
    setupListeners() {
        // 點擊標題切換開關
        this.header.addEventListener('click', (e) => {
            e.stopPropagation();
            this.toggle();
        });
        
        // 點擊選項
        this.items.forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = item.dataset.value;
                const text = item.textContent;
                this.select(value, text);
                this.close();
            });
        });
        
        // 點擊外部關閉
        document.addEventListener('click', () => {
            if (this.isOpen) {
                this.close();
            }
        });
    }
    
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }
    
    open() {
        // 先關閉其他所有下拉選單
        document.querySelectorAll('.custom-dropdown.open').forEach(dd => {
            if (dd !== this.element) {
                dd.classList.remove('open');
            }
        });
        
        this.element.classList.add('open');
        this.isOpen = true;
    }
    
    close() {
        this.element.classList.remove('open');
        this.isOpen = false;
    }
    
    select(value, text) {
        this.currentValue = value;
        this.selectedSpan.textContent = text;
        
        // 更新選中狀態
        this.items.forEach(item => {
            if (item.dataset.value === value) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        });
        
        // 觸發回調
        if (this.onChange) {
            this.onChange(value);
        }
    }
    
    getValue() {
        return this.currentValue;
    }
}

/**
 * 全屏管理
 */
class FullscreenManager {
    constructor(element) {
        this.element = element;
    }

    toggle() {
        if (!document.fullscreenElement &&
            !document.webkitFullscreenElement &&
            !document.mozFullScreenElement &&
            !document.msFullscreenElement) {
            this.enter();
        } else {
            this.exit();
        }
    }

    enter() {
        if (this.element.requestFullscreen) {
            this.element.requestFullscreen();
        } else if (this.element.webkitRequestFullscreen) {
            this.element.webkitRequestFullscreen();
        } else if (this.element.mozRequestFullScreen) {
            this.element.mozRequestFullScreen();
        } else if (this.element.msRequestFullscreen) {
            this.element.msRequestFullscreen();
        }
    }

    exit() {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.mozCancelFullScreen) {
            document.mozCancelFullScreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }

    isFullscreen() {
        return !!(document.fullscreenElement ||
                 document.webkitFullscreenElement ||
                 document.mozFullScreenElement ||
                 document.msFullscreenElement);
    }
}

