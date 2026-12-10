import React from "react";
import { usePos } from "../context/PosContext";
import { formatTL } from "../utils/formatters";
import { PPMotion as M } from "../design/motion";
import { Ic } from "./Ic";
import { Sheet } from "./Sheet";
import { tableRemaining, tableCount } from "./hooks";
import { Chips, Field, SwitchRow, Seg } from "./page";
import { billBreakdown, tablePeople, ownerOf, unpaidQty, selectionAmount } from "../utils/people";
import { mealCardList, mealMethod, isMeal, splitMethod as splitMeal } from "../utils/mealCards";

const money0 = (n) => formatTL(Math.round(n));

/** İşletmenin yemek kartı markaları (Yönetim → Kimlik → Yemek kartları). */
function useMealCards() {
  const { brandSettings } = usePos();
  return mealCardList(brandSettings);
}

/** Yöntem çipleri: Nakit · Kart · Yemek kartı; yemek kartı seçilince altında marka seçimi (zorunlu). */
export function MethodChips({ value, onChange }) {
  const cards = useMealCards();
  const meal = isMeal(value);
  const brand = splitMeal(value).mealCard;
  return (
    <>
      <div className="ops-row" style={{ margin: "12px 0 8px" }}>
        <span className="label">Ödeme</span>
        <button type="button" className="chip" aria-pressed={value === "Nakit"} onClick={() => onChange("Nakit")}>Nakit</button>
        <button type="button" className="chip" aria-pressed={value === "Kredi Kartı"} onClick={() => onChange("Kredi Kartı")}>Kart</button>
        <button type="button" className="chip" aria-pressed={meal} onClick={() => onChange(mealMethod(cards[0] || ""))}>Yemek kartı</button>
      </div>
      {meal && cards.length > 0 && (
        <div className="ops-row meal-row" role="group" aria-label="Yemek kartı">
          {cards.map((c) => <button key={c} type="button" className="chip" aria-pressed={brand === c} onClick={() => onChange(mealMethod(c))}>{c}</button>)}
        </div>
      )}
    </>
  );
}

/** Nakit seçenekleri: tam tutar + yukarı yuvarlanmış kupürler (prototip algoritması). */
export function cashChoices(sum) {
  const c = [sum];
  [50, 100, 500, 1000].forEach((step) => { const v = Math.ceil(sum / step) * step; if (v > sum && !c.includes(v) && c.length < 4) c.push(v); });
  while (c.length < 4) c.push(c[c.length - 1] + 500);
  return c;
}

/**
 * Ödeme penceresi (prototip): Nakit / Kart / Böl birincil; diğer yöntemler "Diğer"de (kademeli gösterim).
 * Böl: "Kişiye göre" (herkes adisyonda kendine yazılan ürünleri öder; ortak ürünler istenirse eşit paylaşılır)
 *      ya da "Eşit" (eşit paylar). Her ödeme seçilen yöntemle kısmi ödeme olarak yazılır; kalanı kapatan ödeme masayı kapatır.
 * "Diğer" altındaki tutarlı kısmi ödeme ve cariye yazma aynı pencerede birer adımdır.
 */
export function PaySheet({ table, onClose, initialSel = null }) {
  const [step, setStep] = React.useState({ name: "main" }); // main | amount | cari
  const back = () => setStep({ name: "main" });
  if (step.name === "amount") return <AmountStep table={table} onClose={onClose} onBack={back} onCari={(amount) => setStep({ name: "cari", amount })} />;
  if (step.name === "cari") return <CariStep table={table} amount={step.amount} onClose={onClose} onBack={step.amount ? () => setStep({ name: "amount" }) : back} />;
  return <MainStep table={table} onClose={onClose} initialSel={initialSel} onAmount={() => setStep({ name: "amount" })} onCari={() => setStep({ name: "cari" })} />;
}

