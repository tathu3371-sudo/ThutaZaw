/* ==========================================
   BEAN BOUTIQUE - MAIN SCRIPT
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* =====================================
       1. WELCOME POPUP (Home page optional)
       ===================================== */
    const popup = document.getElementById("welcome-popup");

    if (popup && !localStorage.getItem("visited")) {
        popup.style.display = "flex";
    }

    const closeBtn = document.querySelector(".close-popup");
    if (closeBtn) {
        closeBtn.addEventListener("click", closePopup);
    }

    function closePopup() {
        if (popup) {
            popup.style.display = "none";
        }
        localStorage.setItem("visited", "true");
    }

    window.closePopup = closePopup; // expose for inline onclick


    /* =====================================
       2. EMAIL SIGNUP (Popup)
       ===================================== */
    const signupForm = document.getElementById("signupForm");

    if (signupForm) {
        signupForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const emailInput = document.getElementById("email");
            const email = emailInput ? emailInput.value.trim() : "";

            if (email !== "") {
                alert("Thank you for joining Bean Boutique!");
                localStorage.setItem("visited", "true");
                if (popup) popup.style.display = "none";
                signupForm.reset();
            }
        });
    }


    /* =====================================
       3. COFFEE SEARCH (coffee.html)
       ===================================== */
    const coffeeSearch = document.getElementById("coffeeSearch");
    const coffeeList = document.getElementById("coffeeList");

    if (coffeeSearch && coffeeList) {
        coffeeSearch.addEventListener("input", function () {
            const query = coffeeSearch.value.toLowerCase().trim();
            const cards = coffeeList.querySelectorAll(".card");

            cards.forEach(function (card) {
                const name = (card.dataset.name || "").toLowerCase();
                const text = card.textContent.toLowerCase();

                if (name.includes(query) || text.includes(query)) {
                    card.style.display = "";
                } else {
                    card.style.display = "none";
                }
            });
        });
    }


    /* =====================================
       4. ADD TO CART BUTTONS
          (inject buttons into coffee/equipment cards)
       ===================================== */
    const productCards = document.querySelectorAll(
        "#coffeeList .card, .featured .card-container .card"
    );

    productCards.forEach(function (card) {
        // Skip cart page's empty-state card
        if (card.closest("#cartItems")) return;

        const heading = card.querySelector("h3");
        if (!heading) return;

        // Avoid duplicate buttons
        if (card.querySelector(".add-to-cart")) return;

        const name = heading.textContent.trim();
        const price = extractPrice(card);

        // If no price found, skip
        if (price === null) return;

        const btn = document.createElement("button");
        btn.className = "btn add-to-cart";
        btn.type = "button";
        btn.textContent = "Add to Cart";
        btn.style.marginTop = "14px";

        btn.addEventListener("click", function () {
            addToCart(name, price);
            btn.textContent = "Added ✓";
            btn.disabled = true;

            setTimeout(function () {
                btn.textContent = "Add to Cart";
                btn.disabled = false;
            }, 1200);
        });

        card.appendChild(btn);
    });

    function extractPrice(card) {
        // Look for "Price: $12" or "<strong>Price:</strong> $25"
        const text = card.textContent;
        const match = text.match(/\$\s?(\d+(\.\d{1,2})?)/);
        return match ? parseFloat(match[1]) : null;
    }


    /* =====================================
       5. CART STORAGE HELPERS
       ===================================== */
    function getCart() {
        try {
            return JSON.parse(localStorage.getItem("cart")) || [];
        } catch (e) {
            return [];
        }
    }

    function saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    function addToCart(name, price) {
        const cart = getCart();
        const existing = cart.find(function (item) {
            return item.name === name;
        });

        if (existing) {
            existing.qty += 1;
        } else {
            cart.push({ name: name, price: price, qty: 1 });
        }

        saveCart(cart);
    }


    /* =====================================
       6. RENDER CART (cart.html)
       ===================================== */
    const cartItemsEl = document.getElementById("cartItems");

    if (cartItemsEl) {
        renderCart();
    }

    function renderCart() {
        const cart = getCart();
        const subtotalEl = document.getElementById("subtotal");
        const deliveryEl = document.getElementById("delivery");
        const totalEl = document.getElementById("total");
        const checkoutBtn = document.getElementById("checkoutButton");
        const cartMessage = document.getElementById("cartMessage");

        cartItemsEl.innerHTML = "";

        if (cart.length === 0) {
            cartItemsEl.innerHTML =
                '<div class="card">' +
                    '<h3>Shopping Cart Is Empty</h3>' +
                    '<p>You have not added any products yet.</p>' +
                    '<a href="coffee.html" class="btn">Explore Coffee</a>' +
                '</div>';

            if (subtotalEl) subtotalEl.textContent = "0.00";
            if (deliveryEl) deliveryEl.textContent = "0.00";
            if (totalEl) totalEl.textContent = "0.00";
            if (checkoutBtn) checkoutBtn.disabled = true;
            return;
        }

        if (checkoutBtn) checkoutBtn.disabled = false;

        let subtotal = 0;

        cart.forEach(function (item, index) {
            subtotal += item.price * item.qty;

            const card = document.createElement("div");
            card.className = "card";

            card.innerHTML =
                '<h3>' + item.name + '</h3>' +
                '<p><strong>Price:</strong> $' + item.price.toFixed(2) + '</p>' +
                '<p><strong>Quantity:</strong> ' +
                    '<button type="button" class="qty-btn minus" data-index="' + index + '">−</button> ' +
                    '<span class="qty-val">' + item.qty + '</span> ' +
                    '<button type="button" class="qty-btn plus" data-index="' + index + '">+</button>' +
                '</p>' +
                '<p><strong>Line Total:</strong> $' +
                    (item.price * item.qty).toFixed(2) + '</p>' +
                '<button type="button" class="btn remove-btn" data-index="' + index +
                    '" style="margin-top:12px;">Remove</button>';

            cartItemsEl.appendChild(card);
        });

        // Delivery: free above $40, else $5
        const delivery = subtotal >= 40 ? 0 : 5;
        const total = subtotal + delivery;

        if (subtotalEl) subtotalEl.textContent = subtotal.toFixed(2);
        if (deliveryEl) deliveryEl.textContent = delivery.toFixed(2);
        if (totalEl) totalEl.textContent = total.toFixed(2);

        // Attach events
        cartItemsEl.querySelectorAll(".remove-btn").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const idx = parseInt(btn.dataset.index, 10);
                removeFromCart(idx);
                renderCart();
            });
        });

        cartItemsEl.querySelectorAll(".plus").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const idx = parseInt(btn.dataset.index, 10);
                changeQty(idx, 1);
                renderCart();
            });
        });

        cartItemsEl.querySelectorAll(".minus").forEach(function (btn) {
            btn.addEventListener("click", function () {
                const idx = parseInt(btn.dataset.index, 10);
                changeQty(idx, -1);
                renderCart();
            });
        });
    }

    function removeFromCart(index) {
        const cart = getCart();
        cart.splice(index, 1);
        saveCart(cart);
    }

    function changeQty(index, delta) {
        const cart = getCart();
        if (!cart[index]) return;

        cart[index].qty += delta;

        if (cart[index].qty <= 0) {
            cart.splice(index, 1);
        }

        saveCart(cart);
    }


    /* =====================================
       7. CHECKOUT BUTTON
       ===================================== */
    const checkoutButton = document.getElementById("checkoutButton");
    const cartMessageEl = document.getElementById("cartMessage");

    if (checkoutButton) {
        checkoutButton.addEventListener("click", function () {
            const cart = getCart();

            if (cart.length === 0) {
                if (cartMessageEl) {
                    cartMessageEl.textContent =
                        "Your cart is empty. Add some products first.";
                    cartMessageEl.style.color = "#A33B3B";
                }
                return;
            }

            const total = document.getElementById("total");
            const totalText = total ? total.textContent : "0.00";

            if (cartMessageEl) {
                cartMessageEl.style.color = "#527344";
                cartMessageEl.textContent =
                    "Thank you! Your order of $" + totalText +
                    " has been placed (demo only).";
            }

            // Clear cart
            localStorage.removeItem("cart");
            renderCart();
        });
    }


    /* =====================================
       8. EVENT REGISTRATION (events.html)
       ===================================== */
    const eventForm = document.getElementById("eventForm");

    if (eventForm) {
        eventForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim();
            const chosenEvent = document.getElementById("event").value;
            const message = document.getElementById("formMessage");

            if (!name || !email || !chosenEvent) {
                message.textContent = "Please fill in all fields.";
                message.style.color = "#A33B3B";
                return;
            }

            message.style.color = "#527344";
            message.textContent =
                "Thank you, " + name + "! You have registered for the " +
                chosenEvent + ". Confirmation sent to " + email + " (demo).";

            eventForm.reset();
        });
    }


    /* =====================================
       9. SUBSCRIPTION FORM (offers.html)
       ===================================== */
    const subscriptionForm = document.getElementById("subscriptionForm");

    if (subscriptionForm) {
        subscriptionForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const name = document.getElementById("customerName").value.trim();
            const email = document.getElementById("customerEmail").value.trim();
            const plan = document.getElementById("subscriptionPlan").value;
            const message = document.getElementById("subscriptionMessage");

            if (!name || !email || !plan) {
                message.textContent = "Please fill in all fields.";
                message.style.color = "#A33B3B";
                return;
            }

            message.style.color = "#527344";
            message.textContent =
                "Thank you, " + name + "! Your interest in the " +
                plan + " has been recorded (demo).";

            subscriptionForm.reset();
        });
    }


    /* =====================================
       10. "CHOOSE PLAN" BUTTONS -> prefill form
       ===================================== */
    document.querySelectorAll('.plan-card .btn').forEach(function (btn) {
        btn.addEventListener("click", function () {
            const planCard = btn.closest(".plan-card");
            if (!planCard) return;

            const planTitle = planCard.querySelector("h3");
            if (!planTitle) return;

            const planName = planTitle.textContent.trim();
            const select = document.getElementById("subscriptionPlan");

            if (select) {
                // Match option text
                Array.from(select.options).forEach(function (option) {
                    if (option.value === planName ||
                        option.textContent.trim() === planName) {
                        select.value = option.value;
                    }
                });
            }
        });
    });

});