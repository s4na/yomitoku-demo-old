# Yomitoku Demo 🔍

ブラウザで動く日本語文書解析エンジン - Yomitokuのデモサイト

**Browser-based Japanese Document Analysis Engine - Yomitoku Demo Site**

[🌐 Live Demo](https://s4na.github.io/yomitoku-demo/) | [📚 Yomitoku Project](https://github.com/kotaro-kinoshita/yomitoku)

---

## 📋 概要 / Overview

このプロジェクトは、[Yomitoku](https://github.com/kotaro-kinoshita/yomitoku) の軽量モデルを使用して、完全にブラウザ上で動作する日本語OCRデモサイトです。サーバーサイドの処理は不要で、すべての処理がクライアント側で実行されます。

This project is a browser-based Japanese OCR demo site using [Yomitoku](https://github.com/kotaro-kinoshita/yomitoku)'s lightweight models. No server-side processing is required - all processing runs entirely on the client side.

### ✨ 主な機能 / Key Features

- 🖼️ **画像アップロード** - ドラッグ&ドロップまたはファイル選択で画像を読み込み
- 🔍 **テキスト検出** - 画像内のテキスト領域を自動検出
- 📐 **レイアウト解析** - 文書の構造を解析
- 📝 **テキスト認識** - 日本語・英語のテキストを高精度で認識
- 🎨 **結果の可視化** - 検出結果をビジュアルで表示
- 💾 **結果のエクスポート** - テキスト・JSON形式で結果を出力

### 🛠️ 技術スタック / Tech Stack

- **ONNX Runtime Web** - ブラウザでのモデル推論
- **Vanilla JavaScript (ES6 Modules)** - フレームワーク不要のシンプルな実装
- **HTML5 Canvas** - 画像処理と結果の可視化
- **CSS3** - モダンでレスポンシブなUI

---

## 🚀 使い方 / Usage

### オンラインデモ / Online Demo

GitHub Pagesでホストされているデモサイトにアクセス:

👉 **[https://s4na.github.io/yomitoku-demo/](https://s4na.github.io/yomitoku-demo/)**

### ローカルでの実行 / Local Development

1. **リポジトリをクローン / Clone the repository**

```bash
git clone https://github.com/s4na/yomitoku-demo.git
cd yomitoku-demo
```

2. **ローカルサーバーを起動 / Start a local server**

ES6 モジュールを使用しているため、ローカルサーバーが必要です:

```bash
# Python 3を使用する場合
python -m http.server 8000

# Node.jsのhttp-serverを使用する場合
npx http-server -p 8000
```

3. **ブラウザでアクセス / Open in browser**

```
http://localhost:8000
```

---

## 📖 使用方法 / How to Use

### 1. 画像をアップロード / Upload an Image

- **ドラッグ&ドロップ**: 画像ファイルをアップロードエリアにドラッグ
- **ファイル選択**: アップロードエリアをクリックしてファイルを選択
- **サンプル画像**: レシート、文書、帳票のサンプルボタンをクリック

### 2. 解析を実行 / Run Analysis

「解析開始」ボタンをクリックすると、以下の処理が順次実行されます:

1. モデルの読み込み
2. テキスト検出
3. レイアウト解析
4. テキスト認識

### 3. 結果を確認 / View Results

解析結果は3つのタブで確認できます:

- **可視化**: 検出されたテキスト領域を画像上に表示
- **抽出テキスト**: 認識されたテキストを一覧表示
- **JSON**: 構造化されたデータとして表示

---

## 🏗️ プロジェクト構造 / Project Structure

```
yomitoku-demo/
├── index.html          # メインHTMLファイル
├── styles.css          # スタイルシート
├── app.js              # メインアプリケーションロジック
├── models.js           # ONNXモデル管理と推論
├── utils.js            # 画像処理とユーティリティ関数
└── README.md           # このファイル
```

### ファイル説明 / File Descriptions

- **`index.html`**: UIの構造定義、ONNX Runtimeの読み込み
- **`styles.css`**: モダンでレスポンシブなUIデザイン
- **`app.js`**: アプリケーションの制御フロー、イベント処理
- **`models.js`**: ONNXモデルのロード、推論実行、結果の後処理
- **`utils.js`**: 画像の前処理、テンソル変換、NMS、可視化

---

## 🔧 カスタマイズ / Customization

### モデルの変更 / Change Models

`models.js`の`MODEL_URLS`を編集して、使用するモデルを変更できます:

```javascript
const MODEL_URLS = {
    detector: 'YOUR_MODEL_URL',
    recognizer: 'YOUR_MODEL_URL',
    layoutParser: 'YOUR_MODEL_URL'
};
```

### UIのカスタマイズ / Customize UI

`styles.css`のCSS変数を編集してカラースキームを変更:

```css
:root {
    --primary-color: #4A90E2;
    --secondary-color: #7B68EE;
    /* ... */
}
```

---

## ⚠️ 注意事項 / Notes

### ブラウザ対応 / Browser Compatibility

このデモは以下のブラウザでの動作を推奨します:

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

**必須機能**:
- WebAssembly
- ES6 Modules
- HTML5 Canvas

### パフォーマンス / Performance

- 初回実行時はモデルのダウンロードに時間がかかる場合があります
- 画像サイズは5MB以下を推奨します
- GPU加速が利用可能な場合、WebGLバックエンドが使用されます

### ライセンスについて / License

このデモサイトは学習・研究目的で作成されています。

Yomitokuのモデルは**CC BY-NC-SA 4.0**ライセンスで提供されており、個人利用や研究目的では無料で使用できますが、商用利用には別途ライセンスが必要です。

詳細は[Yomitoku公式リポジトリ](https://github.com/kotaro-kinoshita/yomitoku)をご確認ください。

---

## 🙏 謝辞 / Acknowledgments

このプロジェクトは以下のプロジェクトを使用しています:

- [**Yomitoku**](https://github.com/kotaro-kinoshita/yomitoku) by Kotaro Kinoshita - 日本語特化の文書解析エンジン
- [**ONNX Runtime**](https://onnxruntime.ai/) - クロスプラットフォーム推論エンジン
- [**HuggingFace**](https://huggingface.co/) - モデルホスティング

---

## 📞 お問い合わせ / Contact

質問や提案がある場合は、GitHubのIssueを作成してください。

If you have any questions or suggestions, please create a GitHub Issue.

---

## 📄 ライセンス / License

このデモサイトのコードはMITライセンスで提供されます。

ただし、使用しているYomitokuモデルは**CC BY-NC-SA 4.0**ライセンスに従います。

---

**Made with ❤️ for the Japanese OCR community**