function MainStep({ table, onClose, onAmount, onCari, initialSel = null }) {
  const { completeTableOrder, handlePartialPayment, handlePersonPayment, handleItemPayment, printDevice, updatePrintDevice } = usePos();
  const hasPeople = tablePeople(table).length > 0;
  const [splitMode, setSplitMode] = React.useState(hasPeople ? "person" : "items");
  const [shareCommon, setShareCommon] = React.useState(true);
  const sum = tableRemaining(table);
  const [method, setMethod] = React.useState(initialSel ? "items" : "card"); // adisyonda seçilip gelindiyse doğrudan ürün seçimi
  const [received, setReceived] = React.useState(sum);
  const [split, setSplit] = React.useState(2);
  const [splitMethod, setSplitMethod] = React.useState("Kredi Kartı");
  const [paid, setPaid] = React.useState(0);
  const panelRef = React.useRef(null);
  const chgRef = React.useRef(null);
  const total0 = React.useRef(sum).current; // pay hesabı pencere açıldığındaki tutardan
  const share = Math.round((total0 / split) * 100) / 100;
  const isLast = method === "split" && paid >= split - 1;
  const chg = Math.max(0, received - sum);

  const mealCards = useMealCards();
  const byPerson = method === "split" && splitMode === "person";
  const byItems = method === "items" || (method === "split" && splitMode === "items");
  const pick = (m) => { if (paid) return; setMethod(m); requestAnimationFrame(() => panelRef.current && M.rise(panelRef.current, 0, 6)); };

  // Kapatma, bağlamdaki yönlendirmeyi (masa + pencere girdilerini geri alma) tetikler; ayrıca onClose çağrılmaz.
  const finish = (label, change) => completeTableOrder(label, change ? { change } : undefined);

  const go = () => {
    if (method === "cash") return finish("Nakit", chg);
    if (method === "card") return finish("Kredi Kartı");
    if (method === "split") {
      if (isLast) return finish(splitMethod);
      handlePartialPayment(splitMethod, share);
      setPaid((n) => n + 1);
    }
  };

  const cta = method === "split"
    ? `${paid + 1}/${split} payı al · ${isLast ? formatTL(sum) : formatTL(share)}`
    : `Ödemeyi al · ${formatTL(sum)}`;

  React.useEffect(() => { if (chgRef.current && method === "cash") M.bump(chgRef.current, 1.12); }, [received]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Sheet
      onClose={onClose}
      label="Ödeme"
      title={table.name}
      foot={method === "other" || byPerson || byItems ? null : <button type="button" className="btn btn-primary btn-lg btn-block" onClick={go}>{cta}</button>}
    >
      <div className="pay-total"><span className="label">Toplam · {tableCount(table)} ürün</span><span className="money-total">{formatTL(sum)}</span></div>
      <button type="button" className={`btn btn-block pay-pick-btn ${method === "items" ? "btn-primary" : "btn-secondary"}`} aria-pressed={method === "items"} onClick={() => pick(method === "items" ? "card" : "items")}>
        <Ic n="check" className="ic-sm" />{method === "items" ? "Ürün seçimini kapat" : "Ürün seçerek öde (seçilenler masa hesabından düşer)"}
      </button>
      <div className="pay-methods is-4" role="group" aria-label="Ödeme yöntemi">
        {[["cash", "cash", "Nakit"], ["card", "card", "Kart"], ["split", "users", "Böl"], ["other", "sliders", "Diğer"]].map(([k, ic, l]) => (
          <button key={k} type="button" className="pay-method pressable" aria-pressed={method === k} onClick={() => pick(k)}><Ic n={ic} />{l}</button>
        ))}
      </div>
      <div className="pay-panel" ref={panelRef}>
        {method === "cash" && (
          <>
            <div className="cash-grid">
              {cashChoices(sum).map((v, i) => (
                <button key={v} type="button" className="chip" aria-pressed={received === v} onClick={() => setReceived(v)}>{i === 0 ? "Tam" : money0(v)}</button>
              ))}
            </div>
            <div className="change"><span className="label" style={{ fontSize: "var(--fs-md)" }}>Para üstü</span><span className="change-v" ref={chgRef}>{formatTL(chg)}</span></div>
          </>
        )}
        {method === "card" && (
          <div className="card-wait"><Ic n="card" className="ic-lg" /><div><div style={{ fontWeight: "var(--fw-label)" }}>Kart ile {formatTL(sum)} tahsil edilecek</div><div className="label">Ödeme cihazında tutarı onaylayın</div></div></div>
        )}
        {method === "split" && (
          <Seg label="Bölme şekli" value={splitMode} onChange={(v) => !paid && setSplitMode(v)} items={[["items", "Ürün seç"], ...(hasPeople ? [["person", "Kişiye göre"]] : []), ["equal", "Eşit"]]} />
        )}
        {method === "items" && <div className="label" style={{ marginBottom: 4 }}>Ödenecek ürünleri seçin; kişiye yazılı ürünler de seçilebilir.</div>}
        {byItems && <ItemSplit table={table} initialSel={method === "items" ? initialSel : null} method={splitMethod} setMethod={setSplitMethod} onPay={(sel) => handleItemPayment(sel, splitMethod)} />}
        {byPerson && (
          <PersonSplit table={table} method={splitMethod} setMethod={setSplitMethod} shareCommon={shareCommon} setShareCommon={setShareCommon}
            onPerson={(id, amount) => handlePersonPayment(id, splitMethod, amount, { shareCommon })} onCommon={(amount) => handlePartialPayment(splitMethod, amount)} />
        )}
        {method === "split" && splitMode === "equal" && (
          <>
            <div className="split-row">
              <span>Kişi sayısı</span>
              <span className="stepper">
                <button type="button" aria-label="Azalt" disabled={paid > 0} onClick={() => setSplit((n) => Math.max(2, n - 1))}><Ic n="minus" className="ic-sm" /></button>
                <span className="num">{split}</span>
                <button type="button" aria-label="Artır" disabled={paid > 0} onClick={() => setSplit((n) => Math.min(8, n + 1))}><Ic n="plus" className="ic-sm" /></button>
              </span>
            </div>
            <div className="split-row">
              <span>Kişi başı <span className="num" style={{ fontWeight: "var(--fw-head)" }}>{formatTL(share)}</span></span>
              <span className="split-dots">
                {Array.from({ length: split }, (_, i) => <span key={i} className={`split-dot${i < paid ? " is-paid" : ""}`}>{i < paid ? <Ic n="check" /> : null}</span>)}
              </span>
            </div>
            <MethodChips value={splitMethod} onChange={setSplitMethod} />
          </>
        )}
        {method === "other" && (
          <div className="pay-other">
            <div className="ops-title" style={{ marginBottom: 0 }}>Yemek kartıyla kapat · {formatTL(sum)}</div>
            <div className="ops-row meal-row">
              {mealCards.map((c) => <button key={c} type="button" className="chip" onClick={() => finish(mealMethod(c))}><Ic n="card" className="ic-sm" />{c}</button>)}
              {mealCards.length === 0 && <button type="button" className="chip" onClick={() => finish(mealMethod(""))}><Ic n="card" className="ic-sm" />Yemek kartı</button>}
            </div>
            <button type="button" className="btn btn-secondary" onClick={onCari}><Ic n="note" />Esnaf cariye yaz (veresiye)</button>
            <button type="button" className="btn btn-secondary" onClick={onAmount}><Ic n="split" />Tutar girerek kısmi ödeme al</button>
            <button type="button" className="btn btn-danger" onClick={() => finish("İkram / İptal")}><Ic n="trash" />İkram / iptal olarak kapat</button>
          </div>
        )}
      </div>
      {printDevice && <SwitchRow title="Ödeme sonrası adisyon yazdır" checked={printDevice.receiptAfterPay} onChange={(receiptAfterPay) => updatePrintDevice({ receiptAfterPay })} />}
    </Sheet>
  );
}

