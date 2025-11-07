// Yomitoku Demo - Main Application
import YomitokuModels from './models.js';
import { drawBoxes, formatConfidence, checkBrowserSupport } from './utils.js';

class YomitokuDemo {
    constructor() {
        this.modelManager = new YomitokuModels();
        this.currentImage = null;
        this.isProcessing = false;

        this.checkSupport();
        this.initElements();
        this.initEventListeners();
        this.initONNXRuntime();
    }

    checkSupport() {
        const support = checkBrowserSupport();
        console.log('Browser support:', support);

        if (!support.wasm) {
            alert('このブラウザはWebAssemblyをサポートしていません。最新のブラウザをご使用ください。');
        }
    }

    initElements() {
        // Upload elements
        this.uploadArea = document.getElementById('uploadArea');
        this.fileInput = document.getElementById('fileInput');

        // Preview elements
        this.previewSection = document.getElementById('previewSection');
        this.previewCanvas = document.getElementById('previewCanvas');
        this.analyzeBtn = document.getElementById('analyzeBtn');
        this.clearBtn = document.getElementById('clearBtn');

        // Progress elements
        this.progressSection = document.getElementById('progressSection');
        this.progressSteps = [
            document.getElementById('step1'),
            document.getElementById('step2'),
            document.getElementById('step3'),
            document.getElementById('step4')
        ];

        // Results elements
        this.resultsSection = document.getElementById('resultsSection');
        this.resultCanvas = document.getElementById('resultCanvas');
        this.extractedText = document.getElementById('extractedText');
        this.jsonOutput = document.getElementById('jsonOutput');

        // Tab elements
        this.tabButtons = document.querySelectorAll('.tab-btn');

        // Sample buttons
        this.sampleButtons = document.querySelectorAll('.sample-btn');
    }

