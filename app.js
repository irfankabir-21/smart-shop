//Wait for the DOM to load
document.addEventListener("DOMContentLoaded", () => {
  const BDT_CONVERSION_RATE = 115; // 1 USD = 115 BDT
  let allProducts = []; // To store products fetched from API
  let cart = []; // To store items added to the cart
  let userBalance = 1000;
  let couponApplied = false;

  //Sample reviews data
  const reviews = [
    {
      reviewer: "Ahmed Hossain",
      comment: "Great products and fast shipping! Will definitely shop again.",
      rating: 5,
      date: "2025-10-20",
    },
    {
      reviewer: "Mohammed Ibrahim",
      comment:
        "The quality of the item was okay, not the best, but good for the price.",
      rating: 3,
      date: "2025-10-18",
    },
    {
      reviewer: "Saptarshi Barua",
      comment: "Fantastic customer service! They resolved my issue in minutes.",
      rating: 5,
      date: "2025-10-15",
    },
  ];

  const productList = document.getElementById("product-list");
  const cartItemsList = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("subtotal");
  const deliveryChargeEl = document.getElementById("delivery-charge");
  const discountEl = document.getElementById("discount");
  const finalTotalEl = document.getElementById("final-total");
  const userBalanceEl = document.getElementById("user-balance");
  const addMoneyBtn = document.getElementById("add-money-btn");
  const applyCouponBtn = document.getElementById("apply-coupon-btn");
  const couponCodeInput = document.getElementById("coupon-code");
  const warningMessage = document.getElementById("warning-message");
  const searchBox = document.getElementById("search-box");
  const reviewList = document.getElementById("review-list");
  const backToTopBtn = document.getElementById("back-to-top");

  userBalanceEl.innerText = userBalance.toFixed(2);

  // Fetch products from the API
  fetch("https://fakestoreapi.com/products")
    .then((res) => res.json())
    .then((products) => {
      // **FIX: Convert prices to BDT right after fetching**
      allProducts = products.map((product) => {
        product.price = product.price * BDT_CONVERSION_RATE;
        return product;
      });
      displayProducts(allProducts); // Display them
    })
    .catch((err) => {
      console.error("Error fetching products:", err);
      productList.innerHTML =
        "<p class='text-red-500'>Failed to load products.</p>";
    });

  // **FIX: Display reviews directly from our variable**
  displayReviews(reviews);

  // DISPLAY FUNCTIONS

  function displayProducts(products) {
    productList.innerHTML = "";
    if (products.length === 0) {
      productList.innerHTML =
        "<p class='text-center col-span-4'>No products found.</p>";
      return;
    }

    products.forEach((product) => {
      const productCard = document.createElement("div");
      productCard.className = "bg-white p-4 rounded-lg shadow-md flex flex-col";
      productCard.innerHTML = `
                <img src="${product.image}" alt="${
        product.title
      }" class="h-48 w-full object-contain mb-4">
                <h3 class="text-lg font-semibold mb-2 flex-grow">${
                  product.title
                }</h3>
                <div class="flex justify-between items-center mb-2">
                    <span class="text-xl font-bold text-blue-600">BDT ${product.price.toFixed(
                      2
                    )}</span>
                    <span class="text-yellow-500">${"★".repeat(
                      Math.round(product.rating.rate)
                    )}</span>
                </div>
                <button class="add-to-cart-btn w-full bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600 transition">
                    Add to Cart
                </button>
            `;

      productCard
        .querySelector(".add-to-cart-btn")
        .addEventListener("click", () => {
          addToCart(product);
        });

      productList.appendChild(productCard);
    });
  }

  // Function to display reviews
  function displayReviews(reviews) {
    reviewList.innerHTML = ""; // Clear loading text
    reviews.forEach((review) => {
      const reviewCard = document.createElement("div");
      reviewCard.className = "bg-white p-6 rounded-lg shadow-md";
      reviewCard.innerHTML = `
                <div class="flex justify-between items-center mb-2">
                    <h4 class="text-lg font-semibold">${review.reviewer}</h4>
                    <span class="text-yellow-500">${"★".repeat(
                      review.rating
                    )}</span>
                </div>
                <p class="text-gray-600 mb-2">"${review.comment}"</p>
                <span class="text-sm text-gray-400">${review.date}</span>
            `;
      reviewList.appendChild(reviewCard);
    });
  }

  function addToCart(product) {
    cart.push(product);
    updateCart();
  }

  function removeFromCart(cartIndex) {
    cart.splice(cartIndex, 1); // Remove item from cart array
    updateCart();
  }

  function updateCart() {
    if (cart.length === 0) {
      cartItemsList.innerHTML =
        '<p class="text-gray-500 text-center py-4">Your cart is empty.</p>';
    } else {
      cartItemsList.innerHTML = ""; // Clear the list
      cart.forEach((item, index) => {
        const cartItem = document.createElement("div");
        cartItem.className = "flex justify-between items-center py-2";
        cartItem.innerHTML = `
                    <span class="flex-grow truncate" title="${item.title}">${
          item.title
        }</span>
                    <span class="font-semibold w-24 text-right">BDT ${item.price.toFixed(
                      2
                    )}</span>
                    <button class="remove-from-cart-btn ml-2 text-red-500 font-bold" data-index="${index}">X</button>
                `;
        cartItemsList.appendChild(cartItem);
      });

      document.querySelectorAll(".remove-from-cart-btn").forEach((button) => {
        button.addEventListener("click", (e) => {
          const indexToRemove = parseInt(e.target.getAttribute("data-index"));
          removeFromCart(indexToRemove);
        });
      });
    }

    // Calculate Totals
    const subtotal = cart.reduce((sum, item) => sum + item.price, 0);
    const deliveryCharge = cart.length > 0 ? 50.0 : 0.0;

    let discount = 0;
    if (couponApplied) {
      discount = subtotal * 0.1; // 10% discount
    }

    const finalTotal = subtotal + deliveryCharge - discount;

    subtotalEl.innerText = `BDT ${subtotal.toFixed(2)}`;
    deliveryChargeEl.innerText = `BDT ${deliveryCharge.toFixed(2)}`;
    discountEl.innerText = `BDT ${discount.toFixed(2)}`;
    finalTotalEl.innerText = `BDT ${finalTotal.toFixed(2)}`;

    // Check Balance
    if (finalTotal > userBalance) {
      warningMessage.innerText =
        "Warning: Total exceeds your available balance!";
      finalTotalEl.classList.add("text-red-600");
    } else {
      warningMessage.innerText = "";
      finalTotalEl.classList.remove("text-red-600");
    }
  }

  // Add Money Button
  addMoneyBtn.addEventListener("click", () => {
    userBalance += 1000;
    userBalanceEl.innerText = userBalance.toFixed(2);
    updateCart(); // Re-check balance
  });

  // Apply Coupon Button
  applyCouponBtn.addEventListener("click", () => {
    if (couponCodeInput.value === "SMART10") {
      couponApplied = true;
      warningMessage.innerText = "Coupon 'SMART10' applied!";
      warningMessage.classList.remove("text-red-600");
      warningMessage.classList.add("text-green-600");
      updateCart();
    } else {
      couponApplied = false;
      warningMessage.innerText = "Invalid coupon code.";
      warningMessage.classList.add("text-red-600");
      warningMessage.classList.remove("text-green-600");
      updateCart();
    }
  });

  //Search Filter
  searchBox.addEventListener("keyup", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const filteredProducts = allProducts.filter((product) =>
      product.title.toLowerCase().includes(searchTerm)
    );
    displayProducts(filteredProducts);
  });

  //Back to Top
  backToTopBtn.addEventListener("click", () => {
    window.scrollTo(0, 0);
  });

  //Contact form
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    thankYouMessage.innerText = "Thank you! Your message has been sent.";

    contactForm.reset();

    setTimeout(() => {
      thankYouMessage.innerText = "";
    }, 5000);
  });
  //INITIAL CART UPDATE
  updateCart();
});
