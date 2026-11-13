import { useState } from 'react';
import { Glyph, Icon } from '../icons.jsx';
import { useStore } from '../store.jsx';
import { BackLink, Badge, CourierShell, DueText, Empty, Link, MapLinks } from '../ui.jsx';
import { STEPS, fdate, fday, som } from '../data.js';

const ACTION = ['Qabul qilish', "Yo'lga chiqdim", 'Yetkazildi deb belgilash'];

export function Deliveries() {
  const { s, me } = useStore();
  const mine = s.orders.filter((o) => o.cid === me.id && o.status !== 'cancelled').sort((x, y) => x.step - y.step || y.at - x.at);
  return (
    <CourierShell>
      <div className="pg-h"><div className="col" style={{ gap: 4 }}><h1 className="h1">Mening yetkazishlarim</h1><p className="muted p0">Sizga tayinlangan buyurtmalar. Bugun: {fday(Date.now())}</p></div></div>
      {mine.length === 0 ? <Empty icon="truck" title="Yetkazish yo'q" text="Admin sizga buyurtma tayinlaganda shu yerda ko'rinadi." /> : (
        <div className="g3 dgrid" style={{ gap: 24 }}>
          {mine.map((o) => (
            <article key={o.id} className="card col" style={{ padding: 24, gap: 16 }}>
              <div className="row"><span className="b" style={{ fontSize: 18 }}>Buyurtma #{o.id}</span><span className="sp" /><span className={'bdg ' + (o.step >= 3 ? 'b-ok' : o.step === 2 ? 'b-warn' : 'b-blue')}>{STEPS[o.step]}</span></div>
              <div className="col" style={{ gap: 8 }}>
                <div className="row" style={{ alignItems: 'flex-start' }}><Icon n="pin" sm style={{ color: 'var(--mute)', marginTop: 2 }} /><div className="col" style={{ gap: 0 }}><span className="b sm">{o.name}</span><span className="muted sm">{o.address}</span></div></div>
                <div className="row"><Icon n="cal" sm style={{ color: 'var(--mute)' }} /><span className="muted sm">Tayinlangan: {fday(o.log.assigned)}</span></div>
                <MapLinks o={o} />
                <div className="row" style={{ alignItems: 'flex-start' }}><Icon n="box" sm style={{ color: 'var(--mute)', marginTop: 2 }} /><span className="sm">{o.items.map((i) => i.name + ' × ' + i.qty).join(', ')}</span></div>
                {o.due && <div className="row sm"><Icon n="clock" sm style={{ color: 'var(--mute)' }} /><span className="muted nowrap">Shu vaqtgacha:</span><DueText o={o} /></div>}
              </div>
              <div className="row"><span className="muted sm">Jami</span><span className="sp" /><span className="b">{som(o.total)}</span></div>
              {o.step === 0 ? <Link to={'delivery-' + o.id} className="btn btn-p btn-block">Qabul qilish</Link>
                : <Link to={'delivery-' + o.id} className="btn btn-s btn-block">Batafsil<Icon n="arrow" sm /></Link>}
            </article>
          ))}
        </div>
      )}
    </CourierShell>
  );
}

export function DeliveryDetail({ id }) {
  const { s, a, me } = useStore();
  const o = s.orders.find((x) => x.id === id && x.cid === me.id);
  if (!o) return <CourierShell><Empty icon="truck" title="Yetkazish topilmadi"><Link to="deliveries" className="btn btn-p">Yetkazishlarimga qaytish</Link></Empty></CourierShell>;
  const adv = () => {
    a.advance(o.id);
    a.notify('ok', o.step === 2 ? 'Yetkazildi' : o.step === 1 ? "Yo'lga chiqdingiz" : 'Qabul qilindi', 'Buyurtma #' + o.id);
  };
  const stamp = [o.log.assigned, o.log.accepted, o.log.onway, o.log.delivered];
  return (
    <CourierShell>
      <BackLink to="deliveries">Mening yetkazishlarim</BackLink>
      <div className="row wrapm" style={{ gap: 12 }}><h1 className="h1">Buyurtma #{o.id}</h1><Badge status={o.status} /></div>
      <div className="split">
        <div className="col" style={{ gap: 24 }}>
          <section className="card pad col" style={{ gap: 12 }}>
            <h2 className="h3">Mijoz</h2>
            <div className="kv sm"><span className="k">Ism</span><span className="b">{o.name}</span></div>
            <div className="kv sm"><span className="k">Telefon</span><span className="b">{o.phone}</span></div>
            <div className="row" style={{ alignItems: 'flex-start', gap: 8 }}><Icon n="pin" sm style={{ color: 'var(--p)', marginTop: 2 }} /><span className="sm">{o.address}</span></div>
            <MapLinks o={o} />
          </section>
          <section className="card" style={{ overflow: 'hidden' }}>
            <div className="ch"><h2 className="h3 p0">Buyurtma ma'lumotlari</h2><span className="muted sm">{o.items.reduce((t, i) => t + i.qty, 0)} ta</span></div>
            {o.items.map((i) => <div key={i.pid} className="li"><div className={'th s ' + i.tone}><Glyph g={i.glyph} /></div><div className="col grow" style={{ gap: 0 }}><span className="b">{i.name}</span><span className="muted xs">{i.qty} × {som(i.price)}</span></div></div>)}
            <div className="pad col" style={{ gap: 8 }}>
              <div className="sr tot" style={{ borderTop: 0, paddingTop: 0 }}><span>Jami</span><span className="nowrap">{som(o.total)}</span></div>
              <div className="kv sm"><span className="k">To'lov</span><span className="bdg b-ok">To'langan (onlayn)</span></div>
              <p className="muted xs p0">Buyurtma onlayn to'langan — mijozdan naqd pul olinmaydi.</p>
            </div>
          </section>
        </div>
        <section className="card pad col sticky" style={{ gap: 16 }}>
          <h2 className="h3">Yetkazish holati</h2>
          {o.due && <div className="kv sm"><span className="k">Shu vaqtgacha yetkazilsin</span><DueText o={o} /></div>}
          <div className="tl">
            {STEPS.map((t, i) => {
              const d = i < o.step || (i === o.step && o.step === 3), cur = i === o.step && !d;
              return (
                <div key={t} className={'st' + (d ? ' done' : cur ? ' cur' : '')}>
                  <span className="dot">{d ? <Icon n="check" sm /> : cur ? <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--p)' }} /> : i + 1}</span>
                  <div><div className="tt">{t}</div><div className="tm">{stamp[i] && (d || cur) ? fdate(stamp[i]) : 'Kutilmoqda'}</div></div>
                </div>
              );
            })}
          </div>
          {o.step < 3 ? (
            <button type="button" className="btn btn-p btn-block" onClick={adv}><Icon n={o.step === 2 ? 'check' : 'arrow'} sm />{ACTION[o.step]}</button>
          ) : (
            <div className="okbox"><Icon n="check" />Buyurtma yetkazildi. Rahmat!</div>
          )}
        </section>
      </div>
    </CourierShell>
  );
}
