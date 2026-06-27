require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3006;

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use('/avatars', require('express').static(require('path').join(__dirname, 'public/avatars')));

app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/academic-years', require('./routes/academic-years'));
app.use('/api/classrooms', require('./routes/classrooms'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/schedules', require('./routes/schedules'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/grades', require('./routes/grades'));
app.use('/api/announcements', require('./routes/announcements'));
app.use('/api/reports', require('./routes/reports'));
app.use('/api/student-logs', require('./routes/student-logs'));

app.get('/', (req, res) => res.json({ message: 'School System API', version: '1.0.0' }));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
