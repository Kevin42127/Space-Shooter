/**
 * 成就系統
 * 追蹤和解鎖成就
 */

class Achievement {
    constructor(id, name, description, condition, icon) {
        this.id = id;
        this.name = name;
        this.description = description;
        this.condition = condition;
        this.icon = icon;
        this.unlocked = false;
        this.unlockedTime = null;
    }

    check(stats) {
        if (this.unlocked) return false;
        
        if (this.condition(stats)) {
            this.unlock();
            return true;
        }
        return false;
    }

    unlock() {
        this.unlocked = true;
        this.unlockedTime = Date.now();
        this.save();
    }

    save() {
        const saved = JSON.parse(localStorage.getItem('achievements') || '{}');
        saved[this.id] = {
            unlocked: this.unlocked,
            unlockedTime: this.unlockedTime
        };
        localStorage.setItem('achievements', JSON.stringify(saved));
    }

    load() {
        const saved = JSON.parse(localStorage.getItem('achievements') || '{}');
        if (saved[this.id]) {
            this.unlocked = saved[this.id].unlocked;
            this.unlockedTime = saved[this.id].unlockedTime;
        }
    }
}

class AchievementManager {
    constructor() {
        this.achievements = [];
        this.initAchievements();
        this.loadAll();
    }

    initAchievements() {
        this.achievements = [
            new Achievement(
                'first_win',
                '首次勝利',
                '完成第1關',
                (stats) => stats.maxLevel >= 1,
                '🎯'
            ),
            new Achievement(
                'level_5',
                '老練戰士',
                '到達第5關',
                (stats) => stats.maxLevel >= 5,
                '🚀'
            ),
            new Achievement(
                'level_10',
                '精英指揮官',
                '到達第10關',
                (stats) => stats.maxLevel >= 10,
                '⭐'
            ),
            new Achievement(
                'score_10k',
                '高分玩家',
                '分數達到10000',
                (stats) => stats.highScore >= 10000,
                '💯'
            ),
            new Achievement(
                'kills_100',
                '百人斬',
                '累積擊殺100個敵人',
                (stats) => stats.totalKills >= 100,
                '💀'
            ),
            new Achievement(
                'kills_500',
                '千軍萬馬',
                '累積擊殺500個敵人',
                (stats) => stats.totalKills >= 500,
                '⚔️'
            ),
            new Achievement(
                'combo_20',
                '連殺大師',
                '達到20連殺',
                (stats) => stats.maxCombo >= 20,
                '🔥'
            ),
            new Achievement(
                'flawless_boss',
                '完美擊殺',
                '無傷擊敗Boss',
                (stats) => stats.flawlessBoss > 0,
                '👑'
            ),
            new Achievement(
                'speed_runner',
                '速度之王',
                '3分鐘內通過5關',
                (stats) => stats.fastClear > 0,
                '⚡'
            ),
            new Achievement(
                'all_bosses',
                'Boss收集家',
                '擊敗所有6種Boss',
                (stats) => stats.uniqueBosses >= 6,
                '🏆'
            )
        ];
    }

    loadAll() {
        for (let achievement of this.achievements) {
            achievement.load();
        }
    }

    check(stats) {
        const newUnlocks = [];
        
        for (let achievement of this.achievements) {
            if (achievement.check(stats)) {
                newUnlocks.push(achievement);
            }
        }
        
        return newUnlocks;
    }

    getUnlockedCount() {
        return this.achievements.filter(a => a.unlocked).length;
    }

    getTotalCount() {
        return this.achievements.length;
    }

    getAll() {
        return this.achievements;
    }
}

