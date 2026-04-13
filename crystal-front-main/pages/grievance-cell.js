
import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'grievance-cell'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function GrievanceCell(props) {
	const [Page, setPage] = useState(props.data)
  
    
  return (
    <main className='flora-full-container page-content'>
	<div className='static-content-page' dangerouslySetInnerHTML={{ __html: Page.detail }} />
 </main>
  )
}

export default  GrievanceCell