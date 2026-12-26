// Compare the monthly cost of long and short AI answers.
// node cost.mjs --in 200 --out 500 --short 20 --requests 10000 --inPrice 4 --outPrice 20
import {parseArgs} from 'node:util';

const defaults = {in: '200', out: '500', short: '20', requests: '10000', inPrice: '4', outPrice: '20'};
const {values} = parseArgs({options: Object.fromEntries(Object.entries(defaults).map(([k, d]) => [k, {type: 'string', default: d}]))});
const n = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, Number(v)]));
for (const [k, v] of Object.entries(n)) {
	if (!Number.isFinite(v) || v < 0) {
		console.error(`--${k} ek number hona chahiye (0 ya zyada)`);
		process.exit(1);
	}
}

const cost = (outputTokens) => (n.requests * (n.in * n.inPrice + outputTokens * n.outPrice)) / 1_000_000;
const long = cost(n.out), short = cost(n.short);

console.log(`Lamba answer  (${n.out} tokens): $${long.toFixed(2)} / month`);
console.log(`Chhota answer (${n.short} tokens): $${short.toFixed(2)} / month`);
if (long > 0) console.log(`Farak: $${(long - short).toFixed(2)} (${Math.round(((long - short) / long) * 100)}%)`);
