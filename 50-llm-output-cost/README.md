# 50 · AI ka lamba answer = zyada cost

- **Token** = word ya uska chhota tukda. AI answer ek-ek token karke banata hai.
- **Input** = jo tum likhte ho. **Output** = jo AI likhta hai.
- Kai popular models mein output, input se 5 guna mehnga hai. Price page zaroor check karo: [Claude](https://platform.claude.com/docs/en/about-claude/pricing), [Gemini](https://ai.google.dev/gemini-api/docs/pricing).

## Copy-paste prompts (chhota answer paane ke liye)
```text
Sirf YES ya NO likho. Koi explanation nahi.
```
```text
3 bullet points mein answer do. Har point 10 words se kam.
```
```text
Sirf final answer do. Intro aur conclusion mat likho.
```
```text
Sirf yeh JSON do, aur kuch nahi: {"category": "", "urgent": true}
```

## Do settings saath mein
1. Prompt mein format batao.
2. API mein max tokens ki limit lagao. Naam har API mein alag ho sakta hai, jaise `max_tokens` ya `max_output_tokens`.

Dhyan do: sirf limit lagaoge toh answer beech mein kat sakta hai. Isliye format bhi batao.

## Cost calculator
Chahiye: Node.js 18 ya upar. Kuch install nahi karna.

```bash
node cost.mjs --in 200 --out 500 --short 20 --requests 10000 --inPrice 4 --outPrice 20
```

- `--in`: har request ke input tokens
- `--out`: lamba answer, `--short`: chhota answer (tokens)
- `--requests`: mahine ki requests
- `--inPrice`, `--outPrice`: 10 lakh (1 million) tokens ka price. Yahan 4 aur 20 sirf example hain, apne model ka price daalo.
