#!/bin/bash

# --- 配置信息 ---
SERVER_IP="110.42.255.150"
SERVER_USER="root"
SERVER_PASS="Huawei@123456789"
DEPLOY_DIR="/root/huaweiyun-solution"
PORT=5050

echo "🚀 开始部署华为云 Dify 实践 Demo 至远程服务器 $SERVER_IP..."

# 检查是否安装了 sshpass
if ! command -v sshpass &> /dev/null; then
    echo "❌ 错误: 未安装 sshpass，请先安装 (e.g., brew install sshpass 或 sudo apt install sshpass)"
    echo "或者您可以手动执行 scp 和 ssh 命令。"
    exit 1
fi

# 1. 压缩当前目录文件 (排除 node_modules 和 git)
echo "📦 正在打包项目文件..."
tar --exclude='node_modules' --exclude='.git' -czf deploy.tar.gz .

# 2. 上传文件到服务器
echo "📤 正在上传文件到服务器 $SERVER_IP..."
sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no deploy.tar.gz $SERVER_USER@$SERVER_IP:/tmp/

# 3. 远程执行安装和启动命令
echo "⚙️ 正在远程配置服务器并启动服务..."
sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no $SERVER_USER@$SERVER_IP << EOF
    # 创建目录
    mkdir -p $DEPLOY_DIR
    mv /tmp/deploy.tar.gz $DEPLOY_DIR/
    cd $DEPLOY_DIR
    
    # 解压文件
    tar -xzf deploy.tar.gz
    rm deploy.tar.gz

    # 检查 Node.js 环境 (如果未安装则尝试安装)
    if ! command -v node &> /dev/null; then
        echo "Node.js 未安装，正在通过 NodeSource 安装..."
        curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
        apt-get install -y nodejs
    fi

    # 安装依赖
    echo "安装依赖..."
    npm install --production

    # 停止旧进程 (如果存在)
    PID=\$(lsof -t -i:$PORT)
    if [ ! -z "\$PID" ]; then
        echo "停止运行在端口 $PORT 的旧进程 \$PID..."
        kill -9 \$PID
    fi

    # 启动服务 (使用 nohup 后台运行)
    echo "启动服务..."
    nohup node server.js > server.log 2>&1 &
    
    echo "✅ 远程部署完成！"
EOF

# 清理本地临时文件
rm deploy.tar.gz

echo "------------------------------------------------"
echo "🎉 部署成功！"
echo "🔗 访问地址: http://$SERVER_IP:$PORT"
echo "📝 查看日志: ssh root@$SERVER_IP 'tail -f $DEPLOY_DIR/server.log'"
echo "⚠️ 请确保您的华为云安全组已放通 $PORT 端口。"
echo "------------------------------------------------"
