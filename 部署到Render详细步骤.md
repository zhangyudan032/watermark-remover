# 部署到 Render 详细步骤

## 第一步：更新代码到 GitHub

1. 在 Git Bash 中执行以下命令：

```bash
git add .
git commit -m "更新服务器配置以适配 Render 部署"
git push
```

等待推送完成（约 1-2 分钟）

---

## 第二步：注册/登录 Render

1. 打开浏览器，访问：https://render.com
2. 点击右上角的 **Sign Up** 或 **Sign In**
3. 选择 **Sign in with GitHub**（用 GitHub 账号登录）
4. 授权 Render 访问你的 GitHub 账号

---

## 第三步：创建 Web Service

1. 登录后，点击右上角的 **New +** 按钮
2. 在下拉菜单中选择 **Web Service**
3. 会跳转到 "Connect a repository" 页面

---

## 第四步：连接 GitHub 仓库

1. 在仓库列表中，找到并点击 **watermark-remover**
2. 如果看不到，点击 **Configure account** 授权更多权限
3. 找到后，点击 **Connect** 按钮

---

## 第五步：配置服务

填写以下信息：

### 基本信息：
- **Name**: `watermark-remover`（或你喜欢的名字）
- **Region**: 选择 `Singapore`（离中国最近）
- **Branch**: `master`

### 构建和启动：
- **Root Directory**: 留空（不填）
- **Environment**: 选择 `Python 3`
- **Build Command**: 
  ```
  pip install -r requirements.txt
  ```
- **Start Command**: 
  ```
  python watermark_remover_server.py
  ```

### 实例类型（免费版）：
- **Instance Type**: 选择 `Free`（免费版）

---

## 第六步：创建服务

1. 检查所有配置是否正确
2. 点击页面底部的 **Create Web Service** 按钮
3. 等待部署开始（会自动开始构建）

---

## 第七步：等待部署完成

1. 部署过程大约需要 5-10 分钟
2. 你会看到构建日志，显示：
   - Installing dependencies...
   - Building...
   - Starting service...
3. 当看到 **"Your service is live"** 或绿色的勾 ✓ 时，表示部署成功

---

## 第八步：获取访问地址

1. 部署成功后，在页面顶部会显示你的服务地址，类似：
   ```
   https://watermark-remover.onrender.com
   ```
2. 点击这个地址，就能访问你的去水印工具了！

---

## 第九步：分享给其他人

把服务地址（如 `https://watermark-remover.onrender.com`）分享给朋友，他们就能使用你的去水印工具了！

---

## 注意事项

⚠️ **重要提示**：

1. **免费版限制**：
   - 免费版在 15 分钟无活动后会休眠
   - 首次访问需要等待约 30 秒唤醒
   - 每月有使用时间限制

2. **更新代码**：
   - 修改本地文件后，执行：
     ```bash
     git add .
     git commit -m "更新说明"
     git push
     ```
   - Render 会自动检测到更新并重新部署

3. **查看日志**：
   - 在 Render 控制台可以查看服务日志
   - 如果出现问题，可以查看日志排查

---

## 常见问题

**Q: 部署失败怎么办？**
A: 查看构建日志，检查错误信息。常见问题：
- 依赖安装失败：检查 requirements.txt
- 端口错误：确保使用环境变量 PORT
- 启动命令错误：检查 Start Command

**Q: 服务无法访问？**
A: 
- 等待 30 秒（免费版需要唤醒时间）
- 检查服务状态是否为 "Live"
- 查看日志是否有错误

**Q: 如何停止服务？**
A: 在 Render 控制台，点击服务 → Settings → Delete Service

---

## 完成！

部署成功后，你就有了一个可以在线访问的去水印工具了！🎉
