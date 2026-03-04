import React, { useContext } from 'react'
import { assets } from '../assets/assets'
import { AppContent } from '../context/AppContext'

const Header = () => {

    const {userData} =useContext(AppContent);
    console.log("🧠 Header userData:", userData);
    return (
        <div className='flex flex-col items-center mt-20 px-4 text-center text-gray-800'>
            <img src={assets.header_img} alt="" className='w-36 h-36 mb-6  rounded-full' />

            <h1 className='flex items-center gap-2 text-xl sm:text-3xl nb-2 font-medium'> Hey {userData ? userData.name : "Developer"}!


                <img className='w-8 aspect-square ' src={assets.hand_wave} alt="" />

            </h1>


            <h2 className='text-3xl sm:text-5xl font-semibold mb-4 '>Welcome to MERN-AUTH-Proj</h2>
            <p className='max-w-md'>MERN Auth is a user authentication system built with MongoDB, Express, React, and Node.js.
                It allows users to register, login, and access protected routes securely using JWT.</p>
            <button className='border border-gray-500 rounded-full px-8 py-2.5 hover:bg-gray-100 transition-all mt-4.5'>Get Started</button>
        </div>
    )
}

export default Header