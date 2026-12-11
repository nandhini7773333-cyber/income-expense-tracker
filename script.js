
// Get HTML elements
const form = document.getElementById("transactionForm");
const description = document.getElementById("description");
const amount = document.getElementById("amount");
const type = document.getElementById("type");
const category = document.getElementById("category");
const date = document.getElementById("date");

const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");
const balance = document.getElementById("balance");

const transactionList = document.getElementById("transactionList");
const error = document.getElementById("error");
const search = document.getElementById("search");

// Load saved transactions
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

// Set today's date
date.value = new Date().toISOString().split("T")[0];

// Add transaction
form.addEventListener("submit", function(event) {
    event.preventDefault();

    const desc = description.value.trim();
    const money = Number(amount.value);
    const selectedCategory = category.value;
    const selectedDate = date.value;

    // Validation
    if (!desc || !selectedCategory || !selectedDate) {
        error.textContent = "Please fill all fields!";
        return;
    }

    if (!Number.isFinite(money) || money <= 0) {
        error.textContent = "Amount must be greater than zero!";
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now() + Math.random(),
        description: desc,
        amount: money,
        type: type.value,
        category: selectedCategory,
        date: selectedDate
    };

    transactions.push(transaction);

    // Save data
    saveData();

    form.reset();
    date.value = new Date().toISOString().split("T")[0];
    error.textContent = "";

    displayTransactions();
});

// Save to localStorage
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Display transactions and calculate totals
function displayTransactions() {

    transactionList.innerHTML = "";

    let income = 0;
    let expense = 0;

    // Calculate income and expenses
    transactions.forEach(({ amount, type }) => {
        if (type === "income") {
            income += amount;
        } else {
            expense += amount;
        }
    });

    // Update summary cards
    totalIncome.textContent = "₹" + income.toFixed(2);
    totalExpense.textContent = "₹" + expense.toFixed(2);
    balance.textContent = "₹" + (income - expense).toFixed(2);

    // Search filter
    const keyword = search.value.toLowerCase();

    const filteredTransactions = transactions.filter(item =>
        item.description.toLowerCase().includes(keyword) ||
        item.category.toLowerCase().includes(keyword)
    );

    // Empty message
    if (filteredTransactions.length === 0) {
        const li = document.createElement("li");
        li.className = "empty";
        li.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No matching transactions found.";
        transactionList.appendChild(li);
        return;
    }

    // Display each transaction
    filteredTransactions.forEach(item => {

        const li = document.createElement("li");
        li.className = `transaction-item ${item.type}`;

        const details = document.createElement("div");

        const heading = document.createElement("strong");
        heading.textContent = item.description;

        const info = document.createElement("p");
        info.textContent = `${item.category} | ${item.date}`;

        details.append(heading, info);

        const money = document.createElement("span");
        money.className = "money";
        money.textContent =
            (item.type === "income" ? "+" : "-") +
            "₹" + item.amount.toFixed(2);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.setAttribute("aria-label",
            "Delete " + item.description);

        deleteButton.addEventListener("click", () => {
            deleteTransaction(item.id);
        });

        li.append(details, money, deleteButton);

        transactionList.appendChild(li);
    });
}

// Delete transaction
function deleteTransaction(id) {
    transactions = transactions.filter(
        item => item.id !== id
    );

    saveData();
    displayTransactions();
}

// Search transactions
search.addEventListener("input", displayTransactions);

// Dark mode toggle
const themeBtn = document.getElementById("themeBtn");

themeBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark");

    const isDark = document.body.classList.contains("dark");

    themeBtn.textContent = isDark
        ? "☀️ Light Mode"
        : "🌙 Dark Mode";
});

// Initial display
displayTransactions();
