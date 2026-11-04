const dns= require("dns");

dns.setServers(["1.1.1.1","8.8.8.8"]);

require('dotenv').config();

if (!process.env.JWT_SECRET) {
  console.error('JWT_SECRET is missing in .env — add it and restart the server.');
  process.exit(1);
}

const express = require('express');
const cors = require("cors");
const connectDB = require('./config/db');
const setupSwagger = require('./config/swagger');
const authRoutes = require('./routes/authRoutes');
const photoRoutes = require('./routes/photoRoutes');
const userRoutes = require('./routes/userRoutes');
const albumRoutes = require('./routes/albumRoutes');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json({ limit: '1mb' }));

connectDB();
setupSwagger(app);

app.use('/api/auth', authRoutes);
app.use('/api/photos', photoRoutes);
app.use('/api/users', userRoutes);
app.use('/api/albums', albumRoutes);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/', (req, res) => {
  res.send("Auth Microservice is live!");
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});