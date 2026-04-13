import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'faq'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function Faq(props) {
	const [Page, setPage] = useState(props.data)
  
  return (
    <main className='flora-full-container page-content'>
		<div className='static-content-page faq-page-content' />
		{/* Additional FAQ content */}
		<section style={{ marginTop: "20px", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
			<h2 style={{ color: "#2c3e50" }}>Frequently Asked Questions</h2>
			<ul style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				<li><strong>What is your return policy?</strong> We offer a 30-day return policy for unused and unopened items.</li>
				<li><strong>Do you ship internationally?</strong> Yes, we ship to select countries. Please check our shipping policy for more details.</li>
				<li><strong>How can I contact customer support?</strong> You can reach us via email at support@floraindia.com or call us at +91-9347465441.</li>
				<li><strong>Are your products eco-friendly?</strong> Yes, we prioritize sustainability and ensure our products are environmentally friendly.</li>
			</ul>
		</section>
    </main>
  )
}

export default  Faq