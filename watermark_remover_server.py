#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
图片/视频去水印服务器
使用Flask提供Web服务，OpenCV和PIL处理图像，moviepy处理视频
"""

from flask import Flask, request, send_file, jsonify
from flask_cors import CORS
import cv2
import numpy as np
from PIL import Image
import io
import os
import tempfile
from werkzeug.utils import secure_filename
import logging

app = Flask(__name__)
CORS(app)  # 允许跨域请求

# 配置
UPLOAD_FOLDER = 'uploads'
OUTPUT_FOLDER = 'outputs'
ALLOWED_IMAGE_EXTENSIONS = {'png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp'}
ALLOWED_VIDEO_EXTENSIONS = {'mp4', 'avi', 'mov', 'mkv'}

# 创建必要的文件夹
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def allowed_file(filename, file_type='image'):
    """检查文件扩展名是否允许"""
    if '.' not in filename:
        return False
    ext = filename.rsplit('.', 1)[1].lower()
    if file_type == 'image':
        return ext in ALLOWED_IMAGE_EXTENSIONS
    elif file_type == 'video':
        return ext in ALLOWED_VIDEO_EXTENSIONS
    return False


def detect_watermark_region(image):
    """
    检测水印区域
    使用边缘检测和颜色分析来识别可能的水印区域
    """
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    
    # 边缘检测
    edges = cv2.Canny(gray, 50, 150)
    
    # 查找轮廓
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    
    # 通常水印在图像的角落或边缘
    h, w = image.shape[:2]
    watermark_regions = []
    
    # 检查四个角落区域
    corner_regions = [
        (0, 0, w//4, h//4),  # 左上
        (3*w//4, 0, w, h//4),  # 右上
        (0, 3*h//4, w//4, h),  # 左下
        (3*w//4, 3*h//4, w, h)  # 右下
    ]
    
    for x, y, x2, y2 in corner_regions:
        region = image[y:y2, x:x2]
        if region.size > 0:
            # 检查区域是否有明显的文字或logo特征
            gray_region = cv2.cvtColor(region, cv2.COLOR_BGR2GRAY)
            std_dev = np.std(gray_region)
            if std_dev > 20:  # 有足够的对比度
                watermark_regions.append((x, y, x2-x, y2-y))
    
    return watermark_regions


def remove_watermark_inpaint(image, watermark_regions):
    """
    使用图像修复技术去除水印
    """
    mask = np.zeros(image.shape[:2], dtype=np.uint8)
    
    # 为每个水印区域创建遮罩
    for x, y, w, h in watermark_regions:
        # 创建矩形遮罩
        cv2.rectangle(mask, (x, y), (x+w, y+h), 255, -1)
    
    # 如果检测到水印区域，使用修复算法
    if np.any(mask):
        # 使用Telea算法进行图像修复
        result = cv2.inpaint(image, mask, 3, cv2.INPAINT_TELEA)
    else:
        # 如果没有检测到特定区域，尝试整体处理
        # 使用边缘保持滤波
        result = cv2.edgePreservingFilter(image, flags=2, sigma_s=50, sigma_r=0.4)
    
    return result


def remove_watermark_advanced(image):
    """
    高级去水印方法
    结合多种技术：修复、滤波、克隆
    """
    # 转换为RGB（OpenCV使用BGR）
    if len(image.shape) == 3:
        image_rgb = cv2.cvtColor(image, cv2.COLOR_BGR2RGB)
    else:
        image_rgb = image
    
    # 检测水印区域
    watermark_regions = detect_watermark_region(image)
    
    if watermark_regions:
        # 使用修复方法
        result = remove_watermark_inpaint(image, watermark_regions)
    else:
        # 使用整体处理方法
        # 1. 双边滤波（保持边缘）
        result = cv2.bilateralFilter(image, 9, 75, 75)
        
        # 2. 非局部均值去噪
        result = cv2.fastNlMeansDenoisingColored(result, None, 10, 10, 7, 21)
    
    return result


def process_image(file_path):
    """
    处理图片去水印
    """
    try:
        # 读取图片
        image = cv2.imread(file_path)
        if image is None:
            raise ValueError("无法读取图片文件")
        
        # 去水印处理
        result = remove_watermark_advanced(image)
        
        # 保存到临时文件
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.png')
        cv2.imwrite(temp_file.name, result)
        
        return temp_file.name
    except Exception as e:
        logger.error(f"处理图片时出错: {str(e)}")
        raise


def process_video(file_path):
    """
    处理视频去水印
    逐帧处理视频
    """
    try:
        # 打开视频
        cap = cv2.VideoCapture(file_path)
        if not cap.isOpened():
            raise ValueError("无法打开视频文件")
        
        # 获取视频属性
        fps = int(cap.get(cv2.CAP_PROP_FPS))
        width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
        height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        
        # 创建输出视频
        temp_file = tempfile.NamedTemporaryFile(delete=False, suffix='.mp4')
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(temp_file.name, fourcc, fps, (width, height))
        
        frame_count = 0
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            # 处理每一帧
            processed_frame = remove_watermark_advanced(frame)
            out.write(processed_frame)
            
            frame_count += 1
            if frame_count % 30 == 0:
                logger.info(f"已处理 {frame_count}/{total_frames} 帧")
        
        cap.release()
        out.release()
        
        return temp_file.name
    except Exception as e:
        logger.error(f"处理视频时出错: {str(e)}")
        raise


@app.route('/')
def index():
    """返回主页"""
    return send_file('watermark_remover.html')


@app.route('/watermark_remover.css')
def css():
    """返回CSS文件"""
    return send_file('watermark_remover.css')


@app.route('/watermark_remover.js')
def js():
    """返回JS文件"""
    return send_file('watermark_remover.js')


@app.route('/api/remove-watermark', methods=['POST'])
def remove_watermark():
    """处理去水印请求"""
    try:
        if 'file' not in request.files:
            return jsonify({'error': '没有上传文件'}), 400
        
        file = request.files['file']
        file_type = request.form.get('type', 'image')
        
        if file.filename == '':
            return jsonify({'error': '文件名为空'}), 400
        
        # 检查文件类型
        if file_type == 'image' and not allowed_file(file.filename, 'image'):
            return jsonify({'error': '不支持的图片格式'}), 400
        elif file_type == 'video' and not allowed_file(file.filename, 'video'):
            return jsonify({'error': '不支持的视频格式'}), 400
        
        # 保存上传的文件
        filename = secure_filename(file.filename)
        upload_path = os.path.join(UPLOAD_FOLDER, filename)
        file.save(upload_path)
        
        logger.info(f"开始处理文件: {filename}, 类型: {file_type}")
        
        # 处理文件
        if file_type == 'image':
            output_path = process_image(upload_path)
            mimetype = 'image/png'
        else:
            output_path = process_video(upload_path)
            mimetype = 'video/mp4'
        
        logger.info(f"处理完成: {output_path}")
        
        # 返回处理后的文件
        return send_file(
            output_path,
            mimetype=mimetype,
            as_attachment=True,
            download_name=f"no_watermark_{filename}"
        )
    
    except Exception as e:
        logger.error(f"处理请求时出错: {str(e)}")
        return jsonify({'error': str(e), 'message': '处理失败，请检查文件格式和内容'}), 500


@app.route('/api/health', methods=['GET'])
def health():
    """健康检查"""
    return jsonify({'status': 'ok', 'message': '服务运行正常'})


if __name__ == '__main__':
    import os
    
    print("=" * 50)
    print("图片/视频去水印工具")
    print("=" * 50)
    
    # 从环境变量获取端口，如果没有则使用默认端口 5000
    port = int(os.environ.get('PORT', 5000))
    
    print(f"服务器启动在端口: {port}")
    print("=" * 50)
    
    # Render 生产环境使用 debug=False
    app.run(debug=False, host='0.0.0.0', port=port)
