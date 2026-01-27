// 食物选择器网页版
class FoodSelector {
    constructor() {
        this.foodCategories = [];
        this.isSpinning = false;
        this.currentAngle = 0;
        this.targetAngle = 0;
        this.spinDuration = 2000; // 旋转持续时间（毫秒）
        this.spinStartTime = 0;
        
        // 初始化DOM元素
        this.wheel = document.getElementById('wheel');
        this.result = document.getElementById('result');
        this.spinBtn = document.getElementById('spinBtn');
        
        // 绑定事件
        this.spinBtn.addEventListener('click', () => this.spin());
        
        // 加载食物类别
        this.loadFoodCategories();
    }
    
    // 从网络获取食物类别
    async loadFoodCategories() {
        try {
            // 模拟网络请求，实际项目中可以调用API
            await new Promise(resolve => setTimeout(resolve, 500));
            
            this.foodCategories = [
                "快餐", "火锅", "烧烤", "川菜", "粤菜",
                "日料", "韩料", "西餐", "甜品", "奶茶",
                "麻辣烫", "披萨", "汉堡", "炸鸡", "寿司"
            ];
            
            this.generateWheel();
        } catch (error) {
            // 如果网络请求失败，使用默认食物类别
            this.foodCategories = [
                "快餐", "火锅", "烧烤", "川菜", "粤菜",
                "日料", "韩料", "西餐", "甜品", "奶茶"
            ];
            this.generateWheel();
        }
    }
    
    // 生成转盘分区
    generateWheel() {
        if (this.foodCategories.length === 0) return;
        
        // 清空SVG
        this.wheel.innerHTML = '';
        
        // 固定尺寸，确保转盘居中
        const segmentCount = this.foodCategories.length;
        const anglePerSegment = 360 / segmentCount;
        const colors = this.getWheelColors(segmentCount);
        const centerX = 200;
        const centerY = 200;
        const radius = 180;
        
        // 创建所有扇形分区
        for (let i = 0; i < segmentCount; i++) {
            const startAngle = i * anglePerSegment;
            const endAngle = (i + 1) * anglePerSegment;
            
            // 计算扇形路径
            const startRad = (startAngle - 90) * Math.PI / 180;
            const endRad = (endAngle - 90) * Math.PI / 180;
            
            const startX = centerX + radius * Math.cos(startRad);
            const startY = centerY + radius * Math.sin(startRad);
            const endX = centerX + radius * Math.cos(endRad);
            const endY = centerY + radius * Math.sin(endRad);
            
            // 创建SVG路径
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', `M ${centerX} ${centerY} L ${startX} ${startY} A ${radius} ${radius} 0 0 1 ${endX} ${endY} Z`);
            path.setAttribute('fill', colors[i]);
            path.setAttribute('stroke', '#333');
            path.setAttribute('stroke-width', '2');
            this.wheel.appendChild(path);
        }
        
        // 创建所有文字元素
        for (let i = 0; i < segmentCount; i++) {
            const startAngle = i * anglePerSegment;
            const midAngle = startAngle + anglePerSegment / 2;
            
            // 计算文字位置
            const textRadius = radius - 40;
            const textRad = (midAngle - 90) * Math.PI / 180;
            const textX = centerX + textRadius * Math.cos(textRad);
            const textY = centerY + textRadius * Math.sin(textRad);
            
            // 创建SVG文字
            const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
            text.setAttribute('x', textX);
            text.setAttribute('y', textY);
            text.setAttribute('text-anchor', 'middle');
            text.setAttribute('dominant-baseline', 'middle');
            text.setAttribute('font-size', '14');
            text.setAttribute('font-weight', 'bold');
            text.setAttribute('fill', '#333');
            text.setAttribute('text-shadow', '1px 1px 2px rgba(255,255,255,0.8)');
            
            // 旋转文字以保持水平
            const textAngle = midAngle;
            text.setAttribute('transform', `rotate(${textAngle}, ${textX}, ${textY})`);
            
            text.textContent = this.foodCategories[i];
            this.wheel.appendChild(text);
        }
        
        // 创建中心圆点
        const centerCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        centerCircle.setAttribute('cx', centerX);
        centerCircle.setAttribute('cy', centerY);
        centerCircle.setAttribute('r', '10');
        centerCircle.setAttribute('fill', '#e74c3c');
        this.wheel.appendChild(centerCircle);
    }
    
