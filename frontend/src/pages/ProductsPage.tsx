import { useEffect, useRef, useState } from "react";
import "../styles/products.css";
import { useNavigate } from "react-router";
import NavBar from "../components/NavBar";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "../store";
import { fetchProducts } from "../thunks/productThunk";
import type { ProductSortDirection, ProductSortField } from "../types/Product";

const PAGE_SIZE = 10;

function ProductsPage() {
    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();

    const [pageNo, setPageNo] = useState(0);
    const [sortBy, setSortBy] = useState<ProductSortField>("productName");
    const [direction, setDirection] = useState<ProductSortDirection>("asc");
    const [searchInput, setSearchInput] = useState("");
    const [keyword, setKeyword] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const { products, page, loading, error } = useSelector((state: RootState) => {
            return state.products;
    });

    const hasMore = page ? !page.last : false;

    useEffect(() => {
        const timeoutId = window.setTimeout(() => {
            setKeyword(searchInput.trim());
            setPageNo(0);
        }, 300);

        return () => window.clearTimeout(timeoutId);
    }, [searchInput]);

    useEffect(() => {
            const request = dispatch(fetchProducts({
                pageNo,
                pageSize: PAGE_SIZE,
                sortBy,
                direction,
                keyword
            }));

            return () => request.abort();
    }, [dispatch, pageNo, sortBy, direction, keyword, retryCount]);

    // Load the next page when the sentinel at the bottom of the grid scrolls into view.
    // Re-observed after each load so it fires again if the sentinel is still visible.
    useEffect(() => {
            const sentinel = sentinelRef.current;

            if (!sentinel || !hasMore || loading || page?.number !== pageNo) return;

            const observer = new IntersectionObserver(
                ([entry]) => {
                    if (entry.isIntersecting) {
                        setPageNo((p) => p + 1);
                    }
                },
                { rootMargin: "200px" }
            );

            observer.observe(sentinel);

            return () => observer.disconnect();
    },[hasMore, loading, page?.number, pageNo]);

    return (
        <div className="products-page">

            <NavBar />

            <section className="products-header">
                <h1>Our Products</h1>
                <p>Explore our latest collection</p>
            </section>

            <div className="products-toolbar">
                <div className="products-search">
                    <label htmlFor="product-search">Search</label>
                    <input
                        id="product-search"
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Product name or company"
                    />
                </div>

                <label htmlFor="product-sort-field">Sort by</label>
                <select
                    id="product-sort-field"
                    value={sortBy}
                    onChange={(event) => {
                        const value = event.target.value;
                        if (value === "productName" || value === "sellingPrice") {
                            setPageNo(0);
                            setSortBy(value);
                        }
                    }}
                >
                    <option value="productName">Product name</option>
                    <option value="sellingPrice">Price</option>
                </select>

                <label htmlFor="product-sort-direction">Order</label>
                <select
                    id="product-sort-direction"
                    value={direction}
                    onChange={(event) => {
                        const value = event.target.value;
                        if (value === "asc" || value === "desc") {
                            setPageNo(0);
                            setDirection(value);
                        }
                    }}
                >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
                </select>
            </div>

            {error && (
                <div className="products-error" role="alert">
                    <p>{error}</p>
                    <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
                        Try again
                    </button>
                </div>
            )}

            {loading && products.length === 0 && !error && (
                <p className="products-status" role="status">Loading products...</p>
            )}

            <div className="products-grid">

                {products.map((product) => (
                    <div
                        className="product-card"
                        key={product.productId}
                    >

                        <div className="product-card-content">

                            <span className="product-company">
                                {product.companyName}
                            </span>

                            <h2 className="product-name">
                                {product.productName}
                            </h2>

                            <div className="product-price-section">
                                <span className="product-price">
                                    ₹{product.sellingPrice}
                                </span>

                                {
                                    <span className="product-original-price">
                                        ₹{product.sellingPrice}
                                    </span>
                                }
                            </div>

                            <button
                                className="details-button"
                                onClick={() =>
                                    navigate(
                                        `/products/${product.productId}`
                                    )
                                }
                            >
                                View Details
                            </button>

                        </div>

                    </div>
                ))}

            </div>

            {!loading && !error && products.length === 0 && (
                <p className="products-status">
                    {keyword ? `No products found for "${keyword}".` : "No products found."}
                </p>
            )}

            {loading && products.length > 0 && (
                <p className="products-status">Loading more products...</p>
            )}

            {page?.last && products.length > 0 && !loading && (
                <p className="products-status">You've reached the end</p>
            )}

            <div ref={sentinelRef} className="products-sentinel" />


        </div>
    );
}

export default ProductsPage;