import React from "react";
import { usePos } from "../context/PosContext";
import { formatTL, getElapsedMinutes } from "../utils/formatters";
import { hasOptions, optionSummary, withoutSummary, removableIngredients, needsContentSheet } from "../utils/productOptions";
import { PPMotion as M } from "../design/motion";
import { Ic } from "./Ic";
import { useSheet } from "./Sheet";
import { ContentSheet } from "./ContentSheet";
import { tableSubtotal, tableRemaining, tableCount, fmtMin, useNow } from "./hooks";
import { PaySheet, PersonPaySheet } from "./PaySheet";
import { unsentCount } from "../print/model";
import { VoidSheet } from "./VoidSheet";
import { removalEffect } from "../utils/voids";
import { bestPrice } from "../utils/campaigns";
import { OpsSheet } from "./OpsSheet";
import { tablePeople, ownerOf, unpaidQty, selectionAmount } from "../utils/people";

const FAV = "__fav";
const NOTES = ["Acele", "Az buzlu", "Paket"];
const parseNote = (n) => String(n || "").split(" · ").map((x) => x.trim()).filter(Boolean);

function ProductCard({ product, qty, onAdd, onContent, deal }) {
  const prev = React.useRef(qty);
  const badge = React.useRef(null);
  React.useEffect(() => {
    if (badge.current) {
      if (prev.current === 0 && qty > 0) M.pop(badge.current);
      else if (qty > prev.current) M.bump(badge.current);
    }
    prev.current = qty;
  }, [qty]);
  return (
    <div className="product-cell">
      <button type="button" className="product pressable" onClick={(e) => onAdd(product, e.currentTarget)}>
        <span className="product-name">{product.name}</span>
        <span className="product-foot">
          {deal && deal.campaign
            ? <span className="product-price is-deal" title={deal.campaign.name}>{formatTL(deal.price)} <s>{formatTL(product.price)}</s></span>
            : <span className="product-price">{formatTL(product.price)}</span>}
        </span>
        {qty > 0 && <span className="product-qty num" ref={badge}>{qty}</span>}
      </button>
      {onContent && (
        <button type="button" className="product-content" aria-label={`${product.name} içeriğini seç`} title={hasOptions(product) ? "Çeşit ve içerik" : "İçerik ve not"} onClick={() => onContent(product)}>
          <Ic n="sliders" />
        </button>
      )}
    </div>
  );
}

