"use client"

import React, { useEffect } from 'react'
import LoginForm from "../../../../features/auth/components/login/LoginForm"
import SignupLeft from "../../../../features/auth/components/signup/SignupLeft"
import { useDispatch, useSelector } from 'react-redux'
import { setClear } from '../../../../features/redux/slice/authSlice'

const page = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.Auth);

  console.log(user)
  useEffect(() => {
    if (!user) {
      dispatch(setClear(null));
    }
  }, [dispatch, user]);

  return (
    <div className='w-full min-h-screen text-white  '>
      <div className='w-full md:flex bg-white overflow-hidden '>
        <SignupLeft />
        <LoginForm />
      </div>
    </div>
  )
}

export default page
