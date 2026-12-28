import React, { useContext, useEffect } from 'react'
import CreatePackage from '../components/forms/createPackage'
import { DataContext } from '../store/GlobalState';
import { useRouter } from 'next/router';
import Logout from './Logout';

export default function Test() {
  const { state, dispatch } = useContext(DataContext);
  const { auth } = state;
  const router = useRouter();

  useEffect(() => {
    const user = sessionStorage.getItem('user')
    if (!user ) {
      router.push("/Admin");
    } 
  }, [auth]);
  return (
    <div>
      <CreatePackage />
    </div>
  )
}
