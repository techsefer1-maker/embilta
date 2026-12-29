const campaignForm = document.querySelector("#campaignForm");
const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


campaignForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const campaign = {
        customerName: document.querySelector("#customerName").value.trim(),
        phone: document.querySelector("#phone").value.trim(),
        businessName: document.querySelector("#businessName").value.trim(),
        platform: document.querySelector("#platform").value,
        objective: document.querySelector("#objective").value,
        budget: Number(document.querySelector("#budget").value),
        audience: document.querySelector("#audience").value.trim(),
        details: document.querySelector("#details").value.trim()
    };

    if (
        !campaign.customerName ||
        !campaign.phone ||
        !campaign.businessName ||
        !campaign.platform ||
        !campaign.objective ||
        campaign.budget <= 0 ||
        !campaign.audience
    ) {
        alert("Please complete all required fields.");
        return;
    }

    const { error } = await supabaseClient
    .from("campaign_requests")
    .insert([{
        customer_name: campaign.customerName,
        phone: campaign.phone,
        business_name: campaign.businessName,
        platform: campaign.platform,
        objective: campaign.objective,
        budget_etb: campaign.budget,
        audience: campaign.audience,
        details: campaign.details
    }]);

if (error) {
    console.error("Submission failed:", error.message);
    alert("Sorry! Your request could not be submitted. Please try again.");
    return;
}
    alert(
        "Thank you, " + campaign.customerName +
        "! Your campaign request has been prepared. Embilta will review it."
    );

    campaignForm.reset();
});
