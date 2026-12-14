import jwt from "jsonwebtoken";
import { parseCookie } from "cookie";
import UserModel from "../models/user.model.js";

const socketAuth = async (socket, next) => {
  try {
    const rawCookie = socket.handshake.headers.cookie;
    if (!rawCookie) return next(new Error("No cookie"));

    const { jwtCookies } = parseCookie(rawCookie);
    if (!jwtCookies) return next(new Error("No token"));

    const decode = jwt.verify(jwtCookies, process.env.JWT_SECRET);

    const user = await UserModel.findById(decode.id).select("_id name");
    if (!user) return next(new Error("User not found"));

    socket.user = user;
    next();
  } catch (error) {
    next(new Error("Unauthorized"));
  }
};

export { socketAuth };