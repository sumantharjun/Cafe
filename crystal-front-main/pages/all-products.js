import Head from 'next/head';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axiosInstance from "@/axiosConfig";
import ApiBaseUrl from "../config";

export const getServerSideProps = async (context) => {
	try {
		let requestData = {
			limit: 1000,
		};

		if (context.query.sort) {
			requestData = { ...requestData, 'sort': context.query.sort };
		}
		if (context.query.newest) {
			requestData = { ...requestData, 'newest': context.query.newest };
		}

		const Response = await axiosInstance.post('/user/productfi/getAll', requestData);
		return {
			props: {
				products: Response.data.data || [],
				count: Response.data.count || 0
			}
		};
	} catch (error) {
		return {
			props: {
				products: [],
				count: 0
			}
		};
	}
};

function AllProducts({ products: serverProducts, count: serverCount }) {
	console.log('context',serverProducts, serverCount)
	const router = useRouter();
	const [sortBy, setSortBy] = useState('');
	const [allProducts, setAllProducts] = useState(serverProducts);
	const [products, setProducts] = useState(serverProducts);
	const [count, setCount] = useState(serverCount);
	const [heading, setHeading] = useState('All Products');

	// Load products from sessionStorage on mount
	useEffect(() => {
		if (typeof window !== 'undefined') {
			const sectionProducts = sessionStorage.getItem('sectionProducts');
			const sectionHeading = sessionStorage.getItem('sectionHeading');

			if (sectionProducts) {
				try {
					const parsedProducts = JSON.parse(sectionProducts);
					console.log('Retrieved section products:', parsedProducts);
					setAllProducts(parsedProducts);
					setProducts(parsedProducts);
					setCount(parsedProducts.length);
					setHeading(sectionHeading || 'All Products');

					// Clear sessionStorage after use
					sessionStorage.removeItem('sectionProducts');
					sessionStorage.removeItem('sectionHeading');
					sessionStorage.removeItem('sectionName');
				} catch (error) {
					console.error('Error parsing section products:', error);
				}
			}
		}
	}, []);

	// Sort products whenever sortBy changes
	useEffect(() => {
		console.log('Sorting:', sortBy);

		if (!sortBy || sortBy === '') {
			// No sorting, show original order
			setProducts([...allProducts]);
			return;
		}

		const sorted = [...allProducts].sort((a, b) => {
			const getPrice = (product) => {
				if (product.TypeOfProduct === 'simple' && product.simpleData?.[0]?.selling_price) {
					return product.simpleData[0].selling_price;
				}
				if (product.TypeOfProduct === 'configurable' && product.configurableData?.[0]?.selling_price) {
					return product.configurableData[0].selling_price;
				}
				return product.sellingPrice || 0;
			};

			switch (sortBy) {
				case 'price_low':
					return getPrice(a) - getPrice(b);
				case 'price_high':
					return getPrice(b) - getPrice(a);
				case 'name_asc':
					return (a.product_name || '').localeCompare(b.product_name || '');
				case 'name_desc':
					return (b.product_name || '').localeCompare(a.product_name || '');
				default:
					return 0;
			}
		});

		console.log('Sorted products:', sorted.map(p => ({ name: p.product_name, price: p.sellingPrice })));
		setProducts(sorted);
	}, [sortBy, allProducts]);

	const handleSortChange = (e) => {
		const sortValue = e.target.value;
		console.log('Sort changed to:', sortValue);
		setSortBy(sortValue);
	};

	return (
		<>
			<Head>
				<meta name="robots" content="INDEX,FOLLOW" />
				<meta name="description" content="Browse all our products - coffee, pastries, sandwiches and more" />
				<meta name="title" content="All Products | Cheroney" />
				<title>All Products | Cheroney</title>
				<meta name="keywords" content="all products, coffee, pastries, sandwiches" />
			</Head>

			<div className="flora-full-container">
				<div className="all-products-page">
					<div className="all-products-header">
						<div className="all-products-title-section">
							<h1>{heading}</h1>
							<p className="products-count">Showing {count} products</p>
						</div>

						<div className="sort-filter-section">
							<label htmlFor="sort-select">Sort by:</label>
							<select
								id="sort-select"
								value={sortBy}
								onChange={handleSortChange}
								className="sort-select"
							>
								<option value="">Default</option>
								<option value="price_low">Price: Low to High</option>
								<option value="price_high">Price: High to Low</option>
								<option value="name_asc">Name: A to Z</option>
								<option value="name_desc">Name: Z to A</option>
							</select>
						</div>
					</div>

					<div className="all-products-grid">
						{products && products.length > 0 ? (
							products.map((product) => {
								// Get product image
								const getProductImage = () => {
									if (product.TypeOfProduct === 'simple' && product.simpleData?.[0]?.images?.[0]) {
										return `${ApiBaseUrl}/upload/${product.simpleData[0].images[0]}`;
									} else if (product.TypeOfProduct === 'configurable' && product.configurableData?.[0]?.images?.[0]) {
										return `${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`;
									}
									return '/img_not_found.webp';
								};

								// Get selling price
								const getSellingPrice = () => {
									if (product.TypeOfProduct === 'simple') {
										return product.simpleData?.[0]?.selling_price || product.sellingPrice || 0;
									} else if (product.TypeOfProduct === 'configurable') {
										return product.configurableData?.[0]?.selling_price || product.sellingPrice || 0;
									}
									return product.sellingPrice || 0;
								};

								// Get MRP
								const getMRP = () => {
									if (product.TypeOfProduct === 'simple') {
										return product.simpleData?.[0]?.mrp || 0;
									} else if (product.TypeOfProduct === 'configurable') {
										return product.configurableData?.[0]?.mrp || 0;
									}
									return 0;
								};

								const sellingPrice = getSellingPrice();
								const mrp = getMRP();

								return (
									<div key={product._id || product.slug} className="flora-product-card">
										<a href={`/${product.slug}`} className="product-card-link">
											<div className="product-card-figur">
												<img src={getProductImage()} alt={product.product_name} />
												{product.label && (
													<span className={`product-label ${product.label.toLowerCase()}`}>
														{product.label}
													</span>
												)}
											</div>
											<div className="product-card-detail">
												<h6>{product.product_name}</h6>
												<div className="price">
													<span className="new-price">₹{sellingPrice}</span>
													{mrp > sellingPrice && (
														<>
															<span className="old-price">₹{mrp}</span>
															<span className="discount">
																{Math.round(((mrp - sellingPrice) / mrp) * 100)}% OFF
															</span>
														</>
													)}
												</div>
											</div>
										</a>
									</div>
								);
							})
						) : (
							<div className="no-products-message">
								<i className="fa-solid fa-box-open"></i>
								<h3>No products found</h3>
								<p>Please check back later for new products.</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</>
	);
}

export default AllProducts;
