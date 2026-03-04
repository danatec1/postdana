const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// In-memory data store
const posts = [];
const projects = [];
let postId = 1;
let projId = 1;

// Posts API
app.get('/api/posts', (req, res) => {
  res.json(posts);
});

app.post('/api/posts', (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: '제목과 내용을 입력해주세요.' });
  }
  const post = { id: postId++, title, content, createdAt: new Date().toISOString() };
  posts.push(post);
  res.status(201).json(post);
});

// Projects API
app.get('/api/projects', (req, res) => {
  res.json(projects);
});

app.post('/api/projects', (req, res) => {
  const { name, description } = req.body;
  if (!name || !description) {
    return res.status(400).json({ error: '이름과 설명을 입력해주세요.' });
  }
  const project = { id: projId++, name, description, createdAt: new Date().toISOString() };
  projects.push(project);
  res.status(201).json(project);
});

app.listen(PORT, () => {
  console.log(`postdana 서버가 포트 ${PORT}에서 실행 중입니다.`);
});

module.exports = app;
