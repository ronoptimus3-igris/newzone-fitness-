/* NewZone Fitness Club App Orchestrator & State Management */

class AdminDashboardState {
  constructor() {
    this.totalRevenue = 245000;
    this.totalBookings = 42;
    this.activeMembers = 188;
    this.leadsList = [
      { name: "John Kipchoge", email: "john.kip@gmail.com", phone: "0711223344", goal: "weight-loss", date: "09:45 AM" },
      { name: "Sarah Wambui", email: "sarahw@outlook.com", phone: "0722334455", goal: "strength", date: "11:15 AM" }
    ];
    this.transactions = [
      { code: "PKJ49281H9S", item: "VIP Elite Plan", phone: "0722334455", amount: 12000, time: "11:15 AM" },
      { code: "PKJ20485H9S", item: "Morning Blast HIIT", phone: "0711223344", amount: 1500, time: "09:45 AM" }
    ];
    
    this.init();
  }

  init() {
    this.renderStats();
    this.renderTables();
  }

  incrementBookings() {
    this.totalBookings++;
    this.renderStats();
  }

  addLead(lead) {
    this.leadsList.unshift(lead);
    this.activeMembers++;
    this.renderStats();
    this.renderTables();
  }

  addTransaction(tx) {
    this.transactions.unshift(tx);
    this.totalRevenue += tx.amount;
    this.renderStats();
    this.renderTables();
  }

  renderStats() {
    const revEl = document.getElementById("admin-stat-revenue");
    const bookEl = document.getElementById("admin-stat-bookings");
    const memEl = document.getElementById("admin-stat-members");
    const leadEl = document.getElementById("admin-stat-leads");
    
    if (revEl) revEl.textContent = `KES ${this.totalRevenue.toLocaleString()}`;
    if (bookEl) bookEl.textContent = this.totalBookings;
    if (memEl) memEl.textContent = this.activeMembers;
    if (leadEl) leadEl.textContent = this.leadsList.length;
  }

  renderTables() {
    const txBody = document.getElementById("admin-tx-table-body");
    const leadBody = document.getElementById("admin-lead-table-body");
    
    if (txBody) {
      txBody.innerHTML = this.transactions.map(tx => `
        <tr>
          <td><strong style="color:var(--accent-cyan); font-family:monospace;">${tx.code}</strong></td>
          <td>${tx.item}</td>
          <td>${tx.phone}</td>
          <td style="color:var(--accent-neon); font-weight:700;">KES ${tx.amount.toLocaleString()}</td>
          <td>${tx.time}</td>
          <td><span class="badge-status active">Success</span></td>
        </tr>
      `).join("");
    }
    
    if (leadBody) {
      leadBody.innerHTML = this.leadsList.map(lead => `
        <tr>
          <td><strong>${lead.name}</strong></td>
          <td>${lead.email}</td>
          <td>${lead.phone}</td>
          <td><span class="class-tag" style="font-size:0.7rem; padding: 0.1rem 0.4rem;">${lead.goal}</span></td>
          <td>${lead.date}</td>
          <td><span class="badge-status pending">Follow Up</span></td>
        </tr>
      `).join("");
    }
  }
}

class AppOrchestrator {
  constructor() {
    this.header = document.querySelector("header");
    this.menuToggle = document.querySelector(".menu-toggle");
    this.nav = document.querySelector("nav");
    this.navLinks = document.querySelectorAll("nav a");
    
    // Membership selection state
    this.basePlans = document.querySelectorAll("input[name='membership-tier']");
    this.addons = document.querySelectorAll(".addon-checkbox");
    
    this.checkoutBtn = document.getElementById("membership-checkout-btn");
    
    // View state panels
    this.mainWebsite = document.getElementById("main-website-content");
    this.adminDashboardEl = document.getElementById("admin-dashboard-view");
    this.adminToggleBtn = document.getElementById("admin-toggle-badge");
    
    this.init();
  }

