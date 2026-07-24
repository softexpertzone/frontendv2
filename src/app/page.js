// C:\stockinventory\frontend\src\app\page.js
export default function HomePage() {
  return (
      <main className="p-8">
        <h1 className="text-3xl font-bold text-gray-800">ERP Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome to your Inventory Management System.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
          <a href="/catalog" className="p-6 bg-white border rounded shadow hover:shadow-md transition">
            <h2 className="text-xl font-semibold text-blue-600">Catalog</h2>
            <p className="text-sm text-gray-500">Manage categories and products</p>
          </a>
          {/* You will add Inventory and Reports here later */}
        </div>
      </main>
  );
}