import jwt from "jsonwebtoken";
import UserModel from "../models/user.model.js";

const authProtectUser = async (req, res, next) => {
  try {
    const token = req.cookies?.jwtCookies;
    if(!token) token = req.headers.authorization?.replace("Bearer ", ""); 
    if(!token) return res.status(401).send({ status: false, message: "User : Access-Token not found" });

    const decode = jwt.verify(token, process.env.JWT_SECRET);
    const user = await UserModel.findById(decode.id);   
    if(!user) return res.status(401).send({ status: false, message: "user not found" });

    req.user = user;
    next();

  } catch (error) {
    return res.status(401).send({ status: false, message: "authProtectUser - Invalid or expired token" });  
  }
}

export { authProtectUser };