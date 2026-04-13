import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";



 

function DeliveryInformation(props) {
	const [Page, setPage] = useState(props.data)
  console.log(props)
    
  return (
    <main className='flora-full-container page-content'>
		<div className='static-content-page'/>
		{/* Additional content */}
         		<section style={{ marginTop: "20px", padding: "20px", backgroundColor: "#eef9f3", borderRadius: "8px" }}>
			<h2 style={{ color: "#2c3e50" }}>Additional Delivery Information</h2>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				We are committed to ensuring your orders are delivered on time and in perfect condition. Here are some additional details:
			</p>
			<ul style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				<li>Delivery is available across most regions. Some remote areas may have longer delivery times.</li>
				<li>Orders placed before 2 PM are processed on the same day.</li>
				<li>In case of delays, our team will notify you promptly.</li>
			</ul>
			<p style={{ fontSize: "14px", color: "#7f8c8d", lineHeight: "1.6" }}>
				If you have any questions or concerns about your delivery, please contact our customer support team. We are here to help!
			</p>
		</section>
    </main>
  )
}

export default DeliveryInformation