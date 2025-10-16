/**
 * 敵人系統
 * 處理各種敵人類型和AI行為
 */

class Enemy {
    constructor(x, y, type = 'basic') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.dead = false;
        
        // 根據類型設置屬性
        this.setTypeProperties();
        
        // AI 相關
        this.aiTimer = 0;
        this.aiDelay = 1 + Math.random() * 2;
        this.movePhase = Math.random() * Math.PI * 2;
        
        // 射擊相關
        this.shootCooldown = 0;
        this.shootDelay = 2 + Math.random() * 2;
    }

    setTypeProperties() {
        switch (this.type) {
            case 'basic':
                this.width = 30;
                this.height = 30;
                this.speed = 100;
                this.health = 1;
                this.maxHealth = 1;
                this.score = 10;
                this.color = '#cccccc';
                this.canShoot = true;
                break;
                
            case 'fast':
                this.width = 25;
                this.height = 25;
                this.speed = 200;
                this.health = 1;
                this.maxHealth = 1;
                this.score = 20;
                this.color = '#aaaaaa';
                this.canShoot = false;
                break;
                
            case 'tank':
                this.width = 40;
                this.height = 40;
                this.speed = 50;
                this.health = 3;
                this.maxHealth = 3;
                this.score = 50;
                this.color = '#888888';
                this.canShoot = true;
                this.shootDelay = 1.5;
                break;
        }
    }

    update(deltaTime, canvas, playerX, playerY) {
        this.aiTimer += deltaTime;
        this.movePhase += deltaTime;
        
        // 更新射擊冷卻
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
        
        // 根據類型執行不同的移動模式
        switch (this.type) {
            case 'basic':
                this.basicMovement(deltaTime, canvas);
                break;
            case 'fast':
                this.fastMovement(deltaTime, canvas, playerX, playerY);
                break;
            case 'tank':
                this.tankMovement(deltaTime, canvas);
                break;
        }
        
        // 檢查是否超出下邊界
        if (this.y > canvas.height + 50) {
            this.dead = true;
        }
    }

    basicMovement(deltaTime, canvas) {
        // 直線向下移動，帶有輕微的正弦波動
        const amplitude = 50;
        const frequency = 2;
        this.x += Math.sin(this.movePhase * frequency) * amplitude * deltaTime;
        this.y += this.speed * deltaTime;
    }

    fastMovement(deltaTime, canvas, playerX, playerY) {
        // 快速追蹤玩家
        const dx = playerX - this.x;
        const dy = playerY - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            this.x += (dx / distance) * this.speed * deltaTime;
            this.y += (dy / distance) * this.speed * deltaTime * 0.5; // 主要向下
        } else {
            this.y += this.speed * deltaTime;
        }
    }

    tankMovement(deltaTime, canvas) {
        // 緩慢移動，大幅度橫向擺動
        const amplitude = 100;
        const frequency = 1;
        this.x += Math.sin(this.movePhase * frequency) * amplitude * deltaTime;
        this.y += this.speed * deltaTime;
    }

    shoot(bulletManager, playerX, playerY) {
        if (this.canShoot && this.shootCooldown <= 0) {
            bulletManager.createEnemyBullet(this.x, this.y + this.height / 2, playerX, playerY);
            this.shootCooldown = this.shootDelay;
            return true;
        }
        return false;
    }

    draw(ctx) {
        ctx.save();
        
        // 添加光暈效果
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        
        // 繪製敵人主體
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#666666';
        ctx.lineWidth = 2;
        
        // 根據類型繪製不同形狀
        switch (this.type) {
            case 'basic':
                this.drawBasic(ctx);
                break;
            case 'fast':
                this.drawFast(ctx);
                break;
            case 'tank':
                this.drawTank(ctx);
                break;
        }
        
        // 繪製血量條（如果不是滿血）
        if (this.health < this.maxHealth) {
            this.drawHealthBar(ctx);
        }
        
        ctx.restore();
    }

    drawBasic(ctx) {
        // 正方形飛船
        ctx.beginPath();
        ctx.rect(
            this.x - this.width / 2,
            this.y - this.height / 2,
            this.width,
            this.height
        );
        ctx.fill();
        ctx.stroke();
        
        // 中心裝飾
        ctx.fillStyle = '#999999';
        ctx.beginPath();
        ctx.arc(this.x, this.y, 8, 0, Math.PI * 2);
        ctx.fill();
    }

    drawFast(ctx) {
        // 菱形飛船
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - this.height / 2);
        ctx.lineTo(this.x + this.width / 2, this.y);
        ctx.lineTo(this.x, this.y + this.height / 2);
        ctx.lineTo(this.x - this.width / 2, this.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawTank(ctx) {
        // 六邊形飛船
        const sides = 6;
        const radius = this.width / 2;
        
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 * i) / sides;
            const x = this.x + Math.cos(angle) * radius;
            const y = this.y + Math.sin(angle) * radius;
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 裝甲線條
        ctx.strokeStyle = '#aaaaaa';
        ctx.lineWidth = 1;
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 * i) / sides;
            const x1 = this.x;
            const y1 = this.y;
            const x2 = this.x + Math.cos(angle) * radius * 0.7;
            const y2 = this.y + Math.sin(angle) * radius * 0.7;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
    }

    drawHealthBar(ctx) {
        const barWidth = this.width;
        const barHeight = 4;
        const barY = this.y - this.height / 2 - 10;
        
        // 背景
        ctx.fillStyle = '#333333';
        ctx.fillRect(
            this.x - barWidth / 2,
            barY,
            barWidth,
            barHeight
        );
        
        // 血量
        const healthPercent = this.health / this.maxHealth;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(
            this.x - barWidth / 2,
            barY,
            barWidth * healthPercent,
            barHeight
        );
    }

    hit(damage) {
        this.health -= damage;
        if (this.health <= 0) {
            this.dead = true;
            return true; // 擊殺
        }
        return false; // 只是擊中
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }

    isDead() {
        return this.dead;
    }

    getScore() {
        return this.score;
    }
}

