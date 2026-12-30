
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
        videoLink: document.querySelector("#videoLink").value.trim(),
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

    if (campaign.videoLink) {
        try {
            new URL(campaign.videoLink);
        } catch {
            alert("Please enter a valid video link.");
            return;
        }
    }

    const submitButton = campaignForm.querySelector(".submit-campaign");

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        const campaignId = crypto.randomUUID();

        const { error } = await supabaseClient
            .from("campaign_requests")
            .insert([{
                id: campaignId,
                customer_name: campaign.customerName,
                phone: campaign.phone,
                business_name: campaign.businessName,
                platform: campaign.platform,
                objective: campaign.objective,
                budget_etb: campaign.budget,
                audience: campaign.audience,
                video_link: campaign.videoLink || null,
                details: campaign.details
            }]);

        if (error) throw error;

        window.location.href =
            "payment.html?campaign_id=" +
            encodeURIComponent(campaignId);

    } catch (error) {
        console.error("Submission failed:", error);

        alert(
            "Sorry! Your request could not be submitted. " +
            error.message
        );

        submitButton.disabled = false;
        submitButton.textContent = "Submit Campaign Request ↗";
    }
});
