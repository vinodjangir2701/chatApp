import mongoose from "mongoose";

const conversationSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
        required: true
      }
    ],

    isGroup: {
      type: Boolean,
      default: false
    },

    lastMessage: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "messages"
    },
  },
  {
    timestamps: true,
  }
)

conversationSchema.index({ participants: 1 });

const ConversationModel = mongoose.model('conversations', conversationSchema);
export default ConversationModel
