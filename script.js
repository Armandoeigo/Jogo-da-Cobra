// Game variables
let canvas;
let ctx;
let snake = [];
let food = {};
let direction = 'right';
let gameSpeed = 100; // milliseconds
let gameInterval;
let score = 0;
let highScore = localStorage.getItem('cobraRecorde') || 0;
let gameRunning = false;
let gridSize = 20; // Size of grid cells in pixels
let isMobile = false; // Flag for mobile device detection

// DOM elements
let startBtn;
let restartBtn;
let scoreDisplay;
let highScoreDisplay;
let upBtn;
let downBtn;
let leftBtn;
let rightBtn;

// Initialize DOM elements
function initDOMElements() {
    startBtn = document.getElementById('start-btn');
    restartBtn = document.getElementById('restart-btn');
    scoreDisplay = document.getElementById('score');
    highScoreDisplay = document.getElementById('high-score');
    upBtn = document.getElementById('up-btn');
    downBtn = document.getElementById('down-btn');
    leftBtn = document.getElementById('left-btn');
    rightBtn = document.getElementById('right-btn');
}

// Check if device is mobile
function checkDeviceType() {
    isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || window.innerWidth <= 500;
}

// Set canvas size based on screen size
function setCanvasSize() {
    if (window.innerWidth <= 350) {
        canvas.width = 250;
        canvas.height = 250;
        gridSize = 12.5; // Adjust grid size for smaller canvas
    } else if (window.innerWidth <= 500) {
        canvas.width = 300;
        canvas.height = 300;
        gridSize = 15; // Adjust grid size for medium canvas
    } else {
        canvas.width = 400;
        canvas.height = 400;
        gridSize = 20; // Default grid size
    }
}

// Initialize the game
function init() {
    canvas = document.getElementById('game-board');
    ctx = canvas.getContext('2d');
    
    // Check device type
    checkDeviceType();
    
    // Set canvas size
    setCanvasSize();
    
    // Initialize DOM elements
    initDOMElements();
    
    // Set high score from local storage
    highScoreDisplay.textContent = highScore;
    
    // Create initial snake (3 segments)
    createSnake();
    
    // Create initial food
    createFood();
    
    // Add event listeners
    document.addEventListener('keydown', handleKeyPress);
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', restartGame);
    
    // Add touch controls for mobile
    upBtn.addEventListener('click', () => changeDirection('up'));
    downBtn.addEventListener('click', () => changeDirection('down'));
    leftBtn.addEventListener('click', () => changeDirection('left'));
    rightBtn.addEventListener('click', () => changeDirection('right'));
    
    // Handle window resize
    window.addEventListener('resize', handleResize);
    
    // Draw initial game state
    draw();
}

// Create initial snake
function createSnake() {
    snake = [];
    // Create 3 segments for the snake, starting from the center
    const centerX = Math.floor(canvas.width / gridSize / 2) * gridSize;
    const centerY = Math.floor(canvas.height / gridSize / 2) * gridSize;
    
    snake.push({x: centerX, y: centerY});
    snake.push({x: centerX - gridSize, y: centerY});
    snake.push({x: centerX - (2 * gridSize), y: centerY});
}

// Create food at random position
function createFood() {
    // Calculate grid cells based on canvas size and grid size
    const maxX = Math.floor(canvas.width / gridSize) - 1;
    const maxY = Math.floor(canvas.height / gridSize) - 1;
    
    // Generate random position for food
    const foodX = Math.floor(Math.random() * maxX) * gridSize;
    const foodY = Math.floor(Math.random() * maxY) * gridSize;
    
    // Check if food is on snake
    const onSnake = snake.some(segment => segment.x === foodX && segment.y === foodY);
    
    if (onSnake) {
        // If food is on snake, create new food
        createFood();
    } else {
        food = {x: foodX, y: foodY};
    }
}

