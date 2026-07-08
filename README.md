# 反代账号 -> sub2api 转换工具

将 ChatGPT 反代 API Key 转换为 sub2api 导入格式。

## 功能

- 手动添加 / 批量导入账号
- 账号列表管理（增删改查）
- 导出 sub2api 格式 JSON / TXT
- 数据持久化（SQLite）
- 自动切换本地/服务器模式

## 快速开始

1. 安装 Node.js: https://nodejs.org/ (LTS 版本)
2. 双击 `start.bat` 启动
3. 访问 http://localhost:6400

## 项目结构

```
app.js          # 后端服务 (Express + SQLite)
index.html      # 前端页面
package.json    # 项目配置
start.bat       # Windows 一键启动
accounts.db     # 数据库 (运行时自动生成)
```

## 端口

默认 6400，修改 app.js 中的 PORT 变量。
