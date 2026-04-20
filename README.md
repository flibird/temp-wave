# Temp Wave 服务说明

## 基本信息
- **端口**: 3002
- **目录**: /root/temp-wave
- **功能**: 大批量温度曲线采集与对比分析

## 技术架构
- **后端**: Node.js + Express + Socket.io
- **数据存储**: JSON 文件 + history目录
- **客户端**: Python

## 启动命令
```bash
cd /root/temp-wave
node index.js
```

## 访问地址
```
http://47.114.115.78:3002
```

## 登录账号
- 用户名: admin
- 密码: temp2024

## 客户端使用

### 安装依赖
```bash
pip install requests
```

### 运行客户端
```bash
python sender.py
```

### 发送数据说明
- 每次发送5000个温度数据点
- 数据模拟正弦波 + 随机波动
- 发送间隔: 10秒

## 核心功能

### 1. 实时曲线显示
- 显示最新上传的5000点温度曲线
- 页面自动更新，无需刷新

### 2. 历史数据管理
- 每次上传自动保存到 history 目录
- 支持按时间查看历史记录

### 3. 多曲线对比
- 最多同时选择10条历史曲线进行对比
- 不同曲线用不同颜色区分
- 支持分析温度变化趋势

## 文件结构
```
temp-wave/
├── index.js              # 服务端主程序
├── sender.py             # Python客户端程序
├── public/
│   ├── index.html        # 实时曲线页面
│   ├── history.html      # 历史对比页面
│   └── login.html        # 登录页面
├── data.json             # 最新数据存储
├── history/              # 历史数据目录
│   └── *.json            # 历史记录文件
└── package.json          # 依赖配置
```

## 数据流向
```
客户端生成5000点 → HTTP上传 → 服务端保存 → 推送前端 → 实时显示/历史存储
```

## API 接口
| 接口 | 方法 | 说明 |
|------|------|------|
| /api/login | POST | 登录 |
| /api/upload-wave | POST | 上传5000点曲线数据 |
| /api/wave | GET | 获取当前曲线数据 |
| /api/history | GET | 获取历史记录列表 |
| /api/history/:id | GET | 获取指定历史记录 |

## 前端页面说明

### 实时页面 (index.html)
- 显示最新上传的5000点曲线
- 曲线自动刷新显示最新数据

### 历史页面 (history.html)
1. 点击 "Refresh List" 刷新历史记录列表
2. 点击记录行选中/取消选中（最多10条）
3. 点击 "Compare Selected" 对比选中的曲线
4. 可分析多条曲线的差异和变化趋势