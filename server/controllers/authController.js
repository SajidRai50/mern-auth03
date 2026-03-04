import bcrypt from "bcryptjs";
import jwt from 'jsonwebtoken'
import userModel from "../models/userModel.js";
import transporter from "../config/nodeMailer.js";


//.......Rigisterion...........
export const register = async (req, res) => {

    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.json({ success: false, message: 'Missing details' })
    };

    try {
        const existingUser = await userModel.findOne({ email })
        if (existingUser) {
            return res.json({ success: false, message: 'User Already Exist ,try new email' })
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new userModel({ name, email, password: hashedPassword })

        await user.save();


        //........jwt Register............
        const token = jwt.sign({ id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        //............NodeMailer.............

        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: email,
            subject: 'WELCOME TO CODEEND',
            text: `Welcome ,ur acc has been created with email id: ${email}`
        }
        try {

            await transporter.sendMail(mailOptions);

            console.log("Mail sent successfully");

        } catch (error) {

            console.log("Mail error:", error);

        }


        return res.json({ success: true, message: 'Successfully registered' })

    } catch (error) {
        res.json({ success: false, message: error.message })
    }
};


//......LOGIN.........
export const login = async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.json({ success: false, message: 'Email and Password are required' })
    };

    try {
        const user = await userModel.findOne({ email })
        if (!user) {
            return res.json({ success: false, message: 'Invalid email' })
        }

        const isMatch = await bcrypt.compare(password, user.password)

        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid password' })
        }

        //........jwt for LOgin............
        const token = jwt.sign({ id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({ success: true, message: 'Successfully logged in' })



    } catch (error) {
        res.json({ success: false, message: error.message })
    }
};


//.......Logout......

export const logout = async (req, res) => {


    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });
        return res.json({ success: true, message: "logout" })
    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
};

//..............sendverifyOTP.........


// export const sendVerifyOtp = async (req, res) => {
//     try {
//         const {userId }= req.body;
//         const user = await userModel.findById(userId);
//         if (user.isAccountVerified) {
//            return  res.json({ success: false, message: "acc already verified" })
//         }
//         const otp = String(Math.floor(100000 + Math.random() * 900000));

//         user.verifyOtp = otp;
//         user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

//         await user.save();
//         const mailOptions = {
//             from: process.env.SENDER_EMAIL,
//             to: user.email,
//             subject: 'verify otp',
//             text: `ur OTP IS: ${otp}`
//         }
//         await transporter.sendMail(mailOptions);
//          res.json({ success: true, message: "OTP has been sent" })





//     } catch (error) {
//          res.json({ success: false, message: error.message })
//     }
// };



export const sendVerifyOtp = async (req, res) => {
  try {

    const userId = req.userId; // ✅ FIXED

    const user = await userModel.findById(userId);

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    if (user.isAccountVerified) {
      return res.json({ success: false, message: "Account already verified" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));

    user.verifyOtp = otp;
    user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

    await user.save();

    const mailOptions = {
      from: process.env.SENDER_EMAIL,
      to: user.email,
      subject: "Verify OTP",
      text: `Your OTP is: ${otp}`
    };

    await transporter.sendMail(mailOptions);

    return res.json({ success: true, message: "OTP has been sent" });

  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};



//..............verify Email.............


export const verifyEmail = async (req, res) => {

//   DEBUG LINES
    console.log("BODY:", req.body);
    console.log("USERID:", req.userId);
    const userId = req.userId;   // ✅ get from middleware
  const { otp } = req.body;


    if ( !otp) {
        return res.json({ success: false, message: 'missing details & otp req' });

    }

    try {
        const user = await userModel.findById(userId);
        if (!user) {
            return res.json({ success: false, message: 'user not found' });

        }
        if (user.verifyOtp === '' || user.verifyOtp !== otp) {

        // if (String(user.verifyOtp) !== String(otp))
        // {
            return res.json({ success: false, message: 'Invailed Otp' });

        }
        if (user.verifyOtpExpireAt < Date.now()) {
            return res.json({ success: false, message: 'otp expired' });

        }

        user.isAccountVerified = true;
        user.verifyOtp = '';
        user.verifyOtpExpireAt = 0;
        await user.save();
        return res.json({ success: true, message: 'email verified succesfully' });

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }


}


//..............isAuthenticated..........



export const isAuthenticated = async (req, res) => {

    try {
        return res.json({ success: true })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}


//..............Send Reset password OTP...........

export const sendResetOtp = async (req, res) => {

    const { email } = req.body;
    if (!email) {
        return res.json({ success: false, message: 'email required' })
    }

    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'user not found' })
        }
        const otp = String(Math.floor(100000 + Math.random() * 900000));

        user.resetOtp = otp;
        user.resetOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000;

        await user.save();
        const mailOptions = {
            from: process.env.SENDER_EMAIL,
            to: user.email,
            subject: 'Reset password OTP.',
            text: `Reset password OTP is: ${otp}`
        }
        await transporter.sendMail(mailOptions);
        return res.json({ success: true, message: "Reset password OTP. has been sent" })


    } catch (error) {
        return res.json({ success: false, message: error.message })
    }


}


//...........reset password............

export const resetPassword = async (req, res) => {

    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
        return res.json({ success: false, message: 'email,otp  and new Password are required' })
    }
    try {
        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'user  not found' })
        }

        if (user.resetOtp === '' || user.resetOtp !== otp) {

            return res.json({ success: false, message: 'Invailed OTP' })
        }

        if (user.resetOtpExpireAt < Date.now) {

            return res.json({ success: false, message: 'Expired OTP' })
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        user.resetOtp = '';
        user.resetOtpExpireAt = 0;

        await user.save();


        return res.json({ success: false, message: 'new password has been set' })

    } catch (error) {
        return res.json({ success: false, message: error.message })
    }
}