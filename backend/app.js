
const express = require("express");
const cors = require("cors");

const app = express();

const authRoutes = require("./routes/authRoutes");

app.use(cors());
app.use(express.json());

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Event Ticket Booking API is running",
  });
});

module.exports = app;
