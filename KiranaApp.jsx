import { useState } from "react";
import {
  Store, Package, ShoppingBag, BarChart3, Clock, Plus, Minus,
  Trash2, Edit3, ChevronLeft, ChevronRight, LogOut, FileText,
  Phone, Mail, MapPin, Building2, Search, TrendingUp, Users,
  Check, X, Home, Shield, Banknote, Tag, AlertTriangle,
  ShoppingCart, Star, Bell, ArrowRight, RefreshCw, Layers,
  CheckCircle2, XCircle, IndianRupee, Settings
} from "lucide-react";

const NOW = Date.now();
const mins = (n) => new Date(NOW - n * 60000).toISOString();
const hrs  = (n) => new Date(NOW - n * 3600000).toISOString();
const days = (n) => new Date(NOW - n * 86400000).toISOString().slice(0,10);

const INIT_STORES = [
  { id:"S001", name:"Sharma Kirana Store", ownerName:"Ramesh Sharma", phone:"9876511111", email:"sharma@gmail.com", address:"Shop No.12, MG Road, Near City Mall", city:"Bhopal", state:"Madhya Pradesh", pincode:"462001", area:"MP Nagar", storeType:"Kirana Store", categories:["Grocery","Dairy","Beverages"], hours:"8AM–10PM", deliveryRadius:"3 km", fssai:"FSSAI2024001234", gst:"23AABCU9603R1ZX", shopLicense:"MPB/2024/001234", pan:"ABCPS1234D", upi:"sharma@paytm", bankName:"SBI", bankAccount:"****7890", ifsc:"SBIN0001234", status:"approved", rejectionReason:null, appliedAt:days(12), approvedAt:days(10), isOpen:true, totalOrders:234, monthlyRevenue:45800 },
  { id:"S002", name:"Verma General Store", ownerName:"Sunil Verma", phone:"9876522222", email:"verma@gmail.com", address:"Plot 45, Arera Colony, Block A", city:"Bhopal", state:"Madhya Pradesh", pincode:"462016", area:"Arera Colony", storeType:"General Store", categories:["Grocery","Snacks","Personal Care","Household"], hours:"9AM–9PM", deliveryRadius:"2 km", fssai:"FSSAI2024005678", gst:"23BBVCU9603R1ZX", shopLicense:"MPB/2024/005678", pan:"BCDEV5678E", upi:"verma@gpay", bankName:"HDFC Bank", bankAccount:"****3210", ifsc:"HDFC0001234", status:"pending", rejectionReason:null, appliedAt:days(4), approvedAt:null, isOpen:false, totalOrders:0, monthlyRevenue:0 },
  { id:"S003", name:"Jain Daily Needs", ownerName:"Prakash Jain", phone:"9876533333", email:"jain@gmail.com", address:"Shop 7, New Market, Main Road", city:"Bhopal", state:"Madhya Pradesh", pincode:"462003", area:"New Market", storeType:"Mini Supermarket", categories:["Grocery","Dairy","Beverages","Bakery","Snacks"], hours:"7AM–11PM", deliveryRadius:"5 km", fssai:"FSSAI2024009012", gst:"INVALID_GST_NO", shopLicense:"MPB/2024/009012", pan:"CDEFJ9012F", upi:"jain@paytm", bankName:"ICICI Bank", bankAccount:"****4455", ifsc:"ICIC0001234", status:"rejected", rejectionReason:"GST number is in incorrect format. Please provide valid 15-digit GSTIN.", appliedAt:days(7), approvedAt:null, isOpen:false, totalOrders:0, monthlyRevenue:0 },
];

const INIT_PRODUCTS = {
  S001:[
    {id:"P001",storeId:"S001",name:"Tata Salt 1kg",category:"Grocery",unit:"1 kg",price:25,mrp:28,stock:45,isAvailable:true},
    {id:"P002",storeId:"S001",name:"Amul Butter 500g",category:"Dairy",unit:"500 g",price:260,mrp:275,stock:12,isAvailable:true},
    {id:"P003",storeId:"S001",name:"Fortune Sunflower Oil 1L",category:"Grocery",unit:"1 L",price:145,mrp:160,stock:3,isAvailable:true},
    {id:"P004",storeId:"S001",name:"Parle-G Biscuits 800g",category:"Snacks",unit:"800 g",price:80,mrp:85,stock:0,isAvailable:false},
    {id:"P005",storeId:"S001",name:"Aashirvaad Atta 5kg",category:"Grocery",unit:"5 kg",price:295,mrp:320,stock:18,isAvailable:true},
    {id:"P006",storeId:"S001",name:"Mother Dairy Milk 500ml",category:"Dairy",unit:"500 ml",price:28,mrp:28,stock:30,isAvailable:true},
    {id:"P007",storeId:"S001",name:"Maggi Noodles 70g",category:"Snacks",unit:"70 g",price:14,mrp:14,stock:5,isAvailable:true},
    {id:"P008",storeId:"S001",name:"Coca Cola 2L",category:"Beverages",unit:"2 L",price:95,mrp:105,stock:8,isAvailable:true},
  ],
};

let _oc = 10035;
const newOrderId = () => `#IK${_oc++}`;
let _pc = 9;
const newProductId = () => `P${String(_pc++).padStart(3,"0")}`;

const INIT_ORDERS = {
  S001:[
    {id:"#IK10034",storeId:"S001",customerName:"Priya Verma",customerPhone:"9999911111",address:"A-12, Sector 3, MP Nagar, Bhopal",items:[{name:"Tata Salt 1kg",qty:2,price:25},{name:"Mother Dairy Milk 500ml",qty:3,price:28}],total:134,status:"placed",placedAt:mins(6),notes:""},
    {id:"#IK10033",storeId:"S001",customerName:"Rohit Singh",customerPhone:"9999922222",address:"B-45, MP Nagar, Bhopal",items:[{name:"Aashirvaad Atta 5kg",qty:1,price:295},{name:"Amul Butter 500g",qty:1,price:260},{name:"Fortune Sunflower Oil 1L",qty:2,price:145}],total:845,status:"accepted",placedAt:mins(28),notes:"Doorbell broken, please call"},
    {id:"#IK10032",storeId:"S001",customerName:"Anita Gupta",customerPhone:"9999933333",address:"C-7, Shahpura, Bhopal",items:[{name:"Maggi Noodles 70g",qty:5,price:14},{name:"Coca Cola 2L",qty:2,price:95}],total:260,status:"packed",placedAt:mins(55),notes:""},
    {id:"#IK10031",storeId:"S001",customerName:"Vikram Patel",customerPhone:"9999944444",address:"D-23, Kolar Road, Bhopal",items:[{name:"Tata Salt 1kg",qty:3,price:25},{name:"Mother Dairy Milk 500ml",qty:5,price:28},{name:"Aashirvaad Atta 5kg",qty:2,price:295}],total:805,status:"delivered",placedAt:hrs(3),notes:""},
    {id:"#IK10030",storeId:"S001",customerName:"Meera Joshi",customerPhone:"9999955555",address:"E-11, Hoshangabad Road, Bhopal",items:[{name:"Fortune Sunflower Oil 1L",qty:1,price:145}],total:145,status:"cancelled",placedAt:hrs(5),notes:""},
  ],
};

const CATEGORIES = ["Grocery","Dairy","Beverages","Snacks","Personal Care","Household","Bakery","Frozen","Other"];
const STORE_TYPES = ["Kirana Store","General Store","Mini Supermarket","Convenience Store","Organic Store"];
const STATES_IN   = ["Madhya Pradesh","Maharashtra","Uttar Pradesh","Rajasthan","Gujarat","Delhi","Karnataka","Tamil Nadu","West Bengal","Bihar"];

