/**
 * TriPulse × Paddle config.
 * Client-side tokens are public by design; never put secret API keys here.
 *
 * Flip `TriPulsePaddleActive` to "live" only after:
 * 1) blmim.github.io is approved under Live → Website approval
 * 2) default payment link is set to pagesUrl
 * 3) account verification is completed (for real charges)
 */
const TriPulsePaddleEnvironments = {
  sandbox: {
    environment: "sandbox",
    sellerId: "slr_01m8nmfdtgs6zpnpej7ksy1yg2",
    sellerName: "Black Cap Studio",
    productId: "pro_01m8nq8dedznavze785eg58bhv",
    clientToken: "test_5abd6fce492656a24e8aa2a0039",
    pagesUrl: "https://blmim.github.io/pricing.html",
    entitlementsApiUrl: "",
    prices: {
      monthly: "pri_01m8nq8dp8tm814ehd2hswyzxw",
      annual: "pri_01m8nq8dy534886zxpf4r6tavv",
      lifetime: "pri_01m8nq8e7stxd7yq2k1c8eww47"
    },
    pricing: {
      monthly: "$9.99/mo",
      annual: "$59/yr",
      lifetime: "$89"
    },
    testCard: {
      number: "4242 4242 4242 4242",
      expiry: "Any future date",
      cvc: "Any 3 digits"
    }
  },
  live: {
    environment: "production",
    sellerId: "slr_01m8nm58m8fjq7mmwec37mxx46",
    sellerName: "Black Cap Studio",
    productId: "pro_01m8nsq8rrjd3tezmge595nd65",
    clientToken: "live_1d2f57df27dce060af4eecb88f6",
    pagesUrl: "https://blmim.github.io/pricing.html",
    entitlementsApiUrl: "https://tripulse-paddle-webhook.dynamic-stingray.workers.dev",
    prices: {
      monthly: "pri_01m8nsq926b89a6y42ndeh3x2v",
      annual: "pri_01m8nsq9bd9xj5a02nn8w9j8fs",
      lifetime: "pri_01m8nsq9mqh4bzk1hpatye65mb"
    },
    pricing: {
      monthly: "$9.99/mo",
      annual: "$59/yr",
      lifetime: "$89"
    },
    testCard: null
  }
};

/** Live: domain approved, default payment link set, verification completed */
const TriPulsePaddleActive = "live";

const TriPulsePaddleConfig = {
  active: TriPulsePaddleActive,
  ...TriPulsePaddleEnvironments[TriPulsePaddleActive],
  environments: TriPulsePaddleEnvironments
};

if (typeof globalThis !== "undefined") {
  globalThis.TriPulsePaddleEnvironments = TriPulsePaddleEnvironments;
  globalThis.TriPulsePaddleConfig = TriPulsePaddleConfig;
}