/** Kişiye göre bölme: herkes kendi ürünlerini öder. Ortak ürünler isteğe göre kişilere eşit dağılır ya da ayrı tahsil edilir. */
function PersonSplit({ table, method, setMethod, shareCommon, setShareCommon, onPerson, onCommon }) {
  const bill = billBreakdown(table, { shareCommon });
  if (bill.people.length === 0) {
    return (
      <div className="split-row">
        <span className="label">Adisyonda <span style={{ color: "var(--text-1)" }}>+ Kişi</span> ile kişi ekleyin; ürünler kime yazıldıysa o öder. Satıra dokunup "Kime" ile de taşıyabilirsiniz.</span>
      </div>
    );
  }
  return (
    <>
      <MethodChips value={method} onChange={setMethod} />
      {bill.common.gross > 0 && (
        <SwitchRow title="Ortak ürünleri eşit paylaştır" desc={`Ortak ${formatTL(bill.common.gross)} · kişi başı ${formatTL(bill.common.gross / bill.people.length)}`} checked={shareCommon} onChange={setShareCommon} />
      )}
      {bill.people.map((p) => {
        const done = p.due <= 0;
        const parts = [`Kendi ${formatTL(p.own)}`];
        if (p.common > 0) parts.push(`ortak ${formatTL(p.common)}`);
        if (p.discount > 0) parts.push(`indirim −${formatTL(p.discount)}`);
        if (p.paid > 0) parts.push(`ödedi ${formatTL(p.paid)}`);
        return (
          <div key={p.id} className={`person-pay${done ? " is-paid" : ""}`}>
            <div className="person-pay-head">
              <span>{p.name}<span className="person-pay-sub"> · {p.lines.reduce((n, i) => n + i.qty, 0)} ürün</span></span>
              <span className="num">{formatTL(p.due)}</span>
            </div>
            <div className="person-pay-sub">{parts.join(" · ")}{p.lines.length > 0 ? ` — ${p.lines.map((i) => `${i.qty}× ${i.name}`).join(", ")}` : ""}</div>
            {done ? <span className="tag tag-success" style={{ justifySelf: "start" }}><Ic n="check" className="ic-sm" />Ödendi</span>
              : <button type="button" className="btn btn-primary" onClick={() => onPerson(p.id, p.due)}>{p.name} öder · {formatTL(p.due)}</button>}
          </div>
        );
      })}
      {bill.common.due > 0 && (
        <div className="person-pay">
          <div className="person-pay-head"><span>Ortak</span><span className="num">{formatTL(bill.common.due)}</span></div>
          <div className="person-pay-sub">{bill.common.lines.map((i) => `${i.qty}× ${i.name}`).join(", ")}</div>
          <button type="button" className="btn btn-secondary" onClick={() => onCommon(bill.common.due)}>Ortak hesabı al · {formatTL(bill.common.due)}</button>
        </div>
      )}
      <div className="sum-row"><span>Kalan</span><span className="num">{formatTL(bill.remaining)}</span></div>
    </>
  );
}

