# 51 · 1 item, 2 customers: race condition ka fix

Stock mein 1 item hai. Do customers ek saath order karte hain. Galat code dono ko order de deta hai.

## Problem
```js
const p = await products.findOne({_id: id});      // dono ko stock 1 dikha
if (p.stock > 0) {
  await products.updateOne({_id: id}, {$inc: {stock: -1}});  // dono ne kam kiya
}
```

## Fix: check aur update ek hi step mein
```js
const r = await products.updateOne(
  {_id: id, stock: {$gt: 0}},   // stock 0 se zyada hai, tabhi
  {$inc: {stock: -1}}
);
if (r.modifiedCount === 1) {
  // order confirm
} else {
  // sold out
}
```

## Khud chalao
Chahiye: Node.js 18 ya upar, aur MongoDB (local ya test database).

```bash
npm install
npm run demo
```

Dusra database ho toh: `MONGO_URL="mongodb://..." npm run demo`. Demo sirf apna `race_condition_demo` database use karta hai aur end mein use hata deta hai. Production database par mat chalao.

## AI code review ke 3 sawaal
1. Do request ek saath aayi toh kya hoga?
2. Payment fail hua toh stock wapas badhega?
3. Same request do baar aayi toh kya do orders banenge?

Source: [MongoDB, atomicity and concurrent updates](https://www.mongodb.com/docs/manual/core/write-operations-atomicity/)
