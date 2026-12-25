import React, { useState } from 'react';
import { CATEGORIES, STITCH_IMAGES, formatPkr } from '../data/storeData';
import { useStore } from '../context/StoreContext';
import { CategorySlug, CourierName, OrderStatus } from '../types/store';

const ORDER_STATUSES: OrderStatus[] = [
  'Order Placed',
  'Packed at Hub',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
];

export function AdminDashboardPage() {
  const {
    orders,
    products,
    updateOrderStatus,
    assignOrderCourier,
    updateProductStockAndPrice,
    addNewProduct,
    navigate,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'inventory'>('orders');
  const [invSearch, setInvSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [newBrand, setNewBrand] = useState('EcoVista PK');
  const [newCategory, setNewCategory] = useState<Exclude<CategorySlug, 'all'>>('electronics');
  const [newPrice, setNewPrice] = useState(2500);
  const [newStock, setNewStock] = useState(20);
  const [showAddForm, setShowAddForm] = useState(false);

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPkr, 0);
  const pendingOrders = orders.filter((o) => o.status !== 'Delivered').length;
  const lowStockCount = products.filter((p) => p.stock <= 15).length;

  const filteredInventory = invSearch.trim()
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(invSearch.toLowerCase()) ||
          p.brand.toLowerCase().includes(invSearch.toLowerCase()) ||
          p.categoryLabel.toLowerCase().includes(invSearch.toLowerCase())
      )
    : products.slice(0, 40);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const catMeta = CATEGORIES.find((c) => c.slug === newCategory);
    const label = catMeta?.name || 'Electronics';
    addNewProduct({
      id: `prod-${Date.now()}`,
      slug: newName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      name: newName.trim(),
      brand: newBrand.trim() || 'Smart Shopping PK',
      category: newCategory,
      categoryLabel: label,
      subCategory: catMeta?.subCategories[0] || 'New Arrival',
      tags: [newCategory, label.toLowerCase(), newBrand.toLowerCase()],
      pricePkr: Number(newPrice),
      rating: 4.8,
      reviewCount: 1,
      stock: Number(newStock),
      image: catMeta?.leadProductImage || STITCH_IMAGES.prodPowerbank,
      description: 'New release verified for Pakistani shoppers with nationwide Cash on Delivery.',
      variants: ['Standard'],
      specs: [{ label: 'Warranty', value: '6 Months Store Cover' }],
      isNewArrival: true,
      createdAtIndex: products.length + 1,
      reviews: [],
    });
    setNewName('');
    setShowAddForm(false);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-outline-variant pb-5">
        <div>
          <p className="font-label text-label-md text-primary">Operations Portal</p>
          <h1 className="font-headline text-headline-lg text-on-surface mt-0.5">
            Admin Storefront Console
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('delivery')}
            className="px-4 py-2 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md text-on-surface hover:border-primary cursor-pointer"
          >
            Delivery Rider View
          </button>
          <button
            type="button"
            onClick={() => navigate('shop')}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md hover:bg-primary-container cursor-pointer"
          >
            View Live Storefront
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">Gross COD Volume</p>
          <p className="font-headline text-headline-md text-primary mt-1 tabular-nums">
            {formatPkr(totalRevenue)}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">Active Orders</p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {pendingOrders} / {orders.length}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">Catalog SKUs</p>
          <p className="font-headline text-headline-md text-on-surface mt-1 tabular-nums">
            {products.length}
          </p>
        </div>
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl p-5">
          <p className="font-label text-label-md text-on-surface-variant">Low Stock Alerts</p>
          <p className="font-headline text-headline-md text-tertiary mt-1 tabular-nums">
            {lowStockCount} items
          </p>
        </div>
      </section>

      {/* Section Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 p-1 bg-surface-container-low rounded-full border border-outline-variant">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-5 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            COD Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('inventory')}
            className={`px-5 py-2 rounded-full font-label text-label-md transition-colors cursor-pointer ${
              tab === 'inventory'
                ? 'bg-primary text-on-primary'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Inventory &amp; PKR Pricing ({products.length})
          </button>
        </div>

        {tab === 'inventory' && (
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-secondary-container text-on-secondary-container font-label text-label-md cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>{showAddForm ? 'Close Form' : 'Add Product'}</span>
          </button>
        )}
      </div>

      {tab === 'orders' ? (
        <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="border-b border-outline-variant font-label text-label-md text-on-surface-variant">
                <th className="py-3 pe-4 text-start">Order ID</th>
                <th className="py-3 pe-4 text-start">Student &amp; Campus</th>
                <th className="py-3 pe-4 text-start">Courier</th>
                <th className="py-3 pe-4 text-start">Fulfillment Status</th>
                <th className="py-3 text-end">COD Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant font-body text-body-md">
              {orders.map((ord) => (
                <tr key={ord.id}>
                  <td className="py-3.5 pe-4 font-mono text-mono-md text-primary">
                    <button
                      type="button"
                      onClick={() =>
                        navigate('track', { trackingCode: ord.trackingCode })
                      }
                      className="hover:underline cursor-pointer"
                    >
                      {ord.trackingCode}
                    </button>
                  </td>
                  <td className="py-3.5 pe-4">
                    <p className="font-title text-label-lg text-on-surface">
                      {ord.customerName}
                    </p>
                    <p className="font-body text-label-md text-on-surface-variant">
                      {ord.university} · {ord.city}
                    </p>
                  </td>
                  <td className="py-3.5 pe-4">
                    <select
                      aria-label={`Courier for ${ord.trackingCode}`}
                      value={ord.courier}
                      onChange={(e) =>
                        assignOrderCourier(ord.id, e.target.value as CourierName)
                      }
                      className="rounded-lg bg-surface-container-low border border-outline-variant px-2.5 py-1.5 font-label text-label-md"
                    >
                      <option value="TCS">TCS</option>
                      <option value="Leopards">Leopards</option>
                      <option value="Trax">Trax</option>
                    </select>
                  </td>
                  <td className="py-3.5 pe-4">
                    <select
                      aria-label={`Status for ${ord.trackingCode}`}
                      value={ord.status}
                      onChange={(e) =>
                        updateOrderStatus(ord.id, e.target.value as OrderStatus)
                      }
                      className="rounded-lg bg-surface-container-low border border-outline-variant px-2.5 py-1.5 font-label text-label-md"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3.5 text-end font-headline text-label-lg text-primary tabular-nums">
                    {formatPkr(ord.totalPkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <div className="flex flex-col gap-5">
          {showAddForm && (
            <form
              onSubmit={handleAddProduct}
              className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-end"
            >
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Product Title
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. USB-C Multiport Hub"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Brand
                </label>
                <input
                  type="text"
                  required
                  value={newBrand}
                  onChange={(e) => setNewBrand(e.target.value)}
                  placeholder="e.g. Samsung, Audionic"
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Category
                </label>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as Exclude<CategorySlug, 'all'>)
                  }
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-body text-body-md"
                >
                  {CATEGORIES.filter((c) => c.slug !== 'all').map((cat) => (
                    <option key={cat.slug} value={cat.slug}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-label text-label-md text-on-surface mb-1">
                  Price (PKR)
                </label>
                <input
                  type="number"
                  min={100}
                  value={newPrice}
                  onChange={(e) => setNewPrice(Number(e.target.value))}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-mono text-mono-md"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block font-label text-label-md text-on-surface mb-1">
                    Stock
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newStock}
                    onChange={(e) => setNewStock(Number(e.target.value))}
                    className="w-full rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2 font-mono text-mono-md"
                  />
                </div>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-md cursor-pointer"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <section className="bg-surface-container-lowest border border-outline-variant rounded-xl p-6 overflow-x-auto flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={invSearch}
                onChange={(e) => setInvSearch(e.target.value)}
                placeholder="Filter 225 SKUs by name, brand, or category..."
                className="w-full sm:max-w-sm rounded-full bg-surface-container-low border border-outline-variant px-4 py-2 font-body text-body-md focus:outline-none focus:border-primary"
              />
              <span className="font-label text-label-md text-on-surface-variant">
                Showing {filteredInventory.length} of {products.length} SKUs
              </span>
            </div>
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-outline-variant font-label text-label-md text-on-surface-variant">
                  <th className="py-3 pe-4 text-start">Product</th>
                  <th className="py-3 pe-4 text-start">Category</th>
                  <th className="py-3 pe-4 text-start">Price (PKR)</th>
                  <th className="py-3 pe-4 text-start">Stock Units</th>
                  <th className="py-3 text-end">Quick Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant font-body text-body-md">
                {filteredInventory.map((prod) => (
                  <tr key={prod.id}>
                    <td className="py-3.5 pe-4 font-title text-label-lg text-on-surface">
                      {prod.name}
                    </td>
                    <td className="py-3.5 pe-4 text-on-surface-variant">
                      {prod.categoryLabel}
                    </td>
                    <td className="py-3.5 pe-4 font-mono text-mono-md text-primary tabular-nums">
                      {formatPkr(prod.pricePkr)}
                    </td>
                    <td className="py-3.5 pe-4 tabular-nums">
                      <span
                        className={`font-label text-label-md ${
                          prod.stock <= 15 ? 'text-tertiary' : 'text-on-surface'
                        }`}
                      >
                        {prod.stock} units
                      </span>
                    </td>
                    <td className="py-3.5 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateProductStockAndPrice(
                              prod.id,
                              prod.pricePkr,
                              prod.stock + 5
                            )
                          }
                          className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md hover:border-primary cursor-pointer"
                        >
                          +5 Stock
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            updateProductStockAndPrice(
                              prod.id,
                              Math.max(500, prod.pricePkr - 100),
                              prod.stock
                            )
                          }
                          className="px-3 py-1 rounded-full bg-surface-container-low border border-outline-variant font-label text-label-md hover:border-primary cursor-pointer"
                        >
                          -100 PKR
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </main>
  );
}
