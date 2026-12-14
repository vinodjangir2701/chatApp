import { axiosClient } from "@/utils/helper";

const userlogout = async () => {
  try {
    const response = await axiosClient.post("/api/auth/logout", {
      headers: {
        cache: "no-cache",
      },
    });
    return response.data;

  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
}

const fetchallUsers = async () => {
  try {
    const response = await axiosClient.get("/api/users");
    return response.data;
  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
}


const searchUsers = async (search) => {

  try {
    // const filter = new URLSearchParams();
    const response = await axiosClient.get("/api/users", { params: { search } })
    return { data: response?.data?.data }

  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
}


const fetchConversations = async () => {
  try {
    const response = await axiosClient.get("/api/conversations");
    return { data: response.data?.data }
  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
};


const startConversation = async (userId) => {
  try {
    const response = await axiosClient.post("/api/conversations", { userId });
     return { data: response?.data }
  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
};

const fetchMessages = async (conversationId) => {
  try {
    const response = await axiosClient.get(`/api/messages/${conversationId}`);
    return { data: response.data }
  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
};


const sendMessage = async (conversationId, text) => {
  try {
    const response = await axiosClient.post("/api/messages", { conversationId, text });
    return { data: response.data }
  } catch (error) {
    console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
  }
};

export { userlogout, fetchallUsers, searchUsers, fetchConversations, startConversation, fetchMessages, sendMessage };