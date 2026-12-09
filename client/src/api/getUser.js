import { cookies } from "next/headers";
import { axiosClient } from "@/utils/helper";

const getCallMe = async () => {

  const cookiesStore = await cookies();
  const token = cookiesStore.get("jwtCookies")?.value ?? null;

  if(!token) return {user : null};

  try {
    const response = await axiosClient.get("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`,
        Cookie: `jwtCookies=${token}`,
        cache: "no-cache",
      },
    });
    return response.data;

  } catch (error) {
     console.log("errorResponse", error.repsonse?.status, error.response?.data || error.message);
     return {user : null};
  }

}




export { getCallMe };