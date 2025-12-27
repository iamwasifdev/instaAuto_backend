import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import cors from 'cors';
import authRoutes from './routes/authRoutes.ts';
import connectDB from '../src/config/db.ts'

import setupSocket from './socket/setupsocket.ts'; // Import the new file

import driver  from './routes/driver.ts'
import admin  from './routes/admin.ts'
import ride  from './routes/ride.ts'
import routes  from './routes/routes.ts'

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

app.use('/api/v1/auth', authRoutes);
app.use("/api/v1/admin",admin)
app.use("/api/v1/ride",ride)
app.use("/api/v1/routes",routes)
app.use("/api/v1/driver",driver)




app.get('/', (req, res) => { res.send('InstaAuto API Running'); });

const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
  connectionStateRecovery: {}
});

// PASS THE SOCKET LOGIC TO THE HANDLER
setupSocket(io);

app.set("socketio",io)

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));