import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    // const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:context.query.page})
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'serviceable-pincodes'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function CustomPage(props) {
	const [Page, setPage] = useState(props.data)
    
  return (
    <main className='flora-full-container page-content'>
	<div className='static-content-page serviceable-pincode' dangerouslySetInnerHTML={{ __html: Page.detail }} />
    </main>
  )
}

export default CustomPage

