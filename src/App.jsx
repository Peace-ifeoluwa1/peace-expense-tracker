import { useEffect, useState } from "react";
import "./App.css";

const categories = [
  "Food",
  "Transport",
  "Shopping",
  "Bills",
  "Education",
  "Salary",
  "Other",
];

// Helper to get today's date in local time (YYYY-MM-DD)
const getTodayDate = () => {
  const today = new Date();
  const offset = today.getTimezoneOffset() * 60000;
  return new Date(today.getTime() - offset).toISOString().split("T")[0];
};

function App() {
  const [transactions, setTransactions] = useState(() => {
    try {
      const saved = localStorage.getItem("transactions");
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error("Failed to parse transactions from localStorage:", error);
      return [];
    }
  });

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState("expense");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState(getTodayDate());

  const [editingId, setEditingId] = useState(null);

  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((total, item) => total + item.amount, 0);

  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((total, item) => total + item.amount, 0);

  const balance = income - expenses;

  function resetForm() {
    setTitle("");
    setAmount("");
    setType("expense");
    setCategory("Food");
    setDate(getTodayDate());
    setEditingId(null);
  }

  function handleSubmit(e) {
    e.preventDefault();

    const parsedAmount = Number(amount);

    if (!title.trim() || isNaN(parsedAmount) || parsedAmount <= 0 || !date) {
      alert("Please enter valid transaction details.");
      return;
    }

    const transaction = {
      id: editingId || Date.now(),
      title: title.trim(),
      amount: parsedAmount,
      type,
      category,
      date,
    };

    if (editingId) {
      setTransactions((prev) =>
        prev.map((item) => (item.id === editingId ? transaction : item))
      );
    } else {
      setTransactions((prev) => [transaction, ...prev]);
    }

    resetForm();
  }

  function editTransaction(item) {
    setTitle(item.title);
    setAmount(String(item.amount)); // Keep input state consistent as string
    setType(item.type);
    setCategory(item.category);
    setDate(item.date);
    setEditingId(item.id);
  }

  function deleteTransaction(id) {
    if (window.confirm("Are you sure you want to delete this transaction?")) {
      setTransactions((prev) => prev.filter((item) => item.id !== id));
      // Reset form if the user deletes the item they are currently editing
      if (editingId === id) {
        resetForm();
      }
    }
  }

  const filteredTransactions = transactions.filter((item) => {
    const matchesType = filterType === "all" || item.type === filterType;
    const matchesCategory =
      filterCategory === "all" || item.category === filterCategory;
    const matchesStart = !startDate || item.date >= startDate;
    const matchesEnd = !endDate || item.date <= endDate;

    return matchesType && matchesCategory && matchesStart && matchesEnd;
  });

  const spendingByCategory = categories
    .map((cat) => ({
      name: cat,
      total: transactions
        .filter((item) => item.category === cat && item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0),
    }))
    .filter((item) => item.total > 0);

  const highestSpending = Math.max(
    ...spendingByCategory.map((item) => item.total),
    1
  );

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Manage your money with ease.</p>
        </div>
        <span className="logo">ET</span>
      </header>

      <main className="container">
        <section className="summary">
          <div className="summary-card balance-card">
            <p>Total Balance</p>
            <h2>
              {balance < 0 ? "-" : ""}₦{Math.abs(balance).toLocaleString()}
            </h2>
          </div>

          <div className="summary-card">
            <p>Total Income</p>
            <h2 className="income-text">+₦{income.toLocaleString()}</h2>
          </div>

          <div className="summary-card">
            <p>Total Expenses</p>
            <h2 className="expense-text">-₦{expenses.toLocaleString()}</h2>
          </div>
        </section>

        <section className="content-grid">
          <div className="panel">
            <h3>{editingId ? "Edit Transaction" : "Add Transaction"}</h3>

            <form onSubmit={handleSubmit}>
              <label>Transaction Title</label>
              <input
                type="text"
                placeholder="e.g. Grocery shopping"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <label>Amount (₦)</label>
              <input
                type="number"
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />

              <label>Transaction Type</label>
              <select value={type} onChange={(e) => setType(e.target.value)}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <label>Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />

              <button type="submit" className="submit-btn">
                {editingId ? "Update Transaction" : "Add Transaction"}
              </button>

              {editingId && (
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel Edit
                </button>
              )}
            </form>
          </div>

          <div className="panel chart-panel">
            <h3>Spending by Category</h3>

            {spendingByCategory.length === 0 ? (
              <p className="empty-message">No expenses recorded yet.</p>
            ) : (
              spendingByCategory.map((item) => (
                <div className="chart-item" key={item.name}>
                  <div className="chart-label">
                    <span>{item.name}</span>
                    <span>₦{item.total.toLocaleString()}</span>
                  </div>

                  <div className="bar-background">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${(item.total / highestSpending) * 100}%`,
                      }}
                    ></div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="panel transactions-panel">
          <h3>Transaction History</h3>

          <div className="filters">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="income">Income</option>
              <option value="expense">Expense</option>
            </select>

            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <input
              type="date"
              aria-label="Start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            <input
              type="date"
              aria-label="End date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="transaction-list">
            {filteredTransactions.length === 0 ? (
              <p className="empty-message">No transactions found.</p>
            ) : (
              filteredTransactions.map((item) => (
                <div className="transaction" key={item.id}>
                  <div className="transaction-info">
                    <h4>{item.title}</h4>
                    <p>
                      {item.category} • {item.date}
                    </p>
                  </div>

                  <div className="transaction-actions">
                    <strong
                      className={
                        item.type === "income" ? "income-text" : "expense-text"
                      }
                    >
                      {item.type === "income" ? "+" : "-"}₦
                      {item.amount.toLocaleString()}
                    </strong>

                    <button
                      type="button"
                      onClick={() => editTransaction(item)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => deleteTransaction(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;