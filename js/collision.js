/**
 * 碰撞檢測系統
 * 處理各種遊戲物件之間的碰撞
 */

class CollisionDetector {
    /**
     * 檢測兩個矩形是否碰撞（AABB碰撞檢測）
     */
    static checkAABB(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    /**
     * 檢測圓形碰撞
     */
    static checkCircle(x1, y1, r1, x2, y2, r2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.sqrt(dx * dx + dy * dy);
        return distance < r1 + r2;
    }

    /**
     * 檢測點是否在矩形內
     */
    static pointInRect(px, py, rect) {
        return px >= rect.x &&
               px <= rect.x + rect.width &&
               py >= rect.y &&
               py <= rect.y + rect.height;
    }

    /**
     * 處理玩家子彈與敵人的碰撞
     */
    static handlePlayerBulletEnemyCollisions(bullets, enemies, particleSystem, audioManager, damageNumberManager) {
        let score = 0;
        let kills = 0;
        
        for (let bullet of bullets) {
            if (bullet.isDead()) continue;
            
            const bulletBounds = bullet.getBounds();
            
            for (let enemy of enemies) {
                if (enemy.isDead()) continue;
                
                const enemyBounds = enemy.getBounds();
                
                if (this.checkAABB(bulletBounds, enemyBounds)) {
                    // 擊中敵人
                    bullet.markDead();
                    const killed = enemy.hit(bullet.damage);
                    
                    // 顯示傷害數字
                    if (damageNumberManager) {
                        damageNumberManager.create(enemy.x, enemy.y - 20, bullet.damage, false);
                    }
                    
                    if (killed) {
                        // 敵人被擊殺
                        score += enemy.getScore();
                        kills++;
                        particleSystem.createExplosion(enemy.x, enemy.y, 30);
                        audioManager.playExplosion();
                    } else {
                        // 只是擊中
                        particleSystem.createHitEffect(bullet.x, bullet.y, Math.PI / 2);
                        audioManager.playHit();
                    }
                    
                    break; // 子彈只能擊中一個敵人
                }
            }
        }
        
        return { score, kills };
    }

    /**
     * 處理敵人子彈與玩家的碰撞
     */
    static handleEnemyBulletPlayerCollisions(bullets, player, particleSystem, audioManager) {
        let hit = false;
        
        for (let bullet of bullets) {
            if (bullet.isDead()) continue;
            
            const bulletBounds = bullet.getBounds();
            const playerBounds = player.getBounds();
            
            if (this.checkAABB(bulletBounds, playerBounds)) {
                bullet.markDead();
                
                if (player.hit()) {
                    // 玩家被擊中（非無敵狀態）
                    hit = true;
                    particleSystem.createExplosion(player.x, player.y, 20, ['#ffffff', '#cccccc']);
                    audioManager.playPlayerHit();
                }
                
                break;
            }
        }
        
        return hit;
    }

    /**
     * 處理玩家與敵人的碰撞
     */
    static handlePlayerEnemyCollisions(player, enemies, particleSystem, audioManager) {
        let hit = false;
        
        const playerBounds = player.getBounds();
        
        for (let enemy of enemies) {
            if (enemy.isDead()) continue;
            
            const enemyBounds = enemy.getBounds();
            
            if (this.checkAABB(playerBounds, enemyBounds)) {
                // 玩家與敵人相撞
                enemy.hit(999); // 摧毀敵人
                
                if (player.hit()) {
                    // 玩家被擊中
                    hit = true;
                    particleSystem.createExplosion(
                        (player.x + enemy.x) / 2,
                        (player.y + enemy.y) / 2,
                        30,
                        ['#ffffff', '#cccccc', '#999999']
                    );
                    audioManager.playPlayerHit();
                }
            }
        }
        
        return hit;
    }

    /**
     * 處理玩家子彈與Boss的碰撞
     */
    static handlePlayerBulletBossCollisions(bullets, boss, particleSystem, audioManager, damageNumberManager) {
        let score = 0;
        let killed = false;
        
        if (!boss || boss.isDead()) return { score, killed };
        
        const bossBounds = boss.getBounds();
        
        for (let bullet of bullets) {
            if (bullet.isDead()) continue;
            
            const bulletBounds = bullet.getBounds();
            
            if (this.checkAABB(bulletBounds, bossBounds)) {
                // 擊中Boss
                bullet.markDead();
                const wasKilled = boss.hit(bullet.damage);
                
                // 顯示傷害數字（Boss用暴擊顯示）
                if (damageNumberManager) {
                    damageNumberManager.create(bullet.x, bullet.y, bullet.damage, true);
                }
                
                if (wasKilled) {
                    // Boss被擊殺
                    score += boss.getScore();
                    killed = true;
                    particleSystem.createExplosion(boss.x, boss.y, 50, ['#ffffff', '#cccccc', '#999999']);
                    audioManager.playExplosion();
                } else {
                    // 只是擊中
                    particleSystem.createHitEffect(bullet.x, bullet.y, Math.PI / 2);
                    audioManager.playHit();
                }
                
                break;
            }
        }
        
        return { score, killed };
    }

    /**
     * 處理玩家與Boss的碰撞
     */
    static handlePlayerBossCollision(player, boss, particleSystem, audioManager) {
        if (!boss || boss.isDead()) return false;
        
        const playerBounds = player.getBounds();
        const bossBounds = boss.getBounds();
        
        if (this.checkAABB(playerBounds, bossBounds)) {
            // 玩家與Boss相撞
            if (player.hit()) {
                particleSystem.createExplosion(
                    (player.x + boss.x) / 2,
                    (player.y + boss.y) / 2,
                    40,
                    ['#ffffff', '#cccccc', '#999999']
                );
                audioManager.playPlayerHit();
                return true;
            }
        }
        
        return false;
    }

    /**
     * 處理所有碰撞
     */
    static handleAllCollisions(player, bulletManager, enemyManager, particleSystem, audioManager, damageNumberManager) {
        const result = {
            score: 0,
            kills: 0,
            playerHit: false,
            bossKilled: false
        };
        
        // 檢查是否在Boss階段
        if (enemyManager.isBossPhase()) {
            const boss = enemyManager.getBoss();
            
            // 玩家子彈 vs Boss
            const bossResult = this.handlePlayerBulletBossCollisions(
                bulletManager.getPlayerBullets(),
                boss,
                particleSystem,
                audioManager,
                damageNumberManager
            );
            result.score += bossResult.score;
            result.bossKilled = bossResult.killed;
            
            // 敵人子彈 vs 玩家
            const bulletHit = this.handleEnemyBulletPlayerCollisions(
                bulletManager.getEnemyBullets(),
                player,
                particleSystem,
                audioManager
            );
            result.playerHit = result.playerHit || bulletHit;
            
            // 玩家 vs Boss（直接碰撞）
            const bossCollisionHit = this.handlePlayerBossCollision(
                player,
                boss,
                particleSystem,
                audioManager
            );
            result.playerHit = result.playerHit || bossCollisionHit;
        } else {
            // 玩家子彈 vs 敵人
            const bulletResult = this.handlePlayerBulletEnemyCollisions(
                bulletManager.getPlayerBullets(),
                enemyManager.getEnemies(),
                particleSystem,
                audioManager,
                damageNumberManager
            );
            result.score += bulletResult.score;
            result.kills += bulletResult.kills;
            
            // 敵人子彈 vs 玩家
            const bulletHit = this.handleEnemyBulletPlayerCollisions(
                bulletManager.getEnemyBullets(),
                player,
                particleSystem,
                audioManager
            );
            result.playerHit = result.playerHit || bulletHit;
            
            // 玩家 vs 敵人（直接碰撞）
            const collisionHit = this.handlePlayerEnemyCollisions(
                player,
                enemyManager.getEnemies(),
                particleSystem,
                audioManager
            );
            result.playerHit = result.playerHit || collisionHit;
        }
        
        return result;
    }
}

