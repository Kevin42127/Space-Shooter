/**
 * Boss 系統
 * 每關的最終Boss
 */

class Boss {
    constructor(x, y, level) {
        this.x = x;
        this.y = y;
        this.level = level;
        this.dead = false;
        
        // 根據關卡設置屬性
        this.width = 80 + level * 10;
        this.height = 80 + level * 10;
        this.speed = 80 + level * 5;
        this.maxHealth = 100; // 統一為100血量
        this.health = this.maxHealth;
        this.score = 200 + level * 100;
        
        // Boss顏色（隨關卡變化）
        const grayValue = Math.max(150, 255 - level * 10);
        this.color = `rgb(${grayValue}, ${grayValue}, ${grayValue})`;
        
        // AI 相關
        this.aiTimer = 0;
        this.aiPhase = 0;
        this.movePhase = 0;
        this.moveDirection = 1;
        
        // 射擊相關
        this.shootCooldown = 0;
        this.shootDelay = 0.5; // Boss射擊較快
        this.shootPattern = 0; // 射擊模式
        
        // 特殊攻擊
        this.specialAttackCooldown = 0;
        this.specialAttackDelay = 3 + Math.random() * 2;
        
        // 動畫
        this.pulsePhase = 0;
        
        // 進場動畫
        this.entering = true;
        this.targetY = 150;
        this.y = -this.height;
    }

    update(deltaTime, canvas, playerX, playerY, bulletManager) {
        this.aiTimer += deltaTime;
        this.movePhase += deltaTime;
        this.pulsePhase += deltaTime * 3;
        
        // 進場動畫
        if (this.entering) {
            this.y += 100 * deltaTime;
            if (this.y >= this.targetY) {
                this.y = this.targetY;
                this.entering = false;
            }
            return; // 進場時不攻擊
        }
        
        // 更新射擊冷卻
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
        
        if (this.specialAttackCooldown > 0) {
            this.specialAttackCooldown -= deltaTime;
        }
        
        // Boss移動模式
        this.bossMovement(deltaTime, canvas);
        
        // Boss射擊
        if (this.shootCooldown <= 0) {
            this.bossShoot(bulletManager, playerX, playerY);
            this.shootCooldown = this.shootDelay;
            this.shootPattern = (this.shootPattern + 1) % 3;
        }
        
        // Boss特殊攻擊
        if (this.specialAttackCooldown <= 0) {
            this.specialAttack(bulletManager, playerX, playerY);
            this.specialAttackCooldown = this.specialAttackDelay;
        }
    }

    bossMovement(deltaTime, canvas) {
        // Boss在上方區域來回移動，帶有正弦波動
        const amplitude = 150;
        const frequency = 1;
        
        // 橫向移動
        this.x += this.speed * this.moveDirection * deltaTime;
        
        // 邊界反彈
        if (this.x < this.width / 2 + 50 || this.x > canvas.width - this.width / 2 - 50) {
            this.moveDirection *= -1;
        }
        
        // 縱向輕微擺動
        const baseY = this.targetY;
        this.y = baseY + Math.sin(this.movePhase * frequency) * 30;
    }

    bossShoot(bulletManager, playerX, playerY) {
        // 根據射擊模式發射不同彈幕
        switch (this.shootPattern) {
            case 0:
                // 三連發指向玩家
                for (let i = -1; i <= 1; i++) {
                    bulletManager.createEnemyBullet(
                        this.x + i * 30,
                        this.y + this.height / 2,
                        playerX + i * 50,
                        playerY
                    );
                }
                break;
                
            case 1:
                // 扇形散射
                for (let i = -2; i <= 2; i++) {
                    const angle = (i * 0.3);
                    const targetX = playerX + Math.sin(angle) * 300;
                    const targetY = playerY + Math.cos(angle) * 300;
                    bulletManager.createEnemyBullet(
                        this.x,
                        this.y + this.height / 2,
                        targetX,
                        targetY
                    );
                }
                break;
                
            case 2:
                // 五角星形
                for (let i = 0; i < 5; i++) {
                    const angle = (Math.PI * 2 * i / 5) + this.aiTimer;
                    const distance = 500;
                    const targetX = this.x + Math.cos(angle) * distance;
                    const targetY = this.y + Math.sin(angle) * distance;
                    bulletManager.createEnemyBullet(
                        this.x,
                        this.y + this.height / 2,
                        targetX,
                        targetY
                    );
                }
                break;
        }
    }

