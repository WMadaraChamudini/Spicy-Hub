import React, { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Navigate, Route, Routes, useNavigate, useLocation } from "react-router-dom";
import { Menu as MenuIcon, X, Flame, Phone, MapPin, Clock, Utensils, ChefHat, ArrowRight, Plus, Pencil, Trash2, ImagePlus, LogOut, UserRound, LayoutDashboard, ClipboardList, CheckCircle2, Search, ChevronDown, Send, Eye, EyeOff } from "lucide-react";

const API = "/api";
const categories = ["Daily Menu","Chinese","Catering","Bites"];
const money = n => n === null || n === undefined || n === "" ? "Ask for price" : `Rs. ${Number(n).toLocaleString("en-LK")}`;
const imageSrc = src => src ? (src.startsWith("http") ? src : src) : "";

async function api(path, options={}) {
  const res = await fetch(`${API}${path}`, { credentials:"include", ...options });
  const data = await res.json().catch(()=>({}));
  if (!res.ok) throw new Error(data.error || "Request failed");
  return data;
}

function Logo({small=false}) {
  return <Link to="/" className={`brand ${small?"brand-small":""}`}>
    <img src="/images/spicy-hub-logo.png" alt="Spicy Hub logo" />
    <span><b>SPICY HUB</b><small>CATERING & FOOD SERVICE</small></span>
  </Link>;
}

function Header({user,setUser}) {
  const [open,setOpen] = useState(false);
  const nav = useNavigate();
  const logout = async()=>{ await api("/auth/logout",{method:"POST"}); setUser(null); setOpen(false); nav("/"); };
  return <header className="site-header">
    <div className="top-strip"><span><Phone size={13}/> (072) 626 3111</span><span><MapPin size={13}/> Rukmale, Pannipitiya</span><span className="top-tag">Freshly prepared. Full of flavour.</span></div>
    <div className="nav-wrap container">
      <Logo />
      <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label="Toggle navigation">{open?<X/>:<MenuIcon/>}</button>
      <nav className={open?"nav-links show":"nav-links"}>
        <NavLink to="/" onClick={()=>setOpen(false)}>Home</NavLink>
        <NavLink to="/menus" onClick={()=>setOpen(false)}>Our Menus</NavLink>
        <NavLink to="/custom-order" onClick={()=>setOpen(false)}>Custom Orders</NavLink>
        {user?.role==="admin" && <><NavLink to="/admin" onClick={()=>setOpen(false)} className="admin-nav">Dashboard</NavLink><div className="user-nav"><span><UserRound size={15}/>{user.name.split(" ")[0]}</span><button onClick={logout} className="text-button">Sign out</button></div></>}
      </nav>
    </div>
  </header>;
}

function Footer() {
  return <footer className="footer">
    <div className="container footer-grid">
      <div><Logo/><p>Delicious, freshly prepared food for your special gatherings and everyday moments.</p></div>
      <div><h4>Explore</h4><Link to="/menus">All menus</Link><Link to="/catering">Catering packages</Link><Link to="/custom-order">Custom orders</Link></div>
      <div><h4>Get in touch</h4><p><Phone size={15}/> (072) 626 3111</p><p><MapPin size={15}/> 59/67 School Lane, Rukmale, Pannipitiya</p><p><Clock size={15}/> Contact us for availability</p></div>
    </div>
    <div className="footer-bottom">© {new Date().getFullYear()} Spicy Hub. Good food. Great flavour.</div>
  </footer>;
}

function FoodImage({src,alt="Spicy Hub food",className=""}) {
  return src ? <img className={`food-image ${className}`} src={imageSrc(src)} alt={alt}/> :
    <div className={`food-placeholder ${className}`}><Utensils size={28}/><span>Fresh & flavourful</span></div>;
}

