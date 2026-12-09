// 'use client';

// import {
//   fetchConversations,
//   searchUsers,
//   startConversation,
//   fetchMessages,
//   sendMessage,
//   userlogout,
// } from "@/api/apiCall";
// import { setUserData } from "@/redux/features/userSlice";
// import { useRouter } from "next/navigation";
// import { useEffect, useRef, useState } from "react";
// import { useDispatch, useSelector } from "react-redux";
// import { toast } from "react-toastify";

// const formatTime = (date) =>
//   new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

// export default function ChatPage() {
//   const [conversations, setConversations] = useState([]);
//   const [results, setResults] = useState([]);
//   const [activeConvo, setActiveConvo] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [search, setSearch] = useState("");
//   const [text, setText] = useState("");
//   const bottomRef = useRef(null);

//   const router = useRouter();
//   const dispatch = useDispatch();
//   const { userItem } = useSelector((store) => store.user);
//   const myId = userItem?._id;

//   // conversation में से "दूसरा" इंसान
//   const getOther = (c) => c.participants.find((p) => p._id !== myId);
//   const myChats = (m) => m.sender.find((s) => s._id == myId);
//   const otherUser = activeConvo ? getOther(activeConvo) : null;
//   const isSearching = search.trim().length > 0;

//   console.log("myChats-id", myChats)

//   const handleLogout = async () => {
//     const response = await userlogout();
//     if (response.success) {
//       dispatch(setUserData(null));
//       router.push("/");
//     }
//   };

//   // 1) मेरी conversations — myId मिलने के बाद ही (refresh पर userItem थोड़ी देर बाद आता है)
//   useEffect(() => {
//     if (!myId) return;
//     const load = async () => {
//       const response = await fetchConversations();
//       if (response?.success) setConversations(response.data);
//       else toast.error("Conversations load nahi hui");
//     };
//     load();
//   }, [myId]);

//   // 2) Search — typing रुकने के 300ms बाद server call
//   useEffect(() => {
//     const q = search.trim();
//     if (!q) {
//       setResults([]);
//       return;
//     }
//     const timer = setTimeout(async () => {
//       const response = await searchUsers(q);
//       if (response?.success) setResults(response.data);
//     }, 300);
//     return () => clearTimeout(timer);
//   }, [search]);



//   // 3) Chat बदलने पर उसके messages
//   useEffect(() => {
//     if (!activeConvo) return;
//     let ignore = false; // जल्दी chat बदलने पर पुराना response ignore
//     const load = async () => {
//       setMessages([]);
//       const response = await fetchMessages(activeConvo._id);
//       if (ignore) return;
//       if (response?.success) setMessages(response.data);
//       else toast.error("Messages load nahi hue");
//     };
//     load();
//     return () => {
//       ignore = true;
//     };
//   }, [activeConvo?._id]);

//   // 4) नया message आए तो नीचे scroll
//   useEffect(() => {
//     bottomRef.current?.scrollIntoView({ behavior: "smooth" });
//   }, [messages]);


  



//   // Search result से chat शुरू/खोलो
//   const handleStartChat = async (user) => {
//     const response = await startConversation(user._id);
//     if (!response?.success) return toast.error("Chat start nahi hui");

//     const convo = response.data;
//     setConversations((prev) =>
//       prev.some((c) => c._id === convo._id) ? prev : [convo, ...prev]
//     );
//     setActiveConvo(convo);
//     setSearch("");
//   };



//   const handleSend = async (e) => {
//     e.preventDefault(); // वरना form submit होकर page reload हो जाएगा
//     if (!text.trim() || !activeConvo) return;

//     const msgText = text;
//     setText("");
//     const response = await sendMessage(activeConvo._id, msgText);

//     if (!response?.success) {
//       toast.error("Message send nahi hua");
//       setText(msgText); // fail हुआ तो text वापस
//       return;
//     }

//     setMessages((prev) => [...prev, response.data]);
//     // sidebar में lastMessage अपडेट + chat सबसे ऊपर
//     setConversations((prev) => [
//       { ...activeConvo, lastMessage: response.data },
//       ...prev.filter((c) => c._id !== activeConvo._id),
//     ]);
//   };

//   // Avatar — image हो तो image, वरना नाम का पहला अक्षर
//   const Avatar = ({ user, size = "w-12 h-12" }) => (
//     <div
//       className={`${size} rounded-full bg-gray-300 flex items-center justify-center font-semibold text-gray-700 overflow-hidden shrink-0`}
//     >
//       {user?.avatar ? (
//         <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
//       ) : (
//         user?.name?.[0]?.toUpperCase()
//       )}
//     </div>
//   );

//   return (
//     <main className="h-screen flex bg-gray-100">
//       {/* ===== Sidebar ===== */}
//       <aside className="w-full md:w-80 bg-white border-r flex flex-col">
//         {/* Logged-in user */}
//         <div className="flex items-center justify-between p-4 border-b">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold">
//               {userItem?.name?.[0]?.toUpperCase()}
//             </div>
//             <span className="font-semibold">{userItem?.name}</span>
//           </div>
//           <button className="text-sm text-red-500 hover:underline" onClick={handleLogout}>
//             Logout
//           </button>
//         </div>

