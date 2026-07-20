(async () => {
  const login = await fetch("http://localhost:3002/api/auth/sign-in/email", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "http://localhost:5173" },
    body: JSON.stringify({ email: "admin@test.com", password: "123456" })
  });
  const setCookie = typeof login.headers.getSetCookie === "function" ? login.headers.getSetCookie() : [];
  console.log("login status", login.status);
  console.log("set-cookie count", setCookie.length);
  setCookie.forEach((c) => console.log("cookie:", c.split(";")[0].slice(0, 100)));
  const body = await login.json();
  console.log("user", body.user?.email, body.user?.name);

  const cookieHeader = setCookie.map((c) => c.split(";")[0]).join("; ");
  const paths = ["/login", "/", "/org/udemy-test", "/org/udemy-test/dash"];
  for (const p of paths) {
    const t0 = Date.now();
    try {
      const r = await fetch("http://localhost:5173" + p, {
        headers: { Cookie: cookieHeader },
        redirect: "manual"
      });
      const text = await r.text();
      const title = (text.match(/<title>([^<]*)<\/title>/) || [])[1];
      const err = text.includes("Something went wrong") || text.includes("circular dependency");
      console.log(p, "->", r.status, "loc=" + (r.headers.get("location") || ""), "ms=" + (Date.now() - t0), "title=" + title, "err=" + err, "len=" + text.length);
    } catch (e) {
      console.log(p, "FAIL", e.message, "ms=" + (Date.now() - t0));
    }
  }

  const acc = await fetch("http://localhost:3002/account", {
    headers: { Cookie: cookieHeader, Origin: "http://localhost:5173" }
  });
  const accText = await acc.text();
  console.log("account", acc.status, accText.slice(0, 300));
})();
