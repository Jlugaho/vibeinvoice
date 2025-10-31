import React, { useState, useRef } from "react";

// VibeInvoice - Single-file React app (Tailwind-ready)
// - Default export: VibeInvoiceApp
// - TailwindCSS expected in host project
// - Optional libraries: html2canvas + jspdf for PDF export
//   npm: html2canvas jspdf
// - Uses simple, accessible components and Tailwind utility classes

export default function VibeInvoiceApp() {
  const [businessType, setBusinessType] = useState("restaurant");
  const [businessName, setBusinessName] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [invoiceNumber, setInvoiceNumber] = useState(() => generateInvoiceNumber());
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [taxPercent, setTaxPercent] = useState(8.5);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState("Cash");
  const [items, setItems] = useState([
    { id: 1, name: businessType === "restaurant" ? "Cheeseburger" : "Oil Change", qty: 1, unitPrice: 12.5 },
  ]);
  const [notes, setNotes] = useState("");
  const previewRef = useRef(null);

  function generateInvoiceNumber() {
    const n = Math.floor(Math.random() * 900000) + 100000;
    return `INV-${n}`;
  }

  function addItem() {
    setItems((prev) => [
      ...prev,
      { id: Date.now(), name: "", qty: 1, unitPrice: 0 },
    ]);
  }

  function updateItem(id, field, value) {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((it) => it.id !== id));
  }

  const subtotal = items.reduce((s, it) => s + Number(it.qty || 0) * Number(it.unitPrice || 0), 0);
  const tax = (subtotal * Number(taxPercent || 0)) / 100;
  const total = Math.max(0, subtotal + tax - Number(discount || 0));

  async function exportPDF() {
    // This function uses html2canvas + jspdf. Ensure these libs are installed in your host project.
    // npm i html2canvas jspdf
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;
      const node = previewRef.current;
      if (!node) return;
      const canvas = await html2canvas(node, { scale: 2 });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4" });
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${invoiceNumber}.pdf`);
    } catch (err) {
      console.error("PDF export failed", err);
      alert("PDF export requires html2canvas + jspdf. Check console for details.");
    }
  }

  function resetForNewInvoice() {
    setInvoiceNumber(generateInvoiceNumber());
    setDate(new Date().toISOString().slice(0, 10));
    setCustomerName("");
    setItems([{ id: Date.now(), name: businessType === "restaurant" ? "Item" : "Service", qty: 1, unitPrice: 0 }]);
    setDiscount(0);
    setNotes("");
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white p-6">
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-extrabold tracking-tight">VibeInvoice — Generator</h1>
          <div className="text-sm text-slate-600">Web app • Modern UI • Restaurants & Auto Shops</div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Controls */}
          <section className="lg:col-span-1 bg-white p-4 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold mb-3">Invoice Settings</h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">Business Type</label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-200 shadow-sm"
                >
                  <option value="restaurant">Restaurant</option>
                  <option value="autoshop">Auto Shop</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium">Business Name</label>
                <input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
              </div>

              <div>
                <label className="block text-sm font-medium">Address</label>
                <input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium">Invoice #</label>
                  <input value={invoiceNumber} onChange={(e) => setInvoiceNumber(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Date</label>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium">Customer</label>
                <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium">Tax %</label>
                  <input type="number" value={taxPercent} onChange={(e) => setTaxPercent(Number(e.target.value))} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium">Discount</label>
                  <input type="number" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} className="mt-1 block w-full rounded-md border-gray-200 p-2" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium">Payment Method</label>
                <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 shadow-sm">
                  <option>Cash</option>
                  <option>Card</option>
                  <option>Mobile Pay</option>
                  <option>Invoice</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button onClick={resetForNewInvoice} className="px-3 py-2 bg-slate-100 rounded-md">New Invoice</button>
                <button onClick={exportPDF} className="px-3 py-2 bg-indigo-600 text-white rounded-md">Export PDF</button>
              </div>
            </div>
          </section>

          {/* Middle: Items Editor */}
          <section className="lg:col-span-1 bg-white p-4 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold mb-3">Items / Services</h2>

            <div className="space-y-2">
              {items.map((it, idx) => (
                <div key={it.id} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    className="col-span-6 rounded-md border-gray-200 p-2"
                    placeholder={businessType === "restaurant" ? `Dish ${idx + 1}` : `Service / Part ${idx + 1}`}
                    value={it.name}
                    onChange={(e) => updateItem(it.id, "name", e.target.value)}
                  />
                  <input
                    type="number"
                    className="col-span-2 rounded-md border-gray-200 p-2"
                    value={it.qty}
                    min={0}
                    onChange={(e) => updateItem(it.id, "qty", Number(e.target.value))}
                  />
                  <input
                    type="number"
                    step="0.01"
                    className="col-span-2 rounded-md border-gray-200 p-2"
                    value={it.unitPrice}
                    onChange={(e) => updateItem(it.id, "unitPrice", Number(e.target.value))}
                  />
                  <div className="col-span-2 flex gap-1">
                    <button onClick={() => removeItem(it.id)} className="px-2 py-1 bg-red-50 rounded-md text-red-600">Remove</button>
                  </div>
                </div>
              ))}

              <div className="pt-2">
                <button onClick={addItem} className="px-3 py-2 bg-green-50 rounded-md">+ Add Item</button>
              </div>

              <div className="pt-4">
                <label className="block text-sm font-medium">Notes</label>
                <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 block w-full rounded-md border-gray-200 p-2" rows={3} />
              </div>
            </div>
          </section>

          {/* Right: Preview */}
          <section className="lg:col-span-1 bg-white p-4 rounded-2xl shadow-sm">
            <h2 className="text-lg font-semibold mb-3">Preview</h2>
            <div ref={previewRef} className="bg-white p-4 rounded-md border">
              <InvoicePreview
                businessType={businessType}
                businessName={businessName}
                businessAddress={businessAddress}
                customerName={customerName}
                invoiceNumber={invoiceNumber}
                date={date}
                items={items}
                taxPercent={taxPercent}
                discount={discount}
                paymentMethod={paymentMethod}
                notes={notes}
                subtotal={subtotal}
                tax={tax}
                total={total}
              />
            </div>

            <div className="pt-3">
              <button onClick={() => window.print()} className="px-3 py-2 bg-slate-800 text-white rounded-md mr-2">Print</button>
              <button onClick={exportPDF} className="px-3 py-2 bg-indigo-600 text-white rounded-md">Download PDF</button>
            </div>
          </section>
        </main>

        <footer className="mt-6 text-sm text-slate-500">Built with vibes ✨ — customize colors, fonts, and PDF layout as you like.</footer>
      </div>
    </div>
  );
}

function InvoicePreview({
  businessType,
  businessName,
  businessAddress,
  customerName,
  invoiceNumber,
  date,
  items,
  taxPercent,
  discount,
  paymentMethod,
  notes,
  subtotal,
  tax,
  total,
}) {
  return (
    <div className="text-slate-800" style={{ width: 680 }}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold">{businessName || (businessType === "restaurant" ? "Your Restaurant" : "Your Auto Shop")}</h3>
          <div className="text-sm text-slate-600">{businessAddress}</div>
        </div>
        <div className="text-right text-sm">
          <div>Invoice: <strong>{invoiceNumber}</strong></div>
          <div>Date: {date}</div>
          <div>Customer: {customerName}</div>
        </div>
      </div>

      <table className="w-full text-sm border-collapse mb-4">
        <thead>
          <tr className="text-left border-b">
            <th className="pb-2">Item</th>
            <th className="pb-2">Qty</th>
            <th className="pb-2">Unit</th>
            <th className="pb-2 text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id} className="border-b">
              <td className="py-2">{it.name || (businessType === "restaurant" ? "Dish" : "Service")}</td>
              <td className="py-2">{it.qty}</td>
              <td className="py-2">${Number(it.unitPrice).toFixed(2)}</td>
              <td className="py-2 text-right">${(Number(it.qty || 0) * Number(it.unitPrice || 0)).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-64">
          <div className="flex justify-between py-1"><div>Subtotal</div><div>${subtotal.toFixed(2)}</div></div>
          <div className="flex justify-between py-1"><div>Tax ({taxPercent}%)</div><div>${tax.toFixed(2)}</div></div>
          <div className="flex justify-between py-1"><div>Discount</div><div>-${Number(discount || 0).toFixed(2)}</div></div>
          <div className="border-t mt-2 pt-2 font-bold flex justify-between"><div>Total</div><div>${total.toFixed(2)}</div></div>
          <div className="mt-2 text-xs text-slate-600">Payment: {paymentMethod}</div>
        </div>
      </div>

      {notes && (
        <div className="mt-4 text-sm">
          <div className="font-semibold">Notes</div>
          <div className="text-slate-700">{notes}</div>
        </div>
      )}

      <div className="mt-6 text-xs text-slate-500">Thank you for your business!</div>
    </div>
  );
}