function Home({items}) {
  const featured = items.filter(x=>x.featured).slice(0,3);
  return <>
    <section className="hero">
      <div className="hero-overlay"></div>
      <div className="container hero-content">
        <div className="eyebrow"><span></span> SPICY HUB · CATERING & FOOD SERVICE</div>
        <h1>Good food.<br/><em>Great flavour.</em></h1>
        <p>Delicious, freshly prepared food for your family gatherings, celebrations, office events and everyday cravings.</p>
        <div className="hero-actions"><Link className="btn btn-gold" to="/menus">Explore our menus <ArrowRight size={17}/></Link><Link className="btn btn-outline-light" to="/custom-order">Plan your event</Link></div>
        <div className="hero-note"><span className="hero-dot"></span> Made to share. Made with flavour.</div>
      </div>
      <div className="hero-stamp"><Flame/><b>Freshly<br/>prepared</b></div>
    </section>
    <section className="intro-section container">
      <div className="section-kicker">WELCOME TO SPICY HUB</div>
      <div className="intro-row"><h2>Something delicious<br/>for every occasion.</h2><p>From comforting rice and curry to Chinese favourites, bites and complete catering packages — find the right menu for your table.</p></div>
      <div className="category-grid">
        <Link to="/menus?category=Daily%20Menu" className="category-card daily-card"><div className="category-icon"><Utensils/></div><span>01 / EVERYDAY</span><h3>Daily Menu</h3><p>Today's freshly prepared favourites.</p><b>Explore menu <ArrowRight size={15}/></b></Link>
        <Link to="/menus?category=Chinese" className="category-card chinese-card"><div className="category-icon"><ChefHat/></div><span>02 / WOK FAVOURITES</span><h3>Chinese Menu</h3><p>Flavour-packed rice, noodles and more.</p><b>Explore menu <ArrowRight size={15}/></b></Link>
        <Link to="/catering" className="category-card catering-card"><div className="category-icon"><ClipboardList/></div><span>03 / MADE TO SHARE</span><h3>Catering</h3><p>Packages for gatherings and celebrations.</p><b>View packages <ArrowRight size={15}/></b></Link>
        <Link to="/menus?category=Bites" className="category-card bites-card"><div className="category-icon"><Flame/></div><span>04 / LITTLE CRAVINGS</span><h3>Bites</h3><p>Devilled favourites and tasty snacks.</p><b>Explore menu <ArrowRight size={15}/></b></Link>
      </div>
    </section>
    <section className="promise-section">
      <div className="container promise-grid"><div><div className="section-kicker light-kicker">WHY SPICY HUB</div><h2>Made for moments<br/>worth sharing.</h2><p>Good food brings people together. Whether it's a quick meal or a special celebration, we're here to make it flavourful.</p><Link to="/custom-order" className="under-link">Let's plan your menu <ArrowRight size={16}/></Link></div>
        <div className="promise-points"><div><span>01</span><section><h3>Fresh preparation</h3><p>Food prepared with care for your order.</p></section></div><div><span>02</span><section><h3>Menus for every occasion</h3><p>Everyday meals, bites and catering packages.</p></section></div><div><span>03</span><section><h3>Customisable choices</h3><p>Tell us what you need and let's make a menu together.</p></section></div></div>
      </div>
    </section>
    <section className="cta-band container"><div><span className="section-kicker">PLANNING A GATHERING?</span><h2>Let's make it a tasty one.</h2><p>Share your event details and we'll help you plan the food.</p></div><Link to="/custom-order" className="btn btn-red">Request a custom menu <ArrowRight size={17}/></Link></section>
  </>;
}

function Menus({items}) {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const [active,setActive] = useState(params.get("category") || "Daily Menu");
  const [search,setSearch] = useState("");
  useEffect(()=>{ const c=new URLSearchParams(location.search).get("category"); if(c) setActive(c); },[location.search]);
  const shown = items.filter(x=>x.category===active && (x.name.toLowerCase().includes(search.toLowerCase()) || (x.description||"").toLowerCase().includes(search.toLowerCase())));
  const sections = [...new Set(shown.map(x=>x.section || "Menu"))];
  return <main className="page-main container">
    <div className="page-heading"><div className="section-kicker">FRESH FROM SPICY HUB</div><h1>Explore our <em>menus.</em></h1><p>Find your favourites, browse our packages and discover something delicious.</p></div>
    <div className="menu-toolbar"><div className="tabs">{categories.map(c=><button key={c} className={active===c?"tab active":"tab"} onClick={()=>{setActive(c);setSearch("");}}>{c==="Daily Menu"?"Daily":c}</button>)}</div><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find a dish..."/></label></div>
    {active==="Catering" ? <CateringInline items={items}/> : sections.length ? sections.map(section=><section className="menu-section" key={section}><div className="menu-section-title"><h2>{section}</h2><span>{shown.filter(x=>(x.section||"Menu")===section).length} items</span></div><div className="dish-grid">{shown.filter(x=>(x.section||"Menu")===section).map(item=><DishCard item={item} key={item.id}/>)}</div></section>) : <div className="empty-state"><Utensils/><h3>No menu items found</h3><p>Try another search or menu category.</p></div>}
    <div className="menu-bottom-note">Menu availability and prices may change. Please contact us to confirm your order.</div>
  </main>;
}

