module.exports = (io) => {
  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    // ✅ client must send their userId after login
    socket.on("register", (userId) => {
      socket.join(userId.toString());
      console.log(`User ${userId} joined room`);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // Make io globally available
  global.io = io;
};
