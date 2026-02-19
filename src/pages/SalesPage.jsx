import React, { useEffect, useMemo, useState } from "react";
import "../styles/Sales.css";

const API = "http://localhost:8080";

const SalesPage = () => {
  const [products, setProducts] = useState([]);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);

  // ✅ batches for selected product
  const [batches, setBatches] = useState([]);

  const today = new Date().toISOString().slice(0, 10);

  const [form, setForm] = useState({
    productId: "",
    batchId: "", // ✅ NEW
    quantity: "",
    saleDate: today,
  });

  const selectedProduct = useMemo(
    () => products.find((p) => String(p.id) === String(form.productId)),
    [products, form.productId]
  );

  const selectedBatch = useMemo(
    () => batches.find((b) => String(b.id) === String(form.batchId)),
    [batches, form.batchId]
  );

  // ✅ available stock now depends on selected batch
  const availableStock = useMemo(() => {
    if (!selectedBatch) return 0;
    return selectedBatch.quantity || 0;
  }, [selectedBatch]);

  const load = async () => {
    try {
      setError("");

      const [pRes, sRes] = await Promise.all([
        fetch(`${API}/api/products`),
        fetch(`${API}/api/sales`),
      ]);

      const pData = await pRes.json();
      const sData = await sRes.json();

      setProducts(Array.isArray(pData) ? pData : []);
      setSales(Array.isArray(sData) ? sData : []);
    } catch {
      setError("Failed to load data.");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const loadBatchesForProduct = async (productId) => {
    if (!productId) {
      setBatches([]);
      return;
    }

    try {
      const res = await fetch(`${API}/api/inventory/by-product/${productId}`);
      if (!res.ok) {
        setBatches([]);
        return;
      }
      const data = await res.json();
      setBatches(Array.isArray(data) ? data : []);
    } catch {
      setBatches([]);
    }
  };

  const onChange = async (e) => {
    const { name, value } = e.target;

    // ✅ when product changes, load batches
    if (name === "productId") {
      setForm((prev) => ({
        ...prev,
        productId: value,
        batchId: "", // reset batch selection
        quantity: "",
      }));
      await loadBatchesForProduct(value);
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const reset = () => {
    setForm({ productId: "", batchId: "", quantity: "", saleDate: today });
    setEditingId(null);
    setBatches([]);
  };

  const validate = () => {
    if (!form.productId) return "Select a product.";
    if (!form.batchId) return "Select a batch.";

    const q = Number(form.quantity);
    if (!form.quantity || Number.isNaN(q) || q < 1) return "Quantity must be 1 or more.";

    if (availableStock === 0) return "Selected batch has no stock available.";

    if (q > availableStock) return `Not enough stock in this batch. Available: ${availableStock}`;

    if (!form.saleDate) return "Sale date is required.";

    return "";
  };

  const submit = async () => {
    const v = validate();
    if (v) return setError(v);

    try {
      setError("");

      const payload = {
        productId: Number(form.productId),
        batchId: Number(form.batchId), // ✅ NEW
        quantity: Number(form.quantity),
        saleDate: form.saleDate,
      };

      const url = editingId ? `${API}/api/sales/${editingId}` : `${API}/api/sales`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error();

      await load();
      // refresh batches to show updated qty after sale
      await loadBatchesForProduct(form.productId);

      reset();
    } catch {
      setError("Failed to save sale.");
    }
  };

  const startEdit = async (s) => {
    setEditingId(s.id);

    setForm({
      productId: String(s.productId),
      batchId: String(s.batchId ?? ""), // ✅ expects batchId in SaleResponse
      quantity: String(s.quantity),
      saleDate: s.saleDate,
    });

    await loadBatchesForProduct(s.productId);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this sale record?")) return;

    try {
      setError("");

      const res = await fetch(`${API}/api/sales/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error();

      await load();
    } catch {
      setError("Failed to delete sale.");
    }
  };

  return (
    <div className="sales-page">
      <div className="page-header">
        <h1>Sales</h1>
        <p>Record daily sales and reduce inventory batch-wise.</p>
      </div>

      {error && <div className="banner banner-error">{error}</div>}

      <div className="grid">
        {/* FORM */}
        <div className="card">
          <div className="card-title">
            <h2>{editingId ? "Edit Sale" : "Record Sale"}</h2>
            <span className="muted">{sales.length} records</span>
          </div>

          <div className="form">
            <label>
              Product
              <select name="productId" value={form.productId} onChange={onChange}>
                <option value="">-- Select product --</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            {/* ✅ Batch Dropdown */}
            {form.productId && (
              <label>
                Batch
                <select name="batchId" value={form.batchId} onChange={onChange}>
                  <option value="">-- Select batch --</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.batchNumber} • Exp: {b.expiryDate} • Qty: {b.quantity}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* ✅ STOCK DISPLAY */}
            {form.productId && form.batchId && (
              <div className="preview">
                <div className="preview-name">Batch Stock: {availableStock}</div>

                {availableStock === 0 && (
                  <div style={{ color: "red", fontWeight: "bold" }}>
                    Out of stock (selected batch)
                  </div>
                )}

                {selectedBatch?.status === "Expired" && (
                  <div style={{ color: "red", fontWeight: "bold" }}>
                    This batch is expired
                  </div>
                )}
              </div>
            )}

            <div className="row2">
              <label>
                Quantity
                <input
                  name="quantity"
                  type="number"
                  min="1"
                  max={availableStock || 1}
                  value={form.quantity}
                  onChange={onChange}
                  disabled={!form.batchId}
                />
              </label>

              <label>
                Sale Date
                <input name="saleDate" type="date" value={form.saleDate} onChange={onChange} />
              </label>
            </div>

            <div className="actions">
              <button
                className="btn btn-primary"
                type="button"
                onClick={submit}
                disabled={!form.batchId || availableStock === 0}
              >
                {editingId ? "Update" : "Save"}
              </button>

              <button className="btn btn-ghost" type="button" onClick={reset}>
                Clear
              </button>
            </div>
          </div>
        </div>

        {/* TABLE */}
        <div className="card">
          <div className="card-title">
            <h2>Sales History</h2>
          </div>

          {sales.length === 0 ? (
            <div className="empty">No sales recorded.</div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Product</th>
                    <th>Batch</th>
                    <th className="right">Qty</th>
                    <th className="right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {sales.map((s) => (
                    <tr key={s.id}>
                      <td>{s.saleDate}</td>
                      <td>{s.productName}</td>
                      <td>
                        {s.batchNumber ? (
                          <>
                            {s.batchNumber}
                            {s.expiryDate ? ` (Exp: ${s.expiryDate})` : ""}
                          </>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="right">{s.quantity}</td>

                      <td className="right">
                        <button
                          className="btn btn-small btn-primary"
                          onClick={() => startEdit(s)}
                        >
                          Edit
                        </button>

                        <button
                          className="btn btn-small btn-danger"
                          onClick={() => remove(s.id)}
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
        </div>
      </div>
    </div>
  );
};

export default SalesPage;
