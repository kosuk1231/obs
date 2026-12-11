/* OBS WebSocket(v5) 최소 연결 모듈 — OBS 28 이상에 내장된 웹소켓 서버와 통신합니다. */
(function () {
  'use strict';

  function b64(buf) {
    var s = '', bytes = new Uint8Array(buf);
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }

  /* crypto.subtle 을 쓸 수 없는 환경을 위한 SHA-256 */
  function sha256Fallback(bytes) {
    var K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
    var H = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
    var l = bytes.length, withPad = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(withPad);
    m.set(bytes); m[l] = 0x80;
    var bits = l * 8, dv = new DataView(m.buffer);
    dv.setUint32(withPad - 4, bits >>> 0); dv.setUint32(withPad - 8, Math.floor(bits / 4294967296));
    var w = new Uint32Array(64);
    function r(x, n) { return (x >>> n) | (x << (32 - n)); }
    for (var o = 0; o < withPad; o += 64) {
      for (var t = 0; t < 16; t++) w[t] = dv.getUint32(o + t * 4);
      for (t = 16; t < 64; t++) {
        var s0 = r(w[t-15],7) ^ r(w[t-15],18) ^ (w[t-15] >>> 3);
        var s1 = r(w[t-2],17) ^ r(w[t-2],19) ^ (w[t-2] >>> 10);
        w[t] = (w[t-16] + s0 + w[t-7] + s1) | 0;
      }
      var a=H[0],b=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
      for (t = 0; t < 64; t++) {
        var S1 = r(e,6) ^ r(e,11) ^ r(e,25), ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[t] + w[t]) | 0;
        var S0 = r(a,2) ^ r(a,13) ^ r(a,22), mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        h=g; g=f; f=e; e=(d+t1)|0; d=c; c=b; b=a; a=(t1+t2)|0;
      }
      H[0]=(H[0]+a)|0; H[1]=(H[1]+b)|0; H[2]=(H[2]+c)|0; H[3]=(H[3]+d)|0;
      H[4]=(H[4]+e)|0; H[5]=(H[5]+f)|0; H[6]=(H[6]+g)|0; H[7]=(H[7]+h)|0;
    }
    var out = new Uint8Array(32), odv = new DataView(out.buffer);
    for (var i = 0; i < 8; i++) odv.setUint32(i * 4, H[i] >>> 0);
    return out.buffer;
  }

  function sha256b64(text) {
    var bytes = new TextEncoder().encode(text);
    if (window.crypto && crypto.subtle && window.isSecureContext !== false) {
      return crypto.subtle.digest('SHA-256', bytes).then(b64).catch(function () { return b64(sha256Fallback(bytes)); });
    }
    return Promise.resolve(b64(sha256Fallback(bytes)));
  }

  function ObsClient() {
    this.ws = null;
    this.ready = false;
    this.pending = {};
    this.seq = 0;
    this.handlers = {};
  }

  ObsClient.prototype.on = function (name, fn) {
    (this.handlers[name] = this.handlers[name] || []).push(fn);
  };
  ObsClient.prototype.emit = function (name, data) {
    (this.handlers[name] || []).forEach(function (fn) { try { fn(data); } catch (e) { console.error(e); } });
  };

  /* url 예: ws://127.0.0.1:4455 */
  ObsClient.prototype.connect = function (url, password) {
    var self = this;
    this.close();
    return new Promise(function (resolve, reject) {
      var ws;
      try { ws = new WebSocket(url); } catch (e) { reject(new Error('주소 형식이 올바르지 않습니다.')); return; }
      self.ws = ws;
      var settled = false;
      var timer = setTimeout(function () { if (!settled) { settled = true; reject(new Error('OBS가 응답하지 않습니다.')); try { ws.close(); } catch (e) {} } }, 6000);

      ws.onmessage = function (ev) {
        var msg;
        try { msg = JSON.parse(ev.data); } catch (e) { return; }
        var d = msg.d || {};
        if (msg.op === 0) {                       // Hello
          var identify = { rpcVersion: 1, eventSubscriptions: 1 | 4 }; // General + Scenes
          var auth = d.authentication;
          if (auth) {
            if (!password) { settled = true; clearTimeout(timer); reject(new Error('OBS 웹소켓 비밀번호가 필요합니다.')); ws.close(); return; }
            sha256b64(password + auth.salt).then(function (secret) {
              return sha256b64(secret + auth.challenge);
            }).then(function (code) {
              identify.authentication = code;
              ws.send(JSON.stringify({ op: 1, d: identify }));
            });
          } else {
            ws.send(JSON.stringify({ op: 1, d: identify }));
          }
        } else if (msg.op === 2) {                // Identified
          self.ready = true;
          settled = true; clearTimeout(timer);
          resolve();
          self.emit('open');
        } else if (msg.op === 5) {                // Event
          self.emit('event', d);
          self.emit(d.eventType, d.eventData || {});
        } else if (msg.op === 7) {                // RequestResponse
          var p = self.pending[d.requestId];
          if (!p) return;
          delete self.pending[d.requestId];
          if (d.requestStatus && d.requestStatus.result) p.resolve(d.responseData || {});
          else p.reject(new Error((d.requestStatus && d.requestStatus.comment) || d.requestType + ' 요청이 실패했습니다.'));
        }
      };
      ws.onclose = function (ev) {
        var wasReady = self.ready;
        self.ready = false;
        Object.keys(self.pending).forEach(function (k) { self.pending[k].reject(new Error('연결이 끊어졌습니다.')); });
        self.pending = {};
        if (!settled) {
          settled = true; clearTimeout(timer);
          reject(new Error(ev.code === 4009 ? '비밀번호가 맞지 않습니다.' : 'OBS에 연결하지 못했습니다. OBS가 켜져 있고 웹소켓 서버가 켜져 있는지 확인해 주세요.'));
        }
        if (wasReady) self.emit('close');
      };
      ws.onerror = function () { /* onclose 에서 처리 */ };
    });
  };

  ObsClient.prototype.close = function () {
    if (this.ws) { try { this.ws.onclose = null; this.ws.close(); } catch (e) {} }
    var wasReady = this.ready;
    this.ws = null; this.ready = false;
    if (wasReady) this.emit('close');
  };

  ObsClient.prototype.call = function (requestType, requestData) {
    var self = this;
    if (!this.ready) return Promise.reject(new Error('OBS에 연결되어 있지 않습니다.'));
    var id = 'r' + (++this.seq) + '-' + Date.now();
    return new Promise(function (resolve, reject) {
      self.pending[id] = { resolve: resolve, reject: reject };
      self.ws.send(JSON.stringify({ op: 6, d: { requestType: requestType, requestId: id, requestData: requestData || {} } }));
      setTimeout(function () { if (self.pending[id]) { delete self.pending[id]; reject(new Error(requestType + ' 응답 시간이 지났습니다.')); } }, 8000);
    });
  };

  window.ObsClient = ObsClient;
})();
