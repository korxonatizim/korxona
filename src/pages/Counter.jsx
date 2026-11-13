import { useRef, useState } from 'react';
import { Icon } from '../icons.jsx';
import { useStore } from '../store.jsx';
import { CounterShell, Field } from '../ui.jsx';
import { fdate, localDT, pack, validBarcode } from '../data.js';
import { CameraScanner } from '../scanner.jsx';

export function MovesTable({ moves, showUser }) {
  if (!moves.length) return <p className="muted pad p0 center">Hali yozuv yo'q.</p>;
  return (
    <div className="scrollx">
      <table className="tbl">
        <thead><tr><th>Vaqt</th><th>Mahsulot</th><th className="r">Miqdor</th>{showUser && <th className="hm">Hisoblovchi</th>}<th className="hm">Izoh</th></tr></thead>
        <tbody>
          {moves.map((m) => (
            <tr key={m.id}>
              <td className="nowrap">{fdate(m.at)}</td><td className="b">{m.name}</td>
              <td className="r nowrap"><span className={'bdg ' + (m.delta > 0 ? 'b-ok' : 'b-warn')}>{m.delta > 0 ? 'Keldi +' : 'Ketdi −'}{Math.abs(m.delta)} {m.unit}</span></td>
              {showUser && <td className="hm">{m.by}</td>}
              <td className="hm muted">{m.note || '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CounterPage() {
  const { s, a } = useStore();
  const [code, setCode] = useState('');
  const [err, setErr] = useState('');
  const [pid, setPid] = useState(null);
  const [cam, setCam] = useState(false);
  const [kind, setKind] = useState('in');
  const [qty, setQty] = useState('');
  const [at, setAt] = useState(() => localDT(new Date()));
  const [note, setNote] = useState('');
  const [qErr, setQErr] = useState('');
  const codeRef = useRef(null);
  const qtyRef = useRef(null);
  const p = s.products.find((x) => x.id === pid);

  const lookup = (raw) => {
    const c = raw.trim();
    setCam(false); setCode(c); setPid(null);
    if (!c) { setErr(''); return; }
    if (!validBarcode(c)) { setErr("Shtrix-kod noto'g'ri. Qayta skanerlang."); return; }
    const f = s.products.find((x) => x.barcode === c);
    if (!f) { setErr("Bu mahsulot bazada yo'q. Admin avval uni e'lon qilishi kerak."); return; }
    setErr(''); setPid(f.id); setQty(''); setNote(''); setKind('in'); setAt(localDT(new Date())); setQErr('');
    setTimeout(() => qtyRef.current?.focus(), 0);
  };
  const save = async (e) => {
    e.preventDefault();
    const n = Number(qty);
    if (!Number.isInteger(n) || n <= 0) { setQErr('Miqdorni musbat butun son bilan kiriting'); return; }
    if (kind === 'out' && n > p.stock) { setQErr('Omborda ' + p.stock + ' ' + p.unit + ' bor'); return; }
    const when = new Date(at);
    if (Number.isNaN(+when) || when > new Date()) { setQErr("Sana va vaqt kelajakda bo'lmasligi kerak"); return; }
    const ok = await a.stockMove({ barcode: code, kind, qty: n, at: when.toISOString(), note: note.trim() });
    if (!ok) return;
    a.notify('ok', kind === 'in' ? 'Kirim yozildi' : 'Chiqim yozildi', p.name + ' · ' + n + ' ' + p.unit);
    setPid(null); setCode('');
    codeRef.current?.focus();
  };
  return (
    <CounterShell>
      <div className="col" style={{ gap: 4 }}><h1 className="h1">Mahsulot hisobi</h1><p className="muted p0">Mahsulotni skanerlang, kelgan yoki ketgan miqdorni yozing.</p></div>
      <section className="card pad col" style={{ gap: 16 }}>
        <Field id="sc-code" label="Shtrix-kod" error={err}>
          <div className="code-row">
            <input id="sc-code" ref={codeRef} className={'inp' + (err ? ' err' : '')} value={code} onChange={(e) => { setCode(e.target.value); setErr(''); setPid(null); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); lookup(code); } }} inputMode="numeric" placeholder="Skanerlang" autoComplete="off" autoFocus />
            <button type="button" className="btn btn-s" onClick={() => lookup(code)}>Tekshirish</button>
            <button type="button" className="btn btn-s" onClick={() => setCam(!cam)} aria-pressed={cam}><Icon n="camera" sm />Kamera</button>
          </div>
        </Field>
        {cam && <CameraScanner onResult={lookup} onClose={() => setCam(false)} />}
      </section>
      {p && (
        <form className="card pad frm" onSubmit={save} noValidate>
          <div className="col" style={{ gap: 4 }}><h2 className="h3 p0">{p.name}</h2><span className="muted sm">{pack(p.unit)} · omborda {p.stock} {p.unit}</span></div>
          <div className="fld"><span className="lbl">Harakat</span>
            <div className="two">
              <button type="button" className={'opt' + (kind === 'in' ? ' on' : '')} aria-pressed={kind === 'in'} onClick={() => setKind('in')}><Icon n="plus" />Keldi</button>
              <button type="button" className={'opt' + (kind === 'out' ? ' on' : '')} aria-pressed={kind === 'out'} onClick={() => setKind('out')}><Icon n="minus" />Ketdi</button>
            </div>
          </div>
          <div className="two">
            <Field id="sc-qty" label={'Miqdor (' + p.unit + ')'} error={qErr}><input id="sc-qty" ref={qtyRef} className={'inp' + (qErr ? ' err' : '')} value={qty} onChange={(e) => { setQty(e.target.value); setQErr(''); }} inputMode="numeric" placeholder="30" /></Field>
            <Field id="sc-at" label="Sana va vaqt"><input id="sc-at" type="datetime-local" className="inp" value={at} max={localDT(new Date())} onChange={(e) => setAt(e.target.value)} /></Field>
          </div>
          <Field id="sc-note" label="Izoh (ixtiyoriy)"><input id="sc-note" className="inp" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Masalan: yetkazib beruvchi nomi" /></Field>
          <button type="submit" className="btn btn-p btn-block">Saqlash</button>
        </form>
      )}
      <section className="card tw">
        <div className="ch"><h2 className="h3 p0">Mening oxirgi yozuvlarim</h2></div>
        <MovesTable moves={s.moves} />
      </section>
    </CounterShell>
  );
}
