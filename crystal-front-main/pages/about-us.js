import Head from 'next/head'
import React from 'react'


function AboutUs() {
  const aboutUsContent = `
    <h1>About SeaCatch</h1>
    <p>
      SeaCatch is dedicated to delivering the freshest non-veg items right to your doorstep. Our mission is to provide high-quality seafood and meat products, ensuring taste, nutrition, and convenience for our customers.
    </p>
    <p>
      We offer a wide range of non-veg options, sourced responsibly and delivered with care. Our platform connects food lovers, chefs, and families with the best products available.
    </p>
    <p>
      Join us and experience the difference in quality and service with SeaCatch!
    </p>
  `;

  return (
    <main className='flora-full-container page-content'>
      <div className='static-content-page about-us-page' dangerouslySetInnerHTML={{ __html: aboutUsContent }} />
    </main>
  )
}

export default AboutUs