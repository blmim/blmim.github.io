(() => {
  const cfg = globalThis.TriPulsePaddleConfig || {};
  const env = cfg.environment;
  const token = cfg.clientToken;
  const statusEl = document.getElementById("status");
  const tiersEl = document.getElementById("tiers");
  const params = new URLSearchParams(location.search);
  const extId = params.get("ext") || "";

  const TIERS = [
    {
      name: "Starter",
      description: "Free forever — live tracking on Gemini, ChatGPT & Claude.",
      features: ["Live HUD & turn stamps", "Basic Arena view", "Local-only privacy"],
      priceId: { month: null, year: null },
      free: true
    },
    {
      name: "Pro",
      description: "Unlock exports, billing, custom handle & Workspace Studio.",
      featured: true,
      features: [
        "Pause / resume & hourly billing",
        "Full export + client invoices",
        "Custom Arena handle & themes"
      ],
      priceId: {
        month: cfg.prices?.monthly || "",
        year: cfg.prices?.annual || ""
      }
    },
    {
      name: "Lifetime",
      description: "One-time Pro unlock — no renewals.",
      features: ["Everything in Pro", "Pay once", "Keep Pro without subscription"],
      priceId: {
        month: cfg.prices?.lifetime || "",
        year: cfg.prices?.lifetime || ""
      },
      lifetime: true
    }
  ];

  let interval = "month";
  let paddleReady = false;

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.className = kind ? `status ${kind}` : "status";
  }

  function failLoud(msg) {
    setStatus(msg, "error");
    throw new Error(msg);
  }

  if (!env) failLoud("Paddle environment missing in paddle-config.js");
  if (!token) failLoud("Paddle client token missing in paddle-config.js");
  if (env !== "sandbox" && env !== "production") {
    failLoud(`Unsupported Paddle environment: ${env}`);
  }
  if (typeof Paddle === "undefined") failLoud("Paddle.js failed to load");

  function priceIdFor(tier) {
    if (tier.free) return null;
    if (tier.lifetime) return tier.priceId.month || tier.priceId.year;
    return interval === "year" ? tier.priceId.year : tier.priceId.month;
  }

  function allPriceIds() {
    return [cfg.prices?.monthly, cfg.prices?.annual, cfg.prices?.lifetime].filter(
      Boolean
    );
  }

  async function previewMap() {
    const items = allPriceIds().map((priceId) => ({ quantity: 1, priceId }));
    const result = await Paddle.PricePreview({ items });
    const map = {};
    const lineItems = result?.data?.details?.lineItems || result?.details?.lineItems || [];
    lineItems.forEach((line) => {
      const id = line?.price?.id;
      const formatted = line?.formattedTotals?.total;
      if (id && formatted) map[id] = formatted;
    });
    return map;
  }

  function render(priceMap) {
    tiersEl.innerHTML = "";
    TIERS.forEach((tier) => {
      const priceId = priceIdFor(tier);
      const formatted = tier.free ? "$0" : priceMap[priceId] || "—";
      const suffix =
        tier.free || tier.lifetime
          ? ""
          : `<span> / ${interval === "year" ? "yr" : "mo"}</span>`;
      const card = document.createElement("article");
      card.className = `tier${tier.featured ? " featured" : ""}`;
      card.innerHTML = `
        <h2>${tier.name}</h2>
        <p class="desc">${tier.description}</p>
        <div class="price">${formatted}${suffix}</div>
        <ul>${tier.features.map((f) => `<li>${f}</li>`).join("")}</ul>
        <button type="button" ${tier.free ? "disabled" : ""}>
          ${tier.free ? "Included free" : "Subscribe"}
        </button>
      `;
      const btn = card.querySelector("button");
      if (!tier.free) {
        btn.addEventListener("click", () => openCheckout(priceId, tier.name));
      }
      tiersEl.appendChild(card);
    });
  }

  function welcomeUrl(plan) {
    const u = new URL("welcome.html", location.href);
    if (extId) u.searchParams.set("ext", extId);
    if (plan) u.searchParams.set("plan", plan);
    return u.toString();
  }

  function openCheckout(priceId, planName) {
    if (!paddleReady || !priceId) {
      setStatus("Checkout is not ready yet.", "error");
      return;
    }
    setStatus("Opening Paddle checkout…");
    Paddle.Checkout.open({
      items: [{ priceId, quantity: 1 }],
      settings: {
        displayMode: "overlay",
        variant: "one-page",
        theme: "dark",
        successUrl: welcomeUrl(planName)
      }
    });
  }

  document.querySelectorAll(".toggle").forEach((btn) => {
    btn.addEventListener("click", async () => {
      interval = btn.dataset.interval;
      document.querySelectorAll(".toggle").forEach((el) => {
        el.classList.toggle("active", el === btn);
      });
      try {
        render(await previewMap());
        setStatus("Prices updated for your location.");
      } catch (err) {
        setStatus(String(err?.message || err), "error");
      }
    });
  });

  if (env === "sandbox") Paddle.Environment.set("sandbox");
  Paddle.Initialize({
    token,
    eventCallback(event) {
      if (event?.name === "checkout.error") {
        setStatus(event?.data?.error?.message || "Checkout error.", "error");
      }
      if (event?.name === "checkout.completed") {
        setStatus("Payment completed — redirecting…", "ok");
      }
    }
  });
  paddleReady = true;

  previewMap()
    .then((map) => {
      render(map);
      setStatus("Localized prices ready. Subscribe opens one-page overlay checkout.");
    })
    .catch((err) => {
      const fallback = {};
      if (cfg.prices?.monthly) fallback[cfg.prices.monthly] = cfg.pricing?.monthly || "$9.99";
      if (cfg.prices?.annual) fallback[cfg.prices.annual] = cfg.pricing?.annual || "$59";
      if (cfg.prices?.lifetime) fallback[cfg.prices.lifetime] = cfg.pricing?.lifetime || "$89";
      render(fallback);
      setStatus(
        `Price preview unavailable (${err?.message || err}). Showing catalog amounts.`,
        "error"
      );
    });
})();
