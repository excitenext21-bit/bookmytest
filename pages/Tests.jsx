import React, { useContext, useEffect, useState } from 'react'
import CreateTest from '../components/forms/createTest'
import { useRouter } from 'next/router';
import { DataContext } from '../store/GlobalState';
import Logout from './Logout';

export default function Test() {
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [userName, setUserName] = useState("");
  const router = useRouter();

  useEffect(() => {
    
    const user = sessionStorage.getItem('user')
    if (!user) {
      router.push("/Admin");
    }

  }, [auth, router]);

  return (
    <div>
      <CreateTest />
    </div>
  )
}
