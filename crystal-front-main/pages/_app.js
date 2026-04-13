
import '@/styles/globals.css'
import Head from 'next/head'
import Router, { useRouter } from 'next/router'
import { useEffect } from 'react'
import Footer from '../src/components/footer'
import Header from '../src/components/header'

export default function App({ Component, pageProps }) {
  const router = useRouter()
  // useEffect(() => {
  //   const script = document.createElement('script');
  //   script.async = true;
  //   script.src = 'https://embed.tawk.to/5c2725ce82491369ba9fd7b6/default';
  //   script.charset = 'UTF-8';
  //   script.setAttribute('crossorigin', '*');
  //   document.head.appendChild(script);

  //     window.dataLayer = window.dataLayer || [];
  //     function gtag() {
  //       window.dataLayer.push(arguments);
  //     }
  //     gtag('js', new Date());
  //     gtag('config', 'G-LK4JLESVFV');
      
  //   return () => {
  //     document.head.removeChild(script);
  //   };
  // }, []);
  useEffect(()=>{
if(typeof document !=='undefined'){
  $("#home-seo-btn").click(function () {
    $("#home-seo-content-1").toggleClass("highlight");
    $("#home-seo-btn").hide();  // Hide "Read More..."
    $("#home-seo-btn-less").show();  // Show "Read Less..."
  });

  $("#home-seo-btn-less").click(function () {
    $("#home-seo-content-1").toggleClass("highlight");
    $("#home-seo-btn-less").hide();  // Hide "Read Less..."
    $("#home-seo-btn").show();  // Show "Read More..."
  });

  $("#cat-seo-btn").click(function () {
    $("#cat-pg-seo").toggleClass("highlight");
    $("#cat-seo-btn").hide();  // Hide "Read More..."
    $("#cat-seo-btn-less").show();  // Show "Read Less..."
  });

  $("#cat-seo-btn-less").click(function () {
    $("#cat-pg-seo").toggleClass("highlight");
    $("#cat-seo-btn-less").hide();  // Hide "Read Less..."
    $("#cat-seo-btn").show();  // Show "Read More..."
  });

    // Handle accordion item click events
    $('.btn-header-link').on('click', function (e) {
      e.preventDefault();
      const targetId = $(this).attr('data-target');
      const headerElement = $(`[data-target="${targetId}"]`);
      if ($(headerElement).hasClass('new-class')) {
        headerElement.removeClass('new-class'); // Remove the old class
      } else {
        headerElement.addClass('new-class'); // Add the old class
      }
      $(targetId).collapse('toggle');
    });
	// Removed .occasion-slider slick initialization - handled by react-slick in HomepageProductSlider component
    if ($('.home-category-slider').length > 0) {
    $('.home-category-slider').slick({
      dots: false,
      arrows:true,
      speed: 100,
      slidesToShow: 6,
      slidesToScroll: 3,
    
    
      autoplay: true,
      
      responsive: [

        {
          breakpoint: 1601,
          settings: {
            slidesToShow: 5,
            slidesToScroll: 2,
            infinite: true,
             dots: false
          }
        },
     
      {
        breakpoint: 1281,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 2,
          infinite: true,
           dots: false
        }
      },
      
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 1
        }
      },
     

    {
        breakpoint: 576,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 1
        }
      },
    
    
    ]

      });
    }
    if ($('.category-slider').length > 0) {
      $('.category-slider').slick({
        dots: false,
        arrows:true,
        speed: 200,
        slidesToShow: 6,
        slidesToScroll: 3,
        centerMode: true,
      
        autoplay: true,
        
        responsive: [
        {
          breakpoint: 1601,
          settings: {
            slidesToShow: 5,
            slidesToScroll: 2,
            infinite: true,
            dots: false
          }
        },
        {
          breakpoint: 1200,
          settings: {
            slidesToShow: 4,
            slidesToScroll: 2,
            infinite: true,
            dots: false
          }
        },
        {
          breakpoint: 992,
          settings: {
            slidesToShow: 3,
            slidesToScroll: 1
          }
        },
       
      {
          breakpoint: 576,
          settings: {
            slidesToShow: 2,
            slidesToScroll: 1
          }
        },
      
      
      ]

        });
    }
    if ($('.category-relation-product').length > 0) {
        $('.category-relation-product').slick({
          dots: false,
          arrows:true,
          speed: 100,
          slidesToShow: 6,
          slidesToScroll: 3,
          centerMode: true,
        
          autoplay: true,
          
          responsive: [
          {
            breakpoint: 1601,
            settings: {
              slidesToShow: 5,
              slidesToScroll: 2,
              infinite: true,
              dots: false
            }
          },
          
          {
            breakpoint: 1200,
            settings: {
              slidesToShow: 4,
              slidesToScroll: 1
            }
          },
        {
            breakpoint: 992,
            settings: {
              slidesToShow: 3,
              slidesToScroll: 1
            }
          },
          {
            breakpoint: 576,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 1
            }
          },
        
        
        ]

          });
    }






    if ($('.full-width-slider').length > 0) {
      $('.full-width-slider').slick({
        dots: true,
        arrows:false,
        centerMode: true,
        speed: 200,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,


        });
    }
        $(document).ready(function(){
          $(".mobile-icon").click(function(){
      
          $(this).toggleClass("mobile-icon-open");
          });
        });
        $('.mobile-close').click(function() {
          $(".mobile-icon").toggleClass('mobile-icon-open');
          $('.mobile-close').removeClass('nav-close');
          
          
        });
       
        $('.mobile-icon').click(function() {
           $('.mobile-icon').removeClass('mobile-icon-open');
          
          $('.mobile-close').addClass('nav-close');
        });
        $(document).ready(function(){
          $('.arrow-visa').click(function(){
          $(this).parent().siblings().find('.arrow-visa').removeClass('sublink-open');
          var addclass = $(this).toggleClass('sublink-open');
          });
          });      
}
  },[])

  const generateBreadcrumbs = () => {
    const pathSegments = router.asPath.split('/').filter(Boolean);
    let breadcrumbList = pathSegments.map((segment, index) => {
      if(index == (pathSegments.length -1)){
        return {
          '@type': 'ListItem',
          position: index + 2,
          name: segment.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
        }
      } else{
        return {
          '@type': 'ListItem',
          position: index + 2,
          name: segment.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
          item: `https://www.seacatchindia.com/${pathSegments.slice(0, index + 1).join('/')}`,
        }
      }
    });
    breadcrumbList = [{
      '@type': 'ListItem',
      position: 1,
      name: "Home",
      item: `https://www.seacatchindia.com`,
    },...breadcrumbList]
    // breadcrumbList.pop();

    return breadcrumbList;
  };

  const breadcrumbs = generateBreadcrumbs();
  return (
  <>
  <Head>
    
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js" integrity="sha512-v2CJ7UaYy4JwqLDIrZUI/4hqeoQieOmAZNXBeQyjo21dadnwR+8ZaIJVT8EE2iyI61OV8e6M8PP2/4hpQINQ/g==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.2/css/all.min.css" integrity="sha512-z3gLpd7yknf1YoNbCzqRKc4qyor8gaKU1qmn+CShxbuBusANI9QpRohGBreCFkKxLhei6S9CQXFEbbKuqLg0DA==" crossorigin="anonymous" referrerpolicy="no-referrer" />
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-4bw+/aepP/YC94hEpVNVgiZdgIC5+VKNBQNGCHeKRQN+PtmoHDEXuppvnDJzQIu9" crossorigin="anonymous"></link>
  <script defer src="https://cdn.jsdelivr.net/npm/bootstrap@5.2.1/dist/js/bootstrap.min.js" integrity="sha384-cuYeSxntonz0PPNlHhBs68uyIAVpIIOZZ5JqeqvYYIcEL727kskC66kF92t6Xl2V" crossorigin="anonymous"></script>
  <script defer src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.1/dist/js/bootstrap.bundle.min.js" integrity="sha384-HwwvtgBNo3bZJJLYd8oVXjrBZt8cqVSpeBNS5n7C8IVInixGAoxmnlMuBnhbgrkm" crossorigin="anonymous"></script>
  <script defer src="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.8.1/slick.min.js" integrity="sha512-XtmMtDEcNz2j7ekrtHvOVR4iwwaD6o/FUJe6+Zq+HgcCsk3kj4uSQQR8weQ2QVj1o0Pk6PwYLohm206ZzNfubg==" crossorigin="anonymous" referrerpolicy="no-referrer"></script>
  <link rel="stylesheet" type="text/css" charset="UTF-8" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick.min.css"/>
<link rel="stylesheet" type="text/css" href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick-theme.min.css"/>
<meta name="robots" content="INDEX,FOLLOW"></meta>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1.0, user-scalable=no"></meta>
<noscript><img height="1" width="1" style={{display:"none"}}src="https://www.facebook.com/tr?id=980236059127240&ev=PageView&noscript=1"/></noscript>
<meta name="google-site-verification" content="2jFqasP6vzqVGOZyUpRwYCL8MwwOU-vnS8wN0-QCu_U"></meta>
{/* <link rel="icon" type="image/x-icon" href="/favicon-16x16.png"></link>
<link rel="shortcut icon" type="image/x-icon" href="/favicon-16x16.png"></link> */}
<link rel="canonical" href={`https://www.seacatchindia.com${router.asPath.includes('?') ? router.asPath.split('?').slice(0, -1).join('').toLowerCase() : router.asPath.toLowerCase()}`} />

      
  </Head>
  {/* {/ <TawkToWidget/> /} */}
  <div className="page-wrapper">
    <Header/>
  <Component {...pageProps} />
  <Footer/>
  {/* {/ <script async="" charset="UTF-8" src="https://embed.tawk.to/_s/v4/app/6579dd43930/languages/en.js"></script> /} */}

  </div>


  </>)
}
