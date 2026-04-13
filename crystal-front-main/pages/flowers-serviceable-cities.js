import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'flowers-serviceable-cities'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function CareForTips(props) {
	const [Page, setPage] = useState(props.data)
 
  return (
    <main className='flora-full-container page-content'>
	<div className='static-content-page' dangerouslySetInnerHTML={{ __html: Page.detail }} />
  </main>
 
  )
}

export default CareForTips