function DishCard({item}) {
  return <article className="dish-card"><FoodImage src={item.image_url} alt={item.name}/><div className="dish-info"><div className="dish-name-row"><h3>{item.name}</h3>{item.price!==null && item.price!=="" && <b>{money(item.price)}</b>}</div>{item.sinhala_name && <div className="sinhala">{item.sinhala_name}</div>}{item.description && <p>{item.description}</p>}{(item.price===null || item.price==="") && <span className="price-on-request">Price on request</span>}</div></article>;
}

function CateringInline({items}) {
  return <div className="package-grid">{["Menu A","Menu B","Menu C","Menu D","Menu E"].map((s,i)=>{
    const rows=items.filter(x=>x.category==="Catering"&&x.section===s);
    return <article className="package-card" key={s}><div className="package-top"><span>SPICY HUB · CATERING</span><h3>{s}</h3></div><div className="package-body">{rows.map(x=><div className="package-item" key={x.id}><span>{x.name}</span>{x.sinhala_name&&<small>{x.sinhala_name}</small>}</div>)}</div><div className="package-footer"><span>Package price</span><b>Contact us</b></div></article>;
  })}</div>;
}

function Catering({items}) {
  return <main className="page-main container"><div className="page-heading"><div className="section-kicker">MADE TO SHARE</div><h1>Catering <em>packages.</em></h1><p>Food for family gatherings, birthdays, office events, parties and celebrations.</p></div><div className="catering-callout"><div><span className="section-kicker light-kicker">YOUR OCCASION, OUR FOOD</span><h2>Choose a package.<br/>Make it your own.</h2><p>Browse our five catering menu options. Get in touch for package prices, guest counts and custom combinations.</p></div><Link to="/custom-order" className="btn btn-gold">Ask about catering <ArrowRight size={17}/></Link></div><CateringInline items={items}/><p className="menu-bottom-note">Package prices are confirmed by the Spicy Hub team. Items and prices can be updated by an administrator.</p></main>;
}

function CustomOrder() {
  const [form,setForm]=useState({name:"",phone:"",email:"",event_date:"",guest_count:"",event_type:"",details:""});
  const [status,setStatus]=useState(""); const [busy,setBusy]=useState(false);
  const update=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();setBusy(true);setStatus("");try{await api("/inquiries",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});setStatus("success");setForm({name:"",phone:"",email:"",event_date:"",guest_count:"",event_type:"",details:""});}catch(err){setStatus(err.message);}finally{setBusy(false);}};
  return <main className="page-main container"><div className="page-heading"><div className="section-kicker">LET'S PLAN SOMETHING DELICIOUS</div><h1>Custom <em>menus.</em></h1><p>Tell us about your occasion. We'll get in touch to discuss a menu that suits your event.</p></div><div className="custom-layout"><div className="custom-aside"><Flame size={34}/><h2>Your event.<br/>Your menu.</h2><p>Family gatherings, birthdays, office events, parties and celebrations — let us know what you're planning.</p><div className="aside-contact"><Phone/> (072) 626 3111</div><div className="aside-contact"><MapPin/> Rukmale, Pannipitiya</div></div><form className="form-card" onSubmit={submit}>{status==="success"&&<div className="success-message"><CheckCircle2/> Your inquiry has been sent. Spicy Hub will contact you soon.</div>}{status&&status!=="success"&&<div className="error-message">{status}</div>}<div className="form-grid"><Field label="Your name *"><input name="name" value={form.name} onChange={update} required/></Field><Field label="Phone number *"><input name="phone" value={form.phone} onChange={update} required/></Field><Field label="Email"><input type="email" name="email" value={form.email} onChange={update}/></Field><Field label="Event date"><input type="date" name="event_date" value={form.event_date} onChange={update}/></Field><Field label="Number of guests"><input type="number" min="1" name="guest_count" value={form.guest_count} onChange={update}/></Field><Field label="Occasion"><select name="event_type" value={form.event_type} onChange={update}><option value="">Select occasion</option><option>Family gathering</option><option>Birthday</option><option>Office event</option><option>Party / celebration</option><option>Other</option></select></Field><Field label="Tell us what you have in mind" wide><textarea rows="5" name="details" value={form.details} onChange={update} placeholder="Preferred dishes, menu type, dietary needs, delivery or collection details..."/></Field></div><button className="btn btn-red submit-btn" disabled={busy}>{busy?"Sending...":"Send inquiry"} <Send size={16}/></button></form></div></main>;
}
function Field({label,children,wide}) { return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>; }

