// Two customers buy the last item at the same time: first with the bug, then with the fix.
import {MongoClient} from 'mongodb';

const DB = 'race_condition_demo';
const client = new MongoClient(process.env.MONGO_URL ?? 'mongodb://127.0.0.1:27017', {serverSelectionTimeoutMS: 5000});
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function buyWithBug(products, id) {
	const p = await products.findOne({_id: id});
	if (p.stock <= 0) return 'SOLD OUT';
	await wait(50); // real apps do other work here, e.g. payment
	await products.updateOne({_id: id}, {$inc: {stock: -1}});
	return 'CONFIRM';
}

async function buyFixed(products, id) {
	const r = await products.updateOne({_id: id, stock: {$gt: 0}}, {$inc: {stock: -1}});
	return r.modifiedCount === 1 ? 'CONFIRM' : 'SOLD OUT';
}

try {
	await client.connect();
	const db = client.db(DB);
	if ((await db.listCollections().toArray()).length) throw new Error(`Database "${DB}" already has data. Demo stopped, nothing was changed.`);
	const products = db.collection('products');
	for (const [name, buy] of [['BUG', buyWithBug], ['FIX', buyFixed]]) {
		await products.replaceOne({_id: 'last-item'}, {stock: 1}, {upsert: true});
		const orders = await Promise.all([buy(products, 'last-item'), buy(products, 'last-item')]);
		const {stock} = await products.findOne({_id: 'last-item'});
		console.log(`${name}: A = ${orders[0]}, B = ${orders[1]}, stock = ${stock}`);
	}
	await db.dropDatabase();
} catch (e) {
	console.error(e.message);
	process.exitCode = 1;
} finally {
	await client.close();
}
