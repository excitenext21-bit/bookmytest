import * as React from 'react';
import {ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
 
export const Toast = ({autoClose}) => {
  return (
    <>
      <ToastContainer autoClose={autoClose ? autoClose : 1000} draggablePercent={60}/>
    </>
  ) ;
};

export const successToast = (message,autoClose) =>(
    toast.success(message,{
        position:toast.POSITION.TOP_RIGHT,
        autoClose: autoClose ? autoClose : 1000,
         theme: "light",
    })
);
export const errorToast = (message,autoClose) =>(
    toast.error(message,{
        position:toast.POSITION.TOP_RIGHT,
        autoClose: autoClose ? autoClose : 1000,
         theme: "light",
    })
);
export const warningToast = (message,autoClose) =>(
    toast.warning(message,{
        position:toast.POSITION.TOP_RIGHT,
        autoClose: autoClose ? autoClose : 1000,
         theme: "colored",
    })

); 
// export const sweetalert = (message)=>(
//   Swal.fire(message,{
//     title: "Are you sure?",
//     text: "You won't Delete this Test!",
//     icon: "warning",
//     showCancelButton: true,
//     confirmButtonColor: "#3085d6",
//     cancelButtonColor: "#d33",
//     confirmButtonText: "Yes, delete it!"
//   })
  