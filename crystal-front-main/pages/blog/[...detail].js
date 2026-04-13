import React, { useState }  from 'react'
import axiosInstance from "@/axiosConfig";
import { useEffect } from 'react';
import ApiBaseUrl from '../../config';
import { useRouter } from 'next/router';
import Head from 'next/head';
import he from 'he';
import cheerio from 'cheerio';

export const getServerSideProps=async(context)=>{
  const Response = await axiosInstance.get('/GetCategoryBlogs')
  const Response3 = await axiosInstance.get('/LatestFiveBlogs')
  let Response2
  try {
     Response2 = await axiosInstance.post('/getOneBlog',{blog_id:context.query.detail[0]})
  } catch (error) {
    
  }

  return{ 
           props:{data:Response.data.data,Response2:Response2?.data ? Response2?.data : null, LatestBlogs:Response3.data.data}
  }
}
const stripHtmlTags = (htmlString) => {
  const $ = cheerio.load(htmlString);
  return $.text();
};
function Blog(props) {
  
  const router = useRouter()
  
  const blogPostSchema = (blog) => {
    return {
      __html: `
        {
          "@context": "http://schema.org",
          "@type": "BlogPosting",
          "@id": "https://www.seacatchindia.com${router.asPath}",
          "author": {
            "@type": "Person",
            "name": "${blog.chefName}",
            "url": ""
          },
          "headline": "${blog.title}",
          "description": "${blog.meta_desc}",
          "datePublished": "${blog.date}",
          "dateModified": "${blog.created_at}",
          "image": {
            "@type": "ImageObject",
            "url": "${ApiBaseUrl}/upload/${blog.banner}",
            "width": 800,
            "height": 600
          },
          "publisher": {
            "@type": "Organization",
            "name": "seacatchindia",
            "logo": {
              "@type": "ImageObject",
              "url": "https://www.seacatchindia.com/img/new-logo.png",
              "width": 200,
              "height": 50
            }
          },
          "mainEntityOfPage": "https://www.seacatchindia.com${router.asPath}",
          "articleBody": "${he.escape(stripHtmlTags(blog.description1))}",
          "keywords": "${blog.tags}"
        }
      `
    };
  };
  

  function slugify(str) {
    return str
      .toLowerCase()
      .replace(/\s+/g, '-') // Replace spaces with -
      .replace(/[^\w-]+/g, '') // Remove non-word characters (except -)
      .replace(/--+/g, '-'); // Replace multiple - with a single -
  }
	const [Catagories, setCatagories] = useState(props.data)
	const [BlogData, setBlogData] = useState([])
	const [SingleBlogData, setSingleBlogData] = useState([])
	const [Tittlee, setTittlee] = useState('')
  useEffect(()=>{
    if(props.data.filter((cc)=>cc.slug == router.query.detail[0]).length > 0){
      setBlogData(props.data.filter((cc)=>cc.slug == router.query.detail[0])[0].blogData)
      setTittlee(props.data.filter((cc)=>cc.slug == router.query.detail[0])[0].name)
    } else if(props.Response2){
      setSingleBlogData(props.Response2.data)
      setTittlee(props.Response2.data.title)
    } else{
      router.push('/404')
    }
  },[])


  return (
    <>
    <Head>{SingleBlogData && <>
           <title>{SingleBlogData?.meta_title}</title>
           <meta name="title" content={SingleBlogData?.meta_title}/>
           <meta name="description" content={SingleBlogData?.meta_desc}/>
    </>
      }
          
      {props.Response2 && <script type="application/ld+json" dangerouslySetInnerHTML={blogPostSchema(props.Response2.data)} />}
    </Head>
    {BlogData?.length > 0 ? 
    
   <main className='page-content'>
    <div className="flora-full-container ">
    <nav aria-label="breadcrumb breadcrumb-gap-top">
    <ol class="breadcrumb">
      <li class="breadcrumb-item"><a href="/">Home</a></li>
      <li class="breadcrumb-item custom-breadcrumb-item"><a href="/blog">Blog</a></li>
      <li class="breadcrumb-item custom-breadcrumb-item active" aria-current="page">{Tittlee}</li>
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
              BlogData.map((cc, index)=>{
                return   <div className='blog-list flora-row' key={index}>
                <div class="blog-figure">
                  <a href={`/blog/${cc.slug}`}><img src={`${ApiBaseUrl}/upload/${cc.banner}`} /></a>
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
                    <a href={`/blog/${lat.slug}`}><img src={`${ApiBaseUrl}/upload/${lat.banner}`} /></a>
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
  </div></main> : <>
  <div class="flora-full-container">
  <nav aria-label="breadcrumb">
  <ol class="breadcrumb">
      <li class="breadcrumb-item"><a href="/">Home</a></li>
      <li class="breadcrumb-item custom-breadcrumb-item"><a href="/blog">Blog</a></li>
      <li class="breadcrumb-item custom-breadcrumb-item active" aria-current="page">{Tittlee}</li>
    </ol>
  </nav>
</div>
    <div className="flora-full-container ">
      <div className='blog-box'>
      <div className='flora-row'>
        <div className='blog-left'>
          <div className='blog-content-wrp flora-row'>
          <div className='blog-list flora-row blog-detail blog-detail-content-page'>
          <h1 className='blog-title'>{SingleBlogData.title}</h1>
                  <div class="blog-figure">
                    <a href={`/blog/${SingleBlogData.slug}`}><img src={`${ApiBaseUrl}/upload/${SingleBlogData.banner}`} /></a>
                  </div>
                  <div class="blog-text-box">
                    <div className='blog-content'>
                        
                        <div className='post-info flora-row'>
                          <div className='post-item post-date'>
                            <i class="fa-solid fa-calendar"></i>
                            {SingleBlogData.date && <span>{SingleBlogData.date.slice(0, 10)}</span>}
                          </div>
                          <div className='post-item post-author'>
                          <i class="fa-solid fa-user"></i>
                          <span>{SingleBlogData.chefName}</span>
                          </div>
                          {/* <div className='post-item post-category'>
                            <strong>Categories</strong>
                            <span>Occasion</span>
                          </div> */}
                         
                          
                        </div>
                        <div className='post-detail-bottom'>
                        <div dangerouslySetInnerHTML={{ __html: SingleBlogData.description1}} />
                          </div>
                        <div className='post-tag'>
                            <strong>Tag</strong>
                            {SingleBlogData?.tags && SingleBlogData.tags.map((ccc)=>{
                              return <a href={`/blog/tag/${slugify(ccc)}`}>{ccc}</a>
                          })}
                          </div>
                    </div>
                  </div>
              </div>
              
             
              
             
              
              
              
              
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
                    <a href={`/blog/${lat.slug}`}><img src={`${ApiBaseUrl}/upload/${lat.banner}`} /></a>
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
    </>}
    </>
    


  )
}

export default Blog
