import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import type { AppDispatch, RootState } from "../../store";
import { deleteProduct, fetchProducts } from "../../thunks/productThunk";
import "../../styles/adminProducts.css";

const PAGE_SIZE = 10;

function AdminProducts() {

    const navigate = useNavigate();
    const dispatch = useDispatch<AppDispatch>();
    const [pageNo, setPageNo] = useState(0);
    const [retryCount, setRetryCount] = useState(0);
    const sentinelRef = useRef<HTMLDivElement | null>(null);

    const { products, page, loading, error } = useSelector(
        (state: RootState) => state.products
    );

    useEffect(() => {
        const request = dispatch(fetchProducts({
            pageNo,
            pageSize: PAGE_SIZE
        }));

        return () => request.abort();
    }, [dispatch, pageNo, retryCount]);

    const hasMore = page ? !page.last : false;

    useEffect(() => {
        const sentinel = sentinelRef.current;

        if (!sentinel || !hasMore || loading || error || page?.number !== pageNo) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setPageNo((currentPage) => currentPage + 1);
                }
            },
            { rootMargin: "200px" }
        );

        observer.observe(sentinel);

        return () => observer.disconnect();
    }, [error, hasMore, loading, page?.number, pageNo]);

    return (
        <main className="admin-products">

            <h1>Manage Products</h1>

            <p className="admin-products-nav">
                <Link to="/admin">
                    Admin dashboard
                </Link>

                {" | "}

                <Link to="/admin/products/new">
                    Add product
                </Link>
            </p>


            {/* Loading */}
            {loading && (
                <p className="admin-products-message">
                    Loading products...
                </p>
            )}


            {/* Error */}
            {error && (
                <div className="admin-products-error" role="alert">
                    <p>{error}</p>
                    <button
                        type="button"
                        onClick={() => {
                            if (page && pageNo <= page.number) {
                                setPageNo(0);
                            }
                            setRetryCount((count) => count + 1);
                        }}
                    >
                        Try again
                    </button>
                </div>
            )}


            {/* No products */}
            {!loading && !error && products.length === 0 && (
                <p className="admin-products-message">
                    No products found.
                </p>
            )}


            {/* Products */}
            {products.length > 0 && (

                <div className="admin-products-table-container">

                    <table>

                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Company</th>
                                <th>Selling price</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {products.map((product) => (

                                <tr key={product.productId}>

                                    <td>
                                        {product.productName}
                                    </td>

                                    <td>
                                        {product.companyName}
                                    </td>
                                    
                                    <td>
                                        ₹{product.sellingPrice}
                                    </td>

                                    <td>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(
                                                    `/admin/products/${product.productId}/edit`
                                                )
                                            }
                                        >
                                            Edit
                                        </button>

                                        {" "}

                                    <button
                                            type="button"
                                            onClick={() => {

                                                const isConfirmed = confirm(
                                                    `Are you sure you want to delete ${product.productName}?`
                                                );

                                                if (isConfirmed) {
                                                    dispatch(deleteProduct(product.productId));
                                                }

                                            }}
                                        >
                                            Delete
                                    </button>

                                    </td>

                                </tr>  

                            ))}

                        </tbody>

                    </table>

                </div>

            )}

            {loading && products.length > 0 && (
                <p className="admin-products-message" role="status">
                    Loading more products...
                </p>
            )}

            {page?.last && products.length > 0 && !loading && (
                <p className="admin-products-message">
                    You've reached the end.
                </p>
            )}

            <div ref={sentinelRef} className="admin-products-sentinel" />

        </main>
    );
}

export default AdminProducts;