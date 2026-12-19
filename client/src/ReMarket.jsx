import { useMemo, useState } from "react";
import {
  ShoppingBag, Search, Plus, Minus, Trash2,
  Leaf, ShieldCheck, PackageCheck, ArrowLeft,
  ShoppingCart, CheckCircle, Recycle
} from "lucide-react";
import "./ReMarket.css";

const products = [
  {
    id: 1,
    name: "Eco Paper Notebook",
    category: "Paper",
    price: 149,
    material: "Verified recycled clean paper",
    description: "An everyday notebook made using recovered paper.",
    image: "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=700",
    stock: 20
  },
  {
    id: 2,
    name: "Cardboard Desk Organiser",
    category: "Cardboard",
    price: 199,
    material: "Verified clean recycled cardboard",
    description: "A practical organiser for your desk.",
    image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?w=700",
    stock: 12
  },
  {
    id: 3,
    name: "Recycled Plastic Planter",
    category: "Plastic",
    price: 99,
    material: "Verified recycled plastic",
    description: "A reusable planter for indoor plants.",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=700",
    stock: 25
  },
  {
    id: 4,
    name: "Recycled Glass Vase",
    category: "Glass",
    price: 249,
    material: "Verified recycled glass",
    description: "A decorative vase made from suitable recovered glass.",
    image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=700",
    stock: 8
  },
  {
    id: 5,
    name: "Eco Stationery Set",
    category: "Paper",
    price: 179,
    material: "Verified recycled clean paper",
    description: "A stationery set for everyday use.",
    image: "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=700",
    stock: 15
  },
  {
    id: 6,
    name: "Reusable Storage Box",
    category: "Cardboard",
    price: 229,
    material: "Verified clean recovered cardboard",
    description: "A lightweight storage solution.",
    image: "https://images.unsplash.com/photo-1607166452427-7e4477079cb9?w=700",
    stock: 10
  }
];

