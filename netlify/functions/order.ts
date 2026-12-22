import nodemailer from "nodemailer";
import { getStore } from "@netlify/blobs";
import { products, shipping, money } from "../../src/products";

export const config = { path:"/api/order", rateLimit:{ windowSize:60, windowLimit:5, aggregateBy:["ip"] } };
const reply = (status:number, body:object) => Response.json(body,{status});

export default async (req:Request) => {
  if (req.method !== "POST") return reply(405,{error:"Method not allowed"});
  const { GMAIL_USER:user, GMAIL_APP_PASSWORD:pass } = process.env;
  const owner = process.env.OWNER_EMAIL || user;
  if (!user || !pass) return reply(500,{error:"Ordering is not set up yet. Please contact us."});
  let b:any; try { b = await req.json(); } catch { return reply(400,{error:"Invalid order."}); }
  const f = b?.customer ?? {}, s = (k:string) => String(f[k] ?? "").trim().slice(0,300);
  if (b?.website) return reply(400,{error:"Order rejected."});
  if (!/^[\w-]{20,50}$/.test(b?.token) || !["name","email","phone","street","city","postal"].every(s)
      || !/^\S+@[^\s@,]+\.[^\s@,]+$/.test(s("email")) || !/^\+[\d\s-]{8,18}$/.test(s("phone"))
      || !/^\d{5}$/.test(s("postal")))
    return reply(400,{error:"Check your details, including phone code and postal code."});
  if (shipping===null) return reply(503,{error:"Ordering is not open yet."});
  const items = Array.isArray(b.items) ? b.items.slice(0,50) : [];
  if (!items.length || new Set(items.map((i:any)=>i?.id)).size !== items.length) return reply(400,{error:"Your cart is invalid."});
  const lines:string[] = []; let subtotal = 0;
  for (const i of items) {
    const p = products.find(p => p.id===i?.id && p.active);
    if (!p || !Number.isInteger(i.qty) || i.qty<1 || i.qty>p.stock) return reply(409,{error:`${p?.name ?? "An item"} is not available in that quantity.`});
    subtotal += p.price*i.qty;
    lines.push(`${p.name} (${p.id}) x ${i.qty} @ ${money(p.price)} = ${money(p.price*i.qty)}`);
  }
  const store = getStore({name:"orders",consistency:"strong"});
  const fresh = { ref:`SH-${crypto.randomUUID().slice(0,8).toUpperCase()}`, date:new Date().toISOString(), sent:false, ownerSent:false,
    summary:[...lines, `Subtotal: ${money(subtotal)}`, `Shipping: ${money(shipping)}`,
      `Total: ${money(subtotal+shipping)}`].join("\n"),
    name:s("name"), email:s("email"), phone:s("phone"),
    address:[s("name"),s("street"),s("flat"),`${s("postal")} ${s("city")}`,s("region"),"Germany"].filter(Boolean).join("\n"),
    notes:s("notes") };
  try {
    await store.setJSON(b.token, fresh, {onlyIfNew:true});
    const o = await store.get(b.token,{type:"json"}) as typeof fresh;
    if (o.sent) return reply(200,{ref:o.ref});
    const mail = nodemailer.createTransport({service:"gmail",auth:{user,pass}});
    const send = (to:string, subject:string, text:string, replyTo:string) =>
      mail.sendMail({from:{name:"Shehara",address:user},to,subject,text,replyTo});
    if (!o.ownerSent) await send(owner!, `New Shehara Order – ${o.ref}`, `Order ${o.ref}\nDate: ${o.date}\n${o.name}\n${o.email}\n${o.phone}\n\n${o.address}\nNotes: ${o.notes}\n\n${o.summary}\n\nPayment: PENDING`, o.email);
    await store.setJSON(b.token,{...o,ownerSent:true});
    await send(o.email, "Your Shehara order has been received!", `Dear ${o.name},\n\nWe have received your order ${o.ref}. Payment is pending: Shehara will send payment instructions and final confirmation separately.\n\n${o.summary}\n\nDelivery address:\n${o.address}`, owner!);
    await store.setJSON(b.token,{...o,ownerSent:true,sent:true});
    return reply(200,{ref:o.ref});
  } catch (e) {
    console.error(e);
    return reply(502,{error:"We couldn't send your order emails. Press Place Order to retry, or contact us."});
  }
};
