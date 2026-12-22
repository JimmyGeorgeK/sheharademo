import { useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, Route, Routes, useNavigate, useParams, useLocation } from "react-router-dom";
import { products, categories, shipping, priceNote, contact, money, type Product } from "./products";
import "./index.css";

function useStored<T>(k:string, init:T) {
  const [v,set] = useState<T>(()=>{ try { return JSON.parse(localStorage.getItem(k)!) ?? init } catch { return init } });
  useEffect(()=>{ try { localStorage.setItem(k,JSON.stringify(v)) } catch {} },[k,v]);
  return [v,set] as const;
}
type Cart = Record<string,number>;
const live = products.filter(p=>p.active);

function App() {
  const [cart,setCart] = useStored<Cart>("cart",{});
  const [wish,setWish] = useStored<string[]>("wish",[]);
  const items = live.filter(p=>cart[p.id]>0 && p.stock>0).map(p=>({p,qty:Math.min(cart[p.id],p.stock)}));
  const subtotal = items.reduce((t,i)=>t+i.p.price*i.qty,0);
  const setQty = (p:Product,q:number) => setCart({...cart,[p.id]:Math.max(0,Math.min(q,p.stock))});
  const toggle = (id:string) => setWish(wish.includes(id)?wish.filter(x=>x!==id):[...wish,id]);

  const Price = ({p}:{p:Product}) => <p>{money(p.price)} {p.was && <><s className="opacity-60">{money(p.was)}</s> {Math.round((1-p.price/p.was)*100)}% off</>} <small className="block">{priceNote}</small></p>;
  const stockText = (p:Product) => p.stock===0?"Out of Stock":p.stock<=3?"Low Stock":"In Stock";
  const Grid = ({list}:{list:Product[]}) => list.length===0 ? <p>No pieces found.</p> :
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">{list.map(p=><article key={p.id}>
      <Link to={`/product/${p.id}`}><img src={p.images[0]} alt={p.name} className="w-full aspect-[4/5] object-cover"/><h3 className="text-xl mt-2">{p.name}</h3></Link>
      <Price p={p}/><p className="text-sm text-gold">{[p.isNew&&"New Arrival",p.bestSeller&&"Best Seller",stockText(p)].filter(Boolean).join(", ")}</p>
      <button className="btn text-sm mr-2" disabled={!p.stock||(cart[p.id]??0)>=p.stock} onClick={()=>setQty(p,(cart[p.id]??0)+1)}>Add to Cart</button>
      <button aria-label="Wishlist" aria-pressed={wish.includes(p.id)} className="text-2xl text-gold" onClick={()=>toggle(p.id)}>{wish.includes(p.id)?"♥":"♡"}</button>
    </article>)}</div>;

  const Home = () => <>
    <section className="bg-champagne text-center py-20 px-4"><h1 className="text-5xl md:text-7xl">Everyday shine, made to last.</h1>
      <p className="my-5">Discover timeless anti-tarnish jewellery, designed for every day.</p><Link className="btn" to="/shop">Shop Now</Link></section>
    <div className="flex flex-wrap justify-center gap-6 py-8 text-2xl font-serif">{categories.map(c=><Link key={c} to={`/shop/${c}`}>{c}</Link>)}</div>
    <h2 className="text-3xl mb-4">New Arrivals</h2><Grid list={live.filter(p=>p.isNew)}/>
    <h2 className="text-3xl mt-10 mb-4">Best Sellers</h2><Grid list={live.filter(p=>p.bestSeller)}/>
    <h2 className="text-3xl mt-10">Why choose Shehara</h2><p>Elegant, affordable pieces for daily wear, from Kerala to Germany.</p>
  </>;

  const Shop = () => {
    const {cat} = useParams(); const [q,setQ]=useState(""), [sort,setSort]=useState("new"), [max,setMax]=useState(""), [avail,setAvail]=useState(false);
    const list = live.filter(p=>(!cat||p.category===cat)&&p.name.toLowerCase().includes(q.toLowerCase())&&(!max||p.price<=+max)&&(!avail||p.stock>0))
      .sort((a,b)=>sort==="low"?a.price-b.price:sort==="high"?b.price-a.price:sort==="pop"?+!!b.bestSeller-+!!a.bestSeller:+!!b.isNew-+!!a.isNew);
    return <><h1 className="text-4xl mb-3">{cat??"All jewellery"}</h1>
      <nav className="flex flex-wrap gap-3 mb-3"><Link to="/shop">All</Link>{categories.map(c=><Link key={c} to={`/shop/${c}`}>{c}</Link>)}</nav>
      <div className="grid md:grid-cols-4 gap-2 mb-5"><input aria-label="Search" placeholder="Search" value={q} onChange={e=>setQ(e.target.value)}/>
        <input aria-label="Maximum price" type="number" placeholder="Maximum price" value={max} onChange={e=>setMax(e.target.value)}/>
        <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)}><option value="new">Newest</option><option value="pop">Popular</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select>
        <label><input type="checkbox" className="!w-auto mr-2" checked={avail} onChange={e=>setAvail(e.target.checked)}/>In stock only</label></div>
      <Grid list={list}/></>;
  };

  const Detail = () => {
    const p = live.find(p=>p.id===useParams().id); const [img,setImg]=useState(0), [n,setN]=useState(1);
    if (!p) return <NotFound/>;
    return <><div className="grid md:grid-cols-2 gap-8"><div><img src={p.images[img]} alt={p.name} className="w-full"/>
      <div className="flex gap-2 mt-2">{p.images.map((s,i)=><button key={i} onClick={()=>setImg(i)}><img src={s} alt={`View ${i+1}`} className="w-16"/></button>)}</div></div>
      <div className="space-y-3"><h1 className="text-4xl">{p.name}</h1><Price p={p}/><p>{stockText(p)}</p><p>{p.description}</p><p><b>Material:</b> {p.material}</p>
      <p><b>Anti-tarnish:</b> The finish is made to resist tarnish; how long it lasts depends on wear and care.</p><p><b>Care:</b> Keep dry, avoid perfume, wipe with a soft cloth and store separately.</p>
      <input aria-label="Quantity" type="number" min={1} max={p.stock} value={n} onChange={e=>setN(Math.max(1,Math.floor(+e.target.value)))}/>
      <button className="btn" disabled={!p.stock||(cart[p.id]??0)>=p.stock} onClick={()=>setQty(p,(cart[p.id]??0)+n)}>Add to Cart</button></div></div>
      <h2 className="text-3xl my-4">Related pieces</h2><Grid list={live.filter(x=>x.id!==p.id).sort((a,b)=>+(b.category===p.category)-+(a.category===p.category)).slice(0,4)}/></>;
  };

  const Totals = () => { const s=shipping(subtotal); return <div className="my-4"><p>Subtotal: {money(subtotal)}</p><p>Shipping: {s===0?"Free":money(s)}</p><p className="text-xl">Total: {money(subtotal+s)}</p></div> };
  const CartPage = () => <><h1 className="text-4xl mb-4">Your cart</h1>{!items.length?<p>Your cart is empty. <Link className="underline" to="/shop">Browse jewellery</Link></p>:<>
    {items.map(({p,qty})=><div key={p.id} className="flex flex-wrap gap-4 border-b py-3 items-center"><span className="flex-1">{p.name}, {money(p.price)}</span>
      <button aria-label="Decrease" onClick={()=>setQty(p,qty-1)}>−</button>{qty}<button aria-label="Increase" onClick={()=>setQty(p,qty+1)}>+</button><button className="underline" onClick={()=>setQty(p,0)}>Remove</button></div>)}
    <Totals/><Link className="mr-4 underline" to="/shop">Continue shopping</Link><Link className="btn" to="/checkout">Checkout</Link></>}</>;

  return <BrowserRouter>
    <p className="bg-ink text-white text-center text-sm p-2">Delivering within Germany. €5 delivery, free on orders over €39</p>
    <header className="flex flex-wrap gap-4 items-center justify-between p-4"><Link to="/"><img src="/logo.png" alt="Shehara anti-tarnish jewelry" className="h-20 w-auto"/></Link>
      <nav className="flex flex-wrap gap-4 items-center"><Link to="/shop">Shop</Link><Link to="/wishlist">Wishlist ({wish.length})</Link><Link to="/cart">Cart ({items.reduce((t,i)=>t+i.qty,0)})</Link></nav></header>
    <main className="max-w-6xl mx-auto p-4">
      <Routes>
        {/* called as functions so typing doesn't remount pages */}
        <Route path="/" element={Home()}/><Route path="/shop/:cat?" element={<Page render={Shop}/>}/><Route path="/product/:id" element={<Page render={Detail}/>}/>
        <Route path="/cart" element={CartPage()}/><Route path="/wishlist" element={<Grid list={live.filter(p=>wish.includes(p.id))}/>}/>
        <Route path="/checkout" element={<Checkout items={items} totals={Totals()} clear={()=>setCart({})}/>}/>
        <Route path="*" element={<NotFound/>}/>
      </Routes>
    </main>
    <footer className="bg-champagne p-8 mt-12 text-center"><p className="font-serif text-2xl">SHEHARA</p><p>Everyday shine, made to last. From Kerala to Germany.</p>
      <p className="flex justify-center gap-4 my-3"><a href={contact.instagram}>Instagram</a><a href={`https://wa.me/${contact.whatsapp}`}>WhatsApp</a><a href={`mailto:${contact.email}`}>Contact us</a></p>
      <p>© {new Date().getFullYear()} Shehara</p></footer>
  </BrowserRouter>;
}
// Keeps page state (search, filters) stable while App re-renders.
let renderers:Record<string,()=>JSX.Element> = {};
const hosts:Record<string,()=>JSX.Element> = {};
function Page({render}:{render:()=>JSX.Element}) {
  const key = render.name; renderers[key]=render; const path = useLocation().pathname;
  const Host = hosts[key] ??= () => renderers[key]();
  return <Host key={path}/>;
}
const NotFound = () => <><h1 className="text-4xl">Page not found</h1><Link className="underline" to="/">Go home</Link></>;

