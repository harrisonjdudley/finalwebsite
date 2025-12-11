// Quiz State
let quizState = {
    currentFunction: null,
    pointX: null,
    pointY: null,
    derivative: null,
    slope: null,
    yIntercept: null,
    score: 0,
    total: 0,
    answered: false
};

// Function definitions
const functions = [
    {
        name: 'x²',
        fn: (x) => x * x,
        derivative: (x) => 2 * x,
        range: [-3, 3]
    },
    {
        name: 'x³ - 2x',
        fn: (x) => x * x * x - 2 * x,
        derivative: (x) => 3 * x * x - 2,
        range: [-2.5, 2.5]
    },
    {
        name: 'sin(x)',
        fn: (x) => Math.sin(x),
        derivative: (x) => Math.cos(x),
        range: [-Math.PI, Math.PI]
    },
    {
        name: 'cos(x)',
        fn: (x) => Math.cos(x),
        derivative: (x) => -Math.sin(x),
        range: [-Math.PI, Math.PI]
    },
    {
        name: '0.5x² + x',
        fn: (x) => 0.5 * x * x + x,
        derivative: (x) => x + 1,
        range: [-4, 4]
    },
    {
        name: 'e^(-x²/4)',
        fn: (x) => Math.exp(-x * x / 4),
        derivative: (x) => -x / 2 * Math.exp(-x * x / 4),
        range: [-3, 3]
    },
    {
        name: '2x - x²',
        fn: (x) => 2 * x - x * x,
        derivative: (x) => 2 - 2 * x,
        range: [-1, 3]
    },
    {
        name: 'x³/3 - x²',
        fn: (x) => x * x * x / 3 - x * x,
        derivative: (x) => x * x - 2 * x,
        range: [-2, 4]
    }
];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    generateNewQuestion();
    
    document.getElementById('submitBtn').addEventListener('click', submitAnswer);
    document.getElementById('equationInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !quizState.answered) {
            submitAnswer();
        }
    });
    document.getElementById('nextBtn').addEventListener('click', generateNewQuestion);
});

function generateNewQuestion() {
    // Select random function
    const funcObj = functions[Math.floor(Math.random() * functions.length)];
    quizState.currentFunction = funcObj;
    
    // Select random point on the curve
    const range = funcObj.range;
    quizState.pointX = range[0] + Math.random() * (range[1] - range[0]);
    quizState.pointY = funcObj.fn(quizState.pointX);
    
    // Calculate derivative and tangent line
    quizState.derivative = funcObj.derivative(quizState.pointX);
    quizState.slope = quizState.derivative;
    quizState.yIntercept = quizState.pointY - quizState.slope * quizState.pointX;
    
    // Update display
    document.getElementById('pointX').textContent = quizState.pointX.toFixed(2);
    document.getElementById('pointY').textContent = quizState.pointY.toFixed(2);
    document.getElementById('equationInput').value = '';
    document.getElementById('equationInput').focus();
    
    // Reset feedback
    const feedbackDiv = document.getElementById('feedback');
    feedbackDiv.classList.add('hidden');
    feedbackDiv.classList.remove('correct', 'incorrect');
    document.getElementById('correctInfo').classList.add('hidden');
    
    quizState.answered = false;
    document.getElementById('submitBtn').disabled = false;
    
    // Draw the graph
    drawGraph();
}

function drawGraph() {
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 60; // pixels per unit
    
    // Clear canvas
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
        // Vertical lines
        const x = centerX + i * scale;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        
        // Horizontal lines
        const y = centerY - i * scale;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
    
    // Draw axes
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    
    // X-axis
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    
    // Y-axis
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    // Draw axis labels
    ctx.fillStyle = '#333333';
    ctx.font = '12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    
    for (let i = -4; i <= 4; i++) {
        if (i !== 0) {
            // X-axis labels
            ctx.fillText(i, centerX + i * scale, centerY + 15);
            // Y-axis labels
            ctx.textAlign = 'right';
            ctx.fillText(i, centerX - 10, centerY - i * scale + 5);
            ctx.textAlign = 'center';
        }
    }
    
    // Draw function curve
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const funcObj = quizState.currentFunction;
    const range = funcObj.range;
    const step = (range[1] - range[0]) / 500;
    
    for (let x = range[0]; x <= range[1]; x += step) {
        const y = funcObj.fn(x);
        const canvasX = centerX + x * scale;
        const canvasY = centerY - y * scale;
        
        if (x === range[0]) {
            ctx.moveTo(canvasX, canvasY);
        } else {
            ctx.lineTo(canvasX, canvasY);
        }
    }
    ctx.stroke();
    
    // Draw the highlighted point
    const pointCanvasX = centerX + quizState.pointX * scale;
    const pointCanvasY = centerY - quizState.pointY * scale;
    
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(pointCanvasX, pointCanvasY, 6, 0, 2 * Math.PI);
    ctx.fill();
    
    // Draw point outline
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.stroke();
}

