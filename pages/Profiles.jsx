import React, { useContext, useEffect, useState } from 'react'
import CreateProfile from '../components/forms/createProfile'
import { DataContext } from '../store/GlobalState';
import { useRouter } from 'next/router';
export default function Test() {
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const [userName, setUserName] = useState("");
  const router = useRouter();

  useEffect(() => {
    const user = sessionStorage.getItem('user')
    if (!user) {
      router.push('/Admin');
    }
    //  else {
    //   if (auth.user && auth.user.name) {
    //     setUserName(auth.user.name);
    //   }
    // }
  }, [auth, router]);
  return (
    <div>
        <CreateProfile />
    </div>
  )
}
