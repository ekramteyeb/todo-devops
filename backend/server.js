const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const todoRoutes = require("./routes/todos");

const app = express();

app.use(cors());
app.use(express.json());

// Liveness endpoint: confirms that the Express process is responding.
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK" });
});

app.use("/api/todos", todoRoutes);

async function startServer() {
  const port = Number(process.env.PORT) || 5000;
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error("MONGO_URI environment variable is required");
  }

  await mongoose.connect(mongoUri);
  console.log("MongoDB connected successfully");

  const server = app.listen(port, "0.0.0.0", () => {
    console.log(`Server running on port ${port}`);
  });

  return server;
}

// Only connect to MongoDB and listen when this file is run directly.
// Tests can import app without starting a database connection.
if (require.main === module) {
  startServer().catch((error) => {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  });
}

module.exports = { app, startServer };
