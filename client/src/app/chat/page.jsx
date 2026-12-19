'use client';

import { fetchallUsers, fetchConversations, fetchMessages, searchUsers, sendMessage, startConversation, userlogout } from "@/api/apiCall";
import { setUserData } from "@/redux/features/userSlice";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { formatDate, notify } from "@/utils/helper";
import { socket } from "@/utils/socket";
import { ArrowLeft, Search, LogOut, Send, MessageCircle } from "lucide-react";



export default function ChatPage() {


  const bottomRef = useRef(null);
  const activeConvoRef = useRef(null);                    ////  Most Important Part *****
  const instantScrollRef = useRef(false);

  const typingTimer = useRef(null)
  const typingConvos = useState([])


  const [onlineUsersList, setOnlineUsersList] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [userList, setUserList] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);

  console.log("activeConvo", activeConvo);

  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState("");
  const [text, setText] = useState("");

  const router = useRouter();
  const dispatch = useDispatch();
  const { userItem } = useSelector((store) => store.user);
  const myId = userItem?._id;

  const isSearching = search.trim().length > 0;
  const getOther = (conversateion_two_users) => conversateion_two_users.participants.find((p) => String(p._id) !== String(myId))
  const other_Conversation_User = activeConvo ? getOther(activeConvo) : null


  // logout btn
  const handleLogout = async () => {
    const response = await userlogout();
    if (response.success) {
      dispatch(setUserData(null));
      router.push("/");
    }
  };


  // Search user - userList
  useEffect(() => {
    const wantSearchUser = search.trim();
    if (!wantSearchUser) return;

    const timer = setTimeout(async () => {
      const response = await searchUsers(wantSearchUser);
      setUserList(response.data)
    }, 300);

    return () => clearTimeout(timer)
  }, [search])


  // Jinse meri conversation hui h vo hi aaygi ab - conversations ( All - banckend me logic auth se req.user._id wale se fecth )
  useEffect(() => {
    if (!myId) return;
    const setConversationsUser = async () => {
      const response = await fetchConversations();
      if (response) setConversations(response.data)
      else notify("Conversations load nahi hui");
    }
    setConversationsUser();
  }, [myId])


  //------------------socket------------------------------- messages

  useEffect(() => {
    if (!myId) return;

    const onConnect = () => console.log("Socket connected:", socket.id);
    const onError = (err) => console.log("Socket error:", err.message);

    const onReceive = (message) => {

      setConversations((prev) => {
        const idx = prev.findIndex((c) => c._id === message.conversationId);
        if (idx === -1) return prev;
        const updated = { ...prev[idx], lastMessage: message };
        return [updated, ...prev.filter((_, i) => i !== idx)];
      });


      if (message.conversationId !== activeConvoRef.current?._id) return;             ////  ********** Most Most Most *************  ///

      setMessages((prev) =>
        prev.some((m) => m._id === message._id) ? prev : [...prev, message]
      );

    };

    const onOnlineUsers = (ids) => setOnlineUsersList(ids);
    const onUserOnline = (id) => setOnlineUsersList((ids) => ids.includes(id) ? ids : [...ids, id]);
    const onUserOffline = (id) => setOnlineUsersList((ids) => ids.filter((ids) => ids !== id))


    const onTyping = ({ conversationId }) =>
      setTypingConvos((p) => p.includes(conversationId) ? p : [...p, conversationId]);
    const onStopTyping = ({ conversationId }) =>
      setTypingConvos((p) => p.filter((id) => id !== conversationId));

    socket.on("typing", onTyping);
    socket.on("stopTyping", onStopTyping);


    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.on("receiveMessage", onReceive);

    socket.on("onlineUsersList", onOnlineUsers);
    socket.on("userOnline", onUserOnline);
    socket.on("userOffline", onUserOffline);

    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.off("receiveMessage", onReceive);
      socket.off("onlineUsersList", onOnlineUsers);
      socket.off("userOnline", onUserOnline);
      socket.off("userOffline", onUserOffline);

      // cleanup में:
      socket.off("typing", onTyping);
      socket.off("stopTyping", onStopTyping);

      socket.disconnect();
    };
  }, [myId]);                                                                        //// ye effect kvl myId time hi chelga bad logout pr disconnect hoga 

  //------------------socket------------------------------- messages


  console.log("onlineUsersList", onlineUsersList)

  // message jo active conversation h 
  useEffect(() => {

    if (!activeConvo?._id) {
      // eslint-disable-next-line
      setMessages([]);
      return;
    }

    let ignore = false;

    const loadMessages = async () => {
      try {
        setMessages([]);

        const response = await fetchMessages(activeConvo._id);

        if (ignore) return;

        if (response?.data?.success) {
          instantScrollRef.current = true;
          setMessages(response.data.messages);
        } else {
          notify("Messages load nahi hue");
        }

      } catch (error) {
        if (!ignore) {
          console.log(error);
          notify("Messages load nahi hue");
        }
      }
    };

    loadMessages();
    return () => {
      ignore = true;
    };

  }, [activeConvo?._id]);



  useLayoutEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: instantScrollRef.current ? "auto" : "smooth",            //instantScrollRef = always - true 
    });
    instantScrollRef.current = false;
  }, [messages]);


  useEffect(() => {
    activeConvoRef.current = activeConvo;
  }, [activeConvo]);


  // send message 
  const handleSend = async (e) => {
    e.preventDefault();

    if (!text.trim() || !activeConvo) return notify("Please type chat")
    const msgText = text;
    const response = await sendMessage(activeConvo._id, msgText);

    setText("");
    if (!response.data?.success) {
      notify("Message send nahi hua");
      setText(msgText);
      return;
    } else {
      const responsemsg = await fetchMessages(activeConvo._id);
      setMessages(responsemsg?.data?.messages);
    }
  };

  // search krne pr jo user aaya use converstaion krna - conversation     ---     yha se activeCon
  const handleStartChat = async (user) => {

    const response = await startConversation(user._id);
    if (!response.data?.success) return notify("Chat start nahi hui");

    const convo = response.data?.conversation;
    setConversations((prev) =>
      prev.some((c) => c._id === convo._id) ? prev : [convo, ...prev]
    );
    setActiveConvo(convo);
    setSearch("");
  }

  const handleTyping = (e) => {
    setText(e.target.value);
    const data = { to: other_Conversation_User._id, conversationId: activeConvo._id };

    socket.emit("typing", data);
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => socket.emit("stopTyping", data), 1500);
  };




  const isOnline = onlineUsersList.includes(other_Conversation_User?._id);


  function Avatar({ name, size = "h-12 w-12", online = false }) {
    return (
      <div className="relative shrink-0">
        <div className={`${size} rounded-full border border-gray-100 bg-white text-dark flex items-center justify-center font-semibold`}>
          {name?.[0]?.toUpperCase()}
        </div>
        {online && (
          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />
        )}
      </div>
    );
  }


  return (
    <main className="h-dvh flex bg-slate-100 overflow-hidden">

      {/* ============ Sidebar ============ */}
      <aside
        className={`${activeConvo ? "hidden md:flex" : "flex"} w-full md:w-[380px] lg:w-[420px] shrink-0 flex-col bg-white border-r border-slate-200`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-3 pb-3">
          <h1 className="font-heading text-2xl font-bold text-slate-900">Chats</h1>
          <div className="flex items-center gap-2">

            <div
              className={`h-10 w-10 shrink-0 rounded-full  bg-linear-to-r from-purple-400 to-indigo-600 text-white flex items-center justify-center font-semibold`}
            >
              {userItem?.name?.[0]?.toUpperCase()}
            </div>

            <button
              onClick={handleLogout}
              className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-red-500"
              aria-label="Logout"
              title="Logout"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        {/* Search */}
        <div className="px-4 pb-3">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setUserList([]);
              }}
              placeholder="Search या नई chat शुरू करो"
              className="w-full rounded-full bg-slate-100 py-2.5 pl-11 pr-4 text-base md:text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* List */}
        <ul className="flex-1 overflow-y-auto px-2 pb-2">
          {
            isSearching
              ?
              (
                <>
                  {userList.map((user) => (
                    <li
                      key={user._id}
                      onClick={() => handleStartChat(user)}
                      className="flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-slate-50"
                    >
                      <Avatar name={user?.name} online={onlineUsersList.includes(user._id)} />
                      <div className="min-w-0 flex-1">
                        <span className="block truncate font-semibold capitalize text-slate-900">{user.name}</span>
                        <span className="block truncate text-sm text-slate-500">{user.email}</span>
                      </div>
                    </li>
                  ))}
                  {userList.length === 0 && (
                    <p className="mt-8 text-center text-sm text-slate-400">कोई user नहीं मिला</p>
                  )}
                </>
              )
              :
              (
                <>
                  {conversations.map((c) => {
                    const other = getOther(c);
                    const last = c.lastMessage;
                    const lastSenderId = last?.sender?._id ?? last?.sender;
                    const sentByMe = last && String(lastSenderId) === String(myId);
                    const active = c._id === activeConvo?._id;

                    return (
                      <li
                        key={c._id}
                        onClick={() => setActiveConvo(c)}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 transition-colors ${active ? "bg-blue-50" : "hover:bg-slate-50"
                          }`}
                      >
                        <Avatar name={other?.name} online={onlineUsersList.includes(other?._id)} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <span className="truncate font-semibold capitalize text-slate-900">{other?.name}</span>
                            {last && (
                              <span className="shrink-0 text-xs text-slate-400">{formatDate(last.createdAt)}</span>
                            )}
                          </div>
                          <p className="truncate text-sm text-slate-500">
                            {sentByMe && <span className="text-slate-400">You: </span>}
                            {last?.text}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                  {conversations.length === 0 && (
                    <p className="mt-8 px-4 text-center text-sm text-slate-400">
                      अभी कोई chat नहीं। ऊपर search करके किसी से बात शुरू करो 👆
                    </p>
                  )}
                </>
              )}
        </ul>

        <div className="text-center text-[14px] text-gray-400 py-4">vesron 1.0</div>
      </aside>

      {/* ============ Chat window ============ */}
      <section className={`${activeConvo ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
        {
          !activeConvo
            ?
            (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-linear-to-br from-blue-100 to-indigo-100">
                  <MessageCircle size={44} className="text-blue-600" />
                </div>
                <h2 className="font-heading text-2xl font-semibold text-slate-800">अपनी chats यहाँ दिखेंगी</h2>
                <p className="max-w-sm text-slate-500">
                  बाईं तरफ़ से कोई chat चुनो, या search करके किसी नए दोस्त से बात शुरू करो।
                </p>
              </div>
            )
            :
            (
              <>
                {/* Header */}
                <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-3 py-3 md:px-5">
                  <button
                    onClick={() => setActiveConvo(null)}
                    className="rounded-full p-2 text-slate-600 hover:bg-slate-100 md:hidden"
                    aria-label="Back"
                  >
                    <ArrowLeft size={22} />
                  </button>

                  <div
                    className={`h-10 w-10 shrink-0 rounded-full  bg-linear-to-r from-gray-700 to-gray-800 text-white flex items-center justify-center font-semibold`}
                  >
                    {other_Conversation_User?.name?.[0]?.toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <h2 className="truncate font-heading leading-4 font-semibold capitalize text-slate-900 mb-1.5">
                      {other_Conversation_User?.name}
                    </h2>

                    <p className="flex items-center gap-1.5 text-[14px] rounded-full leading-0 px-1 py-1 bg-green-50">
                      <span
                        className={`h-2 w-2 rounded-full ${isOnline ? "bg-green-500" : "bg-slate-300"}`}
                      />
                      {typingConvos.includes(activeConvo._id) ? "typing..." : isOnline ? "Online" : "Offline"}

                    </p>
                  </div>

                </header>

                {/* Messages */}
                <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-slate-50 px-4 py-4 md:px-8">
                  {messages.length === 0 && (
                    <p className="mx-auto mt-6 rounded-full bg-white px-4 py-1.5 text-sm text-slate-500 shadow-sm">
                      अभी कोई message नहीं, पहला message भेजो 👋
                    </p>
                  )}

                  {
                    messages.map((m) => {
                      const mine = String(m.sender?._id ?? m.sender) === String(myId);
                      return (
                        <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-[80%] break-words rounded-2xl px-3.5 py-2 shadow-sm md:max-w-md lg:max-w-lg ${mine
                              ? "rounded-br-md   bg-linear-to-r from-purple-400 to-indigo-600 text-white"
                              : "rounded-bl-md bg-white text-slate-800"
                              }`}
                          >
                            <p>{m.text}</p>
                            <span
                              className={`mt-1 block text-right text-[12px] ${mine ? "text-blue-100" : "text-slate-400"
                                }`}
                            >
                              {formatDate(m.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  }
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <form
                  className="flex items-center gap-2 border-t border-slate-200 bg-white p-3"
                  onSubmit={(e) => handleSend(e)}
                >
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Message लिखो..."
                    className="min-w-0 flex-1 rounded-full bg-slate-100 px-5 py-3 text-base md:text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white transition-colors hover:bg-gray-800 disabled:opacity-40"
                    aria-label="Send"
                  >
                    <Send size={20} />
                  </button>
                </form>
              </>
            )
        }
      </section>
    </main>
  );
}