import { useState, useEffect } from "react";

const PRODUCTS_URL =
  import.meta.env.VITE_PRODUCTS_JSON_PATH || "../../products/productsList.json";

// Fetch once and reuse the same promise for every hook call
let productsPromise = null;

const loadProducts = () => {
  if (!productsPromise) {
    productsPromise = fetch(PRODUCTS_URL)
      .then((response) => {
        if (!response.ok) throw new Error("Failed to load products");
        return response.json();
      })
      .then((data) => data.products) // use `data` directly if the file is a plain array
      .catch((error) => {
        productsPromise = null; // allow a retry after a failure
        throw error;
      });
  }
  return productsPromise;
};

export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadProducts()
      .then(setProducts)
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  return { products, loading, error };
};

export const useProduct = (productId) => {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    loadProducts()
      .then((products) => {
        const found =
          products.find((p) => String(p.id) === String(productId)) ?? null;
        if (!found) throw new Error("Product not found");
        setProduct(found);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, [productId]);

  return { product, loading, error };
};

export const useCategory = (productCategory) => {
  const [category, setCategory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    loadProducts()
      .then((products) =>
        setCategory(
          products.filter(
            (p) => p.category?.toLowerCase() === productCategory?.toLowerCase(),
          ),
        ),
      )
      .catch(setError)
      .finally(() => setLoading(false));
  }, [productCategory]);

  return { category, loading, error };
};
