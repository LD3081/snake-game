class SnakeGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('high-score');
        this.startBtn = document.getElementById('startBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.resetBtn = document.getElementById('resetBtn');
        
        this.gridSize = 20;
        this.tileCount = this.canvas.width / this.gridSize;
        
        this.snake = this.generateRandomSnake();
        this.food = {};
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.highScore = localStorage.getItem('snakeHighScore') || 0;
        this.gameRunning = false;
        this.gamePaused = false;
        this.gameLoop = null;
        
        this.init();
    }
    
    init() {
        this.highScoreElement.textContent = this.highScore;
        this.generateFood();
        this.setupEventListeners();
        this.draw();
    }
    
    setupEventListeners() {
        // 按钮事件
        this.startBtn.addEventListener('click', () => this.startGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.resetBtn.addEventListener('click', () => this.resetGame());
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
    }
    
    handleKeyPress(e) {
        if (!this.gameRunning || this.gamePaused) return;
        
        const key = e.key;
        
        // 防止蛇反向移动
        if (key === 'ArrowLeft' && this.dx !== 1) {
            this.dx = -1;
            this.dy = 0;
        } else if (key === 'ArrowUp' && this.dy !== 1) {
            this.dx = 0;
            this.dy = -1;
        } else if (key === 'ArrowRight' && this.dx !== -1) {
            this.dx = 1;
            this.dy = 0;
        } else if (key === 'ArrowDown' && this.dy !== -1) {
            this.dx = 0;
            this.dy = 1;
        }
    }
    
    startGame() {
        if (this.gameRunning) return;
        
        this.gameRunning = true;
        this.gamePaused = false;
        
        // 根据蛇的初始朝向设置移动方向
        this.setInitialDirection();
        
        this.startBtn.disabled = true;
        this.pauseBtn.disabled = false;
        
        this.gameLoop = setInterval(() => {
            if (!this.gamePaused) {
                this.update();
                this.draw();
            }
        }, 150);
    }
    
    setInitialDirection() {
        // 根据蛇头和蛇尾的位置确定初始移动方向
        if (this.snake.length >= 2) {
            const head = this.snake[0];
            const tail = this.snake[1];
            
            // 蛇头相对于蛇尾的方向就是移动方向
            this.dx = head.x - tail.x;
            this.dy = head.y - tail.y;
        } else {
            // 如果只有一段，默认向右移动
            this.dx = 1;
            this.dy = 0;
        }
    }
    
    togglePause() {
        if (!this.gameRunning) return;
        
        this.gamePaused = !this.gamePaused;
        this.pauseBtn.textContent = this.gamePaused ? '继续' : '暂停';
    }
    
    resetGame() {
        clearInterval(this.gameLoop);
        
        this.snake = this.generateRandomSnake();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.scoreElement.textContent = this.score;
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停';
        
        this.generateFood();
        this.draw();
    }
    
    update() {
        const head = {x: this.snake[0].x + this.dx, y: this.snake[0].y + this.dy};
        
        // 检查墙壁碰撞
        if (head.x < 0 || head.x >= this.tileCount || head.y < 0 || head.y >= this.tileCount) {
            this.gameOver();
            return;
        }
        
        // 检查自身碰撞
        for (let segment of this.snake) {
            if (head.x === segment.x && head.y === segment.y) {
                this.gameOver();
                return;
            }
        }
        
        this.snake.unshift(head);
        
        // 检查食物碰撞
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.scoreElement.textContent = this.score;
            this.generateFood();
            
            // 更新最高分
            if (this.score > this.highScore) {
                this.highScore = this.score;
                this.highScoreElement.textContent = this.highScore;
                localStorage.setItem('snakeHighScore', this.highScore);
            }
        } else {
            this.snake.pop();
        }
    }
    
    generateFood() {
        let foodPosition;
        
        do {
            foodPosition = {
                x: Math.floor(Math.random() * this.tileCount),
                y: Math.floor(Math.random() * this.tileCount)
            };
        } while (this.snake.some(segment => 
            segment.x === foodPosition.x && segment.y === foodPosition.y
        ));
        
        this.food = foodPosition;
    }
    
    draw() {
        // 清空画布
        this.ctx.fillStyle = '#2d3748';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格
        this.ctx.strokeStyle = '#4a5568';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= this.tileCount; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.gridSize, 0);
            this.ctx.lineTo(i * this.gridSize, this.canvas.height);
            this.ctx.stroke();
            
            this.ctx.beginPath();
            this.ctx.moveTo(0, i * this.gridSize);
            this.ctx.lineTo(this.canvas.width, i * this.gridSize);
            this.ctx.stroke();
        }
        
        // 绘制蛇
        this.snake.forEach((segment, index) => {
            if (index === 0) {
                // 蛇头
                this.ctx.fillStyle = '#48bb78';
            } else {
                // 蛇身
                this.ctx.fillStyle = '#68d391';
            }
            
            // 添加圆角效果
            this.ctx.beginPath();
            this.ctx.roundRect(
                segment.x * this.gridSize + 1,
                segment.y * this.gridSize + 1,
                this.gridSize - 2,
                this.gridSize - 2,
                3
            );
            this.ctx.fill();
            
            // 如果是蛇头，添加眼睛
            if (index === 0) {
                const centerX = segment.x * this.gridSize + this.gridSize / 2;
                const centerY = segment.y * this.gridSize + this.gridSize / 2;
                
                // 绘制眼睛
                this.ctx.fillStyle = '#ffffff';
                // 左眼
                this.ctx.beginPath();
                this.ctx.arc(centerX - 4, centerY - 3, 2, 0, 2 * Math.PI);
                this.ctx.fill();
                // 右眼
                this.ctx.beginPath();
                this.ctx.arc(centerX + 4, centerY - 3, 2, 0, 2 * Math.PI);
                this.ctx.fill();
                
                // 绘制眼珠
                this.ctx.fillStyle = '#000000';
                // 左眼珠
                this.ctx.beginPath();
                this.ctx.arc(centerX - 4, centerY - 3, 1, 0, 2 * Math.PI);
                this.ctx.fill();
                // 右眼珠
                this.ctx.beginPath();
                this.ctx.arc(centerX + 4, centerY - 3, 1, 0, 2 * Math.PI);
                this.ctx.fill();
            }
        });
        
        // 绘制食物
        this.ctx.fillStyle = '#f56565';
        this.ctx.beginPath();
        this.ctx.roundRect(
            this.food.x * this.gridSize + 2,
            this.food.y * this.gridSize + 2,
            this.gridSize - 4,
            this.gridSize - 4,
            5
        );
        this.ctx.fill();
        
        // 添加食物光晕效果
        this.ctx.shadowColor = '#f56565';
        this.ctx.shadowBlur = 10;
        this.ctx.fill();
        this.ctx.shadowBlur = 0;
    }
    
    gameOver() {
        clearInterval(this.gameLoop);
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.startBtn.disabled = false;
        this.pauseBtn.disabled = true;
        this.pauseBtn.textContent = '暂停';
        
        // 显示游戏结束信息
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '30px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('游戏结束!', this.canvas.width / 2, this.canvas.height / 2 - 20);
        
        this.ctx.font = '20px Arial';
        this.ctx.fillText(`最终得分: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 20);
        
        this.ctx.textAlign = 'start';
        
        // 显示弹窗提示并自动重置游戏
        setTimeout(() => {
            alert(`游戏结束！\n\n最终得分: ${this.score}\n最高分: ${this.highScore}\n\n游戏将自动重新开始`);
            // 自动重置游戏
            this.resetGameState();
        }, 100);
    }
    
    resetGameState() {
        // 重置蛇和游戏状态
        this.snake = this.generateRandomSnake();
        this.dx = 0;
        this.dy = 0;
        this.score = 0;
        this.gameRunning = false;
        this.gamePaused = false;
        
        this.scoreElement.textContent = this.score;
        this.generateFood();
        this.draw();
    }
    
    generateRandomSnake() {
        // 确保蛇的位置不在边框一格范围内
        // 游戏区域是 0 到 tileCount-1，所以安全区域是 1 到 tileCount-2
        const minPos = 1;
        const maxPos = this.tileCount - 2;
        
        // 随机生成蛇尾位置（作为起点）
        const tailX = Math.floor(Math.random() * (maxPos - minPos + 1)) + minPos;
        const tailY = Math.floor(Math.random() * (maxPos - minPos + 1)) + minPos;
        
        // 随机选择蛇头的方向（上下左右四个方向）
        const directions = [
            {x: -1, y: 0}, // 左
            {x: 1, y: 0},  // 右
            {x: 0, y: -1}, // 上
            {x: 0, y: 1}   // 下
        ];
        
        const direction = directions[Math.floor(Math.random() * directions.length)];
        const headX = tailX + direction.x;
        const headY = tailY + direction.y;
        
        // 确保蛇头也在安全区域内
        if (headX >= minPos && headX <= maxPos && headY >= minPos && headY <= maxPos) {
            return [
                {x: headX, y: headY},
                {x: tailX, y: tailY}
            ];
        } else {
            // 如果蛇头超出安全区域，重新生成
            return this.generateRandomSnake();
        }
    }
}

// 添加roundRect方法支持（兼容性）
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        this.beginPath();
        this.moveTo(x + radius, y);
        this.lineTo(x + width - radius, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.lineTo(x + width, y + height - radius);
        this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.lineTo(x + radius, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.lineTo(x, y + radius);
        this.quadraticCurveTo(x, y, x + radius, y);
        this.closePath();
    };
}

// 初始化游戏
window.addEventListener('DOMContentLoaded', () => {
    new SnakeGame();
});