function Line({ item, open, onToggle, onEdit, onReduce, people = [], picked }) {
  const { updateOrderItemQty, saveItemNote, moveLineToPerson } = usePos();
  const owner = ownerOf(item, people);
  // Gönderilmiş adet eksilecekse önce neden sorulur.
  const reduce = (delta) => (onReduce ? onReduce(item, delta) : updateOrderItemQty(item.id, delta));
  const notes = parseNote(item.note);
  const toggleNote = (nt) => {
    const next = notes.includes(nt) ? notes.filter((x) => x !== nt) : [...notes, nt];
    saveItemNote(item.id, next.join(" · "));
  };
  const [draft, setDraft] = React.useState(null); // serbest not (eski "not yaz" penceresinin karşılığı)
  const addFree = (e) => {
    e.preventDefault();
    const t = String(draft || "").replace(/·/g, " ").trim().slice(0, 80);
    if (t && !notes.includes(t)) saveItemNote(item.id, [...notes, t].join(" · "));
    setDraft(null);
  };
  const opts = optionSummary(item.options);
  const removed = withoutSummary(item);
  return (
    <div className="line-wrap">
      <button type="button" className={`line pressable${picked !== undefined ? " is-picking" : ""}${picked ? " is-picked" : ""}`} aria-expanded={picked === undefined ? open : undefined} aria-pressed={picked !== undefined ? picked > 0 : undefined} onClick={onToggle}>
        {picked !== undefined
          ? <span className="item-pick-check line-check">{picked > 0 && <Ic n="check" className="ic-sm" />}</span>
          : <span className="line-qty num">{item.qty}</span>}
        <span>
          <span className="line-name">{picked !== undefined ? `${item.qty - Math.min(item.qty, item.paidQty || 0)}× ` : ""}{item.name}</span>
          {opts && <span className="line-opts">{opts}</span>}
          {item.paidQty > 0 && <span className="line-paid">{Math.min(item.qty, item.paidQty)} adedi ödendi</span>}
          {removed && <span className="line-without">{removed}</span>}
          {item.campaignName && <span className="line-deal">{item.campaignName}</span>}
          {item.sentQty > 0 && <span className="line-sent"><Ic n="send" className="ic-sm" />{item.sentQty >= item.qty ? "Gönderildi" : `${item.sentQty}/${item.qty} gönderildi`}</span>}
          {notes.length > 0 && <span className="line-note">{notes.join(" · ")}</span>}
        </span>
        <span className="line-price">{formatTL(item.price * item.qty)}</span>
      </button>
      {open && picked === undefined && (
        <div className="line-tools">
          <span className="stepper">
            <button type="button" aria-label="Azalt" onClick={() => reduce(-1)}><Ic n="minus" className="ic-sm" /></button>
            <span className="num">{item.qty}</span>
            <button type="button" aria-label="Artır" onClick={() => updateOrderItemQty(item.id, 1)}><Ic n="plus" className="ic-sm" /></button>
          </span>
          {onEdit && <button type="button" className="btn btn-secondary" onClick={onEdit}><Ic n="sliders" className="ic-sm" />İçerik</button>}
          <button type="button" className="btn btn-danger btn-icon" aria-label="Satırı sil" onClick={() => reduce(-item.qty)}><Ic n="trash" className="ic-sm" /></button>
          <span className="line-notes">
            {NOTES.map((nt) => (
              <button key={nt} type="button" className="chip" aria-pressed={notes.includes(nt)} onClick={() => toggleNote(nt)}>{nt}</button>
            ))}
            {notes.filter((nt) => !NOTES.includes(nt)).map((nt) => (
              <button key={nt} type="button" className="chip" aria-pressed="true" aria-label={`${nt} notunu kaldır`} onClick={() => toggleNote(nt)}>{nt} ×</button>
            ))}
            {draft === null && <button type="button" className="chip" onClick={() => setDraft("")}>+ Not yaz</button>}
          </span>
          {people.length > 0 && (
            <span className="line-notes line-owner" role="group" aria-label={item.qty > 1 ? "Bir adedini kişiye taşı" : "Kime ait"}>
              <span className="label">{item.qty > 1 ? "1 adet →" : "Kime:"}</span>
              {[{ id: "", name: "Ortak" }, ...people].map((p) => (
                <button key={p.id || "ortak"} type="button" className="chip" aria-pressed={owner === p.id} onClick={() => owner !== p.id && moveLineToPerson(item.id, p.id, 1)}>{p.name}</button>
              ))}
            </span>
          )}
          {draft !== null && (
            <form className="line-free" onSubmit={addFree}>
              <input className="field-input" autoFocus maxLength={80} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Örn. şekersiz, yanında su" aria-label="Satır notu" />
              <button type="submit" className="btn btn-secondary">Ekle</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

/** Kişi şeridi: siparişin kime yazılacağı. "+ Kişi" yeni kişiyi ekler, adı hemen yazılabilir. */
function PeopleStrip({ table, onPay }) {
  const { orderPersonId, setOrderPersonId, addTablePerson, renameTablePerson, removeTablePerson } = usePos();
  const people = tablePeople(table);
  const [naming, setNaming] = React.useState(null); // {id, value}
  const current = people.some((p) => p.id === orderPersonId) ? orderPersonId : "";
  const add = () => { const p = addTablePerson(""); if (p) setNaming({ id: p.id, value: "" }); };
  const save = (e) => {
    e.preventDefault();
    if (naming && naming.value.trim()) renameTablePerson(naming.id, naming.value);
    setNaming(null);
  };
  const sel = people.find((p) => p.id === current);
  // Kişinin yalnızca kendi aldığı, henüz ödenmemiş ürünleri (ortak ürünler dahil değil).
  const due = sel ? selectionAmount(table, Object.fromEntries((table.items || []).filter((i) => ownerOf(i, people) === sel.id).map((i) => [i.id, unpaidQty(i)]))).amount : 0;
  return (
    <div className="people-strip">
      <div className="people-chips" role="group" aria-label="Sipariş kime yazılsın">
        <button type="button" className="chip" aria-pressed={current === ""} onClick={() => setOrderPersonId("")}>Ortak</button>
        {people.map((p) => (
          <button key={p.id} type="button" className="chip" aria-pressed={current === p.id} onClick={() => setOrderPersonId(p.id)}>{p.name}</button>
        ))}
        <button type="button" className="chip chip-add" onClick={add}><Ic n="plus" className="ic-sm" />Kişi</button>
      </div>
      {naming ? (
        <form className="line-free" onSubmit={save}>
          <input className="field-input" autoFocus maxLength={30} value={naming.value} onChange={(e) => setNaming({ ...naming, value: e.target.value })} placeholder="Ad (örn. Ahmet)" aria-label="Kişinin adı" onBlur={save} />
          <button type="submit" className="btn btn-secondary">Tamam</button>
        </form>
      ) : sel && (
        <div className="people-tools">
          <span className="label">Yeni ürünler <span className="people-name">{sel.name}</span> hesabına</span>
          <button type="button" className="btn btn-ghost" onClick={() => setNaming({ id: sel.id, value: sel.name })}>Adı</button>
          {due > 0 && <button type="button" className="btn btn-primary people-pay" onClick={() => onPay(sel.id)}><Ic n="cash" className="ic-sm" />Öde · {formatTL(due)}</button>}
          {sel.paidAmount > 0
            ? <span className="tag tag-success">Ödedi</span>
            : <button type="button" className="btn btn-ghost btn-icon" aria-label={`${sel.name} kişisini sil`} onClick={() => removeTablePerson(sel.id)}><Ic n="trash" className="ic-sm" /></button>}
        </div>
      )}
    </div>
  );
}

/** Satırları Ortak + kişi gruplarına ayırır (kişi yoksa tek grup). */
function groupLines(items, people) {
  if (!people.length) return [{ id: "", name: "", lines: items }];
  return [{ id: "", name: "Ortak" }, ...people].map((g) => ({ ...g, lines: items.filter((i) => ownerOf(i, people) === g.id) })).filter((g) => g.lines.length > 0);
}

export function OrderView() {
  const {
    activeTable: table, activeTableId, products, categories, setActiveTableId, addProductToTable,
    posSearch, setPosSearch, handleSearchEnter, optionPickerProduct, setOptionPickerProduct, confirmOptionPicker,
    ingredients, updateLineContent, sendOrder, updateOrderItemQty, brandSettings
  } = usePos();
  const now = useNow(30000); // kampanya saati geldiğinde kartlar kendiliğinden güncellenir
  const sheet = useSheet();
  const [cat, setCat] = React.useState(null);
  const [expanded, setExpanded] = React.useState(null);
  const [ticketOpen, setTicketOpen] = React.useState(false);
  const [editId, setEditId] = React.useState(null); // içeriği düzenlenen adisyon satırı
  const [payPersonId, setPayPersonId] = React.useState(null); // kişi şeridinden hızlı ödeme
  // Adisyonda seçerek ödeme: "Seç" açıkken satıra dokunmak seçer; altta "Seçilenleri ödeme al".
  const [picking, setPicking] = React.useState(false);
  const [picked, setPicked] = React.useState({});
  const [paySel, setPaySel] = React.useState(null);
  React.useEffect(() => { setPicking(false); setPicked({}); }, [activeTableId]); // eslint-disable-line react-hooks/exhaustive-deps
  const [voiding, setVoiding] = React.useState(null); // {id, delta}: neden bekleyen iptal
  const badgeRef = React.useRef(null);
  const productsRef = React.useRef(null);
  const flying = React.useRef(false);
  const lastCount = React.useRef(0);

  const favs = React.useMemo(() => products.filter((p) => p.isQuickFav), [products]);
  const catList = React.useMemo(() => [
    ...(favs.length ? [{ id: FAV, name: "Favoriler", n: favs.length }] : []),
    ...categories.map((c) => ({ id: c, name: c, n: products.filter((p) => p.category === c).length }))
  ], [categories, products, favs]);
  const activeCat = cat && catList.some((c) => c.id === cat) ? cat : (catList[0] && catList[0].id);
  const q = String(posSearch || "").trim().toLowerCase();
  const shown = q
    ? products.filter((p) => p.name.toLowerCase().includes(q) || String(p.barcode || "").toLowerCase() === q)
    : activeCat === FAV ? favs : products.filter((p) => p.category === activeCat);

  const qtyOf = (pid) => (table ? table.items.filter((i) => i.productId === pid).reduce((s, i) => s + i.qty, 0) : 0);
  const count = tableCount(table);

  React.useEffect(() => {
    if (productsRef.current) productsRef.current.querySelectorAll(".product-cell").forEach((el, i) => M.rise(el, Math.min(i * 22, 260), 6));
  }, [activeCat, q]);

  // Sayaç sıçraması: ürün uçuşu yoksa (stepper, barkod) rozet doğrudan sıçrar.
  React.useEffect(() => {
    if (count > lastCount.current && !flying.current && badgeRef.current) M.bump(badgeRef.current);
    lastCount.current = count;
  }, [count]);

  // Bağlam, çeşitli ürün seçilince seçim penceresini kendi durumuyla açar; pencere URL ile eşlenir (geri tuşu kapatır).
  React.useEffect(() => { if (optionPickerProduct && sheet.current !== "cesit") sheet.open("cesit"); }, [optionPickerProduct]); // eslint-disable-line react-hooks/exhaustive-deps
  React.useEffect(() => { if (sheet.current !== "cesit" && optionPickerProduct) setOptionPickerProduct(null); }, [sheet.current]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!table) {
    return (
      <div className="view-pad" style={{ textAlign: "center", paddingTop: 80 }}>
        <p className="label" style={{ marginBottom: 16 }}>{activeTableId ? "Bu masa bulunamadı." : "Önce bir masa seçin."}</p>
        <button type="button" className="btn btn-primary" onClick={() => setActiveTableId(null)}><Ic n="left" />Masalar</button>
      </div>
    );
  }

  // İyimser arayüz: rakam hemen güncel; uçuş bitince rozet sıçrar.
  const fly = (from) => {
    flying.current = true;
    const done = () => { flying.current = false; if (badgeRef.current) M.bump(badgeRef.current); };
    M.fly(from, badgeRef.current, {}).then(done, done);
    if (M.reduced()) done();
  };
  const add = (product, el) => {
    M.flash(el);
    if (needsContentSheet(product)) { addProductToTable(product); return; }
    addProductToTable(product, undefined);
    fly(el);
  };
  const hasContent = (p) => hasOptions(p) || removableIngredients(p, ingredients).length > 0;
  const editItem = editId ? table.items.find((i) => i.id === editId) : null;
  const editProduct = editItem ? products.find((p) => p.id === editItem.productId) : null;
  const openEdit = (item) => { setEditId(item.id); sheet.open("icerik"); };
  const reduceLine = (item, delta) => {
    if (removalEffect(item, delta).sentRemoved > 0) { setVoiding({ id: item.id, delta }); sheet.open("iptal"); return; }
    updateOrderItemQty(item.id, delta);
  };
  const voidItem = voiding ? table.items.find((i) => i.id === voiding.id) : null;

  const onSearchKey = (e) => { if (e.key === "Enter" && handleSearchEnter()) e.preventDefault(); };
  const sub = tableSubtotal(table), rest = tableRemaining(table);
  const min = table.openedAt ? getElapsedMinutes(table.openedAt) : 0;
  const empty = table.items.length === 0;
  const unsent = unsentCount(table.items);
  const people = tablePeople(table);
  const selSum = selectionAmount(table, picked);

  return (
    <div className="order">
      <nav className="cats" aria-label="Kategoriler">
        <button type="button" className="btn btn-ghost order-back" onClick={() => setActiveTableId(null)}><Ic n="left" />Masalar</button>
        <label className="search" style={{ marginBottom: 6 }}>
          <Ic n="search" className="ic-sm" />
          <input value={posSearch} onChange={(e) => setPosSearch(e.target.value)} onKeyDown={onSearchKey} placeholder="Ürün ara" aria-label="Ürün ara" />
        </label>
        <div className="cat-list">
        {catList.map((c) => (
          <button key={c.id} type="button" className="cat pressable" aria-pressed={!q && activeCat === c.id} onClick={() => { setPosSearch(""); setCat(c.id); }}>
            {c.id === FAV ? <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}><Ic n="star" className="ic-sm" />{c.name}</span> : c.name}
            <span className="cat-n num">{c.n}</span>
          </button>
        ))}
        </div>
      </nav>

      <div className="products" ref={productsRef}>
        {shown.length === 0 && <p className="label" style={{ gridColumn: "1 / -1", padding: 12 }}>Ürün bulunamadı.</p>}
        {shown.map((p) => <ProductCard key={p.id} product={p} qty={qtyOf(p.id)} onAdd={add} onContent={hasContent(p) ? setOptionPickerProduct : null} deal={bestPrice(brandSettings?.campaigns, p, p.price, now)} />)}
      </div>

      <aside className={`ticket${ticketOpen ? " is-open" : ""}`} aria-label="Adisyon">
        <div className="ticket-head">
          <div>
            <div className="ticket-sub">{empty ? "Yeni adisyon" : `Açık · ${fmtMin(min)}`}{table.guests ? ` · ${table.guests} kişi` : ""}</div>
            <h2 className="ticket-title">{table.name}</h2>
            {picking && <div className="ticket-pick-sum" role="status">{selSum.count ? `${selSum.count} ürün seçildi · ${formatTL(selSum.amount)}` : "Ürün seçilmedi"}</div>}
          </div>
          <span style={{ display: "flex", gap: 8, alignItems: "center" }}>
            {!empty && <button type="button" className={`btn ${picking ? "btn-primary" : "btn-secondary"}`} aria-pressed={picking} onClick={() => { setPicking((v) => !v); setPicked({}); }}>{picking ? "Seçimi bitir" : "Seç"}</button>}
            <span className={`count-badge num${count ? " has-items" : ""}`} ref={badgeRef} id="countBadge">{count}</span>
            <button type="button" className="btn btn-ghost btn-icon mobile-only" aria-label="Kapat" onClick={() => setTicketOpen(false)}><Ic n="x" /></button>
          </span>
        </div>
        <div className="lines">
          <PeopleStrip table={table} onPay={(id) => { setPayPersonId(id); sheet.open("kisi"); }} />
          {empty ? (
            <div className="ticket-empty"><Ic n="receipt" /><div>Adisyon boş<br /><span className="label">Ürüne dokunun; çeşitli ürünlerde seçim penceresi açılır</span></div></div>
          ) : groupLines(table.items, people).map((g) => (
            <div key={g.id || "ortak"} className="line-group">
              {g.name && <div className="line-group-head"><span>{g.name}</span><span className="num">{formatTL(g.lines.reduce((s2, i) => s2 + i.price * i.qty, 0))}</span></div>}
              {g.lines.map((it) => (picking && unpaidQty(it) > 0
                // Seç modunda adetler tek tek satır (3 çay = 3 satır); aynı ürünler eş olduğundan ilk n satır seçili sayılır.
                ? Array.from({ length: unpaidQty(it) }, (_, k) => {
                  const n = Math.min(unpaidQty(it), picked[it.id] || 0);
                  const on = k < n;
                  return (
                    <button key={`${it.id}-${k}`} type="button" className={`line pressable is-picking${on ? " is-picked" : ""}`} aria-pressed={on}
                      aria-label={`${it.name}${unpaidQty(it) > 1 ? ` (${k + 1}/${unpaidQty(it)})` : ""}`}
                      onClick={() => setPicked((p) => { const next = { ...p }; const v = on ? n - 1 : n + 1; if (v > 0) next[it.id] = v; else delete next[it.id]; return next; })}>
                      <span className="item-pick-check line-check">{on && <Ic n="check" className="ic-sm" />}</span>
                      <span><span className="line-name">{it.name}</span>{optionSummary(it.options) && <span className="line-opts">{optionSummary(it.options)}</span>}</span>
                      <span className="line-price">{formatTL(it.price)}</span>
                    </button>
                  );
                })
                : (
                  <Line key={it.id} item={it} people={people} open={expanded === it.id}
                    onToggle={() => setExpanded(expanded === it.id ? null : it.id)}
                    onEdit={products.some((p) => p.id === it.productId) ? () => openEdit(it) : null} onReduce={reduceLine} />
                )))}
            </div>
          ))}
        </div>
        <div className="ticket-foot">
          <div className="sum-row"><span>{count} ürün</span><span>{table.discount > 0 ? <span className="ticket-discount">İndirim −{formatTL(table.discount)}</span> : "KDV dahil"}</span></div>
          {table.paidAmount > 0 && <div className="sum-row"><span>Alınan kısmi ödeme</span><span>−{formatTL(table.paidAmount)}</span></div>}
          <div className="total-row"><span className="label" style={{ fontSize: "var(--fs-md)" }}>{table.paidAmount > 0 ? "Kalan" : "Toplam"}</span><span className="money-total">{formatTL(rest)}</span></div>
          <div className={`ticket-actions ${picking ? "is-pick" : "is-3"}`}>
            <button type="button" className="btn btn-secondary btn-lg" aria-label="İşlemler" title="İşlemler" onClick={() => sheet.open("islem")}><Ic n="sliders" /></button>
            {!picking && <button type="button" className="btn btn-secondary btn-lg" disabled={!unsent} onClick={sendOrder}><Ic n="send" className="ic-sm" />Gönder{unsent > 0 && <span className="num"> ({unsent})</span>}</button>}
            {picking
              ? <button type="button" className="btn btn-primary btn-lg" disabled={!selSum.count} onClick={() => { setPaySel(picked); setPicking(false); setPicked({}); sheet.open("odeme"); }}>Seçilenleri ödeme al</button>
              : <button type="button" className="btn btn-primary btn-lg" disabled={empty || (sub <= 0 && rest <= 0 && !table.paidAmount)} onClick={() => { setPaySel(null); sheet.open("odeme"); }}>Ödeme<Ic n="arrow" className="ic-sm" /></button>}
          </div>
        </div>
      </aside>
      <button type="button" className="btn btn-primary btn-lg mobile-ticket-bar" onClick={() => setTicketOpen(true)}>
        <span><Ic n="receipt" /> {count} ürün</span><span className="money-total">{formatTL(rest)}</span>
      </button>

      {sheet.current === "odeme" && <PaySheet table={table} initialSel={paySel} onClose={sheet.close} />}
      {sheet.current === "kisi" && payPersonId && <PersonPaySheet table={table} personId={payPersonId} onClose={sheet.close} />}
      {sheet.current === "islem" && <OpsSheet table={table} onClose={sheet.close} />}
      {sheet.current === "cesit" && optionPickerProduct && (
        <ContentSheet product={optionPickerProduct} ingredients={ingredients} onClose={sheet.close} onConfirm={(content, from) => {
          confirmOptionPicker(content);
          fly(from);
        }} />
      )}
      {sheet.current === "iptal" && voidItem && (
        <VoidSheet item={voidItem} delta={voiding.delta} onClose={sheet.close} onPick={(reason) => updateOrderItemQty(voidItem.id, voiding.delta, reason)} />
      )}
      {sheet.current === "icerik" && editItem && editProduct && (
        <ContentSheet product={editProduct} ingredients={ingredients} line={editItem} onClose={sheet.close} onConfirm={(content) => {
          updateLineContent(editItem.id, content);
          setExpanded(null);
        }} />
      )}
    </div>
  );
}
