const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const Route = require("./Routes/Route");
const AdminRoute = require("./Routes/AdminRoute");
const http = require("http");
const { Server } = require("socket.io");
const setupSocket = require("./socket"); // ✅ import your socket config

dotenv.config();

const app = express();
const server = http.createServer(app);

// ✅ setup socket.io
const io = new Server(server, {
  cors: { origin: process.env.API, methods: ["GET", "POST"] },
});
setupSocket(io); // pass socket instance to your setup

// connect MongoDB
mongoose
  .connect(process.env.URL, {})
  .then(() => console.log("Connection established"))
  .catch((error) => console.error("Connection error", error));

app.use(express.json());
app.use(cors());

app.use(AdminRoute);
app.use(Route);

// ✅ start server
server.listen(process.env.Port, () => {
  console.log(`App listening on port ${process.env.Port}`);
});
