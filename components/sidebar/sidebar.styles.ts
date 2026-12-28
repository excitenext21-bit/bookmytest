import { styled } from '@nextui-org/react';

export const SidebarWrapper = styled('div', {
   backgroundColor: '#141518',
   color: '#e5e7eb',
   transition: 'transform 0.2s ease, width 0.2s ease',
   height: '100%',
   position: 'fixed',
   transform: 'translateX(-100%)',
   width: '252px',
   flexShrink: 0,
   zIndex: '202',
   overflowY: 'auto',
   overflowX: 'hidden',
   '&::-webkit-scrollbar': {
      display: 'none',
   },
   borderRight: '1px solid #23252a',
   display: 'flex',
   flexDirection: 'column',
   padding: '16px 12px',
   '@md': {
      marginLeft: '0',
      display: 'flex',
      position: 'sticky',
      top: 0,
      height: '100vh',
      transform: 'translateX(0)',
   },
   variants: {
      collapsed: {
         true: {
            display: 'flex',
            marginLeft: '0',
            transform: 'translateX(0)',
         },
      },
      mini: {
         true: {
            '@md': {
               width: '76px',
               padding: '16px 10px',
            },
         },
      },
   },
});

export const Overlay = styled('div', {
   backgroundColor: 'rgb(15 23 42 / 0.45)',
   position: 'fixed',
   inset: 0,
   zIndex: '201',
   transition: 'opacity 0.3s ease',
   opacity: 1,
   '@md': {
      display: 'none',
      zIndex: 'auto',
      opacity: 0,
   },
});

export const Header = styled('div', {
   display: 'flex',
   alignItems: 'center',
   justifyContent: 'space-between',
   padding: '4px 6px 16px 6px',
});

export const Body = styled('div', {
   display: 'flex',
   flexDirection: 'column',
   gap: '4px',
   marginTop: '4px',
   flex: 1,
});

export const Footer = styled('div', {
   display: 'flex',
   flexDirection: 'column',
   gap: '4px',
   paddingTop: '12px',
   borderTop: '1px solid #23252a',
});

export const Sidebar = Object.assign(SidebarWrapper, {
   Header,
   Body,
   Overlay,
   Footer,
});
