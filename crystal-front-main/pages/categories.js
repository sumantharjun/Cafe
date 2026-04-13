import Head from 'next/head';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import axiosInstance from "@/axiosConfig";
import ApiBaseUrl from "../config";

export const getServerSideProps = async (context) => {
	try {
		const Response = await axiosInstance.get('/category/GetAllActive');
		return {
			props: {
				categories: Response.data.data?.[0] || [],
				count: Response.data.data?.[0]?.length || 0
			}
		};
	} catch (error) {
		console.error('Error fetching categories:', error);
		return {
			props: {
				categories: [],
				count: 0
			}
		};
	}
};

function AllCategories({ categories: serverCategories, count: serverCount }) {
	const router = useRouter();
	const [sortBy, setSortBy] = useState('');
	const [allCategories, setAllCategories] = useState(serverCategories);
	const [categories, setCategories] = useState(serverCategories);
	const [count, setCount] = useState(serverCount);
	const [heading, setHeading] = useState('All Categories');

	// Load categories from sessionStorage on mount
	useEffect(() => {
		if (typeof window !== 'undefined') {
			const sectionCategories = sessionStorage.getItem('sectionCategories');
			const sectionHeading = sessionStorage.getItem('sectionHeading');

			if (sectionCategories) {
				try {
					const parsedCategories = JSON.parse(sectionCategories);
					console.log('Retrieved section categories:', parsedCategories);
					setAllCategories(parsedCategories);
					setCategories(parsedCategories);
					setCount(parsedCategories.length);
					setHeading(sectionHeading || 'All Categories');

					// Clear sessionStorage after use
					sessionStorage.removeItem('sectionCategories');
					sessionStorage.removeItem('sectionHeading');
					sessionStorage.removeItem('sectionName');
				} catch (error) {
					console.error('Error parsing section categories:', error);
				}
			}
		}
	}, []);

	// Sort categories whenever sortBy changes
	useEffect(() => {
		console.log('Sorting:', sortBy);

		if (!sortBy || sortBy === '') {
			// No sorting, show original order
			setCategories([...allCategories]);
			return;
		}

		const sorted = [...allCategories].sort((a, b) => {
			switch (sortBy) {
				case 'name_asc':
					return (a.category_name || '').localeCompare(b.category_name || '');
				case 'name_desc':
					return (b.category_name || '').localeCompare(a.category_name || '');
				case 'priority_high':
					return (b.priority || 0) - (a.priority || 0);
				case 'priority_low':
					return (a.priority || 0) - (b.priority || 0);
				default:
					return 0;
			}
		});

		console.log('Sorted categories:', sorted.map(c => ({ name: c.category_name, priority: c.priority })));
		setCategories(sorted);
	}, [sortBy, allCategories]);

	const handleSortChange = (e) => {
		const sortValue = e.target.value;
		console.log('Sort changed to:', sortValue);
		setSortBy(sortValue);
	};

	const getCategoryImage = (category) => {
		if (category.icon) {
			return `${ApiBaseUrl}/upload/${category.icon}`;
		}
		return '/img_not_found.webp';
	};

	return (
		<>
			<Head>
				<meta name="robots" content="INDEX,FOLLOW" />
				<meta name="description" content="Browse all our categories - explore our wide range of products" />
				<meta name="title" content="All Categories | Cheroney" />
				<title>All Categories | Cheroney</title>
				<meta name="keywords" content="categories, product categories, shop by category" />
			</Head>

			<div className="flora-full-container">
				<div className="all-products-page">
					<div className="all-products-header">
						<div className="all-products-title-section">
							<h1>{heading}</h1>
							<p className="products-count">Showing {count} categories</p>
						</div>

						{/* <div className="sort-filter-section">
							<label htmlFor="sort-select">Sort by:</label>
							<select
								id="sort-select"
								value={sortBy}
								onChange={handleSortChange}
								className="sort-select"
							>
								<option value="">Default</option>
								<option value="name_asc">Name: A to Z</option>
								<option value="name_desc">Name: Z to A</option>
								<option value="priority_high">Priority: High to Low</option>
								<option value="priority_low">Priority: Low to High</option>
							</select>
						</div> */}
					</div>

					<div className="all-products-grid categories-grid">
						{categories && categories.length > 0 ? (
							categories.map((category) => {
								return (
									<div key={category._id || category.slug} className="flora-product-card category-card">
										<a href={`/${category.slug}`} className="product-card-link">
											<div className="product-card-figur category-card-figure">
												<img
													src={getCategoryImage(category)}
													alt={category.iconAltTag || category.category_name}
													title={category.iconTitle || category.category_name}
												/>
											</div>
											<div className="product-card-detail category-card-detail">
												<h6>{category.category_name}</h6>
												{category.heading && category.heading !== category.category_name && (
													<p className="category-subtitle">{category.heading}</p>
												)}
											</div>
										</a>
									</div>
								);
							})
						) : (
							<div className="no-products-message">
								<i className="fa-solid fa-box-open"></i>
								<h3>No categories found</h3>
								<p>Please check back later.</p>
							</div>
						)}
					</div>
				</div>
			</div>
		</>
	);
}

export default AllCategories;
