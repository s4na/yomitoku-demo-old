// Utility functions for image processing and tensor operations

/**
 * Preprocess image for ONNX model inference
 * @param {HTMLImageElement} image - Input image
 * @param {number} targetWidth - Target width for resizing
 * @param {number} targetHeight - Target height for resizing
 * @returns {Object} - Processed tensor and metadata
 */
export function preprocessImage(image, targetWidth = 640, targetHeight = 640) {
    // Create canvas for preprocessing
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    // Calculate aspect ratio preserving resize
    const aspectRatio = image.width / image.height;
    let resizeWidth = targetWidth;
    let resizeHeight = targetHeight;

    if (aspectRatio > 1) {
        resizeHeight = Math.round(targetWidth / aspectRatio);
    } else {
        resizeWidth = Math.round(targetHeight * aspectRatio);
    }

    canvas.width = targetWidth;
    canvas.height = targetHeight;

    // Fill with padding color (white)
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetWidth, targetHeight);

    // Draw image centered
    const offsetX = Math.floor((targetWidth - resizeWidth) / 2);
    const offsetY = Math.floor((targetHeight - resizeHeight) / 2);
    ctx.drawImage(image, offsetX, offsetY, resizeWidth, resizeHeight);

    // Get image data
    const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const { data } = imageData;

    // Convert to CHW format (channels, height, width) and normalize
    const channels = 3;
    const imageSize = targetWidth * targetHeight;
    const float32Data = new Float32Array(channels * imageSize);

    // Mean and std for normalization (ImageNet values)
    const mean = [0.485, 0.456, 0.406];
    const std = [0.229, 0.224, 0.225];

    for (let i = 0; i < imageSize; i++) {
        const pixelIndex = i * 4; // RGBA format

        // Red channel
        float32Data[i] = (data[pixelIndex] / 255.0 - mean[0]) / std[0];
        // Green channel
        float32Data[imageSize + i] = (data[pixelIndex + 1] / 255.0 - mean[1]) / std[1];
        // Blue channel
        float32Data[2 * imageSize + i] = (data[pixelIndex + 2] / 255.0 - mean[2]) / std[2];
    }

    return {
        tensor: float32Data,
        shape: [1, channels, targetHeight, targetWidth],
        originalSize: { width: image.width, height: image.height },
        resizeInfo: { width: resizeWidth, height: resizeHeight, offsetX, offsetY }
    };
}

/**
 * Convert image to tensor without normalization
 * @param {HTMLImageElement} image - Input image
 * @param {number} targetWidth - Target width
 * @param {number} targetHeight - Target height
 * @returns {Object} - Tensor and metadata
 */
export function imageToTensor(image, targetWidth = 640, targetHeight = 640) {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    canvas.width = targetWidth;
    canvas.height = targetHeight;
    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

    const imageData = ctx.getImageData(0, 0, targetWidth, targetHeight);
    const { data } = imageData;

    const channels = 3;
    const imageSize = targetWidth * targetHeight;
    const float32Data = new Float32Array(channels * imageSize);

    for (let i = 0; i < imageSize; i++) {
        const pixelIndex = i * 4;
        float32Data[i] = data[pixelIndex] / 255.0; // R
        float32Data[imageSize + i] = data[pixelIndex + 1] / 255.0; // G
        float32Data[2 * imageSize + i] = data[pixelIndex + 2] / 255.0; // B
    }

    return {
        tensor: float32Data,
        shape: [1, channels, targetHeight, targetWidth],
        originalSize: { width: image.width, height: image.height }
    };
}

/**
 * Apply Non-Maximum Suppression to filter overlapping boxes
 * @param {Array} boxes - Array of bounding boxes
 * @param {number} iouThreshold - IOU threshold for NMS
 * @returns {Array} - Filtered boxes
 */
export function nonMaxSuppression(boxes, iouThreshold = 0.5) {
    if (boxes.length === 0) return [];

    // Sort boxes by confidence score (descending)
    boxes.sort((a, b) => b.confidence - a.confidence);

    const selected = [];

    while (boxes.length > 0) {
        const current = boxes.shift();
        selected.push(current);

        boxes = boxes.filter(box => {
            const iou = calculateIOU(current, box);
            return iou < iouThreshold;
        });
    }

    return selected;
}

