
      document.addEventListener("DOMContentLoaded", () => {
        const form = document.getElementById("joinForm");
        const steps = Array.from(document.querySelectorAll(".form-step"));
        const nextBtn = document.getElementById("nextBtn");
        const prevBtn = document.getElementById("prevBtn");
        const progressBar = document.getElementById("progressBar");
        const dots = Array.from(document.querySelectorAll(".step-dot"));
        const successScreen = document.getElementById("successScreen");

        let currentStep = 0;

        // تهيئة شريط التقدم
        updateProgress();

        // مستمع أحداث العمر (تم نقله لخارج دالة التحقق لتجنب التكرار)
        document.getElementById("age").addEventListener("input", function () {
          const error = this.parentElement.querySelector(".error-message");
          if (error && this.value >= 18) {
            error.remove();
          }
        });

        // زر التالي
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

        // زر السابق
        prevBtn.addEventListener("click", () => {
          if (currentStep > 0) {
            currentStep--;
            updateStep();
          }
        });

        function updateStep() {
          // تحديث ظهور الخطوات
          steps.forEach((step, index) => {
            step.classList.toggle("active", index === currentStep);
          });

          // تحديث الأزرار
          prevBtn.style.display = currentStep === 0 ? "none" : "block";
          nextBtn.textContent = currentStep === steps.length - 1 ? "إرسال" : "التالي";

          updateProgress();

          // التمرير لأعلى النموذج بسلاسة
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

          // التحقق الخاص بالخطوة الأولى (العمر) - Index 0
          if (currentStep === 0) {
            const ageInput = document.getElementById("age");
            const age = parseInt(ageInput.value);

            if (!age || age < 18) {
              isValid = false;
              highlightInput(ageInput);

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

          // التحقق الخاص بالخطوة الثالثة (الاهتمامات) - Index 2
          if (currentStep === 2) {
            const checkboxes = currentStepEl.querySelectorAll(
              'input[name="interests"]',
            );
            const otherInput = document.getElementById("otherInterest");

            const isAnyChecked = Array.from(checkboxes).some((c) => c.checked);
            const hasOther = otherInput.value.trim() !== "";
            
            if (!isAnyChecked && !hasOther) {
              isValid = false;
              const checkboxGrid = currentStepEl.querySelector(".checkbox-grid");
              if (checkboxGrid) {
                  checkboxGrid.style.border = "2px dashed #ef4444";
                  checkboxGrid.style.padding = "10px";
                  checkboxGrid.style.borderRadius = "12px";
                  setTimeout(() => {
                    checkboxGrid.style.border = "";
                    checkboxGrid.style.padding = "";
                  }, 2000);
              }
            }
          }

          // التحقق الخاص بالخطوة السابعة (التعهد) - Index 6
          if (currentStep === 6) {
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
          
          const record = {
            fullName: formData.get("fullName"),
            phone: formData.get("phone"),
            age: formData.get("age"),
            gender: formData.get("gender"),
            education: formData.get("education"),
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
            
            const response = await fetch(
              "https://sheetdb.io/api/v1/inghq54xs6f5d",
              {
                method: "POST",
                headers: {
                  Accept: "application/json",
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({ data: [record] }),
              },
            );
            const result = await response.json();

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
      });
    