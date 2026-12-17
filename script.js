
// Paste your Stripe Payment Links between the quotes.
const STRIPE_LINKS = {
  monthly: "",   // £4.99/month, set the 7-day trial in Stripe
  annual: "",    // £39.99/year
  oneTime: ""    // £59.99 one-time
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
    const range = $("#months");
    if (!range) return;
    const update = () => {
      const m = Number(range.value);
      const cost = { monthly: m * 4.99, annual: Math.ceil(m / 12) * 39.99, oneTime: 59.99 };
      const keys = Object.keys(cost);
      const best = keys.reduce((a, b) => cost[b] < cost[a] ? b : a);
      const max = Math.max(...Object.values(cost));
      const label = m + (m === 1 ? " month" : " months");
      $("#span").textContent = label;
      keys.forEach(k => {
        const row = $(`[data-row=${k}]`);
        row.classList.toggle("best", k === best);
        row.querySelector("b").style.width = (cost[k] / max * 100) + "%";
        row.querySelector("output").textContent = "£" + cost[k].toFixed(2);
        const c = $(`[data-card=${k}]`);
        c.classList.toggle("best", k === best);
        c.querySelector(".badge").textContent = k === best ? "Cheapest for you" : "Our pick";
      });
      const name = { monthly: "Monthly", annual: "Annual", oneTime: "One-time" }[best];
      $("#verdict").textContent = `${name} costs least for ${label}, at £${cost[best].toFixed(2)} in total. Annual is counted in full years.`;
    };
    range.addEventListener("input", update);
    update();
  });

  report();
});
