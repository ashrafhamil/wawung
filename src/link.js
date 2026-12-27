// ---- Links between devices. Direct first (PeerJS), through a public message relay (MQTT) when a network blocks that ----
const RELAYS = ['wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/mqtt'], STUN = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };
const peerName = code => 'wawung1-' + code, topicOf = code => 'wawung1/' + code + '/';
// A tiny MQTT 3.1.1 client: connect, subscribe to one topic, publish without confirmation.
function relay(url, topic, onMsg, onOpen, onClose) {
  const enc = new TextEncoder(), dec = new TextDecoder(), str = s => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
  const packet = (head, body) => { const n = []; let l = body.length; do { let b = l % 128; l = l >> 7; if (l) b |= 128; n.push(b); } while (l); return new Uint8Array([head, ...n, ...body]); };
  let ws, buf = new Uint8Array(0), ready = false, shut = false; const down = () => { if (shut) return; shut = true; ready = false; clearInterval(ping); try { ws.close(); } catch (e) {} if (onClose) onClose(); };
  const ping = setInterval(() => { if (ready) ws.send(packet(0xc0, [])); }, 25000);
  try { ws = new WebSocket(url, 'mqtt'); } catch (e) { setTimeout(down, 0); return { up: () => false, send() {}, close: down }; }
  ws.binaryType = 'arraybuffer'; ws.onerror = ws.onclose = down; ws.onopen = () => ws.send(packet(0x10, [...str('MQTT'), 4, 2, 0, 60, ...str('ww' + Math.random().toString(36).slice(2, 14))]));
  ws.onmessage = m => {
    const add = new Uint8Array(m.data), all = new Uint8Array(buf.length + add.length); all.set(buf); all.set(add, buf.length); buf = all;
    for (;;) {
      let i = 1, l = 0, s = 0, b; do { if (i >= buf.length) return; b = buf[i++]; l |= (b & 127) << s; s += 7; } while (b & 128); if (buf.length < i + l) return;
      const kind = buf[0] >> 4, body = buf.slice(i, i + l); buf = buf.slice(i + l);
      if (kind === 2) { if (body[1]) return down(); ws.send(packet(0x82, [0, 1, ...str(topic), 0])); } else if (kind === 9) { ready = true; onOpen(); }
      else if (kind === 3) { let o = null; try { o = JSON.parse(dec.decode(body.slice(2 + body[0] * 256 + body[1]))); } catch (e) {} if (o && typeof o === 'object') onMsg(o); }
    }
  };
  return { up: () => ready, send: (to, o) => { if (ready && ws.bufferedAmount < 2e4) ws.send(packet(0x30, [...str(to), ...enc.encode(JSON.stringify(o))])); }, close() { onClose = null; down(); } };
}
const directLink = c => ({ kind: 'direct', up: () => c.open, busy: () => !!c.dataChannel && c.dataChannel.bufferedAmount > 3e4, send: o => { try { if (c.open) c.send(o); } catch (e) {} }, close: () => { try { c.close(); } catch (e) {} } });

// The device that made the room listens on every road at once. onMsg(link, message)
function hostLinks(code, onMsg, onTaken) {
  let peer = null, open = false, over = false, lastTry = 0; const relays = [], known = {};
  const startPeer = () => {
    lastTry = Date.now(); try { peer = new Peer(peerName(code), STUN); } catch (e) { peer = null; return; } const p = peer;
    p.on('open', () => { open = true; }); p.on('connection', c => { const l = directLink(c); c.on('data', o => { if (o && typeof o === 'object') onMsg(l, o); }); c.on('error', () => {}); });
    p.on('error', e => { if (e.type === 'unavailable-id' && !open && !over) onTaken(); });
  };
  const startRelay = i => { relays[i] = relay(RELAYS[i], topicOf(code) + 'h', o => { const f = String(o.f || ''); if (!/^[a-z0-9]{8,16}$/.test(f)) return; const l = known[i + f] = known[i + f] || { kind: 'relay', up: () => !!relays[i] && relays[i].up(), busy: () => false, send: m => { if (relays[i]) relays[i].send(topicOf(code) + 'g/' + f, m); }, close() {} }; onMsg(l, o); }, () => {}, () => { relays[i] = null; }); };
  // Phones cut connections when the player looks at another app. Mend whatever is broken.
  const mend = () => { if (over) return; if (Date.now() - lastTry > 4000) { if (!peer || peer.destroyed) startPeer(); else if (peer.disconnected) { lastTry = Date.now(); try { peer.reconnect(); } catch (e) {} } } RELAYS.forEach((_, i) => { if (!relays[i]) startRelay(i); }); };
  startPeer(); RELAYS.forEach((_, i) => startRelay(i)); const timer = setInterval(mend, 5000);
  return { mend, ready: () => open || relays.some(r => r && r.up()), close() { over = true; clearInterval(timer); if (peer) peer.destroy(); relays.forEach(r => r && r.close()); } };
}
// A guest tries the direct road, then each relay. onOpen(link) may come again after a repair.
function guestLinks(code, id, onMsg, onOpen) {
  let peer = null, rel = null, over = false, n = 0, timer = 0, worked = false; const stop = () => { clearTimeout(timer); if (peer) peer.destroy(); if (rel) rel.close(); peer = rel = null; };
  const next = () => { if (!over) attempt(); };
  function attempt() {
    stop(); const k = n++ % (RELAYS.length + 1);
    if (!k && !NO_DIRECT) {
      timer = setTimeout(next, 7000); let p; try { p = peer = new Peer(STUN); } catch (e) { return; }
      p.on('open', () => { if (peer !== p) return; const c = p.connect(peerName(code), { reliable: false, serialization: 'json' }); c.on('open', () => { if (peer !== p) return; clearTimeout(timer); onOpen(directLink(c)); }); c.on('data', o => { if (o && typeof o === 'object') onMsg(o); }); c.on('error', () => {}); });
      p.on('error', () => { if (peer === p) { clearTimeout(timer); timer = setTimeout(next, 200); } });
    } else {
      const i = Math.max(0, k - 1); timer = setTimeout(next, 8000);
      const r = rel = relay(RELAYS[i], topicOf(code) + 'g/' + id, onMsg, () => onOpen({ kind: 'relay', up: () => r.up(), busy: () => false, send: o => r.send(topicOf(code) + 'h', Object.assign({ f: id }, o)), close() {} }), () => { if (rel === r) { clearTimeout(timer); timer = setTimeout(next, 500); } });
    }
  }
  attempt(); return { good: () => { worked = true; clearTimeout(timer); }, again: () => { if (over) return; if (worked) n = 0; worked = false; attempt(); }, close() { over = true; stop(); } };
}
const NO_DIRECT = /[?&]relay\b/.test(location.search); // ?relay skips the direct road, for testing
