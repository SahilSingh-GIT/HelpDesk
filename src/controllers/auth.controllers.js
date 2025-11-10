import user from "../models/user.js";
import jwt from "jsonwebtoken";
import ApiError from "../utils/api-error.js";
import ApiResponse from "../utils/api-response.js";

// ================= GENERATE TOKENS =================
const generateTokens = async (id) => {
  try {
    const foundUser = await user.findById(id);

    const accessToken = foundUser.generateAccessToken();
    const refreshToken = foundUser.generateRefreshToken();

    foundUser.refreshToken = refreshToken;

    await foundUser.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(500, "Something went wrong while generating tokens");
  }
};

// ================= REGISTER =================
const registerUser = async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const existedUser = await user.findOne({ email });

  if (existedUser) {
    throw new ApiError(409, "User already exists");
  }

  const createdUser = await user.create({
    name,
    email,
    password,
    role
  });

  const userResponse = createdUser.toObject();
  delete userResponse.password;
  delete userResponse.refreshToken;

  return res
    .status(201)
    .json(new ApiResponse(201, userResponse, "User registered successfully"));
};

// ================= LOGIN =================
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }

  const logUser = await user.findOne({ email });

  if (!logUser) {
    throw new ApiError(401, "Invalid credentials");
  }

  const isPasswordCorrect = await logUser.passwordCheck(password);

  if (!isPasswordCorrect) {
    throw new ApiError(401, "Invalid credentials");
  }

  const { accessToken, refreshToken } = await generateTokens(logUser._id);

  const userResponse = logUser.toObject();
  delete userResponse.password;
  delete userResponse.refreshToken;

  const options = {
    httpOnly: true,
    secure: false, // change to true in production (HTTPS)
    sameSite: "Strict",
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        { user: userResponse },
        "User logged in successfully",
      ),
    );
};

// ================= REFRESH ACCESS TOKEN =================
const refreshAccessToken = async (req, res) => {
  try {
    const incomingRefreshToken = req.cookies?.refreshToken;

    if (!incomingRefreshToken) {
      throw new ApiError(401, "Refresh token not found");
    }

    const decoded = jwt.verify(incomingRefreshToken, process.env.REFRESH_TOKEN);

    const foundUser = await user.findById(decoded._id);

    if (!foundUser) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (foundUser.refreshToken !== incomingRefreshToken) {
      throw new ApiError(401, "Refresh token mismatch");
    }

    const newAccessToken = foundUser.generateAccessToken();

    const options = {
      httpOnly: true,
      secure: false,
      sameSite: "Strict",
    };

    return res
      .cookie("accessToken", newAccessToken, options)
      .status(200)
      .json(new ApiResponse(200, {}, "Access token refreshed successfully"));
  } catch (error) {
    throw new ApiError(401, "Invalid or expired refresh token");
  }
};
// ================= LogOut User =================

const logoutUser = async (req, res) => {
  try {
    // 1️⃣ Remove refresh token from DB
    await user.findByIdAndUpdate(
      req.user._id,
      {
        $unset: { refreshToken: 1 },
      },
      { new: true },
    );

    // 2️⃣ Clear cookies
    const options = {
      httpOnly: true,
      secure: false, // change to true in production (HTTPS)
      sameSite: "Strict",
    };

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json(new ApiResponse(200, {}, "User logged out successfully"));
  } catch (error) {
    throw new ApiError(500, "Error while logging out");
  }
};








export { registerUser, loginUser, refreshAccessToken, logoutUser };
