
// Paste your Stripe Payment Links between the quotes.
const STRIPE_LINKS = {
  sniply_monthly: "", sniply_annual: "", sniply_oneTime: "",     // £4.99, £39.99, £59.99
  trimble_monthly: "", trimble_annual: "", trimble_oneTime: "",  // £3.99, £31.99, £44.99
  daystack_monthly: "", daystack_annual: "", daystack_oneTime: "", // £3.99, £31.99, £44.99
  pass30: "",   // £9.99 one-off
  lifetime: ""  // £99.99 one-off
};

let errorCount = 0;
function report() {
  const el = document.getElementById("status");
  if (el) el.textContent = errorCount ? "Part of this page hit an error. Try reloading." : "✓ Page loaded with no script errors.";
}
function fail(e) { errorCount++; console.error(e); report(); }
window.addEventListener("error", e => fail(e.error || e.message));

document.addEventListener("DOMContentLoaded", () => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const safe = fn => { try { fn(); } catch (e) { fail(e); } };
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  let timer;
  const toast = text => {
    $("#toast").textContent = text;
    $("#toast").classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => $("#toast").classList.remove("show"), 3000);
  };

  safe(() => $$("[data-stage]").forEach(btn => btn.addEventListener("click", () => {
    $$("[data-stage]").forEach(b => b.setAttribute("aria-pressed", b === btn));
    $$("[data-panel]").forEach(p => p.hidden = p.dataset.panel !== btn.dataset.stage);
  })));

  safe(() => $$("[data-plan]").forEach(btn => btn.addEventListener("click", () => {
    const url = STRIPE_LINKS[btn.dataset.plan];
    if (url && url.startsWith("https://")) window.location.href = url;
    else toast("Checkout isn’t open yet.");
  })));

  safe(() => $$(".tier").forEach(card => {
    card.addEventListener("pointermove", e => {
      if (calm.matches || e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5;
      const y = (e.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(800px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => card.style.transform = "");
  }));

  const swap = (el, text) => {
    el.classList.add("out");
    setTimeout(() => { el.textContent = text; el.classList.remove("out"); }, 180);
  };
  safe(() => {
    const btn = $("#copy");
    btn?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("contact.sightie@gmail.com");
        btn.classList.add("on"); swap(btn.querySelector(".swap"), "Copied"); toast("Email address copied.");
        setTimeout(() => { btn.classList.remove("on"); swap(btn.querySelector(".swap"), "Copy email"); }, 2000);
      } catch { toast("Couldn’t copy. Select the address below instead."); }
    });
  });
  safe(() => $("#like")?.addEventListener("click", e => {
    const b = e.currentTarget, on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on);
    b.querySelector("span").textContent = on ? "Liked" : "Like";
  }));
  safe(() => {
    if (!$(".goo")) return;
    const g = $(".goo"), b = g.querySelector("button");
    b.addEventListener("click", () => b.setAttribute("aria-expanded", g.classList.toggle("open")));
  });
  safe(() => {
    if (!$(".dd")) return;
    const dd = $(".dd"), head = dd.querySelector("button");
    const set = open => { dd.classList.toggle("open", open); head.setAttribute("aria-expanded", open); };
    head.addEventListener("click", () => set(!dd.classList.contains("open")));
    $$(".menu button").forEach(o => o.addEventListener("click", () => {
      $("[name=topic]").value = head.querySelector("span").textContent = o.textContent;
      set(false); head.focus();
    }));
    document.addEventListener("click", e => { if (!dd.contains(e.target)) set(false); });
    dd.addEventListener("keydown", e => { if (e.key === "Escape") { set(false); head.focus(); } });
    $("#note").addEventListener("reset", () => { $("[name=topic]").value = head.querySelector("span").textContent = "Idea for Sniply"; });
  });
  safe(() => $("#wipe")?.addEventListener("click", () => {
    const area = $(".area");
    area.classList.add("dissolve");
    setTimeout(() => { $("#msg").value = ""; area.classList.remove("dissolve"); $("#msg").focus(); }, calm.matches ? 0 : 300);
  }));
  safe(() => $("#load")?.addEventListener("click", () => {
    const box = $("#skel");
    box.className = "skel load"; box.innerHTML = "<b></b><b></b><b></b>";
    setTimeout(() => { box.className = "skel reveal"; box.textContent = "There’s nothing to preview yet. Screens will appear here once Sniply is ready to show."; }, 900);
  }));
  safe(() => $$("[data-plan]").forEach(b => b.addEventListener("click", () => {
    const p = b.parentElement.querySelector(".price");
    p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop");
  })));
  safe(() => $$(".price").forEach(p => {
    const o = new IntersectionObserver(es => { if (es[0].isIntersecting) { p.classList.add("pop"); o.disconnect(); } });
    o.observe(p);
  }));

  safe(() => {
    if (!$("#note")) return;
    const form = $("#note"), f = form.elements, err = $("#err");
    const clearErrors = () => {
      err.textContent = "";
      [f.message, f.email].forEach(el => el.removeAttribute("aria-invalid"));
    };
    const reject = (el, text) => {
      err.textContent = text;
      el.setAttribute("aria-invalid", "true");
      el.focus();
      form.classList.remove("shake");
      void form.offsetWidth;
      form.classList.add("shake");
    };
    f.reply.addEventListener("change", () => $("#emailField").hidden = !f.reply.checked);
    form.addEventListener("input", clearErrors);
    form.addEventListener("reset", () => {
      clearErrors();
      $("#emailField").hidden = true;
      toast("Note cleared.");
    });
    form.addEventListener("submit", e => {
      e.preventDefault();
      clearErrors();
      const message = f.message.value.trim();
      if (message.length < 10) return reject(f.message, "Write at least 10 characters in your note.");
      if (f.reply.checked && (!f.email.value.trim() || !f.email.checkValidity()))
        return reject(f.email, "Enter a valid email so we can reply.");
      let body = message;
      if (f.name.value.trim()) body += "\n\nFrom: " + f.name.value.trim();
      if (f.reply.checked) body += "\nReply to: " + f.email.value.trim();
      window.location.href = "mailto:contact.sightie@gmail.com?subject=" +
        encodeURIComponent("Starbyted: " + f.topic.value) + "&body=" + encodeURIComponent(body);
      toast("Opening your email app.");
      swap(form.querySelector("[type=submit] .swap"), "Draft requested");
      $(".done").classList.add("show");
      setTimeout(() => { swap(form.querySelector("[type=submit] .swap"), "Open email draft"); $(".done").classList.remove("show"); }, 2500);
    });
  });

  safe(() => {
    let app = "sniply", period = "annual";
    const show = () => {
      const name = app[0].toUpperCase() + app.slice(1), sniply = app === "sniply";
      const [price, unit, note] = {
        monthly: [sniply ? "£4.99" : "£3.99", "a month", sniply ? "After a 7-day trial" : "Billed monthly"],
        annual: [sniply ? "£39.99" : "£31.99", "a year", "Save 33% compared with monthly"],
        oneTime: [sniply ? "£59.99" : "£44.99", "once", "Pay once, upfront"]
      }[period];
      $("#p1").textContent = price; $("#u1").textContent = unit; $("#n1").textContent = note;
      $("#b1").dataset.plan = app + "_" + period;
      $("#b1").textContent = "Get " + name + " Pro";
      $$("[data-app]").forEach(x => x.setAttribute("aria-pressed", x.dataset.app === app));
      $$("[data-period]").forEach(x => x.setAttribute("aria-pressed", x.dataset.period === period));
      const p = $("#p1"); p.classList.remove("pop"); void p.offsetWidth; p.classList.add("pop");
    };
    $$("[data-app]").forEach(x => x.addEventListener("click", () => { app = x.dataset.app; show(); }));
    $$("[data-period]").forEach(x => x.addEventListener("click", () => { period = x.dataset.period; show(); }));
  });

  report();
});
