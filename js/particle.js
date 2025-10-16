/**
 * 粒子效果系統
 * 處理爆炸、推進器火焰等視覺效果
 */

class Particle {
    constructor(x, y, vx, vy, size, life, color = '#ffffff') {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.size = size;
        this.life = life;
        this.maxLife = life;
        this.color = color;
        this.alpha = 1;
    }

    update(deltaTime) {
        this.x += this.vx * deltaTime;
        this.y += this.vy * deltaTime;
        this.life -= deltaTime;
        this.alpha = this.life / this.maxLife;
        
        // 減速效果
        this.vx *= 0.98;
        this.vy *= 0.98;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    isDead() {
        return this.life <= 0;
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    // 創建爆炸效果
    createExplosion(x, y, count = 20, colors = ['#ffffff', '#cccccc', '#999999']) {
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
            const speed = 100 + Math.random() * 150;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            const size = 2 + Math.random() * 4;
            const life = 0.5 + Math.random() * 0.5;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push(new Particle(x, y, vx, vy, size, life, color));
        }
    }

    // 創建推進器火焰效果
    createThruster(x, y, angle, intensity = 1) {
        const count = Math.floor(3 * intensity);
        for (let i = 0; i < count; i++) {
            const spread = 0.3;
            const particleAngle = angle + (Math.random() - 0.5) * spread;
            const speed = 50 + Math.random() * 50;
            const vx = Math.cos(particleAngle) * speed;
            const vy = Math.sin(particleAngle) * speed;
            const size = 1 + Math.random() * 2;
            const life = 0.2 + Math.random() * 0.2;
            const gray = 150 + Math.floor(Math.random() * 105);
            const color = `rgb(${gray}, ${gray}, ${gray})`;
            
            this.particles.push(new Particle(x, y, vx, vy, size, life, color));
        }
    }

    // 創建擊中特效
    createHitEffect(x, y, angle) {
        for (let i = 0; i < 10; i++) {
            const spread = Math.PI / 3;
            const particleAngle = angle + (Math.random() - 0.5) * spread;
            const speed = 100 + Math.random() * 100;
            const vx = Math.cos(particleAngle) * speed;
            const vy = Math.sin(particleAngle) * speed;
            const size = 1 + Math.random() * 2;
            const life = 0.3 + Math.random() * 0.3;
            const color = '#cccccc';
            
            this.particles.push(new Particle(x, y, vx, vy, size, life, color));
        }
    }

    // 創建星空背景粒子
    createStarfield(canvas, count = 100) {
        this.stars = [];
        for (let i = 0; i < count; i++) {
            this.stars.push({
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 2,
                speed: 20 + Math.random() * 80,
                brightness: 0.3 + Math.random() * 0.7
            });
        }
    }

    updateStarfield(deltaTime, canvas) {
        if (!this.stars) return;
        
        for (let star of this.stars) {
            star.y += star.speed * deltaTime;
            
            // 重置星星位置
            if (star.y > canvas.height) {
                star.y = 0;
                star.x = Math.random() * canvas.width;
            }
        }
    }

    drawStarfield(ctx) {
        if (!this.stars) return;
        
        ctx.save();
        for (let star of this.stars) {
            ctx.globalAlpha = star.brightness;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(star.x, star.y, star.size, star.size);
        }
        ctx.restore();
    }

    update(deltaTime) {
        // 更新所有粒子
        for (let i = this.particles.length - 1; i >= 0; i--) {
            this.particles[i].update(deltaTime);
            
            // 移除死亡粒子
            if (this.particles[i].isDead()) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        // 繪製所有粒子
        for (let particle of this.particles) {
            particle.draw(ctx);
        }
    }

    clear() {
        this.particles = [];
    }
}

