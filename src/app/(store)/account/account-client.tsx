"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icons } from "@/components/icons";

type Order = {
  id: string; createdAt: string; status: string; payStatus: string; payMethod: string;
  total: number; etaDays: string;
  items: { name: string; variant: string; qty: number; lineTotal: number; image: string | null }[];
};

const STEPS = ["pending", "confirmed", "processing", "shipped", "delivered"] as const;

export default function AccountClient({
  customer, orders, initialTab,
}: {
  customer: { name: string; email: string; phone: string; totalSpent: number };
  orders: Order[];
  initialTab: string;
}) {
  const router = useRouter();
  const [tab, setTab] = useState(initialTab);
  const [trackId, setTrackId] = useState("");
  const [trackResult, setTrackResult] = useState<Order | "none" | null>(null);
  const [msg, setMsg] = useState("");

  const logout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    window.location.href = "/";
  };

  const nav = [
    ["orders", "Orders", <Icons.box key="b" />],
    ["track", "Track Order", <Icons.truck key="t" />],
    ["profile", "Profile", <Icons.user key="p" />],
    ["security", "Security", <Icons.shield key="s" />],
  ] as const;

  return (
    <div className="grid lg:grid-cols-[240px_1fr] gap-12 items-start">
      <nav className="lg:border-l-0 flex lg:flex-col overflow-x-auto gap-0.5 border-b border-mocha/10" aria-label="Account">
        {nav.map(([key, label, icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`flex items-center gap-3 px-4 py-3.5 text-[0.78rem] tracking-[0.14em] uppercase whitespace-nowrap transition-colors ${tab === key ? "text-mocha border-b-2 lg:border-b-0 lg:border-l-2 border-gold bg-blush" : "text-mocha/70 hover:text-mocha"}`}
          >
            {icon} {label}
          </button>
        ))}
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3.5 text-[0.78rem] tracking-[0.14em] uppercase text-mocha/70 hover:text-mocha whitespace-nowrap">
          <Icons.logout /> Sign Out
        </button>
      </nav>

      <div>
        {tab === "orders" && (orders.length ? orders.map((o) => <OrderCard key={o.id} order={o} />) : (
          <div className="text-center py-16">
            <div className="font-serif text-3xl mb-2">No orders yet</div>
            <Link href="/shop" className="btn mt-5">Start Shopping</Link>
          </div>
        ))}

        {tab === "track" && (
          <>
            <div className="card p-7 mb-8">
              <h2 className="font-serif text-xl mb-4">Track by Order Number</h2>
              <form
                className="flex flex-wrap gap-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  const found = orders.find((o) => o.id.toUpperCase() === trackId.trim().toUpperCase());
                  setTrackResult(found ?? "none");
                }}
              >
                <input className="input flex-1 min-w-[200px]" placeholder="RH-20261227-1234" value={trackId} onChange={(e) => setTrackId(e.target.value)} aria-label="Order number" />
                <button className="btn btn-solid btn-sm">Track</button>
              </form>
              {trackResult === "none" && (
                <div className="alert alert-warn mt-4 mb-0">
                  <span className="mt-0.5"><Icons.sparkle /></span>
                  <span>No order found with that number in your account.</span>
                </div>
              )}
              {trackResult && trackResult !== "none" && <div className="mt-4"><OrderCard order={trackResult} /></div>}
            </div>
            {orders.length > 0 && (
              <>
                <h3 className="font-serif text-xl mb-4">Your Recent Orders</h3>
                {orders.slice(0, 3).map((o) => <OrderCard key={o.id} order={o} />)}
              </>
            )}
          </>
        )}

        {tab === "profile" && (
          <>
            <h2 className="font-serif text-2xl mb-5">Profile</h2>
            <div className="card p-7 max-w-[560px]">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const res = await fetch("/api/auth", {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "profile", name: fd.get("name"), phone: fd.get("phone") }),
                  }).then((r) => r.json()).catch(() => null);
                  setMsg(res?.ok ? "Profile saved." : "Could not save profile.");
                  if (res?.ok) router.refresh();
                }}
              >
                <div className="grid md:grid-cols-2 gap-x-5">
                  <div className="field"><label htmlFor="pf-name">Full Name</label><input id="pf-name" name="name" className="input" defaultValue={customer.name} required /></div>
                  <div className="field"><label htmlFor="pf-phone">Phone</label><input id="pf-phone" name="phone" className="input" defaultValue={customer.phone} /></div>
                  <div className="field md:col-span-2">
                    <label htmlFor="pf-email">Email</label>
                    <input id="pf-email" className="input opacity-60" defaultValue={customer.email} disabled />
                    <span className="text-[0.74rem] text-mocha/55">Email cannot be changed — contact the atelier to transfer an account.</span>
                  </div>
                </div>
                <button className="btn btn-solid btn-sm">Save Changes</button>
                {msg && <p className="text-[0.82rem] text-gold-3 mt-3">{msg}</p>}
              </form>
            </div>
            <div className="grid grid-cols-3 gap-4 max-w-[560px] mt-6">
              <div className="card p-5 text-center"><b className="font-serif text-2xl">{orders.length}</b><br /><span className="text-[0.8rem] text-mocha/55">Orders</span></div>
              <div className="card p-5 text-center"><b className="font-serif text-2xl">Rs {customer.totalSpent.toLocaleString("en-PK")}</b><br /><span className="text-[0.8rem] text-mocha/55">Lifetime</span></div>
              <div className="card p-5 text-center"><b className="font-serif text-2xl">{orders.filter((o) => o.status === "delivered").length}</b><br /><span className="text-[0.8rem] text-mocha/55">Delivered</span></div>
            </div>
          </>
        )}

        {tab === "security" && (
          <>
            <h2 className="font-serif text-2xl mb-5">Security</h2>
            <div className="card p-7 max-w-[560px]">
              <h3 className="font-serif text-lg mb-4">Change Password</h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const res = await fetch("/api/auth", {
                    method: "POST", headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: "password", current: fd.get("current"), next: fd.get("next") }),
                  }).then((r) => r.json()).catch(() => null);
                  setMsg(res?.ok ? "Password updated." : res?.error ?? "Could not update password.");
                  if (res?.ok) (e.target as HTMLFormElement).reset();
                }}
              >
                <div className="field"><label htmlFor="sec-cur">Current Password</label><input id="sec-cur" name="current" type="password" required autoComplete="current-password" className="input" /></div>
                <div className="field"><label htmlFor="sec-new">New Password</label><input id="sec-new" name="next" type="password" required minLength={8} autoComplete="new-password" className="input" /></div>
                <button className="btn btn-solid btn-sm">Update Password</button>
                {msg && <p className={`text-[0.82rem] mt-3 ${msg.includes("updated") || msg.includes("saved") ? "text-gold-3" : "text-taupe"}`}>{msg}</p>}
              </form>
              <p className="text-[0.78rem] text-mocha/55 mt-5 flex gap-2">
                <Icons.shield size={15} /> Passwords are hashed with bcrypt. Sign-in is rate-limited after 5 failed attempts.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const idx = STEPS.indexOf(order.status as typeof STEPS[number]);
  return (
    <div className="card mb-4">
      <div className="flex flex-wrap justify-between gap-4 p-5 border-b border-mocha/10">
        <div>
          <b className="font-mono text-sm">{order.id}</b><br />
          <span className="text-[0.8rem] text-mocha/55">{new Date(order.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`pill pill-${order.status}`}>{order.status}</span>
          <span className={`pill pill-${order.payStatus === "unpaid" ? "unpaid" : order.payStatus}`}>{order.payStatus}</span>
          <b>Rs {order.total.toLocaleString("en-PK")}</b>
        </div>
      </div>
      <div className="p-5">
        {order.items.map((it, i) => (
          <div key={i} className="flex gap-4 py-2">
            <div className="w-[48px] h-[58px] bg-blush overflow-hidden shrink-0">
              {it.image && <Image src={it.image} alt={it.name} width={48} height={58} className="w-full h-full object-cover" />}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-serif text-base leading-tight">{it.name}</div>
              <div className="text-[0.7rem] text-mocha/55">{it.variant} · Qty {it.qty}</div>
            </div>
            <span className="text-[0.82rem]">Rs {it.lineTotal.toLocaleString("en-PK")}</span>
          </div>
        ))}
        {idx >= 0 ? (
          <div className="flex mt-5">
            {STEPS.map((s, i) => (
              <div key={s} className={`flex-1 text-center relative ${i > 0 ? "before:absolute before:top-1.5 before:-left-1/2 before:w-full before:h-px " : ""}${i <= idx ? "before:bg-gold-2" : "before:bg-mocha/10"}`}>
                <div className={`w-3.5 h-3.5 mx-auto mb-2 rounded-full relative z-10 ${i <= idx ? "bg-gold-3 border-gold-3" : "bg-white border border-mocha/30"}`} />
                <span className={`text-[0.58rem] tracking-[0.14em] uppercase ${i <= idx ? "text-mocha" : "text-mocha/55"}`}>{s}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-mocha/60 mt-3">This order is {order.status}.</p>
        )}
      </div>
    </div>
  );
}