    // 获取转盘颜色
    getWheelColors(count) {
        const baseColors = [
            '#3498db', '#e74c3c', '#2ecc71', '#f39c12', '#9b59b6',
            '#1abc9c', '#e67e22', '#34495e', '#95a5a6', '#f1c40f',
            '#16a085', '#d35400', '#27ae60', '#c0392b', '#8e44ad'
        ];
        
        const colors = [];
        for (let i = 0; i < count; i++) {
            colors.push(baseColors[i % baseColors.length]);
        }
        return colors;
    }
    
    // 旋转转盘
    spin() {
        if (this.isSpinning || this.foodCategories.length === 0) return;
        
        this.isSpinning = true;
        this.spinBtn.disabled = true;
        this.result.textContent = '旋转中...';
        this.result.classList.remove('highlight');
        
        // 计算随机目标角度（多转几圈），确保选中的食物位于指针下方
        const randomIndex = Math.floor(Math.random() * this.foodCategories.length);
        const anglePerSegment = 360 / this.foodCategories.length;
        // 计算选中食物的中心角度（相对于0度）
        const segmentCenterAngle = randomIndex * anglePerSegment + anglePerSegment / 2;
        // 计算目标角度，确保选中的食物类别位于指针下方（12点钟方向）
        // 多转2圈，然后调整到选中食物的中心角度
        this.targetAngle = this.currentAngle + 360 * 2 - segmentCenterAngle;
        const selectedFood = this.foodCategories[randomIndex];
        this.spinStartTime = Date.now();
        
        // 开始旋转动画
        this.animateSpin(selectedFood);
    }
    
    // 旋转动画
    animateSpin(selectedFood) {
        const elapsed = Date.now() - this.spinStartTime;
        const progress = Math.min(elapsed / this.spinDuration, 1);
        
        // 使用缓动函数使旋转更自然
        const easeOut = 1 - Math.pow(1 - progress, 3);
        const rotation = this.currentAngle + (this.targetAngle - this.currentAngle) * easeOut;
        
        // 更新转盘旋转
        this.wheel.style.transform = `rotate(${rotation}deg)`;
        
        if (progress < 1) {
            requestAnimationFrame(() => this.animateSpin(selectedFood));
        } else {
            // 旋转结束，确保准确停在目标位置
            this.isSpinning = false;
            this.spinBtn.disabled = false;
            // 计算最终角度，确保选中的食物位于指针下方
            const anglePerSegment = 360 / this.foodCategories.length;
            const selectedIndex = this.foodCategories.indexOf(selectedFood);
            const finalAngle = 360 - (selectedIndex * anglePerSegment + anglePerSegment / 2);
            this.currentAngle = finalAngle % 360;
            this.wheel.style.transform = `rotate(${this.currentAngle}deg)`;
            
            // 高亮显示结果
            this.highlightResult(selectedFood);
            this.highlightWheelSegment(selectedFood);
        }
    }
    
    // 高亮显示结果
    highlightResult(food) {
        this.result.textContent = `🎯 恭喜你！选中了：${food} 🎯`;
        this.result.classList.add('highlight');
        
        // 5秒后恢复正常样式
        setTimeout(() => {
            this.result.classList.remove('highlight');
        }, 5000);
    }
    
    // 高亮显示转盘选中部分
    highlightWheelSegment(food) {
        // 对于SVG，我们可以通过修改选中扇形的颜色来实现高亮
        const paths = this.wheel.querySelectorAll('path');
        paths.forEach((path, index) => {
            if (this.foodCategories[index] === food) {
                // 保存原始颜色
                const originalColor = path.getAttribute('fill');
                // 设置高亮颜色
                path.setAttribute('fill', '#ffd700');
                
                // 3秒后恢复原始颜色
                setTimeout(() => {
                    path.setAttribute('fill', originalColor);
                }, 3000);
            }
        });
    }
}

// 初始化应用
window.addEventListener('DOMContentLoaded', () => {
    new FoodSelector();
});