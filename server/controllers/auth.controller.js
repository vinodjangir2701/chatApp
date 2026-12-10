import UserModel from "../models/user.model.js";
import { generateToken } from "../utils/generateToken.js";
import bcrypt from "bcryptjs";
import { sendSuccess, sendCreated, sendUpdated, sendNoContent, sendBadRequest, sendUnauthorized, sendForbidden, sendNotFound, sendConflict, sendValidationError, sendServerError } from "../utils/response.js";


const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) return sendBadRequest(res, "All fields are required");
    if (password.length < 6) return sendBadRequest(res, "Password must be at least 6 characters");

    const userExists = await UserModel.findOne({ email });
    if (userExists) return sendConflict(res, "User already exists");

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await UserModel.create({ name, email, password: hashedPassword });

    return sendCreated(res, "User register successfully");

  } catch (error) {
    return sendServerError(res, "Internal Server Error", error.message);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) return sendBadRequest(res, "All fields are required");
    const user = await UserModel.findOne({ email }).select("+password");
    if (!user) return sendNotFound(res, "User not found");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return sendUnauthorized(res, "Password is incorrect");

    const token = generateToken(user._id);

    res.cookie("jwtCookies", token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      domain: ".vninepik.com",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return sendSuccess(res, "Login successfully", {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar,
    });

  } catch (error) {
    return sendServerError(res, "Internal Server Error", error.message);
  }
};

// const getMe = async (req, res) => {
//   try {
//     const user = req.user;
//     console.log(user);
//     if (!user) return sendNotFound(res, "User not found");
//     return sendSuccess(res, "Get User Successfully", user);
//   } catch (error) {
//     return sendServerError(res, "Internal Server Error", error.message);
//   }
// }

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    message: "User Find",
    user: req.user
  });
};


const logout = async (req, res) => {
  res.clearCookie("jwtCookies", {
    httpOnly: true,
    secure: true,
    sameSite: "lax",
    domain: ".vninepik.com",
    path: "/",
  });
  return sendNoContent(res, "Logout successfully");
}

const getallUser = async (req, res) => {
  try {
    const allUsers = await UserModel.find({ _id: { $ne: req.user._id } }).sort({ name: 1 });
    const count = await UserModel.countDocuments({ _id: { $ne: req.user._id } });

    return sendSuccess(res, "Get User Successfully", allUsers, { Total: count });
  }
  catch (error) {
    return sendServerError(res, "Internal Server Error", error.message);
  }
}


export {
  register,
  login,
  logout,
  getMe,
  getallUser
}