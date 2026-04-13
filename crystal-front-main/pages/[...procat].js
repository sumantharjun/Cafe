import Head from 'next/head';
import React, { useEffect, useState } from 'react';
import axiosInstance from '@/axiosConfig';
import ProductCard2 from '../src/components/ProductCard2';
import ApiBaseUrl from '../config';
import { useRouter } from 'next/router';
import Product from '../src/components/Products';
import Category from '../src/components/Category';
import cheerio from 'cheerio';

export const getServerSideProps = async (context) => {
    try {
        let requestData = {
            slug: context.query.procat.join('/').toLowerCase(),
            limit: 30,
            skip: context.query.page ? (context.query.page - 1) * 30 : 0,
        };
        if (context.query.sort) {
            requestData = { ...requestData, sort: context.query.sort };
        }
        if (context.query.newest) {
            requestData = { ...requestData, newest: context.query.newest };
        }

        const response = await axiosInstance.post('/user/productfi/slug', requestData);

        // Parse meta tags if available
        let metaObject = {};
        let metaObject2 = {};
        if (response.data.type === 'Product' && response.data.data[0].ogContent) {
            const $ = cheerio.load(response.data.data[0].ogContent);
            $('meta').each((i, meta) => {
                const property = $(meta).attr('property');
                const name = $(meta).attr('name');
                const content = $(meta).attr('content');
                if (property) {
                    metaObject[property] = content;
                }
                if (name) {
                    metaObject2[name] = content;
                }
            });
        } else if(response.data.currentCat?.ogContent){
			const $ = cheerio.load(response.data.currentCat.ogContent);
            $('meta').each((i, meta) => {
                const property = $(meta).attr('property');
                const name = $(meta).attr('name');
                const content = $(meta).attr('content');
                if (property) {
                    metaObject[property] = content;
                }
                if (name) {
                    metaObject2[name] = content;
                }
            });
		}

        return {
            props: {
                ...response.data,
                metaObject,
                metaObject2,
            },
        };
    } catch (error) {
        return {
            notFound: true,
        };
    }
};

export default function Cat(props) {
    const router = useRouter();
    
    const webpageSchema = () => {
        return {
            __html: `{
                "@context":"http://schema.org",
                "@type":"WebPage",
                "url":"https://www.seacatchindia.com/${router.asPath}",
                "name":"${props.type === 'Product' ? props.data[0]?.meta_title : props.currentCat?.meta_title}",
                "description":"${props.type === 'Product' ? props.data[0]?.meta_description : props.currentCat?.meta_desc}",
                "publisher":{"@type":"Organization","name":"seacatchindia"},
                "keywords":"${props.type === 'Product' ? props.data[0]?.meta_keyword : props.currentCat?.meta_keyword}"
            }`,
        };
    };

    const productSchema = (product) => {
        return {
            __html: JSON.stringify({
                "@context": "https://schema.org/",
                "@type": "Product",
                name: product.product_name,
                sku: product.SKUCode,
                image: product.TypeOfProduct === 'simple'
                    ? `${ApiBaseUrl}/upload/${product?.simpleData[0]?.images[0]}`
                    : product.TypeOfProduct === 'configurable' && `${ApiBaseUrl}/upload/${product.configurableData[0].images[0]}`,
                description: product.meta_description,
                brand: {
                    "@type": "Brand",
                    "name": "seacatchindia"
                },
                offers: {
                    "@type": "Offer",
                    priceCurrency: "INR",
                    price: product.TypeOfProduct === 'simple' ? product.simpleData[0]?.selling_price : 1020,
                },
                aggregateRating: {
                    "@type": "AggregateRating",
                    ratingValue: product.ratings ? product.ratings : 5,
                    bestRating: "5",
                    worstRating: "1",
                    ratingCount: product.ratingsCount ? product.ratingsCount : 1,
                }
            }),
        };
    };

    return (
        <>
            <Head>
                <meta name="robots" content="INDEX,FOLLOW" />
                <script type="application/ld+json" dangerouslySetInnerHTML={webpageSchema()} />
                {props.type === 'Product' && <script type="application/ld+json" dangerouslySetInnerHTML={productSchema(props.data[0])} />}
                {props.type === 'Product' ? (
                    <>
                        <title>{props.data[0]?.meta_title}</title>
                        <meta name="title" content={props.data[0]?.meta_title} />
                        <meta name="description" content={props.data[0]?.meta_description} />
                        <meta name="keywords" content={props.data[0]?.meta_keyword} />
                    </>
                ) : (
                    <>
                        <title>{props.currentCat?.meta_title}</title>
                        <meta name="title" content={props.currentCat?.meta_title} />
                        <meta name="description" content={props.currentCat?.meta_desc} />
                        <meta name="keywords" content={props.currentCat?.meta_keyword} />
                    </>
                )}
				{Object.keys(props.metaObject).length > 0 && Object.keys(props.metaObject).map((cc)=>{
					return <meta property={cc} content={props.metaObject[cc]} />
				})}
				{Object.keys(props.metaObject2).length > 0 && Object.keys(props.metaObject).map((cc)=>{
					return <meta name={cc} content={props.metaObject[cc]} />
				})}
            </Head>
            <div className="flora-full-container"></div>
            {props.type === 'Product' ? <Product props={props} /> : <Category props={props} />}
        </>
    );
}
