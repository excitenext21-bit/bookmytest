import React, { useContext, useEffect } from 'react'
import CreateLandingPage from '../components/forms/createLandingPage'
import { DataContext } from '../store/GlobalState';
import { useRouter } from 'next/router';
export default function Test() {
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const router = useRouter();

  useEffect(() => {
    const user = sessionStorage.getItem('user')
    if (!user) {
      router.push('/Admin');
    }
    // else {
    //   if (auth.user && auth.user.name) {
    //     setUserName(auth.user.name);
    //   }
    // }
  }, [auth, router]);
  return (
    <div>
      <CreateLandingPage />
    </div>
  )
}