/**
 * Ürün seçerek öde (3.10.6): kasiyer satırları (kişiye yazılı olsa bile) seçer, yalnızca seçilenler hesaptan düşer.
 * Hızlı seçim: Tümü · kişi · Ortak · Temizle. Seçim kalanın tamamıysa masa kapanır.
 */
export function ItemSplit({ table, method, setMethod, onPay, initialSel = null }) {
  const people = tablePeople(table);
  const open = (table.items || []).filter((i) => unpaidQty(i) > 0);
  const [sel, setSel] = React.useState(() => initialSel || {});
  const pick = selectionAmount(table, sel);
  const setN = (id, n) => setSel((s) => { const next = { ...s }; if (n > 0) next[id] = n; else delete next[id]; return next; });
  const selectWhere = (fn) => setSel(Object.fromEntries(open.filter(fn).map((i) => [i.id, unpaidQty(i)])));
  const nameOf = (i) => { const o = ownerOf(i, people); return o ? people.find((p) => p.id === o).name : people.length ? "Ortak" : ""; };
  const paidCount = (table.items || []).reduce((n, i) => n + Math.min(i.qty, i.paidQty || 0), 0);
  const take = () => { if (onPay(sel) !== "closed") setSel({}); };
  if (open.length === 0) return <p className="label" style={{ marginTop: 12 }}>Ödenmemiş ürün kalmadı.</p>;
  return (
    <>
      <div className="ops-row item-quick" role="group" aria-label="Hızlı seçim">
        <button type="button" className="chip" onClick={() => selectWhere(() => true)}>Tümü</button>
        {people.map((p) => open.some((i) => ownerOf(i, people) === p.id) && (
          <button key={p.id} type="button" className="chip" onClick={() => selectWhere((i) => ownerOf(i, people) === p.id)}>{p.name}</button>
        ))}
        {people.length > 0 && open.some((i) => !ownerOf(i, people)) && <button type="button" className="chip" onClick={() => selectWhere((i) => !ownerOf(i, people))}>Ortak</button>}
        <button type="button" className="chip" onClick={() => setSel({})} disabled={!pick.count}>Temizle</button>
      </div>
      <div className="item-pick" role="group" aria-label="Ödenecek ürünler">
        {open.map((i) => {
          const max = unpaidQty(i);
          const n = Math.min(max, sel[i.id] || 0);
          return (
            <div key={i.id} className={`item-pick-row${n ? " is-on" : ""}`}>
              <button type="button" className="item-pick-main" aria-pressed={n > 0} onClick={() => setN(i.id, n ? 0 : max)}>
                <span className="item-pick-check">{n > 0 && <Ic n="check" className="ic-sm" />}</span>
                <span className="item-pick-name">{max}× {i.name}{nameOf(i) && <span className="label"> · {nameOf(i)}</span>}</span>
                <span className="num">{formatTL(i.price * max)}</span>
              </button>
              {n > 0 && max > 1 && (
                <span className="stepper">
                  <button type="button" aria-label={`${i.name} azalt`} onClick={() => setN(i.id, n - 1)}><Ic n="minus" className="ic-sm" /></button>
                  <span className="num">{n}</span>
                  <button type="button" aria-label={`${i.name} artır`} disabled={n >= max} onClick={() => setN(i.id, n + 1)}><Ic n="plus" className="ic-sm" /></button>
                </span>
              )}
            </div>
          );
        })}
      </div>
      {paidCount > 0 && <p className="label">{paidCount} ürün daha önce seçilerek ödendi.</p>}
      <MethodChips value={method} onChange={setMethod} />
      {pick.closes && <p className="label">Seçim kalanın tamamı: masa kapanır.</p>}
      <button type="button" className="btn btn-primary btn-lg btn-block" disabled={!pick.count} onClick={take}>
        {pick.count ? `Seçilenleri al · ${pick.count} ürün · ${formatTL(pick.amount)}` : "Ödenecek ürünleri seçin"}
      </button>
    </>
  );
}