// Handle key press events
function handleKeyPress(e) {
    if (!gameRunning) return;
    
    // Prevent default action for arrow keys
    if ([37, 38, 39, 40].includes(e.keyCode)) {
        e.preventDefault();
    }
    
    // Change direction based on key press
    switch (e.keyCode) {
        case 38: // Up arrow
            changeDirection('up');
            break;
        case 40: // Down arrow
            changeDirection('down');
            break;
        case 37: // Left arrow
            changeDirection('left');
            break;
        case 39: // Right arrow
            changeDirection('right');
            break;
    }
}

// Change direction function
function changeDirection(newDirection) {
    if (!gameRunning) return;
    
    switch (newDirection) {
        case 'up':
            if (direction !== 'down') direction = 'up';
            break;
        case 'down':
            if (direction !== 'up') direction = 'down';
            break;
        case 'left':
            if (direction !== 'right') direction = 'left';
            break;
        case 'right':
            if (direction !== 'left') direction = 'right';
            break;
    }
}

// Handle window resize
function handleResize() {
    checkDeviceType();
    setCanvasSize();
    
    // Redraw game elements
    if (gameRunning) {
        clearInterval(gameInterval);
        gameInterval = setInterval(updateGame, gameSpeed);
    } else {
        drawSnake();
        drawFood();
    }
}

// Start the game
function startGame() {
    if (gameRunning) return;
    
    gameRunning = true;
    startBtn.disabled = true;
    gameInterval = setInterval(updateGame, gameSpeed);
}

// Restart the game
function restartGame() {
    clearInterval(gameInterval);
    score = 0;
    scoreDisplay.textContent = score;
    direction = 'right';
    gameSpeed = 100;
    gameRunning = false;
    startBtn.disabled = false;
    
    createSnake();
    createFood();
    draw();
}

// Update game state
function updateGame() {
    // Move snake
    moveSnake();
    
    // Check for collisions
    if (checkCollision()) {
        gameOver();
        return;
    }
    
    // Check if snake eats food
    if (snake[0].x === food.x && snake[0].y === food.y) {
        // Increase score
        score++;
        scoreDisplay.textContent = score;
        
        // Update high score if needed
        if (score > highScore) {
            highScore = score;
            highScoreDisplay.textContent = highScore;
            localStorage.setItem('cobraRecorde', highScore);
        }
        
        // Don't remove tail (snake grows)
        // Create new food
        createFood();
        
        // Increase game speed
        if (score % 5 === 0 && gameSpeed > 50) {
            gameSpeed -= 5;
            clearInterval(gameInterval);
            gameInterval = setInterval(updateGame, gameSpeed);
        }
    } else {
        // Remove tail segment
        snake.pop();
    }
    
    // Draw updated game state
    draw();
}

// Move snake based on direction
function moveSnake() {
    // Get current head position
    const head = {x: snake[0].x, y: snake[0].y};
    
    // Calculate new head position based on direction
    switch (direction) {
        case 'up':
            head.y -= gridSize;
            break;
        case 'down':
            head.y += gridSize;
            break;
        case 'left':
            head.x -= gridSize;
            break;
        case 'right':
            head.x += gridSize;
            break;
    }
    
    // Add new head to beginning of snake array
    snake.unshift(head);
}

// Check for collisions
function checkCollision() {
    // Get head position
    const head = snake[0];
    
    // Check for wall collision
    if (head.x < 0 || head.x >= canvas.width || head.y < 0 || head.y >= canvas.height) {
        return true;
    }
    
    // Check for self collision (skip head)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            return true;
        }
    }
    
    return false;
}

