# 57 · Payment service down: senior engineer kya karega?

Interview question: e-commerce app ki payment service achanak down ho gayi aur hazaaron users payment nahi kar pa rahe. Tum kya karoge?

## Short answer
1. **Panic nahi, direct code change nahi.**
2. Monitoring dashboard, logs aur alerts se **impact** samjho.
3. **Pehle service restore karo.** Recent deployment wajah hai toh stable version par rollback.
4. **Payment verify karo:** sach mein fail hua, ya paisa kat gaya aur sirf response fail hua?
5. Service stable hone ke baad **root cause** nikalo, aur test ya alert lagao taaki dubara na ho.

## Is folder mein
- [incident-checklist.md](incident-checklist.md): incident ke time copy karo
- [post-incident-report.md](post-incident-report.md): baad mein bharne ka template
- [demo.py](demo.py): paisa kata par response nahi aaya, toh double charge kaise roke

```bash
python3 demo.py
```

```
Seedha retry           customer se paisa 2 baar kata  (Rs 998)  GALAT
Same idempotency key   customer se paisa 1 baar kata  (Rs 499)  SAHI
Pehle status check     customer se paisa 1 baar kata  (Rs 499)  SAHI
```

Gateway made-up hai, koi real payment nahi hota. **Idempotency key** matlab ek order ke liye ek fixed id: same id dobara aaye toh gateway purana result deta hai, naya charge nahi karta.

## Interviewer ke follow-up sawaal
1. **Rollback ya fix forward?** Aam taur par rollback fast aur safe hai. Database migration ho chuka hai toh pehle check karo.
2. **Logs pehle ya rollback pehle?** Deployment ke turant baad error badha hai toh jaldi rollback karo, detail mein root cause baad mein dekho.
3. **Same issue dubara na ho, kaise?** Test, alert, aur thode users par pehle deploy (canary).

## Sources
- [Google SRE Book: Managing Incidents](https://sre.google/sre-book/managing-incidents/)
- [Google SRE Book: Postmortem Culture](https://sre.google/sre-book/postmortem-culture/)
- [Stripe docs: Idempotent requests](https://docs.stripe.com/api/idempotent_requests)
