import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen, Bot, LayoutDashboard, LogOut, Search, Sparkles, Users, Tags,
  PenLine, Library, ClipboardList, Plus, Trash2, Pencil, RefreshCcw, Send,
  ShieldCheck, Menu, X, UserRound, Clock, CheckCircle2
} from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { api } from "./api/api";
import "./styles/styles.css";

const emptyBookForm = {
  title: "",
  description: "",
  isbn: "",
  publicationYear: new Date().getFullYear(),
  totalStock: 1,
  availableStock: 1,
  coverUrl: "",
  authorName: "",
  categoryId: ""
};

function App() {
  const [token, setToken] = useState(localStorage.getItem("smartlibrary_token") || "");
  const [role, setRole] = useState(localStorage.getItem("smartlibrary_role") || "");
  const [userName, setUserName] = useState(localStorage.getItem("smartlibrary_name") || "");
  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const onLogin = ({ token, role, name }) => {
    localStorage.setItem("smartlibrary_token", token);
    localStorage.setItem("smartlibrary_role", role);
    localStorage.setItem("smartlibrary_name", name || "User");
    setToken(token);
    setRole(role);
    setUserName(name || "User");
    setActivePage("dashboard");
  };

  const logout = () => {
    localStorage.clear();
    setToken("");
    setRole("");
    setUserName("");
  };

  if (!token) return <AuthPage onLogin={onLogin} />;

  return (
    <div className="appShell">
      <Sidebar
        role={role}
        activePage={activePage}
        setActivePage={(page) => {
          setActivePage(page);
          setSidebarOpen(false);
        }}
        logout={logout}
        open={sidebarOpen}
        close={() => setSidebarOpen(false)}
      />

      <main className="mainArea">
        <header className="topbar">
          <button className="iconButton mobileOnly" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div>
            <p className="eyebrow">AI Smart Library System</p>
            <h1>{getPageTitle(activePage)}</h1>
          </div>
          <div className="userBadge">
            <div className="avatar">{userName?.[0]?.toUpperCase() || "U"}</div>
            <div>
              <strong>{userName || "User"}</strong>
              <span>{role}</span>
            </div>
          </div>
        </header>

        {activePage === "dashboard" && <Dashboard role={role} />}
        {activePage === "books" && <Books role={role} />}
        {activePage === "users" && <UsersManagement />}        {activePage === "categories" && <Categories />}
        {activePage === "borrowings" && <Borrowings role={role} />}
        {activePage === "ai-chat" && <AiChat />}
        {activePage === "recommendations" && <Recommendations />}
      </main>
    </div>
  );
}

function getPageTitle(page) {
  return {
    dashboard: "Dashboard",
    books: "Katalog & Manajemen Buku",
    users: "Manajemen User",
    categories: "Manajemen Kategori",
    borrowings: "Peminjaman Buku",
    "ai-chat": "AI Chat",
    recommendations: "AI Rekomendasi Buku"
  }[page] || "Dashboard";
}