/** Kişi şeridinden hızlı ödeme: YALNIZCA kişinin kendi aldığı ürünler (ortak ürün yok). Ürünler ödendi işaretlenir. */
export function PersonPaySheet({ table, personId, onClose }) {
  const { handleItemPayment } = usePos();
  const [method, setMethod] = React.useState("Kredi Kartı");
  const people = tablePeople(table);
  const person = people.find((p) => p.id === personId);
  if (!person) return null;
  const lines = (table.items || []).filter((i) => ownerOf(i, people) === personId && unpaidQty(i) > 0);
  const sel = Object.fromEntries(lines.map((i) => [i.id, unpaidQty(i)]));
  const pick = selectionAmount(table, sel);
  const take = () => { if (handleItemPayment(sel, method) === "partial") onClose(); };
  return (
    <Sheet onClose={onClose} label={`Kişi hesabı · ${table.name}`} title={person.name}
      foot={<button type="button" className="btn btn-primary btn-lg btn-block" disabled={!pick.count} onClick={take}>{pick.count ? `${person.name} ödesin · ${formatTL(pick.amount)}` : "Ödenecek ürünü yok"}</button>}>
      <div className="pay-total"><span className="label">{pick.count} ürün · yalnızca {person.name}'ın aldıkları</span><span className="money-total">{formatTL(pick.amount)}</span></div>
      <div className="item-pick">
        {lines.map((i) => (
          <div key={i.id} className="item-pick-row is-on"><span className="item-pick-main"><span className="item-pick-name">{unpaidQty(i)}× {i.name}</span><span className="num">{formatTL(i.price * unpaidQty(i))}</span></span></div>
        ))}
        {lines.length === 0 && <p className="label">{person.name} adına yazılmış ödenmemiş ürün yok.</p>}
      </div>
      <MethodChips value={method} onChange={setMethod} />
      {pick.closes && <p className="label" style={{ marginTop: 8 }}>Bu ödeme masanın kalanını kapatır: masa kapanır.</p>}
    </Sheet>
  );
}

