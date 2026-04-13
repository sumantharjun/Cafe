import Head from 'next/head'
import React, { useState } from 'react'
import axiosInstance from "@/axiosConfig";
import Image from 'next/image';
import HomepageProductSlider from '../src/components/Homepage/HomepageProductSlider'
import HomepageProductGrid from '../src/components/Homepage/HomepageProductGrid'
import HomepageCategoryGrid from '../src/components/Homepage/HomepageCategoryGrid'
export const getServerSideProps=async(context)=>{
console.log('🔵 [SERVER] Fetching homepage data...')
const Response = await axiosInstance.post('/home_page/getAllFrontend')
console.log('🔵 [SERVER] Response received:', Response.data)
console.log('🔵 [SERVER] Number of sections:', Response.data.data?.length)

// Fetch 7 products for the grid section
let gridProducts = []
let gridCategory = []
try {
  const productsResponse = await axiosInstance.post('/user/productfi/getAll', { limit: 7 })
  const productsCategory = await axiosInstance.get('/category/GetAllActive');
  gridProducts = productsResponse.data.data || []
  gridCategory = productsCategory.data.data?.[0] || []
  console.log('🔵 [SERVER] Grid products fetched:', gridProducts.length)
  console.log('🔵 [SERVER] Grid categories fetched:', gridCategory.length)
} catch (error) {
  console.error('🔴 [SERVER] Error fetching grid products:', error)
}

return{
props:{
  data:Response.data.data,
  gridProducts: gridProducts,
  gridCategory: gridCategory
}
}
}

function index(props) {
console.log('props',props)
const [section, setSection] = useState(props.data.filter((cur)=>cur.status))

// Create a section object for the static product grid
const gridSection = {
  section_name: "Our Products",
  heading: "Our Products",
  products: props.gridProducts || [],
  section_type: "Product Grid"
}
const gridCatSection = {
  section_name: "Our Categories",
  heading: "Our Categories",
  gridCategory: props.gridCategory || [],
  section_type: "Category Grid"
}
console.log(props)
return (
<>
<Head>
<meta name="robots" content="INDEX,FOLLOW"/>
<meta name="description" content=""/>
<meta name="title" content="seacatchindia"/>
<title>seacatchindia</title>
<meta name="keywords" content="seacatchindia"/>
</Head>
<main className="page-content">
{section.map((sec)=>{
	let section_class=(sec.section_name.split(' ')).join('-')
console.log('section',section)
return (
<React.Fragment key={sec.id || sec.section_name}>
{sec.section_type == "Rich Text" ? <div className={`${section_class}`} dangerouslySetInnerHTML={{ __html: sec.content }} /> : <HomepageProductSlider sec={sec}/>}
</React.Fragment>
)
})}

{gridSection.products.length > 0 && (
  <HomepageProductGrid sec={gridSection}/>
)}

{gridCatSection.gridCategory.length > 0 && (
  <HomepageCategoryGrid gridCatSection={gridCatSection}/>
)}

{/* <div className="all-products-btn-container">
  <a href="/all-products" className="all-products-btn">
    <span>View All Products</span>
    <i className="fa-solid fa-arrow-right"></i>
  </a>
</div> */}
</main>
</>
)
}
export default index

