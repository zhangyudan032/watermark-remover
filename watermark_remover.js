// 文件管理
class FileManager {
    constructor() {
        this.files = [];
        this.results = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
    }

    setupEventListeners() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const clearBtn = document.getElementById('clearBtn');
        const processBtn = document.getElementById('processBtn');

        // 点击上传区域
        uploadArea.addEventListener('click', () => {
            fileInput.click();
        });

        // 文件选择
        fileInput.addEventListener('change', (e) => {
            this.handleFiles(e.target.files);
        });

        // 拖拽上传
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            this.handleFiles(e.dataTransfer.files);
        });

        // 清空列表
        clearBtn.addEventListener('click', () => {
            this.clearFiles();
        });

        // 开始处理
        processBtn.addEventListener('click', () => {
            this.processFiles();
        });
    }

    handleFiles(fileList) {
        Array.from(fileList).forEach(file => {
            if (this.isValidFile(file)) {
                this.addFile(file);
            } else {
                alert(`不支持的文件格式: ${file.name}`);
            }
        });
    }

    isValidFile(file) {
        const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/bmp', 'image/webp'];
        const validVideoTypes = ['video/mp4', 'video/avi', 'video/quicktime', 'video/x-msvideo', 'video/x-matroska'];
        return validImageTypes.includes(file.type) || validVideoTypes.includes(file.type);
    }

    addFile(file) {
        const fileData = {
            id: Date.now() + Math.random(),
            file: file,
            name: file.name,
            size: this.formatFileSize(file.size),
            type: file.type.startsWith('image/') ? 'image' : 'video',
            status: 'pending',
            preview: null
        };

        // 生成预览
        this.generatePreview(fileData).then(() => {
            this.files.push(fileData);
            this.updateFilesDisplay();
        });
    }

    async generatePreview(fileData) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            
            if (fileData.type === 'image') {
                reader.onload = (e) => {
                    fileData.preview = e.target.result;
                    resolve();
                };
                reader.readAsDataURL(fileData.file);
            } else {
                // 视频预览
                const video = document.createElement('video');
                video.preload = 'metadata';
                video.onloadedmetadata = () => {
                    video.currentTime = 1; // 获取第一秒的帧
                };
                video.onseeked = () => {
                    const canvas = document.createElement('canvas');
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(video, 0, 0);
                    fileData.preview = canvas.toDataURL();
                    resolve();
                };
                video.src = URL.createObjectURL(fileData.file);
            }
        });
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }

    updateFilesDisplay() {
        const filesSection = document.getElementById('filesSection');
        const filesList = document.getElementById('filesList');

        if (this.files.length === 0) {
            filesSection.style.display = 'none';
            return;
        }

        filesSection.style.display = 'block';
        filesList.innerHTML = this.files.map(file => `
            <div class="file-item">
                ${file.preview ? `<img src="${file.preview}" alt="${file.name}" class="file-preview">` : ''}
                <div class="file-info">
                    <div class="file-name">${file.name}</div>
                    <div class="file-size">${file.size}</div>
                    <span class="file-status status-${file.status}">
                        ${this.getStatusText(file.status)}
                    </span>
                </div>
            </div>
        `).join('');
    }

    getStatusText(status) {
        const statusMap = {
            'pending': '等待处理',
            'processing': '处理中',
            'completed': '已完成',
            'error': '处理失败'
        };
        return statusMap[status] || status;
    }

    clearFiles() {
        this.files = [];
        this.results = [];
        this.updateFilesDisplay();
        document.getElementById('resultsSection').style.display = 'none';
        document.getElementById('fileInput').value = '';
    }

    async processFiles() {
        if (this.files.length === 0) {
            alert('请先上传文件');
            return;
        }

        const progressContainer = document.getElementById('progressContainer');
        const progressFill = document.getElementById('progressFill');
        const progressText = document.getElementById('progressText');
        const resultsSection = document.getElementById('resultsSection');
        const resultsList = document.getElementById('resultsList');

        progressContainer.style.display = 'block';
        resultsSection.style.display = 'block';
        resultsList.innerHTML = '';

        for (let i = 0; i < this.files.length; i++) {
            const fileData = this.files[i];
            fileData.status = 'processing';
            this.updateFilesDisplay();

            const progress = ((i + 1) / this.files.length) * 100;
            progressFill.style.width = progress + '%';
            progressText.textContent = `正在处理 ${i + 1}/${this.files.length}: ${fileData.name}`;

            try {
                const result = await this.processFile(fileData);
                fileData.status = 'completed';
                
                this.results.push({
                    ...fileData,
                    result: result
                });

                this.displayResult(fileData, result);
            } catch (error) {
                console.error('处理失败:', error);
                fileData.status = 'error';
                alert(`处理 ${fileData.name} 时出错: ${error.message}`);
            }

            this.updateFilesDisplay();
        }

        progressFill.style.width = '100%';
        progressText.textContent = '处理完成！';
        
        setTimeout(() => {
            progressContainer.style.display = 'none';
        }, 2000);
    }

    async processFile(fileData) {
        const formData = new FormData();
        formData.append('file', fileData.file);
        formData.append('type', fileData.type);

        const response = await fetch('/api/remove-watermark', {
            method: 'POST',
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || '处理失败');
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        
        return {
            url: url,
            filename: `no_watermark_${fileData.name}`
        };
    }

    displayResult(fileData, result) {
        const resultsList = document.getElementById('resultsList');
        
        const resultItem = document.createElement('div');
        resultItem.className = 'result-item';
        
        if (fileData.type === 'image') {
            resultItem.innerHTML = `
                <div class="result-comparison">
                    <div class="comparison-item">
                        <h4>原图</h4>
                        <img src="${fileData.preview}" alt="原图" class="comparison-image">
                    </div>
                    <div class="comparison-item">
                        <h4>处理后</h4>
                        <img src="${result.url}" alt="处理后" class="comparison-image">
                    </div>
                </div>
                <div class="file-info">
                    <div class="file-name">${fileData.name}</div>
                    <div style="text-align: center; margin-top: 15px;">
                        <a href="${result.url}" download="${result.filename}" class="btn btn-success">
                            📥 下载处理后的图片
                        </a>
                    </div>
                </div>
            `;
        } else {
            resultItem.innerHTML = `
                <div class="file-info">
                    <div class="file-name">${fileData.name}</div>
                    <div style="text-align: center; margin-top: 15px;">
                        <video controls style="width: 100%; max-height: 400px; border-radius: 8px; margin-bottom: 15px;">
                            <source src="${result.url}" type="${fileData.file.type || 'video/mp4'}">
                        </video>
                        <a href="${result.url}" download="${result.filename}" class="btn btn-success">
                            📥 下载处理后的视频
                        </a>
                    </div>
                </div>
            `;
        }
        
        resultsList.appendChild(resultItem);
    }
}

// 初始化应用
let fileManager;
document.addEventListener('DOMContentLoaded', () => {
    fileManager = new FileManager();
});