function Checkout({items,totals,clear}:{items:{p:Product;qty:number}[];totals:JSX.Element;clear:()=>void}) {
  const [busy,setBusy]=useState(false), [error,setError]=useState(""), [token,setToken]=useState(()=>crypto.randomUUID());
  const nav=useNavigate(), done=useLocation().state?.ref;
  if (done) return <><h1 className="text-4xl">Order received</h1><p>Reference {done}. Payment is pending. Shehara will send payment instructions and confirmation separately.</p></>;
  if (!items.length) return <p>Your cart is empty. <Link className="underline" to="/shop">Browse jewellery</Link></p>;
  async function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const d = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const r = await fetch("/api/order",{method:"POST",body:JSON.stringify({token,website:d.website,customer:d,items:items.map(i=>({id:i.p.id,qty:i.qty}))})});
      const j = await r.json(); if (!r.ok) throw new Error(j.error);
      clear(); nav("/checkout",{replace:true,state:{ref:j.ref}});
    } catch (x) { setError(x instanceof Error && !(x instanceof SyntaxError) ? x.message : "Order not sent. Please retry or contact us."); setBusy(false); }
  }
  const field = (n:string,l:string,req=true,type="text") => <label>{l}<input name={n} type={type} required={req} maxLength={300}/></label>;
  return <form onSubmit={submit} onChange={()=>setToken(crypto.randomUUID())} className="grid gap-3 max-w-xl"><h1 className="text-4xl">Checkout</h1>
    {field("name","Full name")}{field("email","Email",true,"email")}{field("phone","Phone with country code (+49…)",true,"tel")}
    <p>Delivery country: Germany</p>
    {field("street","Street address")}{field("flat","Apartment or flat (optional)",false)}{field("city","City")}{field("region","State (optional)",false)}{field("postal","Postal code")}
    <label>Delivery instructions (optional)<textarea name="notes" maxLength={300}/></label>
    <input name="website" tabIndex={-1} autoComplete="off" className="!hidden"/>
    {items.map(i=><p key={i.p.id}>{i.p.name} × {i.qty}: {money(i.p.price*i.qty)}</p>)}{totals}
    <p className="text-sm">We use these details to process your order. No payment is taken now.</p>
    {error && <p role="alert" className="text-red-700">{error}</p>}<button className="btn" disabled={busy}>{busy?"Sending…":"Order with obligation to pay"}</button></form>;
}
createRoot(document.getElementById("root")!).render(<App/>);
