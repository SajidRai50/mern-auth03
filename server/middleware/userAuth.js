import jwt from "jsonwebtoken";

const userAuth = async (req, res, next) => {

  try {

    const token = req.cookies.token;
    console.log("🍪 Cookies:", req.cookies);

    if (!token) {
      console.log("❌ No token found");
      return res.json({
        success: false,
        message: "Not Authorized, login again"
      });
    }

    const tokenDecoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("🔐 Decoded token:", tokenDecoded);

    if (!tokenDecoded.id) {
      return res.json({
        success: false,
        message: "Not Authorized, login again"
      });
    }

    // ✅ FIX HERE
    req.userId = tokenDecoded.id;
     console.log("✅ req.userId set:", req.userId);

    next();

  } catch (error) {
    return res.json({
      success: false,
      message: error.message
    });
  }
};

export default userAuth;