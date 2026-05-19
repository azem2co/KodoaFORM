document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("joinForm");
  const steps = Array.from(document.querySelectorAll(".form-step"));
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const progressBar = document.getElementById("progressBar");
  const dots = Array.from(document.querySelectorAll(".step-dot"));
  const successScreen = document.getElementById("successScreen");

  let currentStep = 0;

  // Initialize progress
  updateProgress();
  // Next Button Click
  nextBtn.addEventListener("click", () => {
    if (validateStep()) {
      if (currentStep < steps.length - 1) {
        currentStep++;
        updateStep();
      } else {
        submitForm();
      }
    }
  });
  // Previous Button Click
  prevBtn.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep--;
      updateStep();
    }
  });
  function updateStep() {
    // Update steps visibility
    steps.forEach((step, index) => {
      step.classList.toggle("active", index === currentStep);
    });
    // Update buttons
    prevBtn.style.display = currentStep === 0 ? "none" : "block";
    nextBtn.textContent = currentStep === steps.length - 1 ? "إرسال" : "التالي";

    updateProgress();

    // Scroll to top of form
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function updateProgress() {
    const progress = (currentStep / (steps.length - 1)) * 100;
    progressBar.style.width = `${progress}%`;

    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentStep);
      dot.classList.toggle("completed", index < currentStep);
    });
  }

  function validateStep() {
    const currentStepEl = steps[currentStep];
    const inputs = Array.from(
      currentStepEl.querySelectorAll(
        "input[required], select[required], textarea[required]",
      ),
    );
    let isValid = true;

    inputs.forEach((input) => {
      if (input.type === "checkbox" || input.type === "radio") {
        const group = currentStepEl.querySelectorAll(
          `input[name="${input.name}"]`,
        );
        const isChecked = Array.from(group).some((i) => i.checked);

        if (!isChecked) {
          isValid = false;
          highlightInput(input.parentElement);
        }
      } else {
        if (!input.value.trim()) {
          isValid = false;
          highlightInput(input);
        }
      }
    });
    // Special validation for step 2 (Interests) - at least one checkbox if required
    if (currentStep === 0) {
      const ageInput = document.getElementById("age");
      const age = parseInt(ageInput.value);

      if (!age || age < 18) {
        isValid = false;
        highlightInput(ageInput);

        // رسالة توضيحية
        let error = ageInput.parentElement.querySelector(".error-message");
        if (!error) {
          error = document.createElement("div");
          error.className = "error-message";
          error.style.color = "#ef4444";
          error.style.fontSize = "14px";
          error.style.marginTop = "6px";
          ageInput.parentElement.appendChild(error);
        }

        error.textContent = "يجب أن يكون عمرك 18 سنة أو أكثر للانضمام.";
      }
    }
    document.getElementById("age").addEventListener("input", function () {
      const error = this.parentElement.querySelector(".error-message");

      if (error && this.value >= 18) {
        error.remove();
      }
    });
    if (currentStep === 1) {
      const checkboxes = currentStepEl.querySelectorAll(
        'input[name="interests"]',
      );
      const otherInput = document.getElementById("otherInterest");

      const isAnyChecked = Array.from(checkboxes).some((c) => c.checked);
      const hasOther = otherInput.value.trim() !== "";
      if (!isAnyChecked && !hasOther) {
        isValid = false;
        currentStepEl.querySelector(".checkbox-grid").style.border =
          "2px dashed #ef4444";
        currentStepEl.querySelector(".checkbox-grid").style.padding = "10px";
        currentStepEl.querySelector(".checkbox-grid").style.borderRadius =
          "12px";
        setTimeout(() => {
          currentStepEl.querySelector(".checkbox-grid").style.border = "";
          currentStepEl.querySelector(".checkbox-grid").style.padding = "";
        }, 2000);
      }
    }

    if (currentStep === 5) {
      const pledge = document.getElementById("pledge");
      if (!pledge.checked) {
        isValid = false;
        highlightInput(pledge.parentElement);
      }
    }

    return isValid;
  }

  function highlightInput(input) {
    input.style.borderColor = "#ef4444";
    input.style.boxShadow = "0 0 0 4px rgba(239, 68, 68, 0.2)";
    setTimeout(() => {
      input.style.borderColor = "";
      input.style.boxShadow = "";
    }, 2000);
  }

  async function submitForm() {
    const formData = new FormData(form);

    // تجميع البيانات بالتوافق مع عناوين الأعمدة في Sheet
    const record = {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      age: formData.get("age"),
      gender: formData.get("gender"),
      interests: formData.getAll("interests").join(", "),
      otherInterest: formData.get("otherInterest"),
      skills: formData.get("skills"),
      motivation: formData.get("motivation"),
      experience: formData.get("experience"),
      pledge: formData.get("pledge") ? "Yes" : "No",
    };

    try {
      nextBtn.disabled = true;
      nextBtn.textContent = "جاري الإرسال...";

      // إرسال الطلب لـ SheetDB بالصيغة المطلوبة لـ JSON API الخاص بهم {"data": [...]}
      const response = await fetch("https://sheetdb.io/api/v1/inghq54xs6f5d", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ data: [record] }),
      });

      const result = await response.json();

      // منصة SheetDB تعيد كائناً يحتوي على عدد السطور المضافة عند النجاح مثل: { created: 1 }
      if (response.ok && (result.created || result.status === 201)) {
        document.querySelector(".form-card form").style.display = "none";
        document.querySelector(".progress-container").style.display = "none";
        successScreen.style.display = "block";
      } else {
        alert("❌ صار خطأ بالإرسال إلى قاعدة البيانات");
        nextBtn.disabled = false;
        nextBtn.textContent = "إرسال";
      }
    } catch (error) {
      alert("❌ فشل الاتصال بالخادم، يرجى التحقق من الشبكة");
      console.error(error);
      nextBtn.disabled = false;
      nextBtn.textContent = "إرسال";
    }
  }

  // Handle "Other" interest input
  const otherInterestInput = document.getElementById("otherInterest");
  const otherCheckbox = document.querySelector('input[value="other"]');
});
