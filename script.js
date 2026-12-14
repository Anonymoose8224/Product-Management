const sections = [
    "create-section",
    "read-section",
    "update-section",
    "delete-section"
];
let products = [];
let nextId = 1;

function clearStatusMessage() {
    document.querySelectorAll(".status-message").forEach((el) => {
        el.textContent = "";
    });
}

function showSection(targetId) {
    sections.forEach((id) => {
        document.getElementById(id).classList.toggle("hidden", id !== targetId);
    });
    if (targetId !== "update-section") {
        document.getElementById("update-form-wrapper").classList.add("hidden");
    }
    refreshUI();
}

function getProducts() {
    return [...products];
}

function renderTable() {
    const items = getProducts();
    const tbody = document.getElementById("product-table-body");
    tbody.innerHTML = "";
    if (products.length === 0) {
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center;">No products found.</td></tr>`;
        return;
    }
    products.forEach((product) => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td>${escapeHtml(product.name)}</td>
          <td>$${product.price}</td>
          <td>${escapeHtml(product.description)}</td>
        `;
        tbody.appendChild(row);
    })
}

function renderActionLists() {
    const items = getProducts();
    const updateList = document.getElementById("update-list");
    const deleteList = document.getElementById("delete-list");
    updateList.innerHTML = "";
    deleteList.innerHTML = "";
    if (products.length === 0) {
        const emptyMessage = `<p style="text-align: center;">No products available.</p>`;
        updateList.innerHTML = emptyMessage;
        deleteList.innerHTML = emptyMessage;
        return;
    }
    products.forEach((product) => {
        const editRow = document.createElement("div");
        editRow.className = "action-row";
        const editLabel = document.createElement("span");
        editLabel.className = "action-label";
        editLabel.textContent = `${product.name} - $${product.price}`;
        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "submit-btn action-btn";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => startEdit(product.id));
        editRow.append(editLabel, editBtn);
        updateList.appendChild(editRow);

        const deleteRow = document.createElement("div");
        deleteRow.className = "action-row";
        const deleteLabel = document.createElement("span");
        deleteLabel.className = "action-label";
        deleteLabel.textContent = `${product.name} - $${product.price}`;
        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "submit-btn action-btn";
        deleteBtn.textContent = "Delete";
        deleteBtn.addEventListener("click", () => deleteProduct(product.id));
        deleteRow.append(deleteLabel, deleteBtn);
        deleteList.appendChild(deleteRow);
    });
}

function startEdit(id) {
    const product = products.find((p) => p.id === id);
    if (!product) return;
    document.getElementById("update-id").value = product.id;
    document.getElementById("update-name").value = product.name;
    document.getElementById("update-price").value = product.price;
    document.getElementById("update-description").value = product.description;
    document.getElementById("update-form-wrapper").classList.remove("hidden");
}

function deleteProduct(id) {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    const confirmed = window.confirm(
        `Are you sure you want to delete "${target.name}" ($${target.price})?`
    );
    if (!confirmed) return;
    products = products.filter((p) => p.id !== id);
    const activeEditId = Number(document.getElementById("update-id").value);
    if (activeEditId === id) {
        document.getElementById("update-id").value = "";
        document.getElementById("update-form-wrapper").classList.add("hidden");
    }
    refreshUI();
    document.getElementById("delete-status").textContent = `"${target.name}" was deleted.`;
}

function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = String(text);
    return div.innerHTML;
}

function refreshUI() {
    renderTable();
    renderActionLists();
}

const refreshButton = document.getElementById("refresh-button");
if (refreshButton) {
    refreshButton.addEventListener("click", () => {
        refreshUI();
        document.getElementById("read-status").textContent = "Product list refreshed.";
    });
}

document.getElementById("create-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const nameInput = document.getElementById("create-name");
    const priceInput = document.getElementById("create-price");
    const descInput = document.getElementById("create-description");
    const name = nameInput.value.trim();
    const price = Number(priceInput.value);
    const description = descInput.value.trim();
    if (!name || !description || Number.isNaN(price) || price < 0) return;
    products.push({
        id: nextId++,
        name,
        price,
        description
    });
    e.target.reset();
    showSection("read-section");
    document.getElementById("read-status").textContent = `Added "${name}".`;
})

document.getElementById("update-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = Number(document.getElementById("update-id").value);
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return;
    const name = document.getElementById("update-name").value.trim();
    const price = Number(document.getElementById("update-price").value);
    const description = document.getElementById("update-description").value.trim();
    if (!name || !description || Number.isNaN(price) || price < 0) return;
    products[index] = {
        id: products[index].id,
        name,
        price,
        description
    };
    document.getElementById("update-id").value = "";
    document.getElementById("update-form-wrapper").classList.add("hidden");
    showSection("read-section");
    document.getElementById("read-status").textContent = `Updated "${name}".`;
});

refreshUI();