import React from "react";
import { useRouter } from "next/router";
import ApiBaseUrl from "../../../config";

export default function HomepageProductGrid({sec}) {
  const router = useRouter();
  const displayProducts = sec.products?.slice(0, 9) || [];

  const getProductImage = (product) => {
    if (product.TypeOfProduct === 'simple' && product.simpleData?.[0]?.images?.[0]) {
      return `${ApiBaseUrl}/upload/${product.simpleData[0].images[0]}`;
    } else if (product.TypeOfProduct === 'configurable' && product.configurableData?.[0]?.images?.[0]) {
      return `${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`;
    }
    return '/img_not_found.webp';
  };

  return (
    <>
      <div
        className={`occasion-home-wrp product-grid-section ${sec.section_name}`}
        style={{
          backgroundImage: `url(${sec.background_img})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flora-full-container content-width-box featured-flora-box">
          <div className="flora-heading-box">
            <h2 className="product-grid-heading">{sec.heading}</h2>
            {sec.view_all_url && <a href={sec.view_all_url} className="flora-bright-button">View All</a>}
          </div>

          <div className="product-grid-container">
            {displayProducts.map((product, index) => {
              return (
                <a
                  href={`/${product.slug}`}
                  key={product._id || product.slug || index}
                  className="product-icon-item"
                >
                  <div className="product-icon-circle">
                    <img
                      src={getProductImage(product)}
                      alt={product.product_name}
                    />
                  </div>
                  <h6 className="product-icon-name">{product.product_name}</h6>
                </a>
              )
            })}
            <button
              onClick={() => {
                // Store products data in sessionStorage
                if (typeof window !== 'undefined') {
                  sessionStorage.setItem('sectionProducts', JSON.stringify(sec.products || []));
                  sessionStorage.setItem('sectionHeading', sec.heading || '');
                  sessionStorage.setItem('sectionName', sec.section_name || '');
                  console.log('Stored products:', sec.products);
                }
                // Navigate to all-products page without query params
                router.push('/all-products');
              }}
              className="product-icon-item view-all-circle-item"
              style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
            >
              <div className="product-icon-circle view-all-circle">
                <i className="fa-solid fa-arrow-right"></i>
              </div>
              <h6 className="product-icon-name">View All</h6>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
