"""Paisa kata, lekin response fail hua: retry karein ya pehle check karein?
A made-up payment gateway in memory. No real money, no network. Only Python: python3 demo.py"""
import uuid


class Gateway:
    """Takes the money, then loses the response on the first call."""

    def __init__(self):
        self.charges = []   # every time money was really taken
        self.by_key = {}    # idempotency key -> charge
        self.calls = 0

    def charge(self, order, amount, key=None):
        self.calls += 1
        if key in self.by_key:             # same key again: old result, no new charge
            return self.by_key[key]
        charge = {"order": order, "amount": amount, "status": "success"}
        self.charges.append(charge)
        if key:
            self.by_key[key] = charge
        if self.calls == 1:
            raise TimeoutError("response nahi mila")
        return charge

    def status(self, order):
        return next((c["status"] for c in self.charges if c["order"] == order), "not_found")


def blind_retry(gw):
    try:
        gw.charge("order-1", 499)
    except TimeoutError:
        gw.charge("order-1", 499)          # galat: pehla payment ho chuka tha


def same_key_retry(gw):
    key = str(uuid.uuid4())                # ek order ke liye ek hi key, retry mein bhi
    try:
        gw.charge("order-1", 499, key)
    except TimeoutError:
        gw.charge("order-1", 499, key)


def check_first(gw):
    try:
        gw.charge("order-1", 499)
    except TimeoutError:
        if gw.status("order-1") == "not_found":   # real gateway mein "pending" bhi handle karo
            gw.charge("order-1", 499)


for name, fix, expected in (("Seedha retry", blind_retry, 2), ("Same idempotency key", same_key_retry, 1), ("Pehle status check", check_first, 1)):
    gw = Gateway()
    fix(gw)
    times = len(gw.charges)
    assert times == expected
    print(f"{name:22} customer se paisa {times} baar kata  (Rs {499 * times})  {'GALAT' if times > 1 else 'SAHI'}")
