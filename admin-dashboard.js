
const adminClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

const campaignList = document.querySelector("#campaignList");
const campaignSearch = document.querySelector("#campaignSearch");
const statusFilter = document.querySelector("#statusFilter");
const refreshButton = document.querySelector("#refreshButton");
const requestCount = document.querySelector("#requestCount");
const logoutButton = document.querySelector("#logoutButton");
const totalRequests = document.querySelector("#totalRequests");
const pendingRequests = document.querySelector("#pendingRequests");
const approvedRequests = document.querySelector("#approvedRequests");

async function loadCampaigns() {
    const { data: sessionData } =
        await adminClient.auth.getSession();

    if (!sessionData.session) {
        window.location.href = "admin.html";
        return;
    }

    const { data: campaigns, error } = await adminClient
        .from("campaign_requests")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        requestCount.textContent = "Could not load requests.";
        console.error(error.message);
        return;
    }

    requestCount.textContent =
        campaigns.length + " campaign request(s)";
        totalRequests.textContent = campaigns.length;

pendingRequests.textContent = campaigns.filter(
    campaign => campaign.status === "pending"
).length;

approvedRequests.textContent = campaigns.filter(
    campaign => campaign.status === "approved"
).length;

    campaignList.replaceChildren();

    
campaigns.forEach(function (campaign) {
    const card = document.createElement("article");

    const heading = document.createElement("h3");
    heading.textContent = campaign.business_name;
    const customerHistory = campaigns.filter(
    item => item.phone === campaign.phone
);

const customerCount = document.createElement("p");

customerCount.textContent =
    "Customer's Total Requests: " + customerHistory.length;
    const customerApproved = customerHistory.filter(
    item => item.status === "approved"
).length;

const customerPending = customerHistory.filter(
    item => item.status === "pending"
).length;

const customerRejected = customerHistory.filter(
    item => item.status === "rejected"
).length;

const customerStatus = document.createElement("p");

customerStatus.textContent =
    "Approved: " + customerApproved +
    " | Pending: " + customerPending +
    " | Rejected: " + customerRejected;
    const submittedDate = document.createElement("p");

submittedDate.textContent =
    "Submitted: " + new Date(campaign.created_at).toLocaleString();

    const details = document.createElement("p");
    details.textContent =
        "Customer: " + campaign.customer_name +
        " | Phone: " + campaign.phone +
        " | Platform: " + campaign.platform +
        " | Budget: " + campaign.budget_etb + " ETB" +
        " | Objective: " + campaign.objective;

    const statusLabel = document.createElement("label");
    statusLabel.textContent = "Campaign status: ";

    const statusSelect = document.createElement("select");

    ["pending", "reviewing", "approved", "rejected", "completed"]
        .forEach(function (status) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent =
                status.charAt(0).toUpperCase() + status.slice(1);
            statusSelect.appendChild(option);
        });

    statusSelect.value = campaign.status;
    card.dataset.status = campaign.status;

    statusSelect.addEventListener("change", async function () {
        const { error } = await adminClient
            .from("campaign_requests")
            .update({ status: statusSelect.value })
            .eq("id", campaign.id);

        if (error) {
            alert("Could not update status: " + error.message);
            statusSelect.value = campaign.status;
            return;
        }

       campaign.status = statusSelect.value;
alert("Campaign status updated!");

await loadCampaigns();
    });

    const detailsButton = document.createElement("button");
detailsButton.textContent = "View Details";

const extraInfo = document.createElement("div");
extraInfo.style.display = "none";

extraInfo.style.whiteSpace = "pre-line";

extraInfo.textContent =
    "Target Audience: " + campaign.audience +
    "\nAdditional Details: " + (campaign.details || "None provided");
detailsButton.addEventListener("click", function () {
    if (extraInfo.style.display === "none") {
        extraInfo.style.display = "block";
        detailsButton.textContent = "Hide Details";
    } else {
        extraInfo.style.display = "none";
        detailsButton.textContent = "View Details";
    }
});
    statusLabel.appendChild(statusSelect);
   card.append(
    heading,
    submittedDate,
    customerCount,
    customerStatus,
    details,
    detailsButton,
    extraInfo,
    statusLabel
);
    campaignList.appendChild(card);
});

        
       
}

logoutButton.addEventListener("click", async function () {
    await adminClient.auth.signOut();
    window.location.href = "admin.html";
});

function applyCampaignFilters() {
    const searchTerm = campaignSearch.value.toLowerCase();
    const selectedStatus = statusFilter.value;

    const campaignCards = campaignList.querySelectorAll("article");

    campaignCards.forEach(function (card) {
        const cardText = card.textContent.toLowerCase();

        const matchesSearch = cardText.includes(searchTerm);

        const matchesStatus =
            selectedStatus === "all" ||
            card.dataset.status === selectedStatus;

        card.style.display =
            matchesSearch && matchesStatus ? "" : "none";
    });
}

campaignSearch.addEventListener("input", applyCampaignFilters);

statusFilter.addEventListener("change", applyCampaignFilters);

refreshButton.addEventListener("click", function () {
    loadCampaigns();
});
loadCampaigns();
