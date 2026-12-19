import UserModel from "../models/user.model.js";
import ConversationModel from "../models/conversation.model.js";
import MessageModel from "../models/message.model.js";
import { sendSuccess, sendCreated, sendUpdated, sendNoContent, sendBadRequest, sendUnauthorized, sendForbidden, sendNotFound, sendConflict, sendValidationError, sendServerError } from "../utils/response.js";
import mongoose from "mongoose";

const getUsers = async (req, res) => {
  try {

    const search = req.query.search;


    if (search) {
      const allUsers = await UserModel.find({ _id: { $ne: req.user._id }, name: { $regex: search, $options: "i" } }).sort({ name: 1 });
      return sendSuccess(res, "Get User Successfully", allUsers);
    }

    const allUsers = await UserModel.find({ _id: { $ne: req.user._id } }).sort({ name: 1 });
    const count = await UserModel.countDocuments({ _id: { $ne: req.user._id } });

    return sendSuccess(res, "Get User Successfully", allUsers, { Total: count });
  }
  catch (error) {
    return sendServerError(res, "Internal Server Error", error.message);
  }
}


const accessConversation = async (req, res) => {
  try {
    const { userId } = req.body;

    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ success: false, message: "Valid userId do" });
    }

    let conversation = await ConversationModel.findOne({
      isGroup: false,
      participants: { $all: [req.user._id, userId], $size: 2 },
    }).populate("participants", "name email avatar");

    if (!conversation) {
      conversation = await ConversationModel.create({ participants: [req.user._id, userId] })
      await conversation.save();
    }

    conversation = await conversation.populate("participants", "name email avatar");

    res.json({ success: true, conversation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getConversation = async (req, res) => {
  try {
    const conversations = await ConversationModel.find({
      participants: req.user._id,
      lastMessage: { $exists: true },
    })
      .populate("participants", "name email")
      .populate("lastMessage", "text sender createdAt")
      .sort({ updatedAt: -1 });
    return sendSuccess(res, "all data fetched", conversations)
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/messages/:conversationId
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    // security Purpose cann't read conversation other logedin user ------------------------------- 
    const conversation = await ConversationModel.findOne({ _id: conversationId, participants: req.user._id, })
    if (!conversation) return res.status(403).json({ success: false, message: "Access denied" });

    const messages = await MessageModel.find({ conversationId }).populate("sender").sort({ createdAt: 1 });
    res.json({ success: true, messages });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/messages  body: { conversationId, text }
const sendMessage = async (req, res) => {
  try {
    const { conversationId, text } = req.body;

    if (!text?.trim()) return res.status(400).json({ success: false, message: "Message khaali hai" });

    const conversation = await ConversationModel.findOne({ _id: conversationId, participants: req.user._id, })
    if (!conversation) return res.status(403).json({ success: false, message: "Access denied" });

    const message = await MessageModel.create({
      conversationId,
      sender: req.user._id,
      text,
    });

    conversation.lastMessage = message._id;
    await conversation.save();
    await message.populate("sender", "name email avatar");

    // ---------------------------------------------------------------------------------------------------------------------
    
    const io = req.app.get("io");                                         // io  = socket server ka vraible name
    conversation.participants.forEach((participantId) => {
      io.to(participantId.toString()).emit("receiveMessage", message);
    });
    
    // ---------------------------------------------------------------------------------------------------------------------


    res.status(201).json({ success: true, message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};


export { getUsers, accessConversation, getConversation, getMessages, sendMessage }