function submitAnswer() {
    if (quizState.answered) return;
    
    const inputValue = document.getElementById('equationInput').value.trim();
    
    if (!inputValue) {
        alert('Please enter an equation.');
        return;
    }
    
    const parsed = parseEquation(inputValue);
    
    if (!parsed) {
        showFeedback(false, 'Could not parse equation. Use format: y = mx + b or y - y₀ = m(x - x₀)');
        return;
    }
    
    const { slope: userSlope, yIntercept: userYIntercept } = parsed;
    
    // Check if correct (with tolerance)
    const slopeTolerance = 0.01;
    const interceptTolerance = 0.1;
    
    const slopeCorrect = Math.abs(userSlope - quizState.slope) < slopeTolerance;
    const interceptCorrect = Math.abs(userYIntercept - quizState.yIntercept) < interceptTolerance;
    
    const isCorrect = slopeCorrect && interceptCorrect;
    
    if (isCorrect) {
        quizState.score++;
        showFeedback(true, '✓ Correct!');
    } else {
        showFeedback(false, '✗ Incorrect. Try again or see the correct answer.');
    }
    
    quizState.total++;
    quizState.answered = true;
    document.getElementById('submitBtn').disabled = true;
    
    // Update score
    document.getElementById('score').textContent = quizState.score;
    document.getElementById('total').textContent = quizState.total;
    
    // Show correct answer and redraw with tangent line
    displayCorrectAnswer();
    drawGraphWithTangent();
}

function parseEquation(input) {
    input = input.replace(/\s+/g, '').toLowerCase();
    
    // Try slope-intercept form: y = mx + b
    const slopeInterceptRegex = /^y=(-?[\d.]+)x([-+][\d.]+)$/;
    const match1 = input.match(slopeInterceptRegex);
    
    if (match1) {
        return {
            slope: parseFloat(match1[1]),
            yIntercept: parseFloat(match1[2])
        };
    }
    
    // Try point-slope form: y - y₀ = m(x - x₀) or y - y₀ = m(x + x₀)
    // Expanded: y = m(x - x₀) + y₀ = mx - mx₀ + y₀
    const pointSlopeRegex = /^y([-+][\d.]+)=(-?[\d.]+)\(x([-+][\d.]+)\)$/;
    const match2 = input.match(pointSlopeRegex);
    
    if (match2) {
        const y0 = parseFloat(match2[1]);
        const m = parseFloat(match2[2]);
        const x0 = parseFloat(match2[3]);
        
        // y - y0 = m(x - x0)
        // y = m(x - x0) + y0
        // y = mx - mx0 + y0
        const yInt = -m * x0 + y0;
        
        return {
            slope: m,
            yIntercept: yInt
        };
    }
    
    return null;
}

function showFeedback(isCorrect, message) {
    const feedbackDiv = document.getElementById('feedback');
    const feedbackContent = document.getElementById('feedbackContent');
    
    feedbackDiv.classList.remove('hidden');
    feedbackDiv.classList.remove('correct', 'incorrect');
    feedbackDiv.classList.add(isCorrect ? 'correct' : 'incorrect');
    feedbackContent.textContent = message;
}

function displayCorrectAnswer() {
    const correctInfo = document.getElementById('correctInfo');
    correctInfo.classList.remove('hidden');
    
    const slope = quizState.slope;
    const yInt = quizState.yIntercept;
    const x = quizState.pointX;
    const y = quizState.pointY;
    
    let html = '<strong>Correct Equation:</strong><br>';
    html += `y = ${slope.toFixed(3)}x + ${yInt.toFixed(3)}<br>`;
    html += `<strong>Or in point-slope form:</strong><br>`;
    html += `y - ${y.toFixed(2)} = ${slope.toFixed(3)}(x - ${x.toFixed(2)})`;
    
    correctInfo.innerHTML = html;
}

function drawGraphWithTangent() {
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const scale = 60;
    
    // Clear and redraw base graph
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    
    // Draw grid
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    for (let i = -8; i <= 8; i++) {
        const x = centerX + i * scale;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
        
        const y = centerY - i * scale;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
    
    // Draw axes
    ctx.strokeStyle = '#333333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, centerY);
    ctx.lineTo(width, centerY);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centerX, 0);
    ctx.lineTo(centerX, height);
    ctx.stroke();
    
    // Draw function curve
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    const funcObj = quizState.currentFunction;
    const range = funcObj.range;
    const step = (range[1] - range[0]) / 500;
    
    for (let x = range[0]; x <= range[1]; x += step) {
        const y = funcObj.fn(x);
        const canvasX = centerX + x * scale;
        const canvasY = centerY - y * scale;
        
        if (x === range[0]) {
            ctx.moveTo(canvasX, canvasY);
        } else {
            ctx.lineTo(canvasX, canvasY);
        }
    }
    ctx.stroke();
    
    // Draw tangent line
    ctx.strokeStyle = '#48bb78';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    
    const x1 = range[0];
    const y1 = quizState.slope * x1 + quizState.yIntercept;
    const canvasX1 = centerX + x1 * scale;
    const canvasY1 = centerY - y1 * scale;
    
    const x2 = range[1];
    const y2 = quizState.slope * x2 + quizState.yIntercept;
    const canvasX2 = centerX + x2 * scale;
    const canvasY2 = centerY - y2 * scale;
    
    ctx.moveTo(canvasX1, canvasY1);
    ctx.lineTo(canvasX2, canvasY2);
    ctx.stroke();
    ctx.setLineDash([]);
    
    // Draw highlighted point
    const pointCanvasX = centerX + quizState.pointX * scale;
    const pointCanvasY = centerY - quizState.pointY * scale;
    
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(pointCanvasX, pointCanvasY, 6, 0, 2 * Math.PI);
    ctx.fill();
    
    ctx.strokeStyle = '#991b1b';
    ctx.lineWidth = 2;
    ctx.stroke();
}
