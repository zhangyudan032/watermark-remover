# 图片/视频去水印工具

一个基于Web的图片和视频去水印工具，支持拖拽上传、批量处理、实时预览和下载。

## 功能特点

- 🖼️ **支持多种格式**
  - 图片：JPG, PNG, GIF, BMP, WEBP
  - 视频：MP4, AVI, MOV, MKV

- 🚀 **智能去水印**
  - 自动检测水印区域
  - 使用图像修复算法去除水印
  - 保持图像质量

- 💻 **现代化界面**
  - 拖拽上传
  - 实时预览
  - 处理进度显示
  - 前后对比展示

- 📥 **便捷下载**
  - 一键下载处理后的文件
  - 自动命名（添加 no_watermark_ 前缀）

## 安装步骤

### 1. 安装Python依赖

```bash
pip install -r requirements.txt
```

### 2. 运行服务器

```bash
python watermark_remover_server.py
```

### 3. 访问应用

在浏览器中打开：`http://localhost:5000`

## 使用方法

1. **上传文件**
   - 点击上传区域选择文件
   - 或直接拖拽文件到上传区域
   - 支持一次上传多个文件

2. **开始处理**
   - 点击"开始处理"按钮
   - 等待处理完成（会显示进度条）

3. **下载结果**
   - 处理完成后，点击"下载"按钮
   - 文件会自动保存到本地

## 技术栈

### 前端
- HTML5
- CSS3（响应式设计）
- JavaScript（ES6+）

### 后端
- Flask（Web框架）
- OpenCV（图像处理）
- PIL/Pillow（图像处理）
- NumPy（数值计算）

## 去水印原理

1. **水印检测**
   - 使用边缘检测算法识别水印区域
   - 重点检测图像四个角落（常见水印位置）

2. **图像修复**
   - 使用Telea算法进行图像修复
   - 基于周围像素信息填充水印区域

3. **质量优化**
   - 双边滤波保持边缘
   - 非局部均值去噪

## 注意事项

⚠️ **重要提示**

- 去水印效果取决于水印的位置、大小和复杂度
- 简单的水印（如角落logo）效果较好
- 复杂的水印或覆盖重要内容的水印可能无法完全去除
- 处理大文件或视频可能需要较长时间
- 请确保有足够的磁盘空间存储临时文件

## 文件结构

```
.
├── watermark_remover.html      # 前端HTML文件
├── watermark_remover.css       # 样式文件
├── watermark_remover.js        # 前端JavaScript逻辑
├── watermark_remover_server.py # Flask后端服务器
├── requirements.txt            # Python依赖
├── README_watermark_remover.md # 说明文档
├── uploads/                    # 上传文件目录（自动创建）
└── outputs/                    # 输出文件目录（自动创建）
```

## 常见问题

**Q: 处理速度慢怎么办？**
A: 视频处理需要逐帧处理，大文件会较慢。可以尝试先处理较小的文件。

**Q: 去水印效果不理想？**
A: 当前算法主要针对简单水印（如角落logo）。复杂水印可能需要手动指定区域或使用更高级的AI算法。

**Q: 支持哪些浏览器？**
A: 支持所有现代浏览器（Chrome, Firefox, Safari, Edge等）。

## 开发说明

### 添加新的去水印算法

可以在 `watermark_remover_server.py` 中的 `remove_watermark_advanced` 函数中添加新的算法。

### 自定义配置

修改 `watermark_remover_server.py` 中的配置：
- `UPLOAD_FOLDER`: 上传文件存储目录
- `OUTPUT_FOLDER`: 输出文件存储目录
- 端口号：修改 `app.run()` 中的 `port` 参数

## 许可证

本项目仅供学习和个人使用。

## 更新日志

### v1.0.0 (2024)
- 初始版本
- 支持图片和视频去水印
- Web界面
- 批量处理功能
