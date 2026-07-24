/* NewZone Fitness Club M-Pesa STK Push Checkout Simulator */

class MpesaPaymentGateway {
  constructor() {
    this.modal = document.getElementById("payment-modal");
    this.closeBtn = document.querySelector(".modal-close");
    
    // Step Elements
    this.stepForm = document.getElementById("payment-step-form");
    this.stepPhone = document.getElementById("payment-step-phone");
    this.stepSuccess = document.getElementById("payment-step-success");
    
    // Forms & Inputs
    this.phoneInput = document.getElementById("mpesa-phone");
    this.checkoutBtn = document.getElementById("checkout-submit-btn");
    
    // UI details inside modal
    this.itemNameEl = document.getElementById("modal-checkout-name");
    this.itemDetailEl = document.getElementById("modal-checkout-details");
    this.itemPriceEl = document.getElementById("modal-checkout-price");
    
    // STK Phone screen variables
    this.stkPhoneDisplay = document.getElementById("stk-phone-display");
    this.stkDesc = document.getElementById("stk-desc");
    this.stkPushEl = document.getElementById("stk-push-prompt");
    this.pinDots = document.querySelectorAll(".pin-dot");
    this.keypadButtons = document.querySelectorAll(".keypad-btn");
    this.stkCancelBtn = document.querySelector(".stk-btn-cancel");
    this.stkOkBtn = document.querySelector(".stk-btn-ok");
    
    // Success Receipt Elements
    this.receiptTxCode = document.getElementById("receipt-tx-code");
    this.receiptAmount = document.getElementById("receipt-amount");
    this.receiptPhone = document.getElementById("receipt-phone");
    this.receiptDate = document.getElementById("receipt-date");
    
    this.enteredPin = "";
    this.checkoutItem = null;
    
    this.init();
  }

  init() {
    if (this.closeBtn) {
      this.closeBtn.addEventListener("click", () => this.closeModal());
    }
    
    // Handle form submit to start STK Push
    if (this.checkoutBtn) {
      this.checkoutBtn.addEventListener("click", (e) => this.initiateStkPush(e));
    }
    
    // Handle phone keyboard inputs
    this.setupKeypad();
  }

  openModal() {
    // Check if an item is selected, otherwise load fallback
    this.checkoutItem = window.selectedCheckoutItem || {
      type: "membership",
      id: "premium",
      name: "VIP Elite Plan",
      details: "Unlimited access + Spa + Sauna",
      price: 8500,
      rawPrice: 8500
    };
    
    // Populate layout
    this.itemNameEl.textContent = this.checkoutItem.name;
    this.itemDetailEl.textContent = this.checkoutItem.details;
    this.itemPriceEl.textContent = `KES ${this.checkoutItem.price.toLocaleString()}`;
    
    // Reset steps
    this.stepForm.classList.add("active");
    this.stepPhone.classList.remove("active");
    this.stepSuccess.classList.remove("active");
    this.enteredPin = "";
    this.updatePinDots();
    
    this.modal.classList.add("active");
  }

  closeModal() {
    this.modal.classList.remove("active");
  }

  initiateStkPush(e) {
    e.preventDefault();
    
    const phone = this.phoneInput.value.trim();
    if (!phone) {
      alert("Please enter a valid M-Pesa phone number");
      return;
    }
    
    // Validate Kenyan number structure (e.g. 0712345678 or 0112345678 or +254...)
    let formattedPhone = phone;
    if (phone.startsWith("0")) {
      formattedPhone = "+254 " + phone.substring(1);
    } else if (phone.startsWith("254")) {
      formattedPhone = "+" + phone;
    }
    
    // Transition to phone screen view
    this.stepForm.classList.remove("active");
    this.stepPhone.classList.add("active");
    
    // Setup phone screen detail text
    this.stkPhoneDisplay.textContent = formattedPhone;
    this.stkDesc.textContent = `Do you want to pay KES ${this.checkoutItem.price.toLocaleString()} to NEWZONE FITNESS CLUB? Enter Safaricom M-PESA PIN to authorize.`;
    this.enteredPin = "";
    this.updatePinDots();
  }

  setupKeypad() {
    this.keypadButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.key;
        if (val === "clear") {
          this.enteredPin = "";
        } else {
          if (this.enteredPin.length < 4) {
            this.enteredPin += val;
          }
        }
        this.updatePinDots();
      });
    });
    
    if (this.stkCancelBtn) {
      this.stkCancelBtn.addEventListener("click", () => {
        alert("Transaction Cancelled by User");
        this.closeModal();
      });
    }
    
    if (this.stkOkBtn) {
      this.stkOkBtn.addEventListener("click", () => this.processPayment());
    }
  }

  updatePinDots() {
    this.pinDots.forEach((dot, idx) => {
      if (idx < this.enteredPin.length) {
        dot.classList.add("filled");
      } else {
        dot.classList.remove("filled");
      }
    });
  }

  processPayment() {
    if (this.enteredPin.length < 4) {
      alert("Please enter your 4-digit M-Pesa PIN");
      return;
    }
    
    // Hide the prompt container on mockup, display spinner inside modal
    this.stkPushEl.style.display = "none";
    
    // Insert dynamic spinner container on top of phone view inside modal
    const originalPhoneContent = this.stepPhone.innerHTML;
    this.stepPhone.innerHTML = `
      <div class="status-spinner-container">
        <div class="spinner"></div>
        <h4 style="margin-bottom: 0.5rem;">Authenticating M-Pesa Transaction</h4>
        <p style="color: var(--text-secondary); font-size: 0.85rem;">Verifying PIN and checking wallet balance...</p>
      </div>
    `;
    
    // Mock processing timeout (2 seconds)
    setTimeout(() => {
      // Restore phone screen structure for next time
      this.stepPhone.innerHTML = originalPhoneContent;
      
      // Update data and go to Success step
      this.stepPhone.classList.remove("active");
      this.stepSuccess.classList.add("active");
      
      // Generate transaction details
      const txCode = "PKJ" + Math.floor(100000 + Math.random() * 900000).toString() + "H9S";
      const dateStr = new Date().toLocaleString("en-KE", { timeZone: "Africa/Nairobi" });
      
      this.receiptTxCode.textContent = txCode;
      this.receiptAmount.textContent = `KES ${this.checkoutItem.price.toLocaleString()}.00`;
      this.receiptPhone.textContent = this.phoneInput.value;
      this.receiptDate.textContent = dateStr;
      
      // Execute the callback actions based on checkoutItem type
      if (this.checkoutItem.type === "class_booking") {
        if (window.scheduler) {
          window.scheduler.confirmBooking(this.checkoutItem.id);
        }
      }
      
      // Record transaction into the admin panel state
      if (window.adminDashboard) {
        window.adminDashboard.addTransaction({
          code: txCode,
          item: this.checkoutItem.name,
          phone: this.phoneInput.value,
          amount: this.checkoutItem.price,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }
      
    }, 2500);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.paymentGateway = new MpesaPaymentGateway();
});