  init() {
    // Scroll header styles
    window.addEventListener("scroll", () => {
      if (window.scrollY > 50) {
        this.header.classList.add("scrolled");
      } else {
        this.header.classList.remove("scrolled");
      }
    });

    // Mobile nav toggle
    if (this.menuToggle) {
      this.menuToggle.addEventListener("click", () => {
        this.nav.classList.toggle("active");
        const isOpen = this.nav.classList.contains("active");
        this.menuToggle.innerHTML = isOpen ? "✕" : "☰";
      });
    }

    // Scroll active link styling & click navigation
    this.navLinks.forEach(link => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        
        // If in admin dashboard mode, turn it off first
        if (this.adminDashboardEl.classList.contains("active")) {
          this.toggleAdminDashboard();
        }

        const targetId = link.getAttribute("href");
        const targetSection = document.querySelector(targetId);
        
        if (targetSection) {
          this.nav.classList.remove("active");
          if (this.menuToggle) this.menuToggle.innerHTML = "☰";
          
          window.scrollTo({
            top: targetSection.offsetTop - 80,
            behavior: "smooth"
          });
        }
      });
    });

    // Setup Membership pricing calculator triggers
    this.basePlans.forEach(radio => {
      radio.addEventListener("change", () => this.updatePricingSummary());
      // Handle card wrapper click
      const card = radio.closest(".plan-option");
      if (card) {
        card.addEventListener("click", () => {
          radio.checked = true;
          this.basePlans.forEach(r => r.closest(".plan-option").classList.remove("selected"));
          card.classList.add("selected");
          this.updatePricingSummary();
        });
      }
    });

    this.addons.forEach(checkbox => {
      checkbox.addEventListener("change", () => this.updatePricingSummary());
      // Handle card wrapper click
      const card = checkbox.closest(".addon-card");
      if (card) {
        card.addEventListener("click", (e) => {
          if (e.target !== checkbox) {
            checkbox.checked = !checkbox.checked;
          }
          card.classList.toggle("active", checkbox.checked);
          this.updatePricingSummary();
        });
      }
    });

    // Initialize pricing calculation once
    this.updatePricingSummary();

    // Membership checkout button
    if (this.checkoutBtn) {
      this.checkoutBtn.addEventListener("click", () => this.triggerMembershipCheckout());
    }

    // Secret Admin Panel Toggle
    if (this.adminToggleBtn) {
      this.adminToggleBtn.addEventListener("click", () => this.toggleAdminDashboard());
    }
  }

  updatePricingSummary() {
    const summaryList = document.getElementById("summary-items-list");
    const summaryTotalEl = document.getElementById("summary-total-price");
    if (!summaryList || !summaryTotalEl) return;

    let total = 0;
    let listHTML = "";

    // 1. Get Base Plan
    let selectedPlan = "Standard Core Plan";
    let planPrice = 4500;
    
    this.basePlans.forEach(radio => {
      if (radio.checked) {
        selectedPlan = radio.dataset.name;
        planPrice = parseInt(radio.value);
      }
    });
    
    total += planPrice;
    listHTML += `
      <div class="summary-item">
        <span>${selectedPlan}</span>
        <span>KES ${planPrice.toLocaleString()}</span>
      </div>
    `;

    // 2. Get Selected Addons
    this.addons.forEach(chk => {
      if (chk.checked) {
        const name = chk.dataset.name;
        const price = parseInt(chk.value);
        total += price;
        
        listHTML += `
          <div class="summary-item">
            <span>+ ${name}</span>
            <span>KES ${price.toLocaleString()}</span>
          </div>
        `;
      }
    });

    // Update list & total UI
    summaryList.innerHTML = listHTML;
    summaryTotalEl.textContent = `KES ${total.toLocaleString()}`;
    
    // Save current details to local object state
    this.currentMembershipPrice = total;
    this.currentMembershipName = selectedPlan;
    this.currentMembershipDetails = Array.from(this.addons)
      .filter(c => c.checked)
      .map(c => c.dataset.name)
      .join(", ") || "No add-ons selected";
  }

  triggerMembershipCheckout() {
    window.selectedCheckoutItem = {
      type: "membership_signup",
      id: "custom_pack",
      name: this.currentMembershipName,
      details: this.currentMembershipDetails,
      price: this.currentMembershipPrice,
      rawPrice: this.currentMembershipPrice
    };
    
    if (window.paymentGateway) {
      window.paymentGateway.openModal();
    }
  }

  toggleAdminDashboard() {
    const isDashboardActive = this.adminDashboardEl.classList.contains("active");
    
    if (isDashboardActive) {
      // Switch back to Main website view
      this.adminDashboardEl.classList.remove("active");
      this.mainWebsite.style.display = "block";
      this.adminToggleBtn.classList.remove("dashboard-active");
      this.adminToggleBtn.querySelector("span:last-child").textContent = "Admin Demo View";
      
      // Reset window scroll to header
      window.scrollTo(0, 0);
    } else {
      // Switch to Admin dashboard view
      this.mainWebsite.style.display = "none";
      this.adminDashboardEl.classList.add("active");
      this.adminToggleBtn.classList.add("dashboard-active");
      this.adminToggleBtn.querySelector("span:last-child").textContent = "Return to Site";
      
      // Update statistics views
      if (window.adminDashboard) {
        window.adminDashboard.renderStats();
        window.adminDashboard.renderTables();
      }
      
      window.scrollTo(0, 0);
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.adminDashboard = new AdminDashboardState();
  window.appOrchestrator = new AppOrchestrator();
});
