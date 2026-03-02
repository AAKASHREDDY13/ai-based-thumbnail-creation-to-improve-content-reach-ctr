const canvas = document.getElementById('thumbnailCanvas');
const ctx = canvas.getContext('2d');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const promptInput = document.getElementById('prompt');
const overlayTextInput = document.getElementById('overlayText');
const textColorInput = document.getElementById('textColor');
const textSizeInput = document.getElementById('textSize');

// State
let bgImage = null;
let textContent = '';
let textX = canvas.width / 2;
let textY = canvas.height / 2;
let isDragging = false;

// Initialize Canvas
function initCanvas() {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw placeholder pattern
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    for (let i = 0; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, canvas.height);
        ctx.stroke();
    }
    for (let j = 0; j < canvas.height; j += 40) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(canvas.width, j);
        ctx.stroke();
    }

    ctx.fillStyle = '#64748b';
    ctx.font = '600 48px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('No Image Generated', canvas.width / 2, canvas.height / 2);
}

// Render the entire composite
function render() {
    // 1. Draw Background
    if (bgImage) {
        ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);

        // Add subtle dark gradient overlay for text readability
        const gradient = ctx.createLinearGradient(0, canvas.height, 0, canvas.height / 2);
        gradient.addColorStop(0, 'rgba(0,0,0,0.7)');
        gradient.addColorStop(1, 'transparent');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else {
        initCanvas();
    }

    // 2. Draw Text Map Array (Mocking CTR-friendly styling)
    if (textContent) {
        const size = textSizeInput.value;
        const color = textColorInput.value;

        ctx.font = `900 ${size}px Inter`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // High contrast stroke/shadow for CTR
        ctx.shadowColor = 'rgba(0,0,0,0.8)';
        ctx.shadowBlur = 20;
        ctx.shadowOffsetX = 5;
        ctx.shadowOffsetY = 5;

        ctx.strokeStyle = '#000000';
        ctx.lineWidth = size * 0.15; // Stroke scales with text
        ctx.strokeText(textContent, textX, textY);

        // Reset shadow for fill
        ctx.shadowBlur = 0;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 0;

        ctx.fillStyle = color;
        ctx.fillText(textContent, textX, textY);
    }
}

// Mock AI Generation
async function generateImage() {
    const prompt = promptInput.value;
    if (!prompt) return alert('Please enter a prompt!');

    generateBtn.textContent = 'Generating... ✨';
    generateBtn.disabled = true;

    try {
        // Mock delay to simulate network call
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Use a placeholder image service for demo
        // In a real app, this would call OpenAI DALL-E or Stable Diffusion endpoint
        const mockUrl = `https://picsum.photos/seed/${encodeURIComponent(prompt)}/1280/720`;

        const img = new Image();
        img.crossOrigin = 'anonymous'; // critical for canvas export
        img.onload = () => {
            bgImage = img;
            render();
            generateBtn.textContent = 'Generate Background';
            generateBtn.disabled = false;
        };
        img.src = mockUrl;
    } catch (e) {
        alert('Failed to generate image');
        generateBtn.textContent = 'Generate Background';
        generateBtn.disabled = false;
    }
}

// Event Listeners for UI
generateBtn.addEventListener('click', generateImage);

overlayTextInput.addEventListener('input', (e) => {
    textContent = e.target.value;
    render();
});

textColorInput.addEventListener('input', render);
textSizeInput.addEventListener('input', render);

// Canvas Dragging Logic
function getMousePos(evt) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
        x: (evt.clientX - rect.left) * scaleX,
        y: (evt.clientY - rect.top) * scaleY
    };
}

canvas.addEventListener('mousedown', (e) => {
    if (!textContent) return;
    const pos = getMousePos(e);

    // Simple hit detection logic
    ctx.font = `900 ${textSizeInput.value}px Inter`;
    const metrics = ctx.measureText(textContent);
    const textHeight = parseInt(textSizeInput.value); // Approximation

    if (
        pos.x > textX - metrics.width / 2 &&
        pos.x < textX + metrics.width / 2 &&
        pos.y > textY - textHeight / 2 &&
        pos.y < textY + textHeight / 2
    ) {
        isDragging = true;
    }
});

window.addEventListener('mousemove', (e) => {
    if (isDragging) {
        const pos = getMousePos(e);
        textX = pos.x;
        textY = pos.y;
        render();
    }
});

window.addEventListener('mouseup', () => {
    isDragging = false;
});

// Download Functionality
downloadBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'ai-thumbnail.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
});

// Initial Setup
initCanvas();
