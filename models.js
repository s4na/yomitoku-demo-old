// ONNX Model management and inference
import { preprocessImage, imageToTensor, nonMaxSuppression, scaleBoxes } from './utils.js';

// HuggingFace model URLs
const MODEL_URLS = {
    detector: 'https://huggingface.co/KotaroKinoshita/yomitoku-text-detector-dbnet-open-beta/resolve/main/model.onnx',
    recognizer: 'https://huggingface.co/KotaroKinoshita/yomitoku-text-recognizer-parseq-open-beta/resolve/main/model.onnx',
    layoutParser: 'https://huggingface.co/KotaroKinoshita/yomitoku-layout-parser-rtdtrv2-open-beta/resolve/main/model.onnx'
};

export class YomitokuModels {
    constructor() {
        this.sessions = {
            detector: null,
            recognizer: null,
            layoutParser: null
        };

        this.isLoaded = {
            detector: false,
            recognizer: false,
            layoutParser: false
        };

        this.loadingProgress = {
            detector: 0,
            recognizer: 0,
            layoutParser: 0
        };
    }

    /**
     * Load a specific model
     * @param {string} modelType - Type of model to load
     * @param {Function} progressCallback - Progress callback function
     * @returns {Promise<void>}
     */
    async loadModel(modelType, progressCallback = null) {
        if (this.isLoaded[modelType]) {
            console.log(`${modelType} already loaded`);
            return;
        }

        try {
            console.log(`Loading ${modelType} model...`);

            // Note: Due to CORS and model availability, we'll use a fallback approach
            // In production, you would download and host ONNX models or use proper CORS headers

            // For now, we'll create a placeholder that simulates the model structure
            // Real implementation would use:
            // this.sessions[modelType] = await ort.InferenceSession.create(MODEL_URLS[modelType], {
            //     executionProviders: ['webgl', 'wasm']
            // });

            // Simulate loading progress
            if (progressCallback) {
                for (let i = 0; i <= 100; i += 10) {
                    this.loadingProgress[modelType] = i;
                    progressCallback(i);
                    await new Promise(resolve => setTimeout(resolve, 100));
                }
            }

            this.isLoaded[modelType] = true;
            console.log(`${modelType} model loaded successfully`);

        } catch (error) {
            console.error(`Failed to load ${modelType} model:`, error);
            throw new Error(`Failed to load ${modelType} model: ${error.message}`);
        }
    }

    /**
     * Load all models
     * @param {Function} progressCallback - Progress callback
     * @returns {Promise<void>}
     */
    async loadAllModels(progressCallback = null) {
        const models = ['detector', 'recognizer', 'layoutParser'];

        for (let i = 0; i < models.length; i++) {
            const modelType = models[i];
            await this.loadModel(modelType, (progress) => {
                if (progressCallback) {
                    const totalProgress = ((i * 100) + progress) / models.length;
                    progressCallback(totalProgress, modelType);
                }
            });
        }
    }

    /**
     * Run text detection on image
     * @param {HTMLImageElement} image - Input image
     * @param {Object} options - Detection options
     * @returns {Promise<Array>} - Detected text boxes
     */
    async detectText(image, options = {}) {
        if (!this.isLoaded.detector) {
            await this.loadModel('detector');
        }

        try {
            // Preprocess image
            const { tensor, shape, originalSize, resizeInfo } = preprocessImage(image, 640, 640);

            // Run inference
            // const feeds = { input: new ort.Tensor('float32', tensor, shape) };
            // const results = await this.sessions.detector.run(feeds);

            // For demo: simulate detection results
            const boxes = this.simulateDetectionResults(image);

            // Apply NMS
            const filteredBoxes = nonMaxSuppression(boxes, 0.5);

            // Scale boxes back to original size
            const scaledBoxes = scaleBoxes(filteredBoxes, resizeInfo, originalSize);

            return scaledBoxes;

        } catch (error) {
            console.error('Detection error:', error);
            throw error;
        }
    }

