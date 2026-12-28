import React, { useEffect, useState } from 'react';
import NextLink from 'next/link';
import { useRouter } from 'next/router';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { AnimatePresence, motion } from 'framer-motion';
import { useSidebarContext } from '../layout/layout-context';

export interface DrawerSubItem {
   link: string;
   text: string;
}

interface Props {
   icon: React.ReactNode;
   title: string;
   items: DrawerSubItem[];
   mini?: boolean;
   onExpandSidebar?: () => void;
}

export const CollapseItems = ({
   icon,
   items,
   title,
   mini = false,
   onExpandSidebar,
}: Props) => {
   const router = useRouter();
   const { setCollapsed } = useSidebarContext();
   const hasActiveChild = items.some((item) => router.pathname === item.link);
   const [open, setOpen] = useState(hasActiveChild);

   useEffect(() => {
      if (hasActiveChild) {
         setOpen(true);
      }
   }, [hasActiveChild]);

   const handleToggle = () => {
      if (mini && onExpandSidebar) {
         onExpandSidebar();
         setOpen(true);
         return;
      }
      setOpen((prev) => !prev);
   };

   const handleLinkClick = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 768) {
         setCollapsed();
      }
   };

   return (
      <div className="w-full">
         <button
            type="button"
            onClick={handleToggle}
            title={mini ? title : undefined}
            aria-expanded={open}
            className={`group w-full flex items-center ${
               mini ? 'justify-center px-2' : 'justify-between px-3'
            } py-2.5 rounded-lg text-[14px] transition-all duration-150 cursor-pointer select-none ${
               hasActiveChild && !open
                  ? 'bg-[#24262c] text-white font-medium'
                  : hasActiveChild
                  ? 'text-white font-medium hover:bg-[#1c1e24]'
                  : 'text-[#9ca3af] hover:bg-[#1c1e24] hover:text-white font-normal'
            }`}
         >
            <div className="flex items-center gap-3 min-w-0">
               <span
                  className={`flex-shrink-0 transition-colors duration-150 ${
                     hasActiveChild ? 'text-white' : 'text-[#8e939e] group-hover:text-white'
                  }`}
               >
                  {icon}
               </span>
               {!mini && <span className="truncate leading-tight">{title}</span>}
            </div>
            {!mini && (
               <ChevronDownIcon
                  className={`w-4 h-4 flex-shrink-0 text-[#8e939e] group-hover:text-white transition-transform duration-200 ${
                     open ? 'rotate-180' : 'rotate-0'
                  }`}
               />
            )}
         </button>

         <AnimatePresence initial={false}>
            {open && !mini && (
               <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.18, ease: 'easeInOut' }}
                  className="overflow-hidden"
               >
                  <div className="mt-1 ml-4 pl-3 border-l border-[#262930] flex flex-col gap-0.5">
                     {items.map((item) => {
                        const isChildActive = router.pathname === item.link;
                        return (
                           <NextLink key={item.link} href={item.link} passHref legacyBehavior>
                              <a
                                 onClick={handleLinkClick}
                                 className={`block px-3 py-2 rounded-lg text-[13px] transition-all duration-150 cursor-pointer truncate ${
                                    isChildActive
                                       ? 'bg-[#24262c] text-white font-medium'
                                       : 'text-[#9ca3af] hover:bg-[#1c1e24] hover:text-white font-normal'
                                 }`}
                              >
                                 {item.text}
                              </a>
                           </NextLink>
                        );
                     })}
                  </div>
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
};