// Game over
function gameOver() {
    clearInterval(gameInterval);
    gameRunning = false;
    startBtn.disabled = false;
    
    // Create gradient background for game over screen
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    gradient.addColorStop(0, 'rgba(33, 33, 33, 0.85)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0.95)');
    
    // Draw game over background with gradient
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add border to game over screen
    ctx.strokeStyle = '#FF5252';
    ctx.lineWidth = 5;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    
    // Draw game over title with shadow
    ctx.save();
    ctx.shadowColor = 'rgba(255, 0, 0, 0.7)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    ctx.font = 'bold 36px "Poppins", sans-serif';
    ctx.fillStyle = '#FF5252';
    ctx.textAlign = 'center';
    ctx.fillText('Fim de Jogo!', canvas.width / 2, canvas.height / 2 - 30);
    ctx.restore();
    
    // Draw score with animation effect
    const scoreText = 'Pontuação: ' + score;
    ctx.font = 'bold 24px "Poppins", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(scoreText, canvas.width / 2, canvas.height / 2 + 20);
    
    // Draw high score
    ctx.font = '18px "Poppins", sans-serif';
    ctx.fillStyle = '#BBDEFB';
    ctx.fillText('Recorde: ' + highScore, canvas.width / 2, canvas.height / 2 + 50);
    
    // Draw restart instruction
    ctx.font = '14px "Poppins", sans-serif';
    ctx.fillStyle = '#AAAAAA';
    ctx.textAlign = 'center';
    const restartText = 'Pressione o botão "Reiniciar" para jogar novamente';
    ctx.fillText(restartText, canvas.width / 2, canvas.height / 2 + 90);
    
    // Draw decorative elements
    drawGameOverDecoration();
}

