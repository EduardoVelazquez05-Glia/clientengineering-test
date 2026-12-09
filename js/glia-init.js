const params = new URLSearchParams(window.location.search);
const idToken = params.get("idtoken") || sessionStorage.getItem("glia_idtoken");

// 1. Provide the token to Glia if the user is authenticated
if (idToken) {
  sessionStorage.setItem("glia_idtoken", idToken);
  window.getGliaContext = () => ({ idToken });
}

// 2. Swap header buttons to "Log Off" across all pages when authenticated
window.addEventListener("DOMContentLoaded", () => {
  if (!idToken) return;

  const navActions = document.querySelector(".nav-actions");
  if (!navActions) return;

  navActions.innerHTML = `<button type="button" id="logoff-btn" class="btn btn-outline">Log Off</button>`;

  document.getElementById("logoff-btn").addEventListener("click", () => {
    // Clear the stored JWT and remove Glia's auth context
    sessionStorage.removeItem("glia_idtoken");
    delete window.getGliaContext;

    // Reload the current page without any ?idtoken= query parameter
    // This restores the original Sign In & Open Account buttons and re-initializes Glia unauthenticated
    window.location.href = window.location.pathname;
  });
});


// 3. Initialize the Glia SDK
window.addEventListener("load", () => {
  if (window.sm) {
    sm.getApi({ version: "v1" })
      .then((glia) => {
        window.glia = glia;
        console.log(
          "%c Glia SDK Ready ",
          "background: #1e40af; color: white; padding: 4px; border-radius: 4px;"
        );

        // Listen for custom authentication commands sent by the operator's applet
        glia.addEventListener(glia.EVENTS.ENGAGEMENT_START, (engagement) => {
          engagement.addEventListener(engagement.EVENTS.CUSTOM_COMMAND, (customCommand) => {
            const props = customCommand && customCommand.properties;
            if (props && props.type === "GLIA_AUTH_TOKEN" && props.idToken) {
              // Prevent a reload loop if this token is already stored
              if (sessionStorage.getItem("glia_idtoken") === props.idToken) return;

              sessionStorage.setItem("glia_idtoken", props.idToken);
              window.getGliaContext = () => ({ idToken: props.idToken });
              window.location.reload();
            }
          });
        });
      })
      .catch((err) => {
        console.error("Glia initialization failed:", err);
      });
  }
});
