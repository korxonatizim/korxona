import { useEffect, useRef, useState } from 'react';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { BarcodeFormat, DecodeHintType } from '@zxing/library';

// Kamera orqali shtrix-kodni o'qiydi; USB skaner esa maydonga oddiy klaviatura kabi yozadi
export function CameraScanner({ onResult, onClose }) {
  const video = useRef(null);
  const done = useRef(onResult);
  done.current = onResult;
  const [err, setErr] = useState('');

  useEffect(() => {
    let controls = null;
    let stopped = false;
    const hints = new Map([[DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.EAN_13, BarcodeFormat.EAN_8]]]);
    new BrowserMultiFormatReader(hints).decodeFromConstraints({ video: { facingMode: { ideal: 'environment' } } }, video.current, (res) => {
      if (!res || stopped) return;
      stopped = true;
      controls?.stop();
      done.current(res.getText());
    }).then((c) => {
      controls = c;
      if (stopped) c.stop();
    }).catch(() => setErr('Kamera ochilmadi. Brauzerda kameraga ruxsat bering yoki kodni qo\'lda kiriting.'));
    return () => { stopped = true; controls?.stop(); };
  }, []);

  return (
    <div className="scan">
      {err ? <div className="alert" role="alert">{err}</div> : <div className="scan-v"><video ref={video} muted playsInline /><span className="scan-line" /></div>}
      <button type="button" className="btn btn-s btn-sm" onClick={onClose}>Kamerani yopish</button>
    </div>
  );
}
