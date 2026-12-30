```javascript
const adminClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// CAMPAIGN ELEMENTS
const campaignList = document.querySelector("#campaignList");
const campaignSearch = document.querySelector("#campaignSearch");
const statusFilter = document.querySelector("#statusFilter");
const refreshButton = document.querySelector("#refreshButton");
const requestCount = document.querySelector("#requestCount");
const logoutButton = document.querySelector("#logoutButton");

const totalRequests = document.querySelector("#totalRequests");
const pendingRequests = document.querySelector("#pendingRequests");
const approvedRequests = document.querySelector("#approvedRequests");

// PAYMENT ELEMENTS
const paymentList = document.querySelector("#paymentList");
const paymentCount = document.querySelector("#paymentCount");
const refreshPaymentsButton = document.querySelector("#refreshPaymentsButton");
const paymentStatusFilter = document.querySelector("#paymentStatusFilter");

const pendingPayments = document.querySelector("#pendingPayments");
const verifiedPayments = document.querySelector("#verifiedPayments");
const rejectedPayments = document.querySelector("#rejectedPayments");

let allPayments = [];

// CHECK ADMIN SESSION
async function checkAdminSession() {
    const { data, error } = await adminClient.auth.getSession();

    if (error || !data.session) {
        window.location.href = "admin.html";
        return false;
    }

    return true;
}

// LOAD CAMPAIGNS
async function loadCampaigns() {
    if (!(await checkAdminSession())) return;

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
            statusSelect.disabled = true;

            const { error } = await adminClient
                .from("campaign_requests")
                .update({ status: statusSelect.value })
                .eq("id", campaign.id);

            if (error) {
                alert("Could not update status: " + error.message);
                statusSelect.value = campaign.status;
                statusSelect.disabled = false;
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
            "\nVideo Link: " + (campaign.video_link || "None provided") +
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

    applyCampaignFilters();
}

// CAMPAIGN SEARCH AND FILTER
function applyCampaignFilters() {
    const searchTerm = campaignSearch.value.toLowerCase();
    const selectedStatus = statusFilter.value;

    const campaignCards = campaignList.querySelectorAll("article");

    campaignCards.forEach(function (card) {
        const matchesSearch =
            card.textContent.toLowerCase().includes(searchTerm);

        const matchesStatus =
            selectedStatus === "all" ||
            card.dataset.status === selectedStatus;

        card.style.display =
            matchesSearch && matchesStatus ? "" : "none";
    });
}

// LOAD PAYMENTS
async function loadPayments() {
    if (!(await checkAdminSession())) return;

    paymentCount.textContent = "Loading...";
    paymentList.textContent = "Loading payment submissions...";

    const { data: payments, error } = await adminClient
        .from("payment_submissions")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        paymentCount.textContent = "Could not load payments.";
        paymentList.textContent = "Error: " + error.message;
        console.error("Payment loading error:", error);
        return;
    }

    allPayments = payments;

    paymentCount.textContent =
        payments.length + " payment submission(s)";

    pendingPayments.textContent = payments.filter(
        payment => payment.status === "pending"
    ).length;

    verifiedPayments.textContent = payments.filter(
        payment => payment.status === "verified"
    ).length;

    rejectedPayments.textContent = payments.filter(
        payment => payment.status === "rejected"
    ).length;

    displayPayments();
}

// DISPLAY PAYMENT CARDS
async function displayPayments() {
    paymentList.replaceChildren();

    const selectedStatus = paymentStatusFilter.value;

    const filteredPayments = allPayments.filter(function (payment) {
        return selectedStatus === "all" ||
            payment.status === selectedStatus;
    });

    if (filteredPayments.length === 0) {
        paymentList.textContent = "No payments found.";
        return;
    }

    for (const payment of filteredPayments) {
        const card = document.createElement("article");

        const heading = document.createElement("h3");
        heading.textContent =
            payment.campaign_requests?.business_name ||
            "Campaign payment";

        const customer = document.createElement("p");
        customer.textContent =
            "Customer: " +
            (payment.campaign_requests?.customer_name || "Unknown");

        const phone = document.createElement("p");
        phone.textContent = "Phone: " + payment.customer_phone;

        const amount = document.createElement("p");
        amount.textContent = "Amount: " + payment.amount_etb + " ETB";

        const method = document.createElement("p");
        method.textContent = "Payment method: " + payment.payment_method;

        const transaction = document.createElement("p");
        transaction.textContent =
            "Transaction reference: " +
            (payment.transaction_reference || "Not provided");

        const date = document.createElement("p");
        date.textContent =
            "Submitted: " + new Date(payment.created_at).toLocaleString();

        const status = document.createElement("p");
        status.textContent =
            "Payment status: " + payment.status.toUpperCase();

        // CREATE PRIVATE RECEIPT LINK
        const receiptLabel = document.createElement("p");
        receiptLabel.textContent = "Receipt: ";

        const receiptLink = document.createElement("a");
        receiptLink.textContent = "Loading receipt...";

        const { data: signedData, error: signedError } =
            await adminClient.storage
                .from("embilta-payment-receipts")
                .createSignedUrl(payment.receipt_path, 300);

        if (signedError) {
            receiptLink.textContent = "Could not open receipt";
            console.error("Receipt error:", signedError);
        } else {
            receiptLink.textContent = "View Receipt Screenshot";
            receiptLink.href = signedData.signedUrl;
            receiptLink.target = "_blank";
            receiptLink.rel = "noopener noreferrer";
        }

        receiptLabel.appendChild(receiptLink);

        // VERIFY AND REJECT BUTTONS
        const actions = document.createElement("div");

        const verifyButton = document.createElement("button");
        verifyButton.textContent = "Verify Payment";
        verifyButton.disabled = payment.status === "verified";

        const rejectButton = document.createElement("button");
        rejectButton.textContent = "Reject Payment";
        rejectButton.disabled = payment.status === "rejected";

        verifyButton.addEventListener("click", function () {
            updatePaymentStatus(payment.id, "verified");
        });

        rejectButton.addEventListener("click", function () {
            updatePaymentStatus(payment.id, "rejected");
        });

        actions.append(verifyButton, rejectButton);

        card.append(
            heading,
            customer,
            phone,
            amount,
            method,
            transaction,
            date,
            status,
            receiptLabel,
            actions
        );

        paymentList.appendChild(card);
    }
}

// UPDATE PAYMENT STATUS
async function updatePaymentStatus(paymentId, newStatus) {
    const confirmed = confirm(
        "Are you sure you want to mark this payment as " +
        newStatus.toUpperCase() + "?"
    );

    if (!confirmed) return;

    const { error } = await adminClient
        .from("payment_submissions")
        .update({ status: newStatus })
        .eq("id", paymentId);

    if (error) {
        alert("Could not update payment: " + error.message);
        console.error(error);
        return;
    }

    alert("Payment marked as " + newStatus.toUpperCase() + "!");

    await loadPayments();
}

// BUTTONS AND EVENTS
logoutButton.addEventListener("click", async function () {
    await adminClient.auth.signOut();
    window.location.href = "admin.html";
});

campaignSearch.addEventListener("input", applyCampaignFilters);
statusFilter.addEventListener("change", applyCampaignFilters);

refreshButton.addEventListener("click", loadCampaigns);
refreshPaymentsButton.addEventListener("click", loadPayments);

paymentStatusFilter.addEventListener("change", displayPayments);

// INITIAL LOAD
loadCampaigns();
loadPayments();
```