const BackButton = ({ onBack }) => <button type="button" className="btn btn-ghost" style={{ marginBottom: 12 }} onClick={onBack}><Ic n="left" className="ic-sm" />Ödemeye dön</button>;

/** Tutar girerek kısmi ödeme; tutar kalanın tamamını karşılıyorsa masa kapanır. */
function AmountStep({ table, onClose, onBack, onCari }) {
  const { handlePartialPayment } = usePos();
  const mealCards = useMealCards();
  const sum = tableRemaining(table);
  const [text, setText] = React.useState("");
  const amount = Number(String(text).replace(",", "."));
  const valid = Number.isFinite(amount) && amount > 0;
  const closes = valid && amount >= sum;
  const take = (method) => {
    handlePartialPayment(method, Math.min(amount, sum));
    if (!closes) onClose();
  };
  return (
    <Sheet onClose={onClose} label={`Kısmi ödeme · kalan ${formatTL(sum)}`} title={table.name}>
      <BackButton onBack={onBack} />
      <div className="form-grid">
        <Field label="Tahsil edilecek tutar (₺)">
          <input className="field-input field-money" autoFocus inputMode="decimal" value={text} onChange={(e) => setText(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder="0" />
        </Field>
        <div className="ops-row">
          {[[2, "Yarısı"], [3, "Üçte biri"], [4, "Dörtte biri"]].map(([n, l]) => <button key={n} type="button" className="chip" onClick={() => setText(String(Math.round(sum / n)))}>{l} · {money0(sum / n)}</button>)}
        </div>
        {closes && <p className="label">Bu tutar kalanın tamamı: masa kapanır.</p>}
        <div className="ops-list">
          {[["Nakit", "cash", "Nakit al"], ["Kredi Kartı", "card", "Kartla al"]].map(([m, ic, l]) => (
            <button key={m} type="button" className="btn btn-secondary" disabled={!valid} onClick={() => take(m)}><Ic n={ic} />{l}{valid ? ` · ${formatTL(Math.min(amount, sum))}` : ""}</button>
          ))}
          <div className="ops-row meal-row">
            <span className="label">Yemek kartıyla al</span>
            {(mealCards.length ? mealCards : [""]).map((c) => <button key={c || "yk"} type="button" className="chip" disabled={!valid} onClick={() => take(mealMethod(c))}>{c || "Yemek kartı"}</button>)}
          </div>
          <button type="button" className="btn btn-secondary" disabled={!valid} onClick={() => onCari(Math.min(amount, sum))}><Ic n="note" />Bu tutarı esnaf cariye yaz</button>
        </div>
      </div>
    </Sheet>
  );
}

/** Cariye yaz: esnaf seç, indirim, not; listede yoksa satır içinde ekle. */
function CariStep({ table, amount, onClose, onBack }) {
  const {
    esnafList, selectedEsnafForCharge, setSelectedEsnafForCharge, applyEsnafDiscount, setApplyEsnafDiscount, esnafOrderNote, setEsnafOrderNote,
    quickNewEsnafName, setQuickNewEsnafName, handleQuickCreateEsnaf, handleConfirmEsnafCharge
  } = usePos();
  const [query, setQuery] = React.useState("");
  const picked = esnafList.find((e) => e.id === selectedEsnafForCharge) || null;
  const rest = tableRemaining(table);
  const partial = !!amount;
  const discountable = !partial && !!picked && picked.discountRate > 0 && !table.discount;
  const discount = discountable && applyEsnafDiscount ? Math.round((rest * picked.discountRate) / 100) : 0;
  const charge = partial ? Math.min(rest, amount) : Math.max(0, rest - discount);
  const q = query.trim().toLocaleLowerCase("tr-TR");
  const list = esnafList.filter((e) => !q || e.name.toLocaleLowerCase("tr-TR").includes(q));
  const confirm = () => {
    const result = handleConfirmEsnafCharge({ mode: partial ? "partial" : "full", amount: charge });
    // Masa kapandıysa yönlendirme pencereyi de kapatır; kısmi aktarımda pencereyi biz kapatırız.
    if (result === "partial") onClose();
  };
  const create = (e) => { e.preventDefault(); handleQuickCreateEsnaf(e); setQuery(""); };

  return (
    <Sheet
      onClose={onClose}
      label={partial ? "Kısmi cari aktarım" : "Adisyonu cariye yaz"}
      title={table.name}
      foot={<button type="button" className="btn btn-primary btn-lg btn-block" disabled={!picked} onClick={confirm}>{picked ? `${formatTL(charge)} · ${picked.name} carisine yaz` : "Esnaf seçin"}</button>}
    >
      <BackButton onBack={onBack} />
      <div className="form-grid">
        {esnafList.length > 6 && <input className="field-input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Esnaf ara" aria-label="Esnaf ara" />}
        <div className="cari-pick" role="group" aria-label="Esnaf">
          {list.map((e) => (
            <button key={e.id} type="button" className="chip cari-chip" aria-pressed={selectedEsnafForCharge === e.id} onClick={() => setSelectedEsnafForCharge(e.id)}>
              <span>{e.name}</span>
              <span className="label">Bakiye {formatTL(e.balance)}{e.discountRate > 0 ? ` · %${e.discountRate}` : ""}</span>
            </button>
          ))}
          {list.length === 0 && <span className="label">Kayıt yok. Aşağıdan ekleyin.</span>}
        </div>
        {discountable && <SwitchRow title={`Esnaf indirimi (%${picked.discountRate})`} desc={discount > 0 ? `−${formatTL(discount)}` : "Uygulanmıyor"} checked={applyEsnafDiscount} onChange={setApplyEsnafDiscount} />}
        <Field label="Not (kim aldı?)"><input className="field-input" value={esnafOrderNote} onChange={(e) => setEsnafOrderNote(e.target.value)} placeholder="Çırak Ali aldı" /></Field>
        <form className="ops-row" onSubmit={create}>
          <input className="field-input" style={{ flex: 1, minWidth: 160 }} value={quickNewEsnafName} onChange={(e) => setQuickNewEsnafName(e.target.value)} placeholder="Listede yoksa: yeni esnaf adı" aria-label="Yeni esnaf adı" />
          <button type="submit" className="btn btn-secondary" disabled={!quickNewEsnafName.trim()}><Ic n="plus" className="ic-sm" />Ekle ve seç</button>
        </form>
      </div>
    </Sheet>
  );
}
