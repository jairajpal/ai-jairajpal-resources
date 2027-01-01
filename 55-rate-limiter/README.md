# 55 · API rate limiter: token bucket + Redis

Interview question: ek user tumhari API par 10,000 requests per second bhejne lage, toh server ko kaise protect karoge?

## Short answer
1. Har user ki ek limit rakho, jaise 100 requests per minute.
2. **Token bucket:** har request ek token use karti hai. Time ke saath naye tokens aate hain.
3. Tokens khatam, toh API **429 Too Many Requests** bhejti hai, `Retry-After` header ke saath.
4. Multiple servers hain, toh count **Redis** mein rakho, taaki limit sabhi servers ke liye ek hi ho.

## Khud chalao
Chahiye: Node.js 18 ya upar, aur Redis (local ya test).

```bash
npm install
npm run demo
```

Dusra Redis ho toh: `REDIS_URL="redis://..." npm run demo`. Demo 2 servers chalata hai aur ek user se 300 requests bhejta hai. Lagbhag 100 ko `200` milta hai, baaki ko `429`. End mein demo apni key hata deta hai.

Code: [rate-limiter.mjs](rate-limiter.mjs)

## Interviewer ke follow-up sawaal
1. **Lua script kyun?** Token padhna aur kam karna ek hi step mein hota hai, isliye do servers ek hi token use nahi kar sakte.
2. **Bucket full ho toh?** User 100 requests ek saath bhej sakta hai. Uske baad speed wahi rahegi jis speed se tokens aate hain. Isliye pehle ek minute mein total 100 se zyada ho sakta hai. Bilkul strict limit chahiye toh sliding window dekho.
3. **Login API par limit kispe?** IP aur account, dono par. Sirf IP se ek office ke sab log block ho sakte hain, sirf account se koi doosra tumhara account block karwa sakta hai.
4. **Redis band ho gaya toh?** Pehle se decide karo: requests allow karni hain ya rokni hain.
5. **Kya yeh DDoS rok dega?** Akele nahi. Bahut saare IP se attack aaye toh CDN ya firewall bhi chahiye.

## Sources
- [MDN: 429 Too Many Requests](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429)
- [Redis: scripting with Lua](https://redis.io/docs/latest/develop/programmability/eval-intro/)
- [OWASP: Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