const inr = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const timeAgo = (iso) => {
  const d = Math.floor((Date.now() - new Date(iso)) / 60000);
  if (d < 1) return "Just now";
  if (d < 60) return `${d}m ago`;
  if (d < 1440) return `${Math.floor(d/60)}h ago`;
  return `${Math.floor(d/1440)}d ago`;
};
const stockInfo = (s) =>
  s === 0  ? {cls:"bg-red-50 text-red-700",dot:"bg-red-400",label:"Out of stock"}
  : s <= 5 ? {cls:"bg-yellow-50 text-yellow-700",dot:"bg-yellow-400",label:`Low · ${s} left`}
           : {cls:"bg-green-50 text-green-700",dot:"bg-green-400",label:`In stock · ${s}`};
const orderInfo = (st) => ({
  placed:    {cls:"bg-orange-100 text-orange-700",label:"New Order",next:"accepted"},
  accepted:  {cls:"bg-blue-100 text-blue-700",label:"Accepted",next:"packed"},
  packed:    {cls:"bg-purple-100 text-purple-700",label:"Packed",next:"delivered"},
  delivered: {cls:"bg-green-100 text-green-700",label:"Delivered",next:null},
  cancelled: {cls:"bg-gray-100 text-gray-500",label:"Cancelled",next:null},
  rejected:  {cls:"bg-red-100 text-red-700",label:"Rejected",next:null},
}[st] || {cls:"bg-gray-100 text-gray-600",label:st,next:null});
const storeStatusInfo = (s) => ({
  pending:  {cls:"bg-yellow-100 text-yellow-700",label:"Pending Review"},
  approved: {cls:"bg-green-100 text-green-700",label:"Verified ✓"},
  rejected: {cls:"bg-red-100 text-red-700",label:"Rejected"},
}[s]);

