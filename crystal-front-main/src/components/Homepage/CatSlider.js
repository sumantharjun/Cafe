import React from "react";
import Slider from "react-slick";

export default function CatSlider() {
  var settings = {
    infinite: true,
    slidesToShow: 5,
    slidesToScroll: 1,
    autoplay: true,
    centerMode: true,
    autoplaySpeed: 2000,
    arrows: true,
    dots: false,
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
        
{/* <div><div class="home-catgory-fig"><a href="#"><img src="img/roses.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/orchids.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/chocolate.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/Anniversary.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/fruits.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/sweets.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/bouquets.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/roses.png"/></a></div></div><div><div class="home-catgory-fig"><a href="#"><img src="img/roses.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/orchids.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/chocolate.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/Anniversary.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/fruits.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/sweets.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/bouquets.png"/></a></div></div>
						<div><div class="home-catgory-fig"><a href="#"><img src="img/roses.png"/></a></div></div> */}

      </Slider>
    </>
   
  );
}