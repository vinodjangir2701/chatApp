import { getCallMe } from "@/api/getUser.js";
 
import { ToastContainer } from 'react-toastify';
import "./globals.css";
import ReduxProvider from "@/redux/ReduxProvider";

import { Google_Sans, Poppins } from "next/font/google";

const googleSans = Google_Sans({
  subsets: ["latin", "devanagari"],
  variable: "--font-google-sans",
});

const poppins = Poppins({
  subsets: ["latin", "devanagari"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
});

 


export default async function RootLayout({ children }) {

  const data = await getCallMe();
  const user = data?.user ?? null;

  return (
    <html
      lang="en"
      className={`${googleSans.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        // transition={Bounce}
        />
        <ReduxProvider user={user}>
          {children}
        </ReduxProvider>
      </body>
    </html>
  );

}
