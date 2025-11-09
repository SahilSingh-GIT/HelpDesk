import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";
import User from "../models/user.js";
import jwt from "jsonwebtoken";



const verifyJWT = async (req, res, next) => {
  try {
    // 1️⃣ Get access token from cookies
    const token = req.cookies?.accessToken;

    if (!token) {
      throw new ApiError(401, "Unauthorized request");
    }

    // 2️⃣ Verify token
    const decoded = jwt.verify(token, process.env.ACCESS_TOKEN);//decode contains payload

    // 3️⃣ Find user from DB
    const foundUser = await User.findById(decoded._id).select(
      "-password -refreshToken",
    );

    if (!foundUser) {
      throw new ApiError(401, "Invalid access token");
    }

    // 4️⃣ Attach user to request
    req.user = foundUser;

    // 5️⃣ Allow request to continue
    next();
  } catch (error) {
    throw new ApiError(401, "Invalid or expired access token");
  }
};

export default verifyJWT;
