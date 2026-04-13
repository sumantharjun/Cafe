import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    // const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:context.query.page})
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'privacy-policy'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function CustomPage(props) {
	const [Page, setPage] = useState(props.data)
    
  return (
    <main className='flora-full-container page-content'>
		<div className='static-content-page privacy-policy-page' />
		{/* Additional content */}
		<section style={{ marginTop: "20px", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
			<h2 style={{ color: "#2c3e50" }}>Your Privacy Matters</h2>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				We value your trust and are committed to protecting your personal information. This privacy policy outlines how we collect, use, and safeguard your data.
			</p>
			<h3 style={{ marginTop: "20px" }}>Information We Collect</h3>
			<ul style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6", paddingLeft: "20px" }}>
				<li>Personal details such as name, email, and contact information.</li>
				<li>Payment information for processing transactions.</li>
				<li>Browsing data to improve user experience.</li>
			</ul>
			<h3 style={{ marginTop: "20px" }}>How We Use Your Information</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				Your information is used to:
			</p>
			<ul style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6", paddingLeft: "20px" }}>
				<li>Process orders and provide customer support.</li>
				<li>Send updates about your orders and promotional offers.</li>
				<li>Improve our website and services.</li>
			</ul>
			<h3 style={{ marginTop: "20px" }}>Your Rights</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				You have the right to access, update, or delete your personal information. To exercise these rights, please contact us at privacy@floraindia.com.
			</p>
			<h3 style={{ marginTop: "20px" }}>Contact Us</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				If you have any questions about this privacy policy, please reach out to us at:
			</p>
			<p style={{ fontSize: "14px", color: "#7f8c8d" }}>
				Email: privacy@floraindia.com<br />
				Phone: +91-9347465441
			</p>
		</section>
    </main>
  )
}

export default CustomPage

