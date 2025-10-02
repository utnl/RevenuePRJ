require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db.config");
const mongoose = require("mongoose");
const User = require("./src/models/user.model");

// Khởi tạo ứng dụng
const app = express();

// Kết nối đến Database
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// --- ROUTES CHÍNH ---
// Mọi request đến /api/auth sẽ được xử lý bởi auth.routes.js
app.use("/api/auth", require("./src/routes/auth.routes"));
// Mọi request đến /api/revenue sẽ được xử lý bởi revenue.routes.js
app.use("/api/revenue", require("./src/routes/revenue.routes"));

// Route cơ bản để kiểm tra server
app.get("/", (req, res) => res.send("API is running successfully!"));

// Khởi động server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
const setupAdmin = async () => {
  const adminEmail = "admin@example.com";
  const adminPassword = "adminpassword";

  try {
    const user = await User.findOne({ email: adminEmail });
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(adminPassword, salt);
      await new User({
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN",
      }).save();
      console.log("Admin user created successfully!");
    } else {
      console.log("Admin user already exists.");
    }
  } catch (error) {
    console.error("Error creating admin user:", error);
  }
};

// Đảm bảo kết nối DB xong mới chạy setupAdmin
mongoose.connection.once("open", setupAdmin);
