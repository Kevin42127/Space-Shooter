/**
 * 道具系統
 * 處理道具掉落和拾取
 */

class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type;
        this.dead = false;
        
        this.width = 30;
        this.height = 30;
        this.speed = 80;
        
        // 動畫
        this.pulsePhase = 0;
        this.rotationPhase = 0;
        
        // 設置道具屬性
        this.setTypeProperties();
    }

    setTypeProperties() {
        switch (this.type) {
            case 'health':
                this.symbol = 'H';
                this.color = '#ffffff';
                this.name = '生命恢復';
                break;
            case 'power':
                this.symbol = 'P';
                this.color = '#eeeeee';
                this.name = '火力增強';
                break;
            case 'shield':
                this.symbol = 'S';
                this.color = '#dddddd';
                this.name = '護盾';
                break;
            case 'score':
                this.symbol = '$';
                this.color = '#cccccc';
                this.name = '雙倍分數';
                break;
            case 'bomb':
                this.symbol = 'B';
                this.color = '#bbbbbb';
                this.name = '清屏炸彈';
                break;
            case 'invincible':
                this.symbol = '*';
                this.color = '#ffffff';
                this.name = '無敵';
                break;
        }
    }

    update(deltaTime, canvas) {
        // 向下飄落
        this.y += this.speed * deltaTime;
        
        // 動畫更新
        this.pulsePhase += deltaTime * 4;
        this.rotationPhase += deltaTime * 2;
        
        // 超出邊界
        if (this.y > canvas.height + 50) {
            this.dead = true;
        }
    }

    draw(ctx) {
        ctx.save();
        
        // 脈動效果
        const pulse = 1 + Math.sin(this.pulsePhase) * 0.15;
        const size = this.width * pulse;
        
        // 光暈
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 20;
        
        // 旋轉外環
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotationPhase);
        
        // 六邊形外環
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 * i / 6);
            const x = Math.cos(angle) * size / 2;
            const y = Math.sin(angle) * size / 2;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        
        // 背景圓
        ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, size / 2 - 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        // 字母符號
        ctx.shadowBlur = 15;
        ctx.fillStyle = this.color;
        ctx.font = `bold ${size * 0.5}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.symbol, this.x, this.y);
        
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

    isDead() {
        return this.dead;
    }

    markDead() {
        this.dead = true;
    }

    getType() {
        return this.type;
    }
}

class PowerUpManager {
    constructor() {
        this.powerups = [];
        
        // 道具機率
        this.dropRates = {
            health: 0.15,      // 15%
            power: 0.10,       // 10%
            shield: 0.08,      // 8%
            score: 0.12,       // 12%
            bomb: 0.05,        // 5%
            invincible: 0.03   // 3%
        };
    }

    tryDropPowerUp(x, y) {
        const roll = Math.random();
        let cumulative = 0;
        
        for (let type in this.dropRates) {
            cumulative += this.dropRates[type];
            if (roll < cumulative) {
                this.powerups.push(new PowerUp(x, y, type));
                return true;
            }
        }
        
        return false;
    }

    update(deltaTime, canvas) {
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            this.powerups[i].update(deltaTime, canvas);
            
            if (this.powerups[i].isDead()) {
                this.powerups.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (let powerup of this.powerups) {
            powerup.draw(ctx);
        }
    }

    getPowerUps() {
        return this.powerups;
    }

    clear() {
        this.powerups = [];
    }
}

