// ================== SUPABASE SETUP ==================
const supabaseUrl = "https://ngufqbfwzvvsnvtnelql.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ndWZxYmZ3enZ2c252dG5lbHFsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUyNzAyMTksImV4cCI6MjA3MDg0NjIxOX0.IzDqTgMEBoPHEGGu2XbCspXYnYBuG0ayxtoUbFnKd28"; 
const client = supabase.createClient(supabaseUrl, supabaseKey);

// ================== TOAST FUNCTION ==================
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `alert alert-${type} mt-2`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => toast.remove(), 3000);
}

// ================== STUDENT REGISTRATION ==================
const Form = document.getElementById("studentForm");
if (Form) {
  Form.addEventListener("submit", async (e) => {
    e.preventDefault();

    let imageUrl = null;
    const fileInput = document.getElementById("file");
    const file = fileInput.files[0];

    // upload picture
    if (file) {
      const fileName = `${Date.now()}_${file.name}`;
      const { data, error } = await client.storage
        .from("student-pics")
        .upload(fileName, file);

      if (error) {
        showToast("❌ Image upload failed", "danger");
        return;
      }

      imageUrl = client.storage
        .from("student-pics")
        .getPublicUrl(fileName).data.publicUrl;
    }

    const studentData = {
      student_name: document.getElementById("studentName").value,
      father_name: document.getElementById("fatherName").value,
      age: document.getElementById("age").value,
      cnic: document.getElementById("cnic").value,
      phone: document.getElementById("phone").value,
      gender: document.getElementById("gender").value,
      country: document.getElementById("Country").value,
      address: document.getElementById("address").value,
      course: document.getElementById("Course").value,
      campus: document.getElementById("Campus").value,
      profile_pic: imageUrl,
      status: "Pending" // 👈 by default pending
    };

    // simple validations
    if (studentData.cnic.length !== 13) {
      showToast("CNIC must be 13 digits!", "danger");
      return;
    }
    if (studentData.phone.length !== 11) {
      showToast("Phone must be 11 digits!", "danger");
      return;
    }

    const { error } = await client
      .from("studentregistrationform")
      .insert([studentData]);

    if (error) {
      showToast("❌ Failed to register student", "danger");
    } else {
      showToast("🎉 Student registered successfully!");
      Form.reset();
    }
  });
}

// ================== ADMIN LOGIN ==================
const adminLoginForm = document.getElementById("adminLoginForm");
if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (email === "admin@gmail.com" && password === "12345") {
      localStorage.setItem("isAdmin", "true");
      window.location.href = "dashboard.html";
    } else {
      document.getElementById("loginMessage").innerHTML =
        `<div class="alert alert-danger">❌ Invalid Credentials</div>`;
    }
  });
}

// ================== ADMIN CHECK ==================
if (window.location.pathname.includes("dashboard.html")) {
  if (localStorage.getItem("isAdmin") !== "true") {
    alert("Access Denied! Please login as admin.");
    window.location.href = "adminlogin.html";
  }
}

// ================== ADMIN DASHBOARD RENDER ==================
async function render() {
  const tbody = document.getElementById("tablebody");
  if (!tbody) return;

  const { data, error } = await client
    .from("studentregistrationform")
    .select("*")
    .order("id", { ascending: true });

  if (error) {
    showToast("❌ Failed to fetch students", "danger");
    return;
  }

  tbody.innerHTML = "";
  data.forEach((student) => {
     tbody.innerHTML += `
      <tr>
      <td>${student.id}</td>
      <td>
      ${student.profile_pic
          ? `<img src="${student.profile_pic}" class="rounded-circle" width="50" height="50">`
          : `<span class="text-muted">No Pic</span>`}
        </td>
        <td>${student.student_name || ""}</td>
        <td>${student.father_name || ""}</td>
        <td>${student.age || ""}</td>
        <td>${student.cnic || ""}</td>
        <td>${student.phone || ""}</td>
        <td>${student.gender || ""}</td>
        <td>${student.country || ""}</td>
        <td>${student.address || ""}</td>
        <td>${student.course || ""}</td>
        <td>${student.campus || ""}</td>
        <td>
        <select class="form-select form-select-sm status-dropdown" data-id="${student.id}">
        <option value="Pending" ${student.status === "Pending" ? "selected" : ""}>Pending</option>
        <option value="Active" ${student.status === "Active" ? "selected" : ""}>Active</option>
        <option value="Inactive" ${student.status === "Inactive" ? "selected" : ""}>Inactive</option>
        </select>
        </td>
        </tr>
        `;
  });
}
render();