    specialAttack(bulletManager, playerX, playerY) {
        // 特殊攻擊：環形彈幕
        const bulletCount = 12 + this.level * 2;
        for (let i = 0; i < bulletCount; i++) {
            const angle = (Math.PI * 2 * i / bulletCount);
            const distance = 500;
            const targetX = this.x + Math.cos(angle) * distance;
            const targetY = this.y + Math.sin(angle) * distance;
            bulletManager.createEnemyBullet(
                this.x,
                this.y,
                targetX,
                targetY
            );
        }
    }

    draw(ctx) {
        ctx.save();
        
        // 脈動效果
        const pulse = 1 + Math.sin(this.pulsePhase) * 0.05;
        const drawWidth = this.width * pulse;
        const drawHeight = this.height * pulse;
        
        // Boss光暈
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 30;
        
        // 根據關卡繪製不同外觀
        const bossType = ((this.level - 1) % 6) + 1; // 6種不同Boss造型循環
        
        switch (bossType) {
            case 1:
                this.drawOctagonBoss(ctx, drawWidth, drawHeight);
                break;
            case 2:
                this.drawStarBoss(ctx, drawWidth, drawHeight);
                break;
            case 3:
                this.drawCrystalBoss(ctx, drawWidth, drawHeight);
                break;
            case 4:
                this.drawShieldBoss(ctx, drawWidth, drawHeight);
                break;
            case 5:
                this.drawSpikeBoss(ctx, drawWidth, drawHeight);
                break;
            case 6:
                this.drawVortexBoss(ctx, drawWidth, drawHeight);
                break;
        }
        
        ctx.restore();
    }

    // Boss造型1: 八邊形Boss（關卡1, 7, 13...）
    drawOctagonBoss(ctx, drawWidth, drawHeight) {
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        const sides = 8;
        const radius = drawWidth / 2;
        
        // 主體
        ctx.beginPath();
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
            const x = this.x + Math.cos(angle) * radius;
            const y = this.y + Math.sin(angle) * radius;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 核心
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // 連接線
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.lineWidth = 2;
        for (let i = 0; i < sides; i++) {
            const angle = (Math.PI * 2 * i) / sides - Math.PI / 2;
            ctx.beginPath();
            ctx.moveTo(this.x + Math.cos(angle) * radius * 0.3, this.y + Math.sin(angle) * radius * 0.3);
            ctx.lineTo(this.x + Math.cos(angle) * radius * 0.8, this.y + Math.sin(angle) * radius * 0.8);
            ctx.stroke();
        }
    }

