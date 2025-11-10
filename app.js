// Payment Link Generator - Main Module
class PaymentLinkGenerator {
  constructor() {
    this.form = document.getElementById("payment-form");
    this.resultDiv = document.getElementById("result");
    this.btn = document.getElementById("create-btn");
    this.currentPaymentLink = "";
    this.init();
  }

  init() {
    if (!this.form || !this.resultDiv || !this.btn) {
      console.error("Required DOM elements not found");
      return;
    }
    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
  }

  async handleSubmit(e) {
    e.preventDefault();
    this.hideResult();
    this.setLoading(true);

    const formData = this.getFormData();

    if (!this.validateFormData(formData)) {
      return;
    }

    try {
      const paymentLink = await this.createPaymentLink(formData);
      this.currentPaymentLink = paymentLink;
      this.showSuccess(paymentLink, formData.customerName);
      this.setupShareButton(formData.customerName);
      this.scheduleRedirect(paymentLink);
    } catch (err) {
      this.showError(err.message);
    } finally {
      this.setLoading(false);
    }
  }

  getFormData() {
    return {
      customerName: this.form.customerName.value.trim(),
      amount: parseFloat(this.form.amount.value),
      orderId: `ORD-${Date.now()}`,
      currency: "EGP",
      description: `Payment for ${this.form.customerName.value.trim()}`,
    };
  }

  validateFormData(data) {
    if (!data.customerName) {
      this.showError("Please enter customer name");
      this.setLoading(false);
      return false;
    }
    if (!data.amount || data.amount <= 0) {
      this.showError("Please enter a valid amount");
      this.setLoading(false);
      return false;
    }
    return true;
  }

  async createPaymentLink(formData) {
    const API_BASE = "https://test-api.kashier.io/v2/payment-link";
    const response = await fetch(API_BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization:
          "4b6c4696344ece5d45024b614d8469df$6854f9f3cb01d3984b1cce9377182cbe7dd803e646dbfbc53e9ed93ac1e815b321dd62478071977987a4bb02fc049198",
      },
      body: JSON.stringify({
        customer: {
          name: formData.customerName,
        },
        customer: {
          name: formData.customerName,
        },
        totalAmount: formData.amount,
        description: "",
        isManualCapture: false,
        paymentType: "simple",
        currency: "EGP",
        state: "submitted",
      }),
    });
    // Read and consume the response from fetch
    // This is done later as well, but if you need to handle it here, you can do:

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Server error: ${response.status}`);
    }

    const data = await response.json();
    const paymentLinkId = data.data.paymentLinkId;

    if (!paymentLinkId) {
      throw new Error("Payment link not received from server");
    }
    console.log("paymentLinkId", paymentLinkId);
    return paymentLinkId;
  }

  showSuccess(paymentLinkId, customerName) {
    this.resultDiv.classList.remove("hidden");
    this.resultDiv.innerHTML = `
      <div class="success-message">✓ Payment link created successfully!</div>
      <div style="width: 100%;">
        <a href="https://checkouts.kashier.io/en/paymentLinkPage?ppLink=${paymentLinkId},test" target="_blank" rel="noopener" class="payment-link">https://checkouts.kashier.io/en/paymentLinkPage?ppLink=${paymentLinkId},test</a>
      </div>
      <button class="share-btn" id="share-btn">Share Link</button>
    `;
  }

  showError(message) {
    this.resultDiv.classList.remove("hidden");
    this.resultDiv.innerHTML = `<div class="error">${
      message || "Something went wrong. Please try again."
    }</div>`;
  }

  hideResult() {
    this.resultDiv.classList.add("hidden");
    this.resultDiv.innerHTML = "";
  }

  setLoading(isLoading) {
    this.btn.disabled = isLoading;
    this.btn.textContent = isLoading ? "Creating..." : "Create Payment Link";
  }

  setupShareButton(customerName) {
    const shareBtn = document.getElementById("share-btn");
    if (!shareBtn) return;

    shareBtn.addEventListener("click", async () => {
      await ShareService.share(this.currentPaymentLink, customerName);
    });
  }

  scheduleRedirect(paymentLink) {
    setTimeout(() => {
      window.location.href = paymentLink;
    }, 2000);
  }
}

// Share Service Module
class ShareService {
  static async share(paymentLink, customerName) {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Payment Link",
          text: `Payment link for ${customerName}`,
          url: paymentLink,
        });
        return;
      } catch (err) {
        // User cancelled or share failed, fallback to clipboard
      }
    }

    // Fallback to clipboard
    await this.copyToClipboard(paymentLink);
  }

  static async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      this.showCopyFeedback();
    } catch (err) {
      alert("Failed to copy link. Please copy manually.");
    }
  }

  static showCopyFeedback() {
    const shareBtn = document.getElementById("share-btn");
    if (!shareBtn) return;

    const originalText = shareBtn.textContent;
    shareBtn.textContent = "✓ Copied!";
    shareBtn.style.background = "#10b981";

    setTimeout(() => {
      shareBtn.textContent = originalText;
      shareBtn.style.background = "";
    }, 2000);
  }
}

// Initialize when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    new PaymentLinkGenerator();
  });
} else {
  new PaymentLinkGenerator();
}