class EnemyManager {
    constructor() {
        this.enemies = [];
        this.spawnTimer = 0;
        this.spawnDelay = 2;
        this.waveEnemies = 5;
        this.currentWave = 0;
        this.boss = null;
        this.bossPhase = false;
    }

    startWave(waveNumber, difficulty = 1) {
        this.currentWave = waveNumber;
        this.waveEnemies = 5 + waveNumber * 3;
        this.spawnDelay = Math.max(0.5, 2 - waveNumber * 0.1) / difficulty;
        this.bossPhase = false;
        this.boss = null;
    }

    update(deltaTime, canvas, playerX, playerY, bulletManager, powerUpManager, audioManager) {
        // Boss階段
        if (this.bossPhase && this.boss) {
            this.boss.update(deltaTime, canvas, playerX, playerY, bulletManager);
            
            // Boss階段切換BGM
            if (audioManager && audioManager.currentBGM !== 'boss') {
                audioManager.changeBGM('boss');
            }
            return;
        }
        
        // 更新生成計時器
        this.spawnTimer += deltaTime;
        
        // 生成新敵人
        if (this.spawnTimer >= this.spawnDelay && this.waveEnemies > 0) {
            this.spawnEnemy(canvas.width);
            this.spawnTimer = 0;
            this.waveEnemies--;
        }
        
        // 更新所有敵人
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(deltaTime, canvas, playerX, playerY);
            
            // 敵人射擊
            if (Math.random() < 0.01) { // 1% 每幀射擊機率
                enemy.shoot(bulletManager, playerX, playerY);
            }
            
            // 移除死亡敵人並掉落道具
            if (enemy.isDead()) {
                // 嘗試掉落道具
                if (powerUpManager) {
                    powerUpManager.tryDropPowerUp(enemy.x, enemy.y);
                }
                this.enemies.splice(i, 1);
            }
        }
    }

    spawnEnemy(canvasWidth) {
        const x = 50 + Math.random() * (canvasWidth - 100);
        const y = -50;
        
        // 根據波數決定敵人類型
        let type;
        const rand = Math.random();
        const wave = this.currentWave;
        
        if (wave < 2) {
            type = 'basic';
        } else if (wave < 5) {
            if (rand < 0.7) type = 'basic';
            else type = 'fast';
        } else {
            if (rand < 0.5) type = 'basic';
            else if (rand < 0.8) type = 'fast';
            else type = 'tank';
        }
        
        this.enemies.push(new Enemy(x, y, type));
    }

    draw(ctx) {
        for (let enemy of this.enemies) {
            enemy.draw(ctx);
        }
        
        if (this.boss) {
            this.boss.draw(ctx);
        }
    }

    getEnemies() {
        return this.enemies;
    }
    
    spawnBoss(canvas, level) {
        this.bossPhase = true;
        this.boss = new Boss(canvas.width / 2, -100, level);
    }
    
    isBossPhase() {
        return this.bossPhase;
    }
    
    getBoss() {
        return this.boss;
    }
    
    isBossDefeated() {
        return this.bossPhase && this.boss && this.boss.isDead();
    }

    isWaveComplete() {
        // 小怪清完但還沒進入Boss階段
        return this.waveEnemies <= 0 && this.enemies.length === 0 && !this.bossPhase;
    }

    clear() {
        this.enemies = [];
        this.waveEnemies = 0;
        this.boss = null;
        this.bossPhase = false;
    }
}