// Draw decorative elements for game over screen
function drawGameOverDecoration() {
    // Draw snake icon
    const snakeSize = gridSize * 0.8;
    const snakeX = canvas.width / 2 - snakeSize * 2;
    const snakeY = canvas.height / 2 - 80;
    
    // Snake head
    ctx.fillStyle = '#4CAF50';
    ctx.beginPath();
    ctx.arc(snakeX, snakeY, snakeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Snake eye
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(snakeX - snakeSize/3, snakeY - snakeSize/3, snakeSize/4, 0, Math.PI * 2);
    ctx.fill();
    
    // Snake pupil
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(snakeX - snakeSize/3, snakeY - snakeSize/3, snakeSize/8, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw apple icon
    const appleX = canvas.width / 2 + snakeSize * 2;
    const appleY = canvas.height / 2 - 80;
    
    // Apple body
    const appleGradient = ctx.createRadialGradient(
        appleX - snakeSize/3, appleY - snakeSize/3, snakeSize/10,
        appleX, appleY, snakeSize
    );
    appleGradient.addColorStop(0, '#FF5252');
    appleGradient.addColorStop(0.7, '#D32F2F');
    appleGradient.addColorStop(1, '#B71C1C');
    
    ctx.fillStyle = appleGradient;
    ctx.beginPath();
    ctx.arc(appleX, appleY, snakeSize, 0, Math.PI * 2);
    ctx.fill();
    
    // Apple stem
    ctx.fillStyle = '#33691E';
    ctx.beginPath();
    ctx.moveTo(appleX, appleY - snakeSize);
    ctx.quadraticCurveTo(appleX + snakeSize/2, appleY - snakeSize - snakeSize/3, appleX + snakeSize/2, appleY - snakeSize);
    ctx.quadraticCurveTo(appleX + snakeSize/4, appleY - snakeSize + snakeSize/4, appleX, appleY - snakeSize/2);
    ctx.fill();
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw snake
    drawSnake();
    
    // Draw food
    drawFood();
}

// Draw snake
function drawSnake() {
    snake.forEach((segment, index) => {
        const segmentSize = gridSize - 1; // Slightly smaller for gap effect
        const x = segment.x;
        const y = segment.y;
        
        // Create gradient for snake segments
        let gradient;
        if (index === 0) {
            // Head with special gradient
            gradient = ctx.createLinearGradient(x, y, x + segmentSize, y + segmentSize);
            gradient.addColorStop(0, '#4CAF50');
            gradient.addColorStop(1, '#2E7D32');
        } else {
            // Body with different gradient
            gradient = ctx.createLinearGradient(x, y, x + segmentSize, y + segmentSize);
            gradient.addColorStop(0, '#388E3C');
            gradient.addColorStop(1, '#1B5E20');
        }
        
        // Save context for shadow
        ctx.save();
        
        // Add shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 2;
        ctx.shadowOffsetY = 2;
        
        // Draw rounded rectangle for segment
        ctx.fillStyle = gradient;
        ctx.beginPath();
        const radius = segmentSize / 4; // Corner radius
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + segmentSize - radius, y);
        ctx.quadraticCurveTo(x + segmentSize, y, x + segmentSize, y + radius);
        ctx.lineTo(x + segmentSize, y + segmentSize - radius);
        ctx.quadraticCurveTo(x + segmentSize, y + segmentSize, x + segmentSize - radius, y + segmentSize);
        ctx.lineTo(x + radius, y + segmentSize);
        ctx.quadraticCurveTo(x, y + segmentSize, x, y + segmentSize - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
        
        // Draw eyes if this is the head
        if (index === 0) {
            // Position eyes based on direction
            let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
            const eyeSize = segmentSize / 5;
            
            switch(direction) {
                case 'up':
                    leftEyeX = x + segmentSize / 4;
                    leftEyeY = y + segmentSize / 4;
                    rightEyeX = x + segmentSize - segmentSize / 4;
                    rightEyeY = y + segmentSize / 4;
                    break;
                case 'down':
                    leftEyeX = x + segmentSize / 4;
                    leftEyeY = y + segmentSize - segmentSize / 4;
                    rightEyeX = x + segmentSize - segmentSize / 4;
                    rightEyeY = y + segmentSize - segmentSize / 4;
                    break;
                case 'left':
                    leftEyeX = x + segmentSize / 4;
                    leftEyeY = y + segmentSize / 4;
                    rightEyeX = x + segmentSize / 4;
                    rightEyeY = y + segmentSize - segmentSize / 4;
                    break;
                case 'right':
                    leftEyeX = x + segmentSize - segmentSize / 4;
                    leftEyeY = y + segmentSize / 4;
                    rightEyeX = x + segmentSize - segmentSize / 4;
                    rightEyeY = y + segmentSize - segmentSize / 4;
                    break;
            }
            
            // Draw eyes
            ctx.shadowBlur = 0; // Remove shadow for eyes
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
            
            // Left eye
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(leftEyeX, leftEyeY, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Left pupil
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(leftEyeX, leftEyeY, eyeSize / 2, 0, Math.PI * 2);
            ctx.fill();
            
            // Right eye
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(rightEyeX, rightEyeY, eyeSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Right pupil
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(rightEyeX, rightEyeY, eyeSize / 2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Restore context
        ctx.restore();
    });
}

// Draw food
function drawFood() {
    const foodSize = gridSize - 1; // Slightly smaller for gap effect
    const x = food.x;
    const y = food.y;
    
    // Save context for shadow
    ctx.save();
    
    // Add shadow
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // Create radial gradient for apple-like effect
    const gradient = ctx.createRadialGradient(
        x + foodSize/3, y + foodSize/3, foodSize/10,
        x + foodSize/2, y + foodSize/2, foodSize
    );
    gradient.addColorStop(0, '#FF5252'); // Lighter red
    gradient.addColorStop(0.7, '#D32F2F'); // Medium red
    gradient.addColorStop(1, '#B71C1C'); // Darker red
    
    // Draw apple shape (circle)
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x + foodSize/2, y + foodSize/2, foodSize/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Draw apple stem
    ctx.shadowBlur = 0; // Remove shadow for stem
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#33691E'; // Dark green
    ctx.beginPath();
    ctx.moveTo(x + foodSize/2, y);
    ctx.quadraticCurveTo(x + foodSize/2 + foodSize/5, y - foodSize/6, x + foodSize/2 + foodSize/4, y);
    ctx.quadraticCurveTo(x + foodSize/2 + foodSize/8, y + foodSize/8, x + foodSize/2, y + foodSize/8);
    ctx.fill();
    
    // Draw shine effect
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.beginPath();
    ctx.arc(x + foodSize/3, y + foodSize/3, foodSize/6, 0, Math.PI * 2);
    ctx.fill();
    
    // Restore context
    ctx.restore();
}

// Initialize the game when the page loads
window.onload = init;