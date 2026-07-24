/* NewZone Fitness Club Class Scheduler Logic */

const CLASSES_DATA = [
  {
    id: 1,
    name: "Morning Blast HIIT",
    time: "06:00 AM - 07:00 AM",
    category: "hiit",
    instructor: "Coach Amani",
    slotsLeft: 4,
    slotsMax: 15,
    tag: "High Intensity"
  },
  {
    id: 2,
    name: "Vinyasa Flow Yoga",
    time: "08:30 AM - 09:30 AM",
    category: "yoga",
    instructor: "Trainer Wanjiku",
    slotsLeft: 12,
    slotsMax: 20,
    tag: "Mind & Body"
  },
  {
    id: 3,
    name: "Spin Zone Rumble",
    time: "10:00 AM - 11:00 AM",
    category: "cardio",
    instructor: "Coach Juma",
    slotsLeft: 2,
    slotsMax: 12,
    tag: "Fat Burn"
  },
  {
    id: 4,
    name: "Barbell Power Lift",
    time: "12:30 PM - 01:30 PM",
    category: "strength",
    instructor: "Coach Amani",
    slotsLeft: 8,
    slotsMax: 10,
    tag: "Muscle Build"
  },
  {
    id: 5,
    name: "Cardio Kickboxing",
    time: "05:30 PM - 06:30 PM",
    category: "cardio",
    instructor: "Trainer Wanjiku",
    slotsLeft: 7,
    slotsMax: 18,
    tag: "Endurance"
  },
  {
    id: 6,
    name: "Sunset HIIT Challenge",
    time: "06:30 PM - 07:30 PM",
    category: "hiit",
    instructor: "Coach Juma",
    slotsLeft: 0,
    slotsMax: 15,
    tag: "Extreme Burn"
  }
];

class ClassScheduler {
  constructor() {
    this.classes = [...CLASSES_DATA];
    this.currentFilter = "all";
    this.gridElement = document.getElementById("class-schedule-grid");
    this.filterButtons = document.querySelectorAll(".btn-filter");
    
    this.init();
  }

  init() {
    if (!this.gridElement) return;
    this.render();
    this.setupListeners();
  }

  setupListeners() {
    this.filterButtons.forEach(btn => {
      btn.addEventListener("click", (e) => {
        this.filterButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.currentFilter = btn.dataset.filter;
        this.render();
      });
    });
  }

  render() {
    this.gridElement.innerHTML = "";
    
    const filteredClasses = this.currentFilter === "all" 
      ? this.classes 
      : this.classes.filter(c => c.category === this.currentFilter);

    if (filteredClasses.length === 0) {
      this.gridElement.innerHTML = `
        <div class="glass-card text-center" style="grid-column: 1/-1; padding: 3rem;">
          <p style="color: var(--text-secondary);">No classes found matching this category today.</p>
        </div>
      `;
      return;
    }

    filteredClasses.forEach(item => {
      const card = document.createElement("div");
      card.className = "glass-card class-card";
      
      const slotsPercentage = ((item.slotsMax - item.slotsLeft) / item.slotsMax) * 100;
      let progressClass = "";
      if (item.slotsLeft <= 2 && item.slotsLeft > 0) progressClass = "danger";
      else if (item.slotsLeft <= 5) progressClass = "warning";

      const isFull = item.slotsLeft === 0;
      const btnText = isFull ? "Fully Booked" : "Book Spot";
      const btnDisabled = isFull ? "disabled" : "";
      const btnClass = isFull ? "btn-secondary" : "btn-primary";

      card.innerHTML = `
        <div class="class-header">
          <span class="class-time">${item.time}</span>
          <span class="class-tag">${item.tag}</span>
        </div>
        <div class="class-body">
          <h3>${item.name}</h3>
          <div class="class-instructor">
            <span class="instructor-dot"></span>
            <span>Led by ${item.instructor}</span>
          </div>
          <div class="class-details">
            <span>Duration: <strong>60 Min</strong></span>
            <span>Capacity: <strong>${item.slotsMax} seats</strong></span>
          </div>
        </div>
        <div class="class-footer">
          <span class="slots-indicator">
            ${isFull ? "No spots left" : `Only <strong>${item.slotsLeft}</strong> of ${item.slotsMax} spots left`}
          </span>
          <div class="slots-bar">
            <div class="slots-progress ${progressClass}" style="width: ${slotsPercentage}%"></div>
          </div>
          <button class="btn ${btnClass} w-100" style="width:100%" ${btnDisabled} onclick="scheduler.bookClass(${item.id})">
            ${btnText}
          </button>
        </div>
      `;
      
      this.gridElement.appendChild(card);
    });
  }

  bookClass(classId) {
    const classItem = this.classes.find(c => c.id === classId);
    if (!classItem || classItem.slotsLeft <= 0) return;
    
    // Store in global state to reference inside checkout payment module
    window.selectedCheckoutItem = {
      type: "class_booking",
      id: classItem.id,
      name: classItem.name,
      details: `${classItem.time} with ${classItem.instructor}`,
      price: 1500, // Standard KES price for drop-in group class session
      rawPrice: 1500
    };
    
    // Trigger the payment flow modal
    if (window.paymentGateway) {
      window.paymentGateway.openModal();
    }
  }

  // Update slots when booking is successful
  confirmBooking(classId) {
    const classIndex = this.classes.findIndex(c => c.id === classId);
    if (classIndex !== -1 && this.classes[classIndex].slotsLeft > 0) {
      this.classes[classIndex].slotsLeft--;
      this.render();
      
      // Update the admin dashboard live numbers
      if (window.adminDashboard) {
        window.adminDashboard.incrementBookings();
      }
    }
  }
}

// Instantiate globally to access in HTML onclick
document.addEventListener("DOMContentLoaded", () => {
  window.scheduler = new ClassScheduler();
});
