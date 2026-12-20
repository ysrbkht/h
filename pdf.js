/* pdf.js: vector PDF export of the monthly attendance sheet (Persian and Arabic).
   Text is shaped and laid out here and written with the embedded Vazirmatn font from pdf-data.js,
   so no external library is needed. Loaded on demand by app.js. */

var PP_MIRROR={40:41,41:40,91:93,93:91,171:187,187:171};
function ppIsDigit(cp){return (cp>=48&&cp<=57)||(cp>=0x660&&cp<=0x669)||(cp>=0x6f0&&cp<=0x6f9)}
function ppIsArab(cp){return cp>=0x600&&cp<=0x6ff&&!ppIsDigit(cp)&&cp!==0x60c&&cp!==0x61b&&cp!==0x61f}
function ppIsLat(cp){return (cp>=65&&cp<=90)||(cp>=97&&cp<=122)||(cp>=0xc0&&cp<=0x24f)}
/* text -> glyph units in visual (left to right) order: [{g:gid,a:advance/1000}] */
function ppShape(str,F,base){
  var cp=[],i,j;
  Array.from(String(str)).forEach(function(ch){var c=ch.codePointAt(0);
    if(c===0x640||(c>=0x64b&&c<=0x65f)||c===0x670||c===0x200b||c===0x200d||c===0x200e||c===0x200f)return;cp.push(c)});
  var n=cp.length;if(!n)return[];
  var rtl=base!=='ltr',strong=[],lv=[];
  for(i=0;i<n;i++){var c=cp[i];
    if(ppIsArab(c))strong[i]='R';
    else if(ppIsDigit(c))strong[i]=rtl?'R':'L';
    else if(ppIsLat(c))strong[i]='L';
    else strong[i]=null;
  }
  /* number-attached punctuation: % after a digit, and . , : / between two digits (kept inside the number so 8:00 is not reversed) */
  var isNum=[];for(i=0;i<n;i++)isNum[i]=ppIsDigit(cp[i]);
  for(i=1;i<n;i++){if(cp[i]===37&&isNum[i-1]){strong[i]=strong[i-1];isNum[i]=true}}
  for(i=1;i<n-1;i++){if((cp[i]===46||cp[i]===44||cp[i]===58||cp[i]===47)&&ppIsDigit(cp[i-1])&&ppIsDigit(cp[i+1])){strong[i]=strong[i-1];isNum[i]=true}}
  var B=rtl?'R':'L';
  for(i=0;i<n;i++){
    if(strong[i]){lv[i]=strong[i]==='R'?(isNum[i]&&rtl?2:1):(rtl?2:0);continue}
    var l=B,r=B;for(j=i-1;j>=0;j--)if(strong[j]){l=strong[j];break}
    for(j=i+1;j<n;j++)if(strong[j]){r=strong[j];break}
    var d=(l===r)?l:B;lv[i]=d==='R'?1:(rtl?2:0);
  }
  /* tokens: merge lam + alef into one ligature token */
  var tk=[];
  for(i=0;i<n;i++){
    var c2=cp[i];
    if(F.al&&c2===0x627&&!(tk.length&&tk[tk.length-1].t==='d')&&cp[i+1]===0x644&&cp[i+2]===0x644&&cp[i+3]===0x647){tk.push({c:c2,allah:1,lv:lv[i],t:'n'});i+=3;continue}
    if(c2===0x644&&i+1<n&&F.l[cp[i+1]]){tk.push({c:c2,lig:cp[i+1],lv:lv[i],t:'r'});i++;continue}
    var A=F.a[c2],t='n';
    if(A)t=A[2]!==A[0]?'d':(A[1]!==A[0]?'r':'n');
    tk.push({c:c2,lv:lv[i],t:t});
  }
  var m=tk.length,joinNext=[],k;
  var recv=function(x){return x&&(x.t==='d'||x.t==='r')};
  for(k=0;k<m;k++)joinNext[k]=tk[k].t==='d'&&recv(tk[k+1]);
  var out=[];
  for(k=0;k<m;k++){
    var T=tk[k],jp=k>0&&joinNext[k-1]&&recv(T),jn=joinNext[k],gid=null,c3=T.c;
    if(T.allah)gid=F.al;
    else if(T.lig)gid=F.l[T.lig][jp?1:0];
    else{
      var A2=F.a[c3];
      if(A2)gid=A2[jp&&jn?3:(jp?1:(jn?2:0))];
      else{if(T.lv%2===1&&PP_MIRROR[c3])c3=PP_MIRROR[c3];gid=F.c[c3]}
    }
    if(gid===undefined||gid===null)continue;
    out.push({g:gid,a:(F.w[gid]||0)/1000,lv:T.lv,k:k,ac:T.allah?'\u0627\u0644\u0644\u0647':(T.lig?'\u0644'+String.fromCharCode(T.lig):null)});
  }
  /* reorder by bidi levels (L2) */
  var mx=0,mn=99;out.forEach(function(u){if(u.lv>mx)mx=u.lv;if(u.lv%2&&u.lv<mn)mn=u.lv});
  for(var L=mx;L>=mn&&L>0;L--){
    for(i=0;i<out.length;){
      if(out[i].lv>=L){j=i;while(j<out.length&&out[j].lv>=L)j++;
        var seg=out.slice(i,j).reverse();for(k=0;k<seg.length;k++)out[i+k]=seg[k];i=j}
      else i++;
    }
  }
  return out;
}
var PP_FONTKEY={400:'r',600:'s',700:'b'};
function ppToUni(F,usedG){
  var m={},h4=function(c){return ('0000'+c.toString(16)).slice(-4)};
  var add=function(g,s){if(g!==undefined&&g!==null&&usedG[g]&&!m[g])m[g]=s};
  Object.keys(F.c).forEach(function(cp){add(F.c[cp],h4(+cp))});
  Object.keys(F.a).forEach(function(cp){F.a[cp].forEach(function(g){add(g,h4(+cp))})});
  Object.keys(F.l).forEach(function(al){F.l[al].forEach(function(g){add(g,'0644'+h4(+al))})});
  if(F.al)add(F.al,'0627064406440647');
  var ks=Object.keys(m).map(Number).sort(function(a,b){return a-b}),out='/CIDInit /ProcSet findresource begin 12 dict begin begincmap\n/CIDSystemInfo<</Registry(Adobe)/Ordering(UCS)/Supplement 0>> def\n/CMapName/Adobe-Identity-UCS def /CMapType 2 def\n1 begincodespacerange <0000> <FFFF> endcodespacerange\n',i,j;
  for(i=0;i<ks.length;i+=100){var ch=ks.slice(i,i+100);out+=ch.length+' beginbfchar\n';for(j=0;j<ch.length;j++)out+='<'+h4(ch[j])+'> <'+m[ch[j]]+'>\n';out+='endbfchar\n'}
  return out+'endcmap CMapName currentdict /CMap defineresource pop end end';
}
function ppDeflate(u8){
  if(typeof CompressionStream==='undefined')return Promise.resolve(null);
  try{var cs=new CompressionStream('deflate'),w=cs.writable.getWriter();w.write(u8);w.close();
    return new Response(cs.readable).arrayBuffer().then(function(b){return new Uint8Array(b)},function(){return null})}
  catch(e){return Promise.resolve(null)}
}

