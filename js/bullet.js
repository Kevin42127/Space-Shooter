/**
 * 子彈系統
 * 處理玩家和敵人的子彈
 */

class Bullet {
    constructor(x, y, vx, vy, damage, isPlayerBullet = true, homing = false) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.damage = damage;
        this.isPlayerBullet = isPlayerBullet;
        this.width = 4;
        this.height = 12;
        this.dead = false;
        
        // 追蹤系統
        this.homing = homing;
        this.homingStrength = 800; // 追蹤力度（大幅提升）
        this.target = null;
        this.lockOnDistance = 800; // 鎖定距離增加
        
        // 子彈拖尾效果
        this.trail = [];
        this.maxTrailLength = 5;
    }

    update(deltaTime, canvas, enemies = []) {
        // 保存軌跡
        this.trail.push({ x: this.x, y: this.y });
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        // 追蹤系統（僅玩家子彈且啟用追蹤）
        if (this.homing && this.isPlayerBullet && enemies.length > 0) {
            this.updateHoming(deltaTime, enemies);
        }
        
        // 更新位置
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        
        // 檢查是否超出邊界
        if (this.x < -50 || this.x > canvas.width + 50 ||
            this.y < -50 || this.y > canvas.height + 50) {
            this.dead = true;
        }
    }
    
    updateHoming(deltaTime, enemies) {
        // 如果沒有敵人，不進行追蹤計算
        if (enemies.length === 0) return;
        
        // 如果已經有鎖定目標且目標仍活著，繼續追蹤
        if (this.target && !this.target.isDead()) {
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const distanceSquared = dx * dx + dy * dy; // 使用平方距離避免sqrt
            
            // 如果目標太遠，重新尋找
            if (distanceSquared > this.lockOnDistance * this.lockOnDistance) {
                this.target = null;
            } else {
                this.trackTarget(this.target, deltaTime, Math.sqrt(distanceSquared));
                return;
            }
        }
        
        // 尋找最近的敵人（優化：使用平方距離）
        let nearestEnemy = null;
        let nearestDistanceSquared = Infinity;
        const maxDistanceSquared = this.lockOnDistance * this.lockOnDistance;
        
        for (let enemy of enemies) {
            if (enemy.isDead()) continue;
            
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const distanceSquared = dx * dx + dy * dy;
            
            // 追蹤視野內的所有敵人
            if (distanceSquared < maxDistanceSquared && distanceSquared < nearestDistanceSquared) {
                nearestDistanceSquared = distanceSquared;
                nearestEnemy = enemy;
            }
        }
        
        // 鎖定並追蹤目標
        if (nearestEnemy) {
            this.target = nearestEnemy;
            this.trackTarget(nearestEnemy, deltaTime, Math.sqrt(nearestDistanceSquared));
        }
    }
    
    trackTarget(target, deltaTime, distance) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        
        if (distance > 0) {
            const currentSpeed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
            
            // 計算朝向目標的方向
            const targetVx = (dx / distance) * currentSpeed;
            const targetVy = (dy / distance) * currentSpeed;
            
            // 強力轉向（幾乎瞬間轉向）
            const turnRate = this.homingStrength * deltaTime / 100;
            this.vx += (targetVx - this.vx) * turnRate;
            this.vy += (targetVy - this.vy) * turnRate;
        }
    }

    draw(ctx) {
        // 繪製拖尾
        ctx.save();
        for (let i = 0; i < this.trail.length; i++) {
            const alpha = (i + 1) / this.trail.length * 0.5;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.isPlayerBullet ? (this.homing ? '#aaaaaa' : '#ffffff') : '#999999';
            const size = 2 + (i / this.trail.length) * 2;
            ctx.fillRect(
                this.trail[i].x - size / 2,
                this.trail[i].y - size / 2,
                size,
                size
            );
        }
        ctx.restore();
        
        // 繪製子彈
        ctx.save();
        
        if (this.isPlayerBullet) {
            if (this.homing) {
                // 追蹤彈 - 特殊視覺效果
                ctx.fillStyle = '#cccccc';
                ctx.shadowColor = '#cccccc';
                ctx.shadowBlur = 15;
                
                // 繪製追蹤彈（菱形）
                ctx.beginPath();
                ctx.moveTo(this.x, this.y - this.height / 2);
                ctx.lineTo(this.x + this.width / 2, this.y);
                ctx.lineTo(this.x, this.y + this.height / 2);
                ctx.lineTo(this.x - this.width / 2, this.y);
                ctx.closePath();
                ctx.fill();
            } else {
                // 普通子彈
                ctx.fillStyle = '#ffffff';
                ctx.shadowColor = '#ffffff';
                ctx.shadowBlur = 10;
                
                ctx.fillRect(
                    this.x - this.width / 2,
                    this.y - this.height / 2,
                    this.width,
                    this.height
                );
            }
        } else {
            // 敵人子彈
            ctx.fillStyle = '#999999';
            ctx.fillRect(
                this.x - this.width / 2,
                this.y - this.height / 2,
                this.width,
                this.height
            );
        }
        
        ctx.restore();
    }

    getBounds() {
        return {
            x: this.x - this.width / 2,
            y: this.y - this.height / 2,
            width: this.width,
            height: this.height
        };
    }

    markDead() {
        this.dead = true;
    }

    isDead() {
        return this.dead;
    }
}

