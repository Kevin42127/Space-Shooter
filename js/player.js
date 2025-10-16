/**
 * 玩家系統
 * 處理玩家飛船、移動和射擊
 */

class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 30;
        this.height = 40;
        this.speed = 700;
        this.lives = 3;
        this.maxLives = 3;
        
        // 射擊相關
        this.shootCooldown = 0;
        this.shootDelay = 0.2; // 秒（稍微增加間隔，減少子彈數量）
        
        // 移動狀態
        this.moveLeft = false;
        this.moveRight = false;
        this.moveUp = false;
        this.moveDown = false;
        this.shooting = false;
        
        // 無敵時間（被擊中後）
        this.invincible = false;
        this.invincibleTime = 0;
        this.invincibleDuration = 2; // 秒
        
        // 護盾系統
        this.shield = false;
        this.shieldHits = 0;
        this.maxShieldHits = 3;
        this.energy = 100;
        this.maxEnergy = 100;
        this.energyRegenRate = 15; // 每秒恢復15點
        this.shieldCost = 50;
        
        // 武器等級
        this.weaponLevel = 1;
        this.maxWeaponLevel = 4;
        
        // 動畫
        this.thrusterPhase = 0;
        this.shieldPhase = 0;
    }

    handleInput(keys, mouseButtons) {
        this.moveLeft = keys['KeyA'];
        this.moveRight = keys['KeyD'];
        this.moveUp = keys['KeyW'];
        this.moveDown = keys['KeyS'];
        this.shooting = mouseButtons && mouseButtons.left;
        
        // 護盾激活（右鍵）
        if (mouseButtons && mouseButtons.right && !this.shield && this.energy >= this.shieldCost) {
            this.activateShield();
        }
    }

    update(deltaTime, canvas) {
        // 更新射擊冷卻
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }
        
        // 更新無敵時間
        if (this.invincible) {
            this.invincibleTime -= deltaTime;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }
        
        // 更新護盾
        if (this.shield) {
            this.shieldPhase += deltaTime * 5;
        }
        
        // 能量恢復
        if (!this.shield && this.energy < this.maxEnergy) {
            this.energy = Math.min(this.maxEnergy, this.energy + this.energyRegenRate * deltaTime);
        }
        
        // 更新推進器動畫
        this.thrusterPhase += deltaTime * 10;
        
        // 處理移動
        let vx = 0;
        let vy = 0;
        
        if (this.moveLeft) vx -= 1;
        if (this.moveRight) vx += 1;
        if (this.moveUp) vy -= 1;
        if (this.moveDown) vy += 1;
        
        // 正規化對角線移動
        if (vx !== 0 && vy !== 0) {
            const length = Math.sqrt(vx * vx + vy * vy);
            vx /= length;
            vy /= length;
        }
        
        // 應用速度
        this.x += vx * this.speed * deltaTime;
        this.y += vy * this.speed * deltaTime;
        
        // 限制在畫布範圍內
        const margin = 10;
        this.x = Math.max(this.width / 2 + margin, Math.min(canvas.width - this.width / 2 - margin, this.x));
        this.y = Math.max(this.height / 2 + margin, Math.min(canvas.height - this.height / 2 - margin, this.y));
    }

    shoot(bulletManager) {
        if (this.shooting && this.shootCooldown <= 0) {
            const shootY = this.y - this.height / 2;
            
            // 根據武器等級發射不同數量的子彈
            switch (this.weaponLevel) {
                case 1:
                    // 5發：1普通 + 4追蹤
                    bulletManager.createPlayerBullet(this.x, shootY, false);
                    bulletManager.createPlayerBulletAngled(this.x - 10, shootY, -0.15, true);
                    bulletManager.createPlayerBulletAngled(this.x - 20, shootY, -0.3, true);
                    bulletManager.createPlayerBulletAngled(this.x + 10, shootY, 0.15, true);
                    bulletManager.createPlayerBulletAngled(this.x + 20, shootY, 0.3, true);
                    break;
                    
                case 2:
                    // 7發：1普通 + 6追蹤
                    bulletManager.createPlayerBullet(this.x, shootY, false);
                    bulletManager.createPlayerBulletAngled(this.x - 10, shootY, -0.15, true);
                    bulletManager.createPlayerBulletAngled(this.x - 20, shootY, -0.3, true);
                    bulletManager.createPlayerBulletAngled(this.x - 30, shootY, -0.45, true);
                    bulletManager.createPlayerBulletAngled(this.x + 10, shootY, 0.15, true);
                    bulletManager.createPlayerBulletAngled(this.x + 20, shootY, 0.3, true);
                    bulletManager.createPlayerBulletAngled(this.x + 30, shootY, 0.45, true);
                    break;
                    
                case 3:
                    // 9發：全追蹤
                    for (let i = -4; i <= 4; i++) {
                        bulletManager.createPlayerBulletAngled(this.x + i * 8, shootY, i * 0.12, true);
                    }
                    break;
                    
                case 4:
                    // 11發：全追蹤 + 穿透
                    for (let i = -5; i <= 5; i++) {
                        bulletManager.createPlayerBulletAngled(this.x + i * 8, shootY, i * 0.1, true);
                    }
                    break;
            }
            
            this.shootCooldown = this.shootDelay / (1 + (this.weaponLevel - 1) * 0.2);
            return true;
        }
        return false;
    }
    
    activateShield() {
        if (this.energy >= this.shieldCost && !this.shield) {
            this.shield = true;
            this.shieldHits = 0;
            this.energy -= this.shieldCost;
            return true;
        }
        return false;
    }
    
    upgradeWeapon() {
        if (this.weaponLevel < this.maxWeaponLevel) {
            this.weaponLevel++;
            return true;
        }
        return false;
    }

    createThrusterParticles(particleSystem) {
        // 只在移動時創建推進器粒子
        if (this.moveLeft || this.moveRight || this.moveUp || this.moveDown) {
            // 後方推進器
            if (this.moveUp || (!this.moveDown && (this.moveLeft || this.moveRight))) {
                particleSystem.createThruster(
                    this.x,
                    this.y + this.height / 2,
                    Math.PI / 2,
                    1
                );
            }
            
            // 前方推進器（後退）
            if (this.moveDown) {
                particleSystem.createThruster(
                    this.x,
                    this.y - this.height / 2,
                    -Math.PI / 2,
                    0.7
                );
            }
        }
    }

    draw(ctx) {
        ctx.save();
        
        // 繪製護盾
        if (this.shield) {
            const shieldRadius = 35;
            const shieldAlpha = 0.3 + Math.sin(this.shieldPhase) * 0.1;
            
            ctx.strokeStyle = `rgba(107, 207, 127, ${shieldAlpha})`;
            ctx.lineWidth = 3;
            ctx.shadowColor = '#6bcf7f';
            ctx.shadowBlur = 15;
            
            ctx.beginPath();
            ctx.arc(this.x, this.y, shieldRadius, 0, Math.PI * 2);
            ctx.stroke();
            
            // 護盾六邊形
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI * 2 * i / 6) + this.shieldPhase;
                const x = this.x + Math.cos(angle) * shieldRadius;
                const y = this.y + Math.sin(angle) * shieldRadius;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }
        
        // 無敵閃爍效果
        if (this.invincible) {
            const blinkRate = 0.1;
            if (Math.floor(this.invincibleTime / blinkRate) % 2 === 0) {
                ctx.globalAlpha = 0.3;
            }
        }
        
        // 添加光暈效果
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 15;
        
        // 繪製飛船主體
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#cccccc';
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        // 飛船形狀（三角形）
        ctx.moveTo(this.x, this.y - this.height / 2); // 頂部
        ctx.lineTo(this.x - this.width / 2, this.y + this.height / 2); // 左下
        ctx.lineTo(this.x, this.y + this.height / 3); // 底部中心
        ctx.lineTo(this.x + this.width / 2, this.y + this.height / 2); // 右下
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        
        // 繪製駕駛艙
        ctx.fillStyle = '#888888';
        ctx.beginPath();
        ctx.arc(this.x, this.y - this.height / 6, 6, 0, Math.PI * 2);
        ctx.fill();
        
        // 繪製機翼細節
        ctx.strokeStyle = '#aaaaaa';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(this.x - this.width / 4, this.y);
        ctx.lineTo(this.x + this.width / 4, this.y);
        ctx.stroke();
        
        ctx.restore();
    }

    hit() {
        // 護盾吸收傷害
        if (this.shield) {
            this.shieldHits++;
            if (this.shieldHits >= this.maxShieldHits) {
                this.shield = false;
                this.shieldHits = 0;
            }
            return false; // 護盾吸收，玩家未受傷
        }
        
        if (!this.invincible) {
            this.lives--;
            this.invincible = true;
            this.invincibleTime = this.invincibleDuration;
            return true;
        }
        return false;
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }

    isAlive() {
        return this.lives > 0;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.lives = this.maxLives;
        this.invincible = false;
        this.invincibleTime = 0;
        this.shootCooldown = 0;
        this.shield = false;
        this.shieldHits = 0;
        this.energy = this.maxEnergy;
        this.weaponLevel = 1;
    }
}