    // Boss造型2: 星形Boss（關卡2, 8, 14...）
    drawStarBoss(ctx, drawWidth, drawHeight) {
        const radius = drawWidth / 2;
        const points = 5;
        const innerRadius = radius * 0.5;
        const outerRadius = radius;
        
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        // 星形主體
        ctx.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const angle = (Math.PI * i) / points + this.aiTimer;
            const r = i % 2 === 0 ? outerRadius : innerRadius;
            const x = this.x + Math.cos(angle) * r;
            const y = this.y + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 中心圓
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
        
        // 旋轉光環
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, radius * (0.6 + i * 0.15), 0, Math.PI * 2);
            ctx.stroke();
        }
    }

    // Boss造型3: 水晶Boss（關卡3, 9, 15...）
    drawCrystalBoss(ctx, drawWidth, drawHeight) {
        const radius = drawWidth / 2;
        
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        // 菱形主體
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - radius);
        ctx.lineTo(this.x + radius * 0.7, this.y);
        ctx.lineTo(this.x, this.y + radius);
        ctx.lineTo(this.x - radius * 0.7, this.y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 內部水晶面
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(this.x, this.y - radius);
        ctx.lineTo(this.x, this.y);
        ctx.lineTo(this.x + radius * 0.7, this.y);
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x, this.y + radius);
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x - radius * 0.7, this.y);
        ctx.stroke();
        
        // 能量核心
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
        
        // 環繞碎片
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i) / 6 + this.aiTimer * 2;
            const distance = radius * 1.2;
            const x = this.x + Math.cos(angle) * distance;
            const y = this.y + Math.sin(angle) * distance;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.fillRect(-5, -5, 10, 10);
            ctx.restore();
        }
    }

    // Boss造型4: 護盾Boss（關卡4, 10, 16...）
    drawShieldBoss(ctx, drawWidth, drawHeight) {
        const radius = drawWidth / 2;
        
        // 主體圓形
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 旋轉護盾
        const shields = 4;
        for (let i = 0; i < shields; i++) {
            const angle = (Math.PI * 2 * i) / shields + this.aiTimer;
            const distance = radius * 0.8;
            const x = this.x + Math.cos(angle) * distance;
            const y = this.y + Math.sin(angle) * distance;
            
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(angle);
            
            // 護盾形狀
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, -20);
            ctx.lineTo(15, 0);
            ctx.lineTo(10, 20);
            ctx.lineTo(-10, 20);
            ctx.lineTo(-15, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            
            ctx.restore();
        }
        
        // 中心核心
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    // Boss造型5: 尖刺Boss（關卡5, 11, 17...）
    drawSpikeBoss(ctx, drawWidth, drawHeight) {
        const radius = drawWidth / 2;
        const spikes = 12;
        
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        // 中心主體
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 尖刺
        for (let i = 0; i < spikes; i++) {
            const angle = (Math.PI * 2 * i) / spikes;
            const length = radius * (0.5 + Math.sin(this.pulsePhase + i) * 0.2);
            
            ctx.beginPath();
            ctx.moveTo(this.x + Math.cos(angle) * radius * 0.5, 
                      this.y + Math.sin(angle) * radius * 0.5);
            ctx.lineTo(this.x + Math.cos(angle) * length,
                      this.y + Math.sin(angle) * length);
            ctx.stroke();
            
            // 尖刺末端
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x + Math.cos(angle) * length,
                   this.y + Math.sin(angle) * length,
                   3, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // 核心
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.2, 0, Math.PI * 2);
        ctx.fill();
    }

    // Boss造型6: 漩渦Boss（關卡6, 12, 18...）
    drawVortexBoss(ctx, drawWidth, drawHeight) {
        const radius = drawWidth / 2;
        
        // 漩渦螺旋
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        const spirals = 3;
        for (let s = 0; s < spirals; s++) {
            ctx.beginPath();
            const points = 50;
            for (let i = 0; i < points; i++) {
                const t = i / points;
                const angle = t * Math.PI * 4 + (s * Math.PI * 2 / spirals) - this.aiTimer * 2;
                const r = radius * (1 - t * 0.7);
                const x = this.x + Math.cos(angle) * r;
                const y = this.y + Math.sin(angle) * r;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        }
        
        // 外圈
        ctx.fillStyle = this.color;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        
        const segments = 6;
        for (let i = 0; i < segments; i++) {
            const angle1 = (Math.PI * 2 * i) / segments + this.aiTimer;
            const angle2 = (Math.PI * 2 * (i + 0.4)) / segments + this.aiTimer;
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, radius, angle1, angle2);
            ctx.lineTo(this.x, this.y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
        
        // 中心黑洞
        const gradient = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius * 0.4);
        gradient.addColorStop(0, '#000000');
        gradient.addColorStop(1, this.color);
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.4, 0, Math.PI * 2);
        ctx.fill();
        
        // 核心光點
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(this.x, this.y, radius * 0.1, 0, Math.PI * 2);
        ctx.fill();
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
    
    getHealthPercent() {
        return this.health / this.maxHealth;
    }
}