class BulletManager {
    constructor() {
        this.bullets = [];
        this.maxBullets = 200; // 最大子彈數量限制
        this.playerBulletCount = 0;
    }

    createPlayerBullet(x, y, homing = false) {
        // 防止子彈過多
        if (this.bullets.length >= this.maxBullets) {
            return;
        }
        
        const bullet = new Bullet(x, y, 0, -600, 1, true, homing);
        this.bullets.push(bullet);
        this.playerBulletCount++;
    }

    createPlayerBulletAngled(x, y, angleRadians, homing = false) {
        // 防止子彈過多
        if (this.bullets.length >= this.maxBullets) {
            return;
        }
        
        // 基礎速度
        const speed = 600;
        // 計算帶角度的速度分量
        const vx = Math.sin(angleRadians) * speed;
        const vy = -Math.cos(angleRadians) * speed;
        
        const bullet = new Bullet(x, y, vx, vy, 1, true, homing);
        this.bullets.push(bullet);
        this.playerBulletCount++;
    }

    createEnemyBullet(x, y, targetX, targetY) {
        // 計算朝向目標的方向
        const dx = targetX - x;
        const dy = targetY - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const speed = 300;
        
        const vx = (dx / distance) * speed;
        const vy = (dy / distance) * speed;
        
        const bullet = new Bullet(x, y, vx, vy, 1, false);
        this.bullets.push(bullet);
    }

    update(deltaTime, canvas, enemies = []) {
        // 只對追蹤彈提供敵人列表，優化性能
        const limitedEnemies = enemies.slice(0, 20); // 限制追蹤目標數量
        
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            
            // 追蹤彈才需要敵人列表
            if (bullet.homing && bullet.isPlayerBullet) {
                bullet.update(deltaTime, canvas, limitedEnemies);
            } else {
                bullet.update(deltaTime, canvas, []);
            }
            
            // 移除死亡子彈
            if (bullet.isDead()) {
                if (bullet.isPlayerBullet) {
                    this.playerBulletCount--;
                }
                this.bullets.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (let bullet of this.bullets) {
            bullet.draw(ctx);
        }
    }

    getPlayerBullets() {
        return this.bullets.filter(b => b.isPlayerBullet);
    }

    getEnemyBullets() {
        return this.bullets.filter(b => !b.isPlayerBullet);
    }

    clear() {
        this.bullets = [];
        this.playerBulletCount = 0;
    }
    
    getBulletCount() {
        return this.bullets.length;
    }
    
    getPlayerBulletCount() {
        return this.playerBulletCount;
    }
}