    initEventListeners() {
        // Upload area events
        this.uploadArea.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));

        // Drag and drop
        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', () => {
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            this.uploadArea.classList.remove('dragover');
            if (e.dataTransfer.files.length > 0) {
                this.handleFile(e.dataTransfer.files[0]);
            }
        });

        // Action buttons
        this.analyzeBtn.addEventListener('click', () => this.analyzeImage());
        this.clearBtn.addEventListener('click', () => this.clearImage());

        // Tab buttons
        this.tabButtons.forEach(btn => {
            btn.addEventListener('click', () => this.switchTab(btn.dataset.tab));
        });

        // Sample buttons
        this.sampleButtons.forEach(btn => {
            btn.addEventListener('click', () => this.loadSampleImage(btn.dataset.sample));
        });

        // Copy buttons
        document.getElementById('copyTextBtn').addEventListener('click', () => {
            this.copyToClipboard(this.extractedText.textContent);
        });

        document.getElementById('copyJsonBtn').addEventListener('click', () => {
            this.copyToClipboard(this.jsonOutput.textContent);
        });
    }

    async initONNXRuntime() {
        try {
            console.log('Initializing ONNX Runtime...');

            // Set ONNX Runtime options
            if (typeof ort !== 'undefined') {
                // Use WebGL backend for better performance
                ort.env.wasm.numThreads = 1;
                ort.env.wasm.simd = true;

                console.log('ONNX Runtime initialized successfully');
                this.updateStepStatus(0, 'completed', '✅', 'モデル準備完了');
            } else {
                throw new Error('ONNX Runtime not loaded');
            }
        } catch (error) {
            console.error('Failed to initialize ONNX Runtime:', error);
            this.updateStepStatus(0, 'error', '❌', 'モデル読み込みエラー');
        }
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('画像ファイルを選択してください。');
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            alert('ファイルサイズは5MB以下にしてください。');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.loadImage(e.target.result);
        };
        reader.readAsDataURL(file);
    }

    loadImage(src) {
        const img = new Image();
        img.onload = () => {
            this.currentImage = img;
            this.displayPreview(img);
            this.previewSection.style.display = 'block';
            this.resultsSection.style.display = 'none';
            this.progressSection.style.display = 'none';
        };
        img.src = src;
    }

    displayPreview(img) {
        const ctx = this.previewCanvas.getContext('2d');

        // Calculate display size (max 800px width)
        const maxWidth = 800;
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
        }

        this.previewCanvas.width = width;
        this.previewCanvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);
    }

    async loadSampleImage(sampleType) {
        // For demo purposes, we'll create a simple sample image
        // In production, you would load actual sample images
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = 600;
        canvas.height = 400;

        // Draw a simple sample based on type
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = '#333333';
        ctx.font = '24px sans-serif';

        if (sampleType === 'receipt') {
            ctx.fillText('レシートサンプル', 50, 50);
            ctx.font = '16px sans-serif';
            ctx.fillText('商品A: ¥1,000', 50, 100);
            ctx.fillText('商品B: ¥2,500', 50, 130);
            ctx.fillText('合計: ¥3,500', 50, 180);
        } else if (sampleType === 'document') {
            ctx.fillText('文書サンプル', 50, 50);
            ctx.font = '14px sans-serif';
            ctx.fillText('これはサンプル文書です。', 50, 100);
            ctx.fillText('日本語の文書解析を', 50, 130);
            ctx.fillText('デモンストレーションします。', 50, 160);
        } else if (sampleType === 'form') {
            ctx.fillText('帳票サンプル', 50, 50);
            ctx.font = '14px sans-serif';
            ctx.fillText('氏名: 山田太郎', 50, 100);
            ctx.fillText('住所: 東京都', 50, 130);
            ctx.fillText('電話: 03-1234-5678', 50, 160);
        }

        canvas.toBlob((blob) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                this.loadImage(e.target.result);
            };
            reader.readAsDataURL(blob);
        });
    }

    async analyzeImage() {
        if (!this.currentImage || this.isProcessing) {
            return;
        }

        this.isProcessing = true;
        this.analyzeBtn.disabled = true;
        this.progressSection.style.display = 'block';
        this.resultsSection.style.display = 'none';

        try {
            // Reset progress
            this.resetProgress();

            // Step 1: Load models
            this.updateStepStatus(0, 'active', '⏳', 'モデル読み込み中...');
            await this.loadModels();
            this.updateStepStatus(0, 'completed', '✅', 'モデル読み込み完了');

            // Step 2: Text detection
            this.updateStepStatus(1, 'active', '⏳', 'テキスト検出中...');
            const detectionResults = await this.modelManager.detectText(this.currentImage);
            this.updateStepStatus(1, 'completed', '✅', 'テキスト検出完了');

            // Step 3: Layout analysis
            this.updateStepStatus(2, 'active', '⏳', 'レイアウト解析中...');
            const layoutResults = await this.modelManager.analyzeLayout(this.currentImage);
            this.updateStepStatus(2, 'completed', '✅', 'レイアウト解析完了');

            // Step 4: Text recognition
            this.updateStepStatus(3, 'active', '⏳', 'テキスト認識中...');
            const recognitionResults = await this.modelManager.recognizeText(this.currentImage, detectionResults);
            this.updateStepStatus(3, 'completed', '✅', 'テキスト認識完了');

            // Display results
            this.displayResults({
                detection: detectionResults,
                layout: layoutResults,
                recognition: recognitionResults
            });

        } catch (error) {
            console.error('Analysis error:', error);
            alert(`解析中にエラーが発生しました: ${error.message}`);
        } finally {
            this.isProcessing = false;
            this.analyzeBtn.disabled = false;
        }
    }

    async loadModels() {
        // Load all models using model manager
        await this.modelManager.loadAllModels((progress, modelType) => {
            const progressBar = document.getElementById('progress1');
            if (progressBar) {
                progressBar.style.width = `${progress}%`;
            }
            console.log(`Loading ${modelType}: ${progress.toFixed(0)}%`);
        });
    }

    displayResults(results) {
        // Display on canvas
        this.drawResults(results);

        // Display text
        let extractedText = '';
        if (results.recognition && Array.isArray(results.recognition)) {
            extractedText = results.recognition.map((r, i) =>
                `[${i + 1}] ${r.text} (${formatConfidence(r.confidence)})`
            ).join('\n');
        }
        this.extractedText.textContent = extractedText || '抽出されたテキストはありません';

        // Display JSON
        this.jsonOutput.textContent = JSON.stringify(results, null, 2);

        this.resultsSection.style.display = 'block';
    }

    drawResults(results) {
        const ctx = this.resultCanvas.getContext('2d');

        // Set canvas size to match preview
        this.resultCanvas.width = this.previewCanvas.width;
        this.resultCanvas.height = this.previewCanvas.height;

        // Draw original image
        ctx.drawImage(this.previewCanvas, 0, 0);

        // Draw detection boxes and text
        if (results.detection && Array.isArray(results.detection)) {
            drawBoxes(ctx, results.detection, '#4A90E2', 2);
        }

        // Draw recognition results with text labels
        if (results.recognition && Array.isArray(results.recognition)) {
            results.recognition.forEach((item, index) => {
                if (item.box) {
                    const labeledBox = {
                        ...item.box,
                        label: `${index + 1}: ${item.text.substring(0, 10)}...`
                    };
                    drawBoxes(ctx, [labeledBox], '#52C41A', 2);
                }
            });
        }
    }

    resetProgress() {
        for (let i = 0; i < 4; i++) {
            this.progressSteps[i].classList.remove('active', 'completed');
            const progressBar = document.getElementById(`progress${i + 1}`);
            if (progressBar) {
                progressBar.style.width = '0%';
            }
        }
    }

    updateStepStatus(stepIndex, status, icon, title) {
        const step = this.progressSteps[stepIndex];

        step.classList.remove('active', 'completed');
        if (status !== 'pending') {
            step.classList.add(status);
        }

        const iconEl = step.querySelector('.step-icon');
        const titleEl = step.querySelector('.step-title');

        iconEl.textContent = icon;
        titleEl.textContent = title;
    }

    async simulateProgress(stepIndex, duration) {
        const progressBar = document.getElementById(`progress${stepIndex + 1}`);
        const steps = 20;
        const stepDuration = duration / steps;

        for (let i = 0; i <= steps; i++) {
            progressBar.style.width = `${(i / steps) * 100}%`;
            await new Promise(resolve => setTimeout(resolve, stepDuration));
        }
    }

    switchTab(tabName) {
        // Update tab buttons
        this.tabButtons.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tabName);
        });

        // Update tab panels
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === tabName);
        });
    }

    clearImage() {
        this.currentImage = null;
        this.previewSection.style.display = 'none';
        this.progressSection.style.display = 'none';
        this.resultsSection.style.display = 'none';
        this.fileInput.value = '';
    }

    copyToClipboard(text) {
        navigator.clipboard.writeText(text).then(() => {
            alert('クリップボードにコピーしました！');
        }).catch(err => {
            console.error('Failed to copy:', err);
        });
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new YomitokuDemo();
});
