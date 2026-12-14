import { io } from "socket.io-client";

const socket = io(process.env.NEXT_PUBLIC_BASE_API_URL, {
  withCredentials: true,
  autoConnect: false,
});

export { socket }


 