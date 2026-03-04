import userModel from "../models/userModel.js";


export const getUserData = async (req, res)=>{
try {
    console.log("📥 /api/user/data route hit");
    console.log("🆔 req.userId:", req.userId);
    // const {userId} =req.body;
    const userId = req.userId;
    const user =await userModel.findById(userId)
     console.log("👤 User fetched from DB:", user);
    if(!user){
        res.json({ success :false, message :'user not found'})
    }
    res.json({ success :true,

            userData :{
                name:user.name,
                isAccountVerified: user.isAccountVerified,
            }

    });
} catch (error) {
    res.json({ success :false, message :error.message})
}

}