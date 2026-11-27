const params = new URLSearchParams(window.location.search);
const idToken = params.get("idtoken") || sessionStorage.getItem("glia_idtoken");

if (idToken) {
  sessionStorage.setItem("glia_idtoken", idToken);
  window.getGliaContext = () => ({ idToken });
}

window.addEventListener("load", () => {
  if (window.sm) {
    sm.getApi({ version: "v1" })
      .then((glia) => {
        window.glia = glia;
        console.log("%c Glia SDK Ready ", "background: #1e40af; color: white; padding: 4px; border-radius: 4px;");
      })
      .catch((err) => {
        console.error("Glia initialization failed:", err);
      });
  }
});
