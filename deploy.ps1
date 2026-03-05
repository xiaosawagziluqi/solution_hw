# --- 配置信息 ---
$SERVER_IP = "110.42.255.150"
$SERVER_USER = "root"
$SERVER_PASS = "Huawei@123456789"
$DEPLOY_DIR = "/root/huaweiyun-solution"
$PORT = 5050

Write-Host "--- Starting deployment to $SERVER_IP ---" -ForegroundColor Cyan

# 1. 压缩当前目录文件 (排除 node_modules 和 git)
Write-Host "Packing project files (deploy.tar.gz)..."
tar --exclude='node_modules' --exclude='.git' -czf deploy.tar.gz .

# 2. 上传文件到服务器
Write-Host "Uploading to $SERVER_IP (Requires password)..."
scp -o StrictHostKeyChecking=no deploy.tar.gz "$($SERVER_USER)@$($SERVER_IP):/tmp/"

# 3. 远程执行安装和启动命令
Write-Host "Configuring remote server and starting service..."
ssh -o StrictHostKeyChecking=no "$($SERVER_USER)@$($SERVER_IP)" "
    mkdir -p $DEPLOY_DIR
    mv /tmp/deploy.tar.gz $DEPLOY_DIR/
    cd $DEPLOY_DIR
    tar -xzf deploy.tar.gz
    rm deploy.tar.gz

    if ! command -v node &> /dev/null; then
        echo 'Installing Node.js...'
        curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
        apt-get install -y nodejs
    fi

    echo 'Installing dependencies...'
    npm install --production

    # Use pkill to stop existing server.js processes safely
    echo 'Stopping any existing server processes...'
    pkill -f 'node server.js' || true

    echo 'Starting service...'
    nohup node server.js > server.log 2>&1 &
    echo 'Remote setup complete.'
"

# 清理本地临时文件
if (Test-Path "deploy.tar.gz") {
    Remove-Item "deploy.tar.gz"
}

Write-Host "------------------------------------------------" -ForegroundColor Green
Write-Host "Deployment Successful!" -ForegroundColor Green
Write-Host "URL: http://${SERVER_IP}:${PORT}" -ForegroundColor Green
Write-Host "View Logs: ssh root@$SERVER_IP 'tail -f $DEPLOY_DIR/server.log'" -ForegroundColor Yellow
Write-Host "Note: Please ensure port $PORT is open in Security Group." -ForegroundColor Red
Write-Host "------------------------------------------------" -ForegroundColor Green
