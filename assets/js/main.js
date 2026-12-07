(function(){
  "use strict";
  var C = window.VTS_CONFIG || {};
  var d = document, body = d.body;

  /* mobile menu */
  var burger = d.querySelector(".burger"), menu = d.getElementById("menu");
  if (burger && menu) {
    burger.addEventListener("click", function(){
      var open = menu.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    menu.addEventListener("click", function(e){ if (e.target.closest("a")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded","false"); } });
  }

  /* reveal on scroll */
  var els = d.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(en){ en.forEach(function(x){ if (x.isIntersecting){ x.target.classList.add("in"); io.unobserve(x.target);} }); }, {rootMargin:"0px 0px -60px 0px"});
    els.forEach(function(el){ io.observe(el); });
  } else { els.forEach(function(el){ el.classList.add("in"); }); }

  var yr = d.getElementById("yr"); if (yr) yr.textContent = new Date().getFullYear();

  /* modal */
  var modal = d.getElementById("enquiry-modal"), lastFocus = null, KEY = "vts_enquiry_popup_seen";
  function store(k, v){ try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch(e){ return null; } }
  function openModal(){
    if (!modal || modal.classList.contains("open")) return;
    lastFocus = d.activeElement; modal.classList.add("open"); body.classList.add("lock");
    store(KEY, "1");
    var f = modal.querySelector("input:not([type=hidden]):not(.hp input)"); if (f) setTimeout(function(){ f.focus(); }, 60);
  }
  function closeModal(){
    if (!modal) return; modal.classList.remove("open"); body.classList.remove("lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  d.addEventListener("click", function(e){
    var t = e.target.closest("[data-enquiry]");
    if (t) { e.preventDefault(); openModal(); return; }
    if (e.target.closest("[data-close]") || e.target === modal) closeModal();
  });
  d.addEventListener("keydown", function(e){
    if (!modal || !modal.classList.contains("open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "Tab") {
      var f = modal.querySelectorAll("a[href],button:not([disabled]),input:not([type=hidden]),select,textarea");
      f = Array.prototype.filter.call(f, function(x){ return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && d.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && d.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  if (modal && body.getAttribute("data-autopopup") !== "off" && !store(KEY)) {
    var timer = setTimeout(openModal, C.POPUP_DELAY_MS || 8000);
    d.addEventListener("mouseout", function ex(e){
      if (!e.relatedTarget && e.clientY <= 0) { clearTimeout(timer); openModal(); d.removeEventListener("mouseout", ex); }
    });
  }
  if (location.hash === "#enquiry") openModal();

  /* forms */
  var MB = 1024 * 1024, OK_TYPES = ["image/jpeg","image/png","image/webp"];
  d.querySelectorAll("form.enquiry").forEach(function(form){
    var other = form.querySelector("[data-other-for]");
    var wsel = form.querySelector("select[name=waste_type]");
    if (wsel && other) {
      var sync = function(){ var on = wsel.value === "Other"; other.hidden = !on; var i = other.querySelector("input"); i.required = on; if (!on) i.value = ""; };
      wsel.addEventListener("change", sync); sync();
    }
    var fileIn = form.querySelector("input[type=file]"), thumbs = form.querySelector(".thumbs"), fname = form.querySelector(".drop-files");
    if (fileIn) fileIn.addEventListener("change", function(){
      thumbs.innerHTML = ""; var n = fileIn.files.length;
      fname.textContent = n ? n + " photo" + (n > 1 ? "s" : "") + " selected" : "";
      Array.prototype.slice.call(fileIn.files, 0, 8).forEach(function(file){
        if (OK_TYPES.indexOf(file.type) < 0) return;
        var img = d.createElement("img"); img.alt = file.name; img.width = 64; img.height = 64;
        img.src = URL.createObjectURL(file); thumbs.appendChild(img);
      });
      check(fileIn);
    });

    function setErr(el, msg){
      var f = el.closest(".field"); if (!f) return !msg;
      f.classList.toggle("invalid", !!msg);
      var e = f.querySelector(".err"); if (e) e.textContent = msg || "";
      el.setAttribute("aria-invalid", msg ? "true" : "false");
      return !msg;
    }
    function check(el){
      var v = (el.value || "").trim(), n = el.name, msg = "";
      if (el.type === "file") {
        var fs = el.files, total = 0;
        if (fs.length > (C.MAX_PHOTOS || 5)) msg = "Please attach up to " + (C.MAX_PHOTOS || 5) + " photos.";
        for (var i = 0; i < fs.length && !msg; i++) {
          total += fs[i].size;
          if (OK_TYPES.indexOf(fs[i].type) < 0) msg = "\u201c" + fs[i].name + "\u201d is not a JPG, PNG or WebP image.";
          else if (fs[i].size > (C.MAX_PHOTO_MB || 3) * MB) msg = "\u201c" + fs[i].name + "\u201d is larger than " + (C.MAX_PHOTO_MB || 3) + " MB.";
        }
        if (!msg && total > (C.MAX_TOTAL_MB || 10) * MB) msg = "Total photo size must stay under " + (C.MAX_TOTAL_MB || 10) + " MB.";
        return setErr(el, msg);
      }
      if (el.type === "checkbox") return setErr(el, el.required && !el.checked ? "Please accept to continue." : "");
      if (el.required && !v) msg = "This field is required.";
      else if (v && el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Please enter a valid email address.";
      else if (v && el.type === "tel" && !/^[+()\d\s-]{7,20}$/.test(v)) msg = "Please enter a valid phone number.";
      else if (v && el.type === "number" && (isNaN(+v) || +v <= 0)) msg = "Please enter a quantity above zero.";
      return setErr(el, msg);
    }
    form.querySelectorAll("input,select,textarea").forEach(function(el){
      if (el.type === "hidden" || el.closest(".hp")) return;
      el.addEventListener("blur", function(){ if (el.type !== "file") check(el); });
      el.addEventListener("input", function(){ if (el.closest(".invalid")) check(el); });
    });

    form.addEventListener("submit", function(e){
      var status = form.querySelector(".form-status"); status.className = "form-status";
      var ok = true, first = null;
      form.querySelectorAll("input,select,textarea").forEach(function(el){
        if (el.type === "hidden" || el.closest(".hp") || el.closest("[hidden]")) return;
        if (!check(el)) { ok = false; first = first || el; }
      });
      if (!ok) { e.preventDefault(); status.textContent = "Please check the highlighted fields."; status.className = "form-status show bad"; if (first) first.focus(); return; }
      if (form.querySelector(".hp input").value) { e.preventDefault(); return; }
      var to = (C.FORM_RECIPIENT || "").trim();
      if (!to) {
        e.preventDefault();
        status.innerHTML = "Thank you! Your details look perfect. Our online enquiry desk goes live very shortly, so please check back soon and send this form again. We look forward to hearing from you.";
        status.className = "form-status show info";
        return;
      }
      form.action = "https://formsubmit.co/" + encodeURIComponent(to);
      form.method = "POST"; form.enctype = "multipart/form-data";
      form.querySelector("[name=_next]").value = location.origin + "/thank-you/";
      form.querySelector("[name=_subject]").value = C.FORM_SUBJECT || "New supplier enquiry";
      form.querySelector("[name=page]").value = location.href;
      var btn = form.querySelector("[type=submit]"); btn.disabled = true; btn.textContent = "Sending your enquiry\u2026";
      status.textContent = "Uploading your details and photos securely, please keep this page open."; status.className = "form-status show info";
    });
  });
})();
