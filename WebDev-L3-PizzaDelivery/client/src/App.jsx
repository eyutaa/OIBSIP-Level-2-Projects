
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const pizzas = [
  { id: 1, name: "Margherita Classic", category: "Classic", price: 420, description: "Fresh mozzarella, basil, tomato sauce and olive oil.", image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=900&q=85", tag: "Popular" },
  { id: 2, name: "Pepperoni Passion", category: "Meat", price: 560, description: "Loaded pepperoni, mozzarella and our signature sauce.", image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=900&q=85", tag: "Best seller" },
  { id: 3, name: "Garden Fresh", category: "Vegetarian", price: 480, description: "Bell peppers, olives, mushrooms, onions and sweet corn.", image: "https://images.unsplash.com/photo-1511689660979-10d2b1aada49?w=900&q=85", tag: "Fresh" },
  { id: 4, name: "BBQ Chicken", category: "Chicken", price: 590, description: "Grilled chicken, smoky BBQ sauce, onion and cheese.", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&q=85", tag: "Chef's choice" },
  { id: 5, name: "Four Cheese", category: "Classic", price: 610, description: "A delicious blend of mozzarella, cheddar, parmesan and blue cheese.", image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=900&q=85", tag: "Creamy" },
  { id: 6, name: "Spicy Beef", category: "Meat", price: 650, description: "Seasoned beef, jalapeños, red onion and melted cheese.", image: "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=900&q=85", tag: "Spicy" },
  { id: 7, name: "Mushroom Delight", category: "Vegetarian", price: 500, description: "Fresh mushrooms, garlic, herbs and mozzarella.", image: "https://images.unsplash.com/photo-1593560708920-61dd98c46a4e?w=900&q=85", tag: "Vegetarian" },
  { id: 8, name: "Chicken Supreme", category: "Chicken", price: 630, description: "Chicken, mushrooms, peppers, olives and special seasoning.", image: "https://images.unsplash.com/photo-1594007654729-407eedc4be65?w=900&q=85", tag: "Special" },
];

const categories = ["All", "Classic", "Meat", "Chicken", "Vegetarian"];

const money = (amount) =>
  new Intl.NumberFormat("en-US").format(amount) + " ETB";

function App() {
  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pizzaNovaCart")) || [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pizzaNovaFavorites")) || [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("pizzaNovaOrders")) || [];
    } catch {
      return [];
    }
  });

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("featured");
  const [showFavorites, setShowFavorites] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
    payment: "Cash on delivery",
  });

  const [customPizza, setCustomPizza] = useState({
    size: "Medium",
    crust: "Classic",
    toppings: [],
  });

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
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredPizzas = useMemo(() => {
    let result = [...pizzas];

    if (category !== "All") {
      result = result.filter((pizza) => pizza.category === category);
    }

    if (showFavorites) {
      result = result.filter((pizza) => favorites.includes(pizza.id));
    }

    if (search.trim()) {
      const term = search.toLowerCase();
      result = result.filter(
        (pizza) =>
          pizza.name.toLowerCase().includes(term) ||
          pizza.description.toLowerCase().includes(term) ||
          pizza.category.toLowerCase().includes(term)
      );
    }

    if (sort === "low") result.sort((a, b) => a.price - b.price);
    if (sort === "high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [category, search, sort, showFavorites, favorites]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
  const deliveryFee = subtotal > 0 ? 50 : 0;
  const total = subtotal + deliveryFee;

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
    setNotice(`${pizza.name} added to your cart!`);
  }

  function changeQuantity(id, amount) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleFavorite(id) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  }

  function addCustomPizza() {
    const sizePrices = { Small: 350, Medium: 450, Large: 550 };
    const crustPrices = { Classic: 0, Thin: 30, Cheese: 80 };
    const toppingPrice = 35;
    const price =
      sizePrices[customPizza.size] +
      crustPrices[customPizza.crust] +
      customPizza.toppings.length * toppingPrice;

    const item = {
      id: Date.now(),
      name: "My Custom Pizza",
      category: "Custom",
      description: `${customPizza.size} · ${customPizza.crust} crust · ${
        customPizza.toppings.join(", ") || "No extra toppings"
      }`,
      price,
      quantity: 1,
      image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=900&q=85",
    };

    setCart((current) => [...current, item]);
    setBuilderOpen(false);
    setNotice("Your custom pizza has been added!");
  }

  function placeOrder(event) {
    event.preventDefault();

    if (!cart.length) {
      setNotice("Your cart is empty.");
      return;
    }

    const order = {
      id: "PN" + Date.now().toString().slice(-7),
      date: new Date().toLocaleString(),
      customer,
      items: cart,
      total,
      status: "Order received",
    };

    const updatedOrders = [order, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem("pizzaNovaOrders", JSON.stringify(updatedOrders));
    setCart([]);
    setCheckoutOpen(false);
    setCartOpen(false);
    setCustomer({
      name: "",
      phone: "",
      address: "",
      payment: "Cash on delivery",
    });
    setNotice(`Order ${order.id} placed successfully!`);
  }

  function scrollToMenu() {
    document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" });
    setMobileMenu(false);
  }

  function toggleTopping(topping) {
    setCustomPizza((current) => ({
      ...current,
      toppings: current.toppings.includes(topping)
        ? current.toppings.filter((item) => item !== topping)
        : [...current.toppings, topping],
    }));
  }

  return (
    <div className="app">
      <div className="announcement">
        <span>✦</span> Freshly baked happiness, delivered to your door.
        <span>✦</span>
      </div>

      <header className="navbar">
        <a className="brand" href="#home" aria-label="PizzaNova home">
          <span className="brand-icon">🍕</span>
          <span>Pizza<span>Nova</span></span>
        </a>

        <button
          className="mobile-toggle"
          onClick={() => setMobileMenu(!mobileMenu)}
          aria-label="Toggle navigation"
        >
          {mobileMenu ? "✕" : "☰"}
        </button>

        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#home" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="#menu" onClick={() => setMobileMenu(false)}>Our Menu</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
          <a href="#contact" onClick={() => setMobileMenu(false)}>Contact</a>
        </nav>

        <div className="nav-actions">
          <button
            className="icon-button favorite-nav"
            onClick={() => {
              setShowFavorites(!showFavorites);
              scrollToMenu();
            }}
            aria-label="Show favorites"
            title="Favorites"
          >
            ♡ <span className="favorite-count">{favorites.length}</span>
          </button>
          <button
            className="cart-button"
            onClick={() => setCartOpen(true)}
          >
            <span>🛒</span> Cart <b>{cartCount}</b>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow"><span></span> MADE WITH LOVE, BAKED WITH PASSION</div>
            <h1>A little slice of <em>happiness.</em></h1>
            <p>
              Great moments deserve great pizza. Discover fresh ingredients,
              delicious flavors and a little magic in every bite.
            </p>

            <div className="hero-buttons">
              <button className="primary-button" onClick={scrollToMenu}>
                Explore our menu <span>↗</span>
              </button>

              <button
                className="primary-button hero-build-button"
                onClick={() => setBuilderOpen(true)}
              >
                Build your pizza <span>🍕</span>
              </button>

              <a className="text-button" href="#about">
                Discover our story <span>→</span>
              </a>
            </div>

            <div className="hero-trust">
              <div className="trust-avatars"><span>👨🏽‍🍳</span><span>👩🏽‍🍳</span><span>🧑🏽‍🍳</span></div>
              <div><strong>Freshly prepared</strong><small>Made fresh for every order</small></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-wrap">
              <img
                src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1400&q=90"
                alt="Freshly baked pizza with cheese and toppings"
              />
            </div>
            <div className="floating-note">
              <span>✦</span>
              <div><strong>100% Fresh</strong><small>Quality ingredients</small></div>
            </div>
            <div className="hero-stamp">MADE<br />WITH<br /><b>LOVE</b> ♥</div>
          </div>
          <div className="hero-bottom-label">PIZZANOVA · EST. 2026</div>
        </section>

        <section className="benefits">
          <div className="benefit"><span>🍅</span><div><strong>Fresh Ingredients</strong><small>Only the good stuff</small></div></div>
          <div className="benefit"><span>🔥</span><div><strong>Oven Fresh</strong><small>Baked to perfection</small></div></div>
          <div className="benefit"><span>🚴</span><div><strong>Fast Delivery</strong><small>At your doorstep</small></div></div>
          <div className="benefit"><span>♡</span><div><strong>Made with Love</strong><small>Every single time</small></div></div>
        </section>

        <section className="menu-section section-padding" id="menu">
          <div className="section-heading">
            <div>
              <div className="eyebrow"><span></span> THE GOOD STUFF</div>
              <h2>Find your <em>favorite.</em></h2>
              <p>From timeless classics to exciting new flavors, there's a pizza for everyone.</p>
            </div>
            <button className="outline-button" onClick={() => setBuilderOpen(true)}>
              Create your pizza <span>↗</span>
            </button>
          </div>

          <div className="menu-tools">
            <div className="category-list">
              {categories.map((item) => (
                <button
                  key={item}
                  className={category === item ? "category active" : "category"}
                  onClick={() => {
                    setCategory(item);
                    setShowFavorites(false);
                  }}
                >
                  {item}
                </button>
              ))}
              <button
                className={showFavorites ? "category active" : "category"}
                onClick={() => setShowFavorites(!showFavorites)}
              >
                ♡ Favorites
              </button>
            </div>
            <div className="menu-controls">
              <label className="search-box">
                <span>⌕</span>
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find your pizza..."
                  aria-label="Search pizzas"
                />
              </label>
              <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort pizzas">
                <option value="featured">Featured</option>
                <option value="low">Price: Low to high</option>
                <option value="high">Price: High to low</option>
                <option value="name">Name: A to Z</option>
              </select>
            </div>
          </div>

          <div className="pizza-grid">
            {filteredPizzas.map((pizza) => (
              <article className="pizza-card" key={pizza.id}>
                <div className="pizza-image">
                  <img src={pizza.image} alt={pizza.name} loading="lazy" />
                  <span className="pizza-tag">{pizza.tag}</span>
                  <button
                    className={favorites.includes(pizza.id) ? "heart-button selected" : "heart-button"}
                    onClick={() => toggleFavorite(pizza.id)}
                    aria-label="Toggle favorite"
                  >
                    {favorites.includes(pizza.id) ? "♥" : "♡"}
                  </button>
                </div>
                <div className="pizza-info">
                  <div className="pizza-category">{pizza.category}</div>
                  <h3>{pizza.name}</h3>
                  <p>{pizza.description}</p>
                  <div className="pizza-card-bottom">
                    <strong>{money(pizza.price)}</strong>
                    <button onClick={() => addToCart(pizza)} aria-label={`Add ${pizza.name} to cart`}>+</button>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredPizzas.length === 0 && (
            <div className="empty-results">
              <span>🍕</span>
              <h3>No pizzas found</h3>
              <p>Try another search or category.</p>
              <button className="primary-button" onClick={() => {
                setSearch("");
                setCategory("All");
                setShowFavorites(false);
              }}>Show all pizzas</button>
            </div>
          )}
        </section>

        <section className="custom-promo">
          <div className="promo-image">
            <img src="https://images.unsplash.com/photo-1604382355076-af4b0eb60143?w=1000&q=90" alt="Delicious pizza ready to enjoy" loading="lazy" />
          </div>
          <div className="promo-content">
            <div className="eyebrow"><span></span> YOUR PIZZA, YOUR RULES</div>
            <h2>Make it yours.<br /><em>Make it delicious.</em></h2>
            <p>Choose your favorite size, crust and toppings. Your perfect pizza starts with your imagination.</p>
            <button className="primary-button" onClick={() => setBuilderOpen(true)}>Build my pizza <span>↗</span></button>
          </div>
          <div className="promo-decoration">PIZZA<br />YOUR WAY</div>
        </section>

        <section className="about-section section-padding" id="about">
          <div className="about-image">
            <img
              src="https://static.wixstatic.com/media/298311_d170117f0f7c4af096fcb677a615edad~mv2.jpg/v1/fill/w_980%2Ch_653%2Cal_c%2Cq_85%2Cusm_0.66_1.00_0.01%2Cenc_avif%2Cquality_auto/298311_d170117f0f7c4af096fcb677a615edad~mv2.jpg"
              alt="Professional chef preparing delicious food"
              loading="lazy"
            />
            <div className="about-image-label"><span>✦</span> A passion for<br />every slice.</div>
          </div>
          <div className="about-content">
            <div className="eyebrow"><span></span> A LITTLE ABOUT US</div>
            <h2>More than pizza.<br /><em>It's a feeling.</em></h2>
            <p>
              At PizzaNova, we believe the best memories are made around a table.
              That's why we bring together fresh ingredients, thoughtful recipes
              and a genuine love for good food.
            </p>
            <p>
              Every pizza is prepared with care, baked fresh and made to bring
              people closer, one delicious slice at a time.
            </p>
            <div className="about-signature">Made with love, PizzaNova <span>♥</span></div>
            <a href="#menu" className="text-button">Taste the difference <span>→</span></a>
          </div>
        </section>

        <section className="newsletter" id="contact">
          <div className="newsletter-inner">
            <div className="eyebrow"><span></span> A LITTLE SOMETHING EXTRA</div>
            <h2>Good things are <em>coming.</em></h2>
            <p>Stay in the loop for delicious updates, special offers and pizza inspiration.</p>
            <form onSubmit={(event) => {
              event.preventDefault();
              setNotice("Thank you for joining PizzaNova!");
              event.currentTarget.reset();
            }}>
              <input type="email" placeholder="Your email address" required aria-label="Email address" />
              <button type="submit">Join the family <span>→</span></button>
            </form>
            <small>We promise to only send you the good stuff.</small>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-main">
          <div className="footer-brand">
            <a className="brand" href="#home"><span className="brand-icon">🍕</span><span>Pizza<span>Nova</span></span></a>
            <p>A little slice of happiness, made fresh and delivered with love.</p>
          </div>
          <div className="footer-column">
            <h4>Explore</h4>
            <a href="#home">Home</a><a href="#menu">Our Menu</a><a href="#about">About Us</a>
          </div>
          <div className="footer-column">
            <h4>Get in touch</h4>
            <a href="#contact">Contact</a><a href="#menu">Order Pizza</a><span>Available for delivery</span>
          </div>
          <div className="footer-column">
            <h4>Follow along</h4>
            <span>Instagram · Facebook</span><span>Made for pizza lovers.</span>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 PizzaNova. All rights reserved.</span>
          <span>Freshly made. Always delicious. <b>♥</b></span>
        </div>
      </footer>

      {notice && <div className="toast" role="status">✓ {notice}</div>}

      {cartOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCartOpen(false);
        }}>
          <aside className="cart-drawer">
            <div className="drawer-header">
              <div><div className="eyebrow">YOUR ORDER</div><h2>Your cart <span>({cartCount})</span></h2></div>
              <button className="close-button" onClick={() => setCartOpen(false)}>×</button>
            </div>
            {cart.length === 0 ? (
              <div className="empty-cart"><span>🍕</span><h3>Your cart is waiting.</h3><p>Let's fill it with something delicious.</p><button className="primary-button" onClick={() => setCartOpen(false)}>Explore menu</button></div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div className="cart-item" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div className="cart-item-info"><h3>{item.name}</h3><p>{money(item.price)}</p><small>{item.description}</small>
                        <div className="quantity-control">
                          <button onClick={() => changeQuantity(item.id, -1)} aria-label="Decrease quantity">−</button>
                          <span>{item.quantity}</span>
                          <button onClick={() => changeQuantity(item.id, 1)} aria-label="Increase quantity">+</button>
                        </div>
                      </div>
                      <strong>{money(item.price * item.quantity)}</strong>
                    </div>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
                  <div><span>Delivery</span><strong>{money(deliveryFee)}</strong></div>
                  <div className="summary-total"><span>Total</span><strong>{money(total)}</strong></div>
                  <button className="primary-button checkout-button" onClick={() => {
                    setCartOpen(false);
                    setCheckoutOpen(true);
                  }}>Continue to checkout <span>→</span></button>
                  <small className="demo-note">Demo checkout · No real payment is processed.</small>
                </div>
              </>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setCheckoutOpen(false);
        }}>
          <div className="checkout-modal">
            <div className="drawer-header"><div><div className="eyebrow">ALMOST THERE</div><h2>Delivery details</h2></div><button className="close-button" onClick={() => setCheckoutOpen(false)}>×</button></div>
            <form onSubmit={placeOrder} className="checkout-form">
              <label>Full name<input required value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Enter your name" /></label>
              <label>Phone number<input required type="tel" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="Enter your phone number" /></label>
              <label>Delivery address<textarea required value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder="Where should we deliver?" rows="3" /></label>
              <label>Payment method<select value={customer.payment} onChange={(e) => setCustomer({ ...customer, payment: e.target.value })}><option>Cash on delivery</option><option>Pay on pickup</option></select></label>
              <div className="checkout-total"><span>Order total</span><strong>{money(total)}</strong></div>
              <button className="primary-button checkout-button" type="submit">Place my order <span>→</span></button>
              <small className="demo-note">This is a demonstration website. No real payment or delivery is arranged.</small>
            </form>
          </div>
        </div>
      )}

      {builderOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setBuilderOpen(false);
        }}>
          <div className="builder-modal">
            <div className="drawer-header"><div><div className="eyebrow">CREATE SOMETHING DELICIOUS</div><h2>Build your pizza</h2></div><button className="close-button" onClick={() => setBuilderOpen(false)}>×</button></div>
            <div className="builder-preview"><img src="https://images.unsplash.com/photo-1513104890138-7c749659a591?w=700&q=85" alt="Custom pizza preview" /><div><strong>Your creation starts here.</strong><small>Choose your perfect combination.</small></div></div>
            <div className="builder-group"><h3>01. Choose your size</h3><div className="choice-row">{["Small", "Medium", "Large"].map((size) => <button key={size} className={customPizza.size === size ? "choice active" : "choice"} onClick={() => setCustomPizza({ ...customPizza, size })}>{size}<small>{size === "Small" ? "350 ETB" : size === "Medium" ? "450 ETB" : "550 ETB"}</small></button>)}</div></div>
            <div className="builder-group"><h3>02. Choose your crust</h3><div className="choice-row">{["Classic", "Thin", "Cheese"].map((crust) => <button key={crust} className={customPizza.crust === crust ? "choice active" : "choice"} onClick={() => setCustomPizza({ ...customPizza, crust })}>{crust}<small>{crust === "Classic" ? "Included" : crust === "Thin" ? "+30 ETB" : "+80 ETB"}</small></button>)}</div></div>
            <div className="builder-group"><h3>03. Add your toppings <small>+35 ETB each</small></h3><div className="topping-grid">{["Mushrooms", "Olives", "Jalapeños", "Onions", "Extra cheese", "Bell peppers", "Chicken", "Sweet corn"].map((topping) => <label key={topping}><input type="checkbox" checked={customPizza.toppings.includes(topping)} onChange={() => toggleTopping(topping)} />{topping}</label>)}</div></div>
            <button className="primary-button checkout-button" onClick={addCustomPizza}>Add custom pizza to cart <span>→</span></button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
