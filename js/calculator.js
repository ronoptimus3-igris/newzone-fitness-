/* NewZone Fitness Club BMI & Fitness Goal Calculator */

class FitnessCalculator {
  constructor() {
    this.bmiForm = document.getElementById("bmi-form");
    this.resultPanel = document.getElementById("bmi-result-panel");
    this.bmiValEl = document.getElementById("bmi-val");
    this.bmiLabelEl = document.getElementById("bmi-label");
    this.bmiBarEl = document.getElementById("bmi-bar-indicator");
    this.bmiAdviceEl = document.getElementById("bmi-advice");
    
    this.leadForm = document.getElementById("lead-form");
    
    this.init();
  }

  init() {
    if (this.bmiForm) {
      this.bmiForm.addEventListener("submit", (e) => this.calculateBMI(e));
    }
    
    if (this.leadForm) {
      this.leadForm.addEventListener("submit", (e) => this.submitLead(e));
    }
  }

  calculateBMI(e) {
    e.preventDefault();
    
    const heightCm = parseFloat(document.getElementById("calc-height").value);
    const weightKg = parseFloat(document.getElementById("calc-weight").value);
    const age = parseInt(document.getElementById("calc-age").value);
    const gender = document.getElementById("calc-gender").value;
    
    if (!heightCm || !weightKg) return;
    
    const heightM = heightCm / 100;
    const bmi = weightKg / (heightM * heightM);
    const roundedBmi = bmi.toFixed(1);
    
    let label = "";
    let advice = "";
    let barColor = "var(--accent-cyan)";
    let barPercent = 0;
    
    if (bmi < 18.5) {
      label = "Underweight";
      advice = "We recommend a calorie surplus and strength building sessions at NewZone. Check out our 'Barbell Power Lift' class!";
      barColor = "var(--accent-cyan)";
      barPercent = (bmi / 18.5) * 30; // Scale to first 30%
    } else if (bmi >= 18.5 && bmi < 25) {
      label = "Normal / Healthy Weight";
      advice = "Superb! You are in peak zone. Maintain your strength with our hybrid HIIT and cardio plans.";
      barColor = "var(--accent-neon)";
      barPercent = 30 + ((bmi - 18.5) / 6.5) * 35; // Scale to next 35%
    } else if (bmi >= 25 && bmi < 30) {
      label = "Overweight";
      advice = "Target high-intensity fat burn programs. We suggest our custom cardio/HIIT tracks and nutritional support.";
      barColor = "var(--accent-purple)";
      barPercent = 65 + ((bmi - 25) / 5) * 20; // Scale to next 20%
    } else {
      label = "Obese";
      advice = "Let's kickstart a healthy transformation safely. Speak to one of our head trainers for a tailored low-impact schedule.";
      barColor = "#f43f5e"; // Red alert
      barPercent = 85 + Math.min(((bmi - 30) / 10) * 15, 15); // Scale up to 100% max
    }
    
    // Display results
    this.bmiValEl.textContent = roundedBmi;
    this.bmiLabelEl.textContent = label;
    this.bmiLabelEl.style.color = barColor;
    
    this.resultPanel.style.display = "block";
    
    // Animate indicator bar width & color
    setTimeout(() => {
      this.bmiBarEl.style.backgroundColor = barColor;
      this.bmiBarEl.style.width = `${barPercent}%`;
    }, 50);
    
    this.bmiAdviceEl.innerHTML = `<strong>Dietary & Workout Focus:</strong> ${advice}`;
    
    // Scroll results into view smoothly if on small screens
    this.resultPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  submitLead(e) {
    e.preventDefault();
    
    const name = document.getElementById("lead-name").value;
    const email = document.getElementById("lead-email").value;
    const phone = document.getElementById("lead-phone").value;
    const goal = document.getElementById("lead-goal").value;
    
    const submitBtn = this.leadForm.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = `<span class="spinner" style="width: 18px; height: 18px; margin-bottom: 0; display: inline-block; border-width: 2px;"></span> Generating PDF...`;
    submitBtn.disabled = true;
    
    // Simulate API lead insertion & PDF report compilation
    setTimeout(() => {
      submitBtn.innerHTML = `✓ PDF Plan Sent!`;
      submitBtn.style.backgroundColor = "var(--accent-cyan)";
      submitBtn.style.color = "#000";
      
      // Update the admin dashboard live leads list
      if (window.adminDashboard) {
        window.adminDashboard.addLead({
          name: name,
          email: email,
          phone: phone,
          goal: goal,
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
      }
      
      alert(`Awesome ${name}! We have sent your personalized NewZone Kickstart Guide to ${email}. Our fitness consultant will reach out via ${phone} to book your free facility trial session.`);
      
      // Reset button
      setTimeout(() => {
        this.leadForm.reset();
        submitBtn.innerHTML = originalBtnText;
        submitBtn.style.backgroundColor = "";
        submitBtn.style.color = "";
        submitBtn.disabled = false;
      }, 3000);
      
    }, 2000);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  window.fitnessCalculator = new FitnessCalculator();
});
