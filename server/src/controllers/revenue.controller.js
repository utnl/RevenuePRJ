const RevenueEntry = require("../models/revenueEntry.model");
const { startOfDay, endOfDay } = require("date-fns");
const User = require("../models/user.model");

exports.getRevenueEntries = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    let query = {};
    if (startDate && endDate) {
      // Đảm bảo rằng cuối ngày được tính đến 23:59:59
      const endOfDay = new Date(endDate);
      endOfDay.setUTCHours(23, 59, 59, 999);

      query.date = {
        $gte: new Date(startDate),
        $lte: endOfDay,
      };
    }

    const entries = await RevenueEntry.find(query).sort({ date: "asc" });
    res.status(200).json(entries);
  } catch (error) {
    console.error("Get revenue error:", error);
    res.status(500).json({ message: "Server Error" });
  }
};


exports.createRevenueEntry = async (req, res) => {
  const { date, posRevenue, eatclubRevenue, labourCosts, covers } = req.body;

  if (
    !date ||
    posRevenue === undefined ||
    eatclubRevenue === undefined ||
    labourCosts === undefined ||
    covers === undefined
  ) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    const startDate = startOfDay(new Date(date));
    const endDate = endOfDay(new Date(date));

    const adminUser = await User.findOne({ role: "ADMIN" });
    if (!adminUser)
      return res.status(500).json({ message: "Admin user not found." });

    const updateData = {
      date: startDate,
      posRevenue,
      eatclubRevenue,
      labourCosts,
      covers,
      author: adminUser._id,
    };

    const entry = await RevenueEntry.findOneAndUpdate(
      { date: { $gte: startDate, $lte: endDate } },
      updateData,
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(entry);
  } catch (error) {
    console.error("Upsert error:", error);
    res.status(400).json({ message: "Invalid data", error: error.message });
  }
};

exports.updateRevenueEntry = async (req, res) => {
  try {
    const entry = await RevenueEntry.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }
    res.status(200).json(entry);
  } catch (error) {
    res.status(400).json({ message: "Update failed", error: error.message });
  }
};

exports.deleteRevenueEntry = async (req, res) => {
  try {
    const entry = await RevenueEntry.findByIdAndDelete(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }
    res.status(200).json({ message: "Entry deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};