/**
 * Calculate Intersection over Union (IOU) between two boxes
 * @param {Object} box1 - First box {x, y, w, h}
 * @param {Object} box2 - Second box {x, y, w, h}
 * @returns {number} - IOU value
 */
export function calculateIOU(box1, box2) {
    const x1 = Math.max(box1.x, box2.x);
    const y1 = Math.max(box1.y, box2.y);
    const x2 = Math.min(box1.x + box1.w, box2.x + box2.w);
    const y2 = Math.min(box1.y + box1.h, box2.y + box2.h);

    const intersectionArea = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
    const box1Area = box1.w * box1.h;
    const box2Area = box2.w * box2.h;
    const unionArea = box1Area + box2Area - intersectionArea;

    return intersectionArea / unionArea;
}

/**
 * Scale bounding boxes back to original image coordinates
 * @param {Array} boxes - Boxes in model coordinates
 * @param {Object} resizeInfo - Resize information
 * @param {Object} originalSize - Original image size
 * @returns {Array} - Scaled boxes
 */
export function scaleBoxes(boxes, resizeInfo, originalSize) {
    const scaleX = originalSize.width / resizeInfo.width;
    const scaleY = originalSize.height / resizeInfo.height;

    return boxes.map(box => ({
        ...box,
        x: (box.x - resizeInfo.offsetX) * scaleX,
        y: (box.y - resizeInfo.offsetY) * scaleY,
        w: box.w * scaleX,
        h: box.h * scaleY
    }));
}

/**
 * Draw bounding boxes on canvas
 * @param {CanvasRenderingContext2D} ctx - Canvas context
 * @param {Array} boxes - Bounding boxes to draw
 * @param {string} color - Box color
 * @param {number} lineWidth - Line width
 */
export function drawBoxes(ctx, boxes, color = '#4A90E2', lineWidth = 2) {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;

    boxes.forEach(box => {
        ctx.strokeRect(box.x, box.y, box.w, box.h);

        // Draw label if available
        if (box.label) {
            ctx.fillStyle = color;
            ctx.font = '14px sans-serif';
            const textWidth = ctx.measureText(box.label).width;

            ctx.fillRect(box.x, box.y - 20, textWidth + 8, 20);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(box.label, box.x + 4, box.y - 5);
        }
    });
}

/**
 * Format confidence score as percentage
 * @param {number} confidence - Confidence value (0-1)
 * @returns {string} - Formatted percentage
 */
export function formatConfidence(confidence) {
    return `${(confidence * 100).toFixed(1)}%`;
}

/**
 * Create download link for results
 * @param {Object} results - Analysis results
 * @param {string} filename - Output filename
 */
export function downloadResults(results, filename = 'yomitoku-results.json') {
    const dataStr = JSON.stringify(results, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);

    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
}

/**
 * Debounce function for performance optimization
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} - Debounced function
 */
export function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Load image from URL
 * @param {string} url - Image URL
 * @returns {Promise<HTMLImageElement>} - Loaded image
 */
export function loadImageFromURL(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = url;
    });
}

/**
 * Check if browser supports required features
 * @returns {Object} - Support status
 */
export function checkBrowserSupport() {
    const support = {
        webgl: false,
        webgpu: false,
        wasm: false,
        simd: false
    };

    // Check WebGL
    try {
        const canvas = document.createElement('canvas');
        support.webgl = !!(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
    } catch (e) {
        support.webgl = false;
    }

    // Check WebGPU
    support.webgpu = 'gpu' in navigator;

    // Check WebAssembly
    support.wasm = typeof WebAssembly !== 'undefined';

    // Check SIMD (approximate check)
    support.simd = typeof WebAssembly !== 'undefined' &&
                   typeof WebAssembly.validate === 'function';

    return support;
}

export default {
    preprocessImage,
    imageToTensor,
    nonMaxSuppression,
    calculateIOU,
    scaleBoxes,
    drawBoxes,
    formatConfidence,
    downloadResults,
    debounce,
    loadImageFromURL,
    checkBrowserSupport
};
