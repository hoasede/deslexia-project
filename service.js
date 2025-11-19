const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

// --- 中间件 ---
app.use(cors()); // 允许所有跨域请求，方便开发
app.use(express.json()); // 让服务器能解析JSON格式的请求体

// --- 模拟数据库 ---
// 在真实项目中，这里会连接到一个真正的数据库（如MongoDB或MySQL）
let users = [];
let posts = [
    { author: '星光妈妈', content: '大家好，我儿子最近确诊了阅读障碍。想问问大家有没有推荐的适合中文孩子的训练方法或APP？', createdAt: new Date() },
    { author: '飞翔的蜗牛', content: '作为一个成年的阅读障碍者，我想告诉所有家长，请一定多给孩子鼓励。我们只是需要不同的学习方式。', createdAt: new Date() }
];

// --- API 路由 ---

// 1. 用户注册
app.post('/api/register', (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ message: '所有字段都是必填的！' });
    }
    const userExists = users.find(u => u.username === username || u.email === email);
    if (userExists) {
        return res.status(400).json({ message: '用户名或邮箱已被注册！' });
    }
    const newUser = { username, email, password }; // 真实项目中密码需要加密
    users.push(newUser);
    console.log('新用户注册:', newUser);
    res.status(201).json({ message: '注册成功！' });
});

// 2. 用户登录
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
        // 在真实项目中，会生成一个JWT (JSON Web Token)
        const fakeToken = `token_for_${username}`;
        res.json({ message: '登录成功！', token: fakeToken });
    } else {
        res.status(401).json({ message: '用户名或密码错误！' });
    }
});

// 3. 获取所有帖子
app.get('/api/posts', (req, res) => {
    // 按时间倒序排序
    const sortedPosts = posts.sort((a, b) => b.createdAt - a.createdAt);
    res.json(sortedPosts);
});

// 4. 创建新帖子 (需要验证)
app.post('/api/posts', (req, res) => {
    // 简单的Token验证
    const token = req.headers['authorization']?.split(' ')[1]; // Bearer <token>
    if (!token || !token.startsWith('token_for_')) {
        return res.status(401).json({ message: '未授权，请先登录！' });
    }
    const username = token.split('token_for_')[1];

    const { content } = req.body;
    if (!content) {
        return res.status(400).json({ message: '帖子内容不能为空！' });
    }

    const newPost = { author: username, content, createdAt: new Date() };
    posts.push(newPost);
    console.log('新帖子发布:', newPost);
    res.status(201).json({ message: '帖子发布成功！' });
});


// --- 启动服务器 ---
app.listen(PORT, () => {
    console.log(`后端服务器正在 http://localhost:${PORT} 上运行`);
});