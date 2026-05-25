require("dotenv").config();

const express = require("express");

const cors = require("cors");

const http = require("http");

const { Server } = require("socket.io");

require("./config/db");

const app = express();

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*"
  }
});

app.use(cors());

app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));

app.use("/api/projects", require("./routes/projectRoutes"));

app.use("/api/tasks", require("./routes/taskRoutes"));

app.use("/api/comments", require("./routes/commentRoutes"));

app.use(
  "/api/notifications",
  require("./routes/notificationRoutes")
);

io.on("connection", (socket) => {

  console.log("User Connected");

  socket.on("taskCreated", (data) => {

    io.emit("taskCreated", data);

  });

  socket.on("newComment", (data) => {

    io.emit("newComment", data);

  });

  socket.on("notification", (data) => {

    io.emit("notification", data);

  });

});

server.listen(process.env.PORT, () => {

  console.log("Server Running on Port 5000");

});