function buildOfficialPdfBytes(content, used, title, logoObj, langTag = "fa-AF") {
  const keys = ["r", "s", "b"], names = { r: "Regular", s: "SemiBold", b: "Bold" };
  const asc = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
  const u16 = s => { let h = "FEFF"; for (let i = 0; i < s.length; i++) h += ("000" + s.charCodeAt(i).toString(16)).slice(-4); return h; };
  const raw = { c: asc(content) };
  keys.forEach(k => {
    const bin = atob(window.PPF[k].f), fb = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) fb[i] = bin.charCodeAt(i);
    raw["f" + k] = fb;
    raw["u" + k] = asc(ppToUni(window.PPF[k], used[k]));
  });
  const ids = Object.keys(raw);
  return Promise.all(ids.map(k => ppDeflate(raw[k]))).then(cmp => {
    const comp = {}; ids.forEach((k, ix) => { comp[k] = cmp[ix]; });
    const parts = [], offs = []; let len = 0;
    const push = x => { const u = typeof x === "string" ? asc(x) : x; parts.push(u); len += u.length; };
    const obj = (num, body) => { offs[num] = len; push(num + " 0 obj\n" + body + "\nendobj\n"); };
    const strm = (num, extra, key) => {
      const d = comp[key] || raw[key]; offs[num] = len;
      push(num + " 0 obj\n<<" + extra + (comp[key] ? "/Filter/FlateDecode" : "") + "/Length " + d.length + ">>\nstream\n");
      push(d); push("\nendstream\nendobj\n");
    };
    const Wd = "841.89", Hd = "595.28";
    push("%PDF-1.5\n%\xE2\xE3\xCF\xD3\n");
    obj(1, "<</Type/Catalog/Pages 2 0 R/Lang(" + langTag + ")>>");
    obj(2, "<</Type/Pages/Kids[3 0 R]/Count 1>>");
    obj(3, "<</Type/Page/Parent 2 0 R/MediaBox[0 0 " + Wd + " " + Hd + "]/Resources<</Font<</Fr 6 0 R/Fs 11 0 R/Fb 16 0 R>>" + (logoObj ? "/XObject<</Im1 21 0 R>>" : "") + ">>/Contents 4 0 R>>");
    strm(4, "", "c");
    obj(5, "<</Title<" + u16(title) + ">/Producer(Hazeri)>>");
    keys.forEach((k, ix) => {
      const F = window.PPF[k], base = 6 + ix * 5, nm = "Vazirmatn-" + names[k];
      let wa = "";
      Object.keys(used[k]).map(Number).sort((a, b) => a - b).forEach(g => { wa += g + "[" + Math.round(F.w[g] || 0) + "] "; });
      obj(base, "<</Type/Font/Subtype/Type0/BaseFont/" + nm + "/Encoding/Identity-H/DescendantFonts[" + (base + 1) + " 0 R]/ToUnicode " + (base + 4) + " 0 R>>");
      obj(base + 1, "<</Type/Font/Subtype/CIDFontType2/BaseFont/" + nm + "/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor " + (base + 2) + " 0 R/DW 500/W[" + wa + "]/CIDToGIDMap/Identity>>");
      obj(base + 2, "<</Type/FontDescriptor/FontName/" + nm + "/Flags 4/FontBBox[-300 -600 1300 1200]/ItalicAngle 0/Ascent " + F.asc + "/Descent " + F.desc + "/CapHeight 700/StemV 80/FontFile2 " + (base + 3) + " 0 R>>");
      strm(base + 3, "/Length1 " + raw["f" + k].length, "f" + k);
      strm(base + 4, "", "u" + k);
    });
    let total = 21;
    if (logoObj) {
      const jb = atob(logoObj.b), ju = new Uint8Array(jb.length);
      for (let q = 0; q < jb.length; q++) ju[q] = jb.charCodeAt(q);
      offs[21] = len;
      push("21 0 obj\n<</Type/XObject/Subtype/Image/Width " + logoObj.w + "/Height " + logoObj.h + "/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length " + ju.length + ">>\nstream\n");
      push(ju); push("\nendstream\nendobj\n");
      total = 22;
    }
    const xr = len;
    push("xref\n0 " + total + "\n0000000000 65535 f \n");
    for (let i = 1; i < total; i++) push(("0000000000" + offs[i]).slice(-10) + " 00000 n \n");
    push("trailer\n<</Size " + total + "/Root 1 0 R/Info 5 0 R>>\nstartxref\n" + xr + "\n%%EOF");
    const out = new Uint8Array(len); let pos = 0;
    parts.forEach(u => { out.set(u, pos); pos += u.length; });
    return out;
  });
}

