# Incident checklist (production down)

## Pehle 5 minute
- [ ] Panic nahi. Code change abhi nahi.
- [ ] Ek incident channel banao aur ek insaan ko lead banao.
- [ ] Impact likho: kaunsa feature, kitne users, kab se?
- [ ] Dashboard, logs aur alerts dekho. Kaunsa error sabse zyada hai?
- [ ] Team ko update do, aur next update ka time batao.

## Service restore karo
- [ ] Pichhle kuch ghanton mein kya badla? Deployment, config, database, third party?
- [ ] Deployment wajah hai: previous stable version par rollback.
- [ ] Rollback se pehle dekho: kya database migration bhi hua tha? Purana code naye schema ke saath chalega?
- [ ] Third party down hai: retry kam karo, user ko clear message dikhao.
- [ ] Error rate normal hua? Kuch der dekho, phir "resolved" bolo.

## Payment ke liye extra
- [ ] "Failed" payments ko gateway ke record se match karo.
- [ ] Paisa kata, order nahi bana: order confirm karo ya refund karo.
- [ ] Retry hamesha same idempotency key ke saath.
- [ ] Customer support ko clear message do.

## Baad mein
- [ ] [Post-incident report](post-incident-report.md) likho, 1-2 din ke andar.
