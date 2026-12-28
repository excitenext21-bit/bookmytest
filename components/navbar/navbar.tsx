import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import logo from '../../pages/public/logosm.png';
import { Box } from '../styles/box';
import { BurguerButton } from './burguer-button';

interface Props {
   children: React.ReactNode;
}

export const NavbarWrapper = ({ children }: Props) => {
   const [userName, setUserName] = useState('');

   useEffect(() => {
      const storedUser = sessionStorage.getItem('user');
      if (storedUser) {
         try {
            const user = JSON.parse(storedUser);
            setUserName(user.userName || '');
         } catch {
            // ignore parse errors
         }
      }
   }, []);

   const initial = (userName || 'A').charAt(0).toUpperCase();

   return (
      <Box
         css={{
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            flex: '1 1 auto',
            overflowY: 'auto',
            overflowX: 'hidden',
         }}
      >
         <nav className="flex items-center justify-between bg-white border-b border-[#eaecf0] px-5 md:px-8 py-3">
            <div className="flex items-center gap-3 min-w-0">
               <div className="lg:hidden">
                  <BurguerButton />
               </div>
               <Image
                  alt="Book My Test"
                  src={logo}
                  className="h-auto flex-shrink-0"
                  width={36}
                  height={36}
               />
               <span className="font-semibold text-base md:text-lg text-[#111827] tracking-tight truncate">
                  Book My Test - Admin Dashboard
               </span>
            </div>

            <div className="flex items-center gap-2.5 flex-shrink-0">
               <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#f4f5f9] border border-[#eaecf0]">
                  <span className="w-6 h-6 rounded-full bg-[#18181b] text-white text-xs font-semibold flex items-center justify-center">
                     {initial}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-[#374151] capitalize">
                     {userName || 'Admin'}
                  </span>
               </div>
            </div>
         </nav>
         {children}
      </Box>
   );
};
