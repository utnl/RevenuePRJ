require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./src/models/user.model");
const connectDB = require("./src/config/db.config");

const createAdmin = async () => {
  await connectDB();

  const adminEmail = "admin@example.com";
  const adminPassword = "adminpassword";

  try {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      console.log("Tài khoản admin đã tồn tại.");
      mongoose.connection.close();
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    const adminUser = new User({
      email: adminEmail,
      password: hashedPassword,
      role: "ADMIN",
    });

    await adminUser.save();
    console.log("Tạo tài khoản admin thành công!");
  } catch (error) {
    console.error("Lỗi khi tạo admin:", error);
  } finally {
    mongoose.connection.close();
  }
};

createAdmin();
