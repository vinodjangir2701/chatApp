import { Router } from "express";
import { userAuth } from "../middlewares/userAuth.js";
import { getUsers, accessConversation, getConversation, getMessages, sendMessage } from "../controllers/chat.controller.js";

const chatRouter = Router();

chatRouter.get("/users", userAuth, getUsers)
chatRouter.post("/conversations", userAuth, accessConversation);
chatRouter.get("/conversations", userAuth, getConversation);
chatRouter.get("/messages/:conversationId", userAuth, getMessages);
chatRouter.post("/messages", userAuth, sendMessage);
 
export default chatRouter;