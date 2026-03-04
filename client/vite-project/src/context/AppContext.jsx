import axios from "axios";
import React, { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";

export const AppContent = createContext();

export const AppContextProvider = (props) => {
  axios.defaults.withCredentials = true;

  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState(false);

  const getAuthState = async () => {
    try {
      const { data } = await axios.get(backendUrl + "/api/auth/is-auth");
      if (data.success) {
        setIsLoggedIn(true);
        getUserData();
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const getUserData = async () => {
    try {
      console.log("➡️ getUserData called");

      const { data } = await axios.get(backendUrl + "/api/user/data", {
        withCredentials: true,
      });

      console.log("✅ getUserData response:", data);

      if (data.success) {
        console.log("👤 User data received:", data.userData);
        setUserData(data.userData);
      } else {
        console.log("❌ Backend error:", data.message);
        toast.error(data.message);
      }
    } catch (error) {
      console.log("🔥 getUserData catch error:", error);
      toast.error(error.message);
    }
  };
  useEffect(() => {
    getAuthState();
  }, []);
  const value = {
    backendUrl,
    userData,
    setUserData,
    isLoggedIn,
    setIsLoggedIn,
    getUserData,
  };

  return (
    <AppContent.Provider value={value}>{props.children}</AppContent.Provider>
  );
};

// import axios from "axios";
// import React, { createContext, useEffect, useState } from "react";
// import { toast } from "react-toastify";

// export const AppContent = createContext();

// export const AppContextProvider = (props) => {
//   const backendUrl = import.meta.env.VITE_BACKEND_URL;

//   const [isLoggedIn, setIsLoggedIn] = useState(false);
//   const [userData, setUserData] = useState(false);

//    //...........Auth state...........
//   const getAuthState =async()=>{

//     try {
//       const { data } = await axios.get(backendUrl + "/api/auth/is-auth");

//     } catch (error) {
//     toast.error(error.message)
//     }
//   }

//   //.......... Get logged-in user data.........
//   const getUserData = async () => {
//     try {
//       const { data } = await axios.get(backendUrl + "/api/user/data");

//      data.success ? setUserData(data.userData) : toast.error(data.message)
//     } catch (error) {
//       toast.error(error.message);
//     }
//   };

//    useEffect(()=>{
//     getAuthState();
//    },[])

//   const value = {
//     backendUrl,
//     userData,
//     setUserData,
//     isLoggedIn,
//     setIsLoggedIn,
//     getUserData,
//   };

//   return (
//     <AppContent.Provider value={value}>{props.children}</AppContent.Provider>
//   );
// };
