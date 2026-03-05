# 使用轻量级的 Node.js 基础镜像
FROM node:20-alpine

# 设置工作目录
WORKDIR /app

# 复制依赖文件并安装
COPY package*.json ./
RUN npm install --production

# 复制源代码
COPY . .

# 暴露 5050 端口
EXPOSE 5050

# 启动应用
CMD ["node", "server.js"]