function Sidebar({ role, activePage, setActivePage, logout, open, close }) {
  const menu = [
    { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { key: "books", label: "Buku", icon: BookOpen },
    { key: "borrowings", label: "Peminjaman", icon: ClipboardList },
    { key: "ai-chat", label: "AI Chat", icon: Bot },
    { key: "recommendations", label: "Rekomendasi", icon: Sparkles }
  ];

  const adminMenu = [
    { key: "users", label: "User", icon: Users },
    { key: "categories", label: "Kategori", icon: Tags }
  ];

  return (
    <>
      {open && <div className="overlay" onClick={close} />}
      <aside className={`sidebar ${open ? "open" : ""}`}>
        <div className="brand">
          <div className="brandIcon"><Library size={26} /></div>
          <div>
            <h2>SmartLibrary</h2>
            <p>AI Integrated</p>
          </div>
          <button className="iconButton closeBtn" onClick={close}><X size={18} /></button>
        </div>

        <nav className="navMenu">
          {menu.map((item) => (
            <NavItem key={item.key} item={item} activePage={activePage} setActivePage={setActivePage} />
          ))}

          {role === "ADMIN" && (
            <>
              <p className="navSection">Admin Tools</p>
              {adminMenu.map((item) => (
                <NavItem key={item.key} item={item} activePage={activePage} setActivePage={setActivePage} />
              ))}
            </>
          )}
        </nav>

        <div className="sidebarFooter">
          <div className="roleCard"><ShieldCheck size={18} /><span>Akses: {role}</span></div>
          <button className="logoutButton" onClick={logout}><LogOut size={18} /> Logout</button>
        </div>
      </aside>
    </>
  );
}

function NavItem({ item, activePage, setActivePage }) {
  const Icon = item.icon;
  return (
    <button
      className={`navItem ${activePage === item.key ? "active" : ""}`}
      onClick={() => setActivePage(item.key)}
    >
      <Icon size={18} /> {item.label}
    </button>
  );
}

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload = mode === "login"
        ? { email: form.email, password: form.password }
        : form;

      const res = await api.post(endpoint, payload);

      onLogin({
        token: res.data.token,
        role: res.data.role,
        name: form.name || form.email.split("@")[0]
      });
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Gagal memproses request. Pastikan backend berjalan."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="authPage">
      <section className="authHero">
        <div className="heroPill"><Sparkles size={16} /> AI Powered Library</div>
        <h1>Sistem Perpustakaan Cerdas Berbasis AI</h1>
        <p>
          Kelola buku, penulis, kategori, peminjaman, rekomendasi buku, dan chat AI yang terhubung langsung dengan database perpustakaan.
        </p>
        <div className="heroGrid">
          <div><BookOpen /><strong>CRUD Buku</strong><span>Kelola katalog lengkap</span></div>
          <div><Bot /><strong>AI Chat</strong><span>Jawaban dari database</span></div>
          <div><LayoutDashboard /><strong>Dashboard</strong><span>Statistik perpustakaan</span></div>
        </div>
      </section>

      <section className="authCard">
        <div className="authSwitch">
          <button type="button" className={mode === "login" ? "active" : ""} onClick={() => setMode("login")}>
            Login
          </button>
          <button type="button" className={mode === "register" ? "active" : ""} onClick={() => setMode("register")}>
            Register
          </button>
        </div>

        <h2>{mode === "login" ? "Masuk ke akun" : "Buat akun member"}</h2>
        <p className="muted">
          {mode === "login"
            ? "Login dengan akun yang sudah terdaftar."
            : "Register otomatis membuat akun dengan role MEMBER."}
        </p>

        <form onSubmit={submit} className="form">
          {mode === "register" && (
            <label>Nama
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Contoh: Admin"
                required
              />
            </label>
          )}

          <label>Email
            <input
              value={form.email}
              type="email"
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Contoh: admin@gmail.com"
              required
            />
          </label>

          <label>Password
            <input
              value={form.password}
              type="password"
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Minimal 6 karakter"
              required
            />
          </label>

          {error && <div className="errorBox">{String(error)}</div>}

          <button className="primaryButton" disabled={loading}>
            {loading ? "Memproses..." : mode === "login" ? "Login" : "Register"}
          </button>
        </form>
      </section>
    </div>
  );
}

