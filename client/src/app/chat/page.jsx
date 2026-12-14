'use client';

import { fetchallUsers, fetchConversations, fetchMessages, searchUsers, sendMessage, startConversation, userlogout } from "@/api/apiCall";
import { setUserData } from "@/redux/features/userSlice";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { formatDate, notify } from "@/utils/helper";
import { socket } from "@/utils/socket";



export default function ChatPage() {


  const bottomRef = useRef(null);
  const [conversations, setConversations] = useState([]);

  const [userList, setUserList] = useState([]);
  const [activeConvo, setActiveConvo] = useState(null);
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


  const handleLogout = async () => {
    const response = await userlogout();
    if (response.success) {
      dispatch(setUserData(null));
      router.push("/");
    }
  };

  useEffect(() => {
    const wantSearchUser = search.trim()
    if (!wantSearchUser) return;
    const timer = setTimeout(async () => {
      const response = await searchUsers(wantSearchUser);
      setUserList(response.data)
    }, 300);
    return () => clearTimeout(timer)
  }, [search])



  useEffect(() => {
    if (!myId) return;
    const setConversationsUser = async () => {
      const response = await fetchConversations();
      if (response) setConversations(response.data)
      else notify("Conversations load nahi hui");
    }
    setConversationsUser();

  }, [myId])
 

  //------------------socket-------------------------------

  useEffect(() => {
    if (!myId) return;

    const onConnect = () => console.log("Socket connected:", socket.id);
    const onError = (err) => console.log("Socket error:", err.message);

    socket.on("connect", onConnect);
    socket.on("connect_error", onError);
    socket.connect();

    return () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onError);
      socket.disconnect();
    };
  }, [myId]);


  const getallfetchmessage = useCallback(async () => {
    try {

      if (!activeConvo) return;
      let ignore = false;
      setMessages([]);
      const response = await fetchMessages(activeConvo._id);
      if (ignore) return;
      if (response?.data?.success) setMessages(response?.data?.messages);
      else notify("Messages load nahi hue");
      return () => {
        ignore = true;
      };

    } catch (error) {
      console.log(error);
    }
  }, [activeConvo]);


  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getallfetchmessage();
  }, [getallfetchmessage]);



  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);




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



  return (
    <main className="h-screen flex bg-gray-100 overflow-hidden">

      {/* Sidebar */}
      <aside className="w-full md:w-80 bg-white border-r flex flex-col">
        {/* Logged-in User */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
              {userItem?.name?.[0]?.toUpperCase()}
            </div>
            <span className="font-semibold">{userItem?.name}</span>
          </div>

          <button className="text-sm text-red-500 hover:underline" onClick={handleLogout}>
            Logout
          </button>
        </div>

        {/* Search */}
        <div className="p-3">
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setUserList([]);
            }}
            placeholder="Search users to start a chat..."
            className="w-full bg-gray-100 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>



        {/*search के दौरान users, वरना conversations --------------------------------------------------------*/}
        <ul className="flex-1 overflow-y-auto">
          {
            isSearching ?
              (
                <>
                  {
                    userList.map((user) => (
                      <li
                        key={user._id}
                        onClick={() => handleStartChat(user)}
                        className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50"
                      >
                        <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                          {user?.name?.[0]?.toUpperCase()}
                        </div>

                        <div className="flex-1 min-w-0">
                          <span className="font-semibold truncate block">{user.name}</span>
                          <span className="text-sm text-gray-500 truncate block">{user.email}</span>
                        </div>
                      </li>
                    ))
                  }
                  {
                    userList.length === 0 && (
                      <p className="text-center text-sm text-gray-400 mt-6">Koi search user nahi mila</p>
                    )
                  }
                </>
              )
              :
              (
                <>
                  {
                    conversations.map((c) => {

                      const other_Conversation_user = getOther(c)

                      return (
                        <li
                          key={c._id}
                          onClick={() => setActiveConvo(c)}
                          className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 ${c._id === activeConvo?._id ? "bg-blue-50" : ""
                            }`}
                        >
                          <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                            {other_Conversation_user?.name?.[0].toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between">
                              <span className="font-semibold truncate">{other_Conversation_user?.name}</span>
                              {c.lastMessage && (
                                <span className="text-xs text-gray-400">
                                  {formatDate(c.lastMessage.createdAt)}
                                </span>
                              )}
                            </div>
                            <span className="text-sm text-gray-500 truncate block">
                              {c.lastMessage?.text}
                            </span>
                          </div>
                        </li>
                      );

                    })
                  }
                  {
                    conversations.length === 0 && (
                      <p className="text-center text-sm text-gray-400 mt-6 px-4">
                        Abhi koi chat nahi. Upar search karke kisi se baat shuru karo 👆
                      </p>
                    )
                  }
                </>
              )
          }


        </ul>
      </aside>

      {/* Chat Window */}
      <section className="hidden md:flex flex-1 flex-col">

        {
          !activeConvo ?

            (
              <div className="flex-1 flex items-center justify-center text-gray-400">
                Chat chuniye ya search karke nayi shuru kijiye 💬
              </div>
            ) :
            (
              <>

                {/* Chat Header */}
                <header className="flex items-center gap-3 p-4 bg-white border-b">
                  <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    {other_Conversation_User?.name?.[0]?.toUpperCase()}
                  </div>

                  <div>
                    <h2 className="font-semibold">{other_Conversation_User?.name}</h2>
                    <p className="text-xs text-gray-500">
                      {other_Conversation_User?.email}
                    </p>
                  </div>
                </header>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                  {
                    messages.length === 0 &&
                    (
                      <p className="text-center text-sm text-gray-400 mt-6">
                        Abhi koi message nahi, pehla message bhejo 👋
                      </p>
                    )
                  }

                  {
                    messages.map((m) => {
                      const mine = m.sender._id.includes(myId)
                      return (
                        <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                          <div
                            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${mine
                              ? "bg-blue-600 text-white rounded-br-none"
                              : "bg-white text-gray-800 rounded-bl-none shadow"
                              }`}
                          >
                            <p>{m.text}</p>
                            <span
                              className={`block text-[10px] mt-1 text-right ${mine ? "text-blue-100" : "text-gray-400"
                                }`}
                            >
                              {formatDate(m.createdAt)}
                            </span>
                          </div>
                        </div>
                      )
                    })
                  }
                  <div ref={bottomRef} />
                </div >

                {/* Message Input */}
                <form className="flex items-center gap-2 p-3 bg-white border-t"
                  onSubmit={(e) => handleSend(e)}
                >
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Type a message..."
                    className="flex-1 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 py-2 font-semibold"
                  >
                    Send
                  </button>
                </form>

              </>
            )
        }


      </section>

    </main>

  );
}