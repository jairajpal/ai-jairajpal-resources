# 49 · AI engineer: kya seekhein + pehla eval

Ek job study mein model training sirf 6.4% AI engineer roles mein maangi gayi. Zyada kaam AI ko product mein jodna hai.

## Checklist: software se AI engineering
- [ ] API banana aur use karna
- [ ] Database mein data rakhna
- [ ] App deploy karna (internet par live karna)
- [ ] LLM API call karna (LLM = ChatGPT jaisa AI)
- [ ] Prompt likhna, aur answer ka format fix karna
- [ ] RAG: AI ko apne documents se answer dilwana
- [ ] **Evals: AI ke answers check karke score dena**

## Pehla eval chalao
Normal function same input par same output deta hai. LLM ka answer badal sakta hai. Isliye kai sawaal poocho aur score nikalo.

Chahiye: Node.js 18 ya upar. Kuch install nahi karna.

```bash
node evals.mjs
```

Yeh ek demo model ke saath chalta hai, jo jaan-boojhkar ek galat answer deta hai, taaki tum FAIL bhi dekh sako.

Real local model ke saath, free mein ([Ollama](https://ollama.com) install karke):

```bash
ollama pull llama3.2
MODEL=llama3.2 node evals.mjs
```

Apne sawaal `cases.json` mein likho. Har sawaal `RUNS=5 node evals.mjs` se 5 baar bhi poocha ja sakta hai.

## Source
[AI Shipping Labs job study](https://aishippinglabs.com/blog/what-is-an-ai-engineer-based-on-job-descriptions): January 2026, duplicates hatane ke baad 889 roles, 5 cities (Berlin, Amsterdam, London, Los Angeles, New York). India ka data isme nahi hai.
