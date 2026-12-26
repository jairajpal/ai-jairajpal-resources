// Simple eval: ask the model each question, check the answer, print a score.
// node evals.mjs                       -> demo model, works offline
// MODEL=llama3.2 node evals.mjs        -> real local model through Ollama
import {readFileSync} from 'node:fs';

const cases = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));
const model = process.env.MODEL;
const runs = Math.max(1, Number(process.env.RUNS) || 1);

// The last demo answer is wrong on purpose, so you can see a FAIL.
const demoAnswers = ['New Delhi', '42', '7', '15'];

async function ask(question, index) {
	if (!model) return demoAnswers[index] ?? 'Pata nahi';
	const res = await fetch('http://localhost:11434/api/chat', {
		method: 'POST',
		headers: {'Content-Type': 'application/json'},
		body: JSON.stringify({model, stream: false, messages: [{role: 'user', content: question}]}),
	});
	if (!res.ok) throw new Error(`Ollama error ${res.status}: ${await res.text()}`);
	return (await res.json()).message.content;
}

// Whole words only, so "15" does not count as "5".
const has = (answer, word) => new RegExp(`(^|[^a-z0-9])${word.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(answer.toLowerCase());
const check = (answer, c) => c.mustInclude.every((w) => has(answer, w)) && !(c.mustNotInclude ?? []).some((w) => has(answer, w));

let passed = 0, total = 0;
for (const [i, c] of cases.entries()) {
	for (let r = 0; r < runs; r++) {
		const answer = (await ask(c.ask, i)).trim();
		const ok = check(answer, c);
		total++;
		if (ok) passed++;
		console.log(`${ok ? 'PASS' : 'FAIL'} | ${c.ask} -> ${answer.slice(0, 80)}`);
	}
}
console.log(`\nScore: ${passed}/${total} sahi (${Math.round((passed / total) * 100)}%)`);
