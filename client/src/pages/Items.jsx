import React, { useState, useEffect } from "react";
import api from "../services/api";

const Items = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({
    name: "",
    category: ""
  });

  const [editingId, setEditingId] = useState(null);

  // Ambil semua item saat halaman dibuka
  const fetchItems = async () => {
    try {
      const res = await api.get("/items");
      setItems(res.data);
    } catch (error) {
      console.error("Gagal mengambil items:", error);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  // Submit simpan / update
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingId) {
        // UPDATE
        await api.put(`/items/${editingId}`, form);
      } else {
        // CREATE
        await api.post("/items", form);
      }

      setForm({ name: "", category: "" });
      setEditingId(null);
      fetchItems(); // refresh list
    } catch (error) {
      console.error("Gagal menyimpan:", error);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      category: item.category
    });
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/items/${id}`);
      fetchItems();
    } catch (error) {
      console.error("Gagal menghapus:", error);
    }
  };

  return (
    <div style={{ maxWidth: "500px", margin: "20px auto" }}>
      <h2>List Item</h2>

      {/* FORM */}
      <form onSubmit={handleSubmit} style={{ marginBottom: "20px" }}>
        <div>
          <label>Nama Item</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />
        </div>

        <div>
          <label>Kategori</label>
          <input
            type="text"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
            style={{ width: "100%", padding: "8px", marginBottom: "10px" }}
          />
        </div>

        <button type="submit" style={{ padding: "8px 15px" }}>
          {editingId ? "Update Item" : "Tambah Item"}
        </button>
      </form>

      {/* LIST ITEMS */}
      <h3>Daftar Item</h3>
      <table border="1" width="100%" cellPadding="8">
        <thead>
          <tr>
            <th>Nama</th>
            <th>Kategori</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {items.length === 0 && (
            <tr>
              <td colSpan="3" style={{ textAlign: "center" }}>
                Belum ada data
              </td>
            </tr>
          )}

          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.category}</td>
              <td>
                <button onClick={() => handleEdit(item)}>Edit</button>
                <button
                  onClick={() => handleDelete(item.id)}
                  style={{ marginLeft: "8px" }}
                >
                  Hapus
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
};

export default Items;