function ReMarket() {
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [showCart, setShowCart] = useState(false);
  const [order, setOrder] = useState(null);
  const [message, setMessage] = useState("");

  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: ""
  });

  const categories = ["All", "Paper", "Cardboard", "Plastic", "Glass"];

  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      const matchesCategory =
        category === "All" || product.category === category;

      const matchesSearch =
        product.name.toLowerCase().includes(search.toLowerCase()) ||
        product.material.toLowerCase().includes(search.toLowerCase());

      return matchesCategory && matchesSearch;
    });
  }, [category, search]);

  const cartCount = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  const addToCart = product => {
    setCart(previous => {
      const existing = previous.find(item => item.id === product.id);

      if (existing) {
        return previous.map(item =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(item.quantity + 1, item.stock)
              }
            : item
        );
      }

      return [...previous, { ...product, quantity: 1 }];
    });

    setMessage(product.name + " added to cart.");
  };

  const updateQuantity = (id, change) => {
    setCart(previous =>
      previous
        .map(item =>
          item.id === id
            ? {
                ...item,
                quantity: Math.min(
                  item.stock,
                  item.quantity + change
                )
              }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const removeItem = id => {
    setCart(previous =>
      previous.filter(item => item.id !== id)
    );
  };

  const placeOrder = event => {
    event.preventDefault();

    if (!cart.length) return;

    const newOrder = {
      id: "BM-" + Date.now(),
      customer: customer.name,
      items: cart,
      total,
      date: new Date().toLocaleString()
    };

    setOrder(newOrder);
    setCart([]);
    setShowCart(false);
    setMessage("");
  };

  if (order) {
    return (
      <div className="remarket">
        <div className="rm-success">
          <div className="rm-success-icon">
            <CheckCircle size={45} />
          </div>

          <h1>Demo order placed!</h1>

          <p>
            Your BioTrack ReMarket order has been created.
          </p>

          <div className="rm-order-number">
            Order ID: {order.id}
          </div>

          <div className="rm-order-summary">
            <p><strong>Customer:</strong> {order.customer}</p>
            <p><strong>Total:</strong> {"\u20B9"}{order.total}</p>
            <p><strong>Date:</strong> {order.date}</p>
            <p><strong>Status:</strong> Demo order received</p>
          </div>

          <button
            className="rm-primary"
            onClick={() => {
              setOrder(null);
              setCustomer({
                name: "",
                phone: "",
                address: ""
              });
            }}
          >
            Continue shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="remarket">

      <div className="rm-hero">
        <div className="rm-hero-content">
          <span className="rm-eyebrow">
            <Leaf size={15} />
            CIRCULAR ECONOMY MARKETPLACE
          </span>

          <h1>
            Give materials
            <br />
            a second life.
          </h1>

          <p>
            Discover useful products made from verified
            recovered materials.
          </p>

          <button
            className="rm-hero-btn"
            onClick={() => {
              setShowCart(false);
              document.getElementById("rm-products")
                ?.scrollIntoView({ behavior: "smooth" });
            }}
          >
            Explore products
            <ArrowLeft size={17} className="rm-arrow-right" />
          </button>
        </div>

        <div className="rm-hero-symbol">
          <Recycle size={100} strokeWidth={1.1} />
        </div>
      </div>

      <div className="rm-trust-row">
        <div>
          <ShieldCheck />
          <span>Verified material sources</span>
        </div>

        <div>
          <PackageCheck />
          <span>Recovery traceability</span>
        </div>

        <div>
          <Leaf />
          <span>Responsible reuse</span>
        </div>
      </div>

      <div className="rm-heading-row" id="rm-products">
        <div>
          <span className="rm-eyebrow">SHOP RESPONSIBLY</span>

          <h2>
            {showCart ? "Your Shopping Cart" : "Explore Products"}
          </h2>

          <p>
            {showCart
              ? "Review your selected products."
              : "Small choices can support a circular economy."}
          </p>
        </div>

        <button
          className="rm-cart-button"
          onClick={() => {
            setShowCart(!showCart);
            setMessage("");
          }}
        >
          {showCart
            ? <ArrowLeft size={18} />
            : <ShoppingCart size={18} />}

          {showCart ? "Back to shop" : "Cart"}

          {!showCart && <span>{cartCount}</span>}
        </button>
      </div>

      {message && (
        <div className="rm-message">{message}</div>
      )}

      {!showCart ? (
        <>
          <div className="rm-filter-row">
            <div className="rm-search">
              <Search size={18} />

              <input
                placeholder="Search products or materials..."
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>

            <div className="rm-categories">
              {categories.map(item => (
                <button
                  key={item}
                  className={category === item ? "selected" : ""}
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="rm-product-grid">
            {filteredProducts.map(product => (
              <article
                className="rm-product-card"
                key={product.id}
              >
                <div className="rm-product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <span>
                    <ShieldCheck size={14} />
                    Demo listing
                  </span>
                </div>

                <div className="rm-product-info">
                  <small>{product.category}</small>

                  <h3>{product.name}</h3>

                  <p>{product.description}</p>

                  <div className="rm-material">
                    <Leaf size={14} />
                    {product.material}
                  </div>

                  <div className="rm-product-bottom">
                    <strong>{"\u20B9"}{product.price}</strong>

                    <button
                      onClick={() => addToCart(product)}
                    >
                      <Plus size={16} />
                      Add
                    </button>
                  </div>

                  <div className="rm-stock">
                    {product.stock} demo units listed
                  </div>
                </div>
              </article>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="rm-empty">
              No matching products found.
            </div>
          )}
        </>
      ) : (
        <div className="rm-cart-layout">

          <div className="rm-cart-items">
            {cart.length === 0 ? (
              <div className="rm-empty">
                <ShoppingBag size={35} />
                <h3>Your cart is empty</h3>
                <p>Add a product to get started.</p>
              </div>
            ) : (
              cart.map(item => (
                <div className="rm-cart-item" key={item.id}>
                  <img src={item.image} alt={item.name} />

                  <div className="rm-cart-detail">
                    <h3>{item.name}</h3>
                    <p>{"\u20B9"}{item.price} each</p>

                    <div className="rm-quantity">
                      <button
                        onClick={() => updateQuantity(item.id, -1)}
                      >
                        <Minus size={14} />
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        disabled={item.quantity >= item.stock}
                        onClick={() => updateQuantity(item.id, 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>

                  <strong>
                    {"\u20B9"}{item.price * item.quantity}
                  </strong>

                  <button
                    className="rm-remove"
                    onClick={() => removeItem(item.id)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="rm-checkout">
            <h3>Order summary</h3>

            <div className="rm-total-line">
              <span>Items</span>
              <strong>{cartCount}</strong>
            </div>

            <div className="rm-total-line">
              <span>Subtotal</span>
              <strong>{"\u20B9"}{total}</strong>
            </div>

            <div className="rm-total-line">
              <span>Delivery</span>
              <strong>Demo only</strong>
            </div>

            <div className="rm-grand-total">
              <span>Total</span>
              <strong>{"\u20B9"}{total}</strong>
            </div>

            <form onSubmit={placeOrder}>
              <label>Customer name</label>

              <input
                required
                value={customer.name}
                onChange={e =>
                  setCustomer({
                    ...customer,
                    name: e.target.value
                  })
                }
                placeholder="Your name"
              />

              <label>Phone number</label>

              <input
                required
                type="tel"
                pattern="[0-9]{10}"
                title="Enter a 10-digit phone number"
                value={customer.phone}
                onChange={e =>
                  setCustomer({
                    ...customer,
                    phone: e.target.value
                  })
                }
                placeholder="10-digit phone number"
              />

              <label>Delivery address</label>

              <textarea
                required
                value={customer.address}
                onChange={e =>
                  setCustomer({
                    ...customer,
                    address: e.target.value
                  })
                }
                placeholder="Enter delivery address"
              />

              <button
                className="rm-primary"
                type="submit"
                disabled={cart.length === 0}
              >
                Place demo order
              </button>
            </form>

            <p className="rm-demo-note">
              Demo checkout only. No payment or real delivery
              is processed.
            </p>
          </div>
        </div>
      )}

      <p className="rm-demo-note">
        Demo product listings only. Products must be made from
        legally suitable, uncontaminated recovered materials.
        Hazardous and biomedical waste is not eligible for
        consumer-product reuse.
      </p>
    </div>
  );
}

export default ReMarket;



