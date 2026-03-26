import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { finishApsLogin, getApsUserProfile } from "../lib/apsAuth";

function getRoleRoute(role) {
 const cleanRole = role?.toLowerCase().replace(/\s+/g, "").trim();

 switch (cleanRole) {
   case "estatesteammanager":
   case "estateteammanager":
     return "/estateteam/EstateTeamPage";

   case "systemadministrator":
   case "systemsadministrator":
     return "/admin";

   default:
     return "/";
 }
}

export default function ApsCallback() {
 const navigate = useNavigate();
 const [message, setMessage] = useState("Signing in with Autodesk...");

 useEffect(() => {
   const alreadyProcessed = sessionStorage.getItem("apsCallbackProcessed");
   if (alreadyProcessed === "true") {
     return;
   }

   sessionStorage.setItem("apsCallbackProcessed", "true");

   async function run() {
     try {
       await finishApsLogin();

       const profile = await getApsUserProfile();
       const userEmail = profile?.email?.toLowerCase()?.trim();

       const pendingLoginEmail = sessionStorage.getItem("pendingLoginEmail");
       const storedUsers = JSON.parse(localStorage.getItem("users")) || [];

       const approvedUser = storedUsers.find(
         (user) => user.email?.toLowerCase()?.trim() === userEmail
       );

       if (!userEmail) {
         localStorage.removeItem("currentUser");
         sessionStorage.removeItem("apsCallbackProcessed");
         setMessage("Could not read Autodesk account email.");
         setTimeout(() => navigate("/"), 2000);
         return;
       }

       if (!pendingLoginEmail) {
         localStorage.removeItem("currentUser");
         sessionStorage.removeItem("apsCallbackProcessed");
         setMessage("No pending login email found.");
         setTimeout(() => navigate("/"), 2000);
         return;
       }

       if (pendingLoginEmail !== userEmail) {
         localStorage.removeItem("currentUser");
         sessionStorage.removeItem("apsCallbackProcessed");
         setMessage("Autodesk account does not match the approved email.");
         setTimeout(() => navigate("/"), 2000);
         return;
       }

       if (!approvedUser) {
         localStorage.removeItem("currentUser");
         sessionStorage.removeItem("apsCallbackProcessed");
         setMessage("No approved account found for this Autodesk user.");
         setTimeout(() => navigate("/"), 2000);
         return;
       }

       const dashboardRoute = getRoleRoute(approvedUser.role);

       localStorage.setItem(
         "currentUser",
         JSON.stringify({
           ...approvedUser,
           dashboardRoute,
           apsEmail: userEmail,
         })
       );

       sessionStorage.removeItem("pendingLoginEmail");
       sessionStorage.removeItem("apsCallbackProcessed");

       navigate(dashboardRoute);
     } catch (error) {
       console.error("APS callback error:", error);
       localStorage.removeItem("currentUser");
       sessionStorage.removeItem("apsCallbackProcessed");
       setMessage("Login failed. Returning to home page...");
       setTimeout(() => navigate("/"), 2000);
     }
   }

   run();
 }, [navigate]);

 return (
   <div style={{ padding: "40px" }}>
     <h2>{message}</h2>
   </div>
 );
}
