/**
 * 自訂游標系統
 * 提供科幻風格的滑鼠游標
 */

class CustomCursor {
    constructor() {
        this.cursor = null;
        this.mouseX = 0;
        this.mouseY = 0;
        this.cursorX = 0;
        this.cursorY = 0;
        
        this.init();
    }

    init() {
        // 創建游標元素
        this.createCursor();
        
        // 綁定事件
        this.bindEvents();
        
        // 開始動畫循環
        this.animate();
    }

    createCursor() {
        // 創建游標容器
        this.cursor = document.createElement('div');
        this.cursor.className = 'custom-cursor';
        
        // 創建游標結構
        this.cursor.innerHTML = `
            <div class="cursor-main">
                <div class="cursor-outer"></div>
                <div class="cursor-cross-v"></div>
                <div class="cursor-cross-h"></div>
                <div class="cursor-dot"></div>
                <div class="cursor-corner cursor-corner-tl"></div>
                <div class="cursor-corner cursor-corner-tr"></div>
                <div class="cursor-corner cursor-corner-bl"></div>
                <div class="cursor-corner cursor-corner-br"></div>
            </div>
        `;
        
        document.body.appendChild(this.cursor);
    }

    bindEvents() {
        // 滑鼠移動
        document.addEventListener('mousemove', (e) => {
            this.mouseX = e.clientX;
            this.mouseY = e.clientY;
        });

        // 滑鼠按下
        document.addEventListener('mousedown', () => {
            this.cursor.classList.add('clicking');
        });

        // 滑鼠釋放
        document.addEventListener('mouseup', () => {
            this.cursor.classList.remove('clicking');
        });

        // 懸停在可點擊元素上
        const clickableElements = [
            'a', 'button', 'input', 'textarea', 'select',
            '.btn', '.custom-select', '.dropdown-item'
        ];
        
        clickableElements.forEach(selector => {
            document.addEventListener('mouseover', (e) => {
                if (e.target.closest(selector)) {
                    this.cursor.classList.add('hovering');
                }
            });
            
            document.addEventListener('mouseout', (e) => {
                if (e.target.closest(selector)) {
                    this.cursor.classList.remove('hovering');
                }
            });
        });

        // 遊戲中的瞄準狀態
        document.getElementById('gameCanvas')?.addEventListener('mouseenter', () => {
            this.cursor.classList.add('aiming');
        });
        
        document.getElementById('gameCanvas')?.addEventListener('mouseleave', () => {
            this.cursor.classList.remove('aiming');
        });
    }

    animate() {
        // 平滑追蹤滑鼠位置
        const ease = 0.15;
        this.cursorX += (this.mouseX - this.cursorX) * ease;
        this.cursorY += (this.mouseY - this.cursorY) * ease;
        
        // 更新游標位置
        this.cursor.style.left = this.cursorX + 'px';
        this.cursor.style.top = this.cursorY + 'px';
        
        // 繼續動畫
        requestAnimationFrame(() => this.animate());
    }

    // 設置游標狀態
    setState(state) {
        // 移除所有狀態
        this.cursor.classList.remove('hovering', 'clicking', 'loading', 'disabled', 'aiming', 'text-select');
        
        // 添加新狀態
        if (state) {
            this.cursor.classList.add(state);
        }
    }

    // 顯示/隱藏游標
    setVisible(visible) {
        this.cursor.style.opacity = visible ? '1' : '0';
    }

    // 啟用極簡模式
    setMinimal(minimal) {
        if (minimal) {
            this.cursor.classList.add('cursor-minimal');
        } else {
            this.cursor.classList.remove('cursor-minimal');
        }
    }
}

// 檢測是否為觸控裝置
function isTouchDevice() {
    return (('ontouchstart' in window) ||
           (navigator.maxTouchPoints > 0) ||
           (navigator.msMaxTouchPoints > 0));
}

// 初始化自訂游標（僅在非觸控裝置上）
if (!isTouchDevice()) {
    window.addEventListener('DOMContentLoaded', () => {
        window.customCursor = new CustomCursor();
    });
}

