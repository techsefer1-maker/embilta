const adminClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const loginForm = document.querySelector("#adminLoginForm");

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const email = document.querySelector("#adminEmail").value.trim();
    const password = document.querySelector("#adminPassword").value;
    const message = document.querySelector("#loginMessage");

    message.textContent = "Signing in...";

    const { data, error } = await adminClient.auth.signInWithPassword({
        email: email,
        password: password
    });

    if (error) {
        message.textContent = "Login failed. Check your email and password.";
        console.error(error.message);
        return;
    }

    window.location.href = "admin-dashboard.html";
});