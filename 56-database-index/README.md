# 56 · Database index: slow search ko fast karo

Interview question: tumhari application mein 10 lakh users hain aur email se ek user search karna slow hai. Isko fast kaise karoge?

## Short answer
1. Email column par index nahi hai, toh database ko har row scan karni pad sakti hai (full scan).
2. Email column par index banao:
   ```sql
   CREATE INDEX idx_users_email ON users (email);
   ```
3. Index book ke index jaisa hai: poori book padhne ke bajaye seedha sahi page.
4. **Trade-off:** index storage leta hai, aur insert / update slow ho sakte hain. Isliye har column par index mat banao.

## Khud chalao
Chahiye: sirf Python 3. Kuch install nahi karna hai.

```bash
python3 demo.py
```

Demo ek temporary SQLite database mein 10 lakh made-up users banata hai aur end mein sab delete kar deta hai.

Ek MacBook par result (Python 3.12, SQLite 3.45, 2 January 2027):

| | Index ke bina | Index ke saath |
|---|---|---|
| Email search | 40 ms | 0.007 ms |
| Database size | 43 MB | 74 MB |
| 50,000 inserts | 48 ms | 96 ms |

Tumhare laptop ya database par numbers alag aayenge. Farak dekho, exact numbers nahi.

## Interviewer ke follow-up sawaal
1. **Kaise pata chalega ki index use ho raha hai?** Query ke aage `EXPLAIN` lagao. SQLite mein `SCAN` ka matlab full scan, `SEARCH ... USING INDEX` ka matlab index use hua.
2. **Gender column par index?** Aam taur par faayda kam hai, kyunki ek value par bahut saari rows milti hain.
3. **Email unique hai toh?** `UNIQUE` constraint lagao. PostgreSQL, MySQL aur SQLite uske liye index khud bana dete hain.
4. **`WHERE LOWER(email) = ...` mein index kaam karega?** Normal email index usually nahi. `LOWER(email)` par alag index banana padta hai.
5. **`LIKE '%gmail.com'`?** Normal index yahan kaam nahi aata, kyunki shuruaat pata nahi hai.

## Sources
- [PostgreSQL docs: Indexes, introduction](https://www.postgresql.org/docs/current/indexes-intro.html)
- [SQLite docs: Query planning](https://www.sqlite.org/queryplanner.html)
- [Use The Index, Luke: insert aur index](https://use-the-index-luke.com/sql/dml/insert)
