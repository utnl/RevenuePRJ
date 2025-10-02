const express = require("express");
const router = express.Router();
const {
  getRevenueEntries,
  createRevenueEntry,
  updateRevenueEntry,
  deleteRevenueEntry,
} = require("../controllers/revenue.controller");
const { isAuthenticated, isAdmin } = require("../middleware/auth.middleware");

// Route GET có thể public cho mọi người xem
router.get("/", getRevenueEntries);

// Các route CUD (Create, Update, Delete) cần phải đăng nhập và là Admin
router.post("/", isAuthenticated, isAdmin, createRevenueEntry);
router.put("/:id", isAuthenticated, isAdmin, updateRevenueEntry);
router.delete("/:id", isAuthenticated, isAdmin, deleteRevenueEntry);

module.exports = router;
