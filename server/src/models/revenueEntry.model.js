const mongoose = require("mongoose");

const RevenueEntrySchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },
    posRevenue: {
      type: Number,
      required: [true, "Please provide POS revenue"],
    },
    eatclubRevenue: {
      type: Number,
      required: [true, "Please provide Eatclub revenue"],
    },
    labourCosts: {
      type: Number,
      required: [true, "Please provide labour costs"],
    },
    covers: {
      type: Number,
      required: [true, "Please provide total covers"],
      default: 0,
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RevenueEntry", RevenueEntrySchema);
