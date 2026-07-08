// sub2api 转换工具 - 服务器端
// Node.js + Express + JSON 文件存储 (无需编译依赖)

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const PORT = process.env.PORT || 6400;
const DB_PATH = path.join(__dirname, 'accounts.json');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// ==================== JSON 文件数据库 ====================

function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) return [];
    const data = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(data);
  } catch (e) {
    return [];
  }
}

function writeDB(accounts) {
  fs.writeFileSync(DB_PATH, JSON.stringify(accounts, null, 2), 'utf-8');
}

function genId() {
  return crypto.randomBytes(4).toString('hex');
}

// 初始化空数据库
if (!fs.existsSync(DB_PATH)) {
  writeDB([]);
}

// ==================== API 路由 ====================

// 获取所有账号
app.get('/api/accounts', (req, res) => {
  const accounts = readDB().sort((a, b) => b.createdAt - a.createdAt);
  res.json(accounts);
});

// 添加账号
app.post('/api/accounts', (req, res) => {
  let { apiKey, baseUrl } = req.body;
  if (!apiKey || !baseUrl) {
    return res.status(400).json({ error: 'apiKey 和 baseUrl 不能为空' });
  }
  if (!baseUrl.endsWith('/v1')) {
    baseUrl = baseUrl.replace(/\/+$/, '') + '/v1';
  }

  const accounts = readDB();
  const now = Math.floor(Date.now() / 1000);
  const id = genId();
  accounts.push({ id, apiKey, baseUrl, createdAt: now, updatedAt: now });
  writeDB(accounts);

  res.json({ id, apiKey, baseUrl, message: '添加成功' });
});

// 批量导入
app.post('/api/accounts/batch', (req, res) => {
  const { lines } = req.body;
  if (!Array.isArray(lines) || lines.length === 0) {
    return res.status(400).json({ error: '请提供账号列表' });
  }

  const accounts = readDB();
  const now = Math.floor(Date.now() / 1000);
  let count = 0;
  let skipped = 0;

  lines.forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) { skipped++; return; }

    let parts = line.split('|');
    if (parts.length < 2) parts = line.split(/\s+/);
    if (parts.length < 2) parts = line.split('\t');
    if (parts.length < 2) parts = line.split(',');

    if (parts.length >= 2) {
      let ak = parts[0].trim();
      let bu = parts[1].trim();
      if (!ak || !bu) { skipped++; return; }
      if (!bu.endsWith('/v1')) bu = bu.replace(/\/+$/, '') + '/v1';

      accounts.push({ id: genId(), apiKey: ak, baseUrl: bu, createdAt: now, updatedAt: now });
      count++;
    } else {
      skipped++;
    }
  });

  writeDB(accounts);
  res.json({ added: count, skipped, message: `成功导入 ${count} 个账号` });
});

// 更新账号
app.put('/api/accounts/:id', (req, res) => {
  let { apiKey, baseUrl } = req.body;
  if (!apiKey || !baseUrl) {
    return res.status(400).json({ error: 'apiKey 和 baseUrl 不能为空' });
  }
  if (!baseUrl.endsWith('/v1')) {
    baseUrl = baseUrl.replace(/\/+$/, '') + '/v1';
  }

  const accounts = readDB();
  const now = Math.floor(Date.now() / 1000);
  const acc = accounts.find(a => a.id === req.params.id);
  if (!acc) return res.status(404).json({ error: '账号不存在' });

  acc.apiKey = apiKey;
  acc.baseUrl = baseUrl;
  acc.updatedAt = now;
  writeDB(accounts);
  res.json({ message: '更新成功' });
});

// 删除账号
app.delete('/api/accounts/:id', (req, res) => {
  const accounts = readDB().filter(a => a.id !== req.params.id);
  writeDB(accounts);
  res.json({ message: '删除成功' });
});

// 清空全部
app.delete('/api/accounts', (req, res) => {
  const count = readDB().length;
  writeDB([]);
  res.json({ message: `已清空 ${count} 个账号` });
});

// 导出 sub2api 格式
app.get('/api/export', (req, res) => {
  const accounts = readDB().sort((a, b) => a.createdAt - b.createdAt);
  const result = accounts.map(acc => ({
    platform: 'openai',
    credentials: {
      apiKey: acc.apiKey,
      baseURL: acc.baseUrl
    }
  }));
  res.json(result);
});

// 下载导出文件
app.get('/api/export-download', (req, res) => {
  const accounts = readDB().sort((a, b) => a.createdAt - b.createdAt);
  const result = accounts.map(acc => ({
    platform: 'openai',
    credentials: {
      apiKey: acc.apiKey,
      baseURL: acc.baseUrl
    }
  }));
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Content-Disposition', 'attachment; filename=sub2api_export.json');
  res.json(result);
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', port: PORT });
});

// ==================== 启动 ====================
app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  sub2api 转换工具已启动`);
  console.log(`  地址: http://localhost:${PORT}`);
  console.log(`  数据: ${DB_PATH}\n`);
});
