/**
 * 傷害數字系統
 * 顯示飄浮的傷害數字
 */

class DamageNumber {
    constructor(x, y, damage, isCritical = false) {
        this.x = x;
        this.y = y;
        this.damage = damage;
        this.isCritical = isCritical;
        this.life = 1.0; // 1秒
        this.maxLife = 1.0;
        this.alpha = 1;
        this.vy = -100; // 向上飄
        this.vx = (Math.random() - 0.5) * 50; // 輕微橫向偏移
        this.scale = isCritical ? 1.5 : 1;
        this.dead = false;
    }

    update(deltaTime) {
        this.life -= deltaTime;
        this.y += this.vy * deltaTime;
        this.x += this.vx * deltaTime;
        this.alpha = this.life / this.maxLife;
        
        // 減速
        this.vy *= 0.95;
        
        if (this.life <= 0) {
            this.dead = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        
        // 字體設置
        const fontSize = 20 * this.scale;
        ctx.font = `bold ${fontSize}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 陰影/描邊
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 3;
        ctx.strokeText(this.damage.toString(), this.x, this.y);
        
        // 主文字
        if (this.isCritical) {
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = '#ffffff';
            ctx.shadowBlur = 10;
        } else {
            ctx.fillStyle = '#cccccc';
        }
        
        ctx.fillText(this.damage.toString(), this.x, this.y);
        
        ctx.restore();
    }

    isDead() {
        return this.dead;
    }
}

class DamageNumberManager {
    constructor() {
        this.numbers = [];
    }

    create(x, y, damage, isCritical = false) {
        this.numbers.push(new DamageNumber(x, y, damage, isCritical));
    }

    update(deltaTime) {
        for (let i = this.numbers.length - 1; i >= 0; i--) {
            this.numbers[i].update(deltaTime);
            
            if (this.numbers[i].isDead()) {
                this.numbers.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        for (let number of this.numbers) {
            number.draw(ctx);
        }
    }

    clear() {
        this.numbers = [];
    }
}

