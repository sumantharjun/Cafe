import React from "react";
import Slider from "react-slick";

export default function BannerSlider() {
  var settings = {
    infinite: true,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    centerMode: true,
    autoplaySpeed:2000,
   
    dots: true,
    centerPadding: '0px',
  };
  return (
    <>
    <link
  rel="stylesheet"
  type="text/css"
  charset="UTF-8"
  href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick.min.css"
/>
<link
  rel="stylesheet"
  type="text/css"
  href="https://cdnjs.cloudflare.com/ajax/libs/slick-carousel/1.6.0/slick-theme.min.css"
/>
<Slider {...settings} class="home-category-slider" >
        

          <div><div class="full-width-fig"><a href="#"><img src="product-banner.png"/></a></div></div>
					<div><div class="full-width-fig"><a href="#"><img src="product-banner.png"/></a></div></div>
					<div><div class="full-width-fig"><a href="#"><img src="product-banner.png"/></a></div></div>
					<div><div class="full-width-fig"><a href="#"><img src="product-banner.png"/></a></div></div>
					<div><div class="full-width-fig"><a href="#"><img src="product-banner.png"/></a></div></div>
					
      </Slider>
    </>
   
  );
}