# 52 · Resume PDF mein chhupa text pakdo

Kuch resumes mein ek line hoti hai jo HR ko nahi dikhti, par AI use padh leta hai. Yeh tool aisa text flag karta hai.

**Rule:** text lagbhag white hai, ya font size 2 se kam hai, toh FLAG.

## Chalao
Chahiye: Python 3.10 ya upar.

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

python make_samples.py              # 3 test PDFs banata hai
python detector.py samples/*.pdf
```

Apna resume: `python detector.py my-resume.pdf`. File tumhare computer par hi rehti hai, kahin upload nahi hoti.

Exit code: 0 = kuch nahi mila, 1 = flag mila, 2 = file nahi khuli.

## Result kaise samjhein
- **FLAG ka matlab reject nahi hai.** Human review karo.
- Dark header par white text valid ho sakta hai. `samples/dark-header.pdf` mein yahi dikhaya hai: tool flag karta hai, par resume bilkul theek hai.
- Yeh check resume ko AI ke paas bhejne se **pehle** chalao.

## Yeh kya nahi pakadta
Image ke andar ka text, page ke bahar ka text, invisible text mode, shape ke peeche chhupa text, ya white ke alawa background jaisa color. Yeh ek basic check hai, poori security nahi.

Video mein `detector.js` sirf logic samjhane ke liye tha. Wahi rule yahan Python mein hai.

Source: [OWASP, Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)