// status update
document.addEventListener("change", async (e) => {
  if (e.target.classList.contains("status-dropdown")) {
    const id = e.target.dataset.id;
    const newStatus = e.target.value;
    await client.from("studentregistrationform").update({ status: newStatus }).eq("id", id);
    showToast("✅ Status updated!");
  }
});

// ================== CNIC CHECK ==================
const checkForm = document.getElementById("checkForm");
if (checkForm) {
  checkForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const cnic = document.getElementById("cnic").value.trim();
    const resultDiv = document.getElementById("result");

    const { data, error } = await client
      .from("studentregistrationform")
      .select("*")
      .eq("cnic", cnic)
      .single();

    if (error || !data) {
      resultDiv.innerHTML = `<div class="alert alert-danger">❌ Student not registered!</div>`;
      return;
    }

    // student info
    resultDiv.innerHTML = `
      <div class="card shadow">
      <div class="card-header bg-success text-white">✅ Student Found</div>
      <div class="card-body">
      <div class="d-flex align-items-center mb-3">
      ${data.profile_pic
        ? `<img src="${data.profile_pic}" class="rounded-circle me-3" width="70" height="70">`
        : `<div class="bg-secondary text-white rounded-circle d-flex align-items-center justify-content-center me-3" style="width:70px;height:70px;">No Pic</div>`}
        <div>
        <h5 class="mb-0">${data.student_name}</h5>
        <small class="text-muted">CNIC: ${data.cnic}</small>
        </div>
        </div>
        <p><strong>Father Name:</strong> ${data.father_name || "-"}</p>
        <p><strong>Age:</strong> ${data.age || "-"}</p>
        <p><strong>Phone:</strong> ${data.phone || "-"}</p>
        <p><strong>Gender:</strong> ${data.gender || "-"}</p>
        <p><strong>Country:</strong> ${data.country || "-"}</p>
        <p><strong>Address:</strong> ${data.address || "-"}</p>
        <p><strong>Course:</strong> ${data.course || "-"}</p>
        <p><strong>Campus:</strong> ${data.campus || "-"}</p>
        <p><strong>Status:</strong> 
        <span class="badge ${data.status === "Active" ? "bg-success" : data.status === "Pending" ? "bg-warning text-dark" : "bg-danger"}">
        ${data.status}
        </span>
        </p>
        </div>
        </div>
        `;

    // download if Active
    if (data.status === "Active") {
      resultDiv.innerHTML += `
        <button class="btn btn-success mt-2" onclick="downloadIdCard('${data.student_name}','${data.cnic}','${data.profile_pic}')">
          Download ID Card
        </button>
      `;
    } else {
      resultDiv.innerHTML += `<p class="text-danger mt-2">⚠️ Wait for admin approval.</p>`;
    }
  });
}

// ================== DOWNLOAD ID CARD ==================
async function downloadIdCard(name, cnic, profilePic) {
  const idCard = document.getElementById("idCard");

  // yahan card ke andar data set kar rahe hain
  document.getElementById("cardName").innerText = name;
  document.getElementById("cardCnic").innerText = cnic;
  document.getElementById("cardProfile").src = profilePic || "https://via.placeholder.com/100";

  // card ko show karna zaruri hai warna capture nahi hoga
  idCard.style.display = "block";

  // card ko canvas me convert karna
  const canvas = await html2canvas(idCard);
  const imgData = canvas.toDataURL("image/png");

  // pdf generate karna
  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF();
  const imgProps = pdf.getImageProperties(imgData);
  const pdfWidth = pdf.internal.pageSize.getWidth();
  const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
  pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
  pdf.save(`${name}_IDCard.pdf`);

  // phir card ko wapas hide kar dena
  idCard.style.display = "none";
}

