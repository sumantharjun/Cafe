import React from "react";
import { useRouter } from "next/router";
import ApiBaseUrl from "../../../config";

export default function HomepageCategoryGrid({ gridCatSection }) {
  const router = useRouter();
  const displayCategories = gridCatSection.gridCategory?.slice(0, 9) || [];

  const getCategoryImage = (category) => {
    if (category.icon) {
      return `${ApiBaseUrl}/upload/${category.icon}`;
    }
    return '/img_not_found.webp';
  };

  return (
    <>
      <div
        className={`occasion-home-wrp product-grid-section ${gridCatSection.section_name || 'category-grid-section'}`}
        style={{
          backgroundImage: `url(${gridCatSection.background_img || ''})`,
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="flora-full-container content-width-box featured-flora-box">
          <div className="flora-heading-box">
            <h2 className="product-grid-heading">{gridCatSection.heading || 'Shop by Category'}</h2>
            {gridCatSection.view_all_url && <a href={gridCatSection.view_all_url} className="flora-bright-button">View All</a>}
          </div>

          <div className="product-grid-container">
            {displayCategories.map((category, index) => {
              return (
                <a
                  href={`/${category.slug}`}
                  key={category._id || category.slug || index}
                  className="product-icon-item"
                >
                  <div className="category-icon-square">
                    <img
                      src={getCategoryImage(category)}
                      alt={category.iconAltTag || category.category_name}
                      title={category.iconTitle || category.category_name}
                    />
                  </div>
                  <h6 className="product-icon-name">{category.category_name}</h6>
                </a>
              )
            })}
            {displayCategories.length > 0 && (
              <button
                onClick={() => {
                  // Store categories data in sessionStorage
                  if (typeof window !== 'undefined') {
                    sessionStorage.setItem('sectionCategories', JSON.stringify(gridCatSection.gridCategory || []));
                    sessionStorage.setItem('sectionHeading', gridCatSection.heading || 'All Categories');
                    sessionStorage.setItem('sectionName', gridCatSection.section_name || 'category-grid-section');
                    console.log('Stored categories:', gridCatSection.gridCategory);
                  }
                  // Navigate to categories page
                  router.push(gridCatSection.view_all_url || '/categories');
                }}
                className="product-icon-item view-all-square-item"
                style={{ border: 'none', background: 'none', cursor: 'pointer', padding: 0 }}
              >
                <div className="category-icon-square view-all-square">
                  <i className="fa-solid fa-arrow-right"></i>
                </div>
                <h6 className="product-icon-name">View All</h6>
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