//         {/* Search */}
//         <div className="p-3">
//           <input
//             type="text"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             placeholder="Search users to start a chat..."
//             className="w-full bg-gray-100 rounded-lg p-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//           />
//         </div>

//         {/* List: search के दौरान users, वरना conversations */}
//         <ul className="flex-1 overflow-y-auto">
//           {
//             isSearching
//               ?
//               (
//                 <>
//                   {
//                     results.map((u) => (
//                       <li
//                         key={u._id}
//                         onClick={() => handleStartChat(u)}
//                         className="flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50"
//                       >
//                         <Avatar user={u} />
//                         <div className="flex-1 min-w-0">
//                           <span className="font-semibold truncate block">{u.name}</span>
//                           <span className="text-sm text-gray-500 truncate block">{u.email}</span>
//                         </div>
//                       </li>
//                     ))
//                   }
//                   {results.length === 0 && (
//                     <p className="text-center text-sm text-gray-400 mt-6">Koi user nahi mila</p>
//                   )}
//                 </>
//               )
//               :
//               (
//                 <>
//                   {conversations.map((c) => {
//                     const other = getOther(c);
//                     return (
//                       <li
//                         key={c._id}
//                         onClick={() => setActiveConvo(c)}
//                         className={`flex items-center gap-3 p-3 cursor-pointer hover:bg-gray-50 ${c._id === activeConvo?._id ? "bg-blue-50" : ""
//                           }`}
//                       >
//                         <Avatar user={other} />
//                         <div className="flex-1 min-w-0">
//                           <div className="flex justify-between">
//                             <span className="font-semibold truncate">{other?.name}</span>
//                             {c.lastMessage && (
//                               <span className="text-xs text-gray-400">
//                                 {formatTime(c.lastMessage.createdAt)}
//                               </span>
//                             )}
//                           </div>
//                           <span className="text-sm text-gray-500 truncate block">
//                             {c.lastMessage?.text}
//                           </span>
//                         </div>
//                       </li>
//                     );
//                   })}
//                   {conversations.length === 0 && (
//                     <p className="text-center text-sm text-gray-400 mt-6 px-4">
//                       Abhi koi chat nahi. Upar search karke kisi se baat shuru karo 👆
//                     </p>
//                   )}
//                 </>
//               )
//           }
//         </ul>
//       </aside>

//       {/* ===== Chat window ===== */}
//       <section className="hidden md:flex flex-1 flex-col">
//         {
//           !activeConvo ?
//             (
//               <div className="flex-1 flex items-center justify-center text-gray-400">
//                 Chat chuniye ya search karke nayi shuru kijiye 💬
//               </div>
//             )
//             :
//             (
//               <>
//                 <header className="flex items-center gap-3 p-4 bg-white border-b">
//                   <Avatar user={otherUser} size="w-10 h-10" />
//                   <div>
//                     <h2 className="font-semibold">{otherUser?.name}</h2>
//                     {/* Day 6–8: यहाँ Online/"typing..." आएगा */}
//                     <p className="text-xs text-gray-500">{otherUser?.email}</p>
//                   </div>
//                 </header>

//                 <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-2">
//                   {messages.length === 0 && (
//                     <p className="text-center text-sm text-gray-400 mt-6">
//                       Abhi koi message nahi, pehla message bhejo 👋
//                     </p>
//                   )}
//                   {
                  
//                   messages.map((m) => {
//                     const mine = myChats(m)
//                     return (
//                       <div key={m._id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
//                         <div
//                           className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${mine
//                             ? "bg-blue-600 text-white rounded-br-none"
//                             : "bg-white text-gray-800 rounded-bl-none shadow"
//                             }`}
//                         >
//                           <p>{m.text}</p>
//                           <span
//                             className={`block text-[10px] mt-1 text-right ${mine ? "text-blue-100" : "text-gray-400"
//                               }`}
//                           >
//                             {formatTime(m.createdAt)}
//                           </span>
//                         </div>
//                       </div>
//                     );
//                   })}
//                   <div ref={bottomRef} />
//                 </div>

//                 <form onSubmit={handleSend} className="flex items-center gap-2 p-3 bg-white border-t">
//                   <button type="button" className="text-2xl px-2" title="Attach file">
//                     📎
//                   </button>
//                   <input
//                     type="text"
//                     value={text}
//                     onChange={(e) => setText(e.target.value)}
//                     placeholder="Type a message..."
//                     className="flex-1 bg-gray-100 rounded-full px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                   />
//                   <button
//                     type="submit"
//                     className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-5 py-2 font-semibold"
//                   >
//                     Send
//                   </button>
//                 </form>
//               </>
//             )
//         }
//       </section>
//     </main>
//   );
// }