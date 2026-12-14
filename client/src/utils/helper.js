import { toast } from 'react-toastify';
import axios from 'axios';



const notify = (msg, flag) => {
  if (!msg) return;                  
  if (flag === undefined) {         
    toast(msg);
    return;
  }
  toast(msg, { type: flag ? "success" : "error" });   
};




const axiosClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_BASE_API_URL,    //   http://localhost:5000/
  withCredentials: true
})


const formatDate = (date) => {
   return new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
}



export { notify, axiosClient, formatDate };