function Btn({children,onClick,v="primary",size="md",disabled,full,icon:Icon,type="button"}) {
  const base="inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all active:scale-95 cursor-pointer select-none";
  const vs={primary:"bg-orange-500 hover:bg-orange-600 text-white shadow-sm shadow-orange-200",success:"bg-green-500 hover:bg-green-600 text-white",danger:"bg-red-500 hover:bg-red-600 text-white",secondary:"bg-gray-100 hover:bg-gray-200 text-gray-700",ghost:"hover:bg-gray-100 text-gray-600",outline:"border-2 border-orange-400 text-orange-600 hover:bg-orange-50",dark:"bg-gray-900 hover:bg-gray-700 text-white"};
  const ss={sm:"px-3 py-1.5 text-xs",md:"px-4 py-2.5 text-sm",lg:"px-5 py-3 text-sm",xl:"px-6 py-3.5 text-base",icon:"p-2"};
  return <button type={type} onClick={onClick} disabled={disabled} className={`${base} ${vs[v]} ${ss[size]} ${disabled?"opacity-40 cursor-not-allowed":""} ${full?"w-full":""}`}>{Icon&&<Icon size={15}/>}{children}</button>;
}
function Inp({label,value,onChange,type="text",placeholder,required,helper,prefix,disabled}) {
  return (
    <div className="flex flex-col gap-1">
      {label&&<label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}{required&&<span className="text-red-400"> *</span>}</label>}
      <div className="flex items-center gap-2 bg-white border-2 border-gray-200 focus-within:border-orange-400 rounded-xl px-3 py-2.5 transition-colors">
        {prefix&&<span className="text-gray-400 text-sm shrink-0">{prefix}</span>}
        <input type={type} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder} disabled={disabled} className="flex-1 bg-transparent text-sm text-gray-800 outline-none placeholder-gray-400 disabled:text-gray-400"/>
      </div>
      {helper&&<p className="text-xs text-gray-400 mt-0.5">{helper}</p>}
    </div>
  );
}
function Sel({label,value,onChange,options,required}) {
  return (
    <div className="flex flex-col gap-1">
      {label&&<label className="text-xs font-bold text-gray-500 uppercase tracking-wide">{label}{required&&<span className="text-red-400"> *</span>}</label>}
      <select value={value} onChange={e=>onChange(e.target.value)} className="bg-white border-2 border-gray-200 focus:border-orange-400 rounded-xl px-3 py-2.5 text-sm text-gray-800 outline-none transition-colors cursor-pointer">
        <option value="">Select…</option>
        {options.map(o=><option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
function Bdg({label,cls}) { return <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${cls}`}>{label}</span>; }
function Card({children,className="",onClick,padded=true}) {
  return <div onClick={onClick} className={`bg-white rounded-2xl border border-gray-100 shadow-sm ${onClick?"cursor-pointer hover:shadow-md hover:border-orange-200 transition-all":""} ${padded?"p-4":""} ${className}`}>{children}</div>;
}
function Overlay({title,onClose,children,wide}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{background:"rgba(0,0,0,0.55)"}} onClick={e=>{if(e.target===e.currentTarget)onClose()}}>
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${wide?"max-w-2xl":"max-w-md"} max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <h2 className="text-base font-bold text-gray-900">{title}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X size={16} className="text-gray-500"/></button>
        </div>
        <div className="overflow-y-auto p-5 flex-1">{children}</div>
      </div>
    </div>
  );
}
function StepDots({step,total}) {
  return <div className="flex items-center justify-center gap-1.5 mb-6">{Array.from({length:total},(_,i)=><div key={i} className={`h-2 rounded-full transition-all duration-300 ${i<step?"bg-orange-500 w-5":i===step?"bg-orange-400 w-5":"bg-gray-200 w-3"}`}/>)}</div>;
}
function Empty({icon:Icon,title,sub,cta}) {
  return (
    <div className="flex flex-col items-center py-14 px-8 text-center">
      <div className="w-14 h-14 rounded-full bg-orange-50 flex items-center justify-center mb-4"><Icon size={26} className="text-orange-400"/></div>
      <p className="font-bold text-gray-700">{title}</p>
      <p className="text-gray-400 text-sm mt-1 max-w-xs">{sub}</p>
      {cta&&<div className="mt-5">{cta}</div>}
    </div>
  );
}
function InfoRow({label,value,icon:Icon}) {
  return (
    <div className="flex gap-3 py-2.5 border-b border-gray-50 last:border-0">
      {Icon&&<div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center shrink-0"><Icon size={14} className="text-orange-500"/></div>}
      <div><p className="text-xs text-gray-400 font-medium">{label}</p><p className="text-sm font-semibold text-gray-800 mt-0.5">{value||"—"}</p></div>
    </div>
  );
}

function Landing({onRegister,onLogin}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-white flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="w-20 h-20 rounded-3xl bg-orange-500 flex items-center justify-center mb-6 shadow-xl shadow-orange-200"><Store size={40} className="text-white"/></div>
        <h1 className="text-4xl font-black text-gray-900 leading-tight tracking-tight">Instant Kirana</h1>
        <p className="text-base font-bold text-orange-500 mt-1">Partner Portal</p>
        <p className="text-gray-500 mt-3 max-w-xs leading-relaxed text-sm">Register your shop, manage inventory, accept orders — all in one place.</p>
        <div className="mt-10 flex flex-col gap-3 w-full max-w-xs">
          <Btn v="primary" size="xl" full onClick={onRegister} icon={Store}>Register Your Shop</Btn>
          <Btn v="outline" size="xl" full onClick={onLogin} icon={ArrowRight}>Login to Dashboard</Btn>
        </div>
        <div className="mt-8 w-full max-w-xs bg-white rounded-2xl border border-gray-100 shadow-sm p-4 text-left">
          <p className="text-xs font-bold text-gray-400 uppercase mb-2.5 tracking-wide">Demo Access</p>
          <div className="space-y-2 text-xs">
            <div className="flex gap-2 items-start"><span className="text-orange-500 mt-0.5">🏪</span><span className="text-gray-600">Store: phone <strong className="text-gray-800">9876511111</strong> · OTP <strong className="text-gray-800">1234</strong></span></div>
            <div className="flex gap-2 items-start"><span className="text-blue-500 mt-0.5">🛡️</span><span className="text-gray-600">Admin: <strong className="text-gray-800">admin@ik.com</strong> · <strong className="text-gray-800">admin123</strong></span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Login({stores,onLoginStore,onLoginAdmin,onBack,onRegister}) {
  const [tab,setTab]     = useState("store");
  const [phone,setPhone] = useState("9876511111");
  const [otp,setOtp]     = useState("");
  const [email,setEmail] = useState("admin@ik.com");
  const [pass,setPass]   = useState("admin123");
  const [err,setErr]     = useState("");
  const approved = stores.filter(s=>s.status==="approved");

  const doStore = () => {
    setErr("");
    const o = otp||"1234";
    if(o!=="1234"){setErr("Demo OTP is 1234");return;}
    const store=approved.find(s=>s.phone===phone);
    if(!store){
      const p=stores.find(s=>s.phone===phone);
      setErr(p?p.status==="pending"?"Your application is under review. Please wait for approval.":"Your application was rejected. Contact support.":"Phone not registered. Please register your shop first.");
      return;
    }
    onLoginStore(store.id);
  };
  const doAdmin = () => { setErr(""); if(email==="admin@ik.com"&&pass==="admin123"){onLoginAdmin();return;} setErr("Invalid credentials. Use admin@ik.com / admin123"); };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-orange-50 flex flex-col">
      <div className="px-5 pt-12 pb-4 flex items-center gap-3">
        <button onClick={onBack} className="p-2 rounded-xl hover:bg-gray-100"><ChevronLeft size={20} className="text-gray-600"/></button>
        <h1 className="text-lg font-black text-gray-900">Sign In</h1>
      </div>
      <div className="px-5 pb-10 space-y-4">
        <div className="flex bg-gray-100 rounded-xl p-1">
          {[["store","Store Owner"],["admin","Admin"]].map(([k,l])=>(
            <button key={k} onClick={()=>{setTab(k);setErr("")}} className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${tab===k?"bg-white shadow text-gray-900":"text-gray-500"}`}>{l}</button>
          ))}
        </div>
        {tab==="store"?(
          <div className="space-y-4">
            <Inp label="Mobile Number" value={phone} onChange={setPhone} type="tel" placeholder="10-digit number" prefix="+91" required/>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">Demo stores</p>
              <div className="flex flex-wrap gap-2">
                {approved.map(s=>(
                  <button key={s.id} onClick={()=>setPhone(s.phone)} className={`px-3 py-2 rounded-xl text-xs font-semibold border-2 transition-all ${phone===s.phone?"bg-orange-500 text-white border-orange-500":"bg-white text-gray-700 border-gray-200 hover:border-orange-300"}`}>{s.name}</button>
                ))}
              </div>
            </div>
            <Inp label="OTP" value={otp} onChange={setOtp} type="tel" placeholder="1234" helper="Demo OTP: 1234"/>
            {err&&<p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
            <Btn v="primary" size="lg" full onClick={doStore}>Sign In to Dashboard</Btn>
            <p className="text-center text-xs text-gray-400">New store? <button onClick={onRegister} className="text-orange-500 font-bold hover:underline">Register here</button></p>
          </div>
        ):(
          <div className="space-y-4">
            <Inp label="Email" value={email} onChange={setEmail} type="email" required/>
            <Inp label="Password" value={pass} onChange={setPass} type="password" required/>
            {err&&<p className="text-xs text-red-500 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
            <Btn v="dark" size="lg" full onClick={doAdmin}>Sign In as Admin</Btn>
          </div>
        )}
      </div>
    </div>
  );
}

const BLANK_REG={name:"",ownerName:"",phone:"",email:"",address:"",city:"Bhopal",state:"Madhya Pradesh",pincode:"",area:"",storeType:"Kirana Store",categories:[],hours:"",deliveryRadius:"",fssai:"",gst:"",shopLicense:"",pan:"",upi:"",bankName:"",bankAccount:"",ifsc:""};

function Register({onSubmit,onBack}) {
  const [step,setStep]=useState(0);
  const [form,setForm]=useState(BLANK_REG);
  const [err,setErr]=useState("");
  const set=k=>v=>setForm(f=>({...f,[k]:v}));
  const toggleCat=c=>setForm(f=>({...f,categories:f.categories.includes(c)?f.categories.filter(x=>x!==c):[...f.categories,c]}));
  const STEPS=["Basic Info","Location","Business","Documents","Banking"];

  const validate=()=>{
    if(step===0){if(!form.name||!form.ownerName||!form.phone||!form.email)return"Fill all required fields.";if(form.phone.length!==10)return"Enter valid 10-digit phone.";}
    if(step===1&&(!form.address||!form.city||!form.pincode))return"Fill all required fields.";
    if(step===2&&form.categories.length===0)return"Select at least one category.";
    if(step===3){if(!form.fssai||!form.gst||!form.shopLicense||!form.pan)return"All document numbers required.";if(form.gst.length!==15)return"GST must be exactly 15 characters.";}
    if(step===4&&(!form.bankAccount||!form.ifsc))return"Bank account and IFSC required.";
    return"";
  };
  const next=()=>{const e=validate();if(e){setErr(e);return;}setErr("");if(step<4)setStep(s=>s+1);else onSubmit({...form,id:"S"+Date.now().toString(36).toUpperCase(),status:"pending",rejectionReason:null,appliedAt:new Date().toISOString().slice(0,10),approvedAt:null,isOpen:false,totalOrders:0,monthlyRevenue:0});};

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="px-5 pt-12 pb-4 flex items-center gap-3 border-b border-gray-100">
        <button onClick={step===0?onBack:()=>setStep(s=>s-1)} className="p-2 rounded-xl hover:bg-gray-100"><ChevronLeft size={20} className="text-gray-600"/></button>
        <div><h1 className="text-base font-black text-gray-900">Register Your Shop</h1><p className="text-xs text-gray-400">Step {step+1} of 5 — {STEPS[step]}</p></div>
      </div>
      <div className="px-5 pt-5 pb-32 overflow-y-auto flex-1">
        <StepDots step={step} total={5}/>
        {step===0&&<div className="space-y-4"><h2 className="text-lg font-black text-gray-900">Basic Information</h2><Inp label="Store Name" value={form.name} onChange={set("name")} placeholder="e.g. Sharma Kirana Store" required/><Inp label="Owner Name" value={form.ownerName} onChange={set("ownerName")} placeholder="Your full name" required/><Inp label="Mobile Number" value={form.phone} onChange={v=>set("phone")(v.replace(/\D/g,"").slice(0,10))} type="tel" prefix="+91" required helper="This will be your login number"/><Inp label="Email" value={form.email} onChange={set("email")} type="email" required/></div>}
        {step===1&&<div className="space-y-4"><h2 className="text-lg font-black text-gray-900">Store Location</h2><Inp label="Shop Address" value={form.address} onChange={set("address")} placeholder="Shop no., street, landmark" required/><Inp label="Area / Locality" value={form.area} onChange={set("area")} placeholder="e.g. MP Nagar"/><div className="grid grid-cols-2 gap-3"><Inp label="City" value={form.city} onChange={set("city")} placeholder="Bhopal" required/><Inp label="Pincode" value={form.pincode} onChange={v=>set("pincode")(v.replace(/\D/g,"").slice(0,6))} placeholder="462001" required/></div><Sel label="State" value={form.state} onChange={set("state")} options={STATES_IN} required/></div>}
        {step===2&&<div className="space-y-4"><h2 className="text-lg font-black text-gray-900">Business Details</h2><Sel label="Store Type" value={form.storeType} onChange={set("storeType")} options={STORE_TYPES} required/><div><p className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Product Categories <span className="text-red-400">*</span></p><div className="flex flex-wrap gap-2">{CATEGORIES.map(c=><button key={c} onClick={()=>toggleCat(c)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold border-2 transition-all ${form.categories.includes(c)?"bg-orange-500 text-white border-orange-500":"bg-white text-gray-600 border-gray-200 hover:border-orange-300"}`}>{c}</button>)}</div>{form.categories.length>0&&<p className="text-xs text-orange-600 mt-1">{form.categories.length} selected</p>}</div><div className="grid grid-cols-2 gap-3"><Inp label="Working Hours" value={form.hours} onChange={set("hours")} placeholder="9AM–9PM"/><Inp label="Delivery Radius" value={form.deliveryRadius} onChange={set("deliveryRadius")} placeholder="3 km"/></div></div>}
        {step===3&&<div className="space-y-4"><h2 className="text-lg font-black text-gray-900">Documents & Licenses</h2><p className="text-xs text-gray-500 bg-blue-50 rounded-xl p-3">📋 All license numbers are required for verification. Your shop will be reviewed within 24–48 hours.</p><Inp label="FSSAI License Number" value={form.fssai} onChange={set("fssai")} placeholder="e.g. FSSAI2024001234" required helper="Food Safety and Standards Authority of India"/><Inp label="GST Number (GSTIN)" value={form.gst} onChange={v=>set("gst")(v.toUpperCase())} placeholder="e.g. 23AABCU9603R1ZX" required helper="15-character GSTIN"/><Inp label="Shop & Establishment License" value={form.shopLicense} onChange={set("shopLicense")} placeholder="e.g. MPB/2024/001234" required/><Inp label="PAN Number" value={form.pan} onChange={v=>set("pan")(v.toUpperCase())} placeholder="e.g. ABCPS1234D" required/></div>}
        {step===4&&<div className="space-y-4"><h2 className="text-lg font-black text-gray-900">Banking & Payments</h2><p className="text-xs text-gray-500 bg-green-50 rounded-xl p-3">💳 Earnings settled to your bank account every 7 days.</p><Inp label="UPI ID" value={form.upi} onChange={set("upi")} placeholder="e.g. yourname@paytm"/><Inp label="Bank Name" value={form.bankName} onChange={set("bankName")} placeholder="e.g. State Bank of India"/><Inp label="Account Number" value={form.bankAccount} onChange={set("bankAccount")} type="tel" placeholder="Account number" required/><Inp label="IFSC Code" value={form.ifsc} onChange={v=>set("ifsc")(v.toUpperCase())} placeholder="e.g. SBIN0001234" required/></div>}
        {err&&<p className="mt-4 text-xs text-red-600 bg-red-50 rounded-xl px-3 py-2">{err}</p>}
      </div>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 py-4">
        <Btn v="primary" size="lg" full onClick={next} icon={step<4?ArrowRight:CheckCircle2}>{step<4?"Continue":"Submit Application"}</Btn>
      </div>
    </div>
  );
}

function RegSubmitted({store,onLogin}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-white flex flex-col items-center justify-center px-6 text-center">
      <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6"><CheckCircle2 size={40} className="text-green-500"/></div>
      <h1 className="text-2xl font-black text-gray-900">Application Submitted!</h1>
      <p className="text-gray-500 mt-2 text-sm">Your shop registration is under review.</p>
      <div className="mt-6 w-full max-w-sm bg-white rounded-2xl border border-gray-100 shadow-sm p-5 text-left space-y-3">
        <div className="flex justify-between items-center pb-3 border-b border-gray-100"><span className="text-xs font-bold text-gray-400 uppercase">Application ID</span><span className="text-sm font-bold text-orange-600">{store.id}</span></div>
        <div className="flex justify-between"><span className="text-xs text-gray-500">Store Name</span><span className="text-sm font-semibold text-gray-800">{store.name}</span></div>
        <div className="flex justify-between items-center"><span className="text-xs text-gray-500">Status</span><Bdg label="⏳ Under Review" cls="bg-yellow-100 text-yellow-700"/></div>
        <div className="flex justify-between"><span className="text-xs text-gray-500">Applied On</span><span className="text-sm font-semibold text-gray-800">{store.appliedAt}</span></div>
      </div>
      <div className="mt-5 bg-blue-50 rounded-2xl p-4 max-w-sm w-full text-left">
        <p className="text-xs font-bold text-blue-700 mb-2">What happens next?</p>
        <ol className="space-y-1.5 text-xs text-blue-600"><li>1. Our team verifies your documents (24–48 hrs)</li><li>2. You'll receive an SMS on your registered number</li><li>3. Once approved, login and start selling!</li></ol>
      </div>
      <Btn v="outline" size="lg" className="mt-8" onClick={onLogin}>Go to Login</Btn>
    </div>
  );
}

function AppDetail({store,onApprove,onReject,onClose}) {
  const [rejectMode,setRejectMode]=useState(false);
  const [reason,setReason]=useState("");
  const si=storeStatusInfo(store.status);
  const sections=[
    {title:"Basic Info",rows:[{label:"Store Name",value:store.name,icon:Store},{label:"Owner",value:store.ownerName,icon:Users},{label:"Phone",value:store.phone,icon:Phone},{label:"Email",value:store.email,icon:Mail}]},
    {title:"Location",rows:[{label:"Address",value:store.address,icon:MapPin},{label:"Area",value:store.area},{label:"City / State",value:`${store.city}, ${store.state}`},{label:"Pincode",value:store.pincode}]},
    {title:"Business",rows:[{label:"Store Type",value:store.storeType,icon:Store},{label:"Categories",value:store.categories?.join(", ")},{label:"Hours",value:store.hours},{label:"Delivery Radius",value:store.deliveryRadius}]},
    {title:"Documents",rows:[{label:"FSSAI",value:store.fssai,icon:FileText},{label:"GST (GSTIN)",value:store.gst},{label:"Shop License",value:store.shopLicense},{label:"PAN",value:store.pan}]},
    {title:"Banking",rows:[{label:"UPI ID",value:store.upi,icon:Banknote},{label:"Bank",value:store.bankName},{label:"Account",value:store.bankAccount},{label:"IFSC",value:store.ifsc}]},
  ];
  return (
    <Overlay title="Application Detail" onClose={onClose} wide>
      <div className="space-y-5">
        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3"><div><p className="font-bold text-gray-900">{store.name}</p><p className="text-xs text-gray-500 mt-0.5">Applied {store.appliedAt}</p></div><Bdg label={si.label} cls={si.cls}/></div>
        {store.rejectionReason&&<div className="bg-red-50 rounded-xl p-3 text-xs text-red-700"><strong>Rejection reason:</strong> {store.rejectionReason}</div>}
        {sections.map(sec=>(
          <div key={sec.title}>
            <p className="text-xs font-bold text-gray-400 uppercase tracking-wide mb-2">{sec.title}</p>
            <Card>{sec.rows.map(r=><InfoRow key={r.label} label={r.label} value={r.value} icon={r.icon}/>)}</Card>
          </div>
        ))}
        {store.status==="pending"&&(
          rejectMode?(
            <div className="space-y-3 bg-red-50 rounded-2xl p-4">
              <p className="text-sm font-bold text-red-700">Rejection Reason</p>
              <textarea value={reason} onChange={e=>setReason(e.target.value)} placeholder="Explain clearly why the application is rejected…" className="w-full bg-white border-2 border-red-200 rounded-xl p-3 text-sm outline-none resize-none h-24 focus:border-red-400"/>
              <div className="flex gap-2"><Btn v="danger" size="md" full onClick={()=>{if(reason.trim())onReject(store.id,reason)}} disabled={!reason.trim()}>Confirm Rejection</Btn><Btn v="secondary" size="md" onClick={()=>setRejectMode(false)}>Cancel</Btn></div>
            </div>
          ):(
            <div className="flex gap-3"><Btn v="success" size="md" full onClick={()=>onApprove(store.id)} icon={CheckCircle2}>Approve Store</Btn><Btn v="danger" size="md" full onClick={()=>setRejectMode(true)} icon={XCircle}>Reject</Btn></div>
          )
        )}
      </div>
    </Overlay>
  );
}

function AdminPanel({stores,onApprove,onReject,onLogout}) {
  const [tab,setTab]=useState("applications");
  const [filter,setFilter]=useState("pending");
  const [search,setSearch]=useState("");
  const [selected,setSelected]=useState(null);
  const pending=stores.filter(s=>s.status==="pending");
  const approved=stores.filter(s=>s.status==="approved");
  const rejected=stores.filter(s=>s.status==="rejected");
  const filtered=stores.filter(s=>{
    if(tab==="stores"&&s.status!=="approved")return false;
    if(tab==="applications"&&filter!=="all"&&s.status!==filter)return false;
    if(search){const q=search.toLowerCase();return s.name.toLowerCase().includes(q)||s.ownerName.toLowerCase().includes(q)||s.area?.toLowerCase().includes(q);}
    return true;
  });
  const TABS=[{k:"applications",label:"Applications",count:pending.length,icon:FileText},{k:"stores",label:"All Stores",count:approved.length,icon:Store},{k:"analytics",label:"Analytics",count:null,icon:BarChart3}];
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-gray-900 px-5 pt-12 pb-4">
        <div className="flex items-center justify-between mb-1">
          <div><p className="text-xs text-gray-400 font-semibold uppercase tracking-widest">Instant Kirana</p><h1 className="text-xl font-black text-white mt-0.5">Admin Dashboard</h1></div>
          <div className="flex items-center gap-2">
            {pending.length>0&&<div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center"><p className="text-white text-xs font-black">{pending.length}</p></div>}
            <button onClick={onLogout} className="p-2 rounded-xl bg-gray-800 hover:bg-gray-700"><LogOut size={16} className="text-gray-300"/></button>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          {TABS.map(t=>(
            <button key={t.k} onClick={()=>setTab(t.k)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${tab===t.k?"bg-orange-500 text-white":"bg-gray-800 text-gray-400 hover:text-white"}`}>
              <t.icon size={13}/>{t.label}{t.count>0&&<span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-xs ${tab===t.k?"bg-white/20":"bg-gray-700"}`}>{t.count}</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto pb-10">
        {tab==="applications"&&(
          <div>
            <div className="px-4 pt-4 flex gap-2 overflow-x-auto pb-2">
              {[["all","All",stores.length],["pending","Pending",pending.length],["approved","Approved",approved.length],["rejected","Rejected",rejected.length]].map(([k,l,c])=>(
                <button key={k} onClick={()=>setFilter(k)} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border-2 transition-all ${filter===k?"bg-orange-500 text-white border-orange-500":"bg-white text-gray-600 border-gray-200"}`}>{l} <span className={`${filter===k?"bg-white/20":"bg-gray-100"} px-1.5 py-0.5 rounded-full`}>{c}</span></button>
              ))}
            </div>
            <div className="px-4 pt-2"><div className="flex items-center gap-2 bg-white border-2 border-gray-200 rounded-xl px-3 py-2"><Search size={14} className="text-gray-400 shrink-0"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search stores…" className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"/></div></div>
            <div className="px-4 pt-3 space-y-2.5">
              {filtered.length===0&&<Empty icon={FileText} title="No applications" sub="Nothing matches the current filter"/>}
              {filtered.map(s=>{const si=storeStatusInfo(s.status);return(
                <Card key={s.id} onClick={()=>setSelected(s)}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2"><p className="font-bold text-gray-900 truncate">{s.name}</p><Bdg label={si.label} cls={si.cls}/></div>
                      <p className="text-xs text-gray-500 mt-0.5">{s.ownerName} · {s.area}, {s.city}</p>
                      <p className="text-xs text-gray-400 mt-1">Applied {s.appliedAt} · {s.storeType}</p>
                      {s.rejectionReason&&<p className="text-xs text-red-500 mt-1 line-clamp-1">⚠ {s.rejectionReason}</p>}
                    </div>
                    <ChevronRight size={16} className="text-gray-300 shrink-0 mt-1"/>
                  </div>
                  {s.status==="pending"&&(
                    <div className="flex gap-2 mt-3 pt-3 border-t border-gray-50">
                      <Btn v="success" size="sm" full onClick={e=>{e.stopPropagation();onApprove(s.id)}} icon={Check}>Approve</Btn>
                      <Btn v="danger" size="sm" full onClick={e=>{e.stopPropagation();setSelected(s)}} icon={X}>Review & Reject</Btn>
                    </div>
                  )}
                </Card>
              );})}
            </div>
          </div>
        )}
        {tab==="stores"&&(
          <div className="px-4 pt-4 space-y-2.5">
            <div className="flex items-center gap-2 bg-white border-2 border-gray-200 rounded-xl px-3 py-2 mb-2"><Search size={14} className="text-gray-400 shrink-0"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search verified stores…" className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"/></div>
            {filtered.length===0&&<Empty icon={Store} title="No stores" sub="No verified stores yet"/>}
            {filtered.map(s=>(
              <Card key={s.id} onClick={()=>setSelected(s)}>
                <div className="flex items-start justify-between">
                  <div className="flex-1"><div className="flex items-center gap-2"><p className="font-bold text-gray-900">{s.name}</p><span className={`w-2 h-2 rounded-full ${s.isOpen?"bg-green-400":"bg-gray-300"}`}/></div>
                  <p className="text-xs text-gray-500 mt-0.5">{s.ownerName} · {s.area}</p>
                  <div className="flex gap-3 mt-2"><span className="text-xs text-gray-400">📦 {s.totalOrders} orders</span><span className="text-xs text-gray-400">💰 {inr(s.monthlyRevenue)}/mo</span></div></div>
                  <ChevronRight size={16} className="text-gray-300 mt-1"/>
                </div>
              </Card>
            ))}
          </div>
        )}
        {tab==="analytics"&&(
          <div className="px-4 pt-4 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {[{label:"Total Stores",value:stores.length,icon:Store,c:"orange"},{label:"Pending Review",value:pending.length,icon:Clock,c:"yellow"},{label:"Verified Stores",value:approved.length,icon:CheckCircle2,c:"green"},{label:"Rejected",value:rejected.length,icon:XCircle,c:"red"}].map(({label,value,icon:Icon,c})=>(
                <Card key={label}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${c==="orange"?"bg-orange-50":c==="yellow"?"bg-yellow-50":c==="green"?"bg-green-50":"bg-red-50"}`}>
                    <Icon size={18} className={c==="orange"?"text-orange-500":c==="yellow"?"text-yellow-500":c==="green"?"text-green-500":"text-red-500"}/>
                  </div>
                  <p className="text-2xl font-black text-gray-900">{value}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{label}</p>
                </Card>
              ))}
            </div>
            <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3">Monthly Revenue (All Stores)</p><p className="text-3xl font-black text-gray-900">{inr(approved.reduce((a,s)=>a+s.monthlyRevenue,0))}</p><p className="text-xs text-gray-400 mt-1">Across {approved.length} active stores</p></Card>
            <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3">Total Orders Fulfilled</p><p className="text-3xl font-black text-gray-900">{approved.reduce((a,s)=>a+s.totalOrders,0)}</p></Card>
          </div>
        )}
      </div>
      {selected&&<AppDetail store={selected} onApprove={id=>{onApprove(id);setSelected(null)}} onReject={(id,r)=>{onReject(id,r);setSelected(null)}} onClose={()=>setSelected(null)}/>}
    </div>
  );
}

const BLANK_P={name:"",category:"Grocery",unit:"",price:"",mrp:"",stock:"",isAvailable:true};
function ProductModal({product,storeId,onSave,onClose}) {
  const [form,setForm]=useState(product?{...product,price:String(product.price),mrp:String(product.mrp),stock:String(product.stock)}:BLANK_P);
  const [err,setErr]=useState("");
  const set=k=>v=>setForm(f=>({...f,[k]:v}));
  const save=()=>{if(!form.name||!form.category||!form.unit||!form.price||!form.stock){setErr("Fill all required fields.");return;}onSave({...form,id:product?.id||newProductId(),storeId,price:parseFloat(form.price)||0,mrp:parseFloat(form.mrp)||parseFloat(form.price)||0,stock:parseInt(form.stock)||0,isAvailable:parseInt(form.stock)>0});};
  return (
    <Overlay title={product?"Edit Product":"Add Product"} onClose={onClose}>
      <div className="space-y-4">
        <Inp label="Product Name" value={form.name} onChange={set("name")} placeholder="e.g. Tata Salt 1kg" required/>
        <div className="grid grid-cols-2 gap-3"><Sel label="Category" value={form.category} onChange={set("category")} options={CATEGORIES} required/><Inp label="Unit / Pack Size" value={form.unit} onChange={set("unit")} placeholder="e.g. 1 kg" required/></div>
        <div className="grid grid-cols-2 gap-3"><Inp label="Selling Price" value={form.price} onChange={set("price")} type="number" placeholder="0" prefix="₹" required/><Inp label="MRP" value={form.mrp} onChange={set("mrp")} type="number" placeholder="0" prefix="₹"/></div>
        <Inp label="Stock Quantity" value={form.stock} onChange={set("stock")} type="number" placeholder="0" required/>
        {err&&<p className="text-xs text-red-500 bg-red-50 rounded-xl p-2">{err}</p>}
        <div className="flex gap-2 pt-2"><Btn v="primary" size="md" full onClick={save} icon={Check}>{product?"Save Changes":"Add Product"}</Btn><Btn v="secondary" size="md" onClick={onClose}>Cancel</Btn></div>
      </div>
    </Overlay>
  );
}

function OrderDetail({order,onUpdate,onClose}) {
  const [rejectMode,setRejectMode]=useState(false);
  const oi=orderInfo(order.status);
  const canAct=["placed","accepted","packed"].includes(order.status);
  const NEXT_LABEL={placed:"Accept Order",accepted:"Mark as Packed",packed:"Mark as Delivered"};
  const NEXT_ICON={placed:Check,accepted:Package,packed:ShoppingBag};
  return (
    <Overlay title={`Order ${order.id}`} onClose={onClose} wide>
      <div className="space-y-4">
        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3"><div><p className="font-bold text-gray-900">{order.id}</p><p className="text-xs text-gray-400 mt-0.5">{timeAgo(order.placedAt)}</p></div><Bdg label={oi.label} cls={oi.cls}/></div>
        <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3">Customer</p><InfoRow label="Name" value={order.customerName} icon={Users}/><InfoRow label="Phone" value={order.customerPhone} icon={Phone}/><InfoRow label="Address" value={order.address} icon={MapPin}/>{order.notes&&<InfoRow label="Note" value={order.notes} icon={FileText}/>}</Card>
        <Card padded={false}>
          <div className="px-4 py-3 border-b border-gray-100"><p className="text-xs font-bold text-gray-400 uppercase">Order Items</p></div>
          {order.items.map((item,i)=>(
            <div key={i} className="flex items-center justify-between px-4 py-3 border-b border-gray-50 last:border-0">
              <div><p className="text-sm font-semibold text-gray-800">{item.name}</p><p className="text-xs text-gray-400">Qty: {item.qty} × {inr(item.price)}</p></div>
              <p className="text-sm font-bold text-gray-900">{inr(item.qty*item.price)}</p>
            </div>
          ))}
          <div className="flex justify-between items-center px-4 py-3 bg-gray-50 rounded-b-2xl"><p className="text-sm font-bold text-gray-700">Total</p><p className="text-lg font-black text-orange-600">{inr(order.total)}</p></div>
        </Card>
        {canAct&&(rejectMode?(
          <div className="bg-red-50 rounded-2xl p-4 space-y-3">
            <p className="text-sm font-bold text-red-700">Reason for rejection</p>
            <textarea placeholder="e.g. Item out of stock…" className="w-full bg-white border-2 border-red-200 rounded-xl p-3 text-sm outline-none resize-none h-20"/>
            <div className="flex gap-2"><Btn v="danger" size="md" full onClick={()=>onUpdate(order.id,"rejected")}>Confirm Reject</Btn><Btn v="secondary" size="md" onClick={()=>setRejectMode(false)}>Cancel</Btn></div>
          </div>
        ):(
          <div className="flex gap-2">
            <Btn v="primary" size="md" full icon={NEXT_ICON[order.status]} onClick={()=>onUpdate(order.id,oi.next)}>{NEXT_LABEL[order.status]}</Btn>
            {order.status==="placed"&&<Btn v="danger" size="md" onClick={()=>setRejectMode(true)} icon={X}>Reject</Btn>}
          </div>
        ))}
      </div>
    </Overlay>
  );
}

function Dashboard({store,orders,onToggleOpen,onSelectOrder}) {
  const pending=orders.filter(o=>o.status==="placed");
  const active=orders.filter(o=>["accepted","packed"].includes(o.status));
  const delivered=orders.filter(o=>o.status==="delivered");
  const todayRev=delivered.reduce((a,o)=>a+o.total*0.85,0);
  return (
    <div className="overflow-y-auto pb-32">
      <div className={`px-5 pt-6 pb-10 ${store.isOpen?"bg-gradient-to-br from-orange-500 to-orange-600":"bg-gradient-to-br from-gray-700 to-gray-900"}`}>
        <div className="flex items-start justify-between">
          <div><p className="text-xs text-white/70 font-bold uppercase tracking-widest">Your Store</p><h2 className="text-xl font-black text-white mt-1">{store.name}</h2><p className="text-xs text-white/70 mt-0.5">{store.area}, {store.city}</p></div>
          {store.isOpen&&<div className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5"><span className="w-1.5 h-1.5 rounded-full bg-green-300 animate-pulse"/><span className="text-white text-xs font-bold">LIVE</span></div>}
        </div>
        <button onClick={onToggleOpen} className={`mt-4 flex items-center gap-3 w-full ${store.isOpen?"bg-white/15 hover:bg-white/25":"bg-white/10 hover:bg-white/20"} backdrop-blur rounded-xl px-4 py-3 transition-colors`}>
          <span className={`w-4 h-4 rounded-full border-2 ${store.isOpen?"bg-white border-white":"border-white/50"}`}/><span className="text-white font-bold text-sm">{store.isOpen?"Open · Accepting orders":"Closed · Tap to open"}</span>
        </button>
      </div>
      <div className="px-4 -mt-5 flex gap-2.5">
        {[{label:"Pending",value:String(pending.length),accent:pending.length>0},{label:"Active",value:String(active.length)},{label:"Today",value:inr(Math.round(todayRev))}].map(({label,value,accent})=>(
          <div key={label} className={`flex-1 bg-white rounded-2xl border shadow-sm p-3 ${accent?"border-orange-300":"border-gray-100"}`}><p className="text-xs text-gray-400 font-semibold">{label}</p><p className={`text-xl font-black mt-0.5 ${accent?"text-orange-500":"text-gray-900"}`}>{value}</p></div>
        ))}
      </div>
      <div className="px-4 mt-5">
        <div className="flex items-center justify-between mb-3"><h3 className="font-black text-gray-900">Live Orders</h3>{pending.length>0&&<span className="bg-orange-100 text-orange-700 text-xs font-bold px-2.5 py-1 rounded-lg">{pending.length} need attention</span>}</div>
        {[...pending,...active].length===0?<Card><Empty icon={Bell} title="All caught up" sub="New orders will appear here instantly"/></Card>:[...pending,...active].map(o=>{const oi=orderInfo(o.status);return(
          <Card key={o.id} className="mb-2" onClick={()=>onSelectOrder(o.id)}>
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${o.status==="placed"?"bg-orange-50":"bg-blue-50"}`}>{o.status==="placed"?<Clock size={18} className="text-orange-500"/>:<Package size={18} className="text-blue-500"/>}</div>
              <div className="flex-1 min-w-0"><p className="font-bold text-sm text-gray-900">{o.id} · {inr(o.total)}</p><p className="text-xs text-gray-400 truncate">{o.customerName} · {o.items.length} items · {timeAgo(o.placedAt)}</p></div>
              <Bdg label={oi.label} cls={oi.cls}/>
            </div>
          </Card>
        );})}
      </div>
    </div>
  );
}

