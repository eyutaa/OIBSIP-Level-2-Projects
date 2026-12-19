
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const pizzas = [
  {
    id: 1,
    name: "Margherita Classic",
    category: "Classic",
    price: 420,
    description: "Fresh mozzarella, basil, tomato sauce and olive oil.",
    image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900&q=85",
  },
  {
    id: 2,
    name: "Pepperoni Feast",
    category: "Popular",
    price: 520,
    description: "Pepperoni, mozzarella and our signature tomato sauce.",
    image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=900&q=85",
  },
  {
    id: 3,
    name: "Garden Delight",
    category: "Vegetarian",
    price: 460,
    description: "Mushrooms, peppers, onions, olives and fresh tomatoes.",
    image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85",
  },
  {
    id: 4,
    name: "BBQ Chicken",
    category: "Special",
    price: 580,
    description: "Grilled chicken, smoky BBQ sauce and red onions.",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=85",
  },
  {
    id: 5,
    name: "Four Cheese",
    category: "Classic",
    price: 550,
    description: "A delicious blend of four rich and creamy cheeses.",
    image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=900&q=85",
  },
  {
    id: 6,
    name: "Spicy Chicken",
    category: "Special",
    price: 590,
    description: "Spicy chicken, jalapeños, cheese and fresh herbs.",
    image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=900&q=85",
  },
  {
    id: 7,
    name: "Mushroom Supreme",
    category: "Vegetarian",
    price: 480,
    description: "Mushrooms, mozzarella, garlic and creamy sauce.",
    image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=900&q=85",
  },
  {
    id: 8,
    name: "Meat Lovers",
    category: "Popular",
    price: 650,
    description: "A generous combination of our favourite meat toppings.",
    image: "https://images.unsplash.com/photo-1548369937-47519962c11a?w=900&q=85",
  },
];

const toppings = [
  { name: "Extra cheese", price: 50 },
  { name: "Mushrooms", price: 30 },
  { name: "Olives", price: 25 },
  { name: "Pepperoni", price: 60 },
  { name: "Jalapeños", price: 25 },
  { name: "Chicken", price: 70 },
];

const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