function Auth({setUser}) {
  const [form,setForm]=useState({email:"",password:""}); const [error,setError]=useState(""); const [busy,setBusy]=useState(false); const nav=useNavigate();
  const submit=async e=>{e.preventDefault();setBusy(true);setError("");try{const data=await api("/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});setUser(data.user);nav("/admin");}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <main className="auth-page"><div className="auth-card"><Logo/><div className="section-kicker">SPICY HUB ADMIN</div><h1>Admin sign in.</h1><p>Sign in to manage menus, prices, images and customer inquiries.</p>{error&&<div className="error-message" role="alert">{error}</div>}<form onSubmit={submit}><Field label="Admin email"><input type="email" autoComplete="username" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></Field><Field label="Password"><input type="password" autoComplete="current-password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/></Field><button className="btn btn-red submit-btn" disabled={busy}>{busy?"Please wait...":"Sign in to dashboard"} <ArrowRight size={16}/></button></form><Link to="/" className="back-home">← Back to website</Link></div></main>;
}

function Admin({items,refresh}) {
  const [tab,setTab]=useState("menus"); const [editing,setEditing]=useState(null); const [inquiries,setInquiries]=useState([]); const [message,setMessage]=useState("");
  const [form,setForm]=useState({category:"Daily Menu",section:"Today",name:"",sinhala_name:"",description:"",price:"",image_url:"",available:true,featured:false});
  const [uploading,setUploading]=useState(false);
  const startEdit=item=>{setEditing(item.id);setForm({...item,price:item.price??"",available:!!item.available,featured:!!item.featured});window.scrollTo({top:0,behavior:"smooth"});};
  const reset=()=>{setEditing(null);setForm({category:"Daily Menu",section:"Today",name:"",sinhala_name:"",description:"",price:"",image_url:"",available:true,featured:false});};
  const save=async e=>{e.preventDefault();setMessage("");try{await api(editing?`/menu/${editing}`:"/menu",{method:editing?"PATCH":"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});setMessage("Menu item saved.");reset();refresh();}catch(err){setMessage(err.message);}};
  const remove=async id=>{if(!confirm("Delete this menu item?"))return;try{await api(`/menu/${id}`,{method:"DELETE"});refresh();setMessage("Menu item deleted.");}catch(e){setMessage(e.message);}};
  const upload=async e=>{const file=e.target.files?.[0];if(!file)return;const fd=new FormData();fd.append("image",file);setUploading(true);try{const result=await api("/upload",{method:"POST",body:fd});setForm(f=>({...f,image_url:result.image_url}));setMessage("Image uploaded. Save the menu item to apply it.");}catch(err){setMessage(err.message);}finally{setUploading(false);}};
  const loadInquiries=async()=>{try{setInquiries(await api("/inquiries"));}catch(e){setMessage(e.message);}};
  useEffect(()=>{if(tab==="inquiries")loadInquiries();},[tab]);
  const setStatus=async(id,status)=>{await api(`/inquiries/${id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({status})});loadInquiries();};
  const change=(k,v)=>setForm(f=>({...f,[k]:v}));
  return <main className="admin-page container"><div className="admin-heading"><div><div className="section-kicker">SPICY HUB CONTROL ROOM</div><h1>Admin <em>dashboard.</em></h1><p>Manage menus, prices, food images and customer inquiries.</p></div><span className="admin-pill"><span/> Admin access</span></div>
    <div className="admin-tabs"><button className={tab==="menus"?"active":""} onClick={()=>setTab("menus")}><Utensils size={16}/> Menu manager</button><button className={tab==="inquiries"?"active":""} onClick={()=>setTab("inquiries")}><ClipboardList size={16}/> Inquiries</button></div>
    {message&&<div className="admin-message">{message}<button onClick={()=>setMessage("")}>×</button></div>}
    {tab==="menus"? <div className="admin-content"><form className="admin-form" onSubmit={save}><div className="admin-form-title"><div><span className="section-kicker">{editing?"UPDATE ITEM":"ADD SOMETHING DELICIOUS"}</span><h2>{editing?"Edit menu item":"New menu item"}</h2></div>{editing&&<button type="button" className="text-button" onClick={reset}>Cancel edit</button>}</div><div className="form-grid">
      <Field label="Menu category"><select value={form.category} onChange={e=>change("category",e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select></Field>
      <Field label="Section / package"><input value={form.section||""} onChange={e=>change("section",e.target.value)} placeholder="e.g. Menu A, Rice & Noodles, Today"/></Field>
      <Field label="Dish name *"><input value={form.name} onChange={e=>change("name",e.target.value)} required/></Field>
      <Field label="Sinhala name"><input value={form.sinhala_name||""} onChange={e=>change("sinhala_name",e.target.value)}/></Field>
      <Field label="Price (LKR)"><input type="number" min="0" step="0.01" value={form.price??""} onChange={e=>change("price",e.target.value)} placeholder="Leave blank if not set"/></Field>
      <Field label="Food image"><div className="upload-row"><input type="file" accept="image/png,image/jpeg,image/webp" onChange={upload}/><span>{uploading?"Uploading...":"Max 5 MB"}</span></div></Field>
      <Field label="Image URL"><input value={form.image_url||""} onChange={e=>change("image_url",e.target.value)} placeholder="/uploads/your-image.jpg"/></Field>
      <Field label="Description"><input value={form.description||""} onChange={e=>change("description",e.target.value)}/></Field>
      <div className="check-row"><label><input type="checkbox" checked={!!form.available} onChange={e=>change("available",e.target.checked)}/> Visible to customers</label><label><input type="checkbox" checked={!!form.featured} onChange={e=>change("featured",e.target.checked)}/> Featured item</label></div>
    </div>{form.image_url&&<div className="upload-preview"><img src={form.image_url}/><span>Image selected</span></div>}<button className="btn btn-red submit-btn">{editing?"Save changes":"Add menu item"} <Plus size={16}/></button></form>
    <div className="admin-list"><div className="list-heading"><h2>Menu items</h2><span>{items.length} total</span></div>{categories.map(c=>{const list=items.filter(x=>x.category===c);return <section className="admin-category" key={c}><h3>{c} <span>{list.length}</span></h3>{list.map(item=><div className="admin-item" key={item.id}><div className="admin-item-thumb">{item.image_url?<img src={item.image_url}/>:<Utensils size={17}/>}</div><div className="admin-item-main"><b>{item.name}</b><small>{item.section}{item.sinhala_name?` · ${item.sinhala_name}`:""}</small></div><div className="admin-item-price">{money(item.price)}</div><span className={item.available?"status-visible":"status-hidden"}>{item.available?"Visible":"Hidden"}</span><button className="icon-button" onClick={()=>startEdit(item)} title="Edit"><Pencil size={16}/></button><button className="icon-button danger" onClick={()=>remove(item.id)} title="Delete"><Trash2 size={16}/></button></div>)}</section>})}</div></div>
    : <div className="inquiry-list"><div className="list-heading"><h2>Customer inquiries</h2><button className="text-button" onClick={loadInquiries}>Refresh</button></div>{inquiries.length===0?<div className="empty-state"><ClipboardList/><h3>No inquiries yet</h3><p>New custom catering requests will appear here.</p></div>:inquiries.map(q=><article className="inquiry-card" key={q.id}><div className="inquiry-head"><div><h3>{q.name}</h3><span>{q.phone} {q.email&&`· ${q.email}`}</span></div><select value={q.status} onChange={e=>setStatus(q.id,e.target.value)}><option value="new">New</option><option value="contacted">Contacted</option><option value="completed">Completed</option></select></div><div className="inquiry-meta">{q.event_type||"Event"} · {q.event_date||"Date not set"} · {q.guest_count||"Guest count not set"} guests</div><p>{q.details||"No additional details."}</p></article>)}</div>}
  </main>;
}

export default function App() {
  const [user,setUser]=useState(null); const [items,setItems]=useState([]); const [loading,setLoading]=useState(true);
  const refresh=async()=>{try{setItems(await api("/menu?includeUnavailable=true"));}catch(e){console.error(e);}};
  useEffect(()=>{Promise.all([api("/auth/me"),api("/menu")]).then(([auth,menu])=>{setUser(auth.user);setItems(menu);}).catch(console.error).finally(()=>setLoading(false));},[]);
  useEffect(()=>{if(user?.role==="admin"){api("/menu?includeUnavailable=true").then(setItems).catch(console.error);}},[user]);
  const refreshAll=async()=>{try{setItems(await api(`/menu${user?.role==="admin"?"?includeUnavailable=true":""}`));}catch(e){}};
  if(loading)return <div className="loading-screen"><img src="/images/spicy-hub-logo.png"/><span>Preparing something delicious...</span></div>;
  return <><Header user={user} setUser={setUser}/><Routes><Route path="/" element={<Home items={items}/>}/><Route path="/menus" element={<Menus items={items}/>}/><Route path="/catering" element={<Catering items={items}/>}/><Route path="/custom-order" element={<CustomOrder/>}/><Route path="/login" element={<Navigate to="/admin" replace/>}/><Route path="/admin" element={user?.role==="admin"?<Admin items={items} refresh={refreshAll}/>:<Auth setUser={setUser}/>}/><Route path="*" element={<main className="page-main container"><h1>Page not found</h1><Link to="/">Go home</Link></main>}/></Routes><Footer/></>;
}