/* Builds the official A4 landscape monthly attendance sheet as a vector PDF.
   lang: "fa" (Persian / Dari labels) or "ar" (Arabic labels). Returns a Promise<Uint8Array>.
   Needs from core.js: monthDays, monthStats, parseISO, isoToJ, J_MONTHS. */
function makeMonthlyPdf(cls, jy, jm, langMode, inst) {
  inst = inst || {};
  const studentStats = sid => {
    const m = monthStats(cls, jy, jm, sid);
    return { p: m.p, a: m.a, e: m.e, marked: m.marked, rate: m.rate == null ? 0 : Math.round(m.rate) };
  };
  const isFa = langMode === "fa";
  const L = isFa ? {
    title: inst.name || "دفتر حاضری مؤسسه",
    sub: inst.sub || "لیست حضور و غیاب ماهانه",
    cls: "صنف", time: "ساعت درس", start: "تاریخ آغاز", teacher: "مدرس",
    idx: "ردیف", stuName: "نام شاگرد", father: "نام پدر", examNo: "نمبر امتحان", regNo: "شماره ثبت",
    daysPre: "روزهای ماه ", sum: "جمع", notes: "ملاحظات", sign: "امضای مدرس :",
    sumP: "حاضر", sumA: "غایب", sumE: "رخصت",
    legP: "حاضر", legA: "غایب", legE: "رخصت",
    shE: "ر", countLbl: "شاگردان :", langTag: "fa-AF"
  } : {
    title: inst.name || "سجل الحضور والغياب",
    sub: "كشف الحضور والغياب الشهري",
    cls: "المستوى", time: "موعد الدرس", start: "تاريخ البداية", teacher: "المدرس",
    idx: "م", stuName: "اسم الطالب", father: "اسم الأب", examNo: "رقم الامتحان", regNo: "رقم التسجيل",
    daysPre: "أيام شهر ", sum: "المجموع", notes: "ملاحظات", sign: "توقيع المدرس :",
    sumP: "حضور", sumA: "غياب", sumE: "إجازة",
    legP: "حاضر", legA: "غائب", legE: "إجازة",
    shE: "إ", countLbl: "الطلاب :", langTag: "ar"
  };

  const mName = J_MONTHS[jm - 1];
  const rawDates = monthDays(jy, jm);
  const days = rawDates.map(d => {
    const [gy, gm, gd] = parseISO(d.iso);
    const wd = new Date(gy, gm - 1, gd).getDay(); // 5 = Friday
    return { n: d.jd, iso: d.iso, isFri: wd === 5 };
  });
  const n = days.length, stu = cls.students || [];
  const rows = Math.max(20, stu.length), dayW = Math.min(5, 130 / n), rh = Math.min(6.4, 138 / rows), dense = rows > 30;
  const fixedW = [6, 32, 26, 14, 14], totW = [6.5, 6.5, 8.2, 8.3], notesW = 269 - 92 - 29.5 - n * dayW;
  const firstAtt = Object.keys(cls.att || {}).filter(d => Object.keys(cls.att[d] || {}).length > 0).sort()[0];
  const start = firstAtt ? (() => { const [y, m, d] = isoToJ(firstAtt); return y + " / " + String(m).padStart(2, "0") + " / " + String(d).padStart(2, "0"); })() : "";

  const P = 72 / 25.4, PT = 25.4 / 72, used = { r: {}, s: {}, b: {} };
  const pre = [], fills = [], marks = [], strokeBy = {}, texts = [];
  const C = {
    pri: "#123F7A", dk: "#0B2A57", gold: "#C9A227", goldL: "#F1D98A", goldD: "#3A2E05",
    ink: "#14202E", sub: "#3E4C5E", grid: "#D3DDEA", hdrLn: "#3A64A3",
    zebra: "#F4F7FC", idx: "#E3EBF7", off: "#FFF4D6", offH: "#C9A227", card: "#EEF3FA", cardLn: "#C5D3E6",
    gp: "#1B8A5A", ga: "#C8453B", gl: "#D08A12", gb: "#2D6CC0",
    tp: "#157A45", td: "#18477B", ta: "#C0392B", tl: "#A86A00",
    bp: "#DDF3E6", bd: "#DCEBFB", ba: "#FBE0DD", bl: "#FCEBC8"
  };
  const f2 = v => v.toFixed(2);
  const rgb = h => (parseInt(h.substr(1, 2), 16) / 255).toFixed(3) + " " + (parseInt(h.substr(3, 2), 16) / 255).toFixed(3) + " " + (parseInt(h.substr(5, 2), 16) / 255).toFixed(3);
  const u16 = s => { let h = "FEFF"; for (let i = 0; i < s.length; i++) h += ("000" + s.charCodeAt(i).toString(16)).slice(-4); return h; };
  const width = (s, pt, w, dir) => { const F = window.PPF[PP_FONTKEY[w]], u = ppShape(s, F, dir || "rtl"); let t = 0; u.forEach(x => { t += x.a; }); return t * pt * PT; };
  const txt = (s, x, y, pt, w, col, al, dir, maxW) => {
    if (s === "" || s == null) return 0; s = String(s);
    const key = PP_FONTKEY[w], F = window.PPF[key], u = ppShape(s, F, dir || "rtl");
    let wd = 0; u.forEach(q => { wd += q.a; }); wd *= pt * PT;
    if (maxW && wd > maxW) { const np = Math.max(pt * maxW / wd, pt * 0.55); wd = wd * np / pt; pt = np; }
    const xs = al === "right" ? x - wd : (al === "left" ? x : x - wd / 2);
    let off = 0; const fs = pt * PT, by = f2((210 - (y + fs * 0.30)) * P);
    u.forEach(q => { q.o = off; off += q.a; used[key][q.g] = 1; });
    const lg = u.slice().sort((p, q) => p.k - q.k), seg = []; let cur = null;
    lg.forEach(q => {
      if (q.ac) { cur = null; seg.push({ o: q.o, w: q.a, hex: ("0000" + q.g.toString(16)).slice(-4), ac: q.ac }); return; }
      if (cur && Math.abs(q.o - (cur.o + cur.w)) < 1e-6) { cur.hex += ("0000" + q.g.toString(16)).slice(-4); cur.w += q.a; }
      else { cur = { o: q.o, w: q.a, hex: ("0000" + q.g.toString(16)).slice(-4) }; seg.push(cur); }
    });
    let ops = rgb(col || C.ink) + " rg BT /F" + key + " " + f2(pt) + " Tf ";
    seg.forEach(s2 => {
      const t2 = "1 0 0 1 " + f2((xs + s2.o * fs) * P) + " " + by + " Tm <" + s2.hex + "> Tj ";
      ops += s2.ac ? "/Span <</ActualText <" + u16(s2.ac) + ">>> BDC " + t2 + "EMC " : t2;
    });
    texts.push(ops + "ET"); return wd;
  };
  const rect = (x, y, w, h) => f2(x * P) + " " + f2((210 - y - h) * P) + " " + f2(w * P) + " " + f2(h * P) + " re";
  const rr = (x, y, w, h, r) => {
    const X = x * P, Y = (210 - y - h) * P, W = w * P, H = h * P, R = Math.min(r * P, W / 2, H / 2), k = 0.5523 * R;
    const g = (a, b, c, d, e, f) => f2(a) + " " + f2(b) + " " + f2(c) + " " + f2(d) + " " + f2(e) + " " + f2(f) + " c ";
    return f2(X + R) + " " + f2(Y) + " m " + f2(X + W - R) + " " + f2(Y) + " l " + g(X + W - R + k, Y, X + W, Y + R - k, X + W, Y + R) +
      f2(X + W) + " " + f2(Y + H - R) + " l " + g(X + W, Y + H - R + k, X + W - R + k, Y + H, X + W - R, Y + H) +
      f2(X + R) + " " + f2(Y + H) + " l " + g(X + R - k, Y + H, X, Y + H - R + k, X, Y + H - R) +
      f2(X) + " " + f2(Y + R) + " l " + g(X, Y + R - k, X + R - k, Y, X + R, Y) + "h";
  };
  const fillR = (x, y, w, h, col) => fills.push(rgb(col) + " rg " + rect(x, y, w, h) + " f");
  const fillRR = (x, y, w, h, r, col) => fills.push(rgb(col) + " rg " + rr(x, y, w, h, r) + " f");
  const stk = (col, lw, op) => { const k = col + "|" + lw; (strokeBy[k] = strokeBy[k] || []).push(op + " S"); };
  const strokeRR = (x, y, w, h, r, col, lw) => stk(col, lw, rr(x, y, w, h, r));
  const cell = (x, y, w, h, fill, sc, lw) => { if (fill) fillR(x, y, w, h, fill); stk(sc || C.grid, lw || 0.15, rect(x, y, w, h)); };
  const mark = (kind, cx, cy, u, col, lw) => {
    const pt = (dx, dy) => f2((cx + dx * u) * P) + " " + f2((210 - (cy + dy * u)) * P);
    const path = kind === "p" ? pt(-1.05, 0.05) + " m " + pt(-0.3, 0.85) + " l " + pt(1.15, -0.95) + " l" : kind === "e" ? pt(-1,0)+" m "+pt(1,0)+" l" : pt(-0.85, -0.85) + " m " + pt(0.85, 0.85) + " l " + pt(-0.85, 0.85) + " m " + pt(0.85, -0.85) + " l";
    marks.push("q " + rgb(col) + " RG " + f2(lw * P) + " w 1 J 1 j " + path + " S Q");
  };
  const rateCol = p => p >= 80 ? C.tp : (p >= 60 ? C.tl : C.ta);

  // Header Banner (Navy + Concentric Lattice + Double Gold Bar)
  pre.push(rgb(C.pri) + " rg " + rect(0, 0, 297, 25) + " f");
  pre.push(rgb(C.dk) + " rg " + rect(0, 20.2, 297, 4.8) + " f");
  let lat = "q " + rect(0, 0, 297, 25) + " W n " + rgb("#1F4F93") + " RG " + f2(0.25 * P) + " w ";
  [0, 297].forEach(cx => { for (let ci = 1; ci <= 6; ci++) { const cr = ci * 6 + 4; lat += rr(cx - cr, 12.5 - cr, 2 * cr, 2 * cr, cr) + " S "; } });
  pre.push(lat + "Q");
  pre.push(rgb(C.gold) + " rg " + rect(0, 25, 297, 1.3) + " f");
  pre.push(rgb(C.goldL) + " rg " + rect(0, 26.9, 297, 0.3) + " f");

  // Month Gold Pill Badge (Left)
  fillRR(14, 8.2, 44, 9, 4.5, C.gold);
  txt(mName + " " + jy, 36, 12.7, 11.5, 700, C.goldD, "center", "rtl");

  // Logo Badge (Right)
  const logoObj = validLogo(inst.logo) ? {w:256,h:256,b:inst.logo.split(",")[1]} : (typeof PP_LOGO !== "undefined") ? PP_LOGO : null;
  if (logoObj) {
    const lgH = 15, lgW = lgH * logoObj.w / logoObj.h, bw = lgW + 3.4, bx = 283 - bw, bh = lgH + 3.4, by = (25 - bh) / 2;
    pre.push(rgb("#FFFFFF") + " rg " + rr(bx, by, bw, bh, 2.6) + " f");
    pre.push("q " + f2(lgW * P) + " 0 0 " + f2(lgH * P) + " " + f2((bx + 1.7) * P) + " " + f2((210 - by - 1.7 - lgH) * P) + " cm /Im1 Do Q");
    stk(C.gold, 0.35, rr(bx, by, bw, bh, 2.6));
  }

  // Title & Decorated Subtitle
  txt(L.title, 148.5, 11, 17.5, 700, "#FFFFFF", "center");
  const sbw = txt(L.sub, 148.5, 19, 11, 600, C.goldL, "center");
  const sbl = (x1, x2) => stk(C.gold, 0.25, f2(x1 * P) + " " + f2((210 - 19) * P) + " m " + f2(x2 * P) + " " + f2((210 - 19) * P) + " l");
  sbl(148.5 - sbw / 2 - 24, 148.5 - sbw / 2 - 4);
  sbl(148.5 + sbw / 2 + 4, 148.5 + sbw / 2 + 24);

  // 4 Gold-Accented Metadata Cards
  const my = 29.6, mh = 7.4, gap = 2.5, cw = (269 - 3 * gap) / 4;
  const metas = [[L.cls, [cls.name, isFa ? classModes[cls.mode] : ({online:"عن بعد",onsite:"حضوري"})[cls.mode]].filter(Boolean).join(" · ")], [L.time, cls.time || ""], [L.start, start], [L.teacher, cls.teacher || ""]];
  metas.forEach((m, i) => {
    const right = 283 - i * (cw + gap), x = right - cw;
    fillRR(x, my, cw, mh, 1.6, C.card); strokeRR(x, my, cw, mh, 1.6, C.cardLn, 0.2); fillRR(right - 1.7, my + 1.5, 0.8, mh - 3, 0.4, C.gold);
    const lw = txt(m[0] + " :", right - 3.8, my + mh / 2, 9, 700, C.pri, "right", "rtl");
    txt(m[1], right - 3.8 - lw - 1.8, my + mh / 2, 9.5, 600, C.ink, "right", "rtl", cw - 6.4 - lw - 1.8);
  });

  // Table Headers
  const T = 40, H1 = 5.6, R = 283;
  const widths = fixedW.concat(days.map(() => dayW), totW, [notesW]);
  const lefts = []; let cum = 0;
  widths.forEach(w => { lefts.push(R - cum - w); cum += w; });
  const nf = fixedW.length, i0 = nf, t0 = nf + n, ni = widths.length - 1, Wc = "#FFFFFF", HL = C.hdrLn;
  const hdrText = (s, x, y, w, h) => {
    if (width(s, 8, 700) > w - 1 && s.indexOf(" ") > 0) {
      const p = s.split(" ");
      txt(p[0], x + w / 2, y + h / 2 - 1.5, 7.5, 700, Wc, "center", "rtl", w - 0.8);
      txt(p.slice(1).join(" "), x + w / 2, y + h / 2 + 1.5, 7.5, 700, Wc, "center", "rtl", w - 0.8);
    } else txt(s, x + w / 2, y + h / 2, 8, 700, Wc, "center", "rtl", w - 0.8);
  };
  [L.idx, L.stuName, L.father, L.examNo, L.regNo].forEach((s, i) => { cell(lefts[i], T, widths[i], 2 * H1, C.pri, HL); hdrText(s, lefts[i], T, widths[i], 2 * H1); });
  cell(lefts[i0 + n - 1], T, n * dayW, H1, C.dk, HL);
  txt(L.daysPre + mName + " " + jy, lefts[i0 + n - 1] + n * dayW / 2, T + H1 / 2, 8, 700, Wc, "center", "rtl");
  days.forEach((d, i) => { const x = lefts[i0 + i]; cell(x, T + H1, dayW, H1, d.isFri ? C.offH : C.pri, HL); txt(String(d.n), x + dayW / 2, T + H1 * 1.5, 8, 700, d.isFri ? C.goldD : Wc, "center", "ltr"); });
  cell(lefts[t0 + 3], T, 29.5, H1, C.dk, HL); txt(L.sum, lefts[t0 + 3] + 29.5 / 2, T + H1 / 2, 8, 700, Wc, "center", "rtl");
  const tc = [C.gp, C.ga, C.gl, C.gb];
  [L.sumP, L.sumA, L.sumE, "%"].forEach((s, i) => { const x = lefts[t0 + i]; cell(x, T + H1, widths[t0 + i], H1, tc[i], HL); txt(s, x + widths[t0 + i] / 2, T + H1 * 1.5, 8, 700, Wc, "center", "rtl", widths[t0 + i] - 0.8); });
  cell(lefts[ni], T, notesW, 2 * H1, C.pri, HL); txt(L.notes, lefts[ni] + notesW / 2, T + H1, 8, 700, Wc, "center", "rtl", notesW - 0.8);

  // Table Body Rows
  const tp = dense ? 7.5 : 9, mp = dense ? 8 : 9.5, tcol = [C.tp, C.ta, C.tl];
  const bg = { p: C.bp, a: C.ba, e: C.bl }, fg = { p: C.tp, a: C.ta, e: C.tl }, sh = { e: L.shE };
  for (let r = 0; r < rows; r++) {
    const y = T + 2 * H1 + r * rh, cy = y + rh / 2, s = stu[r];
    const cn = s ? studentStats(s.id) : null;
    const any = cn && cn.marked > 0, p2 = any ? cn.rate : "";
    if (r % 2) fillR(14, y, 269, rh, C.zebra);
    cell(lefts[0], y, widths[0], rh, C.idx); txt(String(r + 1), lefts[0] + widths[0] / 2, cy, tp, 700, C.pri, "center", "ltr");
    cell(lefts[1], y, widths[1], rh); if (s) txt(s.name, lefts[1] + widths[1] - 1.2, cy, tp, 600, C.ink, "right", "rtl", widths[1] - 2.4);
    cell(lefts[2], y, widths[2], rh); if (s && s.father) txt(s.father, lefts[2] + widths[2] - 1.2, cy, tp, 400, C.sub, "right", "rtl", widths[2] - 2.4);
    cell(lefts[3], y, widths[3], rh); if (s && s.ex) txt(s.ex, lefts[3] + widths[3] / 2, cy, tp, 400, C.sub, "center", "rtl", widths[3] - 1);
    cell(lefts[4], y, widths[4], rh); if (s && s.reg) txt(s.reg, lefts[4] + widths[4] / 2, cy, tp, 400, C.sub, "center", "rtl", widths[4] - 1);
    days.forEach((d, i) => {
      const x = lefts[i0 + i], v = s && (cls.att[d.iso] || {})[s.id];
      cell(x, y, dayW, rh, d.isFri ? C.off : null);
      if (v && fg[v]) {
        if (v === "e") fillRR(x + 0.45, y + 0.5, dayW - 0.9, rh - 1, Math.min(1, (rh - 1) / 2), bg[v]);
        mark(v, x + dayW / 2, cy, Math.min(dayW, rh) * 0.21, fg[v], 0.5);
      }
    });
    [any ? cn.p : "", any ? cn.a : "", any ? cn.e : "", any ? p2 + "%" : ""].forEach((t, i) => {
      const x = lefts[t0 + i], w = widths[t0 + i];
      cell(x, y, w, rh, ["#F0F9F3", "#FDF1EF", "#FEF7E6", null][i]);
      if (t === "") return;
      if (i < 3) txt(String(t), x + w / 2, cy, tp, 700, tcol[i], "center", "ltr", w - 0.8);
      else {
        const bar = !dense && rh >= 5, col = rateCol(p2);
        txt(String(t), x + w / 2, bar ? cy - 0.55 : cy, tp, 700, col, "center", "ltr", w - 0.8);
        if (bar) {
          fillRR(x + 0.9, y + rh - 1.6, w - 1.8, 0.8, 0.4, "#DCE5F2");
          fillRR(x + 0.9, y + rh - 1.6, Math.max(0.8, (w - 1.8) * p2 / 100), 0.8, 0.4, col);
        }
      }
    });
    cell(lefts[ni], y, notesW, rh);
  }
  stk(C.pri, 0.45, rect(14, T, 269, 2 * H1 + rows * rh));

  // Official Footer: Legend Pills, Centered Student Count Pill, Signature Line & Gold/Navy Trim
  const fy = 201;
  stk(C.cardLn, 0.2, f2(14 * P) + " " + f2((210 - fy + 4.2) * P) + " m " + f2(283 * P) + " " + f2((210 - fy + 4.2) * P) + " l");
  let xc = 283;
  [["ح", C.tp, C.bp, L.legP], ["غ", C.ta, C.ba, L.legA], [L.shE, C.tl, C.bl, L.legE]].forEach(it => {
    fillRR(xc - 4.8, fy - 2.4, 4.8, 4.8, 1.2, it[2]);
    if (it[0] === "ح") mark("p", xc - 2.4, fy, 1.05, it[1], 0.5);
    else if (it[0] === "غ") mark("a", xc - 2.4, fy, 1.05, it[1], 0.5);
    else mark("e", xc - 2.4, fy, 1.05, it[1], 0.5);
    const w2 = txt(it[3], xc - 6.4, fy, 9, 400, C.sub, "right", "rtl");
    xc -= 6.4 + w2 + 5;
  });
  const cl = L.countLbl, cv = String(stu.length), pw = width(cl, 9, 700) + 1.8 + width(cv, 9.5, 700, "ltr") + 10;
  fillRR(148.5 - pw / 2, fy - 3.2, pw, 6.4, 3.2, C.card);
  strokeRR(148.5 - pw / 2, fy - 3.2, pw, 6.4, 3.2, C.cardLn, 0.2);
  const px = 148.5 + pw / 2 - 5, lw2 = txt(cl, px, fy, 9, 700, C.pri, "right", "rtl");
  txt(cv, px - lw2 - 1.8, fy, 9.5, 700, C.ink, "right", "ltr");
  pre.push(rgb(C.gold) + " rg " + rect(0, 206.6, 297, 0.7) + " f");
  pre.push(rgb(C.pri) + " rg " + rect(0, 207.3, 297, 2.7) + " f");
  const sw = txt(L.sign, 92, fy, 9, 600, C.sub, "right", "rtl");
  pre.push("q [0.8 2.4] 0 d " + rgb("#7F8FA6") + " RG 0.5 w " + f2(15 * P) + " " + f2((210 - fy - 1.6) * P) + " m " + f2((92 - sw - 2) * P) + " " + f2((210 - fy - 1.6) * P) + " l S Q");

  let sk = "";
  Object.keys(strokeBy).forEach(k => { const a = k.split("|"); sk += rgb(a[0]) + " RG " + f2(parseFloat(a[1]) * P) + " w 0 J 0 j\n" + strokeBy[k].join("\n") + "\n"; });
  const content = pre.join("\n") + "\n" + fills.join("\n") + "\n" + marks.join("\n") + "\n" + sk + texts.join("\n");

  return buildOfficialPdfBytes(content, used, `${L.title} — ${cls.name} (${mName} ${jy})`, logoObj, L.langTag);
}
