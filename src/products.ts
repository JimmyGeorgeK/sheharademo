// EDIT YOUR CATALOGUE HERE. Save, commit and push; Netlify redeploys.
// Add: copy a line, give it a NEW id.   Remove: delete the line, or set active:false.
// Sold out: stock:0.   Photos: put files in /public, list them in images.
// price / was (old price): in euros, e.g. 9.90
export const categories = ["Nosepins","Bracelets","Earrings","Bangles","Necklaces"] as const;
export type Product = { id:string; name:string; category:typeof categories[number]; price:number; was?:number;
  images:string[]; description:string; material:string; stock:number; active:boolean; isNew?:boolean; bestSeller?:boolean };

// Delivery charge to Germany in euros (0 = free). Ordering stays OFF while this is null.
export const shipping = (subtotal:number) => subtotal > 39 ? 0 : 5;
// Check with your tax adviser. Small businesses (Kleinunternehmer) must not say "incl. VAT".
export const priceNote = "incl. VAT, plus shipping";
export const contact = { whatsapp:"YOUR_NUMBER_WITH_COUNTRY_CODE", instagram:"https://instagram.com/YOUR_HANDLE", email:"YOUR_EMAIL" };

const sample = (id:string, category:Product["category"], name:string, stock:number, extra:Partial<Product> = {}):Product => ({
  id, category, name, stock, price:9, images:["/sample.svg","/sample.svg"],
  description:"SAMPLE PRODUCT. Replace with your own description.", material:"Add verified material details.", active:true, ...extra });

// SAMPLE PRODUCTS: replace these with real ones.
export const products: Product[] = [
  sample("np-1","Nosepins","Sample Petal Nosepin",12,{isNew:true}),
  sample("br-1","Bracelets","Red Rose Bracelet",12,{
  isNew:true,
  price:7.90,
  images:["/RedRoseBracelet.jpeg","/RedRoseBracelet.jpeg"],
  description:"Write your description here.",
  material:"Write the real material here."}),
  sample("er-1","Earrings","Sample Drop Earrings",8,{isNew:true,bestSeller:true}),
  sample("bg-1","Bangles","Sample Slim Bangle",0),
  sample("nk-1","Necklaces","Sample Pendant Necklace",5,{bestSeller:true}),
];
export const money = (n:number) => new Intl.NumberFormat("de-DE",{style:"currency",currency:"EUR"}).format(n);