function Dashboard({ role }) {
  const [summary, setSummary] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);

    try {
      const booksRes = await api.get("/books");
      const list = booksRes.data || [];
      setBooks(list);

      if (role === "ADMIN") {
        const dashboardRes = await api.get("/dashboard/summary");
        setSummary(dashboardRes.data);
      } else {
        setSummary({
          totalBooks: list.length,
          totalUsers: "-",
          totalAuthors: new Set(list.map((b) => b.author?.id).filter(Boolean)).size,
          totalCategories: new Set(list.map((b) => b.category?.id).filter(Boolean)).size,
          activeBorrowings: "-",
          availableBookStock: list.reduce((sum, b) => sum + Number(b.availableStock || 0), 0)
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const chartData = useMemo(() => {
    const grouped = {};

    books.forEach((b) => {
      const key = b.category?.name || "Tanpa Kategori";
      grouped[key] = (grouped[key] || 0) + 1;
    });

    return Object.entries(grouped).map(([name, total]) => ({ name, total }));
  }, [books]);

  if (loading) return <Loading text="Memuat dashboard..." />;

  return (
    <div className="pageGrid">
      <div className="statsGrid">
        <StatCard icon={BookOpen} label="Total Buku" value={summary?.totalBooks ?? 0} />
        <StatCard icon={Users} label="Total User" value={summary?.totalUsers ?? "-"} />
        <StatCard icon={PenLine} label="Author" value={summary?.totalAuthors ?? 0} />
        <StatCard icon={Tags} label="Kategori" value={summary?.totalCategories ?? 0} />
        <StatCard icon={Clock} label="Peminjaman Aktif" value={summary?.activeBorrowings ?? "-"} />
        <StatCard icon={CheckCircle2} label="Stok Tersedia" value={summary?.availableBookStock ?? 0} />
      </div>

      <section className="panel largePanel">
        <div className="panelHeader">
          <div>
            <h2>Distribusi Buku per Kategori</h2>
            <p>Grafik ini diambil dari data buku di database backend.</p>
          </div>
          <button className="secondaryButton" onClick={load}><RefreshCcw size={16} /> Refresh</button>
        </div>

        <div className="chartBox">
          {chartData.length === 0 ? (
            <EmptyState title="Belum ada data buku" subtitle="Tambahkan kategori, author, lalu buku." />
          ) : (
            <ResponsiveContainer width="100%" height={290}>
              <BarChart data={chartData}>
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>

      <section className="panel">
        <h2>Buku Terbaru</h2>
        <div className="compactList">
          {books.slice(0, 5).map((book) => (
            <div className="compactItem" key={book.id}>
              <div className="miniCover">{book.title?.[0] || "B"}</div>
              <div>
                <strong>{book.title}</strong>
                <span>{book.category?.name || "-"} • Stok {book.availableStock}</span>
              </div>
            </div>
          ))}

          {books.length === 0 && <p className="muted">Belum ada buku.</p>}
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="statCard">
      <div className="statIcon"><Icon size={22} /></div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function Books({ role }) {
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [form, setForm] = useState(emptyBookForm);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const isAdmin = role === "ADMIN";

  const load = async () => {
    const [booksRes, categoriesRes] = await Promise.all([
      api.get("/books"),
      api.get("/categories")
    ]);

    setBooks(booksRes.data || []);
    setCategories(categoriesRes.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const search = async () => {
    if (!keyword.trim()) return load();

    const res = await api.get(`/books/search?keyword=${encodeURIComponent(keyword)}`);
    setBooks(res.data || []);
  };

  const submitBook = async (e) => {
    e.preventDefault();
    setMessage("");

    const payload = {
      title: form.title,
      description: form.description,
      isbn: form.isbn,
      publicationYear: Number(form.publicationYear),
      totalStock: Number(form.totalStock),
      availableStock: Number(form.availableStock),
      coverUrl: form.coverUrl,
      authorName: form.authorName,
      categoryId: Number(form.categoryId)
    };

    try {
      if (editingId) {
        await api.put(`/books/${editingId}`, payload);
        setMessage("Buku berhasil diperbarui.");
      } else {
        await api.post("/books", payload);
        setMessage("Buku berhasil ditambahkan.");
      }

      setForm(emptyBookForm);
      setEditingId(null);
      load();
    } catch (err) {
      setMessage(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Gagal menyimpan buku."
      );
    }
  };

  const editBook = (book) => {
    setEditingId(book.id);

    setForm({
      title: book.title || "",
      description: book.description || "",
      isbn: book.isbn || "",
      publicationYear: book.publicationYear || new Date().getFullYear(),
      totalStock: book.totalStock || 1,
      availableStock: book.availableStock || 0,
      coverUrl: book.coverUrl || "",
      authorName: book.author?.name || "",
      categoryId: book.category?.id || ""
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteBook = async (id) => {
    if (!confirm("Hapus buku ini?")) return;

    await api.delete(`/books/${id}`);
    load();
  };

  const borrowBook = async (id) => {
    try {
      await api.post(`/borrowings/borrow/${id}`);
      alert("Buku berhasil dipinjam.");
      load();
    } catch (err) {
      alert(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Gagal meminjam buku."
      );
    }
  };

  return (
    <div className={isAdmin ? "pageGrid" : "bookPageFull"}>
      {isAdmin && (
        <section className="panel">
          <div className="panelHeader">
            <div>
              <h2>{editingId ? "Edit Buku" : "Tambah Buku"}</h2>
              <p>Data akan masuk ke tabel books dan berelasi dengan author/category.</p>
            </div>
          </div>

          <form className="form gridForm" onSubmit={submitBook}>
            <label>Judul
              <input
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </label>

            <label>ISBN
              <input
                value={form.isbn}
                onChange={(e) => setForm({ ...form, isbn: e.target.value })}
              />
            </label>

            <label>Tahun Terbit
              <input
                type="number"
                value={form.publicationYear}
                onChange={(e) => setForm({ ...form, publicationYear: e.target.value })}
              />
            </label>

            <label>Total Stok
              <input
                type="number"
                value={form.totalStock}
                onChange={(e) => setForm({ ...form, totalStock: e.target.value })}
              />
            </label>

            <label>Stok Tersedia
              <input
                type="number"
                value={form.availableStock}
                onChange={(e) => setForm({ ...form, availableStock: e.target.value })}
              />
            </label>

            <label>Cover URL
              <input
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
              />
            </label>

            <label>Author
              <input
                value={form.authorName}
                onChange={(e) => setForm({ ...form, authorName: e.target.value })}
                placeholder="Contoh: Stuart Russell"
                required
              />
            </label>

            <label>Kategori
              <select
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                required
              >
                <option value="">Pilih Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </label>

            <label className="fullWidth">Deskripsi
              <textarea
                rows="4"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </label>

            {message && <div className="infoBox fullWidth">{String(message)}</div>}

            <div className="buttonRow fullWidth">
              <button className="primaryButton">
                <Plus size={17} /> {editingId ? "Update Buku" : "Tambah Buku"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="secondaryButton"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyBookForm);
                  }}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      <section className={`panel ${isAdmin ? "largePanel" : "bookCatalogFull"}`}>
        <div className="panelHeader">
          <div>
            <h2>Katalog Buku</h2>
            <p>Cari dan pinjam buku. Admin bisa edit dan hapus data.</p>
          </div>
          <button className="secondaryButton" onClick={load}><RefreshCcw size={16} /> Refresh</button>
        </div>

        <div className="searchBar">
          <Search size={18} />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Cari judul, kategori, author..."
            onKeyDown={(e) => e.key === "Enter" && search()}
          />
          <button onClick={search}>Cari</button>
        </div>

        <div className="bookGrid">
          {books.map((book) => (
            <article className="bookCard" key={book.id}>
              <div className="bookCover">
                {book.coverUrl ? (
                  <img src={book.coverUrl} alt={book.title} />
                ) : (
                  <span>{book.title?.slice(0, 2) || "BK"}</span>
                )}
              </div>

              <div className="bookInfo">
                <div className="bookMeta">
                  <span>{book.category?.name || "Tanpa Kategori"}</span>
                  <span>Stok {book.availableStock}</span>
                </div>

                <h3>{book.title}</h3>
                <p>{book.description || "Tidak ada deskripsi."}</p>
                <div className="bookAuthor">Penulis: {book.author?.name || "-"}</div>

                <div className="buttonRow">
                  {!isAdmin && (
                    <button className="primaryButton small" onClick={() => borrowBook(book.id)}>
                      Pinjam
                    </button>
                  )}

                  {isAdmin && (
                    <>
                      <button className="iconAction" onClick={() => editBook(book)}>
                        <Pencil size={16} />
                      </button>
                      <button className="iconAction danger" onClick={() => deleteBook(book.id)}>
                        <Trash2 size={16} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {books.length === 0 && (
          <EmptyState title="Buku tidak ditemukan" subtitle="Tambahkan buku atau coba keyword lain." />
        )}
      </section>
    </div>
  );
}


function UsersManagement() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", role: "MEMBER", password: "" });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const load = async () => {
    const res = await api.get("/users");
    setUsers(res.data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const startEdit = (user) => {
    setEditingId(user.id);
    setForm({
      name: user.name || "",
      email: user.email || "",
      role: user.role || "MEMBER",
      password: ""
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm({ name: "", email: "", role: "MEMBER", password: "" });
    setMessage("");
  };

  const submit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!editingId) {
      setMessage("Pilih user dari daftar terlebih dahulu untuk diedit. User baru dibuat lewat halaman Register.");
      return;
    }

    const payload = {
      name: form.name,
      email: form.email,
      role: form.role,
      password: form.password
    };

    try {
      await api.put(`/users/${editingId}`, payload);
      setMessage("User berhasil diperbarui.");
      cancelEdit();
      load();
    } catch (err) {
      setMessage(err?.response?.data?.message || err?.response?.data || "Gagal memperbarui user.");
    }
  };

  const remove = async (id) => {
    if (!confirm("Hapus user ini?")) return;

    try {
      await api.delete(`/users/${id}`);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || err?.response?.data || "Gagal menghapus user.");
    }
  };

  return (
    <div className="pageGrid">
      <section className="panel">
        <h2>{editingId ? "Edit User" : "Manajemen User"}</h2>
        <p className="muted">Admin bisa melihat semua user, mengubah nama, email, role, password, dan menghapus user.</p>

        <form className="form" onSubmit={submit}>
          <label>Nama
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Pilih user dari daftar"
              required
            />
          </label>

          <label>Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>

          <label>Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
              <option value="MEMBER">MEMBER</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>

          <label>Password Baru
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Kosongkan jika tidak ingin mengganti password"
            />
          </label>

          {message && <div className="infoBox">{String(message)}</div>}

          <div className="buttonRow">
            <button className="primaryButton" disabled={!editingId}>
              <Pencil size={17} /> Update User
            </button>
            {editingId && (
              <button type="button" className="secondaryButton" onClick={cancelEdit}>Batal</button>
            )}
          </div>
        </form>
      </section>

      <section className="panel largePanel">
        <div className="panelHeader">
          <div>
            <h2>Daftar User</h2>
            <p>Data user diambil langsung dari tabel users.</p>
          </div>
          <button className="secondaryButton" onClick={load}><RefreshCcw size={16} /> Refresh</button>
        </div>

        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Nama</th>
                <th>Email</th>
                <th>Role</th>
                <th>Dibuat</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.name}</td>
                  <td>{user.email}</td>
                  <td><span className={`status ${user.role?.toLowerCase()}`}>{user.role}</span></td>
                  <td>{user.createdAt ? new Date(user.createdAt).toLocaleString("id-ID") : "-"}</td>
                  <td>
                    <div className="buttonRow">
                      <button className="iconAction" onClick={() => startEdit(user)}><Pencil size={16} /></button>
                      <button className="iconAction danger" onClick={() => remove(user.id)}><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {users.length === 0 && <EmptyState title="Belum ada user" subtitle="User baru bisa dibuat lewat halaman register." />}
      </section>
    </div>
  );
}

function Authors() {
  const [authors, setAuthors] = useState([]);
  const [form, setForm] = useState({ name: "", bio: "" });
  const [editingId, setEditingId] = useState(null);

  const load = async () => setAuthors((await api.get("/authors")).data || []);

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await api.put(`/authors/${editingId}`, form);
    } else {
      await api.post("/authors", form);
    }

    setForm({ name: "", bio: "" });
    setEditingId(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm("Hapus author ini?")) return;

    await api.delete(`/authors/${id}`);
    load();
  };

  return (
    <CrudPanel
      title="Author"
      subtitle="Kelola data penulis buku."
      form={form}
      setForm={setForm}
      fields={[
        { key: "name", label: "Nama Author", type: "input" },
        { key: "bio", label: "Bio", type: "textarea" }
      ]}
      onSubmit={submit}
      editingId={editingId}
      onCancel={() => {
        setEditingId(null);
        setForm({ name: "", bio: "" });
      }}
      items={authors}
      renderItem={(a) => (
        <div className="listRow" key={a.id}>
          <div>
            <strong>{a.name}</strong>
            <span>{a.bio || "Tidak ada bio"}</span>
          </div>

          <div className="buttonRow">
            <button
              className="iconAction"
              onClick={() => {
                setEditingId(a.id);
                setForm({ name: a.name, bio: a.bio || "" });
              }}
            >
              <Pencil size={16} />
            </button>

            <button className="iconAction danger" onClick={() => remove(a.id)}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      )}
    />
  );
}

function Categories() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ name: "", description: "" });
  const [editingId, setEditingId] = useState(null);

  const load = async () => setCategories((await api.get("/categories")).data || []);

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();

    if (editingId) {
      await api.put(`/categories/${editingId}`, form);
    } else {
      await api.post("/categories", form);
    }

    setForm({ name: "", description: "" });
    setEditingId(null);
    load();
  };

  const remove = async (id) => {
    if (!confirm("Hapus kategori ini?")) return;

    await api.delete(`/categories/${id}`);
    load();
  };

  return (
    <CrudPanel
      title="Kategori"
      subtitle="Kelola kategori buku untuk pencarian dan rekomendasi AI."
      form={form}
      setForm={setForm}
      fields={[
        { key: "name", label: "Nama Kategori", type: "input" },
        { key: "description", label: "Deskripsi", type: "textarea" }
      ]}
      onSubmit={submit}
      editingId={editingId}
      onCancel={() => {
        setEditingId(null);
        setForm({ name: "", description: "" });
      }}
      items={categories}
      renderItem={(c) => (
        <div className="listRow" key={c.id}>
          <div>
            <strong>{c.name}</strong>
            <span>{c.description || "Tidak ada deskripsi"}</span>
          </div>

          <div className="buttonRow">
            <button
              className="iconAction"
              onClick={() => {
                setEditingId(c.id);
                setForm({
                  name: c.name,
                  description: c.description || ""
                });
              }}
            >
              <Pencil size={16} />
            </button>

            <button className="iconAction danger" onClick={() => remove(c.id)}>
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      )}
    />
  );
}

function CrudPanel({ title, subtitle, form, setForm, fields, onSubmit, editingId, onCancel, items, renderItem }) {
  return (
    <div className="pageGrid">
      <section className="panel">
        <h2>{editingId ? `Edit ${title}` : `Tambah ${title}`}</h2>
        <p className="muted">{subtitle}</p>

        <form className="form" onSubmit={onSubmit}>
          {fields.map((field) => (
            <label key={field.key}>{field.label}
              {field.type === "textarea" ? (
                <textarea
                  rows="5"
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                />
              ) : (
                <input
                  value={form[field.key]}
                  onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                  required
                />
              )}
            </label>
          ))}

          <div className="buttonRow">
            <button className="primaryButton">
              <Plus size={17} /> {editingId ? "Update" : "Tambah"}
            </button>

            {editingId && (
              <button type="button" className="secondaryButton" onClick={onCancel}>
                Batal
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="panel largePanel">
        <h2>Daftar {title}</h2>
        <div className="listBox">
          {items.map(renderItem)}

          {items.length === 0 && (
            <EmptyState title={`Belum ada ${title}`} subtitle="Tambahkan data terlebih dahulu." />
          )}
        </div>
      </section>
    </div>
  );
}

function Borrowings({ role }) {
  const [items, setItems] = useState([]);

  const load = async () => {
    const endpoint = role === "ADMIN" ? "/borrowings/all" : "/borrowings/my-history";
    setItems((await api.get(endpoint)).data || []);
  };

  useEffect(() => {
    load();
  }, []);

  const returnBook = async (id) => {
    await api.put(`/borrowings/return/${id}`);
    load();
  };

  return (
    <section className="panel largePanel">
      <div className="panelHeader">
        <div>
          <h2>{role === "ADMIN" ? "Semua Peminjaman" : "Riwayat Peminjaman Saya"}</h2>
          <p>Data peminjaman dan pengembalian dari backend.</p>
        </div>
        <button className="secondaryButton" onClick={load}><RefreshCcw size={16} /> Refresh</button>
      </div>

      <div className="tableWrap">
        <table>
          <thead>
            <tr>
              <th>User</th>
              <th>Buku</th>
              <th>Tgl Pinjam</th>
              <th>Deadline</th>
              <th>Tgl Kembali</th>
              <th>Status</th>
              <th>Denda</th>
              <th>Aksi</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item) => (
              <tr key={item.id}>
                <td>{item.userName}</td>
                <td>{item.bookTitle}</td>
                <td>{item.borrowDate}</td>
                <td>{item.dueDate}</td>
                <td>{item.returnDate || "-"}</td>
                <td><span className={`status ${item.status?.toLowerCase()}`}>{item.status}</span></td>
                <td>Rp {Number(item.fineAmount || 0).toLocaleString("id-ID")}</td>
                <td>
                  {item.status === "BORROWED" || item.status === "LATE" ? (
                    <button className="secondaryButton small" onClick={() => returnBook(item.id)}>
                      Kembalikan
                    </button>
                  ) : "-"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {items.length === 0 && (
        <EmptyState title="Belum ada peminjaman" subtitle="Pinjam buku dari menu Buku." />
      )}
    </section>
  );
}

function AiChat() {
  const [question, setQuestion] = useState("buku tentang AI yang tersedia?");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Selamat datang di sistem perpustakaan AI. Silahkan ajukan pertanyaanmu."
    }
  ]);
  const [loading, setLoading] = useState(false);

  const ask = async (e) => {
    e.preventDefault();

    if (!question.trim()) return;

    const userQuestion = question;

    setMessages((prev) => [...prev, { role: "user", content: userQuestion }]);
    setQuestion("");
    setLoading(true);

    try {
      const res = await api.post("/ai/chat", { question: userQuestion });

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: res.data.answer }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            err?.response?.data?.message ||
            err?.response?.data ||
            "Gagal menghubungi AI/backend."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel chatPanel">
      <div className="panelHeader">
        <div>
          <h2>AI Chat Berbasis Database</h2>
          <p>Sistem perpustakaan AI menjawab pertanyaan dengan memanfaatkan database.</p>
        </div>
        <div className="aiBadge"><Bot size={16} /> OpenRouter</div>
      </div>

      <div className="chatBox">
        {messages.map((msg, idx) => (
          <div className={`chatBubble ${msg.role}`} key={idx}>
            <div className="bubbleIcon">
              {msg.role === "assistant" ? <Bot size={16} /> : <UserRound size={16} />}
            </div>
            <pre>{msg.content}</pre>
          </div>
        ))}

        {loading && <div className="typing">AI sedang menjawab...</div>}
      </div>

      <form className="chatInput" onSubmit={ask}>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Tanya: Apa saja buku tentang AI yang tersedia?"
        />
        <button className="primaryButton"><Send size={17} /> Kirim</button>
      </form>
    </section>
  );
}

function Recommendations() {
  const [request, setRequest] = useState("Saya ingin buku yang ringan dan cocok untuk pemula");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const getRecommendations = async (e) => {
    e.preventDefault();

    if (!request.trim()) {
      setAnswer("Tulis dulu kebutuhan atau minat bacaan kamu, ya. Contohnya: saya ingin buku bisnis yang ringan.");
      return;
    }

    setLoading(true);
    setAnswer("");

    try {
      const res = await api.post("/ai/recommendations", {
        question: request
      });

      setAnswer(res.data.answer);
    } catch (err) {
      setAnswer(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Gagal mengambil rekomendasi. Pastikan backend dan API key OpenRouter sudah aktif."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="panel recommendationPanel">
      <div className="recommendHero">
        <h2>AI Book Recommendation</h2>
        <p>
          Tulis kebutuhan bacaan kamu, lalu AI akan memilih rekomendasi buku berdasarkan data yang ada di database perpustakaan.
        </p>
      </div>

      <form className="recommendForm" onSubmit={getRecommendations}>
        <label>
          Mau baca buku seperti apa?
          <textarea
            rows="4"
            value={request}
            onChange={(e) => setRequest(e.target.value)}
            placeholder="Contoh: saya ingin buku tentang bisnis yang ringan."
            required
          />
        </label>

        <button className="primaryButton" disabled={loading}>
          <Sparkles size={17} /> {loading ? "Mencari rekomendasi..." : "Cari Rekomendasi"}
        </button>
      </form>

      {answer && (
        <div className="aiResult">
          <h3>Hasil Rekomendasi</h3>
          <pre>{answer}</pre>
        </div>
      )}
    </section>
  );
}

function Loading({ text }) {
  return <div className="loading">{text}</div>;
}

function EmptyState({ title, subtitle }) {
  return (
    <div className="emptyState">
      <BookOpen size={34} />
      <strong>{title}</strong>
      <span>{subtitle}</span>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);