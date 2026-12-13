import io

# sayPanic clone stinger
p = 'src/store/gameStore.ts'
s = io.open(p, encoding='utf-8').read()
s = s.replace("    if (get().settings.voice && get().audioReady) {\n      audio.speak(line, { pitch: 0.58, rate: 0.92 });\n    }", "    if (get().settings.voice && get().audioReady) {\n      if (get().meta.voiceCloned && Math.random() < 0.45) audio.playClone(0.6);\n      audio.speak(line, { pitch: 0.58, rate: 0.92 });\n    }")
io.open(p, 'w', encoding='utf-8').write(s)

# phone UI
p = 'src/ui/Panels.tsx'
s = io.open(p, encoding='utf-8').read()
s = s.replace("  const [shot, setShot] = useState<string | null>(null);\n  const [tick, setTick] = useState(0);", """  const [shot, setShot] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const [camOn, setCamOn] = useState(false);
  const [manual, setManual] = useState('');
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!camOn) return;
    let stream: MediaStream | null = null;
    let cancelled = false;
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then((s) => {
        if (cancelled) {
          s.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          void videoRef.current.play().catch(() => undefined);
        }
      })
      .catch(() => {
        setCamOn(false);
      });
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [camOn]);

  useEffect(() => {
    if (!camOn || phoneTab !== 'qr') return;
    const anyWin = window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } };
    if (!anyWin.BarcodeDetector) return;
    const detector = new anyWin.BarcodeDetector({ formats: ['qr_code'] });
    const timer = window.setInterval(async () => {
      if (!videoRef.current || videoRef.current.readyState < 2) return;
      try {
        const codes = await detector.detect(videoRef.current);
        const raw = codes[0]?.rawValue;
        if (raw) {
          const m = raw.match(/(\\d{2})\\s*$/);
          scanQR(m ? m[1] : raw.slice(-2));
          setCamOn(false);
        }
      } catch {
        /* frame not ready */
      }
    }, 750);
    return () => window.clearInterval(timer);
  }, [camOn, phoneTab, scanQR]);""")
s = s.replace("    { id: 'panic', label: 'PANIC' },\n  ];", "    { id: 'panic', label: 'PANIC' },\n    { id: 'remote', label: 'LINK' },\n  ];")
s = s.replace("""                    <p>Shutter is disconnected. The camera still remembers light.</p>
                    <button className=\"btn small\" onClick={() => setTick((v) => v + 1)}>
                      Capture
                    </button>""", """                    <p>Shutter is disconnected. The camera still remembers light.</p>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className=\"btn small\" onClick={() => setTick((v) => v + 1)}>
                        Capture screen
                      </button>
                      <button className=\"btn small ghost\" onClick={() => setCamOn((v) => !v)}>
                        {camOn ? 'Stop camera' : 'Use device camera'}
                      </button>
                      <button className=\"btn small ghost\" onClick={() => useGame.getState().toggleFlashlight()}>
                        Flashlight
                      </button>
                    </div>""")
s = s.replace("""                    <div className=\"camera-view\" style={{ aspectRatio: '1' }}>
                      {shot ? <img src={shot} alt=\"scanner view\" /> : <div style={{ position: 'absolute', inset: 0, background: '#090510' }} />}
                      <div className=\"reticle\" />
                    </div>""", """                    <div className=\"camera-view\" style={{ aspectRatio: '1' }}>
                      {camOn ? <video ref={videoRef} muted playsInline className=\"camera-video\" /> : shot ? <img src={shot} alt=\"scanner view\" /> : <div style={{ position: 'absolute', inset: 0, background: '#090510' }} />}
                      <div className=\"reticle\" />
                    </div>
                    <div style={{ display: 'flex', gap: 6, margin: '8px 0' }}>
                      <button className=\"btn small\" onClick={() => setCamOn((v) => !v)}>
                        {camOn ? 'Stop camera' : 'Real camera'}
                      </button>
                      <input
                        className=\"name-input\"
                        style={{ padding: '6px 8px', fontSize: 12, margin: 0 }}
                        placeholder=\"code: PP-07-08\"
                        value={manual}
                        onChange={(e) => setManual(e.target.value)}
                      />
                      <button className=\"btn small primary\" onClick={() => scanQR((manual.match(/(\\d{2})\\s*$/)?.[1]) ?? manual.slice(-2))}>
                        Use
                      </button>
                    </div>""")
s = s.replace("""                {phoneTab === 'panic' && (""", """                {phoneTab === 'remote' && (
                  <>
                    <h4>Second screen</h4>
                    <p>Pair another tab or phone as a controller, map and hint display.</p>
                    <button className=\"btn small primary\" onClick={() => useGame.getState().openExtra('remote')}>
                      Show pairing code
                    </button>
                    <button className=\"btn small ghost\" style={{ marginTop: 8 }} onClick={() => useGame.getState().toggleCoop()}>
                      Toggle split reality
                    </button>
                  </>
                )}
                {phoneTab === 'panic' && (""")
s = s.replace("import { useEffect, useMemo, useState } from 'react';", "import { useEffect, useMemo, useRef, useState } from 'react';")
io.open(p, 'w', encoding='utf-8').write(s)
print('phone ok')
