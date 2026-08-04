import { useMemo, useState } from "react";
import { products, categories } from "./assets/data";
import {
  Cable,
  Headphones,
  Laptop,
  Mouse,
  Settings,
  TabletSmartphone,
  ShoppingCart,
} from "lucide-react";

function CategoryIcon({ category }) {
  switch (category?.icon) {
    case "mouse":
      return <Mouse className="h-5 w-5 text-blue-600" />;

    case "laptop":
      return <Laptop className="h-5 w-5 text-blue-600" />;

    case "tablet-smartphone":
      return <TabletSmartphone className="h-5 w-5 text-blue-600" />;

    case "headphones":
      return <Headphones className="h-5 w-5 text-blue-600" />;

    case "cable":
      return <Cable className="h-5 w-5 text-blue-600" />;

    default:
      return <Settings className="h-5 w-5 text-blue-600" />;
  }
}

function formatMoney(value) {
  return Number(value).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function App() {
  // Keep a local copy because inventory must change after purchase.
  const [productList, setProductList] = useState(products);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState(0);

  const [purchaseList, setPurchaseList] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");

  // Filter products according to the selected category.
  const filteredProducts = useMemo(() => {
    if (selectedCategory === "all") {
      return productList;
    }

    return productList.filter(
      (product) => String(product.category) === String(selectedCategory),
    );
  }, [productList, selectedCategory]);

  // Find the currently selected product.
  const selectedProduct = useMemo(() => {
    return productList.find(
      (product) => String(product.id) === String(selectedProductId),
    );
  }, [productList, selectedProductId]);

  // Calculate grand total whenever the purchase list changes.
  const grandTotal = useMemo(() => {
    return purchaseList.reduce((total, item) => {
      const discountedPrice =
        item.sellPrice * (1 - item.discount / 100);

      const subtotal = discountedPrice * item.amount;

      return total + subtotal;
    }, 0);
  }, [purchaseList]);

  function handleCategoryChange(event) {
    setSelectedCategory(event.target.value);

    // Reset product and purchase amount after category changes.
    setSelectedProductId("");
    setPurchaseAmount(0);
    setErrorMessage("");
  }

  function handleProductChange(event) {
    setSelectedProductId(event.target.value);
    setPurchaseAmount(0);
    setErrorMessage("");
  }

  function handleAmountChange(event) {
    setPurchaseAmount(event.target.value);
    setErrorMessage("");
  }

  function handleAddItem() {
    setErrorMessage("");

    if (!selectedProduct) {
      setErrorMessage("Please select a product.");
      return;
    }

    const amount = Number(purchaseAmount);

    // Check that the amount is a positive whole number.
    if (!Number.isInteger(amount) || amount <= 0) {
      setErrorMessage(
        "Purchase amount must be a positive whole number.",
      );
      return;
    }

    // Check inventory.
    if (amount > selectedProduct.inventory) {
      setErrorMessage(
        `Not enough inventory. Only ${selectedProduct.inventory} item(s) available.`,
      );
      return;
    }

    // Add a new item or update an existing item.
    setPurchaseList((currentPurchaseList) => {
      const existingItem = currentPurchaseList.find(
        (item) => item.id === selectedProduct.id,
      );

      if (existingItem) {
        return currentPurchaseList.map((item) =>
          item.id === selectedProduct.id
            ? {
                ...item,
                amount: item.amount + amount,
              }
            : item,
        );
      }

      return [
        ...currentPurchaseList,
        {
          ...selectedProduct,
          amount,
        },
      ];
    });

    // Deduct purchased quantity from inventory.
    setProductList((currentProductList) =>
      currentProductList.map((product) =>
        product.id === selectedProduct.id
          ? {
              ...product,
              inventory: product.inventory - amount,
            }
          : product,
      ),
    );

    // Reset amount after adding.
    setPurchaseAmount(0);
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-3 text-white">
              <ShoppingCart className="h-7 w-7" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                Point of Sale System
              </h1>

              <p className="text-slate-500">
                Select products and add them to the purchase list
              </p>
            </div>
          </div>
        </header>

        <section className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-xl font-semibold text-slate-800">
            Product Selection
          </h2>

          <div className="grid gap-5 md:grid-cols-4">
            <div>
              <label
                htmlFor="category"
                className="mb-2 block font-medium text-slate-700"
              >
                Category
              </label>

              <select
                id="category"
                value={selectedCategory}
                onChange={handleCategoryChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="all">All</option>

                {categories.map((category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="product"
                className="mb-2 block font-medium text-slate-700"
              >
                Product
              </label>

              <select
                id="product"
                value={selectedProductId}
                onChange={handleProductChange}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              >
                <option value="">Select a product</option>

                {filteredProducts.map((product) => (
                  <option
                    key={product.id}
                    value={product.id}
                    disabled={product.inventory <= 0}
                  >
                    {product.title} — Stock: {product.inventory}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="amount"
                className="mb-2 block font-medium text-slate-700"
              >
                Purchase Amount
              </label>

              <input
                id="amount"
                type="number"
                min="0"
                step="1"
                value={purchaseAmount}
                disabled={!selectedProduct}
                onChange={handleAmountChange}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-100"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={handleAddItem}
                disabled={
                  !selectedProduct ||
                  Number(purchaseAmount) <= 0
                }
                className="w-full rounded-lg bg-blue-600 px-4 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                Add Item
              </button>
            </div>
          </div>

          {selectedProduct && (
            <div className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-4">
              <div>
                <span className="text-slate-500">Product ID</span>
                <p className="font-semibold text-slate-800">
                  {selectedProduct.id}
                </p>
              </div>

              <div>
                <span className="text-slate-500">Selling Price</span>
                <p className="font-semibold text-slate-800">
                  ฿{formatMoney(selectedProduct.sellPrice)}
                </p>
              </div>

              <div>
                <span className="text-slate-500">Discount</span>
                <p className="font-semibold text-slate-800">
                  {selectedProduct.discount}%
                </p>
              </div>

              <div>
                <span className="text-slate-500">
                  Remaining Inventory
                </span>
                <p className="font-semibold text-slate-800">
                  {selectedProduct.inventory}
                </p>
              </div>
            </div>
          )}

          {errorMessage && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-red-700">
              {errorMessage}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
            <h2 className="text-xl font-semibold text-slate-800">
              Purchase List
            </h2>

            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">
              {purchaseList.length} item type(s)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead className="bg-slate-50">
                <tr className="text-left text-sm text-slate-600">
                  <th className="px-4 py-3">No.</th>
                  <th className="px-4 py-3">Product ID</th>
                  <th className="px-4 py-3">Product Title</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">
                    Selling Price
                  </th>
                  <th className="px-4 py-3 text-right">
                    Discount
                  </th>
                  <th className="px-4 py-3 text-right">
                    Amount
                  </th>
                  <th className="px-4 py-3 text-right">
                    Subtotal
                  </th>
                </tr>
              </thead>

              <tbody>
                {purchaseList.length === 0 ? (
                  <tr>
                    <td
                      colSpan="8"
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      No purchased products
                    </td>
                  </tr>
                ) : (
                  purchaseList.map((item, index) => {
                    const category = categories.find(
                      (entry) => entry.id === item.category,
                    );

                    const discountedPrice =
                      item.sellPrice *
                      (1 - item.discount / 100);

                    const subtotal =
                      discountedPrice * item.amount;

                    return (
                      <tr
                        key={item.id}
                        className="border-t border-slate-200 text-sm text-slate-700"
                      >
                        <td className="px-4 py-4">
                          {index + 1}
                        </td>

                        <td className="px-4 py-4 font-medium">
                          {item.id}
                        </td>

                        <td className="px-4 py-4">
                          {item.title}
                        </td>

                        <td className="px-4 py-4">
                          <div className="flex items-center gap-2">
                            <CategoryIcon category={category} />

                            <span>
                              {category?.title || "Unknown"}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 text-right">
                          ฿{formatMoney(item.sellPrice)}
                        </td>

                        <td className="px-4 py-4 text-right">
                          {item.discount}%
                        </td>

                        <td className="px-4 py-4 text-right font-semibold">
                          {item.amount}
                        </td>

                        <td className="px-4 py-4 text-right font-semibold text-blue-700">
                          ฿{formatMoney(subtotal)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-6">
            <div className="text-right">
              <p className="text-sm font-medium uppercase tracking-wide text-slate-500">
                Grand Total
              </p>

              <p className="mt-1 text-3xl font-bold text-blue-700">
                ฿{formatMoney(grandTotal)}
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}