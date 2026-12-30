
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const paymentForm = document.querySelector("#paymentForm");

const paymentCampaignId = new URLSearchParams(
    window.location.search
).get("campaign_id");

paymentForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const submitButton = paymentForm.querySelector(
        'button[type="submit"]'
    );

    const phone = document.querySelector("#customerPhone").value.trim();
    const amount = Number(
        document.querySelector("#paymentAmount").value
    );

    const method = document.querySelector(
        'input[name="paymentMethod"]:checked'
    )?.value;

    const receipt = document.querySelector("#receipt").files[0];

    const transactionReference = document.querySelector(
        "#transactionReference"
    ).value.trim();

    if (!paymentCampaignId) {
        alert("Campaign reference is missing. Please start from your campaign request.");
        return;
    }

    if (!receipt || !method || !phone || amount <= 0) {
        alert("Please complete all required fields.");
        return;
    }

    if (!["image/jpeg", "image/png"].includes(receipt.type)) {
        alert("Please upload a JPG or PNG image.");
        return;
    }

    if (receipt.size > 5 * 1024 * 1024) {
        alert("Your receipt must be smaller than 5 MB.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Uploading receipt...";

    try {
        const extension = receipt.type === "image/png" ? "png" : "jpg";

       const filePath =
    `${paymentCampaignId}/${crypto.randomUUID()}.${extension}`;

        const { error: uploadError } = await supabaseClient
            .storage
            .from("embilta-payment-receipts")
            .upload(filePath, receipt, {
                contentType: receipt.type,
                upsert: false
            });

        if (uploadError) throw uploadError;

        submitButton.textContent = "Submitting payment...";

        const { error: insertError } = await supabaseClient
            .from("payment_submissions")
            .insert([{
                campaign_id: campaignId,
                customer_phone: phone,
                amount_etb: amount,
                payment_method: method,
                transaction_reference: transactionReference || null,
                receipt_path: filePath,
                status: "pending"
            }]);

        if (insertError) throw insertError;

        paymentForm.innerHTML = `
            <section style="
                background: var(--panel);
                border: 1px solid var(--gold);
                border-radius: 18px;
                padding: 40px 25px;
                text-align: center;
                margin-top: 25px;
            ">
                <div style="font-size: 48px; margin-bottom: 15px;">
                    ✓
                </div>

                <h2 style="color: var(--gold); margin-bottom: 15px;">
                    Payment Proof Received!
                </h2>

                <p style="
                    color: var(--text);
                    line-height: 1.8;
                    font-size: 14px;
                ">
                    Thank you for submitting your payment proof.
                    Our Embilta team will review your transaction
                    and verify your payment.
                </p>

                <p style="
                    color: var(--muted);
                    font-size: 13px;
                    margin-top: 18px;
                    line-height: 1.7;
                ">
                    Your payment is currently pending verification.
                    We will contact you using your registered phone
                    number once the review is complete.
                </p>

                <a href="index.html" style="
                    display: inline-block;
                    margin-top: 25px;
                    padding: 14px 24px;
                    background: var(--gold);
                    color: #101827;
                    border-radius: 8px;
                    text-decoration: none;
                    font-weight: 750;
                ">
                    Return to Embilta Home
                </a>
            </section>
        `;

    } catch (error) {
        console.error("Payment submission error:", error);

        alert("Could not submit your payment proof: " + error.message);

        submitButton.disabled = false;
        submitButton.textContent = "Submit Payment for Verification ↗";
    }
});
