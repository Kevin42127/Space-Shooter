/**
 * 音效管理系統
 * 使用 Web Audio API 生成程序化音效
 */

class AudioManager {
    constructor() {
        this.enabled = true;
        this.audioContext = null;
        this.masterGain = null;
        this.musicGain = null;
        
        // 背景音樂
        this.bgmOscillators = [];
        this.bgmPlaying = false;
        this.currentBGM = null;
        
        // 初始化 Audio Context（延遲到用戶互動後）
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;
        
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.audioContext.createGain();
            this.masterGain.connect(this.audioContext.destination);
            this.masterGain.gain.value = 0.3; // 主音量
            
            // 音樂專用增益節點
            this.musicGain = this.audioContext.createGain();
            this.musicGain.connect(this.masterGain);
            this.musicGain.gain.value = 0.15; // 音樂音量較小
            
            this.initialized = true;
        } catch (e) {
            console.warn('Web Audio API not supported:', e);
            this.enabled = false;
        }
    }

    setEnabled(enabled) {
        this.enabled = enabled;
    }

    isEnabled() {
        return this.enabled;
    }

    /**
     * 播放射擊音效
     */
    playShoot() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // 創建振盪器
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        // 設置音效參數
        osc.type = 'square';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        
        osc.start(now);
        osc.stop(now + 0.1);
    }

    /**
     * 播放爆炸音效
     */
    playExplosion() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // 使用白噪音創建爆炸效果
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < buffer.length; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.3);
        
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);
        
        noise.start(now);
        noise.stop(now + 0.3);
    }

    /**
     * 播放擊中音效
     */
    playHit() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.05);
        
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        
        osc.start(now);
        osc.stop(now + 0.05);
    }

    /**
     * 播放玩家受傷音效
     */
    playPlayerHit() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // 低沉的衝擊音
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.masterGain);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.2);
        
        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        
        osc.start(now);
        osc.stop(now + 0.2);
    }

    /**
     * 播放關卡完成音效
     */
    playLevelComplete() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // 上升的音階
        const notes = [261.63, 329.63, 392.00, 523.25]; // C E G C
        
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            const startTime = now + i * 0.15;
            gain.gain.setValueAtTime(0.2, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);
            
            osc.start(startTime);
            osc.stop(startTime + 0.3);
        });
    }

    /**
     * 播放遊戲結束音效
     */
    playGameOver() {
        if (!this.enabled || !this.initialized) return;
        
        const ctx = this.audioContext;
        const now = ctx.currentTime;
        
        // 下降的音階
        const notes = [440, 392, 349.23, 261.63]; // A G F C
        
        notes.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.masterGain);
            
            osc.type = 'triangle';
            osc.frequency.value = freq;
            
            const startTime = now + i * 0.2;
            gain.gain.setValueAtTime(0.25, startTime);
            gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.4);
            
            osc.start(startTime);
            osc.stop(startTime + 0.4);
        });
    }
    
    /**
     * 背景音樂系統
     */
    startBGM(type = 'menu') {
        if (!this.enabled || !this.initialized) return;
        
        this.stopBGM();
        this.bgmPlaying = true;
        this.currentBGM = type;
        
        const ctx = this.audioContext;
        
        if (type === 'menu') {
            this.playMenuBGM(ctx);
        } else if (type === 'game') {
            this.playGameBGM(ctx);
        } else if (type === 'boss') {
            this.playBossBGM(ctx);
        }
    }
    
    playMenuBGM(ctx) {
        // 輕鬆的和弦循環
        const baseFreq = 220; // A3
        const chordPattern = [
            [1, 1.5, 2],      // A minor
            [1.125, 1.5, 2],  // 
        ];
        
        const playChord = (startTime, chord) => {
            chord.forEach(ratio => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.connect(gain);
                gain.connect(this.musicGain);
                
                osc.type = 'sine';
                osc.frequency.value = baseFreq * ratio;
                
                gain.gain.setValueAtTime(0.05, startTime);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 3);
                
                osc.start(startTime);
                osc.stop(startTime + 3);
                
                this.bgmOscillators.push(osc);
            });
        };
        
        // 循環播放
        let time = ctx.currentTime;
        for (let i = 0; i < 20; i++) {
            playChord(time, chordPattern[i % 2]);
            time += 3;
        }
        
        // 20次循環後重新開始
        setTimeout(() => {
            if (this.bgmPlaying && this.currentBGM === 'menu') {
                this.playMenuBGM(ctx);
            }
        }, 60000);
    }
    
    playGameBGM(ctx) {
        // 緊張的節奏 - 低音脈衝
        const pulse = () => {
            if (!this.bgmPlaying || this.currentBGM !== 'game') return;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.connect(gain);
            gain.connect(this.musicGain);
            
            osc.type = 'sawtooth';
            osc.frequency.value = 110;
            
            const now = ctx.currentTime;
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            
            osc.start(now);
            osc.stop(now + 0.4);
            
            this.bgmOscillators.push(osc);
            
            setTimeout(pulse, 600);
        };
        
        pulse();
    }
    
    playBossBGM(ctx) {
        // 史詩Boss音樂 - 低沉持續音
        const playDrone = () => {
            if (!this.bgmPlaying || this.currentBGM !== 'boss') return;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();
            
            // 第一層低音
            osc.connect(gain);
            gain.connect(this.musicGain);
            osc.type = 'sawtooth';
            osc.frequency.value = 55;
            
            const now = ctx.currentTime;
            gain.gain.setValueAtTime(0.12, now);
            
            osc.start(now);
            osc.stop(now + 3.5);
            
            // 第二層低音（略高）
            osc2.connect(gain2);
            gain2.connect(this.musicGain);
            osc2.type = 'triangle';
            osc2.frequency.value = 82.5;
            
            gain2.gain.setValueAtTime(0.06, now);
            
            osc2.start(now);
            osc2.stop(now + 3.5);
            
            this.bgmOscillators.push(osc, osc2);
            
            setTimeout(playDrone, 3500);
        };
        
        playDrone();
    }
    
    stopBGM() {
        this.bgmPlaying = false;
        this.bgmOscillators.forEach(osc => {
            try {
                osc.stop();
            } catch (e) {
                // 已經停止
            }
        });
        this.bgmOscillators = [];
    }
    
    changeBGM(type) {
        if (this.currentBGM === type) return;
        this.currentBGM = type;
        this.stopBGM();
        this.startBGM(type);
    }
}

