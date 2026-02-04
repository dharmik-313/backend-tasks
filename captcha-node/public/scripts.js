let loginTries = 0;
const MAX_TRIES = 5;

const form = document.getElementById("login-form");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginTries++;
  const token = grecaptcha.getResponse();

  const res = await fetch("/login", {
    method: "POST",
    body: JSON.stringify({
      token,
    }),
    headers: {
      "Content-Type": "application/json",
    },
  });
  const json = await res.json();

  if (!json.success) console.log(json);
});
