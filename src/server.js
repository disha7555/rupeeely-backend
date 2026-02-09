require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");

const sequelize = require("./config/database");
const authRoutes = require("./routes/auth.routes");
const apiRoutes = require("./routes/api.routes");
const app = express();


//console.log("CORS origin:", process.env.CLIENT_URL);
app.use(cookieParser());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/auth", authRoutes);
//app.get("/api/health", (_, res) => res.json({ ok: true }));
app.use("/api", apiRoutes);

app.get("/health", async (req, res) => {
  try {
    await sequelize.authenticate();
    res.status(200).json({ status: "ok" });
  } catch (err) {
    res.status(500).json({ status: "db error" });
  }
});

sequelize
  .authenticate()
  .then(() => {
    console.log("✅ Database connected");

    app.listen(process.env.PORT || 5000, () =>
      console.log("✅ Server started")
    );
  })
  .catch((err) => {
    console.error("❌ DB connection error:", err);
    process.exit(1);
  });