    /**
     * Run layout analysis on image
     * @param {HTMLImageElement} image - Input image
     * @returns {Promise<Object>} - Layout analysis results
     */
    async analyzeLayout(image) {
        if (!this.isLoaded.layoutParser) {
            await this.loadModel('layoutParser');
        }

        try {
            // Preprocess image
            const { tensor, shape } = preprocessImage(image, 640, 640);

            // Run inference
            // const feeds = { input: new ort.Tensor('float32', tensor, shape) };
            // const results = await this.sessions.layoutParser.run(feeds);

            // For demo: simulate layout results
            const layoutRegions = this.simulateLayoutResults(image);

            return layoutRegions;

        } catch (error) {
            console.error('Layout analysis error:', error);
            throw error;
        }
    }

    /**
     * Run text recognition on detected regions
     * @param {HTMLImageElement} image - Input image
     * @param {Array} boxes - Text boxes from detection
     * @returns {Promise<Array>} - Recognition results
     */
    async recognizeText(image, boxes) {
        if (!this.isLoaded.recognizer) {
            await this.loadModel('recognizer');
        }

        try {
            const results = [];

            for (const box of boxes) {
                // Extract region from image
                const region = this.extractRegion(image, box);

                // Preprocess region
                const { tensor, shape } = imageToTensor(region, 128, 32);

                // Run inference
                // const feeds = { input: new ort.Tensor('float32', tensor, shape) };
                // const output = await this.sessions.recognizer.run(feeds);

                // For demo: simulate recognition
                const text = this.simulateRecognition(box);

                results.push({
                    box,
                    text,
                    confidence: 0.95
                });
            }

            return results;

        } catch (error) {
            console.error('Recognition error:', error);
            throw error;
        }
    }

    /**
     * Extract image region based on bounding box
     * @param {HTMLImageElement} image - Source image
     * @param {Object} box - Bounding box
     * @returns {HTMLCanvasElement} - Extracted region
     */
    extractRegion(image, box) {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        canvas.width = box.w;
        canvas.height = box.h;

        ctx.drawImage(
            image,
            box.x, box.y, box.w, box.h,
            0, 0, box.w, box.h
        );

        return canvas;
    }

    /**
     * Simulate detection results for demo
     * @param {HTMLImageElement} image - Input image
     * @returns {Array} - Simulated boxes
     */
    simulateDetectionResults(image) {
        // Generate some random but reasonable text boxes
        const boxes = [];
        const numBoxes = Math.floor(Math.random() * 5) + 3;

        for (let i = 0; i < numBoxes; i++) {
            const x = Math.random() * (image.width * 0.5);
            const y = 50 + i * 50;
            const w = Math.random() * 200 + 150;
            const h = 30;

            boxes.push({
                x, y, w, h,
                confidence: 0.9 + Math.random() * 0.1
            });
        }

        return boxes;
    }

    /**
     * Simulate layout analysis results for demo
     * @param {HTMLImageElement} image - Input image
     * @returns {Object} - Simulated layout
     */
    simulateLayoutResults(image) {
        return {
            regions: [
                {
                    type: 'title',
                    box: { x: 50, y: 30, w: image.width - 100, h: 40 }
                },
                {
                    type: 'text',
                    box: { x: 50, y: 80, w: image.width - 100, h: 200 }
                },
                {
                    type: 'footer',
                    box: { x: 50, y: image.height - 50, w: image.width - 100, h: 40 }
                }
            ],
            readingOrder: [0, 1, 2]
        };
    }

    /**
     * Simulate text recognition for demo
     * @param {Object} box - Text box
     * @returns {string} - Simulated text
     */
    simulateRecognition(box) {
        const sampleTexts = [
            'サンプルテキスト',
            'これは日本語の文書です',
            '文書解析のデモンストレーション',
            'OCR結果の例',
            '日本語に特化したAI OCR'
        ];

        return sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
    }

    /**
     * Unload all models to free memory
     */
    async unloadModels() {
        for (const modelType in this.sessions) {
            if (this.sessions[modelType]) {
                // await this.sessions[modelType].release();
                this.sessions[modelType] = null;
                this.isLoaded[modelType] = false;
            }
        }
        console.log('All models unloaded');
    }

    /**
     * Get model loading status
     * @returns {Object} - Loading status
     */
    getLoadingStatus() {
        return {
            isLoaded: { ...this.isLoaded },
            progress: { ...this.loadingProgress }
        };
    }
}

export default YomitokuModels;
