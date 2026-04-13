import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";


export const getServerSideProps=async(context)=>{
    const Response = await axiosInstance.post('/admin/page/GetActiveOne',{slug:'terms-and-conditions'})
    return{  
             props:{data:Response.data.data}
    }
  }
 

function TC(props) {
	const [Page, setPage] = useState(props.data)
  
  return (
    <main className='flora-full-container page-content'>
		<div className='static-content-page terms-page' />
		{/* Additional content */}
		<section style={{ marginTop: "20px", padding: "20px", backgroundColor: "#f9f9f9", borderRadius: "8px" }}>
			<h2 style={{ color: "#2c3e50" }}>Terms and Conditions</h2>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				Welcome to CrystalSea! By accessing or using our website, you agree to comply with the following terms and conditions. Please read them carefully.
			</p>
			<h3 style={{ marginTop: "20px" }}>Use of the Website</h3>
			<ul style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6", paddingLeft: "20px" }}>
				<li>You must be at least 18 years old to use our services.</li>
				<li>You agree not to use the website for any unlawful or prohibited activities.</li>
				<li>All information provided must be accurate and up-to-date.</li>
			</ul>
			<h3 style={{ marginTop: "20px" }}>Intellectual Property</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				All content on this website, including text, images, and logos, is the property of CrystalSea and is protected by copyright laws. Unauthorized use is strictly prohibited.
			</p>
			<h3 style={{ marginTop: "20px" }}>Limitation of Liability</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				CrystalSea is not liable for any direct, indirect, or consequential damages arising from the use of our website or services.
			</p>
			<h3 style={{ marginTop: "20px" }}>Changes to Terms</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				We reserve the right to update these terms and conditions at any time. Changes will be effective immediately upon posting on this page.
			</p>
			<h3 style={{ marginTop: "20px" }}>Contact Us</h3>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				If you have any questions about these terms, please contact us at:
			</p>
			<p style={{ fontSize: "14px", color: "#7f8c8d" }}>
				Email: sribhishmaenterprises@gmail.com<br />
				Phone: +91-9347465441
			</p>
		</section>
    </main>
  )
}

export default TC