function Products({storeId,products,onAdd,onEdit,onDelete,onStockUpdate}) {
  const [search,setSearch]=useState("");
  const [cat,setCat]=useState("All");
  const [modal,setModal]=useState(null);
  const cats=["All",...new Set(products.map(p=>p.category))];
  const filtered=products.filter(p=>(cat==="All"||p.category===cat)&&(!search||p.name.toLowerCase().includes(search.toLowerCase())));
  const inStk=products.filter(p=>p.stock>5).length;
  const lowStk=products.filter(p=>p.stock>0&&p.stock<=5).length;
  const outStk=products.filter(p=>p.stock===0).length;
  return (
    <div className="flex flex-col h-full min-h-screen">
      <div className="bg-gray-900 px-4 pt-5 pb-4">
        <div className="flex items-center justify-between mb-3"><div><p className="text-xs text-gray-400 uppercase tracking-widest">Inventory</p><p className="text-xl font-black text-white">{products.length} products</p></div><Btn v="primary" size="sm" icon={Plus} onClick={()=>setModal("add")}>Add</Btn></div>
        <div className="flex gap-2">
          {[{l:`${inStk} In stock`,c:"text-green-400"},{l:`${lowStk} Low`,c:"text-yellow-400"},{l:`${outStk} Out`,c:"text-red-400"}].map(({l,c})=>(
            <div key={l} className="flex-1 bg-gray-800 rounded-xl px-2 py-1.5 text-center"><p className={`text-sm font-black ${c}`}>{l}</p></div>
          ))}
        </div>
      </div>
      <div className="px-4 pt-3"><div className="flex items-center gap-2 bg-white border-2 border-gray-200 rounded-xl px-3 py-2"><Search size={14} className="text-gray-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products…" className="flex-1 bg-transparent text-sm outline-none placeholder-gray-400"/>{search&&<button onClick={()=>setSearch("")}><X size={14} className="text-gray-400"/></button>}</div></div>
      <div className="flex gap-2 px-4 py-2.5 overflow-x-auto">
        {cats.map(c=><button key={c} onClick={()=>setCat(c)} className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap border-2 transition-all ${c===cat?"bg-gray-900 text-white border-gray-900":"bg-white text-gray-600 border-gray-200"}`}>{c}</button>)}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-32 space-y-2">
        {filtered.length===0&&<Empty icon={Package} title="No products" sub={search?"Try different search":"Add your first product"} cta={<Btn v="primary" icon={Plus} onClick={()=>setModal("add")}>Add Product</Btn>}/>}
        {filtered.map(p=>{const si=stockInfo(p.stock);const off=p.mrp>p.price?Math.round(((p.mrp-p.price)/p.mrp)*100):0;return(
          <Card key={p.id}>
            <div className="flex gap-3">
              <div className="w-14 h-14 rounded-xl bg-orange-50 flex items-center justify-center shrink-0"><Package size={24} className="text-orange-300"/></div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm text-gray-900 leading-snug">{p.name}</p>
                  <div className="flex gap-1 shrink-0">
                    <button onClick={()=>setModal(p)} className="p-1.5 rounded-lg bg-gray-100 hover:bg-orange-100"><Edit3 size={12} className="text-gray-500"/></button>
                    <button onClick={()=>onDelete(p.id)} className="p-1.5 rounded-lg bg-gray-100 hover:bg-red-100"><Trash2 size={12} className="text-gray-500"/></button>
                  </div>
                </div>
                <p className="text-xs text-gray-400">{p.unit} · {p.category}</p>
                <div className="flex items-center gap-2 mt-1"><span className="text-sm font-black text-gray-900">{inr(p.price)}</span>{p.mrp>p.price&&<span className="text-xs text-gray-400 line-through">{inr(p.mrp)}</span>}{off>0&&<span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded font-bold">{off}% off</span>}</div>
                <div className={`inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-lg ${si.cls}`}><span className={`w-1.5 h-1.5 rounded-full ${si.dot}`}/><span className="text-xs font-semibold">{si.label}</span></div>
              </div>
            </div>
            <div className="flex items-center gap-3 mt-3 pt-3 border-t border-gray-50">
              <button onClick={()=>onStockUpdate(p.id,Math.max(0,p.stock-1))} className="w-8 h-8 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700 text-lg">−</button>
              <span className="font-black text-base text-gray-900 min-w-[2rem] text-center">{p.stock}</span>
              <button onClick={()=>onStockUpdate(p.id,p.stock+1)} className="w-8 h-8 rounded-lg bg-green-100 hover:bg-green-200 flex items-center justify-center font-bold text-green-700 text-lg">+</button>
              <span className="text-xs text-gray-400 ml-1">units in stock</span>
            </div>
          </Card>
        );})}
      </div>
      <button onClick={()=>setModal("add")} className="fixed bottom-24 right-4 flex items-center gap-2 bg-orange-500 text-white px-4 py-3 rounded-2xl shadow-lg shadow-orange-200 font-bold text-sm active:scale-95 transition-transform z-30"><Plus size={18}/>Add Product</button>
      {modal&&modal!=="add"&&<ProductModal product={modal} storeId={storeId} onSave={p=>{onEdit(p);setModal(null)}} onClose={()=>setModal(null)}/>}
      {modal==="add"&&<ProductModal storeId={storeId} onSave={p=>{onAdd(p);setModal(null)}} onClose={()=>setModal(null)}/>}
    </div>
  );
}

function Orders({orders,onUpdateOrder}) {
  const [tab,setTab]=useState("placed");
  const [selected,setSelected]=useState(null);
  const tabs=[{k:"placed",label:"New",count:orders.filter(o=>o.status==="placed").length},{k:"active",label:"Active",count:orders.filter(o=>["accepted","packed"].includes(o.status)).length},{k:"history",label:"History",count:null}];
  const filtered=orders.filter(o=>tab==="placed"?o.status==="placed":tab==="active"?["accepted","packed"].includes(o.status):["delivered","cancelled","rejected"].includes(o.status));
  const selectedOrder=selected?orders.find(o=>o.id===selected):null;
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <div className="flex bg-white border-b border-gray-100 px-4 pt-3 pb-0 gap-1">
        {tabs.map(t=>(
          <button key={t.k} onClick={()=>setTab(t.k)} className={`flex items-center gap-1.5 px-4 py-2 text-sm font-bold rounded-t-xl transition-all border-b-2 ${tab===t.k?"border-orange-500 text-orange-600 bg-orange-50":"border-transparent text-gray-400 hover:text-gray-600"}`}>
            {t.label}{t.count>0&&<span className="bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full">{t.count}</span>}
          </button>
        ))}
      </div>
      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-32 space-y-2">
        {filtered.length===0&&<Empty icon={ShoppingCart} title={`No ${tab==="placed"?"pending":tab==="active"?"active":"past"} orders`} sub={tab==="placed"?"New orders appear here instantly":""}/>}
        {filtered.map(o=>{const oi=orderInfo(o.status);return(
          <Card key={o.id} onClick={()=>setSelected(o.id)}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0"><div className="flex items-center gap-2"><p className="font-bold text-sm text-gray-900">{o.id}</p><Bdg label={oi.label} cls={oi.cls}/></div><p className="text-xs text-gray-500 mt-0.5">{o.customerName} · {o.items.length} items</p><p className="text-xs text-gray-400 mt-0.5">{timeAgo(o.placedAt)}</p></div>
              <div className="text-right"><p className="font-black text-base text-gray-900">{inr(o.total)}</p><ChevronRight size={14} className="text-gray-300 mt-1 ml-auto"/></div>
            </div>
            {o.status==="placed"&&<div className="flex gap-2 mt-3 pt-3 border-t border-gray-50"><Btn v="success" size="sm" full icon={Check} onClick={e=>{e.stopPropagation();onUpdateOrder(o.id,"accepted")}}>Accept</Btn><Btn v="danger" size="sm" full icon={X} onClick={e=>{e.stopPropagation();onUpdateOrder(o.id,"rejected")}}>Reject</Btn></div>}
            {o.status==="accepted"&&<div className="mt-3 pt-3 border-t border-gray-50"><Btn v="primary" size="sm" full icon={Package} onClick={e=>{e.stopPropagation();onUpdateOrder(o.id,"packed")}}>Mark as Packed</Btn></div>}
            {o.status==="packed"&&<div className="mt-3 pt-3 border-t border-gray-50"><Btn v="success" size="sm" full icon={ShoppingBag} onClick={e=>{e.stopPropagation();onUpdateOrder(o.id,"delivered")}}>Mark as Delivered</Btn></div>}
          </Card>
        );})}
      </div>
      {selectedOrder&&<OrderDetail order={selectedOrder} onUpdate={(id,st)=>{onUpdateOrder(id,st);setSelected(null)}} onClose={()=>setSelected(null)}/>}
    </div>
  );
}

function Profile({store,onLogout}) {
  return (
    <div className="overflow-y-auto pb-32">
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 px-5 pt-8 pb-10">
        <div className="w-16 h-16 rounded-2xl bg-orange-500 flex items-center justify-center mb-4"><Store size={32} className="text-white"/></div>
        <h2 className="text-xl font-black text-white">{store.name}</h2>
        <p className="text-sm text-gray-400 mt-0.5">{store.area}, {store.city}</p>
        <div className="flex items-center gap-2 mt-3"><Bdg label="✓ Verified" cls="bg-green-900 text-green-300"/><Bdg label={store.isOpen?"🟢 Open":"🔴 Closed"} cls="bg-gray-700 text-gray-300"/></div>
      </div>
      <div className="px-4 -mt-4 space-y-3">
        <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wide">Store Info</p><InfoRow label="Owner" value={store.ownerName} icon={Users}/><InfoRow label="Phone" value={store.phone} icon={Phone}/><InfoRow label="Email" value={store.email} icon={Mail}/><InfoRow label="Address" value={store.address} icon={MapPin}/><InfoRow label="Store Type" value={store.storeType} icon={Store}/><InfoRow label="Working Hours" value={store.hours} icon={Clock}/><InfoRow label="Categories" value={store.categories?.join(", ")} icon={Tag}/></Card>
        <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wide">Verification Documents</p><InfoRow label="FSSAI License" value={store.fssai} icon={FileText}/><InfoRow label="GSTIN" value={store.gst} icon={Shield}/><InfoRow label="Shop License" value={store.shopLicense} icon={Building2}/><InfoRow label="PAN" value={store.pan} icon={FileText}/></Card>
        <Card><p className="text-xs font-bold text-gray-400 uppercase mb-3 tracking-wide">Bank & Payments</p><InfoRow label="UPI ID" value={store.upi} icon={IndianRupee}/><InfoRow label="Bank" value={store.bankName} icon={Banknote}/><InfoRow label="Account" value={store.bankAccount} icon={Banknote}/><InfoRow label="IFSC" value={store.ifsc} icon={Building2}/></Card>
        <button onClick={onLogout} className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-bold text-sm py-3.5 rounded-2xl hover:bg-red-100 transition-colors active:scale-95"><LogOut size={16}/>Logout</button>
      </div>
    </div>
  );
}

function StorePanel({store,products,orders,onToggleOpen,onUpdateOrder,onAddProduct,onEditProduct,onDeleteProduct,onStockUpdate,onLogout}) {
  const [tab,setTab]=useState("dashboard");
  const [selectedOrder,setSO]=useState(null);
  const selectedOrderObj=selectedOrder?orders.find(o=>o.id===selectedOrder):null;
  const pendingCount=orders.filter(o=>o.status==="placed").length;
  const NAV=[{k:"dashboard",label:"Dashboard",icon:Home},{k:"products",label:"Products",icon:Package},{k:"orders",label:"Orders",icon:ShoppingCart},{k:"profile",label:"Profile",icon:Settings}];
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {tab==="dashboard"&&<Dashboard store={store} orders={orders} onToggleOpen={onToggleOpen} onSelectOrder={id=>setSO(id)}/>}
      {tab==="products"&&<Products storeId={store.id} products={products} onAdd={onAddProduct} onEdit={onEditProduct} onDelete={onDeleteProduct} onStockUpdate={onStockUpdate}/>}
      {tab==="orders"&&<Orders orders={orders} onUpdateOrder={onUpdateOrder}/>}
      {tab==="profile"&&<Profile store={store} onLogout={onLogout}/>}
      {selectedOrderObj&&<OrderDetail order={selectedOrderObj} onUpdate={(id,st)=>{onUpdateOrder(id,st);setSO(null)}} onClose={()=>setSO(null)}/>}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex z-20 shadow-xl">
        {NAV.map(({k,label,icon:Icon})=>(
          <button key={k} onClick={()=>setTab(k)} className={`flex-1 flex flex-col items-center py-3 gap-0.5 relative transition-colors ${tab===k?"text-orange-500":"text-gray-400 hover:text-gray-600"}`}>
            <Icon size={20}/><span className="text-xs font-semibold">{label}</span>
            {k==="orders"&&pendingCount>0&&<span className="absolute top-2 right-4 w-4 h-4 bg-orange-500 text-white text-xs rounded-full flex items-center justify-center font-black">{pendingCount}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function KiranaApp() {
  const [view,setView]=useState("landing");
  const [user,setUser]=useState(null);
  const [newStore,setNewStore]=useState(null);
  const [stores,setStores]=useState(INIT_STORES);
  const [products,setProducts]=useState(INIT_PRODUCTS);
  const [orders,setOrders]=useState(INIT_ORDERS);

  const loginStore=(storeId)=>{setUser({type:"store",storeId});setView("store");};
  const loginAdmin=()=>{setUser({type:"admin"});setView("admin");};
  const logout=()=>{setUser(null);setView("landing");};
  const submitReg=(storeData)=>{setStores(prev=>[...prev,storeData]);setNewStore(storeData);setView("regSubmitted");};
  const approveStore=(id)=>setStores(prev=>prev.map(s=>s.id===id?{...s,status:"approved",approvedAt:new Date().toISOString().slice(0,10)}:s));
  const rejectStore=(id,reason)=>setStores(prev=>prev.map(s=>s.id===id?{...s,status:"rejected",rejectionReason:reason}:s));

  const storeId=user?.storeId;
  const myStore=stores.find(s=>s.id===storeId);
  const myProducts=products[storeId]||[];
  const myOrders=orders[storeId]||[];

  const toggleOpen=()=>setStores(prev=>prev.map(s=>s.id===storeId?{...s,isOpen:!s.isOpen}:s));
  const updateOrder=(orderId,status)=>setOrders(prev=>({...prev,[storeId]:(prev[storeId]||[]).map(o=>o.id===orderId?{...o,status}:o)}));
  const addProduct=(p)=>setProducts(prev=>({...prev,[storeId]:[...(prev[storeId]||[]),p]}));
  const editProduct=(p)=>setProducts(prev=>({...prev,[storeId]:(prev[storeId]||[]).map(x=>x.id===p.id?p:x)}));
  const deleteProduct=(pid)=>setProducts(prev=>({...prev,[storeId]:(prev[storeId]||[]).filter(x=>x.id!==pid)}));
  const stockUpdate=(pid,qty)=>setProducts(prev=>({...prev,[storeId]:(prev[storeId]||[]).map(p=>p.id===pid?{...p,stock:qty,isAvailable:qty>0}:p)}));

  if(view==="landing")  return <Landing onRegister={()=>setView("register")} onLogin={()=>setView("login")}/>;
  if(view==="login")    return <Login stores={stores} onLoginStore={loginStore} onLoginAdmin={loginAdmin} onBack={()=>setView("landing")} onRegister={()=>setView("register")}/>;
  if(view==="register") return <Register onSubmit={submitReg} onBack={()=>setView("landing")}/>;
  if(view==="regSubmitted") return <RegSubmitted store={newStore} onLogin={()=>setView("login")}/>;
  if(view==="admin")    return <AdminPanel stores={stores} onApprove={approveStore} onReject={rejectStore} onLogout={logout}/>;
  if(view==="store"&&myStore) return <StorePanel store={myStore} products={myProducts} orders={myOrders} onToggleOpen={toggleOpen} onUpdateOrder={updateOrder} onAddProduct={addProduct} onEditProduct={editProduct} onDeleteProduct={deleteProduct} onStockUpdate={stockUpdate} onLogout={logout}/>;
  return <Landing onRegister={()=>setView("register")} onLogin={()=>setView("login")}/>;
}
