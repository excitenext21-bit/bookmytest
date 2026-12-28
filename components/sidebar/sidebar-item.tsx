import NextLink from 'next/link';
import React from 'react';
import { useSidebarContext } from '../layout/layout-context';

interface Props {
   title: string;
   icon: React.ReactNode;
   isActive?: boolean;
   href?: string;
   mini?: boolean;
}

export const SidebarItem = ({ icon, title, isActive, href = '', mini = false }: Props) => {
   const { setCollapsed } = useSidebarContext();

   const handleClick = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
         setCollapsed();
      }
   };

   return (
      <NextLink href={href} passHref legacyBehavior>
         <a
            onClick={handleClick}
            title={mini ? title : undefined}
            className={`group flex items-center ${
               mini ? 'justify-center px-2' : 'gap-3 px-3'
            } py-2.5 rounded-lg text-[14px] transition-all duration-150 cursor-pointer select-none ${
               isActive
                  ? 'bg-[#24262c] text-white font-medium shadow-sm'
                  : 'text-[#9ca3af] hover:bg-[#1c1e24] hover:text-white font-normal'
            }`}
         >
            <span
               className={`flex-shrink-0 transition-colors duration-150 ${
                  isActive ? 'text-white' : 'text-[#8e939e] group-hover:text-white'
               }`}
            >
               {icon}
            </span>
            {!mini && <span className="truncate leading-tight">{title}</span>}
         </a>
      </NextLink>
   );
};
