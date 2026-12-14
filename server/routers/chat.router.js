import { Router } from "express";
import { authProtectUser } from "../middlewares/authProtectUser.js";
import { getUsers, accessConversation, getConversation, getMessages, sendMessage } from "../controllers/chat.controller.js";

const chatRouter = Router();

chatRouter.get("/users", authProtectUser, getUsers)
chatRouter.post("/conversations", authProtectUser, accessConversation);
chatRouter.get("/conversations", authProtectUser, getConversation);
chatRouter.get("/messages/:conversationId", authProtectUser, getMessages);
chatRouter.post("/messages", authProtectUser, sendMessage);
 
export default chatRouter;