function App() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState(() => readStorage("pizzaNovaCart", []));
  const [favorites, setFavorites] = useState(() => readStorage("pizzaNovaFavorites", []));
  const [orders, setOrders] = useState(() => readStorage("pizzaNovaOrders", []));

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Join Us popup state
  const [joinOpen, setJoinOpen] = useState(false);
  const [joinEmail, setJoinEmail] = useState("");
  const [joinSuccess, setJoinSuccess] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    payment: "Cash on delivery",
  });

  const [builder, setBuilder] = useState({
    size: "Medium",
    crust: "Classic",
    toppings: [],
  });

  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("pizzaNovaCart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("pizzaNovaFavorites", JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("pizzaNovaOrders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Close Join Us popup with Escape key
  useEffect(() => {
    if (!joinOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        setJoinOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [joinOpen]);

  const categories = [
    "All",
    "Classic",
    "Popular",
    "Vegetarian",
    "Special",
    "Favorites",
  ];

  const filteredPizzas = useMemo(() => {
    let result = pizzas.filter((pizza) => {
      const matchesCategory =
        category === "All" ||
        (category === "Favorites"
          ? favorites.includes(pizza.id)
          : pizza.category === category);

      const matchesSearch =
        pizza.name.toLowerCase().includes(search.toLowerCase()) ||
        pizza.description.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });

    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "name") {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [category, search, sort, favorites]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const builderPrice =
    350 +
    (builder.size === "Small" ? 0 : builder.size === "Medium" ? 100 : 200) +
    (builder.crust === "Thin" ? 0 : builder.crust === "Classic" ? 30 : 70) +
    builder.toppings.reduce((total, topping) => {
      const found = toppings.find((item) => item.name === topping);
      return total + (found ? found.price : 0);
    }, 0);

  const money = (amount) => `ETB ${amount.toLocaleString()}`;

  function showToast(message) {
    setToast(message);
  }

  function goToSection(section) {
    setPage("home");
    setMobileMenuOpen(false);

    setTimeout(() => {
      if (section === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        document.getElementById(section)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }, 80);
  }

  function openOrders() {
    setPage("orders");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // DELETE ONE ORDER FROM HISTORY
  function deleteOrder(orderId) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this order from your history?"
    );

    if (!confirmed) return;

    setOrders((current) =>
      current.filter((order) => order.id !== orderId)
    );

    showToast("Order removed from your history.");
  }

  // CLEAR ALL ORDER HISTORY
  function clearOrderHistory() {
    if (orders.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to clear your entire order history? This cannot be undone."
    );

    if (!confirmed) return;

    setOrders([]);
    showToast("Your order history has been cleared.");
  }

  function addToCart(pizza) {
    setCart((current) => {
      const existing = current.find((item) => item.id === pizza.id);

      if (existing) {
        return current.map((item) =>
          item.id === pizza.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...current, { ...pizza, quantity: 1 }];
    });

    showToast(`${pizza.name} added to your cart!`);
  }

  function updateQuantity(id, change) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    setCart((current) => current.filter((item) => item.id !== id));
    showToast("Item removed from your cart.");
  }

  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function toggleTopping(name) {
    setBuilder((current) => ({
      ...current,
      toppings: current.toppings.includes(name)
        ? current.toppings.filter((item) => item !== name)
        : [...current.toppings, name],
    }));
  }

  function addCustomPizza() {
    const customPizza = {
      id: `custom-${Date.now()}`,
      name: "Your Custom Pizza",
      category: "Custom",
      price: builderPrice,
      description: `${builder.size} size, ${builder.crust} crust, ${builder.toppings.join(", ") || "no extra toppings"}.`,
      quantity: 1,
    };

    setCart((current) => [...current, customPizza]);
    setBuilderOpen(false);
    setBuilder({
      size: "Medium",
      crust: "Classic",
      toppings: [],
    });
    showToast("Your custom pizza was added to the cart!");
  }

  // Join Us form submission
  function joinPizzaNova(event) {
    event.preventDefault();

    const email = joinEmail.trim().toLowerCase();

    if (!email) return;

    const subscribers = readStorage("pizzaNovaSubscribers", []);

    if (subscribers.includes(email)) {
      showToast("This email has already joined PizzaNova.");
      return;
    }

    localStorage.setItem(
      "pizzaNovaSubscribers",
      JSON.stringify([...subscribers, email])
    );

    setJoinSuccess(true);
    setJoinEmail("");
  }

  function openJoinPopup() {
    setJoinSuccess(false);
    setJoinEmail("");
    setJoinOpen(true);
    setMobileMenuOpen(false);
  }

  function placeOrder(event) {
    event.preventDefault();

    if (!cart.length) {
      showToast("Your cart is empty.");
      return;
    }

    const newOrder = {
      id: `PN-${Date.now().toString().slice(-7)}`,
      date: new Date().toLocaleString(),
      items: cart.map((item) => ({ ...item })),
      total: cartTotal,
      customer: { ...customer },
      status: "Order received",
    };

    setOrders((current) => [newOrder, ...current]);
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    setCustomer({
      name: "",
      phone: "",
      address: "",
      payment: "Cash on delivery",
    });
    setPage("orders");
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast("Your demo order has been placed!");
  }

  return (
    <div className="app">
      <div className="announcement">
        <span>✦</span>
        Freshly baked happiness, delivered to your door.
        <span>✦</span>
      </div>

      <header className="navbar">
        <button className="logo logo-button" onClick={() => goToSection("home")}>
          <span className="logo-icon">🍕</span>
          <span className="pizza-word">Pizza</span>
          <span className="nova-word">Nova</span>
        </button>

        <button
          className="mobile-menu-button"
          onClick={() => setMobileMenuOpen((open) => !open)}
          aria-label="Toggle navigation"
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>

        <nav className={`nav-links ${mobileMenuOpen ? "active" : ""}`}>
          <button
            className={page === "home" ? "nav-active" : ""}
            onClick={() => goToSection("home")}
          >
            Home
          </button>
          <button onClick={() => goToSection("menu")}>Our Menu</button>
          <button onClick={() => goToSection("about")}>About</button>
          <button onClick={() => goToSection("contact")}>Contact</button>
          <button
            className={page === "orders" ? "nav-active" : ""}
            onClick={openOrders}
          >
            My Orders
          </button>
          <button
            className="primary-button nav-build-button"
            onClick={() => {
              setBuilderOpen(true);
              setMobileMenuOpen(false);
            }}
          >
            Build Your Pizza
          </button>
        </nav>

        <div className="nav-actions">
          <button className="join-us-button" onClick={openJoinPopup}>
            Join Us
          </button>

          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping cart"
          >
            🛒 Cart <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      {page === "home" ? (
        <main>
          <section className="hero-section" id="home">
            <div className="hero-content">
              <div className="eyebrow">
                <span />
                THE ART OF GREAT PIZZA
              </div>

              <h1>
                A little slice
                <br />
                of <em>happiness.</em>
              </h1>

              <p>
                Handcrafted with fresh ingredients, baked with love and
                delivered straight to your door.
              </p>

              <div className="hero-buttons">
                <button className="primary-button" onClick={() => goToSection("menu")}>
                  Explore our menu <span>→</span>
                </button>
                <button
                  className="secondary-button"
                  onClick={() => setBuilderOpen(true)}
                >
                  Build your pizza ✦
                </button>
              </div>

              <div className="hero-rating">
                <span>★★★★★</span>
                <p>Made fresh. Served with love.</p>
              </div>
            </div>

            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&q=90"
                alt="Freshly baked pizza"
              />
              <div className="hero-image-label">
                <span>Fresh from our oven</span>
                <strong>Made for pizza lovers.</strong>
              </div>
            </div>
          </section>

          <section className="benefits-section">
            <div className="benefit-item">
              <span>🍅</span>
              <div>
                <h3>Fresh Ingredients</h3>
                <p>Quality in every bite</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>🔥</span>
              <div>
                <h3>Oven Baked</h3>
                <p>Freshly baked every time</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>🚴</span>
              <div>
                <h3>Fast Delivery</h3>
                <p>At your doorstep</p>
              </div>
            </div>
            <div className="benefit-item">
              <span>❤️</span>
              <div>
                <h3>Made with Love</h3>
                <p>Happiness in every slice</p>
              </div>
            </div>
          </section>

          <section className="menu-section section-padding" id="menu">
            <div className="section-heading">
              <div>
                <div className="eyebrow">
                  <span />
                  DISCOVER YOUR FAVOURITE
                </div>
                <h2>Our delicious menu</h2>
                <p>
                  From timeless classics to bold new flavours, find your
                  perfect pizza.
                </p>
              </div>
            </div>

            <div className="menu-controls">
              <div className="category-list">
                {categories.map((item) => (
                  <button
                    key={item}
                    className={`category-button ${category === item ? "active" : ""}`}
                    onClick={() => setCategory(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>

              <div className="menu-search">
                <input
                  type="search"
                  placeholder="Search pizzas..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
                <select
                  value={sort}
                  onChange={(event) => setSort(event.target.value)}
                  aria-label="Sort pizzas"
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price: Low to high</option>
                  <option value="high">Price: High to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {filteredPizzas.length > 0 ? (
              <div className="pizza-grid">
                {filteredPizzas.map((pizza) => (
                  <article className="pizza-card" key={pizza.id}>
                    <div className="pizza-image">
                      <img src={pizza.image} alt={pizza.name} loading="lazy" />
                      <span className="pizza-category">{pizza.category}</span>
                      <button
                        className={`favorite-button ${favorites.includes(pizza.id) ? "selected" : ""}`}
                        onClick={() => toggleFavorite(pizza.id)}
                        aria-label="Add to favorites"
                      >
                        {favorites.includes(pizza.id) ? "♥" : "♡"}
                      </button>
                    </div>

                    <div className="pizza-info">
                      <div className="pizza-title-row">
                        <h3>{pizza.name}</h3>
                        <strong>{money(pizza.price)}</strong>
                      </div>
                      <p>{pizza.description}</p>
                      <button className="add-button" onClick={() => addToCart(pizza)}>
                        Add to cart <span>+</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-results">
                <span>🍕</span>
                <h2>No pizzas found</h2>
                <p>Try another search or choose a different category.</p>
                <button
                  className="secondary-button"
                  onClick={() => {
                    setCategory("All");
                    setSearch("");
                  }}
                >
                  Show all pizzas
                </button>
              </div>
            )}
          </section>

          <section className="custom-promo section-padding">
            <div className="custom-promo-content">
              <div className="eyebrow">
                <span />
                YOUR PIZZA, YOUR WAY
              </div>
              <h2>
                Create your
                <br />
                <em>own masterpiece.</em>
              </h2>
              <p>
                Choose your favourite size, crust and toppings. Make a pizza
                that is completely yours.
              </p>
              <button className="primary-button" onClick={() => setBuilderOpen(true)}>
                Start building <span>→</span>
              </button>
            </div>
            <div className="custom-promo-image">
              <img
                src="https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=1000&q=85"
                alt="Delicious pizza with fresh toppings"
                loading="lazy"
              />
            </div>
          </section>

          <section className="about-section section-padding" id="about">
            <div className="about-image">
              <img
                src="https://images.unsplash.com/photo-1579751626657-72bc17010498?w=1000&q=85"
                alt="Pizza being prepared"
                loading="lazy"
              />
            </div>
            <div className="about-content">
              <div className="eyebrow">
                <span />
                A LITTLE ABOUT US
              </div>
              <h2>
                Good food.
                <br />
                <em>Good moments.</em>
              </h2>
              <p>
                At PizzaNova, we believe that great pizza brings people
                together. We prepare every pizza with care, fresh ingredients
                and a passion for flavour.
              </p>
              <p>
                Whether you are sharing with friends or enjoying a quiet
                evening, there is always a place for one more slice.
              </p>
              <button className="secondary-button" onClick={() => goToSection("menu")}>
                Discover our menu →
              </button>
            </div>
          </section>

          <section className="newsletter-section section-padding" id="contact">
            <div className="eyebrow">
              <span />
              STAY CONNECTED
            </div>
            <h2>Let's make your day more delicious.</h2>
            <p>
              Have a question about an order? Open your cart or check your
              order history for your latest demo orders.
            </p>
            <button className="primary-button" onClick={openOrders}>
              View my orders →
            </button>
          </section>
        </main>
      ) : (
        <main className="orders-page section-padding">
          <button className="secondary-button back-button" onClick={() => goToSection("home")}>
            ← Back to home
          </button>

          <div className="section-heading orders-heading">
            <div>
              <div className="eyebrow">
                <span />
                YOUR PIZZANOVA ACCOUNT
              </div>
              <h1>Order history</h1>
              <p>
                Here you can find the orders you have placed during this
                session.
              </p>
            </div>
            <div className="order-count">
              <strong>{orders.length}</strong>
              <span>Total orders</span>
            </div>
          </div>

          {orders.length > 0 && (
            <div className="order-history-actions">
              <p>
                You have {orders.length} saved{" "}
                {orders.length === 1 ? "order" : "orders"}.
              </p>
              <button
                className="clear-history-button"
                onClick={clearOrderHistory}
              >
                <span>🗑</span> Clear All History
              </button>
            </div>
          )}

          {orders.length === 0 ? (
            <div className="empty-results">
              <span>🧾</span>
              <h2>No orders yet</h2>
              <p>
                Your order history is empty. Explore our menu and place your
                first demo order.
              </p>
              <button className="primary-button" onClick={() => goToSection("menu")}>
                Explore the menu →
              </button>
            </div>
          ) : (
            <div className="order-list">
              {orders.map((order) => (
                <article className="order-card" key={order.id}>
                  <div className="order-card-header">
                    <div>
                      <span className="order-number">{order.id}</span>
                      <h2>Your pizza order</h2>
                      <p>{order.date}</p>
                    </div>
                    <span className="order-status">{order.status}</span>
                  </div>

                  <div className="order-items">
                    {order.items.map((item, index) => (
                      <div className="order-item" key={`${item.id}-${index}`}>
                        <span>{item.name} × {item.quantity}</span>
                        <strong>{money(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="order-customer-details">
                    <p><strong>Name:</strong> {order.customer.name}</p>
                    <p><strong>Phone:</strong> {order.customer.phone}</p>
                    <p><strong>Delivery address:</strong> {order.customer.address}</p>
                    <p><strong>Payment:</strong> {order.customer.payment}</p>
                  </div>

                  <div className="order-total">
                    <span>Order total</span>
                    <strong>{money(order.total)}</strong>
                  </div>

                  <div className="order-card-actions">
                    <button
                      className="delete-order-button"
                      onClick={() => deleteOrder(order.id)}
                    >
                      <span>🗑</span> Delete Order
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      )}

      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="logo">
              <span className="logo-icon">🍕</span>
              <span className="pizza-word">Pizza</span>
              <span className="nova-word">Nova</span>
            </div>
            <p>
              Freshly baked happiness, made with love and delivered to your
              door.
            </p>
          </div>

          <div className="footer-links">
            <h3>Explore</h3>
            <button onClick={() => goToSection("home")}>Home</button>
            <button onClick={() => goToSection("menu")}>Our menu</button>
            <button onClick={() => goToSection("about")}>About us</button>
          </div>

          <div className="footer-links">
            <h3>Your account</h3>
            <button onClick={openOrders}>Order history</button>
            <button onClick={() => setCartOpen(true)}>Shopping cart</button>
            <button onClick={() => setBuilderOpen(true)}>Build a pizza</button>
            <button onClick={openJoinPopup}>Join PizzaNova</button>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 PizzaNova. All rights reserved.</p>
          <p>Made with ♥ for pizza lovers.</p>
        </div>
      </footer>

      {/* JOIN US POPUP */}
      {joinOpen && (
        <div
          className="join-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setJoinOpen(false);
          }}
        >
          <section
            className="join-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="join-modal-title"
          >
            <button
              className="join-close-button"
              onClick={() => setJoinOpen(false)}
              aria-label="Close Join Us popup"
            >
              ×
            </button>

            {!joinSuccess ? (
              <>
                <div className="join-modal-icon">🍕</div>

                <div className="eyebrow join-eyebrow">
                  <span />
                  WELCOME TO PIZZANOVA
                </div>

                <h2 id="join-modal-title">
                  Join <em>PizzaNova.</em>
                </h2>

                <p>
                  Become part of our pizza family! Get delicious updates,
                  special offers and fresh news delivered to your inbox.
                </p>

                <form className="join-form" onSubmit={joinPizzaNova}>
                  <label htmlFor="join-email">Your email address</label>
                  <input
                    id="join-email"
                    type="email"
                    placeholder="you@example.com"
                    value={joinEmail}
                    onChange={(event) => setJoinEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />

                  <button className="primary-button" type="submit">
                    Join PizzaNova <span>→</span>
                  </button>
                </form>

                <small className="join-note">
                  Fresh pizza news. No spam. Just good taste.
                </small>
              </>
            ) : (
              <div className="join-success">
                <div className="join-modal-icon">💛</div>

                <div className="eyebrow join-eyebrow">
                  <span />
                  YOU'RE ON THE LIST
                </div>

                <h2 id="join-modal-title">
                  Welcome to the <em>family!</em>
                </h2>

                <p>
                  Thank you for joining PizzaNova. We're happy to have you
                  with us!
                </p>

                <button
                  className="primary-button"
                  onClick={() => setJoinOpen(false)}
                >
                  Continue exploring →
                </button>
              </div>
            )}
          </section>
        </div>
      )}

      {cartOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false);
          }}
        >
          <section className="cart-drawer">
            <div className="modal-heading">
              <div>
                <div className="eyebrow"><span /> YOUR SELECTION</div>
                <h2>Your cart</h2>
              </div>
              <button className="close-button" onClick={() => setCartOpen(false)} aria-label="Close cart">
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-results">
                <span>🛒</span>
                <h2>Your cart is empty</h2>
                <p>Add a delicious pizza from our menu to get started.</p>
                <button
                  className="primary-button"
                  onClick={() => {
                    setCartOpen(false);
                    goToSection("menu");
                  }}
                >
                  Explore menu
                </button>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <div className="cart-item-info">
                        <h3>{item.name}</h3>
                        <p>{money(item.price)}</p>
                        <small>{item.description}</small>
                      </div>
                      <div className="quantity-controls">
                        <button onClick={() => updateQuantity(item.id, -1)}>−</button>
                        <strong>{item.quantity}</strong>
                        <button onClick={() => updateQuantity(item.id, 1)}>+</button>
                      </div>
                      <button className="remove-button" onClick={() => removeFromCart(item.id)}>
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="cart-summary">
                  <div><span>Items</span><strong>{cartCount}</strong></div>
                  <div className="cart-total"><span>Total</span><strong>{money(cartTotal)}</strong></div>
                  <button
                    className="primary-button checkout-button"
                    onClick={() => {
                      setCartOpen(false);
                      setCheckoutOpen(true);
                    }}
                  >
                    Continue to checkout →
                  </button>
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {checkoutOpen && (
        <div className="modal-overlay">
          <section className="checkout-modal">
            <div className="modal-heading">
              <div>
                <div className="eyebrow"><span /> ALMOST THERE</div>
                <h2>Checkout</h2>
              </div>
              <button className="close-button" onClick={() => setCheckoutOpen(false)} aria-label="Close checkout">
                ×
              </button>
            </div>

            <form className="checkout-form" onSubmit={placeOrder}>
              <label htmlFor="customer-name">Full name</label>
              <input
                id="customer-name"
                type="text"
                placeholder="Enter your full name"
                value={customer.name}
                onChange={(event) => setCustomer({ ...customer, name: event.target.value })}
                required
              />

              <label htmlFor="customer-phone">Phone number</label>
              <input
                id="customer-phone"
                type="tel"
                placeholder="Enter your phone number"
                value={customer.phone}
                onChange={(event) => setCustomer({ ...customer, phone: event.target.value })}
                required
              />

              <label htmlFor="customer-address">Delivery address</label>
              <textarea
                id="customer-address"
                placeholder="Enter your delivery address"
                value={customer.address}
                onChange={(event) => setCustomer({ ...customer, address: event.target.value })}
                required
              />

              <label htmlFor="payment-method">Payment method</label>
              <select
                id="payment-method"
                value={customer.payment}
                onChange={(event) => setCustomer({ ...customer, payment: event.target.value })}
              >
                <option>Cash on delivery</option>
                <option>Bank transfer (demo)</option>
              </select>

              <div className="checkout-total">
                <span>Total to pay</span>
                <strong>{money(cartTotal)}</strong>
              </div>

              <button className="primary-button checkout-button" type="submit">
                Place demo order →
              </button>
              <p className="checkout-note">
                This is a demonstration checkout. No real payment will be
                collected and no delivery will be dispatched.
              </p>
            </form>
          </section>
        </div>
      )}

      {builderOpen && (
        <div className="modal-overlay">
          <section className="builder-modal">
            <div className="modal-heading">
              <div>
                <div className="eyebrow"><span /> MADE YOUR WAY</div>
                <h2>Build your pizza</h2>
              </div>
              <button className="close-button" onClick={() => setBuilderOpen(false)} aria-label="Close pizza builder">
                ×
              </button>
            </div>

            <div className="builder-content">
              <div className="builder-option">
                <h3>1. Choose your size</h3>
                <div className="builder-choices">
                  {[
                    { name: "Small", extra: "Base price" },
                    { name: "Medium", extra: "+ ETB 100" },
                    { name: "Large", extra: "+ ETB 200" },
                  ].map((choice) => (
                    <button
                      key={choice.name}
                      className={`builder-choice ${builder.size === choice.name ? "active" : ""}`}
                      onClick={() => setBuilder({ ...builder, size: choice.name })}
                    >
                      <strong>{choice.name}</strong>
                      <span>{choice.extra}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder-option">
                <h3>2. Choose your crust</h3>
                <div className="builder-choices">
                  {[
                    { name: "Thin", extra: "Light & crispy" },
                    { name: "Classic", extra: "Original style" },
                    { name: "Cheese", extra: "Cheese filled" },
                  ].map((choice) => (
                    <button
                      key={choice.name}
                      className={`builder-choice ${builder.crust === choice.name ? "active" : ""}`}
                      onClick={() => setBuilder({ ...builder, crust: choice.name })}
                    >
                      <strong>{choice.name}</strong>
                      <span>{choice.extra}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="builder-option">
                <h3>3. Add your favourite toppings</h3>
                <div className="topping-list">
                  {toppings.map((topping) => (
                    <label className="topping-option" key={topping.name}>
                      <input
                        type="checkbox"
                        checked={builder.toppings.includes(topping.name)}
                        onChange={() => toggleTopping(topping.name)}
                      />
                      <span>{topping.name}</span>
                      <strong>+{topping.price}</strong>
                    </label>
                  ))}
                </div>
              </div>

              <div className="builder-total">
                <span>Your pizza total</span>
                <strong>{money(builderPrice)}</strong>
              </div>

              <button className="primary-button checkout-button" onClick={addCustomPizza}>
                Add my pizza to cart →
              </button>
            </div>
          </section>
        </div>
      )}

      {toast && <div className="toast-message">{toast}</div>}
    </div>
  );
}

export default App;
