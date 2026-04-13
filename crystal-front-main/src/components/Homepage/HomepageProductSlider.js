import React from "react";
import Slider from "react-slick";
import ProductCard from "../productCard";
import ApiBaseUrl from "../../../config";
export default function HomepageProductSlider({sec}) {
  var settings = {
    infinite: true,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    centerMode: true,
    autoplaySpeed: 2000,
   className: "hp-product-slider",
    dots: false,
    centerPadding: '0px',
    responsive: [
      {
        breakpoint: 1601,
        settings: {
          slidesToShow: 4,
          slidesToScroll: 1,
          infinite: true,
          dots: false,
          className: "hp-product-slider",
        }
      },


      {
        breakpoint: 1200,
        settings: {
          slidesToShow: 3,
          slidesToScroll: 3,
          infinite: true,
          dots: false,
          className: "hp-product-slider",
        }
      },
      {
        breakpoint: 479,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
          initialSlide: 2,
          className: "hp-product-slider",
        }
      }
    ]
  };

  
  // console.log("98hh", sec)


  return (
    
    <>
<div
  className={`occasion-home-wrp ${sec.section_name}`}
  style={{
    backgroundImage: `url(${sec.background_img})`,
    backgroundRepeat: "no-repeat",
    backgroundSize: "cover",
    backgroundPosition: "center",
  }}
>				<div className="flora-full-container content-width-box featured-flora-box">
					<div className="flora-heading-box">
						<h2>{sec.heading}</h2>
            {sec.view_all_url && 	<a href={sec.view_all_url} className="flora-bright-button">View All</a> }

					</div>
          <Slider {...settings} className="occasion-slider" >
        {
          sec.products.length >0 && sec.products.map((product)=>{
                      return(
                           <ProductCard key={product.id || product.product_id || product.slug} product={product} sec={sec}/>
                      )
          })
        }
                      
      </Slider>
				</div>
			</div>
    </>
   
  );
}