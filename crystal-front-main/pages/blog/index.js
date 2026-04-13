import React, { useState }  from 'react'
import axiosInstance from "@/axiosConfig";
import { useEffect } from 'react';
import ApiBaseUrl from '../../config';
import Head from 'next/head';

export const getServerSideProps=async(context)=>{
  const Response = await axiosInstance.get('/GetCategoryBlogs')
  const Response2 = await axiosInstance.get('/getAllBlog',{limit:9})
  const Response3 = await axiosInstance.get('/LatestFiveBlogs')
  return{  
           props:{data:Response.data.data,blogs:Response2.data.data, LatestBlogs:Response3.data.data}
  }
}
function Blog(props) {
	const [Catagories, setCatagories] = useState(props.data)
	const [BlogData, setBlogData] = useState([])
  useEffect(()=>{
setBlogData(props.blogs)
  },[])

// console.log("444444", props.blogs[0].description1)
  return (
    <>
    <Head>
    <title>Explore Floral Trends & Gift Ideas in Our Blogs | seacatchindia</title>
        <meta name="title" content="Explore Floral Trends & Gift Ideas in Our Blogs | seacatchindia" />
        <meta
          name="description"
          content="Explore our blog for the latest trends in flowers, cakes, chocolates and gift hampers. Find thoughtful gift ideas to make every moment special. Know More!"
        />
    </Head>
    <main className='page-content'>
    <div className="flora-full-container ">
    <nav aria-label="breadcrumb">
  <ol class="breadcrumb breadcrumb-gap-top blog-main-breadcrumbs">
      <li class="breadcrumb-item"><a href="/">Home</a></li>
      <li class="breadcrumb-item custom-breadcrumb-item active" aria-current="page">Blog</li>
    </ol>
  </nav>
      <div className='blog-box'>
      <div className='blog-heading'>
        <div class="blog-serch-row flora-row">
        <h1>Our Blogs</h1>
        <div className='blog-search'>
          <form onSubmit={(e)=>{
            e.preventDefault()
            window.location = `/blog/tag/${e.target.elements.searchInput.value}`
          }}>
            <input type="text" placeholder='Search blog' name="searchInput"/>
            <button type='submit'><i class="fa-solid fa-magnifying-glass"></i></button>
          </form>
        </div>
        </div>
      </div>
      
      <div className='flora-row'>
        <div className='blog-left'>
          <div className='blog-content-wrp flora-row'>
            {
              (BlogData.filter((b)=>b.status)).map((cc, index)=>{
                return   <div className='blog-list flora-row' key={index}>
                <div class="blog-figure">
                  <a href={`/blog/${cc.slug}`}><img src={`${ApiBaseUrl}/upload/${cc.banner}`} alt={cc.title} /></a>
                </div>
                <div class="blog-text-box">
                  <div className='blog-content'>
                      <h2 className='blog-title'><a href={`/blog/${cc.slug}`}>{cc.title}</a></h2>
                      <div className='post-info flora-row'>
                        <div className='post-item post-date'>
                          <i class="fa-solid fa-calendar"></i>
                          {cc.date && <span>{cc.date.slice(0, 10)}</span>}
                        </div>
                        {cc.chefName && <div className='post-item post-author'>
                        <i class="fa-solid fa-user"></i>
                         <span>{cc.chefName}</span>
                          
                        </div>}
                        {/* <div className='post-item post-category'>
                          <strong>Categories</strong>
                          <span>Occasion</span>
                        </div> */}
                       
                       
                      </div>
                      <div className='post-detail-bottom'><div dangerouslySetInnerHTML={{ __html: cc.description1.slice(0, 100) + '...'  }} /></div>
                      <div className='read-more'>
                        <a href={`/blog/${cc.slug}`} className='flora-blank-button'>Read More</a>
                      </div>
                      {/* <div className='post-tag'>
                          <strong>Tag</strong>
                          {cc?.tags && cc.tags.map((c)=>{
                              return <a href="#">{c}</a>
                          })}
                        </div> */}
                  </div>
                </div>
            </div>
              })
            //   BlogData.map((cc, index)=>{
            //     return   <div className='blog-list flora-row' key={index}>
            //     <div class="blog-figure">
            //       <a href={`/blog/${cc.slug}`}><img src={`${ApiBaseUrl}/upload/${cc.banner}`} /></a>
            //     </div>
            //     <div class="blog-text-box">
            //       <div className='blog-content'>
            //           <h2 className='blog-title'><a href={`/blog/${cc.slug}`}>{cc.title}</a></h2>
            //           <div className='post-info flora-row'>
            //             <div className='post-item post-date'>
            //               <i class="fa-solid fa-calendar"></i>
            //               {cc.date && <span>{cc.date.slice(0, 10)}</span>}
            //             </div>
            //             {cc.chefName && <div className='post-item post-author'>
            //             <i class="fa-solid fa-user"></i>
            //              <span>{cc.chefName}</span>
                          
            //             </div>}
            //             {/* <div className='post-item post-category'>
            //               <strong>Categories</strong>
            //               <span>Occasion</span>
            //             </div> */}
                       
                       
            //           </div>
            //           <div className='post-detail-bottom'><div dangerouslySetInnerHTML={{ __html: cc.description1.slice(0, 100) + '...'  }} /></div>
            //           <div className='read-more'>
            //             <a href={`/blog/${cc.slug}`} className='flora-blank-button'>Read More</a>
            //           </div>
            //           <div className='post-tag'>
            //               <strong>Tag</strong>
            //               {cc?.tags && cc.tags.map((c)=>{
            //                   return <a href="#">{c}</a>
            //               })}
            //             </div>
            //       </div>
            //     </div>
            // </div>
            //   })
            }             
              
              
              
              
          </div>
        </div>
        <div className='blog-aside'>
            <div className='aside-block aside-category'>
              <h4>Categories</h4>
              <ul>
              {Catagories.map((cc)=>{
                  return <li><a href={`/blog/${cc.slug}`}>{cc.name}</a></li>
                })}
              </ul>
            </div>
            <div className='aside-block aside-recent-post'>
              <h4>Recent Posts</h4>
              <div className="recent-post-box">
                {props.LatestBlogs.map((lat)=>{
                  return  <div className='recent-list flora-row'>
                  <div className='recent-figure'>
                    <a href={`/blog/${lat.slug}`}><img src={`${ApiBaseUrl}/upload/${lat.banner}`}  alt={lat.title}/></a>
                  </div>
                  <div className='recent-text'>
                    <div className='recent-text-inner'>
                    <div className='post-info flora-row'>
                       <div className='recent-content'>
                      <h2><a href={`/blog/${lat.slug}`}>{lat.title}</a></h2>
                    </div>
                        </div>
                        
                    </div>
                  </div>
                </div>
                })}
              </div>
            </div>
        </div>
      </div>
      </div>
  </div>
  </main>
    </>


  )
}

export default Blog
