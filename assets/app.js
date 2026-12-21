(function(){
  var KEY = 'osha-cart-v1';
  var WA  = '201015777945';

  function read(){
    try { var v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; }
    catch(e){ return []; }
  }
  function write(items){
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch(e){}
    paintBadge(items);
  }
  function count(items){
    return (items||read()).reduce(function(n,i){ return n + (parseInt(i.qty,10)||0); }, 0);
  }
  function paintBadge(items){
    var n = count(items);
    document.querySelectorAll('.cart-count').forEach(function(el){
      el.textContent = n;
      el.setAttribute('data-n', String(n));
    });
  }
  function add(item, qty){
    qty = Math.max(1, parseInt(qty,10)||1);
    var items = read();
    var found = items.filter(function(i){ return i.model === item.model; })[0];
    if (found) { found.qty = (parseInt(found.qty,10)||0) + qty; }
    else { items.push({model:item.model, name:item.name||'', brand:item.brand||'', img:item.img||'', url:item.url||'', qty:qty}); }
    write(items);
    toast('اتضاف للسلة: ' + item.model);
  }
  function setQty(model, qty){
    var items = read();
    qty = parseInt(qty,10)||0;
    items = items.map(function(i){ if(i.model===model){ i.qty = Math.max(1, qty); } return i; });
    write(items);
  }
  function remove(model){
    write(read().filter(function(i){ return i.model !== model; }));
  }
  var tmr;
  function toast(msg){
    var el = document.querySelector('.toast');
    if(!el){ el = document.createElement('div'); el.className='toast'; document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('show');
    clearTimeout(tmr); tmr = setTimeout(function(){ el.classList.remove('show'); }, 2200);
  }

  /* add-to-cart buttons anywhere */
  document.addEventListener('click', function(ev){
    var b = ev.target.closest('[data-add]');
    if(!b) return;
    ev.preventDefault();
    var item;
    try { item = JSON.parse(b.getAttribute('data-add')); } catch(e){ return; }
    var qtyEl = document.getElementById('qty');
    add(item, qtyEl ? qtyEl.value : 1);
  });

  /* ---------- cart page ---------- */
  function renderCart(){
    var list = document.getElementById('cart-list');
    if(!list) return;
    var items = read();
    var summary = document.getElementById('cart-summary');
    var empty = document.getElementById('cart-empty');
    var wrapEl = document.getElementById('cart-body');

    if(!items.length){
      if(wrapEl) wrapEl.style.display = 'none';
      if(empty) empty.style.display = 'block';
      return;
    }
    if(wrapEl) wrapEl.style.display = '';
    if(empty) empty.style.display = 'none';

    list.innerHTML = items.map(function(i){
      var glyph = '<span class="thumb-ph"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="14" width="40" height="24" rx="4"/><path d="M16 14l3-4h10l3 4"/><circle cx="24" cy="26" r="7"/></svg></span>';
      var thumb = glyph + (i.img ? '<img src="' + i.img + '" alt="" onerror="this.remove()">' : '');
      return '<div class="cart-row">' +
        '<div class="cart-thumb">' + thumb + '</div>' +
        '<div><div class="cart-title">' + i.model + '</div>' +
          '<div class="cart-sub">' + (i.name || '') + (i.brand ? ' — ' + i.brand : '') + '</div></div>' +
        '<div class="cart-controls">' +
          '<div class="qty"><button type="button" data-dec="' + i.model + '">−</button>' +
          '<input type="text" inputmode="numeric" value="' + i.qty + '" data-qty="' + i.model + '">' +
          '<button type="button" data-inc="' + i.model + '">+</button></div>' +
          '<button type="button" class="rm" data-rm="' + i.model + '" title="احذف">✕</button>' +
        '</div></div>';
    }).join('');

    var totalQty = count(items);
    var set = function(id, v){ var el = document.getElementById(id); if(el) el.textContent = v; };
    set('sum-models', items.length);
    set('sum-qty', totalQty);
  }

  document.addEventListener('click', function(ev){
    var inc = ev.target.closest('[data-inc]'), dec = ev.target.closest('[data-dec]'), rm = ev.target.closest('[data-rm]');
    if(inc){ var m = inc.getAttribute('data-inc'); var cur = read().filter(function(i){return i.model===m;})[0]; setQty(m, (parseInt(cur.qty,10)||1)+1); renderCart(); }
    if(dec){ var m2 = dec.getAttribute('data-dec'); var cur2 = read().filter(function(i){return i.model===m2;})[0]; if(cur2 && cur2.qty>1){ setQty(m2, cur2.qty-1); renderCart(); } }
    if(rm){ remove(rm.getAttribute('data-rm')); renderCart(); }
  });
  document.addEventListener('change', function(ev){
    var q = ev.target.closest('[data-qty]');
    if(q){ setQty(q.getAttribute('data-qty'), q.value); renderCart(); }
  });

  /* ---------- whatsapp ---------- */
  function buildMessage(){
    var items = read();
    var nameEl = document.getElementById('cust-name');
    var noteEl = document.getElementById('cust-note');
    var name = nameEl ? nameEl.value.trim() : '';
    var note = noteEl ? noteEl.value.trim() : '';
    var lines = ['طلب عرض سعر — أوشا تريد', ''];
    if(name) lines.push('الاسم: ' + name);
    lines.push('عدد الأصناف: ' + items.length + ' — إجمالي القطع: ' + count(items));
    lines.push('');
    items.forEach(function(i, n){
      lines.push((n+1) + ') ' + i.model + ' — الكمية: ' + i.qty);
    });
    if(note){ lines.push(''); lines.push('ملاحظات: ' + note); }
    lines.push('');
    lines.push('(الأسعار عند الطلب — من موقع أوشا تريد)');
    return lines.join('\n');
  }
  document.addEventListener('click', function(ev){
    var b = ev.target.closest('#send-wa');
    if(!b) return;
    ev.preventDefault();
    if(!read().length){ toast('السلة فاضية — ضيف موديل الأول'); return; }
    var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(buildMessage());
    window.open(url, '_blank');
  });

  document.addEventListener('DOMContentLoaded', function(){
    paintBadge();
    renderCart();
  });
  if(document.readyState !== 'loading'){ paintBadge(); renderCart(); }
})();
