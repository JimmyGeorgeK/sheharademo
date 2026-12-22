# Shehara: setup guide
## 1. Put the code on GitHub
1. Unzip the download.
2. Create an account at github.com, then New repository, name it shehara, Private.
3. Click "uploading an existing file", drag in everything INSIDE the shehara folder, Commit.
## 2. Email (Gmail, no domain needed)
1. In your Google Account, turn on 2-Step Verification (Security).
2. Search the account settings for "App passwords", create one named Shehara and copy the 16 characters (remove spaces).
Never put this password in the code or share it.
## 3. Netlify
1. Sign up at netlify.com with GitHub. Add new project > Import from GitHub > shehara. Settings are read from netlify.toml.
2. Project configuration > Environment variables, add:
   GMAIL_USER (your Gmail address), GMAIL_APP_PASSWORD (the 16 characters), OWNER_EMAIL (optional, if orders should go elsewhere)
3. Deploys > Trigger deploy. Then place a test order and check both inboxes.
4. Your free address looks like https://your-name.netlify.app (change the name under Domain management).
## 4. Everyday changes
Open src/products.ts on GitHub, click the pencil, edit, Commit. Netlify redeploys automatically.
That file holds products, prices, stock, bestseller flags, shipping and contact links. Upload photos to /public.
Banner text is in src/App.tsx (Home). Colours are in src/index.css.
## Stock and orders
Stock does NOT reduce automatically: lower it yourself after each order. Two customers can order the last piece.
Orders are also saved in Netlify Blobs (store "orders"). Automatic stock and an admin page can be added later with Supabase.
## Germany
Set `shipping` in src/products.ts before ordering works. Get Impressum, privacy, withdrawal (including the online withdrawal button) and terms sorted before launch.
