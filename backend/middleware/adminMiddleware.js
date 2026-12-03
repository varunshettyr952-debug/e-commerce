
const User = require("../models/User");

const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({
        error: "Please login first"
      });
    }

    const user = await User.findById(req.user.id)
      .select("role");

    if (!user || user.role !== "admin") {
      return res.status(403).json({
        error: "Admin access required"
      });
    }

    next();

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "Authorization failed"
    });
  }
};

module.exports = adminMiddleware;
