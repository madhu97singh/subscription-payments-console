
const { Plan } = require("../config/models");

exports.getPlans = async (req, res) => {
  try {
    const plans = await Plan.findAll({
      order: [["id", "ASC"]]
    });

    res.json({
      success: true,
      data: plans
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch plans"
